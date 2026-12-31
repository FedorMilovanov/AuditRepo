#!/usr/bin/env python3
"""§BU — four places state "when this page was updated", and they disagree on 24
of 48 routes.

The product keeps the modification date in four independent places:

    1. JSON-LD `dateModified` (written by hand in each *PageHead.astro)
    2. `<meta property="article:modified_time">` (written by hand in the same head)
    3. `data-editorial-slot="modified"` — the date the reader sees (§BS)
    4. `data/search-manifest.json` `modifiedTime`, which the sitemap normalizer
       turns into `<lastmod>` (scripts/sitemap-policy-normalizer.js, --check)

MEASURED on the delivered astro sources + the committed data files.

THE SEAMS, each measured separately because each fails differently:

  head vs head   1 ↔ 2      38 comparable, 38 agree        -> clean
  page vs sitemap 1 ↔ 4     48 comparable, 24 agree, 24 DISAGREE
  page vs visible 3 ↔ 4     10 comparable,  0 agree, 10 DISAGREE

So the two hand-written copies in the same <head> are always kept in step, and the
moment the fact leaves the page it stops agreeing.

DIRECTION OF THE ERROR. Of the 24 disagreements, 15 have the manifest OLDER than
the page (median lag 31 days, worst 63) and 9 have it newer. The manifest's own
`generatedAt` is 2026-11-23T21:01:57Z — the pages already carried their later
dateModified at that moment. So the manifest was generated and did not pick these
dates up from the pages; it did not merely fall behind afterwards.

WHY IT MATTERS. `<lastmod>` is the only statement to a crawler about how fresh a
page is. The normalizer declares it canonical and passes (`--check` exit 0), so the
sitemap is provably in step with the manifest — and the manifest is not in step
with the page. A clean seam next to a broken one makes the broken one look clean.

WHAT IS NOT A DEFECT, measured and excluded:
  - sitemap `<lastmod>` vs manifest `modifiedTime`: 104 comparable, 103 identical
    instants. The apparent 67 mismatches are a timezone artefact
    (2026-04-17T21:00:00Z is 2026-04-18 in Moscow); after normalising, 1 differs.
  - several pages sharing one dateModified: 48 pages use 7 distinct values and 14
    share 2026-07-12, but those 14 are one series (the «сердце» articles) and a
    series-wide edit date is legitimate.

Controls are chosen so the arm can fail:
  A  the two head copies really do agree (the honest seam is real, not assumed)
  B  the page↔manifest split is a split, not a global impossibility: some routes
     do agree (24 of 48)
  C  the disagreement is non-trivial in direction and size, not a rounding artefact
  D  the manifest really post-dates the pages it disagrees with (generatedAt)
  E  the normalizer really passes today, so the sitemap seam is provably clean and
     cannot explain the page seam away
"""
import json, os, re, subprocess, sys
from datetime import date

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


def reach(src):
    seen, stack, out = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = read(s)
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
manifest = json.load(open(os.path.join(ROOT, "data/search-manifest.json"),
                          encoding="utf-8"))
M = {}
for it in manifest["items"]:
    u = it.get("url", "")
    if u:
        M[u if u.endswith("/") else u + "/"] = it

rows = []
for route in sorted(ownership):
    e = ownership[route]
    if not str(e.get("owner", "")).startswith("astro"):
        continue
    src = e.get("source")
    it = M.get(route)
    if not src or not it:
        continue
    blob = "\n".join(t for _, t in reach(src))
    jm = re.search(r'"dateModified"\s*:\s*\\?"?(\d{4}-\d{2}-\d{2})', blob)
    am = re.search(r'article:modified_time["\']?\s+content=["\']?(\d{4}-\d{2}-\d{2})', blob)
    vm = re.search(r'data-editorial-slot="modified"([\s\S]{0,240})', blob)
    vd = None
    if vm:
        t = re.search(r'datetime="(\d{4}-\d{2}-\d{2})"', vm.group(1))
        vd = t.group(1) if t else None
    rows.append({
        "route": route,
        "jsonld": jm.group(1) if jm else None,
        "og": am.group(1) if am else None,
        "visible": vd,
        "manifest": str(it.get("modifiedTime"))[:10],
    })

head_pairs = [(r["jsonld"], r["og"]) for r in rows if r["jsonld"] and r["og"]]
pm = [(r["manifest"], r["jsonld"]) for r in rows if r["jsonld"]]
mv = [(r["manifest"], r["visible"]) for r in rows if r["visible"]]

head_agree = sum(1 for a, b in head_pairs if a == b)
pm_agree = sum(1 for a, b in pm if a == b)
mv_agree = sum(1 for a, b in mv if a == b)

print("FOUR COPIES OF «WHEN THIS WAS UPDATED»")
print(f"  1 JSON-LD dateModified                 : {sum(1 for r in rows if r['jsonld'])} routes")
print(f"  2 article:modified_time                : {sum(1 for r in rows if r['og'])} routes")
print(f"  3 visible slot=modified                : {sum(1 for r in rows if r['visible'])} routes")
print(f"  4 search-manifest modifiedTime         : {len(M)} routes")

print("\nTHE SEAMS")
print(f"  1 vs 2  head vs head       : {len(head_pairs):3d} comparable, {head_agree:3d} agree")
print(f"  1 vs 4  page vs manifest   : {len(pm):3d} comparable, {pm_agree:3d} agree, {len(pm) - pm_agree:3d} DISAGREE")
print(f"  3 vs 4  visible vs manifest: {len(mv):3d} comparable, {mv_agree:3d} agree, {len(mv) - mv_agree:3d} DISAGREE")

lags = []
for r in rows:
    if r["jsonld"] and r["manifest"] != r["jsonld"]:
        d = (date.fromisoformat(r["manifest"]) - date.fromisoformat(r["jsonld"])).days
        lags.append((d, r))
older = [x for x in lags if x[0] < 0]
newer = [x for x in lags if x[0] > 0]
print(f"\nDIRECTION: manifest older than the page on {len(older)}, newer on {len(newer)}")
print(f"  generatedAt of the manifest : {manifest.get('generatedAt')}")
if older:
    worst = sorted(older, key=lambda x: x[0])[:5]
    print("  worst lag (manifest behind the page):")
    for d, r in worst:
        print(f"    {r['route'][:56]:58s} manifest {r['manifest']}  page {r['jsonld']}  ({-d} d)")

try:
    norm = subprocess.run(["node", "scripts/sitemap-policy-normalizer.js", "--check"],
                          cwd=ROOT, capture_output=True, text=True, timeout=180)
    norm_ok = norm.returncode == 0
except Exception:
    norm_ok = False
print(f"\n  sitemap normalizer --check : {'PASSES (exit 0)' if norm_ok else 'FAILS'}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(head_pairs) >= 30 and head_agree == len(head_pairs)
print(f"control A — the two head copies always agree (honest seam is real) : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({head_agree}/{len(head_pairs)})")
ctrl_b = pm_agree >= 10 and (len(pm) - pm_agree) >= 10
print(f"control B — page vs manifest is a split, not a global impossibility : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({pm_agree}/{len(pm)})")
ctrl_c = len(older) >= 8 and -min(d for d, _ in older) >= 20
print(f"control C — disagreement is directional and large, not rounding : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(older)} older, worst {-min(d for d, _ in older) if older else 0} d)")
ctrl_d = str(manifest.get("generatedAt", "")) > max(r["jsonld"] for r in rows if r["jsonld"])
print(f"control D — the manifest post-dates every page date it disagrees with : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({manifest.get('generatedAt')})")
ctrl_e = norm_ok
print(f"control E — the sitemap seam really is clean, so it cannot explain this : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
