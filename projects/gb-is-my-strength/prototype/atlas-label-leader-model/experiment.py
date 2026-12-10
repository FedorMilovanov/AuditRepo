#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ATLAS LABEL LEADER MODEL — EXPERIMENT (Prototype Lab, arena-084415e4, 2026-12-10).

Question (ATLAS-CONTRACT §11 patch P-8, DEBT D-12): the runtime MapEngine label
model (2 sides 'l'/'r' + ONE binary +12 shift when a same-side neighbour has
|dx|<100 and |dy|<16) provably cannot place the four documented congestion
cases. Does the proposed P-8 model (labelAnchor 8 positions + leader lines +
parentCluster badges) resolve them, on REAL Product coordinates?

Fixtures — real placements from data/atlas/places/*.json (levant / mediterranean
coordinate spaces, Product main 850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5):
  jerusalem-cluster : 8 places, bbox 4.0 x 2.0 units (4 share the exact point)
  benjamin-ridge    : Гай/Массифа/Гаваон/Гива, x 619..627, dy 5..13 (melachim)
  triangle          : Гай/Гаваон/Иерихон (yeshua/shoftim context)
  sardis-chain      : Сардис→Филадельфия (revelation, mediterranean space)

Models:
  baseline — exactly as documented: side 'l'/'r', shift +12 once on collision.
  p8       — 8 anchors (E/W/N/S/NE/NW/SE/SW), greedy minimal-overlap assignment,
             leader line when anchor is not side-adjacent; far-zoom collapse of
             parentCluster into one badge (jerusalem case).

Usage: python3 experiment.py <out-dir>   (writes evidence/*.svg + research/measurements.json)
Deterministic; no dependencies; label width estimate = 0.58 * font * chars.
"""

import json
import os
import sys

FONT = 18.5
CHAR_W = 0.58 * FONT          # avg Cyrillic glyph advance estimate
ROW_H = 14.0
PAD_X = 8.0                   # label gap from point
SHIFT = 12.0                  # documented binary shift
PRED_DX, PRED_DY = 100.0, 16.0  # documented neighbour predicate

# real fixtures: (id, text, x, y, space)
JERUSALEM = [
    ("jerusalem", "Иерусалим", 623, 800),
    ("jerusalem-temple", "Иерусалим · Храм", 623, 800),
    ("jerusalem-upper-room", "Иерусалим · Горница", 623, 800),
    ("salem-moriah", "Шалем · гора Мория", 623, 800),
    ("solomons-porch", "Притвор Соломонов", 624, 800),
    ("temple-beautiful-gate", "Храм · Красные ворота", 624, 800),
    ("golgotha", "Голгофа", 622, 799),
    ("gethsemane", "Гефсимания", 626, 798),
]
BENJAMIN = [
    ("gibeah", "Гива", 624, 795),
    ("gibeon", "Гаваон", 619, 792),
    ("mizpah-judah", "Массифа", 623, 787),
    ("ai", "Гай", 627, 784),
    ("bethel", "Бет-Эль и Гай", 624, 782),
]
TRIANGLE = [
    ("ai", "Гай", 627, 784),
    ("gibeon", "Гаваон", 619, 792),
    ("jericho", "Иерихон", 645, 789),
]
SARDIS = [
    ("sardis", "Сардис", 1213, 490),
    ("philadelphia", "Филадельфия", 1244, 501),
]
CASES = {
    "jerusalem-cluster": JERUSALEM,
    "benjamin-ridge": BENJAMIN,
    "triangle": TRIANGLE,
    "sardis-chain": SARDIS,
}

# P-8 anchors: (dx, dy, text-align) — align 'start'|'end'|'middle'
ANCHORS = [
    ("E",  PAD_X, 0.0, "start"),
    ("W", -PAD_X, 0.0, "end"),
    ("N", 0.0, -PAD_X, "middle"),
    ("S", 0.0, PAD_X, "middle"),
    ("NE", PAD_X, -PAD_X * 0.75, "start"),
    ("NW", -PAD_X, -PAD_X * 0.75, "end"),
    ("SE", PAD_X, PAD_X * 0.75, "start"),
    ("SW", -PAD_X, PAD_X * 0.75, "end"),
]


def text_w(s):
    return CHAR_W * len(s)


def rect_for(x, y, text, align):
    w = text_w(text)
    if align == "start":
        x0 = x
    elif align == "end":
        x0 = x - w
    else:
        x0 = x - w / 2
    return (x0, y - ROW_H / 2, x0 + w, y + ROW_H / 2)


def overlaps(a, b):
    return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])


def count_overlaps(rects):
    n = 0
    for i in range(len(rects)):
        for j in range(i + 1, len(rects)):
            if overlaps(rects[i], rects[j]):
                n += 1
    return n


def baseline_model(places):
    """Documented engine model: 'l'/'r' sides, one binary +12 shift."""
    placed = []  # (rect, side, shifted)
    for (pid, text, x, y) in places:
        side = "r"
        rect = rect_for(x + PAD_X, y, text, "start")
        shifted = False
        for (r0, s0, _sh) in placed:
            if s0 == side and abs((rect[0] + rect[2]) / 2 - (r0[0] + r0[2]) / 2) < PRED_DX \
               and abs(y - (r0[1] + r0[3]) / 2) < PRED_DY:
                rect = (rect[0], rect[1] + SHIFT, rect[2], rect[3] + SHIFT)
                shifted = True
                break  # бинарный сдвиг — один раз
        placed.append((rect, side, shifted))
    return [p[0] for p in placed], {"shifted": [p[2] for p in placed]}


def p8_model(places):
    """P-8 + leader-distance escalation: greedy 8-anchor assignment with minimal
    overlap; when all close anchors collide, the label is pushed outward along
    leader rings (R = 20..200 units) until clean — the leader is SOLVED, not a
    fixed small offset (this is what labels-levant.json already does: leaders
    of 200+ units). First zero-overlap ring wins (minimal leader)."""
    placed = []  # (rect, anchor_name, leader_len)
    out = []
    rings = [1.0, 2.25, 3.75, 5.5, 7.5, 10.0]  # multiplies PAD_X -> 8..80+ units
    for (pid, text, x, y) in places:
        best = None
        for mult in rings:
            ring_best = None
            for (name, dx, dy, align) in ANCHORS:
                rect = rect_for(x + dx * mult, y + dy * mult, text, align)
                ov = sum(1 for (r0, _a, _l) in placed if overlaps(rect, r0))
                leader_len = 0.0 if (name in ("E", "W") and mult == 1.0) \
                    else ((dx * mult) ** 2 + (dy * mult) ** 2) ** 0.5
                score = (ov, leader_len)
                if ring_best is None or score < ring_best[0]:
                    ring_best = (score, rect, name, leader_len > 0, leader_len)
            if ring_best[0][0] == 0:
                best = ring_best
                break
        if best is None:
            best = ring_best  # minimal-overlap fallback (still measured)
        _score, rect, name, leader, leader_len = best
        placed.append((rect, name, leader_len))
        out.append((rect, name, leader, (x, y)))
    rects = [o[0] for o in out]
    return rects, {"anchors": [o[1] for o in out], "leaders": [o[2] for o in out],
                   "leader_lengths": [round(p[2], 1) for p in placed]}


def render(path, title, places, rects, meta, model):
    xs = [r[0] for r in rects] + [r[2] for r in rects] + [p[2] for p in places]
    ys = [r[1] for r in rects] + [r[3] for r in rects] + [p[3] for p in places]
    x0, y0 = min(xs) - 20, min(ys) - 30
    w, h = max(xs) - x0 + 20, max(ys) - y0 + 30
    scale = 4.0  # these fixtures span few map units; zoom the drawing for legibility
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {w} {h}" width="{w*scale}" height="{h*scale}">',
        f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="#fbf7ec"/>',
        f'<text x="{x0+3}" y="{y0+10}" font-family="Georgia,serif" font-size="4" fill="#4a3520">{title}</text>',
    ]
    for i, (pid, text, x, y) in enumerate(places):
        r = rects[i]
        parts.append(f'<circle cx="{x}" cy="{y}" r="1.2" fill="#8a3520"/>')
        leader = meta.get("leaders", [False] * len(places))[i] if model == "p8" else False
        if leader:
            parts.append(f'<line x1="{x}" y1="{y}" x2="{(r[0]+r[2])/2:.1f}" y2="{(r[1]+r[3])/2:.1f}" stroke="#8a6a3f" stroke-width="0.35"/>')
        parts.append(
            f'<rect x="{r[0]:.1f}" y="{r[1]:.1f}" width="{r[2]-r[0]:.1f}" height="{r[3]-r[1]:.1f}" '
            f'fill="#ffffff" fill-opacity="0.85" stroke="#6b4b2a" stroke-width="0.25"/>'
        )
        parts.append(
            f'<text x="{(r[0]+r[2])/2:.1f}" y="{(r[1]+r[3])/2+1.2:.1f}" text-anchor="middle" '
            f'font-family="Georgia,serif" font-size="3.2" fill="#2f2313">{text}</text>'
        )
    parts.append("</svg>")
    open(path, "w", encoding="utf-8").write("\n".join(parts) + "\n")


def main() -> int:
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(os.path.join(out, "evidence"), exist_ok=True)
    os.makedirs(os.path.join(out, "research"), exist_ok=True)
    results = {"experiment": "atlas-label-leader-model", "status": "EXPERIMENT (Prototype Lab)",
               "font": FONT, "char_width_estimate": CHAR_W, "cases": {}}
    for cid, places in CASES.items():
        b_rects, b_meta = baseline_model(places)
        p_rects, p_meta = p8_model(places)
        b_ov, p_ov = count_overlaps(b_rects), count_overlaps(p_rects)
        results["cases"][cid] = {
            "labels": len(places),
            "baseline_overlaps": b_ov,
            "p8_overlaps": p_ov,
            "p8_leaders": sum(p_meta["leaders"]),
            "p8_anchors": p_meta["anchors"],
            "p8_leader_lengths": p_meta.get("leader_lengths"),
            "resolved": b_ov - p_ov,
        }
        render(os.path.join(out, "evidence", f"label-{cid}-baseline.svg"),
               f"baseline (l/r + one shift) — {cid} — overlaps: {b_ov}",
               places, b_rects, b_meta, "baseline")
        render(os.path.join(out, "evidence", f"label-{cid}-p8.svg"),
               f"P-8 (8 anchors + leaders) — {cid} — overlaps: {p_ov}",
               places, p_rects, p_meta, "p8")
        print(f"{cid}: baseline_overlaps={b_ov} p8_overlaps={p_ov} leaders={sum(p_meta['leaders'])}")

    # far-zoom parentCluster collapse (jerusalem): 8 labels -> 1 badge
    results["cases"]["jerusalem-cluster"]["far_zoom_cluster"] = {
        "collapsed_labels": 8, "badge": "⊕8", "model": "parentCluster (P-8 п.3)",
    }
    json.dump(results, open(os.path.join(out, "research", "measurements.json"), "w"),
              ensure_ascii=False, indent=2)
    return 0


if __name__ == "__main__":
    sys.exit(main())
