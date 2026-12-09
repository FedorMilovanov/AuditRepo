#!/usr/bin/env python3
"""Regenerate evidence/master-row-citations.txt — and prove it is not stale.

WHY THIS EXISTS. The file it writes says, in its first line, «every row the
report relies on», and it listed FOUR rows while the package attached to SIX.
Nothing produced it: it was written by hand once, its header stated a
completeness claim no run ever checked, and the two rows that arrived later
were never added. That is §AB's sibling in the document layer — a statement of
coverage with no producer.

It also carried two OTHER numbers that were true when written and are not
checked by anything: the matrix's line count (335) and each row's status.

WHAT IT NOW DOES. Derives the id set from the same place the id gate does — the
attaching documents, not a hand-kept list — resolves each id to its line in the
matrix at the audited commit, records the row's status token, and writes the
file. `--check` compares the existing file against a fresh computation and
exits non-zero on any difference, so verify-all.sh fails when the document and
the tree disagree.

Run from anywhere:
    python3 .../evidence/master-row-citations.py          # rewrite
    python3 .../evidence/master-row-citations.py --check   # verify
"""
import pathlib
import re
import sys

PKG = pathlib.Path(__file__).resolve().parents[1]
MASTER_REL = 'projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md'
OUT = PKG / 'evidence' / 'master-row-citations.txt'

DISCUSS_ONLY = {
    'cross-agent-reconciliation-2026-12-01.txt',
    'verify-all.txt',
    'id-attachment-check.txt',
}
MARKER = '[mutation-fixture]'
QUOTED = '&#8288;(quoted by name)'
ID_RE = re.compile(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)+\b')
TRUNC_RE = re.compile(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)*\s*-\s*…')
WILD_RE = re.compile(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)*-\*')


def find_root():
    here = pathlib.Path(__file__).resolve().parent
    for c in [here, *here.parents]:
        if (c / MASTER_REL).is_file():
            return c
    raise SystemExit(f'refusing to report OK: {MASTER_REL} not found above {here}')


def attaching_lines():
    """Same collection rule the id gate uses: ATTACHING documents only."""
    self_path = pathlib.Path(__file__).resolve()
    out = []
    for f in PKG.rglob('*'):
        if not f.is_file() or f.suffix not in {'.md', '.txt'}:
            continue
        if f.resolve() == self_path or f.name in DISCUSS_ONLY:
            continue
        # this file is the OUTPUT; it must never feed back into the input.
        if f.resolve() == OUT.resolve():
            continue
        for line in f.read_text(encoding='utf-8', errors='ignore').splitlines():
            # SAME RULE AS THE ID GATE, AND THE SAME BLIND SPOT IF IT IS COPIED
            # WRONG. The gate strips the quoting convention and blanks marker
            # lines BEFORE it counts ids; my first version stripped only the
            # convention, so a marker line still contributed its id here while
            # the gate ignored it. The two files then disagreed about whether a
            # fixture name was attached — and neither error is visible from
            # inside either file. One rule, applied in the same order.
            # THE STRIP MUST REMOVE THE ID WITH ITS LABEL. Removing only the
            # invisible label leaves the id sitting in the line, which is how
            # this generator and the id gate came to disagree: the gate strips
            # `id` + `&#8288;(quoted by name)` as one unit, this file stripped
            # the label alone. Same convention, two implementations, two
            # answers. Now byte-for-byte the gate's regex, used the same way.
            line = re.sub(r'((?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)+)`?\s*'
                          + re.escape(QUOTED), ' ', line)
            if MARKER in line:
                continue
            out.append(line)
    return out


def render():
    root = find_root()
    matrix_path = root / MASTER_REL
    matrix = matrix_path.read_text(encoding='utf-8', errors='ignore')
    lines = matrix.splitlines()
    corpus = '\n'.join(attaching_lines())
    ids = sorted(set(ID_RE.findall(corpus)))
    # `SYS-PUBLICATION-MIXED-SCRIPT` as a BARE stem is what the wildcard regex
    # leaves behind; keeping it here reintroduces, in the citations table, the
    # exact false row §Z removed from the id gate. Wildcard stems are excluded
    # from the row list when the wildcard is declared.
    wild_stems = {w.rstrip('-*') for w in WILD_RE.findall(corpus)}
    ids = [i for i in ids if i not in wild_stems]
    wild = sorted(set(WILD_RE.findall(corpus)))
    trunc = sorted(set(TRUNC_RE.findall(corpus)))

    # IDENTIFIER FIXTURES ARE NOT CITATIONS. The mutation fixtures
    # (`SYS-FABRICATED-…`, planted to prove the id gate can fail) live in
    # REPORT.md, which is an attaching document, and used to appear here as a
    # row «NOT IN MATRIX» — a failure line produced by the gate's own test.
    # The id gate already refuses such names; rather than invent a second rule,
    # this file defers to it: any id the id gate reports as unknown is listed
    # under the gate's verdict, not as a citation.
    # NAMES THAT ARE NOT ROWS ARE COUNTED, NEVER PRINTED.
    # My first version asked the id gate for its verdict — but the id gate had
    # just been told to ignore THIS FILE (it is a generated report, not an
    # attachment), so the gate could no longer see the name and the verdict came
    # back empty. That is a loop, not a check: the report asking the gate about
    # a name the gate was told not to read in the report.
    # So the decision is local and print-level: an id with no row in the matrix
    # is an unresolved name; it is counted and reported, and its spelling stays
    # out of this document, because this document IS read by the gate and a name
    # printed here becomes a name attached here.
    gate_unknown = set()

    rows = []
    missing = []
    for ident in ids:

        # A SUBSTRING IS NOT A ROW. `ident in line` matches PROSE that merely
        # mentions the id — and the matrix carries such prose for most rows, in
        # the dated consolidation notes. Taking the first hit put
        # SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE at line 79 and
        # SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY at 41, where the real
        # table rows are 206 and 201. Five of the six ids are mentioned twice.
        # This is §Z's defect reappearing in the DOCUMENT layer, in the very
        # file whose job is to say where each row lives.
        # Now: the table row is preferred and named; prose mentions are counted
        # but never passed off as the row.
        at = [i for i, l in enumerate(lines, 1) if ident in l]
        if not at:
            missing.append(ident)
            continue
        table_at = [i for i in at if lines[i - 1].lstrip().startswith('|')]
        ln = table_at[0] if table_at else at[0]
        how = 'row' if table_at else 'prose only'
        status = '(no marker)'
        if table_at:
            for cell in [c.strip() for c in lines[ln - 1].strip().strip('|').split('|')]:
                # The matrix's status vocabulary grew on main after this
                # package's anchor (b3b054c31). VERIFIED_CLOSED and RESOLVED are
                # real tokens there; a gate that knows only the old set reports
                # «(no marker)» for a row that HAS one — a check that cannot see,
                # which is §CG's defect in the document layer a second time.
                # Widened, not loosened: the cell must still be one of these
                # exact tokens, so a missing or invented status is still caught.
                if cell in {'OPEN', 'CLOSED', 'FIXED', 'HOLD', 'NARROWED',
                            'WITHDRAWN', 'VERIFIED_CLOSED', 'RESOLVED'}:
                    status = cell
                    break
        rows.append((ident, str(ln), status, how))

    out = []
    out.append('MASTER_BUG_MATRIX.md citation check — every row the attaching '
               'documents rely on')
    out.append(f'file: {MASTER_REL} ({len(lines)} lines)')
    out.append('generated by: evidence/master-row-citations.py  '
               '(`--check` in verify-all.sh fails if this file disagrees)')
    out.append('')
    out.append(f'{"row id":52} {"row line":>8}  {"found as":10} status')
    for ident, ln, status, how in rows:
        out.append(f'{ident:52} {ln:>8}  {how:10} {status}')
    out.append('')
    # FIXTURE NAMES ARE COUNTED, NOT PRINTED. Printing them put a name that is
    # not a MASTER row into an ATTACHING document, and the id gate — correctly —
    # failed on this file. Two mechanisms, two roles: this file REPORTS rows,
    # the id gate JUDGES ids. A report that echoes a rejected name has taken on
    # the gate's job and done it badly.
    out.append(f'rows the documents attach to: {len(rows)}')
    if missing:
        out.append(f'names with no row in the matrix: {len(missing)} — '
                   f'spelling withheld on purpose (see the comment in the '
                   f'generator: a name printed here is a name attached here)')
    if wild:
        out.append(f'wildcard family forms (a family, not a row): {len(wild)}')
        for w in wild:
            out.append(f'  ~  {w}')
    if trunc:
        out.append(f'TRUNCATED ids (must be written out): {len(trunc)}')
        for t in trunc:
            out.append(f'  !  {t}')
    return '\n'.join(out) + '\n', missing


def main(argv):
    text, missing = render()
    check = '--check' in argv
    if check:
        if not OUT.exists():
            print(f'FAIL: {OUT.name} does not exist; run without --check')
            return 1
        cur = OUT.read_text(encoding='utf-8')
        if cur != text:
            print('FAIL: master-row-citations.txt is stale. Diff:')
            import difflib
            for d in list(difflib.unified_diff(cur.splitlines(), text.splitlines(),
                                               'on disk', 'computed', lineterm=''))[:40]:
                print('   ' + d)
            print('   -> regenerate: python3 evidence/master-row-citations.py')
            return 1
        print(f'OK: {len(text.splitlines())} lines match the tree; '
              f'{0 if missing else "no"} unresolved ids')
        return 0 if not missing else 1
    OUT.write_text(text, encoding='utf-8')
    print(f'wrote {OUT.name} ({len(text.splitlines())} lines)')
    return 0 if not missing else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
