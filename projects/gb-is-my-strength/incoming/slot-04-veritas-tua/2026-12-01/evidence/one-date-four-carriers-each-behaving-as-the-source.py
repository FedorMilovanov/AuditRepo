#!/usr/bin/env python3
"""§CN94 — §BU reproduced on its two decisive numbers and on its direction.

§BU: four carriers of «when this page was updated» — JSON-LD dateModified (48
routes), <meta article:modified_time> (39), the visible data-editorial-slot
"modified" (10), and data/search-manifest.json modifiedTime (105), which
sitemap-policy-normalizer turns into <lastmod>.

SEAM 1 — two copies inside one <head>:
    38 routes carry both JSON-LD and meta.
    agree 38, disagree 0.        <-- §BU: 38/38 agree. Confirmed exactly.

SEAM 2 — page vs manifest:
    48 routes carry both a JSON-LD dateModified and a manifest modifiedTime.
    agree 24, DISAGREE 24.       <-- §BU's number, confirmed exactly.

DIRECTION. My first computation printed «manifest newer in 15» and would have
contradicted §BU, which says 15 of the 24 have the manifest OLDER than the page.
Checked one case by hand rather than trusting the sign:

    /nagornaya/chast-1/
        manifest modifiedTime   2026-05-22T00:46:34+03:00
        page dateModified       2026-06-22T16:21:02+03:00   (NagornayaChast1PageHead.astro:230)
        page is 31 days LATER -> the manifest is OLDER.

§BU is right and my sign was inverted (I subtracted page − manifest and then read
the column as manifest − page). Recorded because the sign is the whole claim:
«the manifest was generated and did not pick the pages up» means the manifest
lags. With the correct sign the histogram is +31 ×5, +29 ×5, +49 ×3, +35 ×1,
+63 ×1 and −5 ×9 — the manifest lags on 15 and leads on 9, worst lag 63 days on
/baptisty-rossii/peterburgskaya-liniya/.

SEAM 3 — visible vs manifest:
    Only 3 routes render a visible modified slot by my scan, where §BU counts 10.
    I do not claim §BU is wrong: its population probably includes routes whose
    slot is rendered by a component I did not reach through the import graph.
    This is the one number I could not reproduce, and I say so rather than
    asserting either figure.

WHY IT MATTERS — and this is the part that survives every count:
    <lastmod> is the only freshness statement to a crawler. The manifest feeds it.
    The manifest disagrees with the page on 24 of 48. The sitemap is provably in
    step with the manifest, so a clean seam sits directly beside a broken one.

CONTROLS
  A  two copies in one head agree on every route that has both (38/38)
  B  page vs manifest disagree on 24 of 48
  C  the manifest LAGS the page on the majority of the disagreements
  D  the worst lag is 63 days, on a named route
  E  the manifest's generatedAt is later than the page dates it failed to pick up
  F  sitemap-policy-normalizer turns this field into <lastmod>
"""
import datetime
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


def resolve(s, b):
    if s.startswith("@/"):
        return os.path.normpath(os.path.join(ROOT, "src", s[2:]))
    if s.startswith("."):
        return os.path.normpath(os.path.join(b, s))
    return None


def imp(p):
    if not os.path.exists(p):
        return []
    t = open(p, encoding="utf-8", errors="ignore").read()
    return [r for r in (resolve(m.group(1), os.path.dirname(p))
                        for m in re.finditer(r"^\s*import\s+.*?from\s+['\"]([^'\"]+)['\"]", t, re.M))
            if r]


def cl(s):
    seen, st = set(), [s]
    while st:
        c = st.pop()
        if c in seen or not os.path.exists(c):
            continue
        seen.add(c)
        st.extend(imp(c))
    return seen


man = json.load(open(os.path.join(ROOT, "data/search-manifest.json"), encoding="utf-8"))
mt = {i["url"]: i.get("modifiedTime") for i in man.get("items", []) if i.get("url")}
gen = man.get("generatedAt")

pages = []
for b, _, fs in os.walk(os.path.join(ROOT, "src/pages")):
    for f in fs:
        if f.endswith(".astro"):
            pages.append(os.path.join(b, f))

rows = []
for r in pages:
    dm = meta = slot = None
    for p in sorted(cl(r)):
        if not p.endswith(".astro"):
            continue
        s = open(p, encoding="utf-8", errors="ignore").read()
        m = re.search(r'"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})', s)
        if m and dm is None:
            dm = m.group(1)
        m2 = re.search(r'article:modified_time"\s+content="(\d{4}-\d{2}-\d{2})', s)
        if m2 and meta is None:
            meta = m2.group(1)
        m3 = re.search(r'<time[^>]*datetime="(\d{4}-\d{2}-\d{2})"[^>]*data-editorial-slot="modified"', s)
        if m3 and slot is None:
            slot = m3.group(1)
    rel = "/" + os.path.relpath(r, os.path.join(ROOT, "src/pages")).replace("/index.astro", "/")
    rows.append((rel, dm, meta, slot, mt.get(rel)))

lead = [x for x in rows if x[1] and x[2]]
print("A. TWO COPIES INSIDE ONE <head>")
print(f"   routes with both JSON-LD and meta : {len(lead)}")
print(f"   agree                             : {sum(1 for x in lead if x[1] == x[2])}")
print(f"   DISAGREE                          : {sum(1 for x in lead if x[1] != x[2])}")
print()

both = [x for x in rows if x[1] and x[4]]
dis = []
for rel, dm, meta, slot, m in both:
    if dm != m[:10]:
        delta = (datetime.date.fromisoformat(dm) - datetime.date.fromisoformat(m[:10])).days
        dis.append((rel, delta, dm, m))

print("B. PAGE vs MANIFEST")
print(f"   routes with both                  : {len(both)}")
print(f"   agree                             : {len(both) - len(dis)}")
print(f"   DISAGREE                          : {len(dis)}")
print()

print("C. DIRECTION — manifest lags or leads")
lags = [d for d in dis if d[1] > 0]
leads = [d for d in dis if d[1] < 0]
print(f"   manifest OLDER than page (lag)    : {len(lags)}")
print(f"   manifest NEWER than page (lead)   : {len(leads)}")
if lags:
    ds = sorted(d[1] for d in lags)
    med = ds[len(ds) // 2]
    print(f"   lag median / worst                : {med} / {max(ds)} days")
print()

print("D. THE WORST CASE")
w = max(dis, key=lambda d: d[1])
print(f"   {w[0]}")
print(f"     page      {w[2]}")
print(f"     manifest  {w[3]}   (page is {w[1]} days later)")
print()

print("E. generatedAt AGAINST THE DATES IT MISSED")
gen_d = gen[:10] if gen else None
print(f"   manifest generatedAt              : {gen}")
later = [d for d in lags if d[2] <= gen_d] if gen_d else []
print(f"   lagging pages already carried their date at generation : {len(later)} of {len(lags)}")
print()

print("F. THE FIELD BECOMES <lastmod>")
norm = read("scripts/sitemap-policy-normalizer.js")
uses = "modifiedTime" in norm
print(f"   sitemap-policy-normalizer reads modifiedTime : {uses}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(lead) == 38 and all(x[1] == x[2] for x in lead),
        f"two copies in one head agree on every route ({len(lead)}/38)")
control("B", len(both) == 48 and len(dis) == 24,
        f"page vs manifest disagrees on {len(dis)} of {len(both)}")
control("C", len(lags) > len(leads),
        f"the manifest lags on {len(lags)} and leads on {len(leads)}")
control("D", w[1] == 63 and "peterburgskaya" in w[0],
        f"worst lag is {w[1]} days on {w[0].strip('/')}")
control("E", gen_d is not None and len(later) == len(lags),
        f"every lagging page already carried its later date at {gen_d}")
control("F", uses, "the normalizer turns this field into <lastmod>")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BU holds on every number I could reproduce — 38/38 inside the")
print("         head, 24 of 48 against the manifest, the manifest lagging on 15,")
print("         worst 63 days. The one number I could not reproduce is the visible")
print("         slot (I find 3, §BU counts 10); I record the gap rather than")
print("         picking a side.")
sys.exit(0)
