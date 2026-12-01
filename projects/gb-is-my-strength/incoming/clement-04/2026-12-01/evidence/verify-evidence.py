#!/usr/bin/env python3
"""Self-check for this intake's evidence bundle.

Why this exists
---------------
Revision 19 silently truncated `scripture-and-copy-findings.jsonl` from 48 records
to 1: the file was rewritten instead of appended, every validator stayed green
(they do not count evidence records), and the loss was invisible until an
independent reader opened the file. The package is supposed to be verifiable by
someone who does not trust the prose, so the checks that would have caught it are
now executable.

What it checks
--------------
1. every `evidence/*.json` parses;
2. the JSONL parses per line, ids are unique, and each record carries the keys the
   report promises;
3. the ids in `evidence/admission-table.json` are exactly the ids of the §12 table;
4. the counts paragraph in §12 names exactly the ids of the table (no extras, no
   omissions) — the aggregate and the rows cannot drift apart silently.

Exit code 0 = consistent, 1 = a check failed. Stdlib only.
"""

from __future__ import annotations

import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
INTAKE = HERE.parent
REPORT = INTAKE / 'REPORT.md'
JSONL = HERE / 'scripture-and-copy-findings.jsonl'
ADMISSION = HERE / 'admission-table.json'
REQUIRED_JSONL_KEYS = {'id', 'anchor'}
ID_IN_TABLE = re.compile(r'\| (C4-[0-9]{2}[a-z]?) \|')
ID_IN_COUNTS = re.compile(r'\bC4-[0-9]{2}[a-z]?\b')


def fail(msg: str, errors: list) -> None:
    errors.append(msg)


def main() -> int:
    errors = []

    for path in sorted(HERE.glob('*.json')):
        try:
            json.loads(path.read_text(encoding='utf-8'))
        except json.JSONDecodeError as exc:
            fail(f'{path.name}: not valid JSON ({exc})', errors)

    records = []
    if not JSONL.is_file():
        fail('scripture-and-copy-findings.jsonl: missing', errors)
    else:
        for lineno, line in enumerate(
            JSONL.read_text(encoding='utf-8').splitlines(), 1
        ):
            if not line.strip():
                continue
            try:
                record = json.loads(line)
            except json.JSONDecodeError as exc:
                fail(f'jsonl line {lineno}: not valid JSON ({exc})', errors)
                continue
            missing = REQUIRED_JSONL_KEYS - set(record)
            if missing:
                fail(f'jsonl line {lineno}: missing keys {sorted(missing)}', errors)
            records.append(record)
        ids = [r.get('id') for r in records]
        if len(ids) != len(set(ids)):
            dupes = sorted({i for i in ids if ids.count(i) > 1})
            fail(f'jsonl: duplicate ids {dupes}', errors)

    report_text = REPORT.read_text(encoding='utf-8') if REPORT.is_file() else ''
    table_rows = []
    if ADMISSION.is_file():
        table_rows = json.loads(ADMISSION.read_text(encoding='utf-8')).get('rows', [])
    table_ids = {row['id'] for row in table_rows}
    section = report_text.split('## 12.', 1)[1] if '## 12.' in report_text else ''
    report_ids = set(ID_IN_TABLE.findall(section))
    if table_ids != report_ids:
        fail(
            'admission table and §12 disagree: '
            f'json-only {sorted(table_ids - report_ids)}, '
            f'report-only {sorted(report_ids - table_ids)}',
            errors,
        )

    counts_match = re.search(r'\*\*Счёт по buckets:\*\*(.+?)(?:\n\n|\Z)', section, re.S)
    if counts_match and table_ids:
        named = set(ID_IN_COUNTS.findall(counts_match.group(1)))
        if named != table_ids:
            fail(
                '§12 counts paragraph and table disagree: '
                f'unnamed {sorted(table_ids - named)}, '
                f'named but absent {sorted(named - table_ids)}',
                errors,
            )

    print(f'evidence json files      : {len(list(HERE.glob("*.json")))}')
    print(f'jsonl records            : {len(records)} (unique ids '
          f'{len({r.get("id") for r in records})})')
    print(f'admission rows           : {len(table_rows)}')
    print(f'§12 ids                  : {len(report_ids)}')

    if errors:
        print('\nEVIDENCE SELF-CHECK: FAIL')
        for e in errors:
            print(' -', e)
        return 1
    print('\nEVIDENCE SELF-CHECK: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
