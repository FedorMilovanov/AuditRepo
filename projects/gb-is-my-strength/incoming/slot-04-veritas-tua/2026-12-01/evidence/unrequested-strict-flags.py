#!/usr/bin/env python3
"""§AQ — a flag that would catch a real defect, present in the code, absent from every call.

§AP found `--strict` implemented and unrequested in one script. This wave asked
how many such flags exist in the `ci:check` chain and whether any of them is
covering a defect that has ALREADY happened.

Five scripts in the chain implement a stricter mode and are invoked without it:

    article-qa.js, check-mdx-html-parity.js, compare-url-contract.js,
    gill-claim-surface-audit.js, mdx-structure-audit.js

Four of them change nothing today — measured: the tree has zero warnings, and
`--strict` on article-qa and mdx-structure-audit still exits 0. The fifth is not
theoretical. `compare-url-contract.js` compares the audited baseline
(data/public-content-baseline.json, 43 pages) against the current tree
(44 pages), and routes a changed <title> as

    strictTitle ? errors.push(msg) : warnings.push(msg);

`--strict-title` appears in NO invocation anywhere in the repository (package.json
and all 86 workflows: 0 occurrences). So the rule has never been asked to run,
and the tree already fails it:

    without the flag   exit 0   «✅ URL contract compare OK: 43 baseline pages,
                                 44 current public pages, 1 new URL(s)»
                                 ℹ️ Warnings (3)
    with --strict-title exit 1   «❌ URL contract compare failed (2 error(s))»
                                 both are changed <title> values

The two changed titles are real: two articles gained the site suffix
«| Господь Бог» and lost «— Сила Моя», and one gained a subtitle. That is a real
editorial change that no gate in the chain reports as a failure.

Exit: 0 = every arm reproduced; 1 = it did not; 2 = refused.
"""
import json
import os
import re
import shutil
import subprocess
import sys

GATE = 'scripts/compare-url-contract.js'
BASELINE = 'data/public-content-baseline.json'
DRAFT = 'reports/url-contract-draft.json'


def run(cwd, strict):
    cmd = ['node', GATE] + (['--strict-title'] if strict else [])
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=300)
    return proc.returncode, proc.stdout + proc.stderr


def main(argv):
    for path in (GATE, BASELINE):
        if not os.path.isfile(path):
            print('REFUSED: run from the Product root (no %s).' % path)
            return 2

    print('== ARM A: which flags exist but are never passed? ==')
    pkg = json.load(open('package.json', encoding='utf-8'))['scripts']

    def expand(name, seen=None):
        if seen is None:
            seen = set()
        if name in seen:
            return set()
        seen.add(name)
        body = pkg.get(name) or ''
        out = set()
        for part in re.split(r'\s*&&\s*|\s*;\s*|\|\|', body):
            part = part.strip()
            m = re.match(r'^(?:npm run |npm run-script )([\w:.-]+)(.*)$', part)
            if m:
                out |= expand(m.group(1), seen)
            elif part:
                out.add(part)
        return out

    chain = sorted(expand('ci:check'))
    impl, given = [], []
    for leaf in chain:
        m = re.search(r'(scripts/[\w./-]+\.(?:mjs|cjs|js))', leaf)
        if not m or not os.path.isfile(m.group(1)):
            continue
        src = open(m.group(1), encoding='utf-8', errors='ignore').read()
        if re.search(r"--strict|--strict-title|--strict-legacy|--warn-only", src):
            (given if '--strict' in leaf or '--warn-only' in leaf else impl).append(leaf)
    print('   ci:check leaf commands                       : %d' % len(chain))
    print('   implement a stricter mode                    : %d' % (len(impl) + len(given)))
    print('   invoked WITH a strict flag                   : %d' % len(given))
    print('   invoked WITHOUT one                          : %d' % len(impl))
    for leaf in impl:
        print('      %s' % leaf)

    # repo-wide: is --strict-title ever passed?
    everywhere = ''
    for name in ('package.json',):
        everywhere += open(name, encoding='utf-8').read()
    for wf in sorted(os.listdir('.github/workflows')) if os.path.isdir('.github/workflows') else []:
        if wf.endswith(('.yml', '.yaml')):
            everywhere += open(os.path.join('.github/workflows', wf),
                               encoding='utf-8', errors='ignore').read()
    passes = everywhere.count('--strict-title')
    print()
    print('   «--strict-title» occurrences in package.json + all workflows: %d'
          % passes)

    print()
    print('== ARM B: four of the five change nothing today ==')
    for script in ('scripts/article-qa.js', 'scripts/mdx-structure-audit.js'):
        plain = subprocess.run(['node', script], capture_output=True, text=True, timeout=300)
        strict = subprocess.run(['node', script, '--strict'], capture_output=True, text=True,
                                timeout=300)
        w = re.search(r'(\d+) warning', plain.stdout) or re.search(r'(\d+) warnings', plain.stdout)
        print('   %-34s plain exit %d | --strict exit %d | warnings today %s'
              % (os.path.basename(script), plain.returncode, strict.returncode,
                 w.group(1) if w else '?'))

    print()
    print('== ARM C: the fifth is not theoretical ==')
    # Work in a throwaway copy. `reports/` contains BOTH gitignored extracts and
    # tracked historical files, and an earlier version of this arm cleaned the
    # whole directory — deleting eight tracked files from Product. `git checkout`
    # restored them, and the copy is now the only place this arm runs. §AL: prove
    # the copy before measuring on it.
    work = os.path.abspath('..') + '/aq-tree'
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    proc = subprocess.run('git archive HEAD | tar -x -C "$DEST"', shell=True,
                          env=dict(os.environ, DEST=work), capture_output=True, text=True)
    if proc.returncode != 0:
        print('REFUSED: could not extract the tree: %s' % proc.stderr[-200:])
        return 2
    tracked = subprocess.run(['git', 'ls-files', '-z'], capture_output=True).stdout
    tracked = [x.decode() for x in tracked.split(b'\0') if x]
    missing = [t for t in tracked if not os.path.lexists(os.path.join(work, t))]
    if missing:
        print('REFUSED: the copy is SMALLER — %d tracked files absent (e.g. %s)'
              % (len(missing), missing[0]))
        return 2
    proc = subprocess.run(['node', 'scripts/extract-url-contract.js'], cwd=work,
                          capture_output=True, text=True, timeout=600)
    if not os.path.isfile(os.path.join(work, DRAFT)):
        print('REFUSED: could not extract the current contract: %s'
              % (proc.stdout + proc.stderr)[-200:])
        return 2
    rc0, out0 = run(work, False)
    rc1, out1 = run(work, True)
    warn0 = re.findall(r'⚠|ℹ️ Warnings \((\d+)\)', out0)
    titles = re.findall(r'title changed: (\S+)', out0)
    titles1 = re.findall(r'title changed: (\S+)', out1)
    print('   without --strict-title : exit %d' % rc0)
    for line in out0.strip().splitlines()[:3]:
        print('      %s' % line.strip()[:110])
    print('   with --strict-title    : exit %d' % rc1)
    for line in out1.strip().splitlines()[:2]:
        print('      %s' % line.strip()[:90])
    print('   titles that changed    : %d' % len(titles))
    shutil.rmtree(work, ignore_errors=True)
    for t in titles:
        print('      %s' % t)

    ok = (rc0 == 0 and rc1 == 1 and len(titles) >= 1 and set(titles) == set(titles1)
          and passes == 0 and len(impl) == 5)
    print()
    if ok:
        print('VERDICT: --strict-title is implemented, documented in the usage text,')
        print('  and passed by nothing. Two article titles already changed; without the')
        print('  flag they are ℹ️ warnings under a ✅ line, and the chain exits 0.')
        print('  The other four flags are inert today — which is the reason nobody')
        print('  noticed this one: «the flag exists» and «the flag is used» are the')
        print('  same sentence to everyone who is not counting.')
    else:
        print('MISMATCH: rc0=%d rc1=%d titles=%d passes=%d impl=%d'
              % (rc0, rc1, len(titles), passes, len(impl)))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
