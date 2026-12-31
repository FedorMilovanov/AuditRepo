#!/usr/bin/env python3
"""§BE — feed.xml announces 82 articles to every reader. Two of the dates it
publishes per item come from two different places, and on 16 of 26 measurable
pages they disagree.

  feed <pubDate>      <- data/search-manifest.json publishedTime   (rss-feed-normalizer.js:78)
  page datePublished  <- the page's own JSON-LD

The generator has a --check mode. It is green, because it compares the feed to
the policy registry and the search manifest — two of its own inputs — and never
to the pages it describes. §AC said it: checking a copy against a copy measures
the copying.

Everything here is measured; three premises were falsified while writing it:
  - «the dates differ by a day, so it is timezones» — no: deltas are exactly
    0.5, 0.8, 4.0 and 5.0 days, and 10 of 26 agree to the second.
  - «the divergent pages are outside the policy» — no: 16 of 16 are in both the
    policy registry and the search manifest.
  - «the feed is unsorted or has fake dates» — no: sorted newest-first, 82/82
    with a pubDate, newest 2026-11-23, oldest 2016-08-31, none in the future.
"""
import json, os, re, sys
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


def utc(s):
    return parsedate_to_datetime(s).astimezone(timezone.utc)


feed = rd("feed.xml")
items = re.findall(r"<item>(.*?)</item>", feed, re.S)
policy = json.load(open(os.path.join(ROOT, "data/route-search-policy.json"), encoding="utf-8"))["routes"]
manifest = {i["url"]: i for i in
            json.load(open(os.path.join(ROOT, "data/search-manifest.json"), encoding="utf-8"))["items"]}

rows = []
for b in items:
    link = re.search(r"<link>([^<]+)</link>", b).group(1)
    route = re.sub(r"^https://gospod-bog\.ru", "", link)
    pub = utc(re.search(r"<pubDate>([^<]+)</pubDate>", b).group(1))
    rows.append((route, pub))

print(f"feed.xml: {len(rows)} items")
dates = [p for _, p in rows]
print(f"  sorted newest-first      : {all(dates[i] >= dates[i+1] for i in range(len(dates)-1))}")
print(f"  newest / oldest          : {max(dates).date()} / {min(dates).date()}")

# --- the feed against its own declared source -------------------------------
vs_manifest = 0
for route, pub in rows:
    m = manifest.get(route)
    if m and m.get("publishedTime"):
        mp = datetime.fromisoformat(m["publishedTime"].replace("Z", "+00:00")).astimezone(timezone.utc)
        if mp != pub:
            vs_manifest += 1
print(f"\nfeed pubDate vs search-manifest publishedTime : {vs_manifest} differ")
print("  -> 0. The feed is a faithful copy of the manifest, which is what --check verifies.")

# --- the feed against the pages it describes --------------------------------
compared = 0
diverged = []
for route, pub in rows:
    h = os.path.join(ROOT, route.strip("/"), "index.html")
    if not os.path.isfile(h):
        continue
    t = open(h, encoding="utf-8", errors="ignore").read()
    m = re.search(r'"datePublished"\s*:\s*"([^"]+)"', t)
    if not m:
        continue
    compared += 1
    pp = datetime.fromisoformat(m.group(1)).astimezone(timezone.utc)
    if pp != pub:
        diverged.append((route, pub, pp))

print(f"\nfeed pubDate vs the page's own datePublished")
print(f"  pages carrying a comparable date : {compared}")
print(f"  identical to the second          : {compared - len(diverged)}")
print(f"  different                        : {len(diverged)}")
from collections import Counter
deltas = Counter(round((pp - pub).total_seconds() / 86400, 1) for _, pub, pp in diverged)
print(f"  deltas (days, page minus feed)   : " +
      ", ".join(f"{d:+.1f} x{n}" for d, n in sorted(deltas.items())))

print("\n  the divergent pages, and whether any guard covers them:")
in_policy = sum(1 for r, _, _ in diverged if r in policy)
in_manifest = sum(1 for r, _, _ in diverged if r in manifest)
print(f"    in route-search-policy.json : {in_policy} of {len(diverged)}")
print(f"    in search-manifest.json     : {in_manifest} of {len(diverged)}")
for r, pub, pp in diverged:
    print(f"    {(pp-pub).total_seconds()/86400:+5.1f}d  {r}")

# --- why --check cannot see this -------------------------------------------
print("\nTHE GUARD'S BLIND SPOT")
print("  rss-feed-normalizer.js:78  published = parseDate(item.publishedTime, ...)")
print("                             ^ the pubDate comes FROM the manifest")
print("  then --check compares the feed BACK to the manifest and the policy.")
print("  Both are inputs. Neither is the page. So the check is a tautology with")
print("  a report attached, and it prints «✅ feed.xml exactly matches».")

# --- controls ---------------------------------------------------------------
ctrl_a = compared >= 20
print(f"\ncontrol A — enough pages were measurable to mean anything : {'OK' if ctrl_a else 'BROKEN'} ({compared})")
ctrl_b = len(diverged) >= 10 and vs_manifest == 0
print(f"control B — the feed is faithful to the manifest AND the pages differ : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({vs_manifest} vs manifest, {len(diverged)} vs pages)")
ctrl_c = all(abs((pp - pub).total_seconds() / 86400) >= 0.4 for _, pub, pp in diverged)
print(f"control C — no divergence is a timezone artefact (<0.4d) : "
      f"{'OK' if ctrl_c else 'BROKEN'} (min {min(abs((pp-pub).total_seconds())/86400 for _, pub, pp in diverged):.2f}d)")
ctrl_d = in_policy == len(diverged) == in_manifest
print(f"control D — the divergent pages are inside every registry : "
      f"{'OK' if ctrl_d else 'BROKEN'} (policy {in_policy}, manifest {in_manifest})")
sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
