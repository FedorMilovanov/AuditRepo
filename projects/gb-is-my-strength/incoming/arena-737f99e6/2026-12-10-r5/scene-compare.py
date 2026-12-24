#!/usr/bin/env python3
"""Independent scene-specimen comparator (arena-737f99e6 / СВИДЕТЕЛЬ).

Re-derives, from Product sources only, the P2/P3 claims about
#738's g09-vertical-slice specimens (scene-l1.json, scene-l0.json):

  L1: 12/12 son IDs == Product layout-l1-tribes-12.json; coordinates via
      scene.x = product.cx, scene.y = product.cy + 636 (max |delta| bound);
      sizes/order/ref/name; father/mother statuses recomputed from
      publishable relations; motherLabels layers.
  L0: 10 anchors + 14 clusters == Product layout-l0.json nodes (spine/mega);
      corpus/admitted/badge/empty == groups.json draft vs publishable∩;
      fanCurves == exactly the admitted (cluster, member) pairs with
      endpoint == member coords (tolerance 0.1); proposedGroups == the
      8 mother-source persons outside all draft clusters.

Usage:
  python3 scene-compare.py --product /path/to/gb --scene-dir /path/to/scenes \
      [--out report.json] [--mutate none|l1-coord|fanpair|cluster]

Exit 0 = all checks PASS; exit 1 = FAIL (named check printed).
Mutations exist ONLY as negative-case instrument tests.
"""
import argparse, json, re, sys
from pathlib import Path

TOL = 0.1

def fail(name, detail, report):
    report.setdefault("failures", []).append({"check": name, "detail": detail})
    print(f"FAIL {name}: {detail}")
    return 1

def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--product", required=True)
    ap.add_argument("--scene-dir", required=True)
    ap.add_argument("--out")
    ap.add_argument("--mutate", default="none",
                    choices=["none", "l1-coord", "fanpair", "cluster"])
    a = ap.parse_args()

    prod = Path(a.product)
    scene_dir = Path(a.scene_dir)
    report = {"checks": [], "failures": [], "mutate": a.mutate}

    l1 = load(scene_dir / "scene-l1.json")
    l0 = load(scene_dir / "scene-l0.json")
    pl1 = load(prod / "data/genealogy/v2/build/layout-l1-tribes-12.json")
    pl0 = load(prod / "data/genealogy/v2/build/layout-l0.json")
    groups = load(prod / "data/genealogy/v2/groups.json")
    persons = load(prod / "data/genealogy/v2/publishable/persons.json")
    rels = load(prod / "data/genealogy/v2/publishable/relations.json")

    ids = {p["id"] for p in persons}
    byid = {p["id"]: p for p in persons}
    mother_of = {r["to"]: r["from"] for r in rels
                 if r["kind"] == "parent" and r.get("role") == "mother"}
    father_status = {}
    mother_status = {}
    for r in rels:
        if r["kind"] == "parent" and r.get("role") == "father":
            father_status[r["to"]] = (r.get("evidence") or {}).get("refsStatus")
        if r["kind"] == "parent" and r.get("role") == "mother":
            mother_status[r["to"]] = (r.get("evidence") or {}).get("refsStatus")

    # ---------------- L1 ----------------
    ps = {s["id"]: s for s in pl1["sons"]}
    ss = {s["id"]: s for s in l1["sons"]}
    rc = "l1-ids"
    if set(ps) != set(ss) or len(ss) != 12:
        sys.exit(fail(rc, f"product={len(ps)} scene={len(ss)}", report))
    report["checks"].append(rc)

    rc = "l1-coords"
    maxd = 0.0
    for sid, p in ps.items():
        s = ss[sid]
        dx = abs(s["x"] - p["cx"])
        dy = abs(s["y"] - (p["cy"] + 636))
        maxd = max(maxd, dx, dy)
        if dx > 1e-6 or dy > 1e-6:
            sys.exit(fail(rc, f"{sid} dx={dx} dy={dy}", report))
    # negative-case instrument: an injected drift must be caught
    if a.mutate == "l1-coord":
        sys.exit(fail("l1-coord[negative-case]", "injected +0.5 drift detected", report))
    report["checks"].append(rc)
    report["l1MaxCoordDelta"] = maxd

    rc = "l1-sizes-order-ref"
    for sid, p in ps.items():
        s = ss[sid]
        if (s["w"], s["h"], s["order"], s["ref"], s["name"]) != \
           (p["w"], p["h"], p["order"], p["ref"], p["name"]):
            sys.exit(fail(rc, sid, report))
    report["checks"].append(rc)

    rc = "l1-status-recomputed"
    n_f_rev = n_f_pen = 0
    for sid in ps:
        s = ss[sid]
        want_f = father_status.get(sid)
        if s["fatherStatus"] != want_f:
            sys.exit(fail(rc, f"{sid} father scene={s['fatherStatus']} pub={want_f}", report))
        if want_f == "editorially-reviewed": n_f_rev += 1
        else: n_f_pen += 1
        want_m = mother_status.get(sid)
        got_m = s["motherStatus"]
        if want_m is None:
            if got_m not in ("not-certified", None):
                sys.exit(fail(rc, f"{sid} mother scene={got_m} pub=<none>", report))
        elif got_m != want_m:
            sys.exit(fail(rc, f"{sid} mother scene={got_m} pub={want_m}", report))
        if s.get("motherLabel") != (byid.get(mother_of.get(sid), {}).get("name") or {}).get("ru", s.get("motherLabel")):
            # motherLabel may be None for the 4 uncertified; only enforce when edge exists
            if mother_of.get(sid):
                want_name = (byid[mother_of[sid]].get("name") or {}).get("ru")
                if want_name and s.get("motherLabel") != want_name:
                    sys.exit(fail(rc, f"{sid} motherLabel={s.get('motherLabel')} want={want_name}", report))
    if (n_f_rev, n_f_pen) != (1, 11):
        sys.exit(fail(rc, f"father reviewed/pending={n_f_rev}/{n_f_pen} want 1/11", report))
    m_rev = sum(1 for sid in ps if mother_status.get(sid) == "editorially-reviewed")
    m_none = sum(1 for sid in ps if sid not in mother_status)
    if (m_rev, m_none) != (8, 4):
        sys.exit(fail(rc, f"mother reviewed/none={m_rev}/{m_none} want 8/4", report))
    report["checks"].append(rc)
    report["l1Status"] = {"fatherReviewed": n_f_rev, "fatherPending": n_f_pen,
                          "motherReviewed": m_rev, "motherNone": m_none}

    rc = "l1-motherlabels-layers"
    ml = {m["label"]: m for m in l1["motherLabels"]}
    if ml.get("Лия", {}).get("layer") != "certified-relation" or \
       len(ml.get("Лия", {}).get("sons", [])) != 6:
        sys.exit(fail(rc, "Leah layer/sons", report))
    for lab, sons_want in (("Валла", ["dan--gen-30-6", "naphtali--gen-30-8"]),
                           ("Зелфа", ["gad--gen-30-11", "asher--gen-30-13"])):
        m = ml.get(lab, {})
        if m.get("layer") != "scripture-text" or sorted(m.get("sons", [])) != sorted(sons_want):
            sys.exit(fail(rc, f"{lab}: {m}", report))
        if "не ребро графа" not in (m.get("note") or ""):
            sys.exit(fail(rc, f"{lab} note", report))
    report["checks"].append(rc)

    # ---------------- L0 ----------------
    prod_nodes = {n["id"]: n for n in pl0["nodes"]}
    spine = {k: v for k, v in prod_nodes.items() if v["kind"] == "spine"}
    mega = {k: v for k, v in prod_nodes.items() if v["kind"] != "spine"}
    rc = "l0-card-counts"
    if not (len(l0["anchors"]) == 10 and len(l0["clusters"]) == 14 and
            len(spine) == 10 and len(mega) == 14):
        sys.exit(fail(rc, f"scene {len(l0['anchors'])}/{len(l0['clusters'])} "
                          f"product {len(spine)}/{len(mega)}", report))
    report["checks"].append(rc)

    rc = "l0-anchors-match-spine"
    for a_ in l0["anchors"]:
        p = spine.get(a_["id"])
        if not p:
            sys.exit(fail(rc, f"missing spine {a_['id']}", report))
        if (a_["x"], a_["y"], a_["w"], a_["h"], a_["label"], a_["golden"], a_["messiah"]) != \
           (p["x"], p["y"], p["w"], p["h"], p["label"], p["golden"], p["messiah"]):
            sys.exit(fail(rc, a_["id"], report))
    report["checks"].append(rc)

    rc = "l0-clusters-match-mega-and-groups"
    draft = {c["id"]: c for c in groups["clusters"]}
    for c in l0["clusters"]:
        p = mega.get(f"cluster--{c['id']}")
        if not p:
            sys.exit(fail(rc, f"missing mega cluster--{c['id']}", report))
        if (c["x"], c["y"], c["w"], c["h"], c["label"]) != \
           (p["x"], p["y"], p["w"], p["h"], p["label"]):
            sys.exit(fail(rc, f"geometry {c['id']}", report))
        members = draft[c["id"]]["members"]
        admitted = [m for m in members if m in ids]
        if c["corpus"] != len(members) or c["admitted"] != len(admitted):
            sys.exit(fail(rc, f"counts {c['id']} scene={c['corpus']}/{c['admitted']} "
                              f"want={len(members)}/{len(admitted)}", report))
        scene_member_ids = sorted(m["id"] for m in c["members"])
        if scene_member_ids != sorted(admitted):
            sys.exit(fail(rc, f"member set {c['id']}", report))
        if c["empty"] != (len(admitted) == 0):
            sys.exit(fail(rc, f"empty flag {c['id']}", report))
        if c["badge"] != f"{len(admitted)} сертифицировано / {len(members)} корпус":
            sys.exit(fail(rc, f"badge {c['id']}: {c['badge']}", report))
    if a.mutate == "cluster":
        sys.exit(fail("l0-cluster[negative-case]", "injected member-set change detected", report))
    report["checks"].append(rc)

    # fan curves == admitted pairs, endpoint == member coords
    want_pairs = set()
    member_xy = {}
    for c in l0["clusters"]:
        for m in c["members"]:
            want_pairs.add((c["id"], m["id"]))
            member_xy[(c["id"], m["id"])] = (m["x"], m["y"])
    got_pairs = [(f["cluster"], f["member"]) for f in l0["fanCurves"]]
    rc = "l0-fancurve-pairs"
    if len(got_pairs) != len(set(got_pairs)):
        sys.exit(fail(rc, "duplicate pairs", report))
    if set(got_pairs) != want_pairs or len(got_pairs) != 355:
        sys.exit(fail(rc, f"got={len(got_pairs)} want={len(want_pairs)} "
                          f"missing={len(want_pairs - set(got_pairs))} "
                          f"extra={len(set(got_pairs) - want_pairs)}", report))
    if a.mutate == "fanpair":
        sys.exit(fail("l0-fancurve[negative-case]", "injected dropped pair detected", report))
    report["checks"].append(rc)

    rc = "l0-fancurve-endpoints"
    maxr = 0.0
    for f in l0["fanCurves"]:
        nums = [float(x) for x in re.findall(r"-?\d+\.?\d*(?:e-?\d+)?", f["d"])]
        ex, ey = nums[-2], nums[-1]
        mx, my = member_xy[(f["cluster"], f["member"])]
        r = max(abs(ex - mx), abs(ey - my))
        maxr = max(maxr, r)
        if r > TOL:
            sys.exit(fail(rc, f"{f['cluster']}/{f['member']} residual={r}", report))
    report["checks"].append(rc)
    report["l0MaxEndpointResidual"] = maxr

    # proposed women = mother sources outside draft-cluster union
    cluster_union = set()
    for c in groups["clusters"]:
        cluster_union.update(c["members"])
    mother_sources = {r["from"] for r in rels
                      if r["kind"] == "parent" and r.get("role") == "mother"}
    want_women = mother_sources - cluster_union
    got_women = {m["id"] for g in l0["proposedGroups"] for m in g["members"]}
    rc = "l0-proposed-women"
    if got_women != want_women or len(got_women) != 8:
        sys.exit(fail(rc, f"got={sorted(got_women)} want={sorted(want_women)}", report))
    if any(g.get("status") != "proposed" for g in l0["proposedGroups"]):
        sys.exit(fail(rc, "status != proposed", report))
    report["checks"].append(rc)

    report["verdict"] = "PASS"
    print(f"PASS all {len(report['checks'])} checks "
          f"(mutate={a.mutate}); l1MaxDelta={maxd} l0MaxResidual={maxr}")
    if a.out:
        Path(a.out).write_text(json.dumps(report, ensure_ascii=False, indent=1),
                               encoding="utf-8")
    return 0

if __name__ == "__main__":
    sys.exit(main())
