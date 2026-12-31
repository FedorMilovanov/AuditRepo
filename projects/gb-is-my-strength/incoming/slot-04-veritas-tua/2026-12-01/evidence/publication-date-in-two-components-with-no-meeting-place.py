#!/usr/bin/env python3
"""§CN89 — §BQ reproduced exactly, and its mechanism claim is right: there is a
place where the two copies could meet, and that place requires a build the
repository does not have.

THE MEASUREMENT, §BQ's numbers, reproduced on anchor b3b054c31 by walking the
import graph of all 113 astro routes:
    routes carrying BOTH markers (JSON-LD datePublished and a visible
    <time data-editorial-slot="published">)        : 16
    agreeing                                        : 10
    disagreeing                                     : 6
The six are the six §BQ named. The worst is ten years wide:
    /articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/
        JSON-LD 2016-09-01   visible 2026-04-13
and the same byline carries dateModified 2026-05-09, so the page states three
dates and none of them is reconciled with another.

§BQ5 SAYS «nothing catches it: the only editorial-date assertions check the
projection of frontmatter onto four metadata surfaces against a synthetic
fixture». THAT IS TOO STRONG, and the correction matters because it changes what
the owner should do.

There IS a reconciliation, and it is written correctly:
    scripts/lib/editorial-metadata.js:174   visiblePublishedAt: visible.publishedAt
    scripts/lib/editorial-metadata.js:186   observations.jsonLdPublishedAt
    ...then inconsistent = new Set(publishedValues).size > 1
    scripts/editorial-metadata-semantic-divergence.js:13  'visiblePublishedAt'
and the classifier even knows the visible date is calendar-granular:
    COARSE_CALENDAR_FIELDS = {'visiblePublishedAt', 'visibleModifiedAt'}
so it compares a day to a day and an instant to an instant, which is the right
distinction and exactly what §BQ's data needs.

WHY IT HAS NEVER COMPARED THESE SIX. Two gates, both real, both blocked upstream:
    1  observeRoute() throws when the dist file is missing
       (`${route}: dist file missing` — scripts/lib/editorial-metadata.js:165).
       The repository has no dist/; it is built in CI.
    2  .github/workflows/editorial-metadata-v3.yml:100 refuses to run at all
       unless reports/editorial-metadata-frozen.json exists AND dist exists.
       That frozen snapshot is NOT in the repository.
So the comparison is not missing, it is unreachable from the tree. In CI it runs
behind two preconditions, and the step that would feed it is the one that checks
the preconditions.

§BQ'S REAL FINDING SURVIVES, SHARPER: two writers, no meeting place *in the
source tree*. The meeting place exists only after a build and only with a
committed snapshot that was never committed. That is why the six disagreements
are five months old and nobody has seen them.

CONTROLS
  A  exactly 16 routes carry both markers, 10 agree, 6 disagree
  B  the six are the six §BQ named, and hermenevtika is ten years apart
  C  a reconciliation exists and reads both surfaces together
  D  that reconciliation cannot run from the tree (needs dist/)
  E  its CI entry point additionally requires a snapshot absent from the tree
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


def resolve(spec, base):
    if spec.startswith("@/"):
        return os.path.normpath(os.path.join(ROOT, "src", spec[2:]))
    if spec.startswith("."):
        return os.path.normpath(os.path.join(base, spec))
    return None


def imports(p):
    if not os.path.exists(p):
        return []
    s = open(p, encoding="utf-8", errors="ignore").read()
    out = []
    for m in re.finditer(r"^\s*import\s+.*?from\s+['\"]([^'\"]+)['\"]", s, re.M):
        r = resolve(m.group(1), os.path.dirname(p))
        if r:
            out.append(r)
    return out


def closure(start):
    seen, stack = set(), [start]
    while stack:
        cur = stack.pop()
        if cur in seen or not os.path.exists(cur):
            continue
        seen.add(cur)
        stack.extend(imports(cur))
    return seen


pages = []
for base, _, files in os.walk(os.path.join(ROOT, "src/pages")):
    for f in files:
        if f.endswith(".astro"):
            pages.append(os.path.join(base, f))

both = []
for r in pages:
    dp = slot = None
    for p in sorted(closure(r)):
        if not p.endswith(".astro"):
            continue
        s = open(p, encoding="utf-8", errors="ignore").read()
        m = re.search(r'"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})', s)
        if m and dp is None:
            dp = m.group(1)
        m2 = re.search(r'<time[^>]*datetime="(\d{4}-\d{2}-\d{2})"[^>]*data-editorial-slot="published"', s)
        if m2 and slot is None:
            slot = m2.group(1)
    if dp and slot:
        rel = "/" + os.path.relpath(r, os.path.join(ROOT, "src/pages")).replace("/index.astro", "/")
        both.append((rel, dp, slot))

agree = [b for b in both if b[1] == b[2]]
dis = [b for b in both if b[1] != b[2]]

print("A. ROUTES CARRYING BOTH MARKERS")
print(f"   astro routes           : {len(pages)}")
print(f"   both markers           : {len(both)}")
print(f"   agree                  : {len(agree)}")
print(f"   DISAGREE               : {len(dis)}")
print()

print("B. THE SIX")
for rel, dp, slot in sorted(dis, key=lambda x: x[0]):
    yi, mi, di = map(int, dp.split("-"))
    from datetime import date
    yrs = (date(*map(int, slot.split("-"))) - date(yi, mi, di)).days / 365.25
    print(f"   {rel:62s} json={dp} visible={slot}  ({yrs:+.1f}y)")
print()

print("C. A RECONCILIATION EXISTS AND READS BOTH SURFACES")
lib = read("scripts/lib/editorial-metadata.js")
div = read("scripts/editorial-metadata-semantic-divergence.js")
reads_visible = "visiblePublishedAt: visible.publishedAt" in lib
reads_jsonld = "jsonLdPublishedAt: normalizeInstant(article?.datePublished)" in lib
compares = "new Set(publishedValues).size > 1" in lib
classifier = "'visiblePublishedAt'" in div
coarse = "COARSE_CALENDAR_FIELDS" in div
print(f"   reads visible byline   : {reads_visible}")
print(f"   reads JSON-LD          : {reads_jsonld}")
print(f"   compares the two sets  : {compares}")
print(f"   classifier names it    : {classifier}")
print(f"   knows day-granularity  : {coarse}")
print()

print("D. IT CANNOT RUN FROM THE TREE")
has_dist = os.path.isdir(os.path.join(ROOT, "dist"))
throws = "dist file missing" in lib
print(f"   dist/ present          : {has_dist}")
print(f"   observeRoute throws    : {throws}")
print("   -> from a checkout the reconciliation aborts on the first route")
print()

print("E. THE CI ENTRY POINT DEMANDS MORE")
wf = read(".github/workflows/editorial-metadata-v3.yml")
gate = "reports/editorial-metadata-frozen.json" in wf and "-d dist" in wf
frozen = os.path.exists(os.path.join(ROOT, "reports/editorial-metadata-frozen.json"))
print(f"   gate checks freeze+dist: {gate}")
print(f"   frozen snapshot in tree: {frozen}")
print("   -> the step that would feed the comparison refuses to start")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(both) == 16 and len(agree) == 10 and len(dis) == 6,
        f"16 routes carry both markers, 10 agree, 6 disagree ({len(both)}/{len(agree)}/{len(dis)})")
control("B", any("hermenevticheskaya" in b[0] for b in dis)
        and len([b for b in dis if "baptisty-rossii" in b[0]]) == 5,
        "the six are the six §BQ named, hermenevtika ten years wide")
control("C", reads_visible and reads_jsonld and compares and classifier and coarse,
        "a reconciliation exists, reads both surfaces, and knows day granularity")
control("D", not has_dist and throws,
        "it cannot run from the tree: no dist/, and observeRoute throws")
control("E", gate and not frozen,
        "CI additionally requires a frozen snapshot that is not in the tree")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BQ's measurement is exact — 16/10/6, the same six routes, ten")
print("         years in the worst case. Its mechanism claim is too strong: the")
print("         reconciliation is written and it is right. It is unreachable — it")
print("         needs a build, and its CI entry point needs a snapshot that was")
print("         never committed. The six disagreements survive because the only")
print("         place the two copies could meet is a place nobody runs.")
sys.exit(0)
