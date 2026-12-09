#!/usr/bin/env python3
"""§CN88 — §BG confirmed in all four of its claims, and sharpened in one.

The service worker is not broken. It does exactly what it says, and what it says
leads the reader to a false sentence.

THE CHAIN, MEASURED
    sw.js:18   OFFLINE_FALLBACK = '/404.html'
    sw.js:289  caches.match(OFFLINE_FALLBACK) when the network fails
    404.html   exists, is shipped as-is, says «Страница не найдена»

THE FOUR FALSE CLAIMS ON THAT PAGE. In the offline case the page exists, the link
is current, nothing moved, and the address is right. The file names none of them:
the word «офлайн»/«offline» appears 0 times and navigator.onLine is never
consulted (0 occurrences), so the copy cannot branch on the actual cause.

CAPACITY, RECOMPUTED
    CONTENT_CACHE_LIMIT = 30
    book series: nagornaya 5 + baptists 10 + hard-texts 6 + genesis-6 6 + pastor 9 = 36
    -> serial reading through those five series exceeds the whole offline cache.

§BG SAID «one series exceeds the entire offline cache». Measured: the largest
single series is russian-baptism at 10 parts, well under 30. What is true is that
the FIVE SERIES TOGETHER (36) exceed it, and trimCache evicts by least-recent
timestamp — so reading forward through a long series evicts the chapters behind
you. The mechanism is real and the conclusion holds; the sentence overstates it.
Sharper: the eviction is correct LRU, so this is not a bug in the trimmer. The
defect is that 30 was chosen below the working set and nothing relates the two.

THE TEST ASKS FOR THE RIGHT PATH AND IS ANSWERED WITH ITS OWN FIXTURE
    sw-offline-browser-test.mjs:113  if (pathname === '/404.html') { ...
    sw-offline-browser-test.mjs:114      send(...'<h1>A07_OFFLINE_FALLBACK</h1>'...)
    sw-offline-browser-test.mjs:280  assert.equal(await page.locator('h1'), 'A07_OFFLINE_FALLBACK')
    sw-offline-browser-test.mjs:221  assert.ok(staticKeys.includes('/404.html'))

So the test does not skip the file — it *intercepts* it. The request goes to the
right path and the answer is invented by the test's own router. The shipped
404.html is never read by any assertion; the only other mention checks that the
path is in the precache list. That is stronger than §BG's wording: the test is not
merely blind to the copy, it manufactures the copy and then verifies it.

CONTROLS
  A  the worker names 404.html as the fallback and serves it on failure
  B  the shipped 404.html says «Страница не найдена» and names no offline cause
  C  capacity: total 36 > 30, largest single series 10 < 30 (§BG overstates)
  D  eviction is LRU by timestamp, so a long series evicts its own beginning
  E  the offline test asserts against its own inline fixture, not the shipped file
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")

sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
page = open(os.path.join(ROOT, "404.html"), encoding="utf-8", errors="ignore").read()
test = open(os.path.join(ROOT, "scripts/sw-offline-browser-test.mjs"), encoding="utf-8").read()
series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))

print("A. THE CHAIN")
fb = re.search(r"OFFLINE_FALLBACK\s*=\s*'([^']+)'", sw)
served = "caches.match(OFFLINE_FALLBACK)" in sw
print(f"   OFFLINE_FALLBACK      : {fb.group(1) if fb else None}")
print(f"   served on failure     : {served}")
print()

print("B. WHAT THE PAGE THE READER GETS ACTUALLY SAYS")
notfound = "Страница не найдена" in page
offline_words = len(re.findall(r"офлайн|offline|нет соединения|нет сети", page, re.I))
online_api = page.count("navigator.onLine")
print(f"   says «Страница не найдена» : {notfound}")
print(f"   names the offline cause    : {offline_words} occurrences")
print(f"   consults navigator.onLine  : {online_api} occurrences")
print("   -> the four exits it offers all need the network it is missing")
print()

print("C. CAPACITY")
limit = int(re.search(r"CONTENT_CACHE_LIMIT\s*=\s*(\d+)", sw).group(1))
BOOKS = ["nagornaya", "russian-baptism", "hard-texts", "genesis-6", "pastor-series"]
per = {k: len(series.get(k, {}).get("parts", [])) for k in BOOKS}
total = sum(per.values())
largest = max(len(v.get("parts", [])) for v in series.values())
print(f"   CONTENT_CACHE_LIMIT : {limit}")
for k, v in per.items():
    print(f"     {k:18s} {v}")
print(f"     {'TOTAL':18s} {total}")
print(f"   largest single series: {largest}")
print(f"   total exceeds limit  : {total} > {limit} -> {total > limit}")
print(f"   one series exceeds it: {largest} > {limit} -> {largest > limit}  (§BG's sentence, false)")
print()

print("D. EVICTION")
lru = "rows.sort((left, right) => left.timestamp - right.timestamp" in sw
trim = "async function trimCache" in sw
print(f"   trimCache present    : {trim}")
print(f"   evicts least-recent  : {lru}")
print("   -> reading forward through 36 parts evicts the chapters behind you")
print()

print("E. THE TEST")
fixture = "A07_OFFLINE_FALLBACK" in test
asserted = bool(re.search(r"locator\('h1'\)[\s\S]{0,120}A07_OFFLINE_FALLBACK", test))
# The test DOES route the path /404.html — to its own inline HTML. That is the
# trick: the request is right, the served bytes are invented.
routes_path = bool(re.search(r"pathname\s*===\s*['\"]/404\.html['\"]", test))
serves_inline = bool(re.search(r"pathname\s*===\s*['\"]/404\.html['\"][\s\S]{0,400}A07_OFFLINE_FALLBACK", test))
precache_only = bool(re.search(r"staticKeys\.includes\(['\"]/404\.html['\"]\)", test))
print(f"   serves an inline fixture with h1 A07_OFFLINE_FALLBACK : {fixture}")
print(f"   asserts the h1 equals that string                     : {asserted}")
print(f"   routes the path /404.html                             : {routes_path}")
print(f"   ...and answers it with the inline fixture             : {serves_inline}")
print(f"   only other use is «is it precached»                   : {precache_only}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", fb is not None and fb.group(1) == "/404.html" and served,
        "the worker names 404.html as the fallback and serves it")
control("B", notfound and offline_words == 0 and online_api == 0,
        "the page says «not found» and never names the offline cause")
control("C", total > limit and largest < limit,
        f"capacity is {total} against {limit}, but no single series exceeds it")
control("D", trim and lru, "eviction is LRU, so a long series evicts its own beginning")
control("E", fixture and asserted and routes_path and serves_inline and precache_only,
        "the test requests /404.html and answers with its own fixture, then asserts that fixture")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BG holds on every count that decides the finding — the worker")
print("         serves 404.html, that page says «not found», it never names offline,")
print("         and the test validates a fixture instead. Its capacity sentence")
print("         overstates (largest series 10, limit 30) while its conclusion")
print("         stands on the total: 36 parts, least-recent eviction, 30 slots.")
sys.exit(0)
