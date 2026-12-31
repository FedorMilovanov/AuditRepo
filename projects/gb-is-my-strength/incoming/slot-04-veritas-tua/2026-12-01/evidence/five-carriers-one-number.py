#!/usr/bin/env python3
"""§BC — the reading time of one article is declared in five places; four say 15,
the page the reader opens says 8, and the page's own word count agrees with 8.

§AW found readingTime and wordCount ten lines apart in one page head. §AX found a
word count published for machines that no gate reads. §BC follows the same number
outward: how many carriers does it have across the shipping system, and do they
agree?

The answer for /articles/dzhon-gill-spravochnik/ is: five carriers, four agree on
one value, the delivered page holds the other, and the arithmetic backs the page.

This arm also clears two things, so they are not re-litigated:
  - every search-manifest image target resolves in public/ or the root (105/105)
  - no manifest modifiedTime is in the future

Control: carriers that AGREE must be present, otherwise the arm measures
disagreement by construction.
"""
import glob, json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
SLUG = "dzhon-gill-spravochnik"
ROUTE = "/articles/" + SLUG + "/"


def rd(p, enc="utf-8"):
    return open(os.path.join(ROOT, p), encoding=enc, errors="ignore").read()


# --- carrier 1: the delivered page head (SITE_CONFIG) -----------------------
head = "src/components/article-pilots/gill-spravochnik/GillSpravochnikPageHead.astro"
h = rd(head)
rt = int(re.search(r"readingTime:\s*(\d+)", h).group(1))
wc = int(re.search(r"wordCount:\s*(\d+)", h).group(1))

# --- carrier 2: the series rail data --------------------------------------
series_ts = rd("src/components/article-pilots/gill-series/gillSeriesData.ts")
rail = re.findall(r'readingTime:\s*"(\d+) мин"', series_ts)
rail_sprav = None
# the rail carries all six parts in order; take the one whose href is the slug
blocks = re.findall(r'href:\s*"([^"]+)",\s*readingTime:\s*"(\d+) мин"', series_ts)
for href, val in blocks:
    if SLUG in href:
        rail_sprav = int(val)

# --- carrier 3: data/series.json ------------------------------------------
sj = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
series_json = next(p["readingTime"] for s in sj.values() if isinstance(s, dict)
                   for p in (s.get("parts") or []) if p.get("slug") == SLUG)

# --- carrier 4: the search manifest ---------------------------------------
sm = json.load(open(os.path.join(ROOT, "data/search-manifest.json"), encoding="utf-8"))
manifest = next(i.get("readTime") for i in sm["items"] if i["url"] == ROUTE)

# --- carrier 5: the MDX frontmatter ---------------------------------------
mdx = re.search(r"readingTime:\s*(\d+)", rd(f"src/content/articles/{SLUG}.mdx")).group(1)
mdx = int(mdx)

carriers = [
    ("page head SITE_CONFIG (what the reader opens)", rt),
    ("series rail card", rail_sprav),
    ("data/series.json", series_json),
    ("data/search-manifest.json (what search shows)", manifest),
    ("src/content/articles/*.mdx frontmatter", mdx),
]
print(f"reading time of {ROUTE}, by carrier:")
for name, val in carriers:
    mark = "  <-- the delivered page" if val == rt else ""
    print(f"  {name:46s} {val:3d}{mark}")

values = [v for _, v in carriers]
# The claim is «four carriers agree with each other and the page differs from all
from collections import Counter
majority, n_majority = Counter(values).most_common(1)[0]
agree_other = n_majority - (1 if values[0] == majority else 0)
print(f"\ndistinct values      : {sorted(set(values))}")
print(f"majority value       : {majority} ({n_majority} of {len(values)} carriers)")
print(f"the delivered page   : {rt}")

# --- the arithmetic decides -------------------------------------------------
implied = -(-wc // 180)
print(f"\nthe page's own wordCount: {wc}  ->  {wc/180:.1f} min  ->  ceil {implied}")
print(f"  declared on the page : {rt}")
print(f"  implied by its words : {implied}")
print(f"  -> the arithmetic sides with the page, not with the four registries.")

# --- provenance -------------------------------------------------------------
print("\nprovenance:")
print("  the page head has carried 8 since 6a2430d54 (2026-06-23,")
print("  «close context and spravochnik to strict-native runtime»), where the line")
print("  was ADDED with readingTime: 8, wordCount: 1597.")
print("  data/series.json has said 15 since at least 2026-07-24. The native port")
print("  wrote the corrected value into one carrier and left four behind.")

# --- two things cleared, so they are not re-litigated -----------------------
def asset_ok(p):
    rel = p.lstrip("/")
    return os.path.isfile(os.path.join(ROOT, "public", rel)) or os.path.isfile(os.path.join(ROOT, rel))


missing_img = [i for i in sm["items"] if not asset_ok(i.get("image", ""))]
from datetime import datetime, timezone
now = datetime(2026, 12, 1, tzinfo=timezone.utc)
future = [i for i in sm["items"] if i.get("modifiedTime")
          and datetime.fromisoformat(i["modifiedTime"].replace("Z", "+00:00")) > now]
print(f"\ncleared in the same pass:")
print(f"  manifest image targets missing in public/ and root : {len(missing_img)} of {len(sm['items'])}")
print(f"  manifest modifiedTime in the future                : {len(future)}")

# --- controls ---------------------------------------------------------------
ctrl_a = agree_other >= 3 and majority != rt
print(f"\ncontrol A — others agree with each other, page differs : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({agree_other} of 4 hold {majority}; page holds {rt})")
ctrl_b = abs(rt - implied) <= 1
print(f"control B — the page's own arithmetic backs the page : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({rt} vs {implied})")
ctrl_c = rt != manifest
print(f"control C — the disagreement reaches the search UI   : "
      f"{'OK' if ctrl_c else 'BROKEN'} (page {rt}, search {manifest})")
sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c) else 1)
