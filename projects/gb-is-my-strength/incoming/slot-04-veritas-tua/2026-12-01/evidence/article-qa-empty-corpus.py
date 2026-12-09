#!/usr/bin/env python3
"""§AO — a content gate that passes when the content is gone.

§AD said: emptiness must fail. It was applied to INSTRUMENTS (a census with no
scripts, a manifest with no files). This wave applies it to CONTENT.

`scripts/article-qa.js` is the content-quality gate: guillemet balance, tooltip
well-formedness, mixed-script homoglyphs, block nesting. It is in `ci:check`
through `validate:static-publication`. Its name promises an article check and
its output promises a count — «Scanned N article files».

Measured on a faithful copy of the whole tree:

    delete every *.mdx under src/        -> exit 0   «Scanned 110 article files»
    delete only the components (astro)   -> exit 1   (the semantic manifest throws)
    delete ALL three scan roots          -> exit 0   «Scanned 0 article files.  0 error(s)»

The second line is why this is a finding and not a curiosity. Deleting the
components DOES fail — but it fails by accident: the semantic-manifest audit
reads one specific .astro file and throws ENOENT. The actual article loop has no
opinion about having no articles. When the semantic audit is absent from the
tree (as it was in the first copy I tried), nothing fails at all.

So the gate's green is guaranteed by an unrelated side effect, not by the
content checks it advertises. The moment that side effect disappears — a
refactor, a moved file — the gate reports success over an empty corpus.

Three arms:
  A  the article corpus (every .mdx) deleted from a faithful copy  -> still 0
  B  the components that trigger the ENOENT also deleted           -> 0, «Scanned 0»
  C  the surviving guard identified: the semantic manifest, not the article loop

Exit: 0 = every arm reproduced the report; 1 = it did not; 2 = refused.
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

GATE = 'scripts/article-qa.js'
SCAN_ROOTS = ('src/content/articles',
              'src/components/baptisty-rossii',
              'src/components/article-pilots')


def faithful_copy():
    dest = tempfile.mkdtemp(prefix='ao-tree-')
    proc = subprocess.run('git archive HEAD | tar -x -C "$DEST"', shell=True,
                          env=dict(os.environ, DEST=os.path.abspath(dest)),
                          capture_output=True, text=True)
    if proc.returncode != 0:
        shutil.rmtree(dest, ignore_errors=True)
        return None, proc.stderr[:200]
    return dest, None


def run_gate(cwd):
    proc = subprocess.run(['node', GATE], cwd=cwd, capture_output=True,
                          text=True, timeout=300)
    out = proc.stdout + proc.stderr
    m = re.search(r'Scanned (\d+) article files', out)
    scanned = int(m.group(1)) if m else None
    errs = re.search(r'(\d+) error\(s\)', out)
    return proc.returncode, scanned, int(errs.group(1)) if errs else None, out


def main(argv):
    if not os.path.isfile(GATE):
        print('REFUSED: run from the Product root (no %s).' % GATE)
        return 2

    dest, err = faithful_copy()
    if dest is None:
        print('REFUSED: could not extract the tree: %s' % err)
        return 2
    try:
        rc0, n0, e0, out0 = run_gate(dest)
        print('== baseline on the faithful copy ==')
        print('   exit %d | scanned %s | errors %s' % (rc0, n0, e0))
        if rc0 != 0:
            print('REFUSED: the gate is not green on a faithful copy of the tree —')
            print('  a later green would not be about emptiness.')
            print(out0[-600:])
            return 2

        mdx = sorted(glob.glob(os.path.join(dest, 'src/**/*.mdx'), recursive=True))
        for path in mdx:
            os.remove(path)
        rcA, nA, eA, outA = run_gate(dest)
        print()
        print('== ARM A: every .mdx deleted (%d files) ==' % len(mdx))
        print('   exit %d | scanned %s | errors %s' % (rcA, nA, eA))
        print('   the count fell from %s to %s and the verdict did not move'
              % (n0, nA))

        # ARM B: delete the components too, so the ENOENT side-effect goes away
        for root in SCAN_ROOTS:
            shutil.rmtree(os.path.join(dest, root), ignore_errors=True)
            os.makedirs(os.path.join(dest, root), exist_ok=True)
        rcB, nB, eB, outB = run_gate(dest)
        print()
        print('== ARM B: all three scan roots emptied ==')
        print('   exit %d | scanned %s | errors %s' % (rcB, nB, eB))
        # what the gate says about itself in that state
        tail = [l for l in outB.strip().splitlines() if l.strip()][-3:]
        for line in tail:
            print('   | %s' % line)

        # ARM C: which guard actually fires when a root is missing?
        guard = None
        if re.search(r'accepted-semantic-manifest', outB):
            guard = 'accepted-semantic-manifest (ENOENT on a specific .astro)'
        print()
        print('== ARM C: what keeps the gate honest when a root is missing ==')
        print('   surviving guard: %s' % (guard or 'nothing'))
        print('   the article loop itself: no zero-input guard '
              '(grep: %s)' % ('none' if 'files.length' not in open(GATE).read() else 'present'))
    finally:
        shutil.rmtree(dest, ignore_errors=True)

    ok = (rcA == 0 and nA is not None and nA < n0 and rcB == 0 and nB == 0
          and guard is not None)
    print()
    if ok:
        print('VERDICT: article-qa passes with the article corpus deleted. Its green')
        print('  rests on a side-effect of an unrelated audit, not on the article rules')
        print('  it advertises; on its own, «Scanned 0 article files / 0 error(s)» is a')
        print('  pass, and §AD applies to content exactly as it applies to instruments.')
    else:
        print('MISMATCH: A exit %d (%s files) · B exit %d (%s files) · guard %s'
              % (rcA, nA, rcB, nB, guard))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
