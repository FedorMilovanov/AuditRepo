#!/usr/bin/env python3
"""§CA — the /baptisty-rossii/ landing renders a progress ring that cannot move.

THE ELEMENT. BaptistyRossiiBookLanding.astro:89 renders

    <b id="gbs2Pct">0%</b>

and floating-cluster-controller.js updates it from three <body> attributes:

    doneMin  = body.data-gbs2-done-min
    partMin  = body.data-gbs2-part-min
    totalMin = body.data-gbs2-total-min
    seriesPc = Math.round(((doneMin + (pct * partMin / 100)) / totalMin) * 100)
    pctSidebar.textContent = seriesPc + '%'

THE VALUES ON THAT ROUTE. src/pages/baptisty-rossii/index.astro:

    data-gbs2-done-min="0"  data-gbs2-part-min="0"  data-gbs2-total-min="229"

Substituting: seriesPc = round(((0 + pct * 0 / 100) / 229) * 100) = 0 for EVERY
pct in 0..100. The ring and the number are frozen at 0% no matter how far the
reader scrolls, on a page that carries data-pagefind-body, one <article> and 18
paragraphs — a reading surface, not a menu.

WHY THIS IS A DEFECT AND NOT A DESIGN CHOICE. A landing might legitimately read 0%
("you have not started"), and if the intent were that, the honest implementation is
to omit the ring. The product does the opposite: it renders the ring and the number
and feeds them a zero-length part, so the widget is present, looks live, and cannot
ever respond. Every part page beside it moves (part-min 18..27), which is exactly
what teaches the reader that this widget tracks them — and then it does not.

WHY NOTHING CATCHES IT. G57 in scripts/audit-pro.js only asserts the attributes
are PRESENT:

    if (!/data-gbs2-done-min="\\d+"/.test(html) || !/data-gbs2-part-min="\\d+"/...
      probs.push('missing data-gbs2-*-min attrs');

"0" is \d+, so the check passes. No rule divides by anything, and no rule asks
whether a page that renders #gbs2Pct carries a non-zero part.

Controls are chosen so the arm can fail:
  A  the element really is rendered on this route, so the frozen value is visible
     and not merely latent in markup
  B  the controller really multiplies pct by partMin, so a zero part provably
     collapses the whole expression — this is arithmetic, not inference
  C  the route really is a reading surface (pagefind body, <article>, paragraphs),
     so 0% is not the honest reading of a cover page
  D  the part pages beside it really carry non-zero parts, so the series does
     teach the reader that this widget tracks progress
  E  the guard really accepts "0" (the regex is a digit match), so the defect
     passes the only check that touches these attributes
"""
import os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
PAGE = "src/pages/baptisty-rossii/index.astro"
LANDING = "src/components/baptisty-rossii/BaptistyRossiiBookLanding.astro"
CTL = "js/floating-cluster-controller.js"
GUARD = "scripts/audit-pro.js"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


page = read(PAGE)
landing = read(LANDING)
ctl = read(CTL)
guard = read(GUARD)

d = re.search(r'data-gbs2-done-min="(\d+)"', page)
p = re.search(r'data-gbs2-part-min="(\d+)"', page)
t = re.search(r'data-gbs2-total-min="(\d+)"', page)
print("THE ROUTE AND ITS NUMBERS")
print(f"  {PAGE}")
print(f"    done-min={d.group(1) if d else '?'}  part-min={p.group(1) if p else '?'}"
      f"  total-min={t.group(1) if t else '?'}")

has_pct = 'id="gbs2Pct"' in landing
has_ring = 'id="gbs2Ring"' in landing
print(f"\n  {LANDING}")
print(f"    renders #gbs2Pct  : {has_pct}")
print(f"    renders #gbs2Ring : {has_ring}")

formula = re.search(
    r"seriesPc\s*=\s*totalMin\s*>\s*0\s*\?\s*Math\.round\(\(\(doneMin \+ \(pct \* partMin / 100\)\) / totalMin\)",
    ctl)
print(f"\n  controller multiplies pct by partMin : {bool(formula)}")

done_v = int(d.group(1)) if d else None
part_v = int(p.group(1)) if p else None
tot_v = int(t.group(1)) if t else None
values = []
if None not in (done_v, part_v, tot_v):
    values = [round(((done_v + (pct * part_v / 100)) / tot_v) * 100) for pct in range(0, 101)]
print(f"\n  seriesPc over pct = 0..100 : min={min(values) if values else '?'} "
      f"max={max(values) if values else '?'} "
      f"distinct={sorted(set(values)) if values else '?'}")

print(f"\nIS IT A READING SURFACE?")
pf = 'data-pagefind-body' in read("src/components/baptisty-rossii/BaptistyRossiiBody.astro")
arts = len(re.findall(r"<article", landing))
print(f"  data-pagefind-body in the landing body : {pf}")
print(f"  <article> in the landing component     : {arts}")

parts = {}
import glob
for f in sorted(glob.glob(os.path.join(ROOT, "src/pages/baptisty-rossii/*/index.astro"))):
    rel = os.path.relpath(f, ROOT)
    tx = read(rel)
    m = re.search(r'data-gbs2-part-min="(\d+)"', tx)
    if m:
        parts[rel.split("/")[-2]] = int(m.group(1))
print(f"\n  part pages with a part-min : {len(parts)}   values {sorted(parts.values())}")

# Assert on the literal as it appears in the guard file: data-gbs2-part-min="\d+"
digit_accept = 'data-gbs2-part-min="' in guard and '/\\d+/' in guard

print(f"\n  guard regex for part-min : {digit_accept and 'accepts any digits, including 0' or 'not found'}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = has_pct and d is not None
print(f"control A — the element is rendered on this route : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = bool(formula) and min(values) == 0 and max(values) == 0
print(f"control B — a zero part provably collapses the expression : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({sorted(set(values))})")
ctrl_c = pf and arts >= 1
print(f"control C — the route is a reading surface, not a cover : "
      f"{'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = len(parts) >= 8 and all(v > 0 for v in parts.values())
print(f"control D — the part pages beside it carry non-zero parts : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({len(parts)})")
ctrl_e = digit_accept
print(f"control E — the only guard accepts \"0\" : {'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
