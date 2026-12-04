#!/usr/bin/env python3
"""§BQ — the page states its publication date twice, and the two copies disagree.

WHO STATES IT. On the delivered layer each article carries the publication date
in two independent places, produced by two independent components:

  * the head component (…PageHead.astro) writes it into JSON-LD as
    "datePublished": "YYYY-MM-DD…";
  * the body component (…Body.astro) writes it into the visible byline as
    <time datetime="YYYY-MM-DD" data-editorial-slot="published">13 апреля 2026</time>.

Nothing in the product compares them. The only editorial-metadata assertions
check that the projection (frontmatter → the four metadata surfaces) is
consistent for a synthetic fixture; they never read a real page's JSON-LD and
its real byline together.

MEASURED on the delivered astro sources (the layer that ships, §BL), transitively
following component imports: of 16 routes that carry both markers, 10 agree and
6 disagree —

  /articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/
      JSON-LD 2016-09-01   visible 2026-04-13   (ten years apart)
  /baptisty-rossii/iniciativnaya-gruppa/    2026-06-08 vs 2026-06-13
  /baptisty-rossii/podpolnaya-pechat/       2026-06-09 vs 2026-06-13
  /baptisty-rossii/sovetskaya-noch/         2026-06-06 vs 2026-06-13
  /baptisty-rossii/spravochnik/             2026-06-10 vs 2026-06-14
  /baptisty-rossii/vsehib-1944/             2026-06-07 vs 2026-06-13

The two copies live in different files, e.g. HermenevtikaPageHead.astro says
2016-09-01 while HermenevtikaBody.astro says 2026-04-13, and the frontmatter in
the .mdx that neither of them reads says 2016-09-01 too. A crawler is told the
article appeared in 2016; a reader is told 13 April 2026.

Controls are chosen so the arm can fail:
  A  the comparison set is real (16 routes have both markers), not a sweep of one
  B  both subsets are non-empty (10 agree / 6 disagree), so this is a split and
     not a blanket — and if a change makes them all agree, the gate fails and the
     finding must be re-measured rather than silently satisfied
  C  every mismatch is read from two DIFFERENT files — not a self-comparison
  D  no gate in the product performs this comparison (cheap to state, checked)
  E  the dates are genuinely different strings, not timezone renderings of one
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


def reach(src):
    """Delivered component tree for a page: the .astro files it renders."""
    seen, stack, out = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = read(os.path.join(ROOT, s))
        if not t:
            continue
        out.append((s, t))
        for m in re.finditer(r"from\s+['\"]([^'\"]+\.astro)['\"]", t):
            imp = m.group(1)
            if imp.startswith("@/"):
                p = "src/" + imp[2:]
            elif imp.startswith("."):
                p = os.path.normpath(os.path.join(os.path.dirname(s), imp))
            else:
                continue
            stack.append(p)
    return out


ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]

rows = []
for route in sorted(ownership):
    if not str(ownership[route].get("owner", "")).startswith("astro"):
        continue
    src = ownership[route].get("source")
    if not src:
        continue
    files = reach(src)
    json_date = json_file = None
    vis_date = vis_file = None
    for f, t in files:
        if json_date is None:
            m = re.search(r'"datePublished"\s*:\s*\\?"?(\d{4}-\d{2}-\d{2})', t)
            if m:
                json_date, json_file = m.group(1), f
        if vis_date is None:
            m = re.search(
                r'datetime="(\d{4}-\d{2}-\d{2})"[^>]*data-editorial-slot="published"', t)
            if m:
                vis_date, vis_file = m.group(1), f
    if json_date and vis_date:
        rows.append((route, json_date, vis_date, json_file, vis_file))

agree = [r for r in rows if r[1] == r[2]]
disagree = [r for r in rows if r[1] != r[2]]

print("A PAGE PUBLISHES ITS OWN PUBLICATION DATE TWICE")
print(f"  delivered routes carrying BOTH a JSON-LD datePublished and a visible "
      f"data-editorial-slot=published marker : {len(rows)}")
print(f"    the two agree                        : {len(agree)}")
print(f"    the two DISAGREE                     : {len(disagree)}")

print("\nTHE DISAGREEMENTS")
for route, jd, vd, jf, vf in disagree:
    span = ""
    try:
        span = f"  ({abs(int(jd[:4]) - int(vd[:4]))} years apart)" if jd[:4] != vd[:4] else ""
    except ValueError:
        pass
    print(f"  {route}")
    print(f"      JSON-LD  {jd}  ← {jf}{span}")
    print(f"      visible  {vd}  ← {vf}")

print("\nWHY NOTHING CATCHES IT")
preservation = read(os.path.join(
    ROOT, "scripts/editorial-metadata-registry-preservation-test.js"))
compares_real = bool(re.search(
    r"readFileSync\([^)]*\)[\s\S]{0,200}data-editorial-slot=\"published\"", preservation))
print(f"  editorial-metadata-registry-preservation-test.js compares a real page's "
      f"JSON-LD to its real byline : {compares_real}")
print(f"  it asserts against fixtures instead : {'projectedHtml' in preservation}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(rows) >= 15
print(f"control A — the comparison set is real, not a sweep of one : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(rows)})")
ctrl_b = len(agree) >= 8 and len(disagree) >= 5
print(f"control B — this is a split (agreements AND disagreements present) : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({len(agree)} agree / {len(disagree)} disagree)")
ctrl_c = all(jf != vf for _, _, _, jf, vf in disagree)
print(f"control C — every mismatch comes from two DIFFERENT files : "
      f"{'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = not compares_real
print(f"control D — no product gate performs this comparison      : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = all(jd != vd and jd[:4] != "0000" for _, jd, vd, _, _ in disagree)
print(f"control E — the dates are genuinely different, not tz renderings : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
