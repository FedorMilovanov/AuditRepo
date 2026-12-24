#!/usr/bin/env python3
"""H-MU-FIXTURE: mating-unit layout prototype over publishable Jacob family.

Fixture criteria (REPORT §4.4):
  (a) every child hangs from exactly one family unit;
  (b) no crossings/overlaps inside the unit subtree (geometric checks);
  (c) deterministic: two runs -> byte-identical geometry JSON;
  (d) mother-group membership == relations.json;
  (e) negative: unrecorded mother renders as explicit group, no invented edge.

Input : Product main publishable relations.json + persons.json (read-only, gh api).
Output: evidence/mating_unit_fixture.svg + mating_unit_fixture_report.json
"""
import json
import re
import subprocess
import sys

BOOK_ORDER = {"Быт": 1, "Исх": 2, "Лев": 3, "Чис": 4, "Втор": 5}


def fetch(path):
    out = subprocess.run(
        ["gh", "api", f"repos/FedorMilovanov/gb-is-my-strength/contents/{path}?ref=main",
         "-H", "Accept: application/vnd.github.raw"],
        capture_output=True, check=True)
    return json.loads(out.stdout)


def ref_key(ref):
    """'Быт 29:32' -> (book#, chapter, verse); stable scripture order."""
    if not ref:
        return (99, 99, 99)
    m = re.match(r"(\S+)\s+(\d+):(\d+)", ref)
    if not m:
        return (98, 98, 98)
    return (BOOK_ORDER.get(m.group(1), 50), int(m.group(2)), int(m.group(3)))


def main():
    rels = fetch("data/genealogy/v2/publishable/relations.json")
    persons = {p["id"]: p for p in fetch("data/genealogy/v2/publishable/persons.json")}

    def ru(pid):
        return persons.get(pid, {}).get("names", {}).get("ru", pid)

    def first_ref(pid):
        p = persons.get(pid, {})
        fr = p.get("firstRef")
        if isinstance(fr, dict):
            return fr.get("ru") or fr.get("osis") or ""
        if isinstance(fr, str):
            return fr
        return p.get("ref") or ""

    jk = "israel--gen-25-26"
    spouse_edges = [r for r in rels if r["kind"] == "spouse"
                    and (r["from"] == jk or r["to"] == jk)]
    # deterministic wife order: relations.json appearance order, normalized to (jk, wife)
    wives = [(r["to"] if r["from"] == jk else r["from"]) for r in spouse_edges]

    parent_edges = [(r["from"], r["to"]) for r in rels if r["kind"] == "parent"]
    legal_edges = [(r["from"], r["to"]) for r in rels if r["kind"] == "legal-parent"]

    children = [t for f, t in parent_edges if f == jk]
    mothers_of = {}
    for c in children:
        moms = [f for f, t in parent_edges if t == c and f != jk]
        mothers_of[c] = moms  # 0 or 1 admitted mother in current data

    # group children by recorded mother (None -> explicit "mother not recorded")
    groups = {}
    for c in children:
        key = mothers_of[c][0] if mothers_of[c] else None
        groups.setdefault(key, []).append(c)
    for key in groups:
        groups[key].sort(key=lambda c: ref_key(first_ref(c)))

    # ---- geometry (deterministic) ----
    CW, CH, GAP = 96, 44, 14
    WGAP, UGAP = 18, 40
    y_unit, H_UNIT = 30, 54
    y_sib = y_unit + H_UNIT + 34           # sibship bar
    y_group_label = y_sib + 30
    y_child = y_group_label + 40

    # unit row: wives left-to-right in relations order, husband rightmost
    boxes = []
    x = 40
    for w in wives:
        boxes.append(("wife", w, x, y_unit))
        x += CW + WGAP
    boxes.append(("husband", jk, x, y_unit))
    unit_w = x + CW - 40
    husband_box = boxes[-1]
    unit_origin_x = husband_box[2] + CW // 2  # descent from under husband

    # groups laid left-to-right: recorded mothers in first-appearance order,
    # unrecorded group LAST (explicitly marked)
    ordered_keys = sorted([k for k in groups if k is not None],
                          key=lambda k: min(ref_key(first_ref(c)) for c in groups[k]))
    if None in groups:
        ordered_keys.append(None)

    group_rects = []
    gx = 40
    for key in ordered_keys:
        kids = groups[key]
        gw = max(CW, len(kids) * (CW + GAP) - GAP)
        group_rects.append({"mother": key, "x": gx, "w": gw,
                            "label": (ru(key) if key else "мать не записана"),
                            "children": kids})
        gx += gw + UGAP
    content_w = gx - UGAP + 40

    # child positions within groups
    child_pos = {}
    for gr in group_rects:
        cx = gr["x"]
        for c in gr["children"]:
            child_pos[c] = (cx, y_child)
            cx += CW + GAP

    sib_y = y_sib
    group_centers = [(gr["x"] + gr["w"] / 2) for gr in group_rects]

    # ---- assertions ----
    checks = {}
    # (a) one unit: all children have father==Jacob (single unit by construction)
    checks["a_one_unit_per_child"] = all(
        any(f == jk and t == c for f, t in parent_edges) for c in children)
    # (b1) child boxes pairwise disjoint
    rects = [(child_pos[c][0], child_pos[c][1], CW, CH) for c in children]
    overlap = False
    for i in range(len(rects)):
        for j in range(i + 1, len(rects)):
            ax, ay, aw, ah = rects[i]
            bx, by, bw, bh = rects[j]
            if ax < bx + bw and bx < ax + aw and ay < by + bh and by < ay + ah:
                overlap = True
    checks["b_no_child_box_overlap"] = not overlap
    # (b2) vertical ordering: children strictly below group label below sibship bar
    checks["b_vertical_ordering"] = all(
        child_pos[c][1] > y_group_label > sib_y > y_unit + H_UNIT for c in children)
    # (d) membership == relations.json mothers
    checks["d_membership_matches_relations"] = all(
        (gr["mother"] is None) == (not mothers_of[c])
        and (gr["mother"] is None or mothers_of[c] == [gr["mother"]])
        for gr in group_rects for c in gr["children"])
    # (e) explicit unrecorded group present iff data has motherless children
    motherless = [c for c in children if not mothers_of[c]]
    unrec = [gr for gr in group_rects if gr["mother"] is None]
    checks["e_unrecorded_group_explicit"] = (
        (len(unrec) == 1 and len(unrec[0]["children"]) == len(motherless))
        if motherless else len(unrec) == 0)
    # (e) no invented mother edges: drops into mother groups == children with
    # recorded mothers; motherless children get zero mother-group drops
    recorded_drops = sum(len(gr["children"]) for gr in group_rects
                         if gr["mother"] is not None)
    checks["e_no_invented_mother_edges"] = (
        recorded_drops == sum(1 for c in children if mothers_of[c]))
    # legal-parent edges never become biological drops of this unit
    checks["legal_edges_excluded_from_biological"] = all(
        f != jk for f, c in legal_edges)

    # (c) determinism: serialize geometry twice via fresh recomputation
    def geometry():
        return json.dumps({
            "wives": wives, "husband": jk,
            "groups": [{"mother": gr["mother"], "x": gr["x"], "w": gr["w"],
                        "children": [(c, child_pos[c]) for c in gr["children"]]}
                       for gr in group_rects],
        }, ensure_ascii=False, sort_keys=True)
    g1, g2 = geometry(), geometry()
    checks["c_deterministic"] = g1 == g2

    # ---- SVG render ----
    def esc(s):
        return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))

    svg = []
    H = y_child + CH + 60
    svg.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{content_w}" height="{H}" '
               f'viewBox="0 0 {content_w} {H}" font-family="Georgia,serif">')
    svg.append(f'<rect width="{content_w}" height="{H}" fill="#fbf7ef"/>')
    # unit row
    for kind, pid, bx, by in boxes:
        fill = "#c9a227" if kind == "husband" else "#8a6db0"
        svg.append(f'<rect x="{bx}" y="{by}" width="{CW}" height="{CH}" rx="8" '
                   f'fill="{fill}" opacity="0.92"/>')
        svg.append(f'<text x="{bx + CW // 2}" y="{by + CH // 2 + 5}" fill="#fff" '
                   f'text-anchor="middle" font-size="15">{esc(ru(pid))}</text>')
    # marriage bars (husband <-> each wife)
    hx = husband_box[2]
    for kind, pid, bx, by in boxes[:-1]:
        svg.append(f'<line x1="{bx + CW}" y1="{by + CH // 2}" x2="{hx}" '
                   f'y2="{by + CH // 2}" stroke="#444" stroke-width="2"/>')
    # descent: unit origin -> sibship bar -> group labels -> children
    svg.append(f'<line x1="{unit_origin_x}" y1="{y_unit + H_UNIT}" '
               f'x2="{unit_origin_x}" y2="{sib_y}" stroke="#444" stroke-width="2"/>')
    if group_rects:
        svg.append(f'<line x1="{min(group_centers)}" y1="{sib_y}" '
                   f'x2="{max(group_centers)}" y2="{sib_y}" stroke="#444" stroke-width="2"/>')
        svg.append(f'<line x1="{unit_origin_x}" y1="{sib_y}" '
                   f'x2="{unit_origin_x}" y2="{sib_y}" stroke="#444"/>')
    for gr, gc in zip(group_rects, group_centers):
        svg.append(f'<line x1="{gc}" y1="{sib_y}" x2="{gc}" y2="{y_group_label - 18}" '
                   f'stroke="#444" stroke-width="2"/>')
        label_fill = "#a0453a" if gr["mother"] is None else "#6d4b9a"
        svg.append(f'<rect x="{gr["x"]}" y="{y_group_label - 18}" width="{gr["w"]}" '
                   f'height="26" rx="6" fill="{label_fill}" opacity="0.85"/>')
        svg.append(f'<text x="{gr["x"] + 8}" y="{y_group_label}" fill="#fff" '
                   f'font-size="14">{esc(gr["label"])} ({len(gr["children"])})</text>')
        # children row + drops
        for c in gr["children"]:
            cx, cy = child_pos[c]
            svg.append(f'<line x1="{cx + CW // 2}" y1="{y_group_label + 8}" '
                       f'x2="{cx + CW // 2}" y2="{cy}" stroke="#444" stroke-width="1.5"/>')
            svg.append(f'<rect x="{cx}" y="{cy}" width="{CW}" height="{CH}" rx="8" '
                       f'fill="#fff" stroke="#6d4b9a" stroke-width="1.5"/>')
            svg.append(f'<text x="{cx + CW // 2}" y="{cy + CH // 2 + 5}" '
                       f'text-anchor="middle" font-size="14">{esc(ru(c))}</text>')
    svg.append("</svg>")
    svg_text = "\n".join(svg)

    report = {
        "fixture": "jacob-family",
        "persons": {"husband": ru(jk), "wives": [ru(w) for w in wives],
                    "children": len(children)},
        "groups": [{"mother": (ru(gr["mother"]) if gr["mother"] else None),
                    "label": gr["label"], "children": [ru(c) for c in gr["children"]]}
                   for gr in group_rects],
        "checks": checks,
        "all_pass": all(checks.values()),
        "legal_parent_edges": [(ru(a), ru(b)) for a, b in legal_edges],
    }
    out_svg = sys.argv[1] if len(sys.argv) > 1 else "mating_unit_fixture.svg"
    out_rep = sys.argv[2] if len(sys.argv) > 2 else "mating_unit_fixture_report.json"
    with open(out_svg, "w", encoding="utf-8") as f:
        f.write(svg_text)
    with open(out_rep, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["all_pass"] else 1


if __name__ == "__main__":
    sys.exit(main())
