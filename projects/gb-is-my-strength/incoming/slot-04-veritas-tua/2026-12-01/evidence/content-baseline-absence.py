#!/usr/bin/env python3
"""§AK — a gate that passes when it has nothing to compare against.

REPORT.md's §D-4 and the whole content-baseline lane rest on
`scripts/check-public-content-baseline.js` (npm `content:guard`), which is part
of `ci:check`. Reading it is enough to suspect the defect; this runs it.

The question is not «does it fail». It is the one §AD asks of documents, asked
of a gate:

    what does it do when its BASELINE FILE IS ABSENT?

A checker with no reference point has two honest moves: refuse (§AD), or fail
loudly. It must not manufacture the reference point and then compare against it,
because that comparison always succeeds.

Usage (from anywhere; it makes its own scratch copy and never writes Product):

    python3 content-baseline-absence.py [--product /home/user/gbs]

Exit 0 = the gate refuses or fails on absence. Exit 1 = it passes by rewriting
its own baseline (the reported defect). Exit 2 = could not set the experiment up.

§AF: this file asserts. §AD: an empty/broken setup refuses rather than passing.
§K: Product is never written — every run is against a copy in a temp directory.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

SCRIPT = 'scripts/check-public-content-baseline.js'
BASELINE = 'data/public-content-baseline.json'
# Only what the script walks. Copying all of Product would be slow and pointless.
NEEDED = ('scripts', 'data', 'public', 'css', 'src')


def setup(product, scratch):
    for part in NEEDED:
        src = os.path.join(product, part)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(scratch, part))
    for top in ('index.html',):
        src = os.path.join(product, top)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(scratch, top))
    # Any stray html at the repository root that the walker would pick up.
    for name in sorted(os.listdir(product)):
        if name.endswith('.html'):
            shutil.copy2(os.path.join(product, name), os.path.join(scratch, name))


def run(scratch):
    proc = subprocess.run(['node', os.path.join(scratch, SCRIPT)],
                          cwd=scratch, capture_output=True, text=True)
    return proc.returncode, (proc.stdout + proc.stderr).strip()


def main(argv):
    product = '/home/user/gbs'
    if '--product' in argv:
        product = argv[argv.index('--product') + 1]
    if not os.path.isfile(os.path.join(product, SCRIPT)):
        print('REFUSED: no %s under %s — nothing measured.' % (SCRIPT, product))
        return 2
    if not os.path.isfile(os.path.join(product, BASELINE)):
        print('REFUSED: the real baseline %s is absent in Product, so the '
              '«baseline present» arm cannot be measured.' % BASELINE)
        return 2

    results = []
    scratch = tempfile.mkdtemp(prefix='cb-absence-')
    try:
        setup(product, scratch)
        real = json.load(open(os.path.join(scratch, BASELINE), encoding='utf-8'))
        real_pages = len(real.get('pages', []))

        # --- arm 1: baseline PRESENT (the situation the gate is meant for)
        rc_with, out_with = run(scratch)
        problems_with = out_with.count('missing URL') + out_with.count('changed')
        results.append(('baseline present', rc_with,
                        'exit=%d, %d problem lines' % (rc_with, problems_with)))

        # --- arm 2: baseline ABSENT (the situation §AD is about)
        os.remove(os.path.join(scratch, BASELINE))
        rc_without, out_without = run(scratch)
        recreated = os.path.exists(os.path.join(scratch, BASELINE))
        pages_after = None
        if recreated:
            pages_after = len(json.load(open(os.path.join(scratch, BASELINE),
                                             encoding='utf-8')).get('pages', []))
        results.append(('baseline ABSENT', rc_without,
                        'exit=%d, rewrote baseline=%s (%s pages, real baseline has %d)'
                        % (rc_without, recreated, pages_after, real_pages)))
        first_line = out_without.split('\n')[0][:110] if out_without else ''
    finally:
        shutil.rmtree(scratch, ignore_errors=True)

    print('%-18s %s' % ('ARM', 'RESULT'))
    print('-' * 96)
    for name, rc, detail in results:
        print('%-18s %s' % (name, detail))
    print()
    print('absent-arm output: %s' % first_line)
    print()

    passed_when_empty = (results[1][1] == 0)
    rewrote = 'rewrote baseline=True' in results[1][2]
    if passed_when_empty and rewrote:
        print('VERDICT: FAIL — the gate passes when its baseline is missing, by')
        print('  writing a new baseline from whatever it found and then comparing')
        print('  the tree against that. The absence of the reference point is the')
        print('  condition under which it succeeds.')
        # Which way the inversion cuts is the sharpest part: losing data helps.
        if results[0][1] != 0:
            print('  Inverted: WITH the real baseline it exits %d; WITHOUT it, %d.'
                  % (results[0][1], results[1][1]))
        return 1
    if passed_when_empty:
        print('VERDICT: FAIL — the gate exits 0 with no baseline file at all.')
        return 1
    print('VERDICT: PASS — absence is refused or fails; the baseline is load-bearing.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
