#!/usr/bin/env python3
"""Derive proposals/master-rows.json from proposals/master-row-text.md.

The markdown file is the only place a human writes row text. The JSON is a
build artifact: regenerating it must reproduce the file byte for byte, so the
two can never drift the way the jsonl and the admission table once did.

    python3 build-master-proposals.py           # rewrite the JSON
    python3 build-master-proposals.py --check   # exit 1 if it is stale
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

INTAKE = Path(__file__).resolve().parent.parent
SOURCE = INTAKE / 'proposals' / 'master-row-text.md'
TARGET = INTAKE / 'proposals' / 'master-rows.json'

ROW_ID = re.compile(r'^C4-\d{2}[a-z]?$')


def cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip('|').split('|')]


def parse() -> dict:
    rows, skipped = [], []
    section = None
    for line in SOURCE.read_text(encoding='utf-8').splitlines():
        if line.startswith('## '):
            section = line[3:].strip()
            continue
        if not line.startswith('| ') or section is None:
            continue
        c = cells(line)
        if len(c) < 3 or not ROW_ID.match(c[0]):
            continue
        head = section.split('(')[0].strip()
        if head.startswith('A'):
            rows.append({
                'id': c[0], 'action': 'extend', 'target_row': c[1].strip('`'),
                'text': c[2], 'locator': c[3], 'closure': c[4] if len(c) > 4 else None,
            })
        elif head.startswith('B'):
            rows.append({
                'id': c[0], 'action': 'new', 'proposed_id': c[1].strip('`'),
                'text': c[2], 'locator': c[3], 'closure': c[4] if len(c) > 4 else None,
            })
        elif len(c) >= 3:
            skipped.append({'id': c[0], 'status': c[1], 'reason': c[2]})
        else:
            raise SystemExit(f'{c[0]}: row has {len(c)} cells, cannot classify')
    seen = {r['id'] for r in rows} | {s['id'] for s in skipped}
    declared = {m.group(1) for m in re.finditer(r'(?m)^\| (C4-\d{2}[a-z]?)', SOURCE.read_text(encoding='utf-8'))}
    if declared - seen:
        raise SystemExit(f'dropped rows: {sorted(declared - seen)}')
    return {
        'status': 'proposal, not admission: nothing here is admitted or canonically named',
        'source': 'proposals/master-row-text.md',
        'generated_by': 'evidence/build-master-proposals.py',
        'counts': {'extend': sum(r['action'] == 'extend' for r in rows),
                   'new': sum(r['action'] == 'new' for r in rows),
                   'no_row': len(skipped)},
        'rows': rows,
        'no_row': skipped,
    }


def main() -> int:
    payload = parse()
    text = json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=False) + '\n'
    if '--check' in sys.argv:
        if not TARGET.is_file() or TARGET.read_text(encoding='utf-8') != text:
            print('MASTER PROPOSAL JSON: STALE (rerun without --check)', file=sys.stderr)
            return 1
        print(f'MASTER PROPOSAL JSON: FRESH ({len(payload["rows"])} rows)')
        return 0
    TARGET.write_text(text, encoding='utf-8')
    print(f'wrote {TARGET.relative_to(INTAKE)}: {payload["counts"]}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
