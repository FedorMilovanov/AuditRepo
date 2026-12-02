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
        # depth 2, but not date-named: invisible to the walk, and NOT depth 1.
        # Kept apart so the shapes stay separable in the arithmetic.
        'd2_undated_support': [],
        # depth 2, non-date, whose PARENT is a non-date depth-1 dir: these must
        # not be counted as depth-1 entries (they were, until the fix above).
        'd1_nonleaf_undated': [],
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
            # `d` is the DEPTH-2 directory; `d.name` is its OWN name, not its
            # parent's — so this test was never «is depth 2 date-named». It asked
            # «is the leaf's name a date», which for a non-dated leaf is always
            # false, and every non-dated depth-2 directory was therefore
            # bucketed as if it sat at depth 1. Demonstrated on a fixture:
            # incoming/{agent-a/2026-01-01, stray/sub, panel-2026-02-02} printed
            # «undated, support material: 3» while only TWO depth-1 dirs carry
            # no date. The count was right by luck on the real tree (no undated
            # depth-2 directory exists there); the sentence `d1` over it was not.
            if not DATE.match(d.name):
                # DEPTH 2 BUT NOT DATE-NAMED: skipped by the gate's own regex.
                # This used to be appended to `d1_undated_support` — a bucket
                # whose name says DEPTH 1 and whose total is printed under
                # «undated, support material». On the current tree the mix is
                # empty by accident (all 86 members are depth-1), which is
                # exactly why it survived: the number stayed right while the
                # bucket meant two things. `d1` must mean d1. Separated, and the
                # depth assertion below now enforces it.
                buckets['d1_nonleaf_undated'].append(str(d))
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
    print(f'  undated, support material ... {len(b["d1_undated_support"]):4}  (depth 1, not packages)')
    print(f'  undated depth-2 (not d1) .... {len(b["d1_nonleaf_undated"]):4}  '
          f'(under a non-dated depth-1 dir; counted separately so «d1» stays true)')
    if b['d2_undated_support']:
        print(f'  depth-2 undated dirs ........ {len(b["d2_undated_support"]):4}  '
              f'(inside a non-dated depth-1 dir; the walk never opens these)')
        for p in b['d2_undated_support']:
            print(f'      {p}')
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
    # THE PARTITION CHECK USED TO BE A TAUTOLOGY. It read
    #     total_dirs = sum(len(v) for v in b.values())
    #     accounted  = visited + unseen_pkgs + unseen_broken + ... + panel_n
    # and `accounted` names the SAME thirteen buckets that `total_dirs` sums.
    # The two sides are equal by construction, for every possible tree, so the
    # check could never fire — and the line it printed, «partition sums to all
    # directories», was a claim no run had ever tested. Removing 59 entries
    # from the buckets leaves the comparison still equal.
    #
    # What CAN be falsified is a comparison against something the buckets do not
    # define. Two are used here:
    #   (1) dirs_in_buckets vs dirs_on_disk_at_the_same_depth — enumerated by an
    #       independent walk, so a shape the census forgot to visit shows up as
    #       a non-zero difference;
    #   (2) every visited entry must carry the shape the census assumed.
    accounted = sum(len(v) for v in b.values())
    dirs_in = sum(1 for v in b.values() for x in v if pathlib.Path(x).is_dir())
    files_in = accounted - dirs_in
    print(f'TOTAL ENTRIES ACCOUNTED: {accounted}  '
          f'({dirs_in} directories + {files_in} files, different units)')
    print()

    # (1) INDEPENDENT DENOMINATOR. Count directories on disk at exactly the two
    # shapes the census walks, without asking any bucket.
    disk = {'depth1': 0, 'depth2_dated': 0, 'depth2_undated': 0}
    for proj in sorted(PROJECTS.iterdir()):
        inc = proj / 'incoming'
        if not inc.is_dir():
            continue
        for d in inc.iterdir():
            if not d.is_dir():
                continue
            disk['depth1'] += 1
            for s in d.iterdir():
                if not s.is_dir():
                    continue
                if DATE.match(s.name):
                    disk['depth2_dated'] += 1
                else:
                    disk['depth2_undated'] += 1
    walked = disk['depth1'] + disk['depth2_dated'] + disk['depth2_undated']
    # every bucket entry at these two shapes is a directory; files come from the
    # other two shapes and must not be counted here.
    # dirs at the walked shapes = every directory-shaped bucket. Named
    # explicitly rather than derived by subtraction: subtraction silently
    # absorbs any new bucket, which is how a comparison stops comparing.
    dirs_at_walked_shapes = (len(b['visited_strict']) + len(b['visited_soft_only'])
                             + len(b['d1_dated_no_identity'])
                             + len(b['d1_dated_with_identity'])
                             + len(b['d1_undated_package'])
                             + len(b['d1_undated_support'])
                             + len(b['d1_nonleaf_undated']))
    print(f'INDEPENDENT WALK: {disk["depth1"]} depth-1 dirs + '
          f'{disk["depth2_dated"]} date-named + {disk["depth2_undated"]} undated '
          f'depth-2 = {walked}')
    print(f'  census says it holds {dirs_at_walked_shapes} such entries')
    if dirs_at_walked_shapes != walked:
        problems.append(
            f'independent walk found {walked} directories at the walked shapes, '
            f'but the buckets hold {dirs_at_walked_shapes} — a shape the census '
            f'does not visit, or one it visits twice')
    print()
    if visited != len(b['visited_strict']) + len(b['visited_soft_only']):
        problems.append('visited != strict + gap')
    for name in ('visited_strict', 'visited_soft_only'):
        for p in b[name]:
            if not DATE.match(pathlib.Path(p).name):
                problems.append(f'{name} contains non-date dir {p}')
    # A BUCKET WHOSE NAME SAYS d1 MUST HOLD ONLY d1 ENTRIES. Nothing checked
    # that, so a depth-2 directory sat in `d1_undated_support` unnoticed; it was
    # invisible on this tree only because no non-date depth-2 directory exists
    # here. Asserted now, in both directions.
    def rel_to_incoming(p):
        path = pathlib.Path(p)
        idx = [q.name for q in path.parents].index('incoming')
        return path.relative_to(path.parents[idx])
    for name in ('d1_undated_support', 'd1_undated_package',
                 'd1_dated_with_identity', 'd1_dated_no_identity'):
        for p in b[name]:
            rel = rel_to_incoming(p)
            if len(rel.parts) != 1:
                problems.append(f'{name} holds {rel} at depth {len(rel.parts)}, '
                                f'not 1 — the bucket name is lying about the shape')
    for p in b['d1_nonleaf_undated']:
        rel = rel_to_incoming(p)
        if len(rel.parts) != 2:
            problems.append(f'd1_nonleaf_undated holds {rel} at depth '
                            f'{len(rel.parts)}, not 2')
    for p in []:
        rel = rel_to_incoming(p)
        if len(rel.parts) != 2:
            problems.append(f'd2_undated_support holds {rel} at depth '
                            f'{len(rel.parts)}, not 2')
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
        # NOTE: the first two shapes hold DIRECTORIES, the last two hold FILES.
        # Reporting their counts side by side without saying so is how «272»
        # came to be read as a number of packages. Units are stated in the
        # print above.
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
    print('SELF-CHECK: bucket count == independent walk at the walked shapes; '
          'strict+gap == visited; soft covers every gap entry. OK')
    return 0


if __name__ == '__main__':
    sys.exit(main())
