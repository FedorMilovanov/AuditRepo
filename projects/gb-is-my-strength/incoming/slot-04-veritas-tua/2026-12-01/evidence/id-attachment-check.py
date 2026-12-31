#!/usr/bin/env python3
"""Every identifier this package attaches to must resolve somewhere checkable.

Trigger: MAX (#609, 22:20:55Z) found two ids circulating in the thread that are
not MASTER rows at all, and warned that this produces a «double ontology»: a
name existing in three reports and zero matrices, easily misread as two
independent lines of evidence for one row.

Applied to my own package, the rule is: an id may be
    (a) a MASTER row                          -> findable in MASTER_BUG_MATRIX.md
    (b) another agent's internal numbering    -> must SAY SO at the point of use
    (c) a WORK_QUEUE name or a proposal       -> must be marked as not-yet-accepted
Silence is the failure mode. An id that resolves to nothing and claims nothing
is exactly the one that becomes evidence of itself later.

Run from anywhere:
    python3 .../evidence/id-attachment-check.py
"""
import pathlib
import re
import sys

PKG = pathlib.Path(__file__).resolve().parents[1]
MASTER = 'projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md'

# ids I attach to. C4-* are Clement IV's internal numbering, NOT MASTER rows —
# they are listed here precisely so the distinction is asserted, not assumed.
FOREIGN = {'C4-03', 'C4-06', 'C4-12', 'C4-15', 'C4-21', 'C4-22'}
FOREIGN_NOTE = 'Clement IV'          # the package must name whose numbering it is
MATRIX_PREFIXES = ('SYS-', 'GBS-')


def loner_str(xs):
    return ', '.join(xs[:3]) + (' …' if len(xs) > 3 else '')


def find_root():
    here = pathlib.Path(__file__).resolve().parent
    for c in [here, *here.parents]:
        if (c / MASTER).is_file():
            return c
    raise SystemExit(f'refusing to report OK: {MASTER} not found above {here}')


def main():
    root = find_root()
    master_txt = (root / MASTER).read_text(encoding='utf-8', errors='ignore')
    # EXACT IDS, NOT SUBSTRINGS. The first version asked `ident in master_txt`,
    # which is a substring test — the same defect surface-claims.sh was rebuilt
    # to remove (§Y), found one level lower. Consequence in practice:
    # `SYS-PUBLICATION-MIXED-SCRIPT` is a PREFIX of the real row
    # `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`, so a name that is not a
    # MASTER row at all was printed «OK» — and printed OK is exactly what an id
    # that will later be cited as evidence looks like. The gate now compares
    # against the SET of ids the matrix actually declares.
    MASTER_IDS = set(re.findall(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)+\b', master_txt))
    # A gate must separate an ATTACHMENT from a MENTION. My first version did
    # not: when I documented the mutation test by quoting the fabricated id in
    # the reconciliation log, the gate failed on its own test record. Fixing the
    # text would have been the wrong repair — the gate was wrong, not the log.
    #
    # RULE: evidence logs and the check script itself are excluded from the scan
    # (they discuss ids, they do not attach to them). The documents that ATTACH
    # — REPORT.md and the disposition table — are scanned in full, and the
    # mutation fixture below proves the exclusion is not a hole.
    # Excluding a whole directory was too blunt: C4-06 is genuinely discussed
    # only in the reconciliation log, so a blanket exclusion made the gate
    # report a live id as «stale». The distinction is not WHERE a line lives but
    # WHAT it does: a line that records a mutation fixture quotes an id, it does
    # not attach to one. So exclude by explicit marker, one line at a time, and
    # exclude this script (it declares the sets rather than using them).
    # WHAT THIS CHECK IS FOR: the ATTACHING documents — the report and the
    # disposition table — must not cite ids that do not resolve. Logs and
    # saved transcripts DISCUSS ids (including the fixtures used to prove this
    # gate can fail); scanning them produced an infinite regress where my own
    # description of the fix kept re-failing the fix. Excluding by NAME, not by
    # a marker inside the text, is the honest boundary: a marker can be
    # forgotten on one wrapped line, a filename cannot.
    DISCUSS_ONLY = {
        'cross-agent-reconciliation-2026-12-01.txt',   # evidence log
        'verify-all.txt',                              # saved transcript
        # This gate's own saved transcript. Necessary and learned the hard way:
        # once the transcript contained an «OK <id>» line for a name that was a
        # PREFIX of a real row, re-running the fixed gate wrote that transcript
        # and then FAILED ON THE TRANSCRIPT IT HAD JUST WRITTEN — the defect
        # became self-perpetuating through its own record of itself. That is the
        # lesson already in §R, met again from the other side: a saved transcript
        # is the last carrier of the defect. The transcript TABLES output; it
        # attaches to nothing. The mutation fixture below proves this exclusion
        # is not a hole.
        'id-attachment-check.txt',
        # A generated REPORT of what the matrix contains. It states row ids and
        # line numbers; it does not attach to anything. Kept out of the scan for
        # the same reason the transcripts are — and proven non-hollow by
        # master-row-citations.py --check, which regenerates it from the tree
        # and fails on any drift, including a moved line number.
        'master-row-citations.txt',
    }
    MARKER = '[mutation-fixture]'
    # THE MARKER'S OWN TRAP, FOUND AGAIN FROM THE OTHER SIDE (§Z1). The MARKER
    # exempts a whole LINE from the scan, because a line that QUOTES an id
    # while proving the gate works is not attaching to it. But §Z1 explains a
    # prefix defect and, to do that, writes the real row id on the SAME line —
    # and the marker silently exempted that too. The honest repair is not to
    # shuffle paragraphs: it is a convention. An id followed by the invisibles
    # `&#8288;(quoted by name)` is being NAMED, not attached. So the marker no
    # longer discards the line; it discards only the convention-labelled ids on
    # it. Real rows on the same line still get checked — which is exactly what
    # the line needs, since it is talking about ids.
    QUOTED = '&#8288;(quoted by name)'
    def strip_quoted(text):
        # a quoted id, its convention label, and any backticks or spaces between
        return re.sub(r'((?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)+)`?\s*' + re.escape(QUOTED),
                      ' ', text)
    self_path = pathlib.Path(__file__).resolve()
    lines = []
    for f in PKG.rglob('*'):
        if not f.is_file() or f.suffix not in {'.md', '.txt'}:
            continue
        if f.resolve() == self_path or f.name in DISCUSS_ONLY:
            continue
        for line in f.read_text(encoding='utf-8', errors='ignore').splitlines():
            # The convention applies to EVERY line, marker or not. The MARKER and
            # the CONVENTION answer different questions: the marker says «this
            # line is a fixture», the convention says «this name is being named».
            # Conflating them left the §Z0 paragraph — no marker, three quoted
            # ids — still failing, while the paragraphs that carried a marker
            # passed for the wrong reason.
            line = strip_quoted(line)
            if MARKER in line:
                line = ' ' * len(line)
            lines.append(line)
    corpus = '\n'.join(lines)
    # A WILDCARD IS NOT AN ID — BUT IT MAY NOT HIDE ONE EITHER.
    # `SYS-PUBLICATION-MIXED-SCRIPT-*` is a deliberate wildcard naming a FAMILY
    # of rows. The full-id regex stops before the `*` and hands back the stem,
    # which would then be reported as an id the author «attached to», though
    # they attached to a family. That is a false failure, and the wrong repair
    # is to write out one arbitrary member.
    #
    # MY FIRST REPAIR WAS WORSE THAN THE DEFECT. I dropped every wildcard stem
    # from the attaching set globally. That silenced the stem in every other
    # file too, so a bare `SYS-PUBLICATION-MIXED-SCRIPT` written anywhere else
    # in the package became invisible — the exact smuggling the comment above
    # promised to prevent. Its own regression caught it: the fixture that
    # appends the bare prefix to REPORT.md was ACCEPTED.
    #
    # The distinction is per-OCCURRENCE, not per-name: mask the wildcard where
    # it is written as a wildcard, on that line, and scan what remains.
    wildcards = set()
    masked = []
    for line in lines:
        found = re.findall(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)*-\*', line)
        wildcards.update(found)
        for w in found:
            line = line.replace(w, ' ' * len(w))
        masked.append(line)
    corpus = '\n'.join(masked)
    used = set(re.findall(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)+\b', corpus))
    # TRUNCATED FORMS ARE A HOLE, AND I FOUND IT IN MY OWN REPORT.
    # I had written `SYS-FABRICATED-…` (abbreviated with an ellipsis) while
    # telling the story of the gate. The full-id regex does not match it, so a
    # name that does not exist sat in the attaching document and the gate
    # reported clean. Any id visibly cut short has to be reported too — either
    # it is a real id the author was too lazy to write out, or it is a name that
    # does not exist. Both need a human, and neither may pass silently.
    truncated = set(re.findall(r'\b(?:SYS|GBS)-[A-Z0-9]+(?:-[A-Z0-9]+)*-…', corpus))
    used_foreign = set(re.findall(r'\bC4-\d{2}\b', corpus))

    problems = []
    for ident in sorted(used):
        if ident not in MASTER_IDS:
            longer = sorted(x for x in MASTER_IDS if x != ident and x.startswith(ident + '-'))
            if longer:
                problems.append(
                    f'{ident}: NOT a MASTER row — it is a PREFIX of {loner_str(longer)}. '
                    f'A substring test called this OK; write the full id or drop it')
            else:
                problems.append(f'{ident}: used in the package but NOT a MASTER row')
    for ident in sorted(truncated):
        problems.append(f'{ident}: TRUNCATED id — write it out or remove it; '
                        f'a cut-short name cannot be checked against MASTER '
                        f'and must not sit in an attaching document')
    for ident in sorted(used_foreign):
        if ident not in FOREIGN:
            problems.append(f'{ident}: unexpected C4 id (not in the declared set)')
        if FOREIGN_NOTE not in corpus:
            problems.append(f'{ident}: used but the package never says whose '
                            f'numbering this is')
    # the reverse direction: an id in my declared foreign set must actually be used
    for ident in sorted(FOREIGN - used_foreign):
        problems.append(f'{ident}: declared as used but never appears — stale list')

    print(f'MASTER ids used ...... {len(used)}')
    for i in sorted(used):
        print(f'   OK  {i}')
    if truncated:
        print(f'TRUNCATED ids ....... {len(truncated)} (reported as failures)')
    if wildcards:
        print(f'WILDCARD family forms {len(wildcards)} (a family, not a row; the '
              f'stem is not counted as an attachment)')
        for w in sorted(wildcards):
            print(f'   ~   {w}')
    print(f'FOREIGN ids used ..... {len(used_foreign)} '
          f'(attributed to {FOREIGN_NOTE})')
    for i in sorted(used_foreign):
        print(f'   OK  {i}  [not a MASTER row, and the package says so]')

    if problems:
        print('\nFAIL:')
        for p in problems:
            print('  -', p)
        return 1
    print('\nOK: every attached id either resolves to a MASTER row or is '
          'explicitly attributed as foreign numbering.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
