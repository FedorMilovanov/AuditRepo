#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""UZZIEL-7 Scripture quote audit (SLOT 7).
Read-only check: extracts «…» quote segments from actual article owners
(MDX + Astro bodies) of FedorMilovanov/gb-is-my-strength at Product main
b3b054c3126a1f15f3a4107764127584c44932c0 and verifies them against the
public-domain eBible RUSSYN Synodal corpus (data/bible/public-domain-russyn.json).
Classifies: VERIFIED / MISATTRIBUTED / NOT-IN-CORPUS (manual queue).
"""
import json, re, sys, unicodedata, os, html
from collections import defaultdict

ROOT = '/home/user/gb-is-my-strength'

# ---------- corpus ----------
corpus = json.load(open(f'{ROOT}/data/bible/public-domain-russyn.json'))
BOOKS = corpus['books']           # code -> {"ch:vs": text}
meta_ids = corpus['_meta'].get('bookIds', {})   # id -> code
# map Russian canonical name -> code, via data/bible/books.json registry
registry = json.load(open(f'{ROOT}/data/bible/books.json'))
id2osis = {v: k for k, v in meta_ids.items()}   # registry id -> OSIS code
alias2code = {}
for code, book in registry.get('books', {}).items():
    names = list(book.get('aliases') or [])
    for n in names:
        if n:
            alias2code[n.replace('\u00a0', ' ').strip().lower().rstrip('.')] = code

def norm_text(s):
    s = html.unescape(s)
    s = s.replace('\u00a0', ' ').replace('ё', 'е').replace('Ё', 'Е')
    s = s.lower()
    s = re.sub(r'[«»„“”"\'`]', '', s)
    s = re.sub(r'[\[(].*?[\)]', ' ', s)   # drop bracketed editor notes
    s = re.sub(r'[^\w\s]', ' ', s, flags=re.U)
    s = re.sub(r'\s+', ' ', s).strip()
    return s

# build per-book concatenated normalized text with verse offset map
book_index = {}   # code -> (concat_text, [(start,end,ch,vs)])
for code, chap in BOOKS.items():
    parts, spans, pos = [], [], 0
    def verse_num(k):
        ch, vs = k.split(':'); return int(ch), int(vs)
    for k in sorted(chap.keys(), key=verse_num):
        t = norm_text(chap[k])
        if not t: 
            continue
        parts.append(t)
        spans.append((pos, pos + len(t), *verse_num(k)))
        pos += len(t) + 1
    book_index[code] = (' '.join(parts), spans)

# Kassian alternative translation corpus (explicitly allowed when named)
KASSIAN_INDEX = {}   # book display name -> (concat, spans)
kdir = f'{ROOT}/data/bible/kassian'
for f in os.listdir(kdir):
    if not f.endswith('.json'): continue
    kd = json.load(open(os.path.join(kdir, f)))
    disp = kd.get('_meta', {}).get('book', f)
    parts, spans, pos = [], [], 0
    def kkey(k):
        a, _, b = k.partition(':')
        if not a.strip().isdigit():
            return (999, 0, k)
        b0 = re.match(r'\d+', b.strip())
        return (int(a), int(b0.group()) if b0 else 0, k)
    for k in sorted([k for k in kd if k != '_meta'], key=kkey):
        m2 = re.match(r'(\d+)\s*:\s*(\d+)', k)
        if not m2:
            continue
        t = norm_text(kd[k])
        if not t: continue
        ch, vs = int(m2.group(1)), int(m2.group(2))
        spans.append((pos, pos + len(t), ch, vs))
        parts.append(t)
        pos += len(t) + 1
    KASSIAN_INDEX[disp.lower().rstrip('.')] = (' '.join(parts), spans)

def find_in_corpus(norm_q, index=None):
    """Return list of (code, start_ch, start_vs, end_ch, end_vs) matches."""
    index = index or book_index
    hits = []
    for code, (text, spans) in index.items():
        start = 0
        while True:
            i = text.find(norm_q, start)
            if i < 0: break
            j = i + len(norm_q) - 1
            vs_in = [sp for sp in spans if not (sp[1] < i or sp[0] > j)]
            if vs_in:
                hits.append((code, vs_in[0][2], vs_in[0][3], vs_in[-1][2], vs_in[-1][3]))
            start = i + 1
    return hits

def find_ellipsis_fragments(raw_q):
    """Split on ellipses; verify each fragment in corpus order within one book."""
    frags = [norm_text(f) for f in re.split(r'…|\.\.\.', raw_q)]
    frags = [f for f in frags if len(f.split()) >= 3]
    if len(frags) < 2: return None
    for code, (text, spans) in book_index.items():
        pos = 0; located = []
        ok = True
        for f in frags:
            i = text.find(f, pos)
            if i < 0:
                ok = False; break
            located.append((i, i + len(f)))
            pos = i + len(f)
        if ok and located:
            j0, j1 = located[0][0], located[-1][1]
            vs_in = [sp for sp in spans if not (sp[1] < j0 or sp[0] > j1)]
            if vs_in:
                return (code, vs_in[0][2], vs_in[0][3], vs_in[-1][2], vs_in[-1][3])
    return None

# ---------- citation parsing ----------
BOOK_PATTERNS = [
    ('1 Пар', r'1\s?Пар'), ('2 Пар', r'2\s?Пар'), ('1 Цар', r'1\s?Цар'), ('2 Цар', r'2\s?Цар'),
    ('3 Цар', r'3\s?Цар'), ('4 Цар', r'4\s?Цар'), ('1 Езд', r'1\s?Езд'), ('1 Кор', r'1\s?Кор'),
    ('2 Кор', r'2\s?Кор'), ('1 Фес', r'1\s?Фес'), ('2 Фес', r'2\s?Фес'), ('1 Тим', r'1\s?Тим'),
    ('2 Тим', r'2\s?Тим'), ('1 Ин', r'1\s?Ин'), ('2 Ин', r'2\s?Ин'), ('3 Ин', r'3\s?Ин'),
    ('1 Пет', r'1\s?Пет'), ('2 Пет', r'2\s?Пет'),
    ('Быт', r'Быт'), ('Исх', r'Исх'), ('Лев', r'Лев'), ('Чис', r'Чис'), ('Втор', r'Втор'),
    ('Нав', r'Нав'), ('Суд', r'Суд'), ('Руф', r'Руф'), ('Езд', r'Езд'), ('Неем', r'Неем'),
    ('Есф', r'Есф'), ('Иов', r'Иов'), ('Пс', r'Пс'), ('Прит', r'Прит'), ('Еккл', r'Еккл'),
    ('Песн', r'Песн'), ('Ис', r'Ис'), ('Иер', r'Иер'), ('Плак', r'Плак'), ('Иез', r'Иез'),
    ('Дан', r'Дан'), ('Ос', r'Ос'), ('Иоил', r'Иоил'), ('Ам', r'Ам'), ('Авд', r'Авд'),
    ('Ион', r'Ион'), ('Мих', r'Мих'), ('Наум', r'Наум'), ('Авв', r'Авв'), ('Соф', r'Соф'),
    ('Агг', r'Агг'), ('Зах', r'Зах'), ('Мал', r'Мал'), ('Мф', r'Мф'), ('Мк', r'Мк'),
    ('Лк', r'Лк'), ('Ин', r'Ин'), ('Деян', r'Деян'), ('Рим', r'Рим'), ('Гал', r'Гал'),
    ('Еф', r'Еф'), ('Флп', r'Флп'), ('Кол', r'Кол'), ('Тит', r'Тит'), ('Флм', r'Флм'),
    ('Евр', r'Евр'), ('Иак', r'Иак'), ('Иуд', r'Иуд'), ('Откр', r'Откр'),
]
# longest-first so '1 Кор' wins over 'Кор' etc.
BOOK_PATTERNS.sort(key=lambda x: -len(x[1]))
ALT = '|'.join(f'(?P<b{i}>{p})' for i, (_, p) in enumerate(BOOK_PATTERNS))
CITE_RE = re.compile(rf'(?:{ALT})\.?\s?(?P<ch>\d{{1,3}})\s?:\s?(?P<v1>\d{{1,3}})(?:\s?[–—-]\s?(?P<v2>\d{{1,3}}))?', re.U)
def cited_name(m):
    for i, (name, _) in enumerate(BOOK_PATTERNS):
        if m.group(f'b{i}'):
            return name
    return None

def code_for(name):
    if not name: return None
    key = name.replace('\u00a0', ' ').strip().lower().rstrip('.')
    if key in alias2code: return alias2code[key]
    # fuzzy: registry alias is an extension of the cited abbreviation (Прит → Притч)
    best = None
    for k, v in alias2code.items():
        if k.startswith(key) or key.startswith(k):
            if best is None or len(k) < len(best[0]):
                best = (k, v)
    return best[1] if best else None

# ---------- source scanning ----------
def iter_sources():
    for base in ['src/content/articles', 'src/components', 'src/pages', 'src/layouts', 'nagornaya', 'baptisty-rossii', 'biografii', 'hard-texts', 'konfessii', 'karty', 'journal', 'articles']:
        b = os.path.join(ROOT, base)
        if not os.path.isdir(b): continue
        for dirpath, dirs, files in os.walk(b):
            dirs[:] = [d for d in dirs if d not in ('node_modules',)]
            for f in files:
                if f.endswith(('.mdx', '.astro', '.html', '.md')):
                    yield os.path.join(dirpath, f)

TAG_RE = re.compile(r'<[^>]+>')
FRONT_RE = re.compile(r'^---\n[\s\S]*?\n---\n?', re.M)
STYLE_RE = re.compile(r'<(script|style)\b[^>]*>[\s\S]*?</\1>', re.I)

QUOTE_RE = re.compile(r'«([^«»]{15,600})»')

results = []
seen = set()
for path in iter_sources():
    rel = os.path.relpath(path, ROOT)
    raw = open(path, encoding='utf-8', errors='replace').read()
    text = FRONT_RE.sub(' ', raw, count=1) if path.endswith(('.mdx', '.astro')) else raw
    text = STYLE_RE.sub(' ', text)
    # keep original line offsets roughly: strip tags to spaces
    flat = TAG_RE.sub(' ', text)
    flat = html.unescape(flat)
    for m in QUOTE_RE.finditer(flat):
        q = m.group(1)
        # skip UI/labels: no Cyrillic sentence or too short after norm
        nq = norm_text(q)
        if len(nq.split()) < 4:      # need >=4 words to be a plausible Scripture quote
            continue
        # context window for citations
        w0, w1 = max(0, m.start()-350), min(len(flat), m.end()+250)
        window = flat[w0:w1]
        cites = [(cited_name(cm), int(cm.group('ch')), int(cm.group('v1')), int(cm.group('v2') or cm.group('v1'))) for cm in CITE_RE.finditer(window)]
        # scripture-introduction signal in the 120 chars before the quote
        pre = flat[max(0, m.start()-120):m.start()]
        signal = bool(re.search(r'(сказано|пишет|гласит|Писани|цитиру|пророк|апостол|Псалм|ст\.\s|ст\.\s?\d)', pre, re.I))
        # candidate lookup
        hits = find_in_corpus(nq)
        key = (rel, nq[:80])
        if key in seen: continue
        seen.add(key)
        kassian_hit = None
        ell_hit = None
        if hits:
            # scripture text found
            ok_cite = False
            if cites:
                for (nm, ch, v1, v2) in cites:
                    code = code_for(nm) if nm else None
                    oc = id2osis.get(code) if code else None
                    for (hc, sc, sv, ec, ev) in hits:
                        if oc and hc == oc and sc == ch and not (ev < v1 or sv > v2):
                            ok_cite = True
            if cites and not ok_cite:
                status = 'FOUND-BUT-CITE-MISMATCH'
            elif cites:
                status = 'VERIFIED'
            else:
                status = 'VERIFIED-NO-CITE'
            results.append({'file': rel, 'quote': q, 'status': status, 'signal': signal,
                            'found_at': hits[:3], 'cites': cites[:4]})
        else:
            if cites or signal:
                # ellipsis fragment fallback
                ell_hit = find_ellipsis_fragments(q)
                if ell_hit:
                    results.append({'file': rel, 'quote': q, 'status': 'VERIFIED-ELLIPSIS', 'signal': signal,
                                    'found_at': [ell_hit], 'cites': cites[:4]})
                    continue
                # kassian fallback
                kh = find_in_corpus(nq, KASSIAN_INDEX)
                if kh:
                    results.append({'file': rel, 'quote': q, 'status': 'VERIFIED-KASSIAN', 'signal': signal,
                                    'found_at': kh[:3], 'cites': cites[:4]})
                    continue
                results.append({'file': rel, 'quote': q, 'status': 'NOT-IN-CORPUS-WITH-CITE' if cites else 'NOT-IN-CORPUS-SIGNAL',
                                'signal': signal, 'found_at': [], 'cites': cites[:4]})
            # else: ordinary prose quote, ignore

json.dump(results, open('/tmp/quote_audit_results.json', 'w'), ensure_ascii=False, indent=1)
vc = defaultdict(int)
for r in results: vc[r['status']] += 1
print(dict(vc))
print('total kept:', len(results))
