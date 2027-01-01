#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Independent recomputation of the publishable data bridge for the G09 flagship
atlas slices (L0 golden spine + thematic clusters; L1 Jacob/12-sons; REF09
Abraham-family composition).

Input (fetched read-only from FedorMilovanov/gb-is-my-strength, pinned blob SHAs
recorded in bridge-results.json / REPORT.md):
  groups.json                data/genealogy/v2/groups.json
  persons.json               data/genealogy/v2/publishable/persons.json
  relations.json             data/genealogy/v2/publishable/relations.json
  layout-l0.json             data/genealogy/v2/build/layout-l0.json
  layout-l1-tribes-12.json   data/genealogy/v2/build/layout-l1-tribes-12.json

Usage:
  python3 verify-publishable-bridge.py <dir-with-the-five-json-files> [--json out.json]

Exit 0 = all assertions reproduced (the numbers cited in REPORT.md).
Any mismatch = exit 1 with the diff printed. Negative controls are included.
"""

import json
import sys
from collections import Counter

# ---------------------------------------------------------------------------
# Expected values (REPORT.md 2026-12-10). Owner/W420A numbers are reproduced
# exactly; per-cluster delta and matriarch findings are new in this package.
# ---------------------------------------------------------------------------
EXPECT = {
    "publishable_persons": 154,
    "publishable_relations": 181,
    "raw_cluster_memberships": 2119,
    "admitted_occurrences": 355,
    "distinct_admitted_people": 143,
    "multi_group_people": 121,
    "empty_clusters": ["ishmaelites", "return-from-exile", "lords-relatives", "disciples-apostles"],
    "outside_all_clusters": 11,
    "ref09_present": 20,
    "ref09_missing_ru": ["Агарь", "Измаил", "Вилфа", "Зелфа", "Дина"],
    "ref09_relations_total": 30,
    "ref09_parent_reviewed": 14,
    "ref09_parent_pending": 12,
    "ref09_spouse_reviewed": 4,
    "ref09_paternal_total": 15,
    "ref09_paternal_reviewed": 3,
    "ref09_maternal_reviewed": 11,
    "jacob_sons_admitted": 12,
    "jacob_fathers_reviewed": 1,
    "jacob_fathers_pending": 11,
    "jacob_mothers_leah": 6,
    "jacob_mothers_rachel": 2,
    "jacob_no_mother_edge": ["Дан", "Неффалим", "Гад", "Асир"],
    "nations_zero_admitted": 76,
    "outside_matriarchs_messianic": 8,
    # July L0 mega-node raw counters (layout-l0.json) vs admitted (publishable)
    "l0_mega_raw_counts": {
        "antediluvian-patriarchs": 25, "nations-of-noah": 63,
        "abraham-descendants": 764, "ishmaelites": 19, "esau-edom": 17,
        "tribes-12": 12, "levites": 266, "priests": 61,
        "house-of-david": 173, "return-from-exile": 583, "matthew-1": 42,
        "luke-3": 76, "lords-relatives": 4, "disciples-apostles": 14,
    },
    "l0_mega_admitted_counts": {
        "antediluvian-patriarchs": 14, "nations-of-noah": 25,
        "abraham-descendants": 102, "ishmaelites": 0, "esau-edom": 1,
        "tribes-12": 12, "levites": 10, "priests": 3,
        "house-of-david": 70, "return-from-exile": 0, "matthew-1": 42,
        "luke-3": 76, "lords-relatives": 0, "disciples-apostles": 0,
    },
}

REF09_IDENTITIES = [
    "Авраам", "Сарра", "Агарь", "Измаил", "Исаак", "Ревекка", "Иаков", "Исав",
    "Лия", "Рахиль", "Вилфа", "Зелфа", "Дина",
    "Рувим", "Симеон", "Левий", "Иуда", "Иссахар", "Завулон",
    "Дан", "Неффалим", "Гад", "Асир", "Иосиф", "Вениамин",
]
# Synodal spelling as published (Быт 30:3-13): Валла / Зелфа. The publishable
# corpus contains neither form; keep both probes so the miss is robust.
MISSING_RU = ["Агарь", "Измаил", "Вилфа", "Зелфа", "Дина"]

JACOB_SONS = [
    "Рувим", "Симеон", "Левий", "Иуда", "Иссахар", "Завулон",
    "Дан", "Неффалим", "Гад", "Асир", "Иосиф", "Вениамин",
]


def main() -> int:
    argv = sys.argv[1:]
    json_out = None
    if "--json" in argv:
        i = argv.index("--json")
        if i + 1 >= len(argv):
            print("--json requires a path")
            return 2
        json_out = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if len(argv) != 1:
        print(__doc__)
        return 2
    d = argv[0].rstrip("/")
    groups = json.load(open(f"{d}/groups.json"))
    persons = json.load(open(f"{d}/persons.json"))
    relations = json.load(open(f"{d}/relations.json"))
    l0 = json.load(open(f"{d}/layout-l0.json"))
    l1 = json.load(open(f"{d}/layout-l1-tribes-12.json"))

    pub_ids = {p["id"] for p in persons}
    ru2ids = {}
    for p in persons:
        ru2ids.setdefault(p["names"]["ru"], []).append(p["id"])
    id2ru = {p["id"]: p["names"]["ru"] for p in persons}

    out: dict = {"status": "PASS", "failed": [], "computed": {}}
    f = out["failed"]

    def check(name, got, exp):
        out["computed"][name] = got
        if got != exp:
            f.append(f"{name}: got {got!r}, expected {exp!r}")

    # ---- 1. corpus sizes -------------------------------------------------
    check("publishable_persons", len(persons), EXPECT["publishable_persons"])
    check("publishable_relations", len(relations), EXPECT["publishable_relations"])

    # ---- 2. cluster bridge (owner/W420A reproduction) --------------------
    raw = adm = 0
    occ_people = Counter()
    empty, per_cluster = [], {}
    for cl in groups["clusters"]:
        mem = cl.get("members", [])
        raw += len(mem)
        admitted = [m for m in mem if m in pub_ids]
        adm += len(admitted)
        for m in admitted:
            occ_people[m] += 1
        per_cluster[cl["id"]] = {"raw": len(mem), "admitted": len(admitted)}
        if not admitted:
            empty.append(cl["id"])
    check("raw_cluster_memberships", raw, EXPECT["raw_cluster_memberships"])
    check("admitted_occurrences", adm, EXPECT["admitted_occurrences"])
    check("distinct_admitted_people", len(occ_people), EXPECT["distinct_admitted_people"])
    check("multi_group_people",
          sum(1 for v in occ_people.values() if v > 1), EXPECT["multi_group_people"])
    check("empty_clusters", sorted(empty), sorted(EXPECT["empty_clusters"]))
    outside = sorted(pub_ids - set(occ_people))
    check("outside_all_clusters", len(outside), EXPECT["outside_all_clusters"])
    outside_names = sorted(id2ru[i] for i in outside)
    out["computed"]["outside_all_clusters_names"] = outside_names
    messianic_matriarchs = [
        i for i in outside
        if any(p["id"] == i and p.get("lineage") == "messianic" and p.get("role") == "matriarch"
               for p in persons)
    ]
    check("outside_matriarchs_messianic", len(messianic_matriarchs),
          EXPECT["outside_matriarchs_messianic"])

    # ---- 3. nations: zero admitted members -------------------------------
    zero_nations = sum(
        1 for n in groups["nations"]
        if not any(m in pub_ids for m in n.get("members", []))
    )
    check("nations_zero_admitted", zero_nations, EXPECT["nations_zero_admitted"])

    # ---- 4. July L0 mega-node raw counters vs admitted -------------------
    l0_raw, l0_adm = {}, {}
    for n in l0["nodes"]:
        if n.get("kind") != "mega":
            continue
        cid = n["id"].replace("cluster--", "")
        l0_raw[cid] = n.get("count")
        l0_adm[cid] = per_cluster.get(cid, {}).get("admitted")
    check("l0_mega_raw_counts", l0_raw, EXPECT["l0_mega_raw_counts"])
    check("l0_mega_admitted_counts", l0_adm, EXPECT["l0_mega_admitted_counts"])
    # negative control: the honest-counter rule forbids raw-only counters
    check("l0_empty_clusters_still_placed",
          sorted(c for c in l0_raw if l0_adm.get(c) == 0),
          sorted(EXPECT["empty_clusters"]))

    # ---- 5. REF09 data bridge -------------------------------------------
    present = {n: ru2ids[n] for n in REF09_IDENTITIES if n in ru2ids}
    missing = [n for n in REF09_IDENTITIES if n not in ru2ids]
    check("ref09_present", len(present), EXPECT["ref09_present"])
    check("ref09_missing_ru", missing, MISSING_RU)
    ids09 = {i for v in present.values() for i in v}
    rel09 = [r for r in relations if r["from"] in ids09 and r["to"] in ids09]
    check("ref09_relations_total", len(rel09), EXPECT["ref09_relations_total"])
    parent_rev = [r for r in rel09 if r["kind"] == "parent"
                  and r["evidence"].get("refsStatus") == "editorially-reviewed"]
    parent_pend = [r for r in rel09 if r["kind"] == "parent"
                   and r["evidence"].get("refsStatus") == "relation-level-review-pending"]
    spouse_rev = [r for r in rel09 if r["kind"] == "spouse"
                  and r["evidence"].get("refsStatus") == "editorially-reviewed"]
    check("ref09_parent_reviewed", len(parent_rev), EXPECT["ref09_parent_reviewed"])
    check("ref09_parent_pending", len(parent_pend), EXPECT["ref09_parent_pending"])
    check("ref09_spouse_reviewed", len(spouse_rev), EXPECT["ref09_spouse_reviewed"])
    paternal = [r for r in rel09 if r["kind"] == "parent" and r.get("role") == "father"]
    maternal = [r for r in rel09 if r["kind"] == "parent" and r.get("role") == "mother"]
    check("ref09_paternal_total", len(paternal), EXPECT["ref09_paternal_total"])
    check("ref09_paternal_reviewed",
          sum(1 for r in paternal if r["evidence"].get("refsStatus") == "editorially-reviewed"),
          EXPECT["ref09_paternal_reviewed"])
    check("ref09_maternal_reviewed",
          sum(1 for r in maternal if r["evidence"].get("refsStatus") == "editorially-reviewed"),
          EXPECT["ref09_maternal_reviewed"])

    # ---- 6. L1 Jacob slice: evidence tiers among the 12 sons -------------
    jac = ru2ids["Иаков"]
    check("jacob_sons_admitted",
          sum(1 for s in JACOB_SONS if s in ru2ids), EXPECT["jacob_sons_admitted"])
    f_rev = f_pend = 0
    no_mother, leah, rachel = [], 0, 0
    for s in JACOB_SONS:
        sid = ru2ids[s]
        for r in relations:
            if r["kind"] != "parent" or r["to"] not in sid:
                continue
            if r["from"] in jac:
                if r["evidence"].get("refsStatus") == "editorially-reviewed":
                    f_rev += 1
                else:
                    f_pend += 1
            else:
                src = id2ru.get(r["from"], r["from"])
                if src == "Лия":
                    leah += 1
                elif src == "Рахиль":
                    rachel += 1
        if not any(r["kind"] == "parent" and r["to"] in sid and r["from"] not in jac
                   for r in relations):
            no_mother.append(s)
    check("jacob_fathers_reviewed", f_rev, EXPECT["jacob_fathers_reviewed"])
    check("jacob_fathers_pending", f_pend, EXPECT["jacob_fathers_pending"])
    check("jacob_mothers_leah", leah, EXPECT["jacob_mothers_leah"])
    check("jacob_mothers_rachel", rachel, EXPECT["jacob_mothers_rachel"])
    check("jacob_no_mother_edge", sorted(no_mother), sorted(EXPECT["jacob_no_mother_edge"]))

    # ---- 7. July L1 embedded mother labels vs publishable authority ------
    # Textual (Synodal, Быт 30:3-13) claims that have NO admitted relation tier.
    l1_labels = Counter(s.get("mother") for s in l1["sons"])
    out["computed"]["l1_embedded_mother_labels"] = dict(l1_labels)
    out["computed"]["l1_labels_absent_from_publishable_ru"] = sorted(
        lb for lb in l1_labels if lb not in ru2ids
    )

    # ---- negative controls ------------------------------------------------
    # The 154-person ids must be unique; relations must reference real persons.
    if len(pub_ids) != len(persons):
        f.append("negative-control: duplicate person ids in publishable")
    orphan = [r for r in relations if r["from"] not in pub_ids or r["to"] not in pub_ids]
    if orphan:
        f.append(f"negative-control: {len(orphan)} relations with unresolved endpoints")

    if f:
        out["status"] = "FAIL"
    print(json.dumps(out, ensure_ascii=False, indent=2))
    if json_out:
        with open(json_out, "w", encoding="utf-8") as fh:
            json.dump(out, fh, ensure_ascii=False, indent=2)
    return 0 if not f else 1


if __name__ == "__main__":
    sys.exit(main())
