#!/usr/bin/env python3
"""Wave 65 — does a heading's numeric promise match what is rendered under it?

For every <h2>/<h3> that opens with a Russian numeral and names an enumerable
(пункт, шаг, признак, ситуац...), take the FULL section (until the next heading
of the same level — no character cap, which is what made my first pass report a
false mismatch on the Lawson section) and count the units four ways:

  ol/ul <li>   — list semantics
  <h3>N.       — numbered subheads
  <table> rows — table body rows
  <p> blocks   — plain prose paragraphs

A heading verifies if the claim equals any structural count. It is recorded as
`prose` when only the <p> count matches, which is the finding: the count is
right but nothing in the markup says "this is an enumeration".

Run from /home/user/product.  Output: count_assertions.json
"""
import re, glob, os, json

NUM = {'два':2,'две':2,'три':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,
       'девять':9,'десять':10,'одиннадцать':11,'двенадцать':12,'семнадцать':17}
NOM = ('пункт','причин','признак','принцип','шаг','уровн','урок','тезис','правил','способ',
       'аргумент','стади','этап','критери','примет','отличи','вопрос','ошибк','миф',
       'ситуац','сфер','осей','ось')

def section(s, end):
    nxt = re.search(r'<h%d\b' % lvl, s[end:])
    return s[end:end+nxt.start()] if nxt else s[end:]

rows = []
for f in sorted(glob.glob('dist/**/index.html', recursive=True)):
    route = '/' + os.path.relpath(f, 'dist').replace('index.html', '')
    s = open(f, encoding='utf-8').read()
    for m in re.finditer(r'<h([23])\b[^>]*>([\s\S]{0,200}?)</h\1>', s):
        lvl = int(m.group(1))
        head = re.sub(r'\s+', ' ', re.sub('<[^>]+>', '', m.group(2))).strip()
        w = re.match(r'^(\w+)', head)
        if not w or w.group(1).lower() not in NUM:
            continue
        if not any(n in head.lower()[len(w.group(1)):] for n in NOM):
            continue
        claim = NUM[w.group(1).lower()]
        seg = section(s, m.end())
        ol = re.search(r'<ol\b[^>]*>([\s\S]*?)</ol>', seg)
        counts = {
            'li':      len(re.findall(r'<li\b', ol.group(1))) if ol else None,
            'h3num':   len([x for x in re.findall(r'<h3\b[^>]*>\s*(\d+)\.', seg)]) or None,
            'tablerow': None,
            'p':       len(re.findall(r'<p\b', seg)) or None,
            'ordinal': len(set(re.findall(
                r'(?:Ось|Шаг|Ситуация|Пункт|Признак|Уровень|Стадия|Причина)\s*([1-9])\b', seg))) or None,
        }
        tb = re.search(r'<table\b[\s\S]*?</table>', seg)
        if tb:
            n = len(re.findall(r'<tr\b', tb.group(0)))
            counts['tablerow'] = n - (1 if re.search(r'<th\b', tb.group(0)) else 0)
        structured = [counts[k] for k in ('li', 'h3num', 'tablerow', 'ordinal') if counts[k]]
        if claim in structured:
            verdict = 'ok-structured'
        elif counts['p'] == claim:
            verdict = 'ok-prose-only'
        elif structured or counts['p']:
            verdict = 'mismatch'
        else:
            verdict = 'unverifiable'
        rows.append({'route': route, 'heading': head, 'claim': claim,
                     'counts': counts, 'verdict': verdict})

from collections import Counter
c = Counter(r['verdict'] for r in rows)
json.dump({'rows': rows, 'verdicts': dict(c)}, open('count_assertions.json','w'),
          ensure_ascii=False, indent=1)
print(dict(c))
for r in rows:
    if r['verdict'] != 'ok-structured':
        print(' ', r['verdict'], '| claims', r['claim'], '|', r['counts'], '|', r['route'])
        print('      ', r['heading'][:88])
