#!/usr/bin/env python3
"""Find bold paragraphs that start with a LOWERCASE letter.

A bold lead-in that opens with a lowercase Cyrillic letter is the signature of a
sentence that was cut in two: the orphaned conjunction paragraph ("И:", "Но:",
"А:") consumed the colon that used to introduce the second half of the antithesis.

Run from the Product repo root:  python3 lowercase-bold-paragraphs.py
"""
import glob, re, sys

PAT = re.compile(r'^\*\*([а-яё])')
files = sorted(glob.glob('src/content/articles/*.mdx'))
hits = []
for path in files:
    for i, line in enumerate(open(path, encoding='utf-8').read().split('\n'), 1):
        if PAT.match(line.strip()):
            hits.append((path, i, line.strip()))

print(f'scanned {len(files)} MDX files')
print(f'bold paragraphs opening with a lowercase letter: {len(hits)}\n')
by_file = {}
for path, line, text in hits:
    by_file.setdefault(path, []).append((line, text))
for path, rows in by_file.items():
    print(f'{path}  ({len(rows)})')
    for line, text in rows:
        print(f'  line {line}: {text[:110]}')
print('\nNote: each of these is an antithesis whose second half lost its capitalisation,')
print('because the "И:"/"Но:"/"А:" paragraph that used to introduce it took the sentence boundary.')
