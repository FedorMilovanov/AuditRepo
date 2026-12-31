#!/usr/bin/env python3
"""Сводка покрытия: чем именно проверен каждый из 16 маршрутов группы 4.

Источники — только артефакты пакета и дерево продукта; ничего не пересчитывается
заново, кроме поиска файлов маршрута и подсчёта маркеров.

    python3 evidence/route-coverage.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

IMPORT = re.compile(r'''from\s+['"](@/[^'"]+|\.[^'"]+\.astro)['"]''')

HERE = pathlib.Path(__file__).resolve().parent
MARKERS = re.compile(r'для карты|ARENA AUDIT-2|далее следует проверить|держать на карте')
KINDS = ('locator', 'язык частей', 'время чтения', 'маркеры редакции', 'цитаты Писания')


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    pilots = root / 'src' / 'components' / 'article-pilots'
    if not pilots.is_dir():
        print(f'ОТКАЗ: в {root} нет src/components/article-pilots — это не дерево продукта. '
              'Покрытие не пишется: нули здесь означали бы «маршруты не проверены», '
              'а означают лишь «клон не на месте»', file=sys.stderr)
        return 2

    al = json.loads((HERE / 'article-like-census-and-groups.json').read_text(encoding='utf-8'))
    g4 = [r for r in al['routes'] if r.get('group') == 4]
    lang = {r['route']: r for r in
            json.loads((HERE / 'lang-of-parts-census-16.json').read_text(encoding='utf-8'))['routes']}
    rt = {r['url']: r for r in
          json.loads((HERE / 'reading-time-census.json').read_text(encoding='utf-8'))['rows']}
    rows = json.loads((HERE / 'admission-table.json').read_text(encoding='utf-8'))['rows']
    findings = [json.loads(ln) for ln in
                (HERE / 'scripture-and-copy-findings.jsonl').read_text(encoding='utf-8').splitlines()
                if ln.strip()]

    out = []
    for r in sorted(g4, key=lambda x: x['url']):
        url = r['url']
        page = root / 'src' / 'pages' / url.strip('/') / 'index.astro'
        files = []
        dirs = []
        if page.is_file():
            files.append(page)
            for spec in IMPORT.findall(page.read_text(encoding='utf-8', errors='replace')):
                if spec.startswith('@/'):
                    target = root / 'src' / spec[2:]
                else:
                    target = (page.parent / spec).resolve()
                if target.is_file():
                    files.append(target)
            for f in list(files):
                if f.parent.name not in dirs and f.parent != page.parent:
                    dirs.append(f.parent)
        markers = 0
        for f in files:
            if f.suffix in {'.astro', '.mdx', '.ts'}:
                markers += len(MARKERS.findall(f.read_text(encoding='utf-8', errors='replace')))
        names = {f.name for f in files}
        row_ids = []
        for row in rows:
            loc = row.get('locator', '')
            hit = [n for n in names if n in loc]
            if hit:
                row_ids.append(row['id'])
        lr = lang.get(url)
        has_parts = any('partToc' in f.read_text(encoding='utf-8', errors='replace')
                        for f in files if f.suffix in {'.astro', '.ts', '.mdx'})
        checks = {
            'файлы маршрута': bool(files),
            'locator': bool(row_ids),
            'язык частей': bool(lr) or not has_parts,
            'время чтения': url in rt,
        }
        findings_for_route = any(f.get('route') == url for f in findings)
        out.append({
            'route': url,
            'content_kind': r.get('contentKind'),
            'component_dirs': [str(d.relative_to(root)) for d in dirs],
            'files': len(files),
            'markers': markers,
            'lang': ({'runs': lr['runs'], 'untagged': lr['untagged']} if lr else None),
            'has_parts': has_parts,
            'claimed_minutes': (rt.get(url) or {}).get('claimed_minutes'),
            'finding_ids': row_ids,
            'scripture_records': sum(1 for f in findings if f.get('route') == url),
            'checks': checks,
            'scripture_findings': findings_for_route,
            'blind': [k for k, v in checks.items() if not v],
        })
    blind = {o['route']: o['blind'] for o in out if o['blind']}
    payload = {
        'product_main': commit,
        'routes_group4': len(g4),
        'kinds': ['файлы маршрута', 'locator', 'язык частей', 'время чтения'],
        'rows': out,
        'blind_spots': blind,
    }
    (HERE / 'route-coverage.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'покрытие @ {commit}: {len(out)} маршрутов группы 4')
    for o in out:
        print(f"  {o['route']:52} файлов {o['files']:2}  маркеров {o['markers']:2}  "
              f"слепых зон {len(o['blind'])}")
    if blind:
        print('СЛЕПЫЕ ЗОНЫ:', json.dumps(blind, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
