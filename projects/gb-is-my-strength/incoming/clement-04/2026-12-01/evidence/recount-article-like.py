#!/usr/bin/env python3
"""Recount the article-like corpus and the audit groups from the route policy.

The group of sixteen routes is the foundation of the whole package: if the
denominator or the slicing rule is wrong, every "16 of 82" statement is wrong.
This script derives both from the single product file that defines content
kinds, so the package can be checked without trusting the report.

    python3 recount-article-like.py data/route-search-policy.json
    python3 recount-article-like.py --root <dir> --cache        # files named a__b__c
    python3 recount-article-like.py --json <policy>

Rule (identical to the one recorded in article-like-census-and-groups.json):
  corpus = routes whose contentKind is one of article, series-article, translation
  corpus is sorted by URL; group N = routes at positions i with i % 5 == N-1
  slot   = (session_hex mod 10) + 1, which is a separate concept from the group
"""

from __future__ import annotations

import json
import sys

KINDS = ('article', 'series-article', 'translation')
GROUPS = 5
SESSION_HEX = 0x042524A1


def load(path: str) -> dict:
    return json.loads(open(path, encoding='utf-8').read())['routes']


def recount(routes: dict) -> dict:
    counts = {k: sum(1 for v in routes.values() if v.get('contentKind') == k) for k in KINDS}
    corpus = sorted(u for u, v in routes.items() if v.get('contentKind') in KINDS)
    groups = {n: [u for i, u in enumerate(corpus) if i % GROUPS == n - 1] for n in range(1, GROUPS + 1)}
    return {
        'total_routes_in_policy': len(routes),
        'content_kind_counts': counts,
        'total_article_like': len(corpus),
        'slot': (SESSION_HEX % 10) + 1,
        'groups': {str(k): v for k, v in groups.items()},
        'corpus': corpus,
    }


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__.strip())
        return 2
    result = recount(load(args[0]))
    if '--json' in sys.argv:
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    print(f"routes {result['total_routes_in_policy']} | article-like {result['total_article_like']} | "
          f"kinds {result['content_kind_counts']} | slot {result['slot']}")
    for g, urls in result['groups'].items():
        print(f'  group {g}: {len(urls)} routes')
    return 0


if __name__ == '__main__':
    sys.exit(main())
