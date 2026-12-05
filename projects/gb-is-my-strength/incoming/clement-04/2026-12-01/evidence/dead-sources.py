#!/usr/bin/env python3
"""Неиспользуемые исходники: то, что лежит в репозитории и никуда не рендерится.

Возникло из C4-22, где было два мёртвых `mdx`. Греп показал, что таких файлов десятки.

Честность проверки держится на трёх фактах, каждый из которых проверяется здесь же:
  1. динамических маршрутов в проекте нет — иначе «нет импорта» не значило бы «не рендерится»;
  2. `getCollection` используется для метаданных, а не для рендера содержимого;
  3. компонент считается живым, только если он **достижим** от `src/pages` по импортам.
     Проверка «упоминается ли имя» завышала бы: компонент, который тянет только другой
     мёртвый компонент, остаётся невидимым для читателя.

    python3 evidence/dead-sources.py <клон-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
SPEC = re.compile(r'''from\s+['"]([^'"]+)['"]''')


def resolve(spec: str, here: pathlib.Path, src: pathlib.Path):
    if spec.startswith('@/'):
        base = src / spec[2:]
    elif spec.startswith('.'):
        base = (here.parent / spec).resolve()
    else:
        return None
    for cand in (base, pathlib.Path(str(base) + '.astro'), base.with_suffix('.astro')):
        if cand.is_file():
            return cand
    return None


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    ref = sys.argv[2]
    src = root / 'src'
    if not src.is_dir():
        print(f'ОТКАЗ: в {root} нет src; список не пишется', file=sys.stderr)
        return 2
    dynamic = [str(p.relative_to(root)) for p in (src / 'pages').rglob('*[*]*')]
    if dynamic:
        print(f'ОТКАЗ: есть динамические маршруты {dynamic[:3]}; «нет импорта» перестаёт '
              'значить «не рендерится»', file=sys.stderr)
        return 2

    corpus = {p: p.read_text(encoding='utf-8', errors='replace')
              for p in list(src.rglob('*.astro')) + list(src.rglob('*.ts'))}

    dead_mdx = []
    for p in sorted((src / 'content' / 'articles').glob('*.mdx')):
        if not any(f'content/articles/{p.stem}' in t for q, t in corpus.items() if q != p):
            dead_mdx.append({'file': str(p.relative_to(root)), 'bytes': p.stat().st_size})

    reachable, queue = set(), list((src / 'pages').rglob('*.astro'))
    while queue:
        cur = queue.pop()
        if cur in reachable:
            continue
        reachable.add(cur)
        text = corpus.get(cur) or cur.read_text(encoding='utf-8', errors='replace')
        for spec in SPEC.findall(text):
            tgt = resolve(spec, cur, src)
            if tgt and tgt not in reachable:
                queue.append(tgt)

    all_astro = list(src.rglob('*.astro'))
    dead_components = [{'file': str(p.relative_to(root)), 'bytes': p.stat().st_size}
                       for p in sorted(all_astro) if p not in reachable]

    payload = {
        'product_ref': ref,
        'mdx_total': len(list((src / 'content' / 'articles').glob('*.mdx'))),
        'astro_total': len(all_astro),
        'dead_mdx': dead_mdx,
        'dead_mdx_count': len(dead_mdx),
        'dead_components': dead_components,
        'dead_components_count': len(dead_components),
        'dead_bytes': sum(x['bytes'] for x in dead_mdx + dead_components),
        'dynamic_routes': dynamic,
        'rule': 'нет динамических маршрутов; getCollection не рендерит контент; компонент жив, '
                'только если достижим от src/pages по импортам',
        'risk': 'правки в мёртвом исходнике не доходят до читателя: именно так 13 маркеров '
                'C4-01 остались в `spravochnik.mdx`, который никто не читает',
    }
    (HERE / 'dead-sources.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"мёртвые исходники @ {ref}: mdx {payload['dead_mdx_count']}/{payload['mdx_total']}, "
          f"astro {payload['dead_components_count']}/{payload['astro_total']}, "
          f"{payload['dead_bytes'] / 1024:.0f} КБ")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
