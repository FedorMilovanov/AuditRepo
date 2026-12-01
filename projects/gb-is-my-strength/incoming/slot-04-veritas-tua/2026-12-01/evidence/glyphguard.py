"""Reproduce the mixed-script (Cyrillic+Latin homoglyph) defect class on the
shipped Scripture corpus, using Product's own detector.

Product's `scripts/article-qa.js` guards `src/**` only. The corpus
`data/bible/public-domain-russyn.json` is the reader-facing build-time source of
answer text for `.bref[data-ref]` tooltips (`src/lib/public-synodal-reference.mjs`
-> `ScriptureDataProjection.astro` -> `window.SCRIPTURE_DATA`). This script runs
the SAME detector over every verse string of that corpus.
"""
import json, subprocess, sys, pathlib

ROOT = pathlib.Path('/home/user/gbs')
corpus = json.load(open(ROOT / 'data/bible/public-domain-russyn.json'))['books']
code2slug = json.load(open(ROOT / 'data/bible/public-domain-russyn.json'))['_meta']['bookIds']

def mixed(tok):
    has_cyr = any('\u0400' <= c <= '\u04FF' for c in tok)
    has_lat = any(c.isascii() and c.isalpha() for c in tok)
    return has_cyr and has_lat

hits = []
for code, book in corpus.items():
    for key, text in book.items():
        for i, tok in enumerate(text.replace('—', ' ').replace('-', ' ').split()):
            if mixed(tok):
                hits.append((code2slug[code], key, tok, text[:70]))

print(f'scripture verses scanned: {sum(len(b) for b in corpus.values())}')
print(f'mixed-script tokens found: {len(hits)}')
for h in sorted(hits):
    print(f'  {h[0]:16} {h[1]:6} token={h[2]!r:18} «{h[3]}»')

# consumer reach: which of these verses are projected into reader HTML?
idx = json.load(open(ROOT / 'data/scripture-search-index.json'))['references']
import re
def covers(ref, bid, ch, v):
    if ref.get('bookId') != bid: return False
    m = re.match(r'^(\d+):(\d+)(?:[–-](\d+))?$', ref.get('key', ''))
    if not m: return False
    c1, v1 = int(m.group(1)), int(m.group(2)); v2 = int(m.group(3) or v1)
    return c1 == ch and v1 <= v <= v2

reach = []
for slug, key, tok, text in hits:
    ch, vs = key.split(':'); ch, vs = int(ch), int(vs)
    routes = sorted({o['url'] for r in idx if covers(r, slug, ch, vs) for o in r['occurrences']})
    if routes:
        reach.append((slug, key, tok, routes))

print(f'\nverses ALSO indexed by a route (=> rendered in that route\'s Scripture tooltip): {len(reach)}')
for slug, key, tok, routes in reach:
    print(f'  {slug} {key}  {tok!r}  -> {len(routes)} route(s): {", ".join(routes[:3])}')
sys.exit(0)
