#!/usr/bin/env python3
"""Ценз роли автора в поисковой карточке (`data-pagefind-meta="author"`).

Ошибка, ради которой этот скрипт написан: первый ценз (ревизия 44) искал литерал
«Фёдор Милованов» и поэтому не видел два шаблона, которые печатают имя переменной
(`{articleAuthorName}`, `{SITE.authorName}`), и страницу «об авторе». Находка была
занижена: 8 файлов вместо 12.

Правило: файл попадает в ценз, если содержит `data-pagefind-meta="author"`;
«с ролью» он считается, если в том же теге есть префикс «Автор-редактор:» или
«Редактор:». Всё остальное — без роли.

    python3 evidence/recount-author-meta.py <клон-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
META = re.compile(r'data-pagefind-meta="author"[^>]*>([^<]*)<')
ROLE = re.compile(r'(Автор-редактор:|Редактор:)')


def scan(root):
    rows = []
    for p in sorted((root / 'src').rglob('*')):
        if p.suffix not in {'.astro', '.mdx', '.ts', '.tsx'} or not p.is_file():
            continue
        text = p.read_text(encoding='utf-8', errors='replace')
        hits = META.findall(text)
        if not hits:
            continue
        rel = str(p.relative_to(root))
        stem = p.stem
        importers = 0
        if kind := ('layout' if '/layouts/' in rel else None):
            for q in (root / 'src').rglob('*.astro'):
                if q != p and f'{stem}' in q.read_text(encoding='utf-8', errors='replace') \
                        and f'layouts/{stem}' in q.read_text(encoding='utf-8', errors='replace'):
                    importers += 1
        kind = ('layout' if '/layouts/' in rel else
                'page' if '/pages/' in rel else 'component')
        rows.append({
            'file': rel,
            'kind': kind,
            'imported_by': importers if kind == 'layout' else None,
            'occurrences': len(hits),
            'has_role': all(ROLE.search(h) for h in hits),
            'values': [h.strip()[:60] for h in hits],
        })
    return rows


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    ref = sys.argv[2]
    if not (root / 'src').is_dir():
        print(f'ОТКАЗ: в {root} нет src; ценз не пишется', file=sys.stderr)
        return 2
    rows = scan(root)
    without = [r for r in rows if not r['has_role']]
    dead_layouts = sorted(r['file'] for r in rows
                          if r['kind'] == 'layout' and not r.get('imported_by'))
    payload = {
        'product_ref': ref,
        'dead_layouts': dead_layouts,
        'files_with_author_meta': len(rows),
        'occurrences': sum(r['occurrences'] for r in rows),
        'files_without_role': len(without),
        'without_role_by_kind': {
            k: sorted(r['file'] for r in without if r['kind'] == k)
            for k in ('layout', 'page', 'component')
        },
        'rows': rows,
        'method': 'атрибут, а не литерал имени: шаблоны с переменной тоже считаются',
    }
    (HERE / 'author-meta-census.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"ценз роли автора @ {ref}: файлов {payload['files_with_author_meta']}, "
          f"вхождений {payload['occurrences']}, без роли {payload['files_without_role']}")
    for k, files in payload['without_role_by_kind'].items():
        if files:
            print(f"  {k}: {len(files)}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
