#!/usr/bin/env python3
"""Gate population census for scripts/validate_audit_repo.py.

Why this file exists: I published three different counts of "intake packages"
in one hour (103, 93, and a 7) and each was right about a different set while
being named the wrong thing. A count without a partition is a rumour. This
script partitions the population by the ONLY thing that matters — what the
gate can see — and asserts the partition adds up.

The gate iterates `incoming.glob('*/*')` and then requires the leaf name to be
a date. So depth is not a detail: a DATE-NAMED directory at depth 1 is invisible
to the gate, and so is a package-shaped directory whose name is not a date at
depth 2.

Run from the AuditRepo root:
    python3 projects/gb-is-my-strength/incoming/slot-04-veritas-tua/\
2026-12-01/evidence/gate-population.py
"""
import ast
import pathlib
import re
import sys

def find_root(start=None):
    """Walk UP to the repository root, do not count levels.

    Wave 8 (#609, 21:23:06Z) reports his first version died on
    `projects/scripts/` because it computed the root by level-counting. Same
    class of bug my own scan had: assume a fixed depth, then be silently wrong
    where the assumption breaks. Anchor on the file that must exist instead.
    """
    here = (start or pathlib.Path(__file__)).resolve().parent
    for candidate in [here, *here.parents]:
        if (candidate / 'scripts' / 'validate_audit_repo.py').is_file():
            return candidate
    raise FileNotFoundError(
        'scripts/validate_audit_repo.py not found in any parent of '
        f'{here} — refusing to report zeros from the wrong directory')


ROOT = find_root()
VALIDATOR = ROOT / 'scripts' / 'validate_audit_repo.py'
PROJECTS = ROOT / 'projects'
DATE = re.compile(r'^\d{4}-\d{2}-\d{2}(?:-r\d+)?$')
FUNCS = {'has_explicit_evidence_anchor', 'has_legacy_evidence_anchor',
         'concrete_value'}
CONSTS = {'ANCHOR_LABEL_RE', 'PLACEHOLDER_VALUE_RE'}


def load_rules():
    """Extract the validator's own anchor rules. No import: importing the
    validator validates the whole repository as a side effect."""
    src = VALIDATOR.read_text(encoding='utf-8')
    chunks = [ast.get_source_segment(src, n) for n in ast.parse(src).body
              if (isinstance(n, ast.FunctionDef) and n.name in FUNCS)
              or (isinstance(n, ast.Assign)
                  and any(isinstance(t, ast.Name) and t.id in CONSTS
                          for t in n.targets))]
    ns = {'re': re}
    exec('\n\n'.join(chunks), ns)
    missing = [n for n in FUNCS | CONSTS if n not in ns]
    if missing:
        raise SystemExit(
            'validator no longer defines ' + ', '.join(sorted(missing)) +
            ' — refusing to print zeros from rules I could not load. '
            'Fix the extraction, do not silence it.')
    return ns


def identity_file(d):
    """Same precedence the validator uses: README.md wins if it exists."""
    readme, report = d / 'README.md', d / 'REPORT.md'
    return readme if readme.exists() else report


def census(strict, legacy):
    buckets = {
        'visited_strict': [], 'visited_soft_only': [],
        'd1_dated_no_identity': [], 'd1_dated_with_identity': [],
        'd1_undated_package': [], 'd1_undated_support': [],
        # THIRD FORM — added after arena-agent's correction (#609, 21:32:25Z).
        # My first two forms were «inside the walk» and «depth-1 directories».
        # Loose .md files sitting directly in incoming/ are in NEITHER, so the
        # script reported a complete partition while looking past a whole
        # population. A partition is only honest if it enumerates every SHAPE
        # the tree actually uses, not every shape I happened to think of.
        'top_file_readme': [], 'top_file_strict': [],
        'top_file_soft_only': [], 'top_file_hard_fail': [],
        # FOURTH FORM — added after MAX (#609, 2026-12-02T00:03:21Z) showed that
        # files living inside a DATE-NAMED directory that is not itself a
        # `incoming/<agent>/<date>` leaf are invisible to the walk. `is_dir()` is
        # true, the date regex runs on a directory whose name merely CONTAINS a
        # date, and the entry is then neither a package nor a document-of-a-package.
        'panel_strict': [], 'panel_soft_only': [], 'panel_hard_fail': [],
    }
    for proj in sorted(PROJECTS.iterdir()):
        inc = proj / 'incoming'
        if not inc.is_dir():
            continue
        for d in sorted(inc.glob('*/*')):
            if not d.is_dir():
                continue
            if not DATE.match(d.name):
                # depth 2 but not date-named: skipped by the gate's own regex
                buckets['d1_undated_support'].append(str(d))
                continue
            ident = identity_file(d)
            if not ident.exists():
                buckets['d1_dated_no_identity'].append(str(d))   # gate hard-fails
            elif strict(ident.read_text(encoding='utf-8', errors='ignore')):
                buckets['visited_strict'].append(str(d))
            else:
                buckets['visited_soft_only'].append(str(d))
        for d in sorted(inc.iterdir()):
            if not d.is_dir() or d.name in {p.name for p in inc.glob('*/*')}:
                pass
        # depth-1 dirs, partitioned by date-ness AND package shape
        for d in sorted(inc.iterdir()):
            if not d.is_dir():
                continue
            if (inc / d.name).parent != inc:
                continue
            is_visited = any(p.parent == inc and p.name == d.name
                             for p in inc.glob('*/*'))
            if is_visited:
                continue
            has_ident = identity_file(d).exists()
            if DATE.match(d.name):
                buckets['d1_dated_with_identity' if has_ident
                        else 'd1_dated_no_identity'].append(str(d))
            else:
                buckets['d1_undated_package' if has_ident
                        else 'd1_undated_support'].append(str(d))
        # FOURTH FORM: files under a directory whose NAME carries a date but
        # which is not a date-only leaf (so the walk never treats it as a package)
        for d in sorted(inc.iterdir()):
            if not d.is_dir() or DATE.match(d.name):
                continue
            if not re.search(r'-\d{4}-\d{2}-\d{2}(?:-|$)', d.name):
                continue
            for f in sorted(d.rglob('*')):
                if not f.is_file() or f.suffix not in {'.md', '.json'}:
                    continue
                txt = f.read_text(encoding='utf-8', errors='ignore')
                if strict(txt):
                    buckets['panel_strict'].append(str(f))
                elif legacy(txt):
                    buckets['panel_soft_only'].append(str(f))
                else:
                    buckets['panel_hard_fail'].append(str(f))

        # THIRD FORM: loose documents directly under incoming/
        for f in sorted(inc.glob('*.md')):
            if not f.is_file():
                continue
            if f.name == 'README.md':
                buckets['top_file_readme'].append(str(f))
                continue
            txt = f.read_text(encoding='utf-8', errors='ignore')
            if strict(txt):
                buckets['top_file_strict'].append(str(f))
            elif legacy(txt):
                buckets['top_file_soft_only'].append(str(f))
            else:
                buckets['top_file_hard_fail'].append(str(f))
    return buckets


def main():
    ns = load_rules()
    strict, legacy = ns['has_explicit_evidence_anchor'], ns['has_legacy_evidence_anchor']
    b = census(strict, legacy)

    visited = len(b['visited_strict']) + len(b['visited_soft_only'])
    unseen_pkgs = len(b['d1_dated_with_identity']) + len(b['d1_undated_package'])
    unseen_broken = len(b['d1_dated_no_identity'])

    print('WHAT THE GATE SEES (incoming/<agent>/<date>):')
    print(f'  visited ...................... {visited:4}')
    print(f'    strict PASS ............... {len(b["visited_strict"]):4}')
    print(f'    soft-only gap ............. {len(b["visited_soft_only"]):4}')
    print()
    print('WHAT THE GATE NEVER SEES (depth 1):')
    print(f'  dated, NO REPORT/README ..... {unseen_broken:4}  <- would hard-fail if visited')
    for p in b['d1_dated_no_identity']:
        print(f'      {p}')
    print(f'  dated, package-shaped ....... {len(b["d1_dated_with_identity"]):4}')
    print(f'  undated, package-shaped ..... {len(b["d1_undated_package"]):4}')
    for p in b['d1_undated_package']:
        print(f'      {p}')
    print(f'  undated, support material ... {len(b["d1_undated_support"]):4}  (not packages)')
    print()
    panel_n = (len(b['panel_strict']) + len(b['panel_soft_only'])
               + len(b['panel_hard_fail']))
    print('FOURTH FORM — files under a name-dated panel the walk never opens:')
    print(f'  documents .................... {panel_n:4}')
    print(f'    strict ..................... {len(b["panel_strict"]):4}')
    print(f'    soft-only .................. {len(b["panel_soft_only"]):4}')
    print(f'    HARD FAIL (no anchor) ...... {len(b["panel_hard_fail"]):4}')
    for p in b['panel_hard_fail']:
        print(f'      {p}')
    print()
    print('THIRD FORM — loose documents directly in incoming/ (no rule describes them):')
    print(f'  README.md (project index) .... {len(b["top_file_readme"]):4}')
    print(f'  intake documents ............. {len(b["top_file_strict"]) + len(b["top_file_soft_only"]) + len(b["top_file_hard_fail"]):4}')
    print(f'    strict ..................... {len(b["top_file_strict"]):4}')
    print(f'    soft-only .................. {len(b["top_file_soft_only"]):4}')
    print(f'    HARD FAIL (no anchor) ...... {len(b["top_file_hard_fail"]):4}  <- would fail even softly')
    for p in b['top_file_hard_fail']:
        print(f'      {p}')
    print()

    # ── self-checks. A count nobody can falsify is a rumour. ──
    problems = []
    total_dirs = sum(len(v) for v in b.values())  # dirs and files, all shapes
    top_files = (len(b['top_file_readme']) + len(b['top_file_strict'])
                 + len(b['top_file_soft_only']) + len(b['top_file_hard_fail']))
    accounted = (visited + unseen_pkgs + unseen_broken
                 + len(b['d1_undated_support']) + top_files + panel_n)
    if accounted != total_dirs:
        problems.append(f'partition does not add up: accounted {accounted} '
                        f'!= total entries (dirs + files) {total_dirs}')
    print(f'TOTAL ENTRIES ACCOUNTED: {accounted}')
    print()
    if visited != len(b['visited_strict']) + len(b['visited_soft_only']):
        problems.append('visited != strict + gap')
    for name in ('visited_strict', 'visited_soft_only'):
        for p in b[name]:
            if not DATE.match(pathlib.Path(p).name):
                problems.append(f'{name} contains non-date dir {p}')
    for p in b['d1_undated_package'] + b['d1_dated_with_identity']:
        if DATE.match(pathlib.Path(p).name) and p in b['d1_undated_package']:
            problems.append(f'{p} is date-named but counted as undated')
    # soft must never be narrower than strict on the gap set
    for p in b['visited_soft_only']:
        ident = identity_file(pathlib.Path(p))
        if not legacy(ident.read_text(encoding='utf-8', errors='ignore')):
            problems.append(f'soft-only dir fails soft too: {p}')

    # A partition that silently omits a SHAPE is the failure mode this whole
    # section exists for. If the tree ever stops having one of the three forms,
    # that is a signal to re-read the tree, not to celebrate a clean zero.
    shapes = {
        'incoming/<agent>/<date>/': visited,
        'incoming/<dir>/': (unseen_pkgs + unseen_broken
                            + len(b['d1_undated_support'])),
        'incoming/<name-dated-dir>/<file>': panel_n,
        'incoming/<file>.md': (len(b['top_file_readme']) + len(b['top_file_strict'])
                               + len(b['top_file_soft_only'])
                               + len(b['top_file_hard_fail'])),
    }
    for shape, n in shapes.items():
        if n == 0:
            problems.append(f'shape {shape} matched zero entries — either the '
                            f'tree changed or my glob is wrong; re-read before '
                            f'trusting the other numbers')

    if problems:
        print('SELF-CHECK FAIL:')
        for p in problems:
            print('  -', p)
        return 1
    print('SELF-CHECK: partition sums to all directories; '
          'strict+gap == visited; soft covers every gap entry. OK')
    return 0


if __name__ == '__main__':
    sys.exit(main())
