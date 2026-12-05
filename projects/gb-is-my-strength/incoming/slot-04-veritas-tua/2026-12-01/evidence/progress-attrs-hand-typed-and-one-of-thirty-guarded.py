#!/usr/bin/env python3
"""§BZ — the progress bar's three numbers are typed by hand into ten pages, and the
audit that is supposed to guard them checks only the total, on the landing.

WHAT THE READER SEES. floating-cluster-controller.js computes the series percentage:

    var doneMin  = Number(document.body.getAttribute('data-gbs2-done-min') || 0);
    var partMin  = Number(document.body.getAttribute('data-gbs2-part-min') || 0);
    var totalMin = Number(document.body.getAttribute('data-gbs2-total-min') || 0);
    var seriesPc = totalMin > 0
      ? Math.round(((doneMin + (pct * partMin / 100)) / totalMin) * 100)
      : pct;

So the visible percentage is a function of three literals on <body>. Getting
doneMin wrong on any page shows the reader the wrong place in the series.

WHERE THE NUMBERS LIVE. src/components/article-pilots/_shared/series/
baptistFlatSeriesConfig.ts holds all thirty of them as typed fields, and its
arithmetic is PERFECT: for all ten parts, readingProgressDoneMin equals the sum of
the preceding parts, and the total of the ten parts (229) equals
readingProgressTotalMin. The same is true of the pastor core (nine parts,
146 + 11 = 157 = CORE_TOTAL_MIN).

BUT the ten part pages do not read that config for these fields. Each page's
.astro holds its own hand-typed triple:

    src/pages/baptisty-rossii/<slug>/index.astro
      data-gbs2-done-min="…" data-gbs2-part-min="…" data-gbs2-total-min="229"

Measured today the thirty hand-typed values agree with the config — so nothing is
visibly wrong yet. What is wrong is that nothing holds them together.

WHAT THE GUARD ACTUALLY CHECKS. scripts/baptisty-rossii-visual-parity-audit.js:

    mustContain('route explicit total minutes', page, 'data-gbs2-total-min="229"');

`page` is the LANDING route only. The audit never reads done-min or part-min from
any page, never reads any of the ten part routes' attributes, and never compares a
page attribute to the config. So of 30 values that drive a user-visible percentage,
the audit pins ONE (the total), on ONE page (which is not one of the ten parts).

WHY THIS IS A DEFECT AND NOT A STYLE NOTE. The three numbers are independent
literals in two places (config and page) that must agree for the bar to be right,
and the only automated guard touches one of the thirty. A wrong doneMin on any part
page — the exact field that carries the cumulative offset — ships a bar that lies,
and no test in the product can see it.

Controls are chosen so the arm can fail:
  A  the controller really computes the percentage from those three attributes, so
     they are load-bearing, not decorative
  B  the config's arithmetic is currently correct, so this is not a data bug being
     dressed up as a mechanism bug — the values agree TODAY and the point is that
     nothing keeps them agreeing
  C  the pages really carry their own literals, i.e. two independent sources exist
  D  the audit really checks only the total and really does not cover the ten part
     routes, so the guard's scope is measurably narrower than the data it guards
  E  the two sources agree today, so the finding is verified as latent rather than
     live — stated as such rather than inflated into a current error
"""
import glob, json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
FLAT = "src/components/article-pilots/_shared/series/baptistFlatSeriesConfig.ts"
AUDIT = "scripts/baptisty-rossii-visual-parity-audit.js"
CONTROLLER = "js/floating-cluster-controller.js"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


# ---- A. the controller --------------------------------------------------
ctl = read(CONTROLLER)
uses = all(s in ctl for s in ("data-gbs2-done-min", "data-gbs2-part-min",
                              "data-gbs2-total-min"))
formula = "doneMin + (pct * partMin / 100)) / totalMin" in ctl
print("THE CONSUMER")
print(f"  floating-cluster-controller.js reads all three attributes : {uses}")
print(f"  and computes seriesPc from them                          : {formula}")

# ---- B. the config arithmetic ------------------------------------------
flat = read(FLAT)
vals = [(m.group(1), int(m.group(2)))
        for m in re.finditer(r"readingProgress(DoneMin|PartMin|TotalMin):\s*(\d+)", flat)]
blocks, cur = [], {}
for k, v in vals:
    if k == "DoneMin" and cur:
        blocks.append(cur)
        cur = {}
    cur[k] = v
if cur:
    blocks.append(cur)

run, cfg_bad = 0, []
for b in blocks:
    if b.get("DoneMin") != run:
        cfg_bad.append((b.get("DoneMin"), run))
    run += b.get("PartMin", 0)
cfg_total = blocks[0].get("TotalMin") if blocks else None
print(f"\nTHE CONFIG ({os.path.basename(FLAT)})")
print(f"  parts                         : {len(blocks)}")
print(f"  cumulative offsets correct    : {len(blocks) - len(cfg_bad)} of {len(blocks)}")
print(f"  sum of parts vs TotalMin      : {run} vs {cfg_total}")

# ---- C. the pages' own literals ---------------------------------------
pages = {}
for f in sorted(glob.glob(os.path.join(ROOT, "src/pages/baptisty-rossii/*/index.astro"))):
    rel = os.path.relpath(f, ROOT)
    t = read(rel)
    d = re.search(r'data-gbs2-done-min="(\d+)"', t)
    p = re.search(r'data-gbs2-part-min="(\d+)"', t)
    n = re.search(r'data-gbs2-total-min="(\d+)"', t)
    if d and p and n:
        pages[rel.split("/")[-2]] = (int(d.group(1)), int(p.group(1)), int(n.group(1)))
print(f"\nTHE PAGES")
print(f"  part routes carrying their own three literals : {len(pages)}")
print(f"  values : {len(pages) * 3}")

# ---- D. the audit ------------------------------------------------------
aud = read(AUDIT)
audit_total = 'data-gbs2-total-min="229"' in aud
audit_done = "data-gbs2-done-min" in aud
audit_part = "data-gbs2-part-min" in aud
# A slug being NAMED in the audit is not coverage. What matters is whether the
# audit READS a part page's own astro file. Measure that, not name presence.
covered = [s for s in pages
           if f'./baptisty-rossii/{s}/index.astro' in aud
           or f'"src/pages/baptisty-rossii/{s}/index.astro"' in aud
           or f"'src/pages/baptisty-rossii/{s}/index.astro'" in aud]
print(f"\nTHE GUARD ({os.path.basename(AUDIT)})")
print(f"  pins data-gbs2-total-min=\"229\" : {audit_total}")
print(f"  ever reads data-gbs2-done-min  : {audit_done}")
print(f"  ever reads data-gbs2-part-min  : {audit_part}")
print(f"  reads any of the {len(pages)} part routes' astro : {covered if covered else 'none'}")
print(f"  compares a page attribute to the config : "
      f"{'readingProgress' in aud}")

# ---- E. do the two sources agree today? --------------------------------
cfg_pairs = [(b.get("DoneMin"), b.get("PartMin")) for b in blocks]
page_pairs = [(v[0], v[1]) for v in pages.values()]
same = sorted(cfg_pairs) == sorted(page_pairs)
print(f"\nTHE TWO SOURCES TODAY")
print(f"  config (done, part) pairs : {len(cfg_pairs)}")
print(f"  page   (done, part) pairs : {len(page_pairs)}")
print(f"  they agree : {same}")

# ---- controls ----------------------------------------------------------
print()
ctrl_a = uses and formula
print(f"control A — the controller computes the percentage from the three : "
      f"{'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = len(blocks) == 10 and not cfg_bad and run == cfg_total
print(f"control B — the config arithmetic is correct today : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({len(blocks) - len(cfg_bad)}/{len(blocks)}, {run}=={cfg_total})")
ctrl_c = len(pages) == 10
print(f"control C — the pages carry their own literals (two sources) : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(pages)})")
# reads the file != checks its numbers. The decisive question is whether the audit
# asserts a progress ATTRIBUTE on any part page. It does not: it reads
# sovetskaya-noch only for its evidence component (lines 121-123).
part_route_attrs_checked = bool(re.search(
    r"must(Contain|NotContain)\([^)]*soviet[^)]*data-gbs2", aud, re.I))
print(f"  asserts a progress attribute on a part route : {part_route_attrs_checked}")
ctrl_d = audit_total and not audit_done and not audit_part and not part_route_attrs_checked
print(f"control D — the guard covers 1 of 30 values and 0 of the 10 part routes : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = same
print(f"control E — the two sources agree today, so the finding is latent : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
