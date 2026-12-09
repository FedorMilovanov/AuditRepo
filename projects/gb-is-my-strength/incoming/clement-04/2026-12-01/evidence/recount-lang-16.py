#!/usr/bin/env python3
"""Пересчёт ценза языковых частей по всем 16 маршрутам группы 4.

Прошлый ценз (`recount-lang.py`) покрывал 9 маршрутов: те, где я искал греческий и
еврейский текст в astro-теле статьи. Пять маршрутов с серийной обвязкой
(`apostasySeriesConfig`, `teenSeriesConfig`, `baptistFlatSeriesConfig`) в него не попали
вовсе — их текст рендерится из `.mdx`, а не из astro-тела.

Правило счёта то же, что и раньше:
  прогон  = непрерывная последовательность греческих или еврейских букв (>= 2)
  размечен = прогон стоит внутри элемента с атрибутом lang="..."

Для каждого маршрута берётся файл, из которого страница реально берёт текст
(проверено по импортам `src/pages/<route>/index.astro`).

    python3 evidence/recount-lang-16.py <путь-к-клону-продукта> <коммит>
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
TAG = re.compile(r'<[^>]+>')
GREEK = re.compile(r'[\u0370-\u03FF\u1F00-\u1FFF]{2,}')
HEBREW = re.compile(r'[\u0590-\u05FF]{2,}')
VOID = ('br', 'img', 'hr', 'meta', 'link', 'input', 'source', 'path', 'circle',
        'rect', 'line', 'polygon', 'use')

ROUTES = {
    '/articles/chto-bibliya-nazyvaet-serdcem/': ('astro', 'src/components/article-pilots/chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro'),
    '/articles/dzhon-gill-chast-4-ekzeget/': ('astro', 'src/components/article-pilots/gill-part4/GillPart4ArticleBody.astro'),
    '/articles/kak-menyaetsya-serdce/': ('astro', 'src/components/article-pilots/kak-menyaetsya/KakMenyaetsyaBody.astro'),
    '/articles/lot-i-sodom/': ('astro', 'src/components/article-pilots/lot/LotArticleBody.astro'),
    '/articles/otreklis-ot-hrista-istoriya-cerkvi/': ('mdx', 'src/content/articles/otreklis-ot-hrista-istoriya-cerkvi.mdx'),
    '/articles/podrostok-za-kadrom-dvoynaya-zhizn/': ('mdx', 'src/content/articles/podrostok-za-kadrom-dvoynaya-zhizn.mdx'),
    '/articles/sem-tipov-razlichenie-uchiteley/': ('mdx', 'src/content/articles/sem-tipov-razlichenie-uchiteley.mdx'),
    '/articles/serdce-i-telo/': ('astro', 'src/components/article-pilots/serdce-telo/SerdceTeloBody.astro'),
    '/articles/skrytye-idoly-serdca/': ('astro', 'src/components/article-pilots/skrytye-idoly/SkrytyeIdolyBody.astro'),
    '/articles/strah-bozhij-rabskij-ili-synovnij/': ('astro', 'src/components/article-pilots/strah-bozhij/StrahBozhijBody.astro'),
    '/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti/': ('mdx', 'src/content/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti.mdx'),
    '/baptisty-rossii/iniciativnaya-gruppa/': ('astro', 'src/components/baptisty-rossii/BaptistyRossiiIniciativnayaGruppaBody.astro'),
    '/baptisty-rossii/spravochnik/': ('astro', 'src/components/baptisty-rossii/BaptistyRossiiSpravochnikBody.astro'),
    '/hard-texts/duhi-v-temnice-noi-kreshchenie-pobeda/': ('mdx', 'src/content/articles/duhi-v-temnice-noi-kreshchenie-pobeda.mdx'),
    '/journal/dossiers/g3/': ('astro', 'src/components/journal/G3Dossier.astro'),
    '/nagornaya/chast-4/': ('astro', 'src/components/nagornaya/chast-4/NagornayaChast4MainShell.astro'),
}


def scan(text):
    runs = sorted([(m.start(), m.end()) for m in
                   list(GREEK.finditer(text)) + list(HEBREW.finditer(text))])
    tagged = untagged = 0
    for s, _e in runs:
        open_tag = None
        for t in TAG.finditer(text[:s]):
            frag = t.group(0)
            if frag.startswith('</'):
                open_tag = None
            else:
                name = re.match(r'<\s*([A-Za-z0-9-]+)', frag)
                if name and name.group(1).lower() not in VOID:
                    open_tag = frag
        if open_tag and re.search(r'lang\s*=\s*["\'][^"\']+["\']', open_tag):
            tagged += 1
        else:
            untagged += 1
    return len(runs), tagged, untagged


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve()
    commit = sys.argv[2]
    if not (root / 'src' / 'pages').is_dir():
        print(f'ОТКАЗ: в {root} нет src/pages — это не дерево продукта; ценз не пишется',
              file=sys.stderr)
        return 2
    rows, missing = [], []
    for url, (kind, rel) in sorted(ROUTES.items()):
        p = root / rel
        if not p.is_file():
            missing.append({'route': url, 'file': rel})
            continue
        runs, tagged, untagged = scan(p.read_text(encoding='utf-8', errors='replace'))
        rows.append({'route': url, 'source_kind': kind, 'file': rel,
                     'runs': runs, 'tagged': tagged, 'untagged': untagged})
    payload = {
        'product_main': commit,
        'method': 'source scan, not DOM; the same rule as recount-lang.py',
        'scope': f'{len(rows)} маршрутов группы 4 (прошлый ценз — 9)',
        'routes': rows,
        'total_runs': sum(r['runs'] for r in rows),
        'total_tagged': sum(r['tagged'] for r in rows),
        'total_untagged': sum(r['untagged'] for r in rows),
        'missing': missing,
    }
    (HERE / 'lang-of-parts-census-16.json').write_text(
        json.dumps(payload, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"ценз @ {commit}: {len(rows)} маршрутов, прогонов {payload['total_runs']}, "
          f"не размечено {payload['total_untagged']}")
    for r in rows:
        print(f"  {r['route']:58} {r['source_kind']:5} прогонов {r['runs']:3} "
              f"без lang {r['untagged']:3}")
    if missing:
        print('НЕТ ФАЙЛА:', missing)
    return 0 if not missing else 1


if __name__ == '__main__':
    raise SystemExit(main())
