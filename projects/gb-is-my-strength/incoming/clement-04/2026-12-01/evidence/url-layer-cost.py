#!/usr/bin/env python3
"""Цена выравнивания нумерации Gill (C4-15): сколько мест знают перевёрнутый адрес.

C4-15 снят как известный legacy: `/articles/dzhon-gill-chast-4-ekzeget/` показывает
«Часть III», а `/articles/dzhon-gill-chast-3-nasledie/` — «Часть IV». Пока владелец не
решил про слой URL, полезно знать, во что обойдётся любой из вариантов.

Скрипт считает, в скольких файлах и сколько раз встречается каждый из двух адресов,
и есть ли в проекте механизм редиректов.

    python3 evidence/url-layer-cost.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
SLUGS = ['dzhon-gill-chast-3-nasledie', 'dzhon-gill-chast-4-ekzeget']
SCAN_DIRS = ['src', 'data', 'public', 'scripts', 'articles']
REDIRECT_FILES = ['public/_redirects', '_redirects', 'netlify.toml', 'vercel.json',
                  'static/_redirects', 'public/netlify.toml']


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта', file=sys.stderr)
        return 2
    out = subprocess.run(['git', '-C', str(root), 'ls-files'], capture_output=True, text=True)
    if out.returncode:
        print(f'ОТКАЗ: не могу перечислить файлы: {out.stderr.strip()[:120]}', file=sys.stderr)
        return 2
    files = [f for f in out.stdout.splitlines()
             if f.split('/')[0] in SCAN_DIRS and f.endswith(
                 ('.astro', '.mdx', '.ts', '.js', '.mjs', '.json', '.html'))]

    per_slug = {}
    for slug in SLUGS:
        hits, by_dir = [], {}
        for rel in files:
            text = (root / rel).read_text(encoding='utf-8', errors='replace')
            n = text.count(slug)
            if n:
                hits.append({'file': rel, 'times': n})
                top = rel.split('/')[0]
                by_dir[top] = by_dir.get(top, 0) + n
        per_slug[slug] = {
            'files': len(hits),
            'occurrences': sum(h['times'] for h in hits),
            'by_dir': by_dir,
            'heaviest': sorted(hits, key=lambda h: -h['times'])[:5],
        }

    redirects = {f: (root / f).is_file() for f in REDIRECT_FILES}
    astro_config = root / 'astro.config.mjs'
    redirects_in_config = False
    if astro_config.is_file():
        text = astro_config.read_text(encoding='utf-8', errors='replace')
        redirects_in_config = 'redirects' in text

    total_files = sum(v['files'] for v in per_slug.values())
    total_occ = sum(v['occurrences'] for v in per_slug.values())
    payload = {
        'product_main': commit,
        'finding': 'C4-15: адрес `chast-4-ekzeget` показывает «Часть III», адрес '
                   '`chast-3-nasledie` показывает «Часть IV»',
        'per_slug': per_slug,
        'totals': {'files': total_files, 'occurrences': total_occ},
        'redirect_mechanism': {'files': redirects, 'astro_config_has_redirects': redirects_in_config},
        'scanned_dirs': SCAN_DIRS,
        'options': {
            'fix_labels_only': 'если поменять только подписи частей — адреса остаются, '
                               'внешние ссылки не рвутся, но адрес и заголовок расходятся дальше',
            'fix_slugs': f'если переименовать адреса — {total_occ} вхождений в {total_files} файлах '
                         'плюс редиректы; внешние ссылки без редиректа отдают 404',
            'leave_parked': 'если оставить как есть — это то, что уже записано в WORK_QUEUE:153',
        },
        'note': 'внешние ссылки (поиск, закладки, чужие сайты) этим скриптом не измеряются — '
                'их число знает только владелец',
    }
    (HERE / 'url-layer-cost.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"цена слоя URL @ {commit}: {total_occ} вхождений в {total_files} файлах")
    for slug, v in per_slug.items():
        print(f"  {slug:28} файлов {v['files']:3} вхождений {v['occurrences']:3} "
              f"по каталогам {v['by_dir']}")
    print(f"  редиректы: файлы {redirects}, в astro.config: {redirects_in_config}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
