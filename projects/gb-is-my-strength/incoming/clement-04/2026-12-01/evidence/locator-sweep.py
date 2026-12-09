#!/usr/bin/env python3
"""Прогоняет locator всех 24 строк приёмки по дереву продукта на заданном коммите.

Каждая строка в `admission-table.json` ссылается на файлы по имени (иногда с номерами
строк). Скрипт находит файл в `src`, проверяет, что он существует, и что самый большой
упомянутый номер строки не выходит за длину файла. Выход — `product-locator-sweep.json`.

    python3 evidence/locator-sweep.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
INTAKE = HERE.parent
NAME = re.compile(r'([A-Za-z0-9_\-.]+\.(?:astro|mdx|ts|tsx|json|css|mjs))(?::([\d,]+))?')
WILDCARD = re.compile(r'([A-Za-z0-9_\-]+)\*')


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    src = root
    index = {}
    for p in src.rglob('*'):
        if p.is_file():
            index.setdefault(p.name, []).append(p)

    rows = json.loads((HERE / 'admission-table.json').read_text(encoding='utf-8'))['rows']
    out = []
    missing = []
    for row in rows:
        loc = row.get('locator', '')
        checks = []
        for name, nums in NAME.findall(loc):
            hits = index.get(name, [])
            if not hits and (HERE / name).is_file():
                checks.append({'file': name, 'ok': True, 'kind': 'evidence',
                               'path': f'evidence/{name}'})
                continue
            if not hits:
                checks.append({'file': name, 'ok': False, 'why': 'файл не найден в src'})
                missing.append((row['id'], name))
                continue
            path = hits[0]
            lines = path.read_text(encoding='utf-8', errors='replace').count('\n') + 1
            want = [int(n) for n in nums.split(',') if n]
            if want and max(want) > lines:
                checks.append({'file': name, 'ok': False,
                               'why': f'строка {max(want)} за пределами файла ({lines})'})
                missing.append((row['id'], name))
            else:
                checks.append({'file': name, 'ok': True,
                               'path': str(path.relative_to(root)),
                               'lines': lines,
                               'cited': want or None})
        for stem in WILDCARD.findall(loc):
            hits = [p for p in src.rglob(stem + '*') if p.is_file()]
            checks.append({'file': stem + '*', 'ok': bool(hits),
                           'matches': [str(p.relative_to(root)) for p in hits][:6]})
            if not hits:
                missing.append((row['id'], stem + '*'))
        out.append({'id': row['id'], 'locator': loc, 'checks': checks,
                    'ok': all(c['ok'] for c in checks)})

    payload = {
        'product_main': commit,
        'rows': len(out),
        'rows_ok': sum(1 for r in out if r['ok']),
        'files_checked': sum(len(r['checks']) for r in out),
        'missing': [{'row': i, 'file': f} for i, f in missing],
        'detail': out,
    }
    (HERE / 'product-locator-sweep.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'locator sweep @ {commit}: {payload["rows_ok"]}/{payload["rows"]} строк, '
          f'{payload["files_checked"]} ссылок, отсутствует {len(missing)}')
    for i, f in missing:
        print(f'  MISSING {i}: {f}')
    return 0 if not missing else 1


if __name__ == '__main__':
    raise SystemExit(main())
