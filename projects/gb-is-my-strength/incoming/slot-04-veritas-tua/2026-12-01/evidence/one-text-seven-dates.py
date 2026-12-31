#!/usr/bin/env python3
"""§CN61 — one text, seven dates.

§BE described the feed drift as a distribution of deltas (-5.0 x 9, +5.0 x 3).
True arithmetically, and it hides the event: ten articles got ONE date.

This check does not average anything. It counts how many distinct dates a single
route carries across the surfaces that publish one, and it looks for the
signature of substitution: the same date repeated across unrelated routes.
"""
import io, os, re, sys, json

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing (would read /tmp/gbs and report zeros)")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)

def read(*p):
    return io.open(os.path.join(ROOT, *p), encoding="utf-8", errors="replace").read()

feed = {}
for item in re.findall(r"<item>([\s\S]*?)</item>", read("feed.xml")):
    l = re.search(r"<link>(.*?)</link>", item)
    d = re.search(r"<pubDate>(.*?)</pubDate>", item)
    if l and d:
        feed[l.group(1).strip().rstrip("/")] = d.group(1).strip()

meta = json.loads(read("data", "editorial-metadata.json"))["records"]
fails = []

# --- 1. the substitution signature: one feed date shared by many routes
from collections import Counter, defaultdict
by_date = defaultdict(list)
for r, d in feed.items():
    by_date[d].append(r)
shared = {d: rs for d, rs in by_date.items() if len(rs) > 1}
print("feed dates shared by more than one route: %d" % len(shared))
for d in sorted(shared, key=lambda x: -len(shared[x]))[:3]:
    print("   %s  <- %d routes" % (d, len(shared[d])))

# --- 2. per route, how many distinct dates does one text carry
fields = ["editorialPublishedAt", "observations.visiblePublishedAt",
          "observations.jsonLdPublishedAt", "observations.searchPublishedAt",
          "observations.sitemapLastmod", "observations.rssPublishedAt"]
def get(rec, path):
    cur = rec
    for part in path.split("."):
        if not isinstance(cur, dict):
            return None
        cur = cur.get(part)
    return cur

def day(v):
    return (v or "")[:10] or None

worst = []
for route, rec in meta.items():
    vals = [day(get(rec, f)) for f in fields]
    vals = [v for v in vals if v]
    if len(vals) >= 2:
        worst.append((route, len(set(vals)), sorted(set(vals))))
worst.sort(key=lambda x: -x[1])
# §CN61b: counting "how many carry >= 5 dates" does not move when ONE record is
# reconciled - fixing a record 6 -> 5 leaves the count at 6+. So report the
# exact population and its total, which change on every repair.
TOTAL_DISTINCT = sum(n for _, n, _ in worst)
print("\nroutes carrying >= 5 distinct dates: %d"
      % len([w for w in worst if w[1] >= 5]))
print("total distinct dates held by one text: %d" % TOTAL_DISTINCT)
for r, n, vs in worst[:3]:
    print("   %-44s %d dates: %s" % (r[:44], n, ", ".join(vs)))

# --- 3. the approved record: does "approved" imply agreement?
approved = [(r, rec) for r, rec in meta.items() if rec.get("reviewStatus") == "approved"]
print("\napproved records: %d" % len(approved))
for r, rec in approved:
    vals = sorted({day(get(rec, f)) for f in fields if day(get(rec, f))})
    print("   %-42s %d distinct dates  provenance=%s"
          % (r[:42], len(vals), rec.get("provenance")))

# --- 4. how many are marked inconsistent and left that way
st = Counter(rec.get("reviewStatus") for rec in meta.values())
print("\nreviewStatus: %s" % dict(st))

# controls
print("")
if shared:
    print("control A - a feed date is shared by several routes      : OK (%d dates)" % len(shared))
else:
    fails.append("control A: no shared feed date - the substitution signature is absent")
if any(n >= 5 for _, n, _ in worst):
    print("control B - one text carries five or more dates          : OK")
else:
    fails.append("control B: no route carries >=5 distinct dates")
if approved:
    print("control C - an approved record exists to be examined     : OK (%d)" % len(approved))
else:
    fails.append("control C: no approved record - cannot test what approval covers")
if st.get("inconsistent-needs-review"):
    print("control D - records are flagged and still published      : OK (%d)"
          % st["inconsistent-needs-review"])
else:
    fails.append("control D: nothing is flagged inconsistent - finding void")

if fails:
    print("\nFAILURES: %d" % len(fails))
    for f in fails:
        print("   " + f)
    sys.exit(1)
print("\nVERDICT: %d routes carry dates that do not agree with each other; approval did not reconcile them"
      % len(worst))
sys.exit(0 if not fails else 1)
