#!/usr/bin/env python3
"""§CN87 — §BC confirmed on the carriers, refuted on the guard.

§BC says: five carriers of one reading time, no canon, and «nothing catches it:
check-data-consistency.js verifies that fields exist and are non-empty, not that
they agree across carriers».

FIVE CARRIERS, MEASURED (page /articles/dzhon-gill-spravochnik/):
    1  delivered PageHead (astro)          readingTime: 8    wordCount: 1597
    2  series rail card (gillSeriesData)   «15 мин»
    3  data/series.json                    readingTime 15
    4  data/search-manifest.json           readTime 15
    5  MDX frontmatter                     readingTime: 15
                                     ->   one says 8, four say 15. Confirmed.

THE PAGE'S OWN ARITHMETIC BACKS THE PAGE: 1597 / 180 = 8.87 -> 9 min.
That is one minute from 8 and six from 15. Confirmed.

§BC5 IS WRONG ABOUT THE MECHANISM. check-data-consistency.js DOES compare carriers.
It has `read-time-drift`, `search-manifest-read-time-drift`,
`search-js-fallback-read-time-drift`, `related-card-read-time-drift`, and an
`assertEqual` that reports disagreement. It is not an existence check.

What it actually does is worse than not checking, and is the real finding:

    canonicalForRoute(url, file, fallback):
        if (!legacyIsAuthoritative(profile)) return fallback;   <-- never reads the page
        return canonicalFromHtml(file, fallback);

For this route the profile says legacyStatus «reference-only», so
legacyIsAuthoritative() is false, so the function returns the value from the
search manifest and NEVER OPENS the delivered page. The comparison then runs
between the manifest and the manifest-derived value. It cannot disagree with
itself.

And `assertEqual` returns early when fewer than two finite values are present —
so a carrier that is the only one read is also a carrier that cannot be wrong.

This is §BE's thirty-second form and §CG's form 62 arriving a third time: a guard
that compares its output to its own input, green because the copying happened.

CONTROLS
  A  five carriers exist and disagree 4-to-1 (8 vs 15)
  B  the page's own wordCount backs the minority (8), not the majority (15)
  C  the guard contains real comparison logic, not mere presence checks
  D  for this route that logic is bypassed: legacyIsAuthoritative is false
  E  the fallback path returns the manifest value without reading the page
  F  no dist/ exists, so even the HTML-reading branch has no HTML to read
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
SLUG = "dzhon-gill-spravochnik"
URL = f"/articles/{SLUG}/"
WPM = 180

failures = []


def get(path):
    p = os.path.join(ROOT, path)
    if not os.path.exists(p):
        return None
    return open(p, encoding="utf-8", errors="ignore").read()


# ---------------------------------------------------------------- A: carriers
page = get(f"src/components/article-pilots/gill-spravochnik/GillSpravochnikPageHead.astro") or ""
m = re.search(r"readingTime:\s*(\d+)\s*,\s*wordCount:\s*(\d+)", page)
c1 = int(m.group(1)) if m else None
wc = int(m.group(2)) if m else None

rail = get("src/components/article-pilots/gill-series/gillSeriesData.ts") or ""
m = re.search(r'id:\s*"spravochnik"[\s\S]{0,400}?readingTime:\s*"(\d+)\s*мин"', rail)
c2 = int(m.group(1)) if m else None

series = json.loads(get("data/series.json"))
c3 = None
for part in series.get("dzhon-gill", {}).get("parts", []):
    if part.get("slug") == SLUG:
        c3 = part.get("readingTime")
        break

manifest = json.loads(get("data/search-manifest.json"))
c4 = None
for it in manifest.get("items", []):
    if SLUG in str(it.get("url", "")):
        c4 = it.get("readTime")
        break

mdx = get(f"src/content/articles/{SLUG}.mdx") or ""
m = re.search(r"^readingTime:\s*(\d+)", mdx, re.M)
c5 = int(m.group(1)) if m else None

carriers = {"PageHead": c1, "rail": c2, "series.json": c3, "manifest": c4, "MDX": c5}
vals = [v for v in carriers.values() if v is not None]

print("A. FIVE CARRIERS OF ONE NUMBER")
for k, v in carriers.items():
    print(f"   {k:12s} {v}")
print(f"   distinct values: {sorted(set(vals))}   -> {'DISAGREE' if len(set(vals)) > 1 else 'agree'}")
print()

print("B. THE PAGE'S OWN ARITHMETIC")
real = round(wc / WPM) if wc else None
print(f"   wordCount {wc} / {WPM} wpm = {wc/WPM:.2f} -> {real} min")
print(f"   distance to PageHead {c1}: {abs(c1-real)} min   to majority {max(set(vals), key=vals.count)}: {abs(max(set(vals), key=vals.count)-real)} min")
print()

# ---------------------------------------------------------------- C: the guard
guard = get("scripts/check-data-consistency.js") or ""
tokens = [
    "read-time-drift",
    "search-manifest-read-time-drift",
    "search-js-fallback-read-time-drift",
    "related-card-read-time-drift",
    "assertEqual",
    "canonicalForRoute",
]
present = {t: (t in guard) for t in tokens}
print("C. THE GUARD HAS REAL COMPARISON LOGIC")
for t, ok in present.items():
    print(f"   {t:36s} {'present' if ok else 'ABSENT'}")
print()

print("D. BUT THE COMPARISON IS BYPASSED FOR THIS ROUTE")
node = r"""
const {legacyIsAuthoritative, loadRouteProfile, classifyLegacyAuthority} = require('./scripts/lib/legacy-source-authority');
const r = loadRouteProfile(process.argv[1]);
const raw = r.profile;              // loadRouteProfile returns {file, profile}
console.log(JSON.stringify({
  profileFound: Boolean(r.file),
  legacyStatus: raw && raw.legacyStatus || null,
  classification: raw ? classifyLegacyAuthority(raw).kind : null,
  explicit: raw ? classifyLegacyAuthority(raw).explicit : null,
  authoritative: legacyIsAuthoritative(r)
}));
"""
r = subprocess.run(["node", "-e", node, URL], cwd=ROOT, capture_output=True, text=True)
auth = None
try:
    auth = json.loads(r.stdout.strip().splitlines()[-1])
except Exception:
    pass
print(f"   profile found        : {auth and auth.get('profileFound')}")
print(f"   legacyStatus         : {auth and auth.get('legacyStatus')}  (explicit={auth and auth.get('explicit')})")
print(f"   classification       : {auth and auth.get('classification')}")
print(f"   legacyIsAuthoritative: {auth and auth.get('authoritative')}")
print()

print("E. THE FALLBACK RETURNS THE MANIFEST WITHOUT READING THE PAGE")
bypass = "if (!legacyIsAuthoritative(profile)) {\n    return Number.isFinite(fallback) ? fallback : null;\n  }" in guard
print(f"   exact bypass present in source: {bypass}")
print("   -> `fallback` is the search-manifest value; the delivered page is never opened")
print()

print("F. AND THERE IS NO BUILT HTML TO READ ANYWAY")
has_dist = os.path.isdir(os.path.join(ROOT, "dist"))
print(f"   dist/ exists: {has_dist}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(set(vals)) == 2 and vals.count(8) == 1 and vals.count(15) == 4,
        f"five carriers, one says 8 and four say 15 ({len(vals)} carriers)")
control("B", real is not None and abs(c1 - real) < abs(15 - real),
        f"the page's own wordCount backs {c1}, not 15 (real ~{real} min)")
control("C", all(present.values()), "the guard contains comparison logic, not presence checks")
control("D", auth is not None
        and auth.get("profileFound") is True
        and auth.get("legacyStatus") == "reference-only"
        and auth.get("classification") == "non-authoritative"
        and auth.get("authoritative") is False,
        f"that logic is bypassed here (legacyStatus=reference-only, non-authoritative)")
control("E", bypass, "the bypass returns the manifest value without opening the page")
control("F", not has_dist, "no dist/ exists, so the HTML branch has no HTML")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BC's carriers are confirmed — 8 against 15, and the page's own")
print("         wordCount backs the 8. But its mechanism claim is wrong: the guard")
print("         does compare, then steps aside for exactly this class of route and")
print("         compares the manifest to itself. The green means «the page was not")
print("         consulted», not «the values agree».")
sys.exit(0)
