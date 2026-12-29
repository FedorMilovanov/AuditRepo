#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ATLAS LABEL REGISTRY RUN — EXPERIMENT (arena-084415e4, wave 5, 2026-12-10).

Full-registry continuation of experiment.py: run the documented baseline label
model vs P-8 + leader-distance escalation over EVERY real map route
(karty/<map>/route.json places with authored x/y map units), Product main
850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5.

Input dir: the eleven route.json files fetched read-only (avraam, ishod, pavel,
revelation, melachim, shvatim, yeshua, shoftim, maccabim, early-church, nachalo).
Inputs are NOT copied into AuditRepo (mutable Product state).

Usage: python3 registry-run.py <input-dir> <out-dir>
Writes: research/registry-measurements.json (+ stdout summary). Deterministic.
"""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from experiment import baseline_model, p8_model, count_overlaps  # noqa: E402

MAPS = ["avraam", "ishod", "pavel", "revelation", "melachim", "shvatim",
        "yeshua", "shoftim", "maccabim", "early-church", "nachalo"]


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    indir, out = sys.argv[1].rstrip("/"), sys.argv[2].rstrip("/")
    os.makedirs(os.path.join(out, "research"), exist_ok=True)

    results = {"experiment": "atlas-label-registry-run",
               "status": "EXPERIMENT (Prototype Lab)",
               "product_anchor": "850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5",
               "maps": {}, "aggregate": {}}
    tot = {"places": 0, "baseline_overlaps": 0, "p8_overlaps": 0,
           "p8_leaders": 0, "authored_labelAnchor": 0, "authored_side": 0,
           "maps_with_baseline_collisions": 0}

    for m in MAPS:
        path = os.path.join(indir, f"{m}.json")
        if not os.path.exists(path) or os.path.getsize(path) < 100:
            results["maps"][m] = {"error": "route.json missing/unreadable"}
            continue
        d = json.load(open(path))
        places = []
        authored_anchor = authored_side = 0
        for p in d.get("places", []):
            if "x" not in p or "y" not in p:
                continue
            places.append((p.get("id", "?"), p.get("name", p.get("id", "?")),
                           float(p["x"]), float(p["y"])))
            if p.get("labelAnchor"):
                authored_anchor += 1
            if p.get("side"):
                authored_side += 1
        if not places:
            results["maps"][m] = {"places": 0, "note": "no x/y places"}
            continue
        b_rects, _bm = baseline_model(places)
        p_rects, p_meta = p8_model(places)
        b_ov, p_ov = count_overlaps(b_rects), count_overlaps(p_rects)
        results["maps"][m] = {
            "places": len(places),
            "baseline_overlaps": b_ov,
            "p8_overlaps": p_ov,
            "p8_leaders": sum(p_meta["leaders"]),
            "p8_leader_lengths": p_meta.get("leader_lengths"),
            "authored_labelAnchor": authored_anchor,
            "authored_side": authored_side,
            "resolved": b_ov - p_ov,
        }
        tot["places"] += len(places)
        tot["baseline_overlaps"] += b_ov
        tot["p8_overlaps"] += p_ov
        tot["p8_leaders"] += sum(p_meta["leaders"])
        tot["authored_labelAnchor"] += authored_anchor
        tot["authored_side"] += authored_side
        if b_ov > 0:
            tot["maps_with_baseline_collisions"] += 1
        print(f"{m:12s} places={len(places):3d} baseline={b_ov:4d} p8={p_ov:3d} "
              f"leaders={sum(p_meta['leaders']):3d} anchor={authored_anchor:3d} side={authored_side:3d}")

    tot["all_p8_zero"] = (tot["p8_overlaps"] == 0)
    results["aggregate"] = tot
    json.dump(results, open(os.path.join(out, "research", "registry-measurements.json"), "w"),
              ensure_ascii=False, indent=2)
    print("\nAGGREGATE:", json.dumps(tot, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
