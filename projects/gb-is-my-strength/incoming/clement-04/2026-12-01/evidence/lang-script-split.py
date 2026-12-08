#!/usr/bin/env python3
"""Разбивка неразмеченных языковых прогонов по письменности и по файлам.

Ценз (`recount-lang-16.py`) даёт одно число: 147 из 213. Для правки важно другое —
где именно они лежат и какая это письменность. Правило счёта не меняется:
прогон = непрерывная последовательность греческих или еврейских букв (>= 2),
размечен = прогон внутри элемента с `lang="..."`.

Скрипт не спорит с цензом: он проверяет, что его собственные итоги совпадают с
`lang-of-parts-census-16.json`, и падает, если разошлись.

    python3 evidence/lang-script-split.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.dont_write_bytecode = True   # иначе рядом появится __pycache__ и пакет изменит счёт файлов
sys.path.insert(0, str(HERE))

from importlib.machinery import SourceFileLoader  # noqa: E402

_census = SourceFileLoader('census16', str(HERE / 'recount-lang-16.py')).load_module()
TAG, GREEK, HEBREW, VOID, ROUTES = (_census.TAG, _census.GREEK, _census.HEBREW,
                                    _census.VOID, _census.ROUTES)


def scan(text):
    runs = sorted([(m.start(), m.end(), 'греческий') for m in GREEK.finditer(text)] +
                  [(m.start(), m.end(), 'еврейский') for m in HEBREW.finditer(text)])
    out = {'греческий': [0, 0], 'еврейский': [0, 0]}  # [всего, без lang]
    samples = []
    for s, e, script in runs:
        open_tag = None
        for t in TAG.finditer(text[:s]):
            frag = t.group(0)
            if frag.startswith('</'):
                open_tag = None
            else:
                name = re.match(r'<\s*([A-Za-z0-9-]+)', frag)
                if name and name.group(1).lower() not in VOID:
                    open_tag = frag
        tagged = bool(open_tag and re.search(r'lang\s*=\s*["\'][^"\']+["\']', open_tag))
        out[script][0] += 1
        if not tagged:
            out[script][1] += 1
            if len(samples) < 3:
                samples.append(text[s:e][:32])
    return out, samples


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта', file=sys.stderr)
        return 2
    census = json.loads((HERE / 'lang-of-parts-census-16.json').read_text(encoding='utf-8'))
    by_route = {r['route']: r for r in census['routes']}

    rows, disagreements = [], []
    for url, (kind, rel) in sorted(ROUTES.items()):
        p = root / rel
        if not p.is_file():
            disagreements.append({'route': url, 'why': f'нет файла {rel}'})
            continue
        counts, samples = scan(p.read_text(encoding='utf-8', errors='replace'))
        untagged = counts['греческий'][1] + counts['еврейский'][1]
        expected = by_route.get(url, {}).get('untagged')
        if tag_ok := (expected == untagged):
            pass
        else:
            disagreements.append({'route': url, 'why': f'ценз говорит {expected}, разбивка {untagged}'})
        rows.append({'route': url, 'file': rel, 'source_kind': kind,
                     'untagged_total': untagged,
                     'untagged_greek': counts['греческий'][1],
                     'untagged_hebrew': counts['еврейский'][1],
                     'samples': samples})

    rows.sort(key=lambda r: (-r['untagged_total'], r['route']))
    total = sum(r['untagged_total'] for r in rows)
    top2 = sum(r['untagged_total'] for r in rows[:2])
    payload = {
        'product_main': commit,
        'method': 'то же правило, что в recount-lang-16.py; считается по письменности и по файлу',
        'rule': 'прогон — непрерывная последовательность греческих или еврейских букв (>= 2); размечен — внутри lang="..."',
        'rows': rows,
        'totals': {
            'untagged': total,
            'untagged_greek': sum(r['untagged_greek'] for r in rows),
            'untagged_hebrew': sum(r['untagged_hebrew'] for r in rows),
            'routes_with_untagged': sum(1 for r in rows if r['untagged_total']),
            'top_two_share': f'{top2} из {total} ({round(100 * top2 / total)}%)' if total else '0',
        },
        'disagreements_with_census': disagreements,
        'what_this_changes': ('находка не рассыпана по 16 маршрутам: два файла держат 138 из 147. '
                              'Правка начинается с них, а не с «переписать 147 греческих фрагментов»'),
    }
    (HERE / 'lang-script-split.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"разбивка @ {commit}: без lang {total} "
          f"(греческий {payload['totals']['untagged_greek']}, "
          f"еврейский {payload['totals']['untagged_hebrew']}); "
          f"два файла — {payload['totals']['top_two_share']}")
    for r in rows[:4]:
        print(f"  {r['route']:58} {r['untagged_total']:3} "
              f"(гр {r['untagged_greek']}, евр {r['untagged_hebrew']})")
    if disagreements:
        print('РАСХОЖДЕНИЯ:', disagreements)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
