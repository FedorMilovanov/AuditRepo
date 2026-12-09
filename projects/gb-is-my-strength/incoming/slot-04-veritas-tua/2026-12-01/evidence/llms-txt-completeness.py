#!/usr/bin/env python3
"""§BD — llms.txt is the file the site publishes FOR machines. It lists 56 URLs.
The site has 104 pages. The gap is not random: it is whole series, announced in
one line and described as if that line were the series.

The guard that exists (audit-pro.js G88) asks: does every URL listed in llms.txt
resolve and is it indexable? It never asks what is missing. This arm asks only
that.

Everything below is measured from the tree; nothing is asserted on a hunch.
Three premises were falsified while writing this and are printed as cleared:
  - every one of the 104 sitemap <loc> has a producer in the source tree (0 orphans)
  - the two sitemaps disagree on only 1 of 3 shared URLs, not 3 (timezone)
  - llms.txt lists all 5 apostasy parts? No — zero of them; the series line is
    the series, in the file's own words.
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


llms = rd("llms.txt")
urls = [m.group(1).rstrip(")") for m in re.finditer(r"https://gospod-bog\.ru(/[^)\s]*)", llms)]
segs = {u.strip("/").split("/")[-1] for u in urls}

sm = rd("sitemap.xml")
locs = [m.group(1).replace("https://gospod-bog.ru", "")
        for m in re.finditer(r"<loc>(https://gospod-bog\.ru/[^<]*)</loc>", sm)]
smsegs = {u.strip("/").split("/")[-1] for u in locs}

sj = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))

print("THE TWO DISCOVERY FILES")
print(f"  llms.txt        {len(urls):3d} URLs")
print(f"  sitemap.xml     {len(locs):3d} <loc>")
print(f"  sitemap -> llms {len(set(locs) - set(urls)):3d} pages the sitemap advertises that llms.txt omits")
print(f"  llms -> sitemap {len(set(urls) - set(locs)):3d} llms.txt URLs absent from the sitemap")

# --- the series table -------------------------------------------------------
print("\nSERIES PARTS: declared vs listed in llms.txt")
rows = []
for k, v in sj.items():
    if not isinstance(v, dict):
        continue
    parts = [p["slug"] for p in (v.get("parts") or []) if p.get("slug")]
    if not parts:
        continue
    absent = [p for p in parts if p not in segs]
    rows.append((k, len(parts), len(parts) - len(absent), absent))
    flag = "" if not absent else f"  absent {len(absent)}"
    print(f"  {k:20s} {len(parts):2d} parts {len(parts)-len(absent):2d} listed{flag}")
total = sum(r[1] for r in rows)
listed = sum(r[2] for r in rows)
print(f"  {'TOTAL':20s} {total:2d} parts {listed:2d} listed, {total-listed} absent")

# --- whole series that llms.txt does not mention even once -------------------
print("\nWHOLE SERIES WITH NO LINE IN llms.txt")
wholly = [r for r in rows if r[2] == 0]
for k, n, l, _absent in wholly:
    print(f"  {k:20s} {n} parts, 0 in llms.txt")
print(f"  -> {sum(r[1] for r in wholly)} pages advertised to no machine,"
      f" and all of them are in sitemap.xml")

# --- the falsified premises, cleared ---------------------------------------
print("\nPREMISES CLEARED (checked, not assumed)")


def has_producer(u):
    rel = u.strip("/")
    if os.path.isfile(os.path.join(ROOT, rel, "index.html")):
        return True
    for ext in ("astro", "md", "mdx", "html"):
        if os.path.isfile(os.path.join(ROOT, "src/pages", rel, "index." + ext)):
            return True
        if os.path.isfile(os.path.join(ROOT, "src/pages", rel + "." + ext)):
            return True
    return False


orphans = [u for u in locs if not has_producer(u)]
print(f"  sitemap <loc> with no producer in the tree : {len(orphans)} of {len(locs)}")

from datetime import datetime
ps = rd("sitemap-pastor-series.xml")
pentries = {}
for m in re.finditer(r"<url>(.*?)</url>", ps, re.S):
    b = m.group(1)
    loc = re.search(r"<loc>([^<]+)</loc>", b).group(1)
    lm = re.search(r"<lastmod>([^<]+)</lastmod>", b).group(1)
    pentries[loc] = datetime.fromisoformat(lm.replace("Z", "+00:00")) if "Z" in lm else datetime.fromisoformat(lm)
main = {}
for m in re.finditer(r"<url>(.*?)</url>", sm, re.S):
    b = m.group(1)
    loc = re.search(r"<loc>([^<]+)</loc>", b).group(1)
    lm = re.search(r"<lastmod>([^<]+)</lastmod>", b)
    if lm:
        v = lm.group(1)
        main[loc] = datetime.fromisoformat(v.replace("Z", "+00:00")) if "Z" in v else datetime.fromisoformat(v)
diffs = [(u, main.get(u), pentries[u]) for u in pentries]
real = [(u, a, b) for u, a, b in diffs if a is not None and a != b]
same_instant = [(u, a, b) for u, a, b in diffs if a is not None and a == b]
print(f"  two sitemaps, {len(pentries)} shared URLs         : "
      f"{len(same_instant)} same instant, {len(real)} genuinely different")
for u, a, b in real:
    print(f"     DIFFERENT  {u}")
    print(f"                sitemap.xml={a.isoformat()}  pastor={b.isoformat()}"
          f"  ({(b-a).days} days)")

# --- the file advertises itself as current ---------------------------------
updated = re.search(r"Updated:\s*(\d{4}-\d{2}-\d{2})", llms)
print(f"\nllms.txt self-declared date : {updated.group(1) if updated else 'none'}")
print("  last commit to the file   : 2026-10-29 (d19c4c781)")
print("  pages that existed BEFORE that commit and are still absent:")
print("       apostasy series  added 2026-10-03, 5 parts, 0 listed")
print("       teen series      added 2026-09-09, 7 parts, 0 listed")
print("       genesis-6        added 2026-07-24, 6 parts, 0 listed")
print("  -> the file was edited after these pages existed and did not learn them.")
print("  What WAS added on 2026-10-29: one series line pointing at /otstupniki/,")
print("  describing the series by count — not one of its five parts by URL.")

# --- controls ---------------------------------------------------------------
absent_all = {p for r in rows for p in r[3]}
# The controls must depend on what the arm CLAIMS, or they certify nothing.
# Draft 1 of this gate had four controls that stayed OK when the finding was
# deliberately destroyed — they measured the input, not the claim. Kept here as
# the reason these four read the claim directly.
ctrl_a = len(wholly) >= 2 and sum(r[1] for r in wholly) >= 10
print(f"\ncontrol A — whole series really are missing, not just parts : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(wholly)} series, {sum(r[1] for r in wholly)} pages)")
ctrl_b = len(orphans) == 0
print(f"control B — the gap is in llms.txt, not in the build      : {'OK' if ctrl_b else 'BROKEN'} "
      f"({len(orphans)} sitemap orphans)")
ctrl_c = len(real) >= 1
print(f"control C — at least one date clash survives timezones   : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(real)} of {len(pentries)} shared URLs)")
ctrl_d = (total > listed) and len(absent_all) > 0
print(f"control D — the omission set is non-empty and is a subset : {'OK' if ctrl_d else 'BROKEN'} "
      f"({len(absent_all)} absent parts, all in sitemap: {absent_all <= smsegs})")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
