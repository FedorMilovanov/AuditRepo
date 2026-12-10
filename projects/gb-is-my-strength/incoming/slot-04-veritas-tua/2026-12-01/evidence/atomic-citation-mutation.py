#!/usr/bin/env python3
"""Can the SHIPPED gate see the defect its own row describes?

REPORT §D-2 and evidence/atomic-citation-parens.txt say 48 spans have
«unbalanced parentheses». The shipped Product gate
`scripts/reader-citation-atomic-source-contract.cjs` is the thing that is
supposed to enforce the `reader-atomic-citation` contract. This script asks one
question with an experiment rather than an argument:

    break the LEFT edge of the contract  -> does the gate go red?
    break the RIGHT edge of the contract -> does the gate go red?

It copies src/, scripts/, css/ to a scratch directory (Product is read-only),
strips the two dist-only assertions that cannot run without a build, and runs
three cases. Exit 0 only if the gate catches the left edge AND the right edge.
Exit 1 if it is blind to either — a gate that checks half a pair is §AF again:
it prints a count and cannot return non-zero for the half it does not check.

Usage (from anywhere):
    python3 atomic-citation-mutation.py [--product /home/user/gbs]
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

GATE = 'scripts/reader-citation-atomic-source-contract.cjs'

# The anchor line. §D-2 names this exact file:line: a span holding «(Исх. 20:12»
# whose closing paren sits outside the span, after «; Втор. 5:16».
ANCHOR_FILE = 'src/content/articles/sovershennoletie-roditelskaya-vlast-chto-menyaetsya.mdx'
ANCHOR_LEFT = '<span class="reader-atomic-citation">(<button class="bref" data-ref="Исход 20:12"'
ANCHOR_LEFT_BROKEN = '(<button class="bref" data-ref="Исход 20:12"'
ANCHOR_RIGHT = '</span>; Втор. 5:16)'


def assert_faithful(product, scratch):
    """§AL: prove the scratch copy is the tree, before mutating it.

    The gate only walks src/ and dist/, so copying src/scripts/css was
    SUFFICIENT here — I re-ran this experiment on a full copy and it reproduced
    (left edge CAUGHT, right edge MISSED). But «sufficient last time» is not a
    guarantee: the gate's walk could change, and then this harness would quietly
    measure its own copy. The fidelity check makes that impossible rather than
    unlikely.
    """
    here = os.path.dirname(os.path.abspath(__file__))
    fidelity = os.path.join(here, 'copy-fidelity.py')
    man = os.path.join(scratch, '.fidelity.json')
    # 2026-12-09: this check used to fail on EVERY run, and not because the copy
    # was bad. The manifest counted a `.git` that is a FILE (this product tree is
    # a git worktree) while prepare() skips `.git` unconditionally, so the copy
    # was always one row short and both gates reported "not faithful". Fixed in
    # copy-fidelity.py, where the real defect was.
    with open(man, 'w', encoding='utf-8') as fh:
        subprocess.run([sys.executable, fidelity, '--manifest', product],
                       stdout=fh, check=True)
    proc = subprocess.run([sys.executable, fidelity, '--check', scratch, '--against', man],
                          capture_output=True, text=True)
    return proc.returncode, (proc.stdout + proc.stderr).strip()


def prepare(product, scratch):
    # FULL copy, not the three roots this gate happens to read today.
    for name in sorted(os.listdir(product)):
        if name in ('.git', 'node_modules'):
            continue
        src = os.path.join(product, name)
        dst = os.path.join(scratch, name)
        if os.path.isdir(src):
            shutil.copytree(src, dst, symlinks=True)
        else:
            shutil.copy2(src, dst)
    # OUTSIDE the scratch tree: the harness's own artefacts must not appear in
    # the copy it is certifying as faithful. (They did, and the fidelity gate
    # correctly refused the experiment — a false positive that would have masked
    # a true one.)
    gate_path = os.path.join(tempfile.mkdtemp(prefix='atomic-gate-'), 'gate.cjs')
    text = open(os.path.join(product, GATE), encoding='utf-8').read()
    # Two assertions need a built dist/ that is not in the audited anchor. Drop
    # them so the SOURCE assertion can be measured alone; the CSS read is
    # redirected to the source stylesheet. Nothing else is touched.
    text = text.replace("path.resolve(__dirname,'..')", repr(scratch))
    text = re.sub(r"assert\(stats\.distRefs>=100,[^;]*;",
                  '// dist assertion disabled: no build in this anchor', text)
    text = re.sub(r"const css=fs\.readFileSync\(path\.join\(base,'dist','css','site\.css'\),'utf8'\);",
                  "const css=fs.readFileSync(%r,'utf8');"
                  % os.path.join(product, 'css', 'site.css'), text)
    open(gate_path, 'w', encoding='utf-8').write(text)
    return gate_path


def run_gate(gate_path):
    proc = subprocess.run(['node', gate_path], capture_output=True, text=True)
    out = (proc.stdout + proc.stderr).strip()
    ids = []
    m = re.search(r'ATOMIC-CITATION (\{.*\})', out)
    if m:
        try:
            payload = json.loads(m.group(1))
            # failures is a list of plain strings: "source:<path>:<line>:<reason>"
            ids = [str(f) for f in payload.get('failures', [])]
        except json.JSONDecodeError:
            pass
    return proc.returncode, ids, out


def main(argv):
    product = '/home/user/gbs'
    if '--product' in argv:
        product = argv[argv.index('--product') + 1]
    if not os.path.isfile(os.path.join(product, GATE)):
        print('REFUSED: no %s under %s — nothing measured.' % (GATE, product))
        return 2

    results = []
    scratch = tempfile.mkdtemp(prefix='atomic-mut-')
    try:
        gate = prepare(product, scratch)
        rc_fid, out_fid = assert_faithful(product, scratch)
        if rc_fid != 0:
            print('REFUSED: the scratch copy is not faithful to Product.')
            print(out_fid)
            return 2
        anchor = os.path.join(scratch, ANCHOR_FILE)
        original = open(anchor, encoding='utf-8').read()

        base_rc, base_ids, base_out = run_gate(gate)
        # The anchor ships with one unrelated failure at another line. Take the
        # baseline as the SET, so a mutation is judged by what it ADDS.
        print('baseline exit=%d, failure set=%s' % (base_rc, base_ids))

        # --- case 1: LEFT edge (the nowrap span that the contract exists for)
        broken = original.replace(ANCHOR_LEFT, ANCHOR_LEFT_BROKEN, 1)
        if broken == original:
            print('REFUSED: left-edge anchor not found; the file moved.')
            return 2
        open(anchor, 'w', encoding='utf-8').write(broken)
        left_rc, left_ids, _ = run_gate(gate)
        left_added = sorted(set(left_ids) - set(base_ids))
        results.append(('left edge: nowrap span removed', left_rc != 0 and left_added,
                        'exit=%d newly-reported=%s' % (left_rc, left_added)))

        # --- case 2: RIGHT edge (the closing paren §D-2 says is lost)
        broken = original.replace(ANCHOR_RIGHT, '</span>; Втор. 5:16', 1)
        if broken == original:
            print('REFUSED: right-edge anchor not found.')
            return 2
        open(anchor, 'w', encoding='utf-8').write(broken)
        right_rc, right_ids, _ = run_gate(gate)
        right_added = sorted(set(right_ids) - set(base_ids))
        results.append(('right edge: closing paren deleted', right_rc != 0 and right_added,
                        'exit=%d newly-reported=%s' % (right_rc, right_added)))

        # --- case 3: control. The unmutated anchor must reproduce the baseline,
        # so a red left edge cannot be an artefact of the harness.
        open(anchor, 'w', encoding='utf-8').write(original)
        ctl_rc, ctl_ids, _ = run_gate(gate)
        results.append(('control: unmutated file == baseline',
                        set(ctl_ids) == set(base_ids),
                        'exit=%d failures=%s' % (ctl_rc, ctl_ids)))
    finally:
        shutil.rmtree(scratch, ignore_errors=True)

    print()
    for name, ok, detail in results:
        print('  %-42s %s   (%s)' % (name, 'CAUGHT' if ok else 'MISSED', detail))
    print()
    caught = sum(1 for _, ok, _ in results[:2] if ok)
    print('VERDICT: gate catches %d of the 2 edges of the contract it is named after' % caught)
    if caught < 2:
        print('  The gate is blind to the right edge — the exact defect §D-2')
        print('  describes. 48 spans keep their «(» and lose nothing the gate can see.')
        return 1
    print('  Both edges enforced.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
