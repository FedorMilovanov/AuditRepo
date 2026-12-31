#!/usr/bin/env python3
"""§AN — a step that cannot fail, because the command it runs always fails.

§AM found a verdict the SHELL discards (a pipe takes tee's status). This wave
found the sibling: a verdict the AUTHOR discards on purpose, with `|| echo ...`,
in front of a command that is GUARANTEED to fail.

`scripts/download-fonts.js` is not a downloader any more. It prints a four-line
retirement notice and exits 2, for every invocation, unconditionally. Two
workflows still run it as

    run: node scripts/download-fonts.js || echo "Fonts download skipped"

so the step is green on every run and has been printing «skipped» over a command
that was removed. The interesting part is not the dead line. It is that the
notice the dead line suppresses names the script that should be running —
`node scripts/verify-font-assets.mjs` — and neither of these two workflows runs
it. deploy.yml does. So the two workflows that render the site against fonts are
the two that never check them.

Three arms, each of which must be able to come out the other way:

  ARM A (census)     parse every workflow step; find commands whose ONLY outcome
                     is failure and which are still written as if they may
                     succeed. A synthetic control workflow is checked first, or a
                     «0 found» would just mean the parser cannot see.
  ARM B (the step)   run the exact `run:` string from the workflow in a faithful
                     copy of the tree. Expect: exit 0, and the notice present in
                     the log — i.e. the step told the reader it skipped
                     something. Then run the bare command and expect exit != 0.
  ARM C (the notice) the script itself claims CI must run verify-font-assets.
                     Check the claim against the workflows: which of the three
                     run it, and which run the dead one instead.

Exit: 0 = every arm reproduced what the report says; 1 = it did not; 2 = refused
(wrong tree, or a control that could not be built).
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

WF = '.github/workflows'
# The one step this wave is about, named so a second occurrence is a MISMATCH
# rather than a silent acceptance.
EXPECTED = [
    ('dist-dry-run.yml', 'node scripts/download-fonts.js || echo "Fonts download skipped"'),
    ('visual-parity.yml', 'node scripts/download-fonts.js || echo "Fonts download skipped"'),
]
# `|| echo ...` is the idiom under test; `|| true` after a kill/removal is the
# legitimate cleanup idiom and is counted separately so the two are not mixed.
SWALLOW_RE = re.compile(r'\|\|\s*(echo\b.*|true|:\s*$|exit\s+0)\s*$')
STEPS = re.compile(r'^(\s*)- name:\s*(.+)$')


def iter_run_lines(path):
    """(step_name, line_no, line) for every line inside a run: — inline or block.

    My first version matched only `run: |` and `run: >`, so it saw 3 of the 8
    run steps in dist-dry-run.yml and reported «no always-failing command» on a
    file that has one on line 32. The control workflow I wrote used a block,
    so the control passed and the real file was invisible: a parser bug that
    the parser's own test could not catch. Inline runs are now yielded too.
    """
    lines = open(path, encoding='utf-8').read().splitlines()
    step = None
    in_run = False
    run_indent = 0
    for i, line in enumerate(lines):
        m = STEPS.match(line)
        if m:
            step = m.group(2).strip()
        if in_run:
            if line.strip() == '':
                continue
            if len(line) - len(line.lstrip()) <= run_indent:
                in_run = False
            else:
                yield step, i + 1, line.strip()
                continue
        mr = re.match(r'^(\s*)(?:-\s+)?run:\s*(.*)$', line)
        if mr:
            rest = mr.group(2).strip()
            run_indent = len(mr.group(1))
            if rest.startswith('|') or rest.startswith('>'):
                in_run = True
            elif rest:
                # inline: the command is on the run: line itself
                yield step, i + 1, rest
    return


def command_status(cmd):
    """Run `node <script> <args>` with no arguments of our own and report exit."""
    proc = subprocess.run(['bash', '-c', cmd], capture_output=True, text=True, timeout=120)
    return proc.returncode, (proc.stdout + proc.stderr).strip()


def always_failing_commands():
    """Commands whose node target exits non-zero for EVERY invocation we can make.

    A script that exits 2 with a usage message is not in this class — it may
    succeed when given its arguments. The class is: it failed bare, it failed
    with `--help`, and its own text says it is retired.
    """
    out = []
    for path in sorted(glob.glob(os.path.join(WF, '*.yml'))):
        for step, lineno, line in iter_run_lines(path):
            if not SWALLOW_RE.search(line) or line.startswith('#'):
                continue
            m = re.search(r'node\s+(scripts/[\w./-]+\.(?:mjs|cjs|js))', line)
            if not m:
                continue
            script = m.group(1)
            if not os.path.isfile(script):
                continue
            bare, bare_text = command_status('node %s' % script)
            help_, _ = command_status('node %s --help' % script)
            retired = bool(re.search(r'(?i)\bdisabled\b|\bdeprecated\b|\bretired\b|'
                                     r'is no longer\b|has been removed', bare_text))
            if bare != 0 and help_ != 0 and retired:
                out.append({'workflow': os.path.basename(path), 'line': lineno,
                            'step': step, 'command': line, 'script': script,
                            'exit': bare, 'notice': bare_text})
    return out


def control_check():
    """§AA: the parser must find a step I plant, with the right exit class."""
    tmp = tempfile.mkdtemp(prefix='wf-an-')
    try:
        os.makedirs(os.path.join(tmp, 'scripts'))
        os.makedirs(os.path.join(tmp, '.github/workflows'))
        # a retired script: fails bare, fails with --help, says «disabled»
        with open(os.path.join(tmp, 'scripts', 'retired.js'), 'w') as fh:
            fh.write("console.error('This script is disabled. Run the other one.');\n"
                     "process.exit(2);\n")
        with open(os.path.join(tmp, '.github/workflows', 'control.yml'), 'w') as fh:
            fh.write(
                'name: c\non: push\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n'
                '      - name: download fonts\n'
                '        run: |\n'
                '          node scripts/retired.js || echo "skipped"\n'
                '      - name: cleanup\n'
                '        run: |\n'
                '          kill 1234 2>/dev/null || true\n')
        cwd = os.getcwd()
        os.chdir(tmp)
        try:
            found = always_failing_commands()
        finally:
            os.chdir(cwd)
        ok = (len(found) == 1 and found[0]['script'] == 'scripts/retired.js')
        return ok, found
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def run_block_string(workflow, step_contains):
    """The literal run: body of the step whose name contains `step_contains`."""
    lines = open(os.path.join(WF, workflow), encoding='utf-8').read().splitlines()
    step = None
    for i, line in enumerate(lines):
        m = STEPS.match(line)
        if m:
            step = m.group(2).strip()
        mr = re.match(r'^(\s*)(?:-\s+)?run:\s*(.*)$', line)
        if mr and step and step_contains in step:
            indent = len(mr.group(1))
            rest = mr.group(2)
            if rest and not rest.startswith('|') and not rest.startswith('>'):
                return [rest.strip()]
            body = []
            for nxt in lines[i + 1:]:
                if nxt.strip() == '':
                    body.append('')
                    continue
                if len(nxt) - len(nxt.lstrip()) <= indent:
                    break
                body.append(nxt.strip())
            return [b for b in body if b]
    return None


def faithful_copy():
    dest = tempfile.mkdtemp(prefix='an-tree-')
    proc = subprocess.run('git archive HEAD | tar -x -C "$DEST"', shell=True,
                          env=dict(os.environ, DEST=os.path.abspath(dest)),
                          capture_output=True, text=True)
    if proc.returncode != 0:
        shutil.rmtree(dest, ignore_errors=True)
        return None, proc.stderr
    return dest, None


def main(argv):
    if not (os.path.isdir(WF) and os.path.isfile('scripts/download-fonts.js')):
        print('REFUSED: run from the Product root (no %s/ or the dead font script).' % WF)
        return 2

    print('== PARSER CONTROL (synthetic workflow, §AA) ==')
    ok, found = control_check()
    print('   control: %d command(s) classified as unconditionally failing -> %s'
          % (len(found), 'PARSER OK' if ok else 'PARSER WRONG'))
    if not ok:
        return 1

    print()
    print('== ARM A: how many steps swallow a verdict that is always red ==')
    hits = always_failing_commands()
    seen = [(h['workflow'], h['command']) for h in hits]
    for h in hits:
        print('   %s:%d  step %r' % (h['workflow'], h['line'], h['step']))
        print('      %s   (bare exit %d)' % (h['command'], h['exit']))
    if not hits:
        print('   none — the parser and the tree disagree with the report')
    census_ok = sorted(seen) == sorted(EXPECTED)

    cleanups = 0
    for path in glob.glob(os.path.join(WF, '*.yml')):
        for _step, _ln, line in iter_run_lines(path):
            if re.search(r'\|\|\s*true\s*$', line) or re.search(r'\|\|\s*:\s*$', line):
                cleanups += 1
    print('   for scale: %d `|| true` / `|| :` sites, almost all teardown (kill, rm)' % cleanups)
    print('   the distinguishing mark is not the operator but the TARGET: a cleanup')
    print('   command may fail; a retired command ALWAYS fails, so its swallow is not')
    print('   defensive, it is the whole behaviour.')

    print()
    print('== ARM B: run the real step, exactly as the workflow writes it ==')
    dest, err = faithful_copy()
    if dest is None:
        print('REFUSED: could not extract the tree: %s' % (err or '')[:200])
        return 2
    try:
        results = {}
        for workflow in ('dist-dry-run.yml', 'visual-parity.yml'):
            body = run_block_string(workflow, 'Download fonts')
            if not body:
                print('REFUSED: no «Download fonts» step found in %s' % workflow)
                return 2
            joined = '\n'.join(body)
            bare = body[0].split('||')[0].strip()
            step_rc, step_out = run_command(joined, dest)
            raw_rc, raw_out = run_command(bare, dest)
            results[workflow] = {'step_rc': step_rc, 'raw_rc': raw_rc,
                                 'skipped_said': 'skipped' in step_out.lower(),
                                 'notice_in_log': 'disabled' in step_out.lower()
                                                  or 'must run' in step_out.lower()}
            print('   %-22s step as written -> exit %d | «skipped» printed: %s'
                  % (workflow, step_rc, results[workflow]['skipped_said']))
            print('   %-22s bare command    -> exit %d | the notice names verify-font-assets: %s'
                  % ('', raw_rc, 'verify-font-assets' in raw_out))
        swap_ok = all(r['step_rc'] == 0 and r['raw_rc'] != 0 and r['skipped_said']
                      for r in results.values())
    finally:
        shutil.rmtree(dest, ignore_errors=True)

    print()
    print('== ARM C: does the workflow that swallows it run what the notice names? ==')
    named = 'scripts/verify-font-assets.mjs'
    holders = []
    for path in sorted(glob.glob(os.path.join(WF, '*.yml'))):
        text = open(path, encoding='utf-8').read()
        if named in text:
            holders.append(os.path.basename(path))
    print('   workflows that run %s: %s' % (named, ', '.join(holders) or 'NONE'))
    missing = [w for w in ('dist-dry-run.yml', 'visual-parity.yml') if w not in holders]
    print('   swallowed in %s but absent from %s' % (', '.join(EXPECTED[0][0] and [e[0] for e in EXPECTED]), ', '.join(missing) or '—'))

    print()
    ok_all = census_ok and swap_ok and len(missing) == len(EXPECTED)
    if ok_all:
        print('VERDICT: two workflows run a command that has been disabled, silence its')
        print('  exit 2 with `|| echo`, report «skipped» on every run — and run neither')
        print('  the replacement the command\'s own notice names nor any font check.')
    else:
        print('MISMATCH: census=%s swap=%s missing=%s' % (census_ok, swap_ok, missing))
    return 0 if ok_all else 1


def run_command(cmd, cwd):
    proc = subprocess.run(['bash', '-e', '-c', cmd], cwd=cwd,
                          capture_output=True, text=True, timeout=180)
    return proc.returncode, (proc.stdout + proc.stderr)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
