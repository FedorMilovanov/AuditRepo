#!/usr/bin/env python3
"""§AO — a gate that says «passed» after checking zero things.

§AD: emptiness must fail. It was applied to *instruments* (a census with no
scripts, a manifest with no files). This is the same defect in *content*, and it
is in the shipped chain: `mdx:structure:audit` runs inside
`validate:static-publication`, which runs inside `ci:check`.

`scripts/mdx-structure-audit.js` collects

    const mdxFiles = fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith('.mdx'));

and, when that list is empty, prints

    ✅ MDX structure audit passed — 0 errors, 0 warnings
    Checked 0 MDX files, 0 errors, 0 warnings

and exits 0. The file HAS a self-check — `assertStructureScopeContract()` — but it
tests the regexes, not the collection: it feeds a synthetic string to
`footnoteGlue.test()` and asserts the pattern still matches. It never asserts
that `mdxFiles` is non-empty. So the guard certifies the rule while the subject
of the rule is absent.

Reproduced on a full `git archive HEAD` copy of the audited tree:

    faithful copy              -> exit 0, checks 70 files
    every .mdx deleted         -> exit 0, «passed», checks 0 files
    the directory DELETED      -> exit 1, ENOENT from readdirSync
    one real defect inserted   -> exit 0, the defect is a WARNING and the chain
                                  runs without --strict

A SECOND defect lives in the same file, found by needing a control for the first.
One of its two ERROR-class rules is `/\bмін\b/`, and in JavaScript `\b` is
defined on [A-Za-z0-9_]: there is no word boundary between a space and a
Cyrillic letter, so the rule cannot match the word it names. Inserted into a real
file, «мін» is counted 0 times. Its sibling `/Спердген/` — a plain literal — fires
and exits 1. One of the two error rules is decoration.

The missing-directory state does fail, but by crashing in readdirSync: a stack
trace is not a verdict, and it is the only state that produces any signal at all.

Exit: 0 = every arm reproduced; 1 = it did not; 2 = refused.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile

GATE = 'scripts/mdx-structure-audit.js'
CONTENT = 'src/content/articles'

# TWO defects, because the gate has two ERROR-class rules and I must know that
# each one works before I can say a corpus is clean.
#   Спердген  — /Спердген/      plain literal, expected LIVE
#   мін       — /\bмін\b/      expected DEAD: in JavaScript \b is defined on
#                                [A-Za-z0-9_], so it never matches between a space
#                                and a Cyrillic letter. Verified separately below.
# My first control used footnote glue, which the gate classifies as a WARNING,
# so the arm passed whether or not anything was detected.
LIVE_DEFECT = '---\ntitle: x\n---\n\nТекст про Спердген здесь.\n'
DEAD_DEFECT = '---\ntitle: x\n---\n\nТекст с мін в середине.\n'


def faithful_copy():
    dest = tempfile.mkdtemp(prefix='ao-tree-')
    proc = subprocess.run('git archive HEAD | tar -x -C "$DEST"', shell=True,
                          env=dict(os.environ, DEST=os.path.abspath(dest)),
                          capture_output=True, text=True)
    if proc.returncode != 0:
        shutil.rmtree(dest, ignore_errors=True)
        return None, proc.stderr[:200]
    return dest, None


def failed_count(out):
    m = re.search(r'Checked \d+ MDX files, (\d+) errors', out)
    return int(m.group(1)) if m else -1


def run(cwd):
    proc = subprocess.run(['node', GATE], cwd=cwd, capture_output=True,
                          text=True, timeout=300)
    out = proc.stdout + proc.stderr
    m = re.search(r'Checked (\d+) MDX files', out)
    passed = 'passed' in out
    return proc.returncode, int(m.group(1)) if m else None, passed, out


def main(argv):
    if not os.path.isfile(GATE) or not os.path.isdir(CONTENT):
        print('REFUSED: run from the Product root (no %s or %s).' % (GATE, CONTENT))
        return 2

    print('== does the gate have a zero-input guard? ==')
    src = open(GATE, encoding='utf-8').read()
    guards = re.findall(r'(mdxFiles\.length\s*===?\s*0|!mdxFiles\.length|'
                        r'if\s*\(!\s*mdxFiles)', src)
    print('   mdxFiles emptiness check in source: %s' % (guards or 'NONE'))
    print('   self-check present: %s (it tests the REGEX, not the collection)'
          % ('assertStructureScopeContract()' if 'assertStructureScopeContract' in src else 'none'))

    dest, err = faithful_copy()
    if dest is None:
        print('REFUSED: could not extract the tree: %s' % err)
        return 2
    try:
        rc0, n0, p0, _ = run(dest)
        print()
        print('== ARM A: baseline on the faithful copy ==')
        print('   exit %d | files checked %s | says «passed» %s' % (rc0, n0, p0))
        if rc0 != 0 or not n0:
            print('REFUSED: the gate is not green on a faithful copy — a later green')
            print('  would not be about emptiness.')
            return 2

        for name in os.listdir(os.path.join(dest, CONTENT)):
            path = os.path.join(dest, CONTENT, name)
            if os.path.isfile(path) and name.endswith('.mdx'):
                os.remove(path)
        rcB, nB, pB, outB = run(dest)
        print()
        print('== ARM B: every .mdx deleted, directory intact ==')
        print('   exit %d | files checked %s | says «passed» %s' % (rcB, nB, pB))
        for line in outB.strip().splitlines():
            if 'passed' in line or 'Checked' in line:
                print('   | %s' % line.strip())

        shutil.rmtree(os.path.join(dest, CONTENT))
        rcC, nC, pC, outC = run(dest)
        first = [l for l in outC.strip().splitlines() if l.strip()][:2]
        print()
        print('== ARM C: the directory itself deleted ==')
        print('   exit %d (crashes, and the crash is the only thing that stops it)'
              % rcC)
        for line in first:
            print('   | %s' % line.strip()[:100])

        os.makedirs(os.path.join(dest, CONTENT), exist_ok=True)
        # D: the ERROR rule whose regex is a plain literal must still fire
        with open(os.path.join(dest, CONTENT, 'live.mdx'), 'w', encoding='utf-8') as fh:
            fh.write(LIVE_DEFECT)
        rcD, nD, pD, outD = run(dest)
        live_hits = failed_count(outD)
        print()
        print('== ARM D: control — an ERROR-class defect whose regex is a literal ==')
        print('   exit %d | %s' % (rcD, [l for l in outD.splitlines() if 'Checked' in l][0].strip()))
        if live_hits > 0 and rcD == 1:
            print('   it is counted, and the gate exits 1 — this half works')
        else:
            print('   CONTROL FAILED: a literal ERROR rule did not fire')

        # E: the ERROR rule whose regex uses \b on Cyrillic must be dead
        os.remove(os.path.join(dest, CONTENT, 'live.mdx'))
        with open(os.path.join(dest, CONTENT, 'dead.mdx'), 'w', encoding='utf-8') as fh:
            fh.write(DEAD_DEFECT)
        rcE, nE, pE, outE = run(dest)
        dead_hits = failed_count(outE)
        print()
        print('== ARM E: the same, for the rule that uses \\b on a Cyrillic word ==')
        print('   exit %d | %s' % (rcE, [l for l in outE.splitlines() if 'Checked' in l][0].strip()))
        print('   «мін» inserted, counted as an error: %d  <- the rule cannot match' % dead_hits)
    finally:
        shutil.rmtree(dest, ignore_errors=True)

    ok = (rc0 == 0 and rcB == 0 and pB and nB == 0 and rcC != 0 and guards == []
          and live_hits > 0 and rcD == 1 and dead_hits == 0)
    print()
    if ok:
        print('VERDICT, in three parts:')
        print('  1. with the article corpus empty the gate prints «passed», checks 0')
        print('     files and exits 0 — inside ci:check. Its own self-check validates')
        print('     the REGEX, so it certifies the rule while its subject is gone.')
        print('  2. the gate fails on an error it can see (arm D, exit 1) — so the')
        print('     empty-corpus pass is not an exit-code accident, it is the absence')
        print('     of any check that there was something to examine.')
        print('  3. the rule for «мін» cannot fire at all: \\b is ASCII-only in')
        print('     JavaScript, so /\\bмін\\b/ needs a boundary that Cyrillic never')
        print('     provides. One of the two error rules is decoration.')
    else:
        print('MISMATCH: baseline %d/%s · empty %d/%s/%s · missing-dir %d · guards %s'
              % (rc0, n0, rcB, nB, pB, rcC, guards))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
