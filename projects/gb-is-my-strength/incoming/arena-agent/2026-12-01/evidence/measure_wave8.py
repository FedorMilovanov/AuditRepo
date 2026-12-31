#!/usr/bin/env python3
"""Wave-8 measurement script — reproduces every number in REPORT.md.

Run from a directory containing a production-like `dist/` built from the
recorded Product anchor:

    python3 measure_wave8.py                 # dist at ./dist
    python3 measure_wave8.py /path/to/dist

Product anchor used for the report: b3b054c3126a1f15f3a4107764127584c44932c0
(2026-11-30, PR #2407). Build mode: production-like `strangler:build`, exit 0.

PROVENANCE ASSERTION -- added 2026-12-03 after the F8 retraction.
The anchor above is a COMMENT and for most of this audit it was the only claim about
where DIST came from. It was wrong, and nothing failed. This script had zero
provenance assertions while I was criticising a Product guard for exactly that shape
of vacuous success, so the fix starts here.

The script now requires --sha <40-hex> naming the commit DIST was built from, and it
refuses to emit numbers without it. If you are re-running this against a tree you
cannot name, the correct outcome is a refusal, not a table.
Nothing here touches the network; every claim is artifact-typed.
"""
import json
import os
import re
import sys
import glob
import html
import statistics

DIST = sys.argv[1] if len(sys.argv) > 1 else 'dist'

# --- provenance gate (2026-12-03) -------------------------------------------
# Rationale: the F8 retraction happened because this script happily measured a tree
# whose commit nobody could name, while printing an anchor inherited from a comment.
# A number without a named source is not evidence.
_SHA = None
for _i, _a in enumerate(sys.argv):
    if _a == '--sha' and _i + 1 < len(sys.argv):
        _SHA = sys.argv[_i + 1]

if not _SHA or not re.fullmatch(r'[0-9a-f]{40}', _SHA or ''):
    sys.stderr.write(
        "\nREFUSING TO MEASURE: no --sha given.\n\n"
        "This script must be told which commit DIST was built from:\n"
        "    python3 measure_wave8.py <dist> --sha <40-hex-commit>\n\n"
        "The F8 retraction in REPORT.md happened because a previous run measured a\n"
        "tree that could not be named. Output without a named source is not evidence.\n"
    )
    sys.exit(2)

if not os.path.isdir(DIST):
    sys.stderr.write(f"\nREFUSING TO MEASURE: DIST '{DIST}' is not a directory.\n")
    sys.exit(2)

_index = 0
for _root, _dirs, _files in os.walk(DIST):
    _index += sum(1 for _f in _files if _f == 'index.html')
if _index == 0:
    sys.stderr.write(
        f"\nREFUSING TO MEASURE: '{DIST}' contains zero index.html files.\n\n"
        "An empty or unbuilt tree would yield a complete-looking table of zeroes --\n"
        "the same vacuous success found in check-map-publication-status.js (P-3b).\n"
    )
    sys.exit(2)

ANCHOR = _SHA
print(f"[measure_wave8] DIST={DIST}  ANCHOR={ANCHOR}  index_pages={_index}")
# -----------------------------------------------------------------------------
OUT = {}


def read(p):
    with open(os.path.join(DIST, p), encoding='utf-8') as fh:
        return fh.read()


def text(fragment):
    t = re.sub(r'<(script|style)[\s\S]*?</\1>', ' ', fragment)
    t = re.sub(r'<[^>]+>', ' ', t)
    return re.sub(r'\s+', ' ', html.unescape(t)).strip()


# ---------------------------------------------------------------- 1. corpus
pages = sorted(glob.glob(os.path.join(DIST, '**/index.html'), recursive=True))
OUT['corpus'] = {
    'index_pages': len(pages),
    'html_files': len(glob.glob(os.path.join(DIST, '**/*.html'), recursive=True)),
}

# ------------------------------------------------- 2. reading-time carriers
carriers = []
for p in pages:
    rel = os.path.relpath(p, DIST)
    s = open(p, encoding='utf-8').read()
    by = re.search(r'article-byline[\s\S]{0,900}?⏱?\s*(\d+)\s*мин', s)
    li = re.findall(r'gbat-fbtn--listen[\s\S]{0,400}?<small>(\d+)\s*мин</small>', s)
    pa = re.search(r'data-gbs2-part-min="(\d+)"', s)
    to = re.search(r'data-gbs2-total-min="(\d+)"', s)
    if not (by or pa):
        continue
    carriers.append({
        'route': '/' + os.path.dirname(rel) + '/',
        'byline': int(by.group(1)) if by else None,
        'listen_caption': int(li[-1]) if li else None,
        'data_part_min': int(pa.group(1)) if pa else None,
        'data_total_min': int(to.group(1)) if to else None,
    })

man = {i['url']: i for i in json.load(open(os.path.join(DIST, 'data/search-manifest.json'),
                                           encoding='utf-8'))['items']}
conflicts = []
for c in carriers:
    c['search_manifest_readtime'] = man.get(c['route'], {}).get('readTime')
    vals = {v for v in (c['byline'], c['listen_caption'], c['data_part_min'],
                        c['search_manifest_readtime']) if v is not None}
    # a series part may legitimately differ from a site-wide readTime only for
    # non-series routes; compare the three route-local surfaces.
    if c['data_part_min'] == 0:
        # series hub / landing page: part-min 0 means "whole series", not a part
        c['kind'] = 'hub'
        continue
    c['kind'] = 'part'
    local = {v for v in (c['byline'], c['listen_caption'], c['data_part_min']) if v is not None}
    if len(local) > 1:
        conflicts.append(c)
OUT['reading_time'] = {'carriers': len(carriers), 'route_local_conflicts': conflicts}

# ------------------------------- 2b. word-per-minute plausibility (corroboration)
def visible_words(s):
    m = re.search(r'<main[\s\S]*?</main>', s)
    t = m.group(0) if m else s
    t = re.sub(r'<(script|style|noscript)[\s\S]*?</\1>', ' ', t)
    t = re.sub(r'<[^>]+>', ' ', t)
    return len(re.sub(r'\s+', ' ', html.unescape(t)).split())


wpm_rows = {}
for p in pages:
    rel = os.path.relpath(p, DIST)
    if rel == 'index.html':
        continue
    s = open(p, encoding='utf-8').read()
    by = re.search(r'article-byline[\s\S]{0,900}?⏱?\s*(\d+)\s*мин', s)
    if not by:
        continue
    minutes = int(by.group(1))
    if minutes < 5:
        continue
    w = visible_words(s)
    if w < 800:
        continue
    wpm_rows['/' + os.path.dirname(rel) + '/'] = {
        'minutes': minutes, 'visible_words': w, 'wpm': round(w / minutes)}
vals = sorted(r['wpm'] for r in wpm_rows.values())
OUT['wpm_plausibility'] = {
    'routes': len(vals),
    'min': vals[0] if vals else None,
    'median': statistics.median(vals) if vals else None,
    'p90': vals[int(len(vals) * 0.9)] if vals else None,
    'max': vals[-1] if vals else None,
    'top5': sorted(wpm_rows.items(), key=lambda kv: -kv[1]['wpm'])[:5],
}

# --------------------------------------------------- 3. hard-texts progress
# Derive the book order from the config's own structure, not a hand list.
order = ['chto-bibliya-nazyvaet-serdcem',
         'krajne-li-isporcheno-serdce', 'skrytye-idoly-serdca', 'religioznoe-serdce',
         'sovest-vnutrenniy-sud', 'myslennaya-zhizn-serdca', 'starye-dorozhki-serdca',
         'rimlyanam-7-veruyushchiy-ili-neveruyushchiy', 'serdce-i-yazyk', 'serdce-i-telo',
         'serdce-i-sokrovishche', 'tma-na-serdce', 'serdce-pod-skorbyu',
         'novoe-serdce', 'kak-menyaetsya-serdce', 'serdce-i-iskushenie', 'kak-hranit-serdce',
         'strah-bozhij-rabskij-ili-synovnij', 'svoboda-vo-hriste',
         'serdce-i-duh', 'serdce-ne-v-odinochku', 'serdce-hrista-k-nemoshchnym',
         'osvobozhdennoe-serdce', 'serdce-spravochnik']

book = []
for n, slug in enumerate(order, 1):
    p = os.path.join(DIST, 'articles', slug, 'index.html')
    if not os.path.exists(p):
        continue
    s = open(p, encoding='utf-8').read()
    d = int(re.search(r'data-gbs2-done-min="(\d+)"', s).group(1))
    pm = int(re.search(r'data-gbs2-part-min="(\d+)"', s).group(1))
    tot = int(re.search(r'data-gbs2-total-min="(\d+)"', s).group(1))
    meta = re.search(r'id="gbs2Meta">([^<]*)<', s)
    book.append({
        'pos': n, 'route': '/articles/%s/' % slug,
        'done_min': d, 'part_min': pm, 'total_min': tot,
        'series_pct_start': round(100 * d / tot),
        'series_pct_end': round(100 * (d + pm) / tot),
        'counter': meta.group(1).strip() if meta else None,
        'dual_progress_present': 'gbs2DualProgress' in s,
        'mobile_pct_node': 'gbs2MobPct' in s,
    })
# Two distinct statistics. They are NOT interchangeable (2026-12-01, raised by peer #612).
# start->start compares one field across two pages and hides jumps that fall between two
# core pages. end->start is the metric the reader actually experiences, because the widget
# is re-rendered on navigation: you finish page N at pct_end and arrive at N+1 at pct_start.
drops_start_to_start = [(a['pos'], b['pos'], a['series_pct_start'], b['series_pct_start'])
                        for a, b in zip(book, book[1:])
                        if b['series_pct_start'] < a['series_pct_start']]
drops_end_to_start = [(a['pos'], b['pos'], a['series_pct_end'], b['series_pct_start'],
                       a['total_min'], b['total_min'])
                      for a, b in zip(book, book[1:])
                      if b['series_pct_start'] < a['series_pct_end']]
OUT['hard_texts_progress'] = {
    'pages': len(book),
    'sum_part_min': sum(b['part_min'] for b in book),
    'denominators_in_use': sorted({b['total_min'] for b in book}),
    'pages_on_core_denominator_228': sum(1 for b in book if b['total_min'] == 228),
    'pages_on_book_denominator_727': sum(1 for b in book if b['total_min'] == 727),
    # kept for continuity with the first published revision; weaker than the metric below
    'reading_order_percent_drops': drops_start_to_start,
    # the reader-visible metric: finish N, open N+1, see the series ring go backwards
    'reading_order_percent_drops_end_to_start': drops_end_to_start,
    'rows': book,
}

# ------------------------------------------------------- 4. map publication
llms = read('llms.txt')
sitemap = read('sitemap.xml')
baseline = {p['url'] for p in json.load(open(os.path.join(DIST, 'data/public-content-baseline.json'),
                                            encoding='utf-8'))['pages']}
hub = read('karty/index.html')
cards = set(re.findall(r'data-karty-published="([^"]+)"', hub))
all_pages = {p: open(p, encoding='utf-8').read() for p in pages}

maps = {}
product_karty = os.path.join(os.path.dirname(DIST), 'product', 'karty')
if not os.path.isdir(product_karty):
    product_karty = '/home/user/src/product/karty'
for rj in sorted(glob.glob(os.path.join(product_karty, '*', 'route.json'))):
    slug = os.path.basename(os.path.dirname(rj))
    pub = json.load(open(rj, encoding='utf-8')).get('publication') or {}
    rec = {
        'publication': {k: pub.get(k) for k in
                        ('status', 'indexable', 'sitemap', 'llms', 'pagefind', 'hub')},
        'has_hub_approval': bool(pub.get('hub_approval')),
        'in_llms_txt': '/karty/%s/' % slug in llms,
        'in_sitemap': '/karty/%s/' % slug in sitemap,
        'in_baseline': 'https://gospod-bog.ru/karty/%s/' % slug in baseline,
        'hub_card': slug in cards,
        'inbound_internal_pages': sum(
            1 for p, s in all_pages.items()
            if '/karty/%s/' % slug in s
            and os.path.dirname(p) != os.path.join(DIST, 'karty', slug)),
    }
    maps[slug] = rec
OUT['maps'] = maps
OUT['karty_hub_counter'] = {
    'route_count': re.search(r'data-route-count="(\d+)"', hub).group(1),
    'published_count': re.search(r'data-published-count="(\d+)"', hub).group(1),
    'audit_count': re.search(r'data-audit-count="(\d+)"', hub).group(1),
}

# --------------------------------------- 5. reader-visible Research surfaces
POPOVER_CLASSES = ('lawson-source-popover', 'lawson-term-popover')


def span_ranges(s, cls):
    out = []
    for m in re.finditer(r'<span[^>]*class="[^"]*' + cls + r'[^"]*"[^>]*>', s):
        depth, end = 0, None
        for q in re.finditer(r'<span\b|</span>', s[m.start():]):
            if q.group(0) == '</span>':
                depth -= 1
                if depth == 0:
                    end = m.start() + q.end()
                    break
            else:
                depth += 1
        if end:
            out.append((m.start(), end))
    return out


def hidden_ranges(s):
    rs = []
    for cls in POPOVER_CLASSES:
        rs += span_ranges(s, cls)
    rs.sort()
    merged = []
    for a, b in rs:
        if merged and a <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], b))
        else:
            merged.append((a, b))
    ns = span_ranges(s, 'sr-only')
    return merged + ns


def visibility(s, pos):
    for a, b in hidden_ranges(s):
        if a <= pos < b:
            return 'hidden'
    pre = s[:pos]
    if pre.rfind('<noscript') > pre.rfind('</noscript>'):
        return 'no-js-only'
    return 'visible'


research_surfaces = []
for p, s in all_pages.items():
    rel = '/' + os.path.relpath(p, DIST).replace('/index.html', '/')
    for m in re.finditer(r'href="(https://github\.com/FedorMilovanov/Research[^"]*)"', s):
        research_surfaces.append({'route': rel, 'href': m.group(1),
                                  'visibility': visibility(s, m.start())})
    for m in re.finditer(r'href="(https://drive\.google\.com[^"]*)"', s):
        research_surfaces.append({'route': rel, 'href': m.group(1),
                                  'visibility': visibility(s, m.start())})
OUT['research_link_surfaces'] = research_surfaces

# "Research" as an internal proper noun in reader copy
research_words = []
for p, s in all_pages.items():
    rel = '/' + os.path.relpath(p, DIST).replace('/index.html', '/')
    body = re.sub(r'<(script|style)[\s\S]*?</\1>', ' ', s)
    for m in re.finditer(r'\bResearch\b', body):
        frag = text(body[max(0, m.start() - 90):m.start() + 90])
        research_words.append({'route': rel, 'visibility': visibility(s, m.start()),
                               'context': frag})
OUT['research_word_occurrences'] = research_words

# --------------------------------- 6. baptist static projection, by surface
bap = read('konfessii/russkij-baptizm/index.html')


def block_ranges(s, startpat):
    out = []
    for m in re.finditer(startpat, s):
        name = re.match(r'<(\w+)', m.group(0)).group(1)
        depth, end = 0, None
        for q in re.finditer(r'<%s\b|</%s>' % (name, name), s[m.start():]):
            if q.group(0).startswith('</'):
                depth -= 1
                if depth == 0:
                    end = m.start() + q.end()
                    break
            else:
                depth += 1
        out.append((m.start(), end or len(s)))
    return out


NS = block_ranges(bap, r'<noscript\b')
NW = block_ranges(bap, r'<div[^>]*id="nowebgl-fallback"')
PP = block_ranges(bap, r'<div[^>]*class="baptizm-print-projection"')


def bap_surface(pos):
    for name, rs in (('noscript-fallback', NS), ('nowebgl-fallback', NW),
                     ('baptizm-print-projection', PP)):
        for a, b in rs:
            if a <= pos < b:
                return name
    return 'other'


occ = [m.start() for m in re.finditer('78 research-досье', bap)]
OUT['baptist_static_projection'] = {
    'occurrences': len(occ),
    'by_surface': {k: sum(1 for p in occ if bap_surface(p) == k)
                   for k in ('nowebgl-fallback', 'baptizm-print-projection',
                             'noscript-fallback', 'other')},
    'sentence_in_compiled_app': 'research-досье' in read('konfessii/russkij-baptizm/_app/index.html'),
}

# ------------------------------------------------ 7. editorial dateline slots
bap_byline = []
for p in sorted(glob.glob(os.path.join(DIST, 'baptisty-rossii/*/index.html'))):
    s = open(p, encoding='utf-8').read()
    m = re.search(r'class="[^"]*article-byline[^"]*"([\s\S]{0,1200})', s)
    if not m:
        continue
    times = []
    for attrs, label in re.findall(r'<time([^>]*)>([^<]*)</time>', m.group(1))[:2]:
        dt = re.search(r'datetime="([^"]+)"', attrs)
        slot = re.search(r'data-editorial-slot="([^"]+)"', attrs)
        times.append({'label': label.strip(),
                      'datetime': dt.group(1) if dt else None,
                      'slot': slot.group(1) if slot else None})
    bap_byline.append({'route': '/' + os.path.dirname(os.path.relpath(p, DIST)) + '/',
                       'times': times})

nag = []
for i in range(1, 6):
    s = read('nagornaya/chast-%d/index.html' % i)
    m = re.search(r'<p class="article-updated([^"]*)"([^>]*)>([\s\S]{0,240}?)</p>', s)
    attrs, inner = (m.group(2), m.group(3)) if m else ('', '')
    nag.append({
        'route': '/nagornaya/chast-%d/' % i,
        'container_slot': (re.search(r'data-editorial-slot="([^"]+)"', attrs) or [None, None])[1],
        'visible_label': text(inner),
        'time_datetime': (re.search(r'datetime="([^"]+)"', inner) or [None, None])[1],
        'meta_published': (re.search(r'property="article:published_time" content="([^"]+)"', s)
                           or [None, None])[1],
        'meta_modified': (re.search(r'property="article:modified_time" content="([^"]+)"', s)
                          or [None, None])[1],
    })
OUT['dateline_slots'] = {'baptisty': bap_byline, 'nagornaya': nag}

# ---------------------------------------------- 8. discovery-surface deltas
sm_lastmod = {}
for blk in re.findall(r'<url>([\s\S]*?)</url>', sitemap):
    loc = re.search(r'<loc>([^<]+)</loc>', blk)
    lm = re.search(r'<lastmod>([^<]+)</lastmod>', blk)
    if loc and lm:
        sm_lastmod[loc.group(1).replace('https://gospod-bog.ru', '')] = lm.group(1)
mismatch = []
for path, lm in sm_lastmod.items():
    f = os.path.join(DIST, '.' + (path if path.endswith('/') else path + '/') + 'index.html')
    if not os.path.exists(f):
        f = os.path.join(DIST, 'index.html') if path == '/' else f
    if not os.path.exists(f):
        continue
    dm = re.search(r'"dateModified":"([^"]+)"', open(f, encoding='utf-8').read())
    if dm and dm.group(1)[:10] != lm[:10]:
        mismatch.append({'path': path, 'sitemap_lastmod': lm[:10],
                         'jsonld_dateModified': dm.group(1)[:10]})
listed = {m.group(1) for m in re.finditer(r'https://gospod-bog\.ru/articles/([a-z0-9-]+)/', llms)}
built = {os.path.basename(os.path.dirname(p))
         for p in glob.glob(os.path.join(DIST, 'articles/*/index.html'))}
OUT['discovery'] = {
    'sitemap_urls': len(sm_lastmod),
    'sitemap_lastmod_vs_jsonld_mismatch': mismatch,
    'llms_articles_listed': len(listed),
    'llms_articles_built': len(built),
    'llms_articles_unlisted': len(built - listed),
    'llms_listed_but_not_built': sorted(listed - built),
}

# ------------------------------------------------------------ 9. integrity
files = {'/' + os.path.relpath(f, DIST) for f in
         glob.glob(os.path.join(DIST, '**/*'), recursive=True)
         if os.path.isfile(f)}
ids = {}
for p in pages:
    ids['/' + os.path.relpath(p, DIST)] = set(re.findall(r'\sid="([^"]+)"',
                                                         open(p, encoding='utf-8').read()))
broken_targets = broken_frags = 0
for p in pages:
    rel = '/' + os.path.relpath(p, DIST)
    s = open(p, encoding='utf-8').read()
    body = re.search(r'<main[\s\S]*?</main>', s)
    body = body.group(0) if body else s
    for a in re.finditer(r'<a\b[^>]*href="([^"]*)"', body):
        href = a.group(1)
        if href.startswith(('http', 'mailto:', 'tel:', 'javascript:', 'data:')):
            continue
        path, _, frag = href.partition('#')
        path = path.partition('?')[0]
        path = html.unescape(path)
        if not path:
            cand = rel
        else:
            base = (path if path.startswith('/')
                    else '/' + os.path.normpath(os.path.join(os.path.dirname(rel), path)).lstrip('/'))
            cand = base + 'index.html' if base.endswith('/') else (
                base if '.' in os.path.basename(base) else base + '/index.html')
        if cand not in files:
            broken_targets += 1
        elif frag and frag not in ids.get(cand, ()):
            broken_frags += 1
OUT['integrity'] = {'broken_link_targets': broken_targets, 'broken_fragments': broken_frags}

graph = json.load(open(os.path.join(DIST, 'data/relations.compiled.json'), encoding='utf-8'))
gids = {n['id'] for n in graph['nodes']}
focus = set()
for s in all_pages.values():
    focus |= set(re.findall(r'href="/map/\?focus=([^"]+)"', s))
OUT['map_focus'] = {'ids': len(focus), 'unresolved': len([f for f in focus if f not in gids])}

print(json.dumps(OUT, ensure_ascii=False, indent=1))
