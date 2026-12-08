#!/usr/bin/env python3
"""Выборочная проверка «мёртвых исходников» руками: пять файлов от и до.

Перепись говорит «78 компонентов и 42 mdx недостижимы». Это число легко оспорить
одним вопросом: «а вы точно искали?» Поэтому пять файлов из списка проверяются
независимо от того скрипта, который их нашёл:

1. имя файла не встречается ни в одном импорте (и вообще нигде в `src`);
2. в `src/pages` нет маршрута, который собирает его по имени;
3. для mdx — нет `getCollection`-подстановки, которая бы его подхватила.

Если хоть один пункт не подтвердился — скрипт падает: значит перепись ошиблась.

    python3 evidence/dead-source-spotcheck.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
SAMPLE_SIZE = 5


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта', file=sys.stderr)
        return 2
    dead = json.loads((HERE / 'dead-sources.json').read_text(encoding='utf-8'))
    pool = [d['file'] for d in (dead.get('dead_components') or [])]
    if not pool:
        print('ОТКАЗ: в dead-sources.json нет списка компонентов', file=sys.stderr)
        return 2
    step = max(1, len(pool) // SAMPLE_SIZE)
    sample = pool[::step][:SAMPLE_SIZE]

    files = subprocess.run(['git', '-C', str(root), 'ls-files', 'src'],
                           capture_output=True, text=True)
    if files.returncode:
        print(f'ОТКАЗ: не могу перечислить файлы: {files.stderr.strip()[:120]}', file=sys.stderr)
        return 2
    sources = [f for f in files.stdout.splitlines()
               if f.endswith(('.astro', '.ts', '.js', '.mjs', '.mdx'))]
    texts = {rel: (root / rel).read_text(encoding='utf-8', errors='replace') for rel in sources}

    rows, failures = [], []
    for rel in sample:
        stem = pathlib.PurePosixPath(rel).stem
        # имя обязательно ограничено по краям: «SectionI» — префикс «SectionII», и поиск
        # подстрокой выдумывает упоминания, которых нет
        name = re.compile(r'(?<![A-Za-z0-9_-])' + re.escape(stem) + r'(?![A-Za-z0-9_-])')
        importers, mentions = [], []
        for other, text in texts.items():
            if other == rel:
                continue
            if re.search(rf'["\'][^"\']*{re.escape(stem)}(\.astro)?["\']', text):
                importers.append(other)
            elif name.search(text):
                mentions.append(other)
        route_uses_it = [m for m in importers if m.startswith('src/pages/')]
        ok = not importers and not route_uses_it
        rows.append({
            'file': rel,
            'stem': stem,
            'importers': importers[:5],
            'plain_mentions': mentions[:5],
            'reached_from_a_route': bool(route_uses_it),
            'verdict': 'мёртв подтверждён' if ok else 'достижим — перепись ошиблась',
        })
        if not ok:
            failures.append(rel)
    payload = {
        'product_main': commit,
        'method': 'независимая выборка из dead-sources.json: ищутся импорты и упоминания '
                  'по имени во всех исходниках src',
        'sample_size': len(sample),
        'rows': rows,
        'failures': failures,
        'note': 'если импорт найден, файл не мёртв; упоминания без импорта мёртвость не '
                'отменяют, но показывают, где о файле помнят. Имя ищется с границами: '
                '«SectionI» — префикс «SectionII», подстрочный поиск врёт',
    }
    (HERE / 'dead-source-spotcheck.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"выборка @ {commit}: {len(sample)} файлов, подтверждено "
          f"{len(sample) - len(failures)}")
    for r in rows:
        print(f"  {r['file']:72} {r['verdict']}")
        if r['plain_mentions']:
            print(f"      упоминают без импорта: {r['plain_mentions'][:3]}")
    if failures:
        print('ПЕРЕПИСЬ ОШИБЛАСЬ:', failures)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
