#!/usr/bin/env python3
"""§CN60 — llms.txt omits articles the owner approved.

The count in §BD ("37 articles missing") hid the composition. The question that
matters is not how many are missing but WHETHER ANY OF THEM IS APPROVED:
an approved article absent from the AI-search index is an editorial decision
reversed by a file nobody re-ran.

Three reference points, none of them my own earlier output:
  data/series.json                          - which parts belong to which series
  data/editorial-metadata-review-decisions - what the owner approved
  sitemap.xml                               - what the site says it publishes
"""
import io, os, re, json, sys

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing (would read /tmp/gbs and report zeros)")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)
BASE = "https://gospod-bog.ru"

def read(*p):
    return io.open(os.path.join(ROOT, *p), encoding="utf-8").read()

llms = read("llms.txt")
urls = re.findall(r"https://gospod-bog\.ru[^\s)\]]*", llms)
uniq = {u.rstrip("/") for u in urls}
locs = {l.strip().rstrip("/") for l in re.findall(r"<loc>(.*?)</loc>", read("sitemap.xml"))}
series = json.loads(read("data", "series.json"))

fails = []

# --- 1. duplicates: the "56 URL" in §BD is 56 occurrences, not 56 addresses
from collections import Counter
dup = {u: n for u, n in Counter(u.rstrip("/") for u in urls).items() if n > 1}
print("llms.txt: %d occurrences, %d unique addresses" % (len(urls), len(uniq)))
for u, n in dup.items():
    print("   DUPLICATE x%d  %s" % (n, u.replace(BASE, "")))

# --- 2. series coverage, built from baseUrl + slug (NOT by matching the series name)
BASEURL = {k: v.get("baseUrl", "").rstrip("/") for k, v in series.items()}
missing_parts, all_parts = [], set()
for k, v in series.items():
    for p in v.get("parts", []):
        slug = p.get("slug") if isinstance(p, dict) else p
        u = (BASE + BASEURL[k] + "/" + slug).rstrip("/")
        all_parts.add(u)
        if u not in uniq:
            missing_parts.append((k, u))
print("\nseries parts: %d, in llms: %d, missing: %d"
      % (len(all_parts), len(all_parts) - len(missing_parts), len(missing_parts)))
by_series = Counter(k for k, _ in missing_parts)
for k in sorted(by_series):
    print("   %-17s missing %d of %d" % (k, by_series[k], len(series[k]["parts"])))
whole = [k for k in by_series if by_series[k] == len(series[k]["parts"])]
print("   whole series absent: %d (%s)" % (len(whole), ", ".join(sorted(whole))))

# --- 3. every missing part must exist in the sitemap, or the finding is wrong
not_in_sitemap = [u for _, u in missing_parts if u not in locs]
print("\nmissing parts absent from sitemap too: %d" % len(not_in_sitemap))

# --- 4. the real question: is anything owner-approved yet absent from llms.txt?
approved = set()
for n in sorted(os.listdir(os.path.join(ROOT, "data", "editorial-metadata-review-decisions"))):
    if not n.endswith(".json"):
        continue
    try:
        d = json.loads(read("data", "editorial-metadata-review-decisions", n))
    except Exception:
        continue
    for route, ch in (d.get("changes") or {}).items():
        to = (ch or {}).get("to") or {}
        if to.get("reviewStatus") == "approved":
            approved.add(route.strip("/"))
approved_urls = {BASE + "/" + a for a in approved}
approved_missing = sorted(a for a in approved if (BASE + "/" + a) not in uniq)
print("\nowner-approved routes: %d" % len(approved))
print("   absent from llms.txt : %d" % len(approved_missing))
print("   absent from sitemap  : %d" % len([a for a in approved if (BASE + "/" + a) not in locs]))
for a in approved_missing:
    print("      " + a)

# --- controls
print("")
if len(urls) == 56 and len(uniq) == 55:
    print("control A - duplicate counted, not conflated with addresses : OK (56/55)")
else:
    fails.append("control A: expected 56 occurrences / 55 unique, got %d/%d" % (len(urls), len(uniq)))
if whole:
    print("control B - whole series absent, not a stray page          : OK (%d)" % len(whole))
else:
    fails.append("control B: no whole series absent - contradicts §BD")
if not not_in_sitemap:
    print("control C - every missing part is in the sitemap           : OK")
else:
    fails.append("control C: %d missing parts are not even in the sitemap" % len(not_in_sitemap))
if approved_missing:
    print("control D - approved articles outside the AI index exist   : OK (%d)" % len(approved_missing))
else:
    fails.append("control D: no approved article is missing - the finding would be void")

if fails:
    print("\nFAILURES: %d" % len(fails))
    for f in fails:
        print("   " + f)
    sys.exit(1)
print("\nVERDICT: %d approved articles are published but invisible to the AI-search channel"
      % len(approved_missing))
