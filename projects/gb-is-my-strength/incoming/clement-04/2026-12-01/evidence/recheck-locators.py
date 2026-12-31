#!/usr/bin/env python3
"""Re-locate every verbatim witness against the live Product tree.

The weakest part of any audit is the line number: it is copied by hand and never
re-read. This script fetches each cited file at one Product commit, normalises
away markup and punctuation, splits a recorded quote on the ellipses it contains
and requires every surviving segment to be present in that file.

    python3 recheck-locators.py --ref 385a826a --out locator-recheck.json
    python3 recheck-locators.py --cache /tmp/wit --ref 385a826a ...   # offline

Records whose `file` is `n/a` or points at this package's own evidence are
skipped by design: they are controls and scope notes, not product witnesses.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
INTAKE = HERE.parent
JSONL = HERE / 'scripture-and-copy-findings.jsonl'
REPO = 'FedorMilovanov/gb-is-my-strength'
MIN_SEGMENT = 14


def normalise(text: str) -> str:
    text = re.sub(r'<[^>]+>', ' ', text).lower().replace('ё', 'е')
    return re.sub(r'[^а-яa-z0-9]+', ' ', text).strip()


def fetch(rel: str, ref: str, cache: pathlib.Path | None) -> str | None:
    if cache is not None:
        f = cache / rel.replace('/', '__')
        return f.read_text(encoding='utf-8', errors='replace') if f.is_file() else None
    proc = subprocess.run(['gh', 'api', f'repos/{REPO}/contents/{rel}?ref={ref}',
                           '-H', 'Accept: application/vnd.github.raw'],
                          capture_output=True)
    if proc.returncode != 0 or len(proc.stdout) < 200:
        return None
    return proc.stdout.decode('utf-8', errors='replace')


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--ref', required=True)
    ap.add_argument('--out', default=str(HERE / 'locator-recheck.json'))
    ap.add_argument('--cache', default=None, help='directory of pre-fetched files (path with / -> __)')
    args = ap.parse_args()
    cache = pathlib.Path(args.cache) if args.cache else None

    records = [json.loads(line) for line in JSONL.read_text(encoding='utf-8').splitlines() if line.strip()]
    checked, skipped, failures = [], [], []
    for rec in records:
        kind = rec.get('quoted_kind') or ''
        rel = rec.get('file') or ''
        if 'verbatim' not in kind:
            skipped.append({'id': rec['id'], 'why': 'quoted_kind is not verbatim'})
            continue
        if rel == 'n/a' or rel.startswith('evidence/'):
            skipped.append({'id': rec['id'], 'why': 'control or package-internal reference'})
            continue
        text = fetch(rel, args.ref, cache)
        if text is None:
            failures.append({'id': rec['id'], 'file': rel, 'why': 'file not fetchable at ref'})
            continue
        body = normalise(text)
        segments = [s for s in re.split(r'[…;]+|\.\.\.', rec.get('quoted', ''))
                    if len(normalise(s)) >= MIN_SEGMENT]
        missing = [s[:70] for s in segments if normalise(s) not in body]
        raw_lines = text.splitlines()
        first = normalise(segments[0])[:38] if segments else ''
        lines = [i + 1 for i, line in enumerate(raw_lines) if first and first in normalise(line)]
        recorded = rec.get('line')
        delta = min((abs(n - recorded) for n in lines), default=None) if recorded else None
        entry = {'id': rec['id'], 'file': rel, 'line_recorded': recorded, 'line_found': lines[:3],
                 'delta': delta, 'segments': len(segments), 'missing_segments': missing}
        if missing:
            failures.append({**entry, 'why': 'segment not found in the cited file'})
        else:
            checked.append(entry)

    payload = {
        'product_ref': args.ref,
        'method': ('normalise (strip markup, lowercase, ё→е, punctuation→space), split the recorded quote on '
                   'ellipsis/semicolon, require every segment ≥14 chars to occur in the cited file; '
                   'line_found is the first line whose normalised form starts with the first segment'),
        'verbatim_records': len(checked) + len(failures),
        'relocated': len(checked),
        'failures': failures,
        'skipped': skipped,
        'records': checked,
    }
    pathlib.Path(args.out).write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f're-located {len(checked)}/{len(checked) + len(failures)} verbatim witnesses; failures: {len(failures)}')
    for f in failures:
        print('  FAIL', f['id'], f.get('why'))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
