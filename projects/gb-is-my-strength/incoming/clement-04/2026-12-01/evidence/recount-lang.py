#!/usr/bin/env python3
"""Recount the lang census at Product b3b054c3 (source, not DOM).

Rule used by the original census and reproduced here:
  run  = maximal sequence of Greek (U+0370-03FF, U+1F00-1FFF) or Hebrew (U+0590-05FF) letters
  tagged = the run sits inside an element carrying lang="..." (attribute found in the
           opening tag that most recently precedes the run and whose element is still open)
Output: per-file runs / tagged / untagged and the totals.
"""
import re, sys, glob, os

TAG = re.compile(r'<[^>]+>')
GREEK = re.compile(r'[\u0370-\u03FF\u1F00-\u1FFF]{2,}')
HEBREW = re.compile(r'[\u0590-\u05FF]{2,}')

def scan(text):
    runs = []
    for m in list(GREEK.finditer(text)) + list(HEBREW.finditer(text)):
        runs.append((m.start(), m.end()))
    runs.sort()
    tagged = untagged = 0
    for s, e in runs:
        before = text[:s]
        # nearest opening tag that is still open at this point
        open_tag = None
        depth = 0
        for t in TAG.finditer(before):
            frag = t.group(0)
            if frag.startswith('</'):
                depth = max(0, depth - 1)
                open_tag = None
            else:
                name = re.match(r'<\s*([A-Za-z0-9-]+)', frag)
                if name and name.group(1).lower() not in ('br','img','hr','meta','link','input','source','path','circle','rect','line','polygon','use'):
                    depth += 1
                    open_tag = frag
        if open_tag and re.search(r'lang\s*=\s*["\'][^"\']+["\']', open_tag):
            tagged += 1
        else:
            untagged += 1
    return len(runs), tagged, untagged

FILES = {
 '/articles/chto-bibliya-nazyvaet-serdcem/':'src/components/article-pilots/chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro',
 '/articles/dzhon-gill-chast-4-ekzeget/':'src/components/article-pilots/gill-part4/GillPart4ArticleBody.astro',
 '/articles/kak-menyaetsya-serdce/':'src/components/article-pilots/kak-menyaetsya/KakMenyaetsyaBody.astro',
 '/articles/sem-tipov-razlichenie-uchiteley/':'src/content/articles/sem-tipov-razlichenie-uchiteley.mdx',
 '/articles/serdce-i-telo/':'src/components/article-pilots/serdce-telo/SerdceTeloBody.astro',
 '/articles/skrytye-idoly-serdca/':'src/components/article-pilots/skrytye-idoly/SkrytyeIdolyBody.astro',
 '/articles/strah-bozhij-rabskij-ili-synovnij/':'src/components/article-pilots/strah-bozhij/StrahBozhijBody.astro',
 '/hard-texts/duhi-v-temnice-noi-kreshchenie-pobeda/':'src/content/articles/duhi-v-temnice-noi-kreshchenie-pobeda.mdx',
 '/nagornaya/chast-4/':'src/components/nagornaya/chast-4/NagornayaChast4MainShell.astro',
}
args = [a for a in sys.argv[1:] if not a.startswith('--')]
emit_json = '--json' in sys.argv
root = args[0] if args else '.'
rows = []
tot = tg = un = 0
for url, rel in FILES.items():
    p = os.path.join(root, rel)
    if not os.path.isfile(p):
        print('MISSING', rel); continue
    n, t, u = scan(open(p, encoding='utf-8').read())
    tot += n; tg += t; un += u
    rows.append({'route': url, 'file': rel, 'runs': n, 'tagged': t, 'untagged': u})
    if not emit_json:
        print(f'{url:58s} runs={n:4d} tagged={t:4d} untagged={u:4d}')
if emit_json:
    import json
    print(json.dumps({'anchor': None, 'method': 'runs of Greek (U+0370-03FF, U+1F00-1FFF) or Hebrew (U+0590-05FF) letters, '
                      'tagged = run sits inside an element carrying lang="…" as computed by this script',
                      'total_runs': tot, 'total_tagged': tg, 'total_untagged': un, 'routes': rows}, ensure_ascii=False, indent=2))
else:
    print(f'TOTAL runs={tot} tagged={tg} untagged={un}')
