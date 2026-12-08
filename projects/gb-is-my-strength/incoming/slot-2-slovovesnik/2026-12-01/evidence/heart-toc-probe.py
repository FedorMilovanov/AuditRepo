#!/usr/bin/env python3
"""Literal anchor cross-check of six selected heart articles; run at Product root.

The imported series config provides partToc to SeriesReaderChrome. Extracts
only named literal arrays and counts literal IDs in the associated Body source.
It does not execute Astro, inspect nested components, or test click behavior.
"""
from collections import Counter
from pathlib import Path
import csv
import re
import sys

config = Path('src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts').read_text(encoding='utf-8')
items = {
    'novoe': ('HARD_TEXTS_PART_TOC', 'src/components/article-pilots/novoe-serdce/NovoeSerdceBody.astro'),
    'religioznoe': ('HEART_SATELLITE_TOC', 'src/components/article-pilots/religioznoe/ReligioznoeBody.astro'),
    'iskushenie': ('HEART_SATELLITE_TOC', 'src/components/article-pilots/serdce-iskushenie/SerdceIskushenieBody.astro'),
    'skorb': ('HEART_SATELLITE_TOC', 'src/components/article-pilots/serdce-skorb/SerdceSkorbBody.astro'),
    'dorozhki': ('HEART_SATELLITE_TOC', 'src/components/article-pilots/starye-dorozhki/StaryeDorozhkiBody.astro'),
    'tma': ('HEART_SATELLITE_TOC', 'src/components/article-pilots/tma-na-serdce/TmaNaSerdceBody.astro'),
}
writer = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
writer.writerow(['pageId', 'target', 'body_source', 'literal_id_count'])
for name, (table, file) in items.items():
    start = config.index('const ' + table + ':')
    match = re.search(r'^  ' + re.escape(name) + r': \[\n(.*?)^  \],', config[start:], re.M | re.S)
    if not match: raise ValueError(f'No literal array for {name}')
    hrefs = re.findall(r"href: '#([^']+)'", match.group(1))
    ids = Counter(re.findall(r'\bid\s*=\s*["\']([^"\']+)["\']', Path(file).read_text(encoding='utf-8')))
    if not hrefs: raise ValueError(f'No literal href for {name}')
    for href in hrefs: writer.writerow([name, '#' + href, file, ids[href]])
