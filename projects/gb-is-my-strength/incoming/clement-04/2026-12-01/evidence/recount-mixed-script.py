#!/usr/bin/env python3
"""Recount the mixed-script tokens in the Russyn corpus.

Rule (the one the finding was built on): a whitespace token that contains at
least one Cyrillic letter and at least one Latin letter. Punctuation is
trimmed from both ends; the token is reported with the verse that carries it.

    python3 recount-mixed-script.py <path-to-public-domain-russyn.json>
    python3 recount-mixed-script.py --check <path> --expect 23

`--check` exits 1 when the count differs from the expected number, which is how
the package keeps its central cross-witness claim honest.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys

CYRILLIC = re.compile(r'[а-яёА-ЯЁ]')
LATIN = re.compile(r'[a-zA-Z]')
TRIM = '.,;:!?()[]«»"“”\'’—'


def blob_sha(data: bytes) -> str:
    return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()


def scan(path: str) -> dict:
    raw = open(path, 'rb').read()
    books = json.loads(raw)['books']
    hits = []
    for usfm, verses in books.items():
        for ref, text in verses.items():
            for token in text.split():
                if CYRILLIC.search(token) and LATIN.search(token):
                    hits.append({'usfm': usfm, 'ref': ref, 'token': token.strip(TRIM)})
    return {
        'source': 'data/bible/public-domain-russyn.json',
        'blob_sha': blob_sha(raw),
        'mixed_script_token_count': len(hits),
        'hits': hits,
    }


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__.strip())
        return 2
    result = scan(args[0])
    print(f'mixed-script tokens: {result["mixed_script_token_count"]} (corpus blob {result["blob_sha"][:12]}…)')
    if '--check' in sys.argv:
        i = sys.argv.index('--expect') if '--expect' in sys.argv else -1
        expect = int(sys.argv[i + 1]) if i > 0 else 23
        if result['mixed_script_token_count'] != expect:
            print(f'MISMATCH: expected {expect}', file=sys.stderr)
            return 1
    if '--json' in sys.argv:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main())
