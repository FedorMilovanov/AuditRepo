#!/usr/bin/env python3
"""Recount words per route behind the reading-time census.

The census was originally measured over "the route's body including chrome and
sources" — a file *set* per route that was never stored, which makes the exact
number unreproducible. This script therefore declares a narrower, explicit rule
and states which routes it can serve:

    words  = whitespace tokens left after removing frontmatter, <script>,
             <style>, Astro template expressions `{...}`, tags, and decoding
             HTML entities in a single body file per route
    wpm    = words / claimed minutes (the minutes the product itself shows)

Fourteen of the sixteen routes reproduce the recorded count within 3 % under
this rule. Lot and G3 are assembled from several files (Lot from ten section
components) and are therefore reported as `needs_file_set` rather than guessed.

    python3 recount-reading-time.py --repo <path to a product checkout>
    python3 recount-reading-time.py --root <dir with files named a__b__c.astro>
    python3 recount-reading-time.py --repo <checkout> --json
"""

from __future__ import annotations

import html
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
CENSUS = HERE / 'reading-time-census.json'
TOLERANCE = 0.03

FILES = {
    '/articles/chto-bibliya-nazyvaet-serdcem/': 'src/components/article-pilots/chto-bibliya-nazyvaet-serdcem/ChtoBibliyaBody.astro',
    '/articles/dzhon-gill-chast-4-ekzeget/': 'src/components/article-pilots/gill-part4/GillPart4ArticleBody.astro',
    '/articles/kak-menyaetsya-serdce/': 'src/components/article-pilots/kak-menyaetsya/KakMenyaetsyaBody.astro',
    '/articles/otreklis-ot-hrista-istoriya-cerkvi/': 'src/content/articles/otreklis-ot-hrista-istoriya-cerkvi.mdx',
    '/articles/podrostok-za-kadrom-dvoynaya-zhizn/': 'src/content/articles/podrostok-za-kadrom-dvoynaya-zhizn.mdx',
    '/articles/sem-tipov-razlichenie-uchiteley/': 'src/content/articles/sem-tipov-razlichenie-uchiteley.mdx',
    '/articles/serdce-i-telo/': 'src/components/article-pilots/serdce-telo/SerdceTeloBody.astro',
    '/articles/skrytye-idoly-serdca/': 'src/components/article-pilots/skrytye-idoly/SkrytyeIdolyBody.astro',
    '/articles/strah-bozhij-rabskij-ili-synovnij/': 'src/components/article-pilots/strah-bozhij/StrahBozhijBody.astro',
    '/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti/': 'src/content/articles/vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti.mdx',
    '/baptisty-rossii/iniciativnaya-gruppa/': 'src/components/baptisty-rossii/BaptistyRossiiIniciativnayaGruppaBody.astro',
    '/baptisty-rossii/spravochnik/': 'src/components/baptisty-rossii/BaptistyRossiiSpravochnikBody.astro',
    '/hard-texts/duhi-v-temnice-noi-kreshchenie-pobeda/': 'src/content/articles/duhi-v-temnice-noi-kreshchenie-pobeda.mdx',
    '/nagornaya/chast-4/': 'src/components/nagornaya/chast-4/NagornayaChast4MainShell.astro',
}

NEEDS_FILE_SET = {
    '/articles/lot-i-sodom/': 'ten LotSection*.astro components plus LotArticleBody.astro',
    '/journal/dossiers/g3/': 'G3Dossier.astro plus its section components',
}


def words(text: str) -> int:
    text = re.sub(r'(?s)^---.*?\n---\n', '', text)
    text = re.sub(r'(?s)<script.*?</script>', '', text)
    text = re.sub(r'(?s)<style.*?</style>', '', text)
    text = re.sub(r'(?s)\{[^{}]*\}', '', text)
    text = html.unescape(text)
    plain = re.sub(r'<[^>]+>', ' ', text)
    return len(plain.split())


def main() -> int:
    args = sys.argv[1:]
    if '--repo' in args:
        base = pathlib.Path(args[args.index('--repo') + 1])
        def locate(rel):
            return base / rel
    elif '--root' in args:
        base = pathlib.Path(args[args.index('--root') + 1])
        def locate(rel):
            return base / rel.replace('/', '__')
    else:
        print(__doc__.strip())
        return 2
    census = {r['url']: r for r in json.loads(CENSUS.read_text(encoding='utf-8'))['rows']}
    rows, mismatches = [], []
    for url, rel in FILES.items():
        path = locate(rel)
        if not path.is_file():
            mismatches.append({'url': url, 'why': 'file not found in root'})
            continue
        w = words(path.read_text(encoding='utf-8', errors='replace'))
        claimed = census[url]['claimed_minutes']
        recorded = census[url]['body_words_incl_chrome_and_sources']
        delta = abs(w - recorded) / recorded if recorded else 1.0
        row = {'url': url, 'words': w, 'claimed_minutes': claimed,
               'words_per_minute': round(w / claimed, 1), 'recorded': recorded,
               'delta_pct': round(delta * 100, 1), 'within_tolerance': delta <= TOLERANCE}
        rows.append(row)
        if not row['within_tolerance']:
            mismatches.append({'url': url, 'why': f'{w} vs recorded {recorded} ({row["delta_pct"]}%)'})
    wpms = [r['words_per_minute'] for r in rows]
    payload = {
        'rule': 'single body file; strip frontmatter/script/style/template expressions and tags; whitespace tokens',
        'reproduced': len([r for r in rows if r['within_tolerance']]),
        'total': len(rows) + len(NEEDS_FILE_SET),
        'needs_file_set': NEEDS_FILE_SET,
        'spread_recounted': round(max(wpms) / min(wpms), 2) if wpms else None,
        'spread_recorded': json.loads(CENSUS.read_text(encoding='utf-8'))['spread'],
        'mismatches': mismatches,
        'rows': rows,
    }
    if '--json' in args:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        print(f'reproduced {payload["reproduced"]}/{payload["total"]} within {int(TOLERANCE*100)}%; '
              f'spread {payload["spread_recounted"]} (recorded {payload["spread_recorded"]})')
        for m in mismatches:
            print('  MISMATCH', m['url'], '-', m['why'])
    return 0


if __name__ == '__main__':
    sys.exit(main())
