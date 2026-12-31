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
# The walker recurses from the repository root and skips a fixed set of
# directories. A partial copy CHANGES THE ANSWER: the first version of this
# script copied only src/data/scripts/public/css, and the gate then reported 43
# «missing URL» — every baseline page, because their legacy .html files were not
# in the copy. That produced a headline («the gate is inverted») which was an
# artefact of the harness, not a property of the gate. The copy is now the whole
# tree; nothing is filtered, so the walker sees exactly what it sees in Product.
NEEDED = None  # None = faithful full copy


def assert_faithful(product, scratch):
    """§AL: the copy must be PROVEN, not assumed.

    The wrong headline in §AK came from an unverified copy. This call is the
    answer to that: the scratch tree is compared against the source tree's own
    inventory, and a mismatch refuses the experiment instead of producing a
    number from it.
    """
    import subprocess as _sp
    here = os.path.dirname(os.path.abspath(__file__))
    fidelity = os.path.join(here, 'copy-fidelity.py')
    man = os.path.join(scratch, '.fidelity.json')
    with open(man, 'w', encoding='utf-8') as fh:
        _sp.run([sys.executable, fidelity, '--manifest', product], stdout=fh, check=True)
    proc = _sp.run([sys.executable, fidelity, '--check', scratch, '--against', man],
                   capture_output=True, text=True)
    return proc.returncode, (proc.stdout + proc.stderr).strip()


def setup(product, scratch):
    for name in sorted(os.listdir(product)):
        if name in ('.git', 'node_modules'):
            continue
        src = os.path.join(product, name)
        dst = os.path.join(scratch, name)
        if os.path.isdir(src):
            shutil.copytree(src, dst, symlinks=True, ignore=shutil.ignore_patterns('.git'))
        else:
            shutil.copy2(src, dst)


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
        rc_fid, out_fid = assert_faithful(product, scratch)
        if rc_fid != 0:
            print('REFUSED: the scratch copy is not faithful to Product.')
            print(out_fid)
            print('  Nothing was measured. §AL: an experiment on an unfaithful copy')
            print('  measures the copy, not the tree.')
            return 2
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
    # Two separate questions, and only one of them is a defect:
    #   (1) does the PRESENT arm work?  If it fails, a gate everyone depends on
    #       is red, and that is the bigger finding.
    #   (2) does the ABSENT arm pass by manufacturing a baseline?  That is a real
    #       §AD violation — absence produces a tick — but it is the WEAKER claim,
    #       because a CI checkout always carries the tracked baseline.
    present_ok = (results[0][1] == 0)
    print('present arm works (gate is genuinely green): %s' % ('YES' if present_ok else 'NO — it is RED'))
    print()
    if not present_ok:
        print('VERDICT: FAIL — the gate is red on a faithful copy of Product. That is')
        print('  the headline, and it is not about absence at all.')
        return 1
    if passed_when_empty and rewrote:
        print('VERDICT: §AD — the gate exits 0 with NO baseline, by writing one from')
        print('  the tree and comparing the tree against it. Not an inversion: with')
        print('  the baseline present it passes legitimately. But «no reference')
        print('  point» is the one condition under which it cannot fail.')
        return 1
    print('VERDICT: PASS — present arm green, absent arm refuses or fails.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
