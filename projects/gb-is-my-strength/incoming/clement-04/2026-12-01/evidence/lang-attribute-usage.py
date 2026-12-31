#!/usr/bin/env python3
"""Какие значения `lang` уже приняты в проекте.

Нужен, чтобы совет по C4-08 не противоречил самому продукту: размечать надо тем же
значением, что и остальные 500 с лишним мест, иначе «исправление» вводит вторую
конвенцию вместо одной.

    python3 evidence/lang-attribute-usage.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import subprocess
import sys
from collections import Counter

HERE = pathlib.Path(__file__).resolve().parent
ATTR = re.compile(r'lang\s*=\s*["\']([A-Za-z-]+)["\']')


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта', file=sys.stderr)
        return 2
    out = subprocess.run(['git', '-C', str(root), 'ls-files', 'src'],
                         capture_output=True, text=True)
    if out.returncode:
        print(f'ОТКАЗ: не могу перечислить файлы: {out.stderr.strip()[:120]}', file=sys.stderr)
        return 2
    counts = Counter()
    per_ext = Counter()
    for rel in out.stdout.splitlines():
        if not rel.endswith(('.astro', '.mdx', '.ts', '.js')):
            continue
        text = (root / rel).read_text(encoding='utf-8', errors='replace')
        for m in ATTR.finditer(text):
            counts[m.group(1)] += 1
            per_ext[rel.rsplit('.', 1)[-1]] += 1
    greek = counts.get('el', 0) + counts.get('grc', 0)
    payload = {
        'product_main': commit,
        'method': 'поиск `lang="…"` по исходникам src (astro, mdx, ts, js)',
        'counts': dict(counts.most_common()),
        'per_extension': dict(per_ext.most_common()),
        'greek_convention': 'el' if counts.get('el', 0) >= counts.get('grc', 0) else 'grc',
        'grc_present': bool(counts.get('grc')),
        'consequence': 'разметка C4-08 должна идти значением, которое уже принято в проекте '
                       f'({greek} раз «el», {counts.get("grc", 0)} раз «grc»); иначе правка '
                       'вводит вторую конвенцию вместо одной',
    }
    (HERE / 'lang-attribute-usage.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"значения lang @ {commit}: {payload['counts']}")
    print(f"  греческий — {payload['greek_convention']} "
          f"(grc {'есть' if payload['grc_present'] else 'нет'})")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
