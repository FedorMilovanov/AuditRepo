#!/usr/bin/env python3
"""§CN80 — thirty numbers on ten pages drive a visible progress indicator, and the
only gate that looks at any of them asserts ONE string, on a different page.

§BZ1: floating-cluster-controller.js computes the series percentage the reader sees
from three <body> attributes:
    doneMin  = body.getAttribute('data-gbs2-done-min')
    partMin  = body.getAttribute('data-gbs2-part-min')
    totalMin = body.getAttribute('data-gbs2-total-min')
So a wrong doneMin on any page shows the reader the wrong place in the series.

WHERE THE NUMBERS LIVE. Two independent sets:
  config  src/.../baptistFlatSeriesConfig.ts  readingProgress{Done,Part,Total}Min
  pages   src/pages/baptisty-rossii/<slug>/index.astro  data-gbs2-{done,part,total}-min

RE-MEASURED ON THE ANCHOR (what §BZ understated and what it missed):
  * 33 attributes, not 30 — the landing carries its own triple too
    (done=0 part=0 total=229), and the landing is not one of the ten parts.
  * the gate reads the config file and the sovetskaya-noch page, and asserts:
        mustContain('flat source preserves total minutes', flatConfig,
                    'readingProgressTotalMin: 229')     <- ONE value, in the CONFIG
        mustNotContain('Soviet route has no client-side evidence relocation',
                    sovietPage, 'document.getElementById')   <- not a number
    `done-min` and `part-min` appear ZERO times in the whole audit.

So of 33 attributes: 1 is pinned, and it is pinned only against a constant 229 —
the value every route shares. Nothing compares a page against the config, and
nothing compares two copies of the same number.

CONT ROLE. Today the two sets agree 10/10 (done[i] == sum(part[:i]), sum(part) == 229).
There is no visible error and this script does not claim one. The finding is that
the agreement is UNENFORCED: any page can drift and no test in the product sees it.

CONTROLS
  A  the attributes really drive the visible number (not decorative)
  B  the config arithmetic is correct today — this is not a data bug dressed as a
     mechanism bug
  C  the pages really carry their own literals, so there are two sources
  D  the gate pins one value and no attribute on any part route
  E  the two sources agree today, so the finding is latent, not current
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
CTRL = os.path.join(ROOT, "js/floating-cluster-controller.js")
CFG = os.path.join(ROOT, "src/components/article-pilots/_shared/series/baptistFlatSeriesConfig.ts")
PAGES = os.path.join(ROOT, "src/pages/baptisty-rossii")
AUDIT = os.path.join(ROOT, "scripts/baptisty-rossii-visual-parity-audit.js")

ctrl = open(CTRL, encoding="utf-8").read() if os.path.exists(CTRL) else ""
cfg = open(CFG, encoding="utf-8").read()
audit = open(AUDIT, encoding="utf-8").read()

# ---- A: the attributes are load-bearing
reads = re.findall(r"getAttribute\('(data-gbs2-(?:done|part|total)-min)'\)", ctrl)
computes = re.search(r"seriesPc\s*=\s*totalMin\s*>\s*0", ctrl) is not None

# ---- config order
# the key is the OBJECT NAME in BAPTIST_PAGES, not a `slug:` field
order = re.findall(r"^  '([a-z0-9-]+)':\s*\{", cfg, re.M)
done = [int(x) for x in re.findall(r"readingProgressDoneMin:\s*(\d+)", cfg)]
part = [int(x) for x in re.findall(r"readingProgressPartMin:\s*(\d+)", cfg)]
total = [int(x) for x in re.findall(r"readingProgressTotalMin:\s*(\d+)", cfg)]

# ---- C: pages carry their own literals
page_rows = []
for slug in sorted(os.listdir(PAGES)):
    p = os.path.join(PAGES, slug, "index.astro")
    if not os.path.exists(p):
        continue
    t = open(p, encoding="utf-8").read()
    d = re.search(r'data-gbs2-done-min="(\d+)"', t)
    pm = re.search(r'data-gbs2-part-min="(\d+)"', t)
    tm = re.search(r'data-gbs2-total-min="(\d+)"', t)
    if d and pm and tm:
        page_rows.append((slug, int(d.group(1)), int(pm.group(1)), int(tm.group(1))))

# ---- C2: the landing carries its own triple as well (the 31..33 attributes)
LANDING = os.path.join(PAGES, "index.astro")
landing = open(LANDING, encoding="utf-8").read() if os.path.exists(LANDING) else ""
landing_triple = re.findall(r'data-gbs2-(done|part|total)-min="(\d+)"', landing)

# ---- D: what the gate pins
pinned_attrs = re.findall(r"data-gbs2-(done|part|total)-min", audit)
cfg_pins = re.findall(r"mustContain\('([^']*(?:minute|min)[^']*)',\s*(\w+),\s*'([^']*)'\)", audit)
done_part_in_audit = len(re.findall(r"done-min|part-min", audit))

print("A. THE THREE ATTRIBUTES DRIVE THE VISIBLE PERCENTAGE")
print(f"   getAttribute calls in the controller : {sorted(set(reads))}")
print(f"   the controller computes seriesPc     : {computes}")
print()

print("B. THE CONFIG, AND WHETHER ITS ARITHMETIC HOLDS")
print(f"   parts            : {len(done)}")
print(f"   done sequence    : {done}")
print(f"   part sequence    : {part}")
print(f"   totals           : {sorted(set(total))}")
print(f"   done[i]==sum(part[:i]) : {all(done[i] == sum(part[:i]) for i in range(len(done)))}")
print(f"   sum(part)==total : {sum(part) == total[0] if total else False}  ({sum(part)} vs {total[0] if total else '?'})")
print()

print("C. THE PAGES CARRY THEIR OWN SET")
print(f"   routes with all three attributes : {len(page_rows)}")
print(f"   landing triple                   : {landing_triple}")
for slug, d, p, t in page_rows:
    print(f"     {slug:24s} done={d:4d} part={p:3d} total={t}")
print()

print("D. WHAT THE GATE ACTUALLY PINS")
print(f"   attributes named in the audit    : {pinned_attrs or 'none'}")
print(f"   `done-min`/`part-min` occurrences: {done_part_in_audit}")
for label, src, needle in cfg_pins:
    print(f"   pin: «{label}» on {src} == «{needle}»")
print()

# ---- E: do the two sources agree?
by_slug_cfg = {}
for i, slug in enumerate(order):
    if i < len(done):
        by_slug_cfg[slug] = (done[i], part[i], total[i] if i < len(total) else None)
agree = 0
pairs = 0
for slug, d, p, t in page_rows:
    if slug in by_slug_cfg:
        pairs += 1
        if by_slug_cfg[slug][:2] == (d, p):
            agree += 1
print("E. DO THE TWO SOURCES AGREE TODAY?")
print(f"   comparable part routes : {pairs}")
print(f"   (done, part) agree     : {agree}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(set(reads)) == 3 and computes,
        "all three attributes are read and the visible percentage is computed from them")
control("B", len(done) == 10 and all(done[i] == sum(part[:i]) for i in range(len(done)))
        and sum(part) == total[0], "the config arithmetic is correct today")
control("C", len(page_rows) == 10 and len(landing_triple) == 3,
        f"ten part routes carry their own literals ({len(page_rows)}) "
        f"and the landing carries a third triple ({len(landing_triple)} attrs)")
control("D", done_part_in_audit == 0 and len(cfg_pins) >= 1,
        f"the gate pins {len(cfg_pins)} constant in the CONFIG and touches no done/part attribute")
control("E", pairs == 10 and agree == 10,
        f"the two sources agree {agree}/{pairs} — the finding is latent, not a live error")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: {len(page_rows)} pages x 3 attributes + the landing's own triple drive the")
print(f"         reader-visible series position. The single gate asserts one constant (229),")
print(f"         the value every route shares, and never reads an attribute or compares a")
print(f"         page with the config.")
sys.exit(0)
