#!/usr/bin/env python3
"""Read-only literal source probe; run from Product root with Python 3.

Reads the adjacent route-census.tsv. Scans only MDX and Body/Head/MainShell
files directly imported by a group-2 page; it does not follow nested imports,
evaluate Astro, parse CSS, or prove generated assets/rendering. Output TSVs
are written in the current directory when explicitly redirected by the caller.
"""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import csv
import re
import sys

CENSUS = Path(__file__).with_name('route-census.tsv')
rows = [r for r in csv.DictReader(CENSUS.open(encoding='utf-8'), delimiter='\t') if r['group_1_to_5'] == '2']
imports = re.compile(r"from ['\"]@/([^'\"]+)")
images = re.compile(r'(?:https://gospod-bog\.ru)?(?:/|\.\./)+images/[A-Za-z0-9_./%-]+\.(?:webp|jpe?g|png|svg|gif)', re.I)

class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonicals = []
        self.descriptions = []
        self.in_title = False
        self.titles = []
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == 'link' and d.get('rel') == 'canonical': self.canonicals.append(d.get('href'))
        if tag == 'meta' and d.get('name') == 'description': self.descriptions.append(d.get('content'))
        if tag == 'title': self.in_title = True
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
    def handle_data(self, data):
        if self.in_title: self.titles.append(data)

def direct_files(row):
    text = Path(row['source']).read_text(encoding='utf-8')
    for alias in imports.findall(text):
        p = Path('src') / alias
        if p.suffix in ('.astro', '.mdx') and (p.suffix == '.mdx' or any(name in p.name for name in ('Body.', 'Head.', 'MainShell.'))):
            if not p.is_file(): raise FileNotFoundError(p)
            yield p

writer = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
if sys.argv[1] == 'images':
    writer.writerow(['route', 'source', 'line', 'literal_url', 'source_files_found'])
    for row in rows:
        for p in direct_files(row):
            for line, text in enumerate(p.read_text(encoding='utf-8').splitlines(), 1):
                for match in images.finditer(text):
                    suffix = match.group().split('/images/', 1)[-1]
                    found = [str(candidate) for candidate in (Path('public/images') / suffix, Path('images') / suffix) if candidate.is_file()]
                    writer.writerow([row['route'], p, line, match.group(), ','.join(found) if found else 'MISSING'])
elif sys.argv[1] == 'heads':
    writer.writerow(['route', 'head_source', 'title_count', 'description_count', 'canonical_count', 'canonical_matches_route', 'canonical'])
    for row in rows:
        for p in direct_files(row):
            if not p.name.endswith('PageHead.astro'): continue
            parser = Head(); parser.feed(p.read_text(encoding='utf-8'))
            canonical = parser.canonicals[0] if len(parser.canonicals) == 1 else ''
            writer.writerow([row['route'], p, len(parser.titles), len(parser.descriptions), len(parser.canonicals), canonical == 'https://gospod-bog.ru' + row['route'], canonical or '(unset)'])
else:
    raise SystemExit('Usage: source-surfaces-probe.py images|heads')
