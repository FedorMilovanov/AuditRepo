#!/usr/bin/env python3
"""Цена правки C4-08: сколько элементов надо разметить, а не сколько прогонов.

Ценз считает прогоны (147). Прогон — это буквы, а не правка: если в одном `<td>` лежит
три греческих слова, это три прогона и одна вставка атрибута.

Скрипт группирует неразмеченные прогоны по *экземпляру* открывающего тега, внутри
которого они лежат, и выдаёт число вставок `lang="grc"`. Правило счёта прогонов взято
из `recount-lang-16.py` без изменений и сверяется с цензом.

    python3 evidence/lang-fix-cost.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))

from importlib.machinery import SourceFileLoader  # noqa: E402

_census = SourceFileLoader('census16', str(HERE / 'recount-lang-16.py')).load_module()
TAG, GREEK, HEBREW, VOID, ROUTES = (_census.TAG, _census.GREEK, _census.HEBREW,
                                    _census.VOID, _census.ROUTES)
LANG = re.compile(r'lang\s*=\s*["\'][^"\']+["\']')


def scan(text):
    runs = sorted([m.start() for m in GREEK.finditer(text)] +
                  [m.start() for m in HEBREW.finditer(text)])
    untagged_runs = 0
    slots = {}          # позиция открывающего тега -> сколько прогонов на нём
    no_element = 0      # прогон вне любого элемента: размечать нечего, нужен другой способ
    for s in runs:
        open_tag_pos, open_tag = None, None
        for t in TAG.finditer(text[:s]):
            frag = t.group(0)
            if frag.startswith('</'):
                open_tag_pos, open_tag = None, None
            else:
                name = re.match(r'<\s*([A-Za-z0-9-]+)', frag)
                if name and name.group(1).lower() not in VOID:
                    open_tag_pos, open_tag = t.start(), frag
        if open_tag and LANG.search(open_tag):
            continue
        untagged_runs += 1
        if open_tag_pos is None:
            no_element += 1
        else:
            slots[open_tag_pos] = slots.get(open_tag_pos, 0) + 1
    return untagged_runs, len(slots), no_element, sorted(slots.values(), reverse=True)[:3]


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта', file=sys.stderr)
        return 2
    census = json.loads((HERE / 'lang-of-parts-census-16.json').read_text(encoding='utf-8'))
    expected = {r['route']: r['untagged'] for r in census['routes']}

    rows, mismatches = [], []
    for url, (kind, rel) in sorted(ROUTES.items()):
        p = root / rel
        if not p.is_file():
            mismatches.append({'route': url, 'why': f'нет файла {rel}'})
            continue
        runs, slots, orphan, biggest = scan(p.read_text(encoding='utf-8', errors='replace'))
        if runs != expected.get(url):
            mismatches.append({'route': url, 'why': f'ценз {expected.get(url)}, тут {runs}'})
        if runs:
            rows.append({'route': url, 'file': rel, 'source_kind': kind,
                         'untagged_runs': runs, 'elements_to_tag': slots,
                         'runs_outside_any_element': orphan,
                         'busiest_elements': biggest})
    rows.sort(key=lambda r: (-r['untagged_runs'], r['route']))
    total_runs = sum(r['untagged_runs'] for r in rows)
    total_slots = sum(r['elements_to_tag'] for r in rows)
    payload = {
        'product_main': commit,
        'method': 'неразмеченные прогоны группируются по экземпляру открывающего тега; '
                  'это и есть число вставок lang="grc"',
        'rows': rows,
        'totals': {
            'untagged_runs': total_runs,
            'elements_to_tag': total_slots,
            'runs_per_edit': round(total_runs / total_slots, 2) if total_slots else 0,
            'runs_outside_any_element': sum(r['runs_outside_any_element'] for r in rows),
            'runs_inside_elements': total_runs - sum(r['runs_outside_any_element'] for r in rows),
        },
        'two_kinds_of_fix': {
            'attribute_insertions': total_slots,
            'inline_wrappers_needed': sum(r['runs_outside_any_element'] for r in rows),
            'why': 'в astro прогон лежит внутри тега — нужен атрибут; в mdx прогон лежит в '
                   'обычном тексте — атрибута нет, нужен span. Это разные правки и разная стоимость',
        },
        'what_this_changes': 'правка не равна «147 правок»: в nagornaya это 6 атрибутов, в mdx — '
                             '132 обёртки, потому что там размечать нечего',
        'mismatches_with_census': mismatches,
    }
    (HERE / 'lang-fix-cost.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    t = payload['totals']
    print(f"цена правки @ {commit}: прогонов {t['untagged_runs']}; "
          f"вставок атрибута {t['elements_to_tag']}, "
          f"обёрток в тексте {t['runs_outside_any_element']}")
    for r in rows:
        print(f"  {r['route']:58} {r['source_kind']:5} прогонов {r['untagged_runs']:3} → "
              f"атрибутов {r['elements_to_tag']:3}, обёрток {r['runs_outside_any_element']:3}")
    if mismatches:
        print('РАСХОЖДЕНИЯ:', mismatches)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
