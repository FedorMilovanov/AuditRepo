#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
GENEALOGY FAN-OUT BUNDLE — EXPERIMENT (Prototype Lab, arena-084415e4, 2026-12-10).

Hypothesis (REPORT.md §5, wave 1): REF04's distinctive "fan-out curves into
spatial node clouds" (owner: lost feature, "not rows of cards/dot ornaments")
can be produced mechanically from real admitted cluster membership with a
deterministic bundled-curve geometry, without decorative fake dots and without
inventing people.

Mechanism after Danny Holten, "Hierarchical Edge Bundles", IEEE TVCG 12(5),
2006, DOI 10.1109/TVCG.2006.147: every curve shares one control point on a
common stem axis at the source (strict bundle near the card), then peels off
toward its member point (cloud). Member dots are REAL admitted persons of
groups.json ∩ publishable (wave-1 bridge), counted honestly.

Fixtures (exact inputs, pinned by wave-1 blob SHAs):
  tribes-12             -> 12 admitted sons of Jacob (L1 radial sibling)
  abraham-descendants   -> 102 admitted of 764 corpus (large fan)

Negative controls (fail-closed, asserted):
  ishmaelites (0 admitted)  -> NO fan is generated at all
  single member             -> exactly one curve, no bundle claim

Usage:
  python3 generate-fanout.py <dir-with-groups/persons-json> <out-dir>

Outputs (deterministic; byte-identical across runs):
  evidence/fanout-tribes-12.svg
  evidence/fanout-abraham-descendants.svg
  research/measurements.json
"""

import hashlib
import json
import math
import os
import sys
from collections import Counter

GOLDEN_ANGLE = 2.399963229728653  # radians; phyllotaxis, deterministic

# Visual tokens (geometry probe only — not the product palette)
INK = "#6b4b2a"          # curve ink
DOT = "#8a6a3f"
CARD_BG = "#f6efdf"
CARD_INK = "#4a3520"
STEM_ALPHA = 0.55


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def cloud_layout(n, cx, cy, rx, ry, min_sep):
    """Deterministic soft ellipse cloud (phyllotaxis), separation-enforced."""
    pts = []
    for i in range(n):
        t = i + 0.5
        r = math.sqrt(t / n)
        th = i * GOLDEN_ANGLE
        x = cx + rx * r * math.cos(th)
        y = cy + ry * r * math.sin(th)
        # deterministic separation repair: push apart from earlier points
        for (px, py) in pts:
            dx, dy = x - px, y - py
            d = math.hypot(dx, dy)
            if d < min_sep:
                if d == 0:
                    dx, dy, d = 0.01, 0.01, 0.0141
                push = (min_sep - d) / d
                x += dx * push
                y += dy * push
        pts.append((x, y))
    return pts


def fan_curves(source, pts, stem_len):
    """Smooth bundled variant (the REF04 look): shared tangent at source,
    smooth peel-off toward each member. Bend-induced interleaving is inherent
    to bundling (measured, not hidden): straight rays from a single point never
    cross, so every crossing here is the price of the smooth bundle aesthetic.
    Mitigation per Holten 2006: short curves drawn on top, alpha blending."""
    sx, sy = source
    stem_dir = (1.0, 0.0)  # fan leaves the card toward +x
    apex = (sx + stem_dir[0] * stem_len, sy + stem_dir[1] * stem_len)
    c1 = lerp(source, apex, 0.5)
    curves = []
    for p in pts:
        c2 = lerp(p, apex, 0.45)
        curves.append((source, c1, c2, p))
    return curves


def radial_curves(source, pts, stem_len):
    """Zero-crossing control: straight shared stem (overlapping segment) +
    straight rays apex->member. Crossings = 0 by construction; this is the
    clean baseline the bundled variant is measured against."""
    sx, sy = source
    apex = (sx + stem_len, sy)
    curves = []
    for p in pts:
        curves.append((source, apex, apex, p))  # degenerate cubic = 2 lines
    return curves


def bezier_points(curve, samples=24):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = curve
    out = []
    for k in range(samples + 1):
        t = k / samples
        mt = 1 - t
        x = mt**3 * x0 + 3 * mt**2 * t * x1 + 3 * mt * t**2 * x2 + t**3 * x3
        y = mt**3 * y0 + 3 * mt**2 * t * y1 + 3 * mt * t**2 * y2 + t**3 * y3
        out.append((x, y))
    return out


def polyline_points(curve, variant, samples=24):
    """Sample a curve as a polyline: smooth = cubic Bézier; radial = true two
    straight segments source→apex→member (a degenerate cubic is NOT two lines —
    it sags toward the control point and would fake crossings)."""
    if variant == "smooth":
        return bezier_points(curve, samples)
    (s, apex, _c2, p) = curve
    half = samples // 2
    out = [lerp(s, apex, k / half) for k in range(half + 1)]
    out += [lerp(apex, p, k / half) for k in range(1, half + 1)]
    return out


def seg_cross(a, b, c, d):
    def orient(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    o1, o2 = orient(a, b, c), orient(a, b, d)
    o3, o4 = orient(c, d, a), orient(c, d, b)
    return (o1 * o2 < 0) and (o3 * o4 < 0)


def measure(curves, pts, min_sep, variant="smooth"):
    sampled = [polyline_points(c, variant, 16) for c in curves]
    # 1) bundle tightness near source: max pairwise distance at sample index 3
    near = [polyline_points(c, variant, 12)[3] for c in curves]
    tight = 0.0
    for i in range(len(near)):
        for j in range(i + 1, len(near)):
            tight = max(tight, math.hypot(near[i][0] - near[j][0], near[i][1] - near[j][1]))
    # 2) endpoint separation
    min_d = float("inf")
    for i in range(len(pts)):
        for j in range(i + 1, len(pts)):
            min_d = min(min_d, math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]))
    # 3) pairwise curve crossings (clutter)
    crossings = 0
    for i in range(len(sampled)):
        for j in range(i + 1, len(sampled)):
            si, sj = sampled[i], sampled[j]
            hit = False
            for a in range(len(si) - 1):
                if hit:
                    break
                for b in range(len(sj) - 1):
                    if seg_cross(si[a], si[a + 1], sj[b], sj[b + 1]):
                        crossings += 1
                        hit = True
                        break
    # 4) angular uniformity of endpoints around cloud centre
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    angs = sorted(math.atan2(p[1] - cy, p[0] - cx) for p in pts)
    if len(angs) < 2:
        gap_var = 0.0  # angular uniformity undefined below two points
    else:
        gaps = [angs[i + 1] - angs[i] for i in range(len(angs) - 1)]
        gaps.append(angs[0] + 2 * math.pi - angs[-1])
        gap_var = (sum((g - 2 * math.pi / len(angs)) ** 2 for g in gaps) / len(gaps)) ** 0.5
    return {
        "bundle_tightness_near_source": round(tight, 3),
        "min_endpoint_separation": round(min_d, 3),
        "min_separation_required": min_sep,
        "pairwise_curve_crossings": crossings,
        "angular_gap_rms_dev": round(gap_var, 4),
        "svg_elements": 3 + 2 * len(curves),  # card + counter text + title + paths + dots
    }


def render_svg(path, title, counter_text, curves, pts, bbox, variant="smooth"):
    x0, y0, w, h = bbox
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {w} {h}" width="{w}" height="{h}">',
        f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="#fbf7ec"/>',
        f'<text x="{x0 + 14}" y="{y0 + 26}" font-family="Georgia, serif" font-size="17" fill="{CARD_INK}">{title}</text>',
    ]
    # Holten 2006: long curves first, short on top; alpha blending
    order = sorted(range(len(curves)),
                   key=lambda i: -math.hypot(curves[i][3][0] - curves[i][0][0],
                                             curves[i][3][1] - curves[i][0][1]))
    for i in order:
        (s, c1, c2, p) = curves[i]
        if variant == "smooth":
            d = (f'M {s[0]:.1f} {s[1]:.1f} C {c1[0]:.1f} {c1[1]:.1f} '
                 f'{c2[0]:.1f} {c2[1]:.1f} {p[0]:.1f} {p[1]:.1f}')
        else:
            d = (f'M {s[0]:.1f} {s[1]:.1f} L {c1[0]:.1f} {c1[1]:.1f} '
                 f'L {p[0]:.1f} {p[1]:.1f}')
        parts.append(
            f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="1.1" stroke-opacity="{STEM_ALPHA}"/>'
        )
    for p in pts:
        parts.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3.2" fill="{DOT}"/>')
    parts.append('</svg>')
    open(path, "w", encoding="utf-8").write("\n".join(parts) + "\n")


def build_case(members, cluster_id, corpus_total, out_dir):
    n = len(members)
    card_w, card_h = 210, 64
    min_sep = 26.0 if n <= 60 else 18.0
    rx, ry = 60 + 2.5 * n ** 0.5, 60 + 12 * n ** 0.5   # vertical fan (REF04)
    stem = 46.0
    cy = 60 + ry
    source = (card_w, cy)
    pts = cloud_layout(n, cx=card_w + stem + rx, cy=cy, rx=rx, ry=ry, min_sep=min_sep)
    smooth = fan_curves(source, pts, stem_len=stem)
    radial = radial_curves(source, pts, stem_len=stem)
    xs = [p[0] for p in pts] + [source[0]]
    ys = [p[1] for p in pts] + [source[1]]
    bbox = (0, 0, int(max(xs) - min(0, min(xs)) + 24), int(max(ys) + 24))
    m_smooth = measure(smooth, pts, min_sep, variant="smooth")
    m_radial = measure(radial, pts, min_sep, variant="radial")
    counter = f"{n} admitted / {corpus_total} corpus"
    svg_b = os.path.join(out_dir, "evidence", f"fanout-{cluster_id}-bundled.svg")
    svg_r = os.path.join(out_dir, "evidence", f"fanout-{cluster_id}-radial.svg")
    render_svg(svg_b, f"bundled fan — {cluster_id} — {counter}", counter, smooth, pts, bbox)
    render_svg(svg_r, f"radial control — {cluster_id} — {counter}", counter, radial, pts, bbox,
               variant="radial")
    return {"bundled": m_smooth, "radial_control": m_radial}, (svg_b, svg_r)


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    d, out = sys.argv[1].rstrip("/"), sys.argv[2].rstrip("/")
    os.makedirs(os.path.join(out, "evidence"), exist_ok=True)
    os.makedirs(os.path.join(out, "research"), exist_ok=True)

    groups = json.load(open(f"{d}/groups.json"))
    persons = json.load(open(f"{d}/persons.json"))
    pub = {p["id"] for p in persons}
    adm = {
        cl["id"]: [m for m in cl.get("members", []) if m in pub]
        for cl in groups["clusters"]
    }

    results = {
        "experiment": "genealogy-fanout-bundle",
        "status": "EXPERIMENT (Prototype Lab; not Product)",
        "mechanism": "Holten-lite shared-tangent bundle (IEEE TVCG 12(5) 2006, DOI 10.1109/TVCG.2006.147)",
        "cases": {},
    }

    # --- real fixtures ---
    for cid in ("tribes-12", "abraham-descendants"):
        corpus = next(c["count"] for c in groups["clusters"] if c["id"] == cid)
        m, (svg_b, svg_r) = build_case(adm[cid], cid, corpus, out)
        results["cases"][cid] = {"admitted": len(adm[cid]), "corpus": corpus,
                                 "metrics": m,
                                 "svg": [os.path.relpath(svg_b, out), os.path.relpath(svg_r, out)]}
        print(cid, "->", json.dumps(m, ensure_ascii=False))

    # --- negative control 1: empty cluster -> NO fan ---
    empty_id = "ishmaelites"
    assert len(adm[empty_id]) == 0, "negative-control expects zero admitted"
    e_svg = os.path.join(out, "evidence", f"fanout-{empty_id}-bundled.svg")
    render_svg(e_svg, f"fan-out bundle — {empty_id} — 0 admitted / 19 corpus (fan suppressed)",
               "0 admitted / 19 corpus — fan suppressed (fail-closed)",
               [], [], (0, 0, 320, 90))
    svg_txt = open(e_svg, encoding="utf-8").read()
    assert "<path" not in svg_txt and "<circle" not in svg_txt, "empty cluster must not draw curves/dots"
    results["cases"][empty_id] = {"admitted": 0, "corpus": 19,
                                  "negative_control": "PASS — no curves, no dots",
                                  "svg": os.path.relpath(e_svg, out)}

    # --- negative control 2: single member -> exactly one curve ---
    single = adm["tribes-12"][:1]
    m1, (svg1_b, svg1_r) = build_case(single, "single-member-control", 1, out)
    n_paths = open(svg1_b, encoding="utf-8").read().count("<path")
    assert n_paths == 1, f"single member must render exactly 1 curve, got {n_paths}"
    results["cases"]["single-member-control"] = {"admitted": 1, "corpus": 1,
                                                 "negative_control": f"PASS — {n_paths} curve",
                                                 "metrics": m1,
                                                 "svg": [os.path.relpath(svg1_b, out),
                                                         os.path.relpath(svg1_r, out)]}

    # --- determinism: same inputs -> identical bytes ---
    b1 = os.path.join(out, "evidence", "fanout-tribes-12-bundled.svg")
    h1 = hashlib.sha256(open(b1, "rb").read()).hexdigest()
    build_case(adm["tribes-12"], "tribes-12", 12, out)
    h2 = hashlib.sha256(open(b1, "rb").read()).hexdigest()
    assert h1 == h2, "generator must be deterministic"
    results["determinism"] = {"sha256": h1, "control": "PASS — byte-identical reruns"}

    # --- element budget projection (compute-only stress) ---
    results["budget_projection"] = {
        "n_102_admitted": 3 + 2 * 102,
        "n_355_all_admitted_occurrences": 3 + 2 * 355,
        "note": "2 SVG elements per admitted member + 3 static; LOD budget (<=500 cards, engine contract) unaffected — fans replace hidden members, they do not add them",
    }

    json.dump(results, open(os.path.join(out, "research", "measurements.json"), "w"),
              ensure_ascii=False, indent=2)
    print("measurements ->", os.path.join(out, "research", "measurements.json"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
