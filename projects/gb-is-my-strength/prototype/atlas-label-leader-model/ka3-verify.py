#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KA-3 LABEL PIPELINE VERIFICATION — EXPERIMENT/REVERIFY (arena-084415e4, волна 7).

Independent check of the falsifiable claim in data/atlas/generated/labels-levant.json:
«Коллизии решены в юнитах viewBox 1900×1430». We reconstruct every label rect
with THE GENERATOR'S OWN metrics (CHAR_W=0.62, PAD=2, h=font+2 —
scripts/atlas-labels.js, anchor 850a1ca486) and re-run its rect-rect predicate
per zoom-visibility set. We also compare leader usage and the Jerusalem-cluster
policy against the wave-4/5 P-8 + leader-escalation model.

Usage: python3 ka3-verify.py <labels-levant.json> <out-dir>
Writes: research/ka3-verification.json. Deterministic, read-only on inputs.
"""

import json
import os
import sys

CHAR_W = 0.62   # scripts/atlas-labels.js
PAD = 2         # scripts/atlas-labels.js rect-rect predicate


def rect_of(label):
    font = label["font"]
    w = max(len(label["text"]) * font * CHAR_W, 10)
    h = font + 2
    # stored x = rc.x ; stored y = rc.y + h - 2  (atlas-labels.js placement line)
    x = label["x"]
    y = label["y"] - h + 2
    return {"x": x, "y": y, "w": w, "h": h}


def overlaps(a, b):
    return (a["x"] < b["x"] + b["w"] + PAD and a["x"] + a["w"] + PAD > b["x"] and
            a["y"] < b["y"] + b["h"] + PAD and a["y"] + a["h"] + PAD > b["y"])


def count_overlaps(rects):
    n = 0
    pairs = []
    for i in range(len(rects)):
        for j in range(i + 1, len(rects)):
            if overlaps(rects[i], rects[j]):
                n += 1
                pairs.append((i, j))
    return n, pairs


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    inp, out = sys.argv[1], sys.argv[2].rstrip("/")
    os.makedirs(os.path.join(out, "research"), exist_ok=True)
    d = json.load(open(inp))
    labels = d["labels"]

    res = {"check": "ka3-labels-levant", "status": "EXPERIMENT/REVERIFY (Prototype Lab)",
           "source": "data/atlas/generated/labels-levant.json (KA-3 pipeline, anchor 850a1ca486)",
           "metrics": {"char_w": CHAR_W, "pad": PAD, "h": "font+2 (generator)"},
           "claim": d.get("$comment"), "report_claim": d.get("report")}

    by_bucket = {"far": [], "mid": [], "close": []}
    for l in labels:
        by_bucket.setdefault(l["zbucket"], []).append(rect_of(l))
    sets = {"far_only": ["far"], "far_plus_mid": ["far", "mid"], "all_49": ["far", "mid", "close"]}
    res["overlap_by_visibility"] = {}
    for name, bs in sets.items():
        id_rects = [(l["id"], rect_of(l)) for b in bs for l in labels if l["zbucket"] == b]
        rects = [r for (_i, r) in id_rects]
        n, pairs = count_overlaps(rects)
        res["overlap_by_visibility"][name] = {
            "labels": len(rects), "overlapping_pairs": n,
            "pairs": [{"a": id_rects[i][0], "b": id_rects[j][0]} for (i, j) in pairs],
        }
    leaders = [l for l in labels if "leader" in l]
    lead_lens = []
    for l in leaders:
        ld = l["leader"]
        lead_lens.append(round(((ld["fromX"] - ld["toX"]) ** 2 + (ld["fromY"] - ld["toY"]) ** 2) ** 0.5, 1))
    res["leaders"] = {"count": len(leaders),
                      "claimed": d.get("report", {}).get("leaders"),
                      "lengths": sorted(lead_lens)}
    cl = (d.get("clusters") or [{}])[0]
    res["jerusalem_cluster"] = {"extra": cl.get("extra"), "members": len(cl.get("memberIds", [])),
                                "policy": "rank>=2 within CLUSTER_R=26 collapsed to badge on static sheet"}
    res["visibility_notes"] = {
        "hiddenAtStatic": len(d.get("report", {}).get("hiddenAtStatic", [])),
        "demoted": d.get("report", {}).get("demoted"),
        "placed_of_cards": f'{d.get("report", {}).get("placed")}/{d.get("report", {}).get("cardsTotal")}',
    }
    verdict = "VERIFIED" if all(v["overlapping_pairs"] == 0
                                for v in res["overlap_by_visibility"].values()) else "CONTRADICTION"
    res["verdict"] = verdict
    json.dump(res, open(os.path.join(out, "research", "ka3-verification.json"), "w"),
              ensure_ascii=False, indent=2)
    print("KA-3 claim:", verdict)
    for k, v in res["overlap_by_visibility"].items():
        print(f"  {k}: labels={v['labels']} overlapping_pairs={v['overlapping_pairs']}")
    print("leaders:", res["leaders"])
    print("cluster:", res["jerusalem_cluster"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
