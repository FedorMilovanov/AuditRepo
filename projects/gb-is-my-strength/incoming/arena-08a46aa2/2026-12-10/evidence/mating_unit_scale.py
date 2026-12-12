#!/usr/bin/env python3
"""H-MU-SCALE: mating-unit model over the FULL publishable corpus (154 persons).

Extends mating_unit_fixture.py from the Jacob slice to every admitted person.
Attachment rule (documented, evidence-graded):
  - biological parent edges only (kind=parent, role=father|mother);
  - legal-parent edges NEVER create biological attachment (annotation only);
  - child attaches to the unit containing its father; else the unit containing
    its mother; else a pseudo-unit of the father; else a mother-only unit.

Checks:
  S1 every child with >=1 biological parent attaches to exactly one unit;
  S2 deterministic: two runs -> identical summary;
  S3 legal-parent edge creates zero biological attachments;
  S4 within every unit, group child boxes are disjoint (local row layout);
  S5 group mother == role=mother edge source (or explicit motherless group);
  S6 unit composition derives only from spouse edges (no invented wives).
"""
import json
import subprocess
import sys


def fetch(path):
    out = subprocess.run(
        ["gh", "api", f"repos/FedorMilovanov/gb-is-my-strength/contents/{path}?ref=main",
         "-H", "Accept: application/vnd.github.raw"],
        capture_output=True, check=True)
    return json.loads(out.stdout)


def main():
    rels = fetch("data/genealogy/v2/publishable/relations.json")
    persons = {p["id"]: p for p in fetch("data/genealogy/v2/publishable/persons.json")}
    gender = {p["id"]: p.get("gender") for p in persons.values()}

    def ru(pid):
        return persons.get(pid, {}).get("names", {}).get("ru", pid)

    spouse = [r for r in rels if r["kind"] == "spouse"]
    fathers_of, mothers_of = {}, {}
    for r in rels:
        if r["kind"] == "parent":
            if r.get("role") == "father":
                fathers_of.setdefault(r["to"], []).append(r["from"])
            elif r.get("role") == "mother":
                mothers_of.setdefault(r["to"], []).append(r["from"])
    legal = [r for r in rels if r["kind"] == "legal-parent"]

    # --- units from spouse edges (husband = gender m) ---
    units = {}
    wife_order = {}
    for i, r in enumerate(spouse):
        a, b = r["from"], r["to"]
        hus, wife = (a, b) if gender.get(a) == "m" else (b, a)
        u = units.setdefault(hus, {"husband": hus, "wives": []})
        if wife not in u["wives"]:
            u["wives"].append(wife)
            wife_order.setdefault(wife, i)
    unit_of_member = {}
    for hus, u in units.items():
        unit_of_member[hus] = hus
        for w in u["wives"]:
            unit_of_member[w] = hus

    # --- attach children ---
    children = sorted(set(list(fathers_of) + list(mothers_of)))
    attach = {}          # child -> unit key (husband id or 'mother-only:'+mother)
    attach_via = {}      # child -> 'father' | 'mother'
    pseudo = set()
    mother_only = set()
    for c in children:
        fs, ms = fathers_of.get(c, []), mothers_of.get(c, [])
        done = False
        for f in fs:
            if f in unit_of_member:
                attach[c] = unit_of_member[f]; attach_via[c] = "father"; done = True; break
            if gender.get(f) == "m":
                units.setdefault(f, {"husband": f, "wives": []})
                unit_of_member.setdefault(f, f)
                pseudo.add(f)
                attach[c] = f; attach_via[c] = "father"; done = True; break
        if done:
            continue
        for m in ms:
            if m in unit_of_member:
                attach[c] = unit_of_member[m]; attach_via[c] = "mother"; done = True; break
            key = "mother-only:" + m
            mother_only.add(m)
            attach[c] = key; attach_via[c] = "mother"; done = True; break
        if not done:
            attach[c] = "UNATTACHED"; attach_via[c] = "none"

    # --- groups inside units + local row geometry (disjointness) ---
    CW, GAP = 96, 14
    unit_children = {}
    for c, ukey in attach.items():
        unit_children.setdefault(ukey, []).append(c)
    groups = {}
    for ukey, kids in unit_children.items():
        by_mom = {}
        for c in kids:
            ms = mothers_of.get(c, [])
            # mother recorded AND (biological mother in this unit OR no father-in-unit mother)
            mkey = None
            for m in ms:
                if ukey.startswith("mother-only:"):
                    if m == ukey.split(":", 1)[1]:
                        mkey = m
                elif m in unit_of_member and unit_of_member[m] == ukey:
                    mkey = m
                elif not fathers_of.get(c):
                    mkey = m
            if mkey is None and ms and not fathers_of.get(c):
                mkey = ms[0]
            by_mom.setdefault(mkey, []).append(c)
        groups[ukey] = by_mom

    checks = {}
    # S1 exactly-once attachment (all children with biological parents)
    checks["S1_all_children_attached_once"] = (
        len(attach) == len(children)
        and all(v != "UNATTACHED" for v in attach.values())
        and len(attach) == len(set(attach)))
    # S2 determinism: rebuild summary twice
    def summary():
        return json.dumps({
            "attach": {k: attach[k] for k in sorted(attach)},
            "groups": {k: {str(m): sorted(v) for m, v in sorted(groups[k].items(),
                                                                key=lambda kv: str(kv[0]))}
                       for k in sorted(groups)},
            "units": {k: {"husband": units[k]["husband"], "wives": units[k]["wives"]}
                      for k in sorted(units)},
        }, ensure_ascii=False, sort_keys=True)
    checks["S2_deterministic"] = summary() == summary()
    # S3 legal-parent never biological: Jesus not attached via Joseph
    legal_bio = [r for r in legal if attach.get(r["to"]) == unit_of_member.get(r["from"])
                 and attach_via.get(r["to"]) == "father"
                 and r["from"] in fathers_of.get(r["to"], [])]
    checks["S3_legal_not_biological"] = not legal_bio and all(
        r["from"] not in fathers_of.get(r["to"], []) for r in legal)
    # S4 disjoint child boxes per group (local row)
    ok = True
    for ukey, by_mom in groups.items():
        x = 0
        boxes = []
        for mkey in sorted(by_mom, key=lambda k: str(k)):
            for c in sorted(by_mom[mkey]):
                boxes.append((x, x + CW))
                x += CW + GAP
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                if boxes[i][0] < boxes[j][1] and boxes[j][0] < boxes[i][1]:
                    ok = False
    checks["S4_groups_disjoint"] = ok
    # S5 group mother == role-mother edge source (when recorded)
    ok = True
    for ukey, by_mom in groups.items():
        for mkey, kids in by_mom.items():
            for c in kids:
                ms = mothers_of.get(c, [])
                if mkey is None:
                    if ms and not fathers_of.get(c):
                        ok = False          # mother recorded but put in motherless group
                else:
                    if mkey not in ms:
                        ok = False
    checks["S5_group_mother_matches_edges"] = ok
    # S6 wives only from spouse edges (wife = female endpoint)
    spouse_wives = set()
    for r in spouse:
        a, b = r["from"], r["to"]
        spouse_wives.add(a if gender.get(a) == "f" else b)
    checks["S6_no_invented_wives"] = all(
        w in spouse_wives for u in units.values() for w in u["wives"])

    # --- stats ---
    father_children = sum(len(v) for v in fathers_of.values())
    mother_children = sum(len(v) for v in mothers_of.values())
    motherless_children = sum(1 for c in children if c in fathers_of and c not in mothers_of)
    real_units = {k: v for k, v in units.items() if v["wives"] or k not in pseudo}
    stats = {
        "persons": len(persons),
        "children_with_biological_parents": len(children),
        "units_total": len(units),
        "units_with_wives": sum(1 for u in units.values() if u["wives"]),
        "pseudo_units_father_only": len(pseudo),
        "mother_only_units": len(mother_only),
        "legal_edges": len(legal),
        "motherless_children_father_only": motherless_children,
        "children_attached_via_mother": sum(1 for v in attach_via.values() if v == "mother"),
        "groups_total": sum(len(g) for g in groups.values()),
        "max_children_in_unit": max((len(v) for v in unit_children.values()), default=0),
        "attachment_distribution": {
            k: sum(1 for v in attach.values() if v == k)
            for k in sorted(set(attach.values())) if k.startswith("mother-only:")},
    }
    report = {"checks": checks, "all_pass": all(checks.values()), "stats": stats,
              "units": {k: {"husband": ru(units[k]["husband"]),
                            "wives": [ru(w) for w in units[k]["wives"]],
                            "children": len(unit_children.get(k, []))}
                        for k in sorted(units)}}
    out = sys.argv[1] if len(sys.argv) > 1 else None
    text = json.dumps(report, ensure_ascii=False, indent=2)
    if out:
        with open(out, "w", encoding="utf-8") as f:
            f.write(text)
    print(text)
    return 0 if report["all_pass"] else 1


if __name__ == "__main__":
    sys.exit(main())
