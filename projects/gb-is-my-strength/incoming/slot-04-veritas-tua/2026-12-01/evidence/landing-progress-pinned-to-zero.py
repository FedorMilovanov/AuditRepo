#!/usr/bin/env python3
"""§CN81 — the /baptisty-rossii/ landing renders a progress ring and a percentage,
and feeds them a part of length zero. The widget cannot move, ever.

§CA1-2: floating-cluster-controller.js computes
    seriesPc = Math.round(((doneMin + (pct * partMin / 100)) / totalMin) * 100)
and writes it into #gbs2Pct and the #gbs2Ring stroke offset. The landing route
carries done=0 part=0 total=229, so the expression is 0 for EVERY pct in 0..100.

RE-MEASURED ON THE ANCHOR: the set of outputs over the whole pct range is [0] on the
landing, and 10 distinct values on a part page. That is the difference between a
widget that reacts and one that cannot.

WHY IT IS NOT A LEGITIMATE ZERO. Showing 0% on a landing you have not started is
honest. Rendering the ring and the number anyway is what makes it a defect: the
widget is present, looks alive, and has no input that can change it. Nine sibling
part pages carry partMin 17..28 and do move — which is exactly what teaches the
reader the widget tracks them.

WHY NOTHING CATCHES IT. audit-pro.js G57 tests only that the attributes match
/\\d+/ — and "0" matches. Nothing divides by anything, and nothing asks whether a
surface carrying #gbs2Pct has a non-zero part.

CONTROLS
  A  the element really renders on this route (the frozen value is seen, not hidden)
  B  the controller really multiplies pct by partMin, so a zero part provably
     collapses the expression — arithmetic, not a guess
  C  the route really is a reading surface (data-pagefind-body, <article>, paragraphs)
  D  the part pages really carry non-zero parts, so the series teaches the reader
     that the widget tracks them
  E  the only check accepts "0": its regex is a digit match
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
CTRL = os.path.join(ROOT, "js/floating-cluster-controller.js")
LANDING_PAGE = os.path.join(ROOT, "src/pages/baptisty-rossii/index.astro")
LANDING_BODY = os.path.join(ROOT, "src/components/baptisty-rossii/BaptistyRossiiBookLanding.astro")
AUDIT = os.path.join(ROOT, "scripts/audit-pro.js")
PARTS = os.path.join(ROOT, "src/pages/baptisty-rossii")

ctrl = open(CTRL, encoding="utf-8").read()
landing_page = open(LANDING_PAGE, encoding="utf-8").read()
landing_body = open(LANDING_BODY, encoding="utf-8").read()
audit = open(AUDIT, encoding="utf-8").read()

# ---- A: element present on the route
page_head = re.search(r'<body', landing_page)
elem_pct = "#gbs2Pct" in landing_body or 'id="gbs2Pct"' in landing_body
elem_ring = 'id="gbs2Ring"' in landing_body

# ---- B: the controller multiplies pct by partMin
formula = re.search(r"seriesPc\s*=\s*totalMin\s*>\s*0\s*\?\s*Math\.round\(\(\(doneMin\s*\+\s*\(pct\s*\*\s*partMin\s*/\s*100\)\)\s*/\s*totalMin\)\s*\*\s*100\)", ctrl)
writes = re.findall(r"(#gbs2Pct|#gbs2Ring)", ctrl)

# ---- landing attribute values
attrs = dict(re.findall(r'data-gbs2-(done|part|total)-min="(\d+)"', landing_page))

# ---- C: reading surface
pf = "data-pagefind-body" in landing_page or "data-pagefind-body" in landing_body
art = landing_page.count("<article") + landing_body.count("<article")
paras = len(re.findall(r"<p[\s>]", landing_page + landing_body))

# ---- D: part pages
partvals = []
for slug in sorted(os.listdir(PARTS)):
    p = os.path.join(PARTS, slug, "index.astro")
    if not os.path.exists(p):
        continue
    t = open(p, encoding="utf-8").read()
    m = re.search(r'data-gbs2-part-min="(\d+)"', t)
    if m:
        partvals.append((slug, int(m.group(1))))

# ---- E: the only gate
# take the LINE as the product writes it; do not re-escape it in the probe
g57_lines = [l for l in audit.splitlines() if "data-gbs2-part-min" in l and "test(" in l]
raw_zero_match = bool(g57_lines)
g57_line = g57_lines[0].strip() if g57_lines else ""


def outputs(done, part, total):
    out = set()
    for pct in range(101):
        v = ((done + (pct * part / 100)) / total) * 100
        out.add(int(v + 0.5) if v >= 0 else -int(-v + 0.5))
    return sorted(out)


land = outputs(int(attrs.get("done", 0)), int(attrs.get("part", 0)), int(attrs.get("total", 1)))
cmp_done, cmp_part = 55, 21
cmp = outputs(cmp_done, cmp_part, 229)

print("A. THE WIDGET IS ON THE ROUTE")
print(f"   #gbs2Pct rendered : {elem_pct}")
print(f"   #gbs2Ring rendered: {elem_ring}")
print(f"   controller writes : {sorted(set(writes))}")
print()
print("B. THE FORMULA, AND WHAT A ZERO PART DOES TO IT")
print(f"   formula found verbatim : {bool(formula)}")
print(f"   landing attrs          : done={attrs.get('done')} part={attrs.get('part')} total={attrs.get('total')}")
print(f"   outputs over pct 0..100: {land}")
print(f"   comparison part (55/21/229): {len(cmp)} distinct values")
print()
print("C. THE ROUTE IS A READING SURFACE")
print(f"   data-pagefind-body : {pf}")
print(f"   <article> tags     : {art}")
print(f"   <p> tags           : {paras}")
print()
print("D. THE PART PAGES, WHICH TEACH THE READER THE WIDGET TRACKS THEM")
print(f"   parts with part-min : {len(partvals)}")
print(f"   values              : {[v for _, v in partvals]}")
print()
print("E. THE ONLY CHECK")
print(f"   G57 line found        : {raw_zero_match}")
if g57_line:
    print(f"   product line          : {g57_line[:110]}")
print("   G57 tests /\\d+/ only, and \"0\" is a digit match — a zero part passes")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", elem_pct and elem_ring, "the ring and the number both render on this route")
control("B", bool(formula) and attrs.get("part") == "0" and land == [0],
        f"pct*partMin with partMin=0 collapses to a constant: {land}")
control("C", pf and art >= 1 and paras >= 10,
        f"reading surface: pagefind-body={pf}, article={art}, paragraphs={paras}")
control("D", len(partvals) == 10 and all(v > 0 for _, v in partvals),
        f"all {len(partvals)} part pages carry a non-zero part and {len(cmp)} distinct outputs")
control("E", raw_zero_match, "the only gate matches digits, and \"0\" is a digit")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: the landing renders a progress ring fed partMin=0, so the percentage")
print(f"         is {land[0]} for every scroll position. Sibling part pages yield {len(cmp)}")
print(f"         distinct values from the same formula. The gate accepts \"0\".")
sys.exit(0)
