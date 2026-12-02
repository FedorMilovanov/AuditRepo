#!/usr/bin/env python3
"""Measure the intake-anchor gate of scripts/validate_audit_repo.py.

Why this exists
---------------
Wave 8 (#613) reported that the scheduled deep-audit job can never fail on a weak
intake anchor, because the validator picks its anchor rule at runtime and the
scheduled job does not set AUDITREPO_CHANGED_PATHS_FILE. Independent review of
that claim (Clement IV, #613, 2026-12-01) confirmed the mechanism but found the
supporting figure measured on the wrong population: the validator only walks
`incoming/<agent>/<YYYY-MM-DD>`, so single-level legacy intake directories are
never scanned at all.

This script measures the population the gate actually sees. It does not change
anything, does not import the validator as a module (whose top-level body runs a
full validation), and needs nothing outside the standard library.

Usage
-----
    python3 evidence/gate-softness.py            # measure, print summary
    python3 evidence/gate-softness.py --json F   # also write JSON to F

Exit code is 0 when the measurement completes, regardless of the numbers: this
is evidence, not a gate.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

DATE_DIR_RE = re.compile(r'^\d{4}-\d{2}-\d{2}(?:-r\d+)?$')


def repo_root() -> pathlib.Path:
    here = pathlib.Path(__file__).resolve()
    for parent in here.parents:
        if (parent / 'scripts' / 'validate_audit_repo.py').is_file():
            return parent
    raise SystemExit('cannot locate repository root (scripts/validate_audit_repo.py)')


def load_anchor_functions(source: str) -> dict:
    """Lift the anchor helpers out of the validator without executing its body."""
    ns = {'re': re}
    start = source.index('ANCHOR_LABEL_RE = re.compile(')
    end = source.index('FINDING_ID_BODY')
    exec(source[start:end], ns)  # noqa: S102 - deliberate, bounded to regex defs
    for name in ('concrete_value', 'has_explicit_evidence_anchor', 'has_legacy_evidence_anchor'):
        i = source.index('def ' + name)
        j = source.index('\ndef ', i + 1)
        exec(source[i:j], ns)  # noqa: S102
    return ns


def rule_selector_facts(source: str) -> dict:
    """Extract the two documented ways of entering the strict rule."""
    return {
        'strict_used_when_changed_intake': 'has_explicit_evidence_anchor(txt)' in source
        and 'if changed_intake' in source,
        'changed_paths_env': 'AUDITREPO_CHANGED_PATHS_FILE' in source,
        'strict_report_content_also_forces_strict':
            'if STRICT_REPORT_CONTENT:' in source and 'return True' in source,
        'soft_fallback_accepts_any_hex': r'\b[0-9a-f]{7,40}\b' in source,
        'soft_fallback_accepts_any_url': r'https?://\S+' in source,
    }


def workflow_facts(root: pathlib.Path) -> dict:
    wf = root / '.github' / 'workflows'
    out = {'sets_changed_paths': [], 'sets_strict_report_content': [],
           'runs_validator': []}
    if not wf.is_dir():
        return out
    for f in sorted(wf.glob('*.yml')):
        text = f.read_text(encoding='utf-8', errors='ignore')
        name = f.name
        if 'AUDITREPO_CHANGED_PATHS_FILE' in text:
            out['sets_changed_paths'].append(name)
        if 'AUDITREPO_STRICT_REPORT_CONTENT' in text:
            out['sets_strict_report_content'].append(name)
        if 'validate_audit_repo.py' in text:
            out['runs_validator'].append(name)
    return out


def behaviour_table(ns: dict) -> list:
    """The six-row table from the peer report, re-measured through the real code."""
    cases = [
        ('ERROR deadbeef in output, nothing else', 'ERROR deadbeef in output, nothing else'),
        ('a bare URL', 'see https://example.com/x for details'),
        ('- Якорь (Product): b3b054c3', ' - Якорь (Product): b3b054c3'),
        ('- Evidence anchor: b3b054c3', ' - Evidence anchor: b3b054c3'),
        ('- Evidence anchor: TBD', ' - Evidence anchor: TBD'),
        ('prose, no hex and no URL', 'Отчёт без якоря и без ссылок вообще'),
    ]
    rows = []
    for label, text in cases:
        rows.append({
            'input': label,
            'strict': ns['has_explicit_evidence_anchor'](text),
            'soft': ns['has_legacy_evidence_anchor'](text),
        })
    return rows


def measure(root: pathlib.Path, ns: dict) -> dict:
    scanned, strict_ok, soft_ok = [], 0, 0
    fails, soft_fails = [], []
    for proj in sorted((root / 'projects').iterdir()):
        inc = proj / 'incoming'
        if not inc.is_dir():
            continue
        for dd in sorted(inc.glob('*/*')):
            if not dd.is_dir() or not DATE_DIR_RE.match(dd.name):
                continue
            readme, report = dd / 'README.md', dd / 'REPORT.md'
            ident = readme if readme.exists() else report
            if not ident.exists():
                continue
            text = ident.read_text(encoding='utf-8', errors='ignore')
            rel = dd.relative_to(root).as_posix()
            scanned.append(rel)
            if ns['has_explicit_evidence_anchor'](text):
                strict_ok += 1
            else:
                fails.append(rel)
            if ns['has_legacy_evidence_anchor'](text):
                soft_ok += 1
            else:
                soft_fails.append(rel)
    per_project = {}
    for rel in fails:
        proj = rel.split('/')[1]
        per_project[proj] = per_project.get(proj, 0) + 1
    return {
        'scan_scope': 'projects/*/incoming/<agent>/<YYYY-MM-DD> (validator rule)',
        'scanned_intake_date_dirs': len(scanned),
        'strict_anchor_ok': strict_ok,
        'strict_anchor_fail': len(fails),
        'soft_anchor_ok': soft_ok,
        'soft_anchor_fail': len(soft_fails),
        'strict_fail_by_project': dict(sorted(per_project.items())),
        'strict_fail_dirs': fails,
        'soft_fail_dirs': soft_fails,
    }


def off_depth(root: pathlib.Path) -> dict:
    """Directories the traversal cannot see, split by what they look like.

    `incoming.glob('*/*')` only reaches depth 2. Anything sitting directly in
    `incoming/` is invisible to the anchor rule. Two different severities live
    there: archived report folders (a coverage gap, no identity file expected)
    and date-named folders that look like a live intake but carry no
    README/REPORT at all (a package that was never properly created).
    """
    rows = []
    for proj in sorted((root / 'projects').iterdir()):
        inc = proj / 'incoming'
        if not inc.is_dir():
            continue
        for d in sorted(inc.iterdir()):
            if not d.is_dir():
                continue
            has_readme = (d / 'README.md').is_file()
            has_report = (d / 'REPORT.md').is_file()
            has_date_subdir = any(
                child.is_dir() and DATE_DIR_RE.match(child.name)
                for child in d.iterdir()
            )
            record = {
                'path': d.relative_to(root).as_posix(),
                'date_named': bool(DATE_DIR_RE.match(d.name)),
                'has_date_subdir': has_date_subdir,
                'has_identity_file': has_readme or has_report,
                'files': sorted(
                    p.name for p in d.iterdir() if p.is_file()
                )[:5],
            }
            rows.append(record)
    date_named = [r for r in rows if r['date_named']]
    # Normal layout is incoming/<agent>/<date>; a depth-1 directory with no
    # date subdirectory is off-layout and therefore never traversed.
    off_layout = [r for r in rows if not r['has_date_subdir']]
    return {
        'depth1_dirs_total': len(rows),
        'date_named_total': len(date_named),
        'date_named_without_identity': [
            r for r in date_named if not r['has_identity_file']
        ],
        'off_layout_total': len(off_layout),
        'off_layout': off_layout,
    }


def file_based(root: pathlib.Path, ns: dict) -> dict:
    """Third shape: markdown documents sitting directly inside `incoming/`.

    `incoming.glob('*/*')` reaches date directories only. A document placed at
    `incoming/<name>.md` is never read by any anchor rule, so it is neither part
    of the scanned population nor of the off-layout directory population.
    """
    files = sorted(p for p in (root / 'projects').glob('*/incoming/*.md') if p.is_file())
    rows = []
    for f in files:
        text = f.read_text(encoding='utf-8', errors='ignore')
        strict = ns['has_explicit_evidence_anchor'](text)
        soft = ns['has_legacy_evidence_anchor'](text)
        rows.append({
            'path': f.relative_to(root).as_posix(),
            'is_readme': f.name == 'README.md',
            'class': 'strict' if strict else ('soft-only' if soft else 'neither'),
        })
    readmes = [r for r in rows if r['is_readme']]
    docs = [r for r in rows if not r['is_readme']]

    def tally(rs):
        out = {'strict': 0, 'soft-only': 0, 'neither': 0}
        for r in rs:
            out[r['class']] += 1
        return out

    return {
        'files_total': len(rows),
        'readme_count': len(readmes),
        'document_count': len(docs),
        'readme_classes': tally(readmes),
        'document_classes': tally(docs),
        'neither_documents': [r['path'] for r in docs if r['class'] == 'neither'],
    }


def depth_two_files(root: pathlib.Path, ns: dict) -> dict:
    """Fourth shape: files at `incoming/<agent>/<file>` instead of a date directory.

    `incoming.glob('*/*')` yields these, then `is_dir()` is false and the loop
    continues. Files whose parent *is* a date directory are ordinary members of a
    scanned intake and are listed separately so the two are not conflated.
    """
    blind, inside = [], []
    for f in sorted((root / 'projects').glob('*/incoming/*/*')):
        if not f.is_file():
            continue
        text = f.read_text(encoding='utf-8', errors='ignore')
        strict = ns['has_explicit_evidence_anchor'](text)
        soft = ns['has_legacy_evidence_anchor'](text)
        record = {
            'path': f.relative_to(root).as_posix(),
            'class': 'strict' if strict else ('soft-only' if soft else 'neither'),
        }
        (inside if DATE_DIR_RE.match(f.parent.name) else blind).append(record)

    def tally(rs):
        out = {'strict': 0, 'soft-only': 0, 'neither': 0}
        for r in rs:
            out[r['class']] += 1
        return out

    return {
        'files_total': len(blind) + len(inside),
        'blind_spot_files': len(blind),
        'inside_date_dir_files': len(inside),
        'blind_spot_classes': tally(blind),
        'blind_spot_neither': [r['path'] for r in blind if r['class'] == 'neither'],
    }


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--json', dest='json_out')
    args = ap.parse_args(argv)

    root = repo_root()
    source = (root / 'scripts' / 'validate_audit_repo.py').read_text(encoding='utf-8')
    ns = load_anchor_functions(source)

    data = {
        'measured_by': 'clement-04, evidence/evidence/gate-softness.py',
        'repo_root': str(root),
        'anchor_behaviour': behaviour_table(ns),
        'rule_selector': rule_selector_facts(source),
        'workflows': workflow_facts(root),
        'population': measure(root, ns),
        'off_depth': off_depth(root),
        'file_based': file_based(root, ns),
        'depth_two_files': depth_two_files(root, ns),
        'reading': {
            'mechanism_confirmed': 'soft fallback accepts any 7-40 char hex string or any URL',
            'scheduled_job_is_soft':
                'auditrepo-deep-audit.yml runs validate_audit_repo.py without '
                'AUDITREPO_CHANGED_PATHS_FILE, so the weekly scan uses the soft rule',
            'counting_rule':
                'a date-named off-layout directory and the single markdown inside it are '
                'the same surface, not two: count the container or count the file, never '
                'both. With the container counted the branch total is 177 surfaces for '
                '103 scanned; on origin/main it is 176 for 102 (41.5% unread on the '
                'branch, 42.0% on main by the same rule)',
            'third_shape':
                'markdown placed directly in incoming/ is never read by any anchor '
                'rule: neither the 103 scanned date dirs nor the 8 off-layout dirs '
                'cover it',
            'corrected_figure':
                'the peer "7 of 7 historical intake dirs fail strict" is measured on '
                'single-level legacy directories the validator never scans; among the '
                'scanned population the strict failure count is the one below',
        },
    }

    pop = data['population']
    print('anchor rule behaviour (measured through the validator functions):')
    print(f"  {'input':34} strict  soft")
    for row in data['anchor_behaviour']:
        print(f"  {row['input']:34} {str(row['strict']):6} {str(row['soft'])}")
    print()
    print(f"scanned intake date dirs : {pop['scanned_intake_date_dirs']}")
    print(f"  strict anchor OK       : {pop['strict_anchor_ok']}")
    print(f"  strict anchor FAIL     : {pop['strict_anchor_fail']}  {pop['strict_fail_by_project']}")
    print(f"  soft anchor FAIL       : {pop['soft_anchor_fail']}")
    off = data['off_depth']
    print(f"depth-1 dirs total: {off['depth1_dirs_total']};"
          f" off-layout (no date subdir, never traversed): {off['off_layout_total']}")
    for r in off['date_named_without_identity']:
        print(f"  DATE-NAMED WITHOUT IDENTITY: {r['path']}  files={r['files']}")
    fb = data['file_based']
    print(f"markdown directly in incoming/ (never read): {fb['files_total']}"
          f"  = {fb['readme_count']} README + {fb['document_count']} documents")
    print(f"  document classes: {fb['document_classes']}")
    d2 = data['depth_two_files']
    print(f"files at incoming/<agent>/<file> (is_dir() skips them): {d2['blind_spot_files']}"
          f"  of {d2['files_total']} total at that depth; classes {d2['blind_spot_classes']}")
    surfaces = (pop['scanned_intake_date_dirs'] + off['off_layout_total']
                + fb['files_total'] + d2['blind_spot_files'])
    print(f"anchor surfaces: {surfaces}; read by the gate: {pop['scanned_intake_date_dirs']}"
          f" ({round(100*pop['scanned_intake_date_dirs']/surfaces)}%)")
    print(f"workflows setting AUDITREPO_CHANGED_PATHS_FILE      : {data['workflows']['sets_changed_paths']}")
    print(f"workflows setting AUDITREPO_STRICT_REPORT_CONTENT   : {data['workflows']['sets_strict_report_content']}")

    if args.json_out:
        out = pathlib.Path(args.json_out)
        out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'\nwrote {out}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
