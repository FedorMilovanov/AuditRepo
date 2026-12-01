#!/usr/bin/env python3
"""Enumerate every intake package and classify it against the validator's anchor rules.

Why this exists: the intake-gate numbers were argued about in a PR thread with three
different values (7, 8, and a retraction to 7 again) and a misattribution to bible-bot.
A number that lives only in a thread cannot be re-checked after the thread scrolls.
This script answers one question and prints the full inventory so the answer is auditable
without trusting any prose, mine included.

It does NOT import scripts/validate_audit_repo.py: importing it executes the whole
validation. Instead it lifts the two anchor functions and their regexes from the module's
AST by name. If those names are ever renamed, this script exits non-zero rather than
silently measuring nothing -- a measurement tool that reports 0 because it found 0 inputs
is worse than one that crashes.

Usage:  python3 evidence/gate-population.py            # run from repository root
"""
import ast
import json
import pathlib
import re
import sys

def find_root():
    """Walk up until scripts/validate_audit_repo.py is found; never guess a depth."""
    for cand in [pathlib.Path.cwd(), *pathlib.Path(__file__).resolve().parents]:
        if (cand / 'scripts' / 'validate_audit_repo.py').exists():
            return cand
    sys.exit('FATAL: run from inside the AuditRepo checkout (scripts/validate_audit_repo.py '
             'not found at cwd or any parent of this script).')


ROOT = find_root()
VALIDATOR = ROOT / 'scripts' / 'validate_audit_repo.py'
DATE_RE = re.compile(r'^\d{4}-\d{2}-\d{2}(?:-r\d+)?$')
NEEDED_FUNCS = {'concrete_value', 'has_explicit_evidence_anchor', 'has_legacy_evidence_anchor'}
NEEDED_ASSIGNS = {'ANCHOR_LABEL_RE', 'PLACEHOLDER_VALUE_RE'}


def load_rules():
    src = VALIDATOR.read_text(encoding='utf-8')
    tree = ast.parse(src)
    picked = ast.Module(body=[], type_ignores=[])
    for node in tree.body:
        if isinstance(node, ast.Assign):
            targets = [t.id for t in node.targets if isinstance(t, ast.Name)]
            if NEEDED_ASSIGNS & set(targets):
                picked.body.append(node)
        elif isinstance(node, ast.FunctionDef) and node.name in NEEDED_FUNCS:
            picked.body.append(node)
    got_funcs = {n.name for n in picked.body if isinstance(n, ast.FunctionDef)}
    got_assigns = {t.id for n in picked.body if isinstance(n, ast.Assign)
                   for t in n.targets if isinstance(t, ast.Name)}
    missing = (NEEDED_FUNCS - got_funcs) | (NEEDED_ASSIGNS - got_assigns)
    if missing:
        sys.exit(f'FATAL: expected names not found in {VALIDATOR}: {sorted(missing)}. '
                 'The validator was renamed; this measurement would be meaningless.')
    ns = {'re': re}
    exec(compile(ast.fix_missing_locations(picked), str(VALIDATOR), 'exec'), ns)
    return ns['has_explicit_evidence_anchor'], ns['has_legacy_evidence_anchor']


def identity_file(d):
    for name in ('README.md', 'REPORT.md'):
        f = d / name
        if f.exists():
            return f
    return None


def classify(f, strict, soft):
    txt = f.read_text(encoding='utf-8', errors='ignore')
    return {'file': str(f.relative_to(ROOT)),
            'strict': bool(strict(txt)),
            'soft': bool(soft(txt))}


def main():
    strict, soft = load_rules()
    scanned, off_with_id, off_no_id = [], [], []
    for proj in sorted((ROOT / 'projects').iterdir()):
        incoming = proj / 'incoming'
        if not incoming.is_dir():
            continue
        for entry in sorted(incoming.iterdir()):
            if not entry.is_dir():
                continue
            dated = [s for s in sorted(entry.iterdir())
                     if s.is_dir() and DATE_RE.match(s.name)]
            if dated:
                for d in dated:                       # this is what glob('*/*') reaches
                    f = identity_file(d)
                    if f:
                        scanned.append({'project': proj.name, 'dir': d.name, **classify(f, strict, soft)})
                    else:
                        scanned.append({'project': proj.name, 'dir': d.name, 'file': None,
                                        'strict': None, 'soft': None})
            else:
                f = identity_file(entry)              # depth 1: never scanned by the gate
                rec = {'project': proj.name, 'dir': entry.name}
                rec.update(classify(f, strict, soft) if f else {'file': None, 'strict': None, 'soft': None})
                (off_with_id if f else off_no_id).append(rec)

    def tally(rows):
        return {'total': len(rows),
                'strict_pass': sum(1 for r in rows if r['strict'] is True),
                'soft_only': sum(1 for r in rows if r['strict'] is False and r['soft'] is True),
                'hard_fail': sum(1 for r in rows if r['strict'] is False and r['soft'] is False)}

    result = {
        'scanned_by_gate': tally(scanned),
        'never_scanned_with_identity_file': tally(off_with_id),
        'never_scanned_without_identity_file': tally(off_no_id),
        'scanned': scanned,
        'off_depth_with_identity': off_with_id,
        'off_depth_without_identity': off_no_id,
    }
    s = result['scanned_by_gate']
    print(f"scanned by glob('*/*')      : {s['total']:3d}  strict={s['strict_pass']:3d} "
          f"soft-only={s['soft_only']:3d} hard-fail={s['hard_fail']:3d}")
    o1 = result['never_scanned_with_identity_file']
    o0 = result['never_scanned_without_identity_file']
    print(f"never scanned, HAS identity : {o1['total']:3d}")
    for r in off_with_id:
        print(f"    {r['project']:24s} {r['dir']}")
    print(f"never scanned, NO identity  : {o0['total']:3d}")
    for r in off_no_id:
        print(f"    {r['project']:24s} {r['dir']}")
    print(f"TOTAL packages with an identity file: {s['total'] + o1['total']}")
    out = pathlib.Path(__file__).with_suffix('.json')
    out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'\nwrote {out.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
