#!/usr/bin/env python3
"""Что именно стоит за 112 прогонами в «Духах в темнице» (и 26 в Нагорной).

Число прогонов не говорит, что с ними делать. Скрипт смотрит на сами прогоны: длина,
различные написания, повторы. От этого зависит, дешевле размечать или сокращать.

    python3 evidence/lang-greek-shape.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import sys
from collections import Counter

HERE = pathlib.Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))

from importlib.machinery import SourceFileLoader  # noqa: E402

_census = SourceFileLoader('census16', str(HERE / 'recount-lang-16.py')).load_module()
TAG, GREEK, HEBREW, VOID, ROUTES = (_census.TAG, _census.GREEK, _census.HEBREW,
                                    _census.VOID, _census.ROUTES)
LANG = re.compile(r'lang\s*=\s*["\'][^"\']+["\']')

TARGETS = {
    '/hard-texts/duhi-v-temnice-noi-kreshchenie-pobeda/',
    '/nagornaya/chast-4/',
}


def untagged_tokens(text):
    out = []
    runs = sorted([(m.start(), m.group(0)) for m in GREEK.finditer(text)] +
                  [(m.start(), m.group(0)) for m in HEBREW.finditer(text)])
    for s, token in runs:
        open_tag = None
        for t in TAG.finditer(text[:s]):
            frag = t.group(0)
            if frag.startswith('</'):
                open_tag = None
            else:
                name = re.match(r'<\s*([A-Za-z0-9-]+)', frag)
                if name and name.group(1).lower() not in VOID:
                    open_tag = frag
        if open_tag and LANG.search(open_tag):
            continue
        out.append(token)
    return out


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
        if url not in TARGETS:
            continue
        p = root / rel
        if not p.is_file():
            mismatches.append({'route': url, 'why': f'нет файла {rel}'})
            continue
        tokens = untagged_tokens(p.read_text(encoding='utf-8', errors='replace'))
        if len(tokens) != expected.get(url):
            mismatches.append({'route': url, 'why': f'ценз {expected.get(url)}, тут {len(tokens)}'})
        counts = Counter(tokens)
        lengths = sorted(len(t) for t in tokens)
        repeated = [{'token': t, 'times': n} for t, n in counts.most_common() if n > 1][:8]
        rows.append({
            'route': url, 'file': rel, 'source_kind': kind,
            'untagged_runs': len(tokens),
            'distinct_forms': len(counts),
            'repeated_forms': repeated,
            'letters_total': sum(lengths),
            'letters_median': lengths[len(lengths) // 2] if lengths else 0,
            'letters_max': lengths[-1] if lengths else 0,
            'longest_example': max(tokens, key=len)[:40] if tokens else '',
        })
    payload = {
        'product_main': commit,
        'method': 'те же прогоны, что в цензе, но с текстом: длина, повторы, различные написания',
        'rows': rows,
        'what_this_changes': 'если прогоны — короткие повторяющиеся слова, дешевле разметить один раз '
                             'и договориться о правиле; если это длинные цитаты — разговор о сокращении',
        'mismatches_with_census': mismatches,
    }
    (HERE / 'lang-greek-shape.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for r in rows:
        print(f"  {r['route']:58} прогонов {r['untagged_runs']:3} "
              f"различных {r['distinct_forms']:3} букв всего {r['letters_total']:4} "
              f"медиана {r['letters_median']} макс {r['letters_max']}")
    if mismatches:
        print('РАСХОЖДЕНИЯ:', mismatches)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
