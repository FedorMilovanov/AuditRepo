#!/usr/bin/env python3
"""Read-only Product-root probe of six exact Body.astro related sections.

Compare literal card link/minutes with the readTime literal in the single
Body.astro imported by the target page. Emits TSV; reports differences rather
than treating them as a probe failure. Does not follow redirects, generate dist,
validate content accuracy or establish browser visibility/actual reading time.
"""
from pathlib import Path
import csv
import re
import sys

owners = (
    'src/components/article-pilots/novoe-serdce/NovoeSerdceBody.astro',
    'src/components/article-pilots/religioznoe/ReligioznoeBody.astro',
    'src/components/article-pilots/serdce-iskushenie/SerdceIskushenieBody.astro',
    'src/components/article-pilots/serdce-skorb/SerdceSkorbBody.astro',
    'src/components/article-pilots/starye-dorozhki/StaryeDorozhkiBody.astro',
    'src/components/article-pilots/tma-na-serdce/TmaNaSerdceBody.astro',
)
writer = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
writer.writerow(['owner', 'line', 'target_route', 'card_minutes', 'target_body', 'target_minutes', 'comparison'])
for name in owners:
    source = Path(name).read_text(encoding='utf-8')
    section = re.search(r'<section aria-label="Читайте также" class="related-articles">(.*?)</section>', source, re.S)
    if not section:
        raise SystemExit(f'related section not recognised: {name}')
    entries = re.findall(r'<li class="related-articles__item">.*?</li>', section.group(1), re.S)
    if not entries:
        raise SystemExit(f'no cards recognised: {name}')
    for entry in entries:
        slug = re.search(r'href="\.\./([a-z0-9-]+)/"', entry)
        minutes = re.search(r'Богословие\s*·\s*(\d+)\s*мин', entry)
        if not slug or not minutes:
            raise SystemExit(f'cannot read card: {name}')
        slug, minutes = slug.group(1), int(minutes.group(1))
        page = Path(f'src/pages/articles/{slug}/index.astro')
        page_source = page.read_text(encoding='utf-8')
        imported = re.findall(r"from ['\"]@/([^'\"]*Body\.astro)['\"]", page_source)
        if len(imported) != 1:
            raise SystemExit(f'expected one literal Body import: {page}; got {imported}')
        body = Path('src') / imported[0]
        body_source = body.read_text(encoding='utf-8')
        times = re.findall(r'data-pagefind-meta="readTime"\s+hidden>(\d+)</span>', body_source)
        if len(times) != 1:
            raise SystemExit(f'expected one literal readTime: {body}; got {times}')
        line = source[:section.start() + section.group(0).index(entry)].count('\n') + 1
        writer.writerow([name, line, f'/articles/{slug}/', minutes, body.as_posix(), int(times[0]), 'same' if minutes == int(times[0]) else 'DIFF'])
