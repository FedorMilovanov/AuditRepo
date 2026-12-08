#!/usr/bin/env python3
"""Product-root, read-only literal part-3 TOC to MDX id probe; emits TSV.

No MDX compilation, DOM, anchor uniqueness outside this file, click or semantic
verification. Exits nonzero on an unrecognised/empty source block or mismatch.
"""
from pathlib import Path
import csv
import re
import sys

config = Path('src/components/article-pilots/_shared/series/apostasySeriesConfig.ts')
body = Path('src/content/articles/petr-i-iuda-padenie-ili-otstuplenie.mdx')
source = config.read_text(encoding='utf-8')
match = re.search(r'const part3Toc = toc\((.*?)\n\);', source, re.S)
if not match:
    raise SystemExit('part3Toc not found')
rows = re.findall(r"href:\s*'(#[-a-z0-9]+)'[^\n]*?label:\s*'([^']*)'", match.group(1))
if not rows:
    raise SystemExit('No literal TOC entries found')
content = body.read_text(encoding='utf-8')
writer = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
writer.writerow(['href', 'toc_label', 'literal_id_count', 'mdx_heading'])
failed = False
for href, label in rows:
    anchor = href[1:]
    found = re.findall(r'\bid=["\']' + re.escape(anchor) + r'["\']', content)
    heading = re.search(r'<h[1-6]\s+id=["\']' + re.escape(anchor) + r'["\'][^>]*>(.*?)</h[1-6]>', content)
    if len(found) != 1 or heading is None:
        failed = True
    writer.writerow([href, label, len(found), re.sub(r'<[^>]*>', '', heading.group(1)) if heading else '(not a literal heading)'])
if failed:
    raise SystemExit(1)
