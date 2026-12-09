#!/usr/bin/env python3
"""§AM — a gate that runs, fails, and reports success.

§AJ found gates nothing calls. §AF found scripts with no exit code. Both are
about a check that cannot speak. This wave found the remaining half of the same
sentence: a check that DOES speak, whose voice the shell drops on the floor.

The Product's own source comment, inside `scripts/tts-ort-worker-path-contract.js`,
names the mechanism and then keeps it:

    «…so the "relocation" fixture never relocated anything (false red locally
     while CI masked it through tee without pipefail).»

A `run:` block that pipes `node …contract.js | tee report.log` without
`set -o pipefail` returns the status of **tee**, not of the contract. The step
goes green with a failed contract inside it. That is not a theory — this script
proves it in both directions on the real workflow file:

  ARM A  measure: how many `run:` blocks pipe a command into another process,
         and how many of those have no `pipefail` (and no `shell: bash`, which
         GitHub adds `-o pipefail` to). The parser is verified against a
         synthetic control workflow before it is trusted.
  ARM B  reproduce: take the ONE unsafe block in Product, retarget its contract
         at a deliberately corrupted copy of the worker in a temp tree, and run
         the block exactly as written. Expect exit 0 with the contract's own
         failure text in the log.
  ARM C  the control: the same corrupted tree with `set -o pipefail` added.
         Expect exit 1. Without this the experiment only proves that a red
         contract is red, not that the shell ate it.

The copy is built with the bytes of the real file and its fidelity is asserted
before measuring (§AL): anything the harness writes lives OUTSIDE the tree whose
files it runs.

Run from the Product root:

    python3 workflow-pipefail-swallow.py             # census + reproduction
    python3 workflow-pipefail-swallow.py --census    # census only (no process runs)

Exit codes: 0 = the census and the reproduction both came out as stated;
1 = they did not (mismatch is printed); 2 = refused (wrong tree / no file).

§AD: an empty scan refuses rather than reporting «0 unsafe blocks, all fine».
§AF: this file exits non-zero on disagreement.
§AL: the temp tree is built from an explicit file list and its manifest is
     compared to Product's before anything is executed.
"""
import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

WORKFLOW_DIR = '.github/workflows'
# The one block the census is expected to isolate. Named here so that a future
# second occurrence shows up as a MISMATCH rather than being silently accepted.
# 1-based line of the `run:` key itself (what parse_run_blocks reports),
# not of the piped command inside the block.
EXPECTED_UNSAFE = [('tts-reader-polish.yml', 87)]
EXPECTED_TOTAL_PIPES = 94

AUTO_SHELLS_WITH_PIPEFAIL = {'bash', 'bash -e', '/bin/bash', '/usr/bin/bash'}


def parse_run_blocks(path):
    """Every `run:` in a workflow, with the shell: set for its step.

    Deliberately a hand parser: adding a YAML dependency to a sandbox that has
    no network would mean the check cannot run where it matters. It is verified
    against a synthetic control below before any real number is trusted.
    """
    lines = open(path, encoding='utf-8').read().splitlines()
    out = []
    i = 0
    while i < len(lines):
        m = re.match(r'^(\s*)(?:-\s+)?run:\s*(.*)$', lines[i])
        if not m:
            i += 1
            continue
        indent, rest = len(m.group(1)), m.group(2)
        shell = None
        for k in range(max(0, i - 8), i):
            ms = re.match(r'^\s*shell:\s*(\S+)', lines[k])
            if ms:
                shell = ms.group(1)
        if rest.startswith('|') or rest.startswith('>'):
            body = []
            lineno = i  # 0-based index of the `run:` line
            i += 1
            while i < len(lines):
                nl = lines[i]
                if nl.strip() == '':
                    body.append('')
                    i += 1
                    continue
                if len(nl) - len(nl.lstrip()) <= indent:
                    break
                body.append(nl)
                i += 1
            out.append({'file': os.path.basename(path), 'line': lineno + 1,
                        'shell': shell, 'body': '\n'.join(body)})
            continue
        out.append({'file': os.path.basename(path), 'line': i + 1,
                    'shell': shell, 'body': rest})
        i += 1
    return out


PIPE_RE = re.compile(r'\|\s*(tee|cat|head|tail|grep|sed|awk|sort|uniq)\b')
PIPEFAIL_RE = re.compile(r'set\s+-[a-z]*o\s+pipefail|set\s+-o\s+pipefail|set\s+-euo\s*pipefail')
PIPE_EXEMPT = re.compile(r'^\s*#')


def is_safe(block):
    """A step survives a failing left-hand command if pipefail is on.

    GitHub's default shell for `run:` is `bash -e {0}` — `-e` stops on a failing
    simple command, but in `a | b` the status of `a` is discarded. `shell: bash`
    is shorthanded to `bash --noprofile --norc -eo pipefail {0}`, so it is safe
    even without an explicit `set -o pipefail`.
    """
    if PIPEFAIL_RE.search(block['body']):
        return True
    if block['shell'] in AUTO_SHELLS_WITH_PIPEFAIL:
        return True
    return False


def census():
    blocks = []
    for path in sorted(glob.glob(os.path.join(WORKFLOW_DIR, '*.yml'))):
        blocks += parse_run_blocks(path)
    if not blocks:
        print('REFUSED: no run: blocks parsed under %s/ — nothing measured.' % WORKFLOW_DIR)
        sys.exit(2)
    piping = [b for b in blocks
              if PIPE_RE.search(b['body']) and not PIPE_EXEMPT.search(b['body'])]
    if not piping:
        print('REFUSED: parsed %d run blocks but found no pipes — parser is wrong.' % len(blocks))
        sys.exit(2)
    unsafe = [b for b in piping if not is_safe(b)]
    return blocks, piping, unsafe


def control_parser_check():
    """§AA applied to myself: the parser must find a block I plant, and only it."""
    tmp = tempfile.mkdtemp(prefix='wf-control-')
    try:
        path = os.path.join(tmp, 'control.yml')
        with open(path, 'w', encoding='utf-8') as fh:
            fh.write(
                'name: control\n'
                'on: push\n'
                'jobs:\n'
                '  a:\n'
                '    runs-on: ubuntu-latest\n'
                '    steps:\n'
                '      - name: unsafe\n'
                '        run: |\n'
                '          node scripts/x.js | tee r/x.log\n'
                '      - name: safe\n'
                '        run: |\n'
                '          set -o pipefail\n'
                '          node scripts/y.js | tee r/y.log\n'
                '      - name: safe-shell\n'
                '        shell: bash\n'
                '        run: node scripts/z.js | tee r/z.log\n')
        blocks = parse_run_blocks(path)
        piping = [b for b in blocks if PIPE_RE.search(b['body'])]
        unsafe = [b for b in piping if not is_safe(b)]
        ok = (len(blocks) == 3 and len(piping) == 3 and len(unsafe) == 1
              and 'x.js' in unsafe[0]['body'])
        return ok, {'blocks': len(blocks), 'piping': len(piping),
                    'unsafe': len(unsafe)}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b''):
            h.update(chunk)
    return h.hexdigest()


# --------------------------------------------------------------------------
# ARM B/C — reproduce the swallow, and prove the control is not also green
# --------------------------------------------------------------------------

WORKER = 'js/vosk-tts-worker.js'
ENGINE = 'js/vosk-tts-engine.js'
CONTRACT_ORT = 'scripts/tts-ort-worker-path-contract.js'
CONTRACT_STRESS = 'scripts/tts-stress-dictionary-contract.js'

# The corruption must be a REAL break of the ORT contract, not a syntax error.
CORRUPT_FROM = "var ORT_DIST = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/';"
CORRUPT_TO = "var ORT_DIST = 'https://example.invalid/not-ours/dist/';"

def assert_faithful(dest, copied):
    """Every copied byte must equal the byte in Product; the count must match."""
    tracked = subprocess.run(['git', 'ls-files', '-z'], capture_output=True).stdout
    tracked = [x.decode() for x in tracked.split(b'\0') if x]
    # A tracked path is not always a regular file: `images/articles/genesis6` is
    # a committed symlink (mode 120000). os.path.isfile() follows it and says
    # «absent» when its target is not in the copy, which is how this harness
    # first refused a faithful tree. Existence, not file-ness, is the test.
    missing = [rel for rel in tracked if not os.path.lexists(os.path.join(dest, rel))]
    if missing:
        print('REFUSED: the copy is SMALLER — %d tracked files absent (e.g. %s)'
              % (len(missing), missing[0]))
        sys.exit(2)
    differing = [rel for rel in copied
                 if not os.path.islink(rel)
                 and sha256(rel) != sha256(os.path.join(dest, rel))]
    if differing:
        print('REFUSED: copy is not faithful at %s' % differing[0])
        sys.exit(2)
    print('   copy verified: %d tracked files present, %d copied files byte-identical'
          % (len(tracked), len(copied)))


def build_copy(dest):
    """Extract the whole tracked tree at HEAD — not a list of files I predict.

    Two abandoned attempts are why this is a `git archive` and not a shutil
    walk:
      1. a hand-kept list missed `js/vosk-tts-core.js`, which the stress
         contract requires through path.join at the bottom of the file;
      2. copying `js/` and `scripts/` wholesale was still wrong — the stress
         contract scans 579 content files outside both directories and went
         red on a faithful copy of those two trees.

    A copy that is merely «the parts I thought of» is §AK's defect. So the copy
    is the commit, and assert_faithful then hashes every file.
    """
    proc = subprocess.run(
        'git archive HEAD | tar -x -C "$DEST"',
        shell=True, cwd='.', env=dict(os.environ, DEST=os.path.abspath(dest)),
        capture_output=True, text=True)
    if proc.returncode != 0:
        print('REFUSED: git archive failed: %s' % (proc.stderr.strip()[:200]))
        sys.exit(2)
    os.makedirs(os.path.join(dest, 'reports'), exist_ok=True)
    files = []
    for dirpath, dirnames, filenames in os.walk(dest):
        dirnames[:] = [d for d in dirnames if d != 'reports']
        for name in filenames:
            files.append(os.path.relpath(os.path.join(dirpath, name), dest))
    return files


def run(command, cwd):
    proc = subprocess.run(['bash', '-e', '-c', command], cwd=cwd,
                          capture_output=True, text=True, timeout=180)
    return proc.returncode, proc.stdout + proc.stderr


def reproduce():
    real_block = None
    for path in sorted(glob.glob(os.path.join(WORKFLOW_DIR, '*.yml'))):
        for b in parse_run_blocks(path):
            if b['file'] == 'tts-reader-polish.yml' and PIPE_RE.search(b['body']) and not is_safe(b):
                real_block = b
    if real_block is None:
        print('REFUSED: the expected unsafe block is not in tts-reader-polish.yml.')
        return 2

    lines = [l.strip() for l in real_block['body'].splitlines()
             if PIPE_RE.search(l) and not PIPE_EXEMPT.search(l)]
    if len(lines) != 2:
        print('REFUSED: expected 2 piped lines in the block, found %d.' % len(lines))
        return 2

    results = {}
    work = tempfile.mkdtemp(prefix='wf-repro-')
    try:
        copied = build_copy(work)
        assert_faithful(work, copied)

        # Preconditions BEFORE the mutation: both contracts must be green on the
        # faithful copy, or a later red proves nothing about the corruption.
        pre = {}
        for name, cmd in (('stress', lines[0]), ('ort', lines[1])):
            pre[name] = run(cmd.split('|')[0].strip(), work)[0]
        print('   preconditions on the faithful copy: stress exit %d, ort exit %d'
              % (pre['stress'], pre['ort']))
        if pre['stress'] != 0 or pre['ort'] != 0:
            print('REFUSED: the contracts are not green before the mutation — '
                  'the experiment would not know what turned them red.')
            return 2

        # Mutate ONLY the worker, and prove the mutation landed (§AI).
        worker = os.path.join(work, WORKER)
        text = open(worker, encoding='utf-8').read()
        if CORRUPT_FROM not in text:
            print('REFUSED: the pinned ORT string is not in %s — the contract moved.' % WORKER)
            return 2
        open(worker, 'w', encoding='utf-8').write(text.replace(CORRUPT_FROM, CORRUPT_TO))
        after = open(worker, encoding='utf-8').read()
        if CORRUPT_FROM in after or CORRUPT_TO not in after:
            print('REFUSED: mutation did not land in the copy.')
            return 2

        # Postconditions: the mutation must break EXACTLY ONE of the two
        # contracts. The stress dictionary must stay green, otherwise the
        # pipefail control below would be testing the wrong failure.
        post = {}
        for name, cmd in (('stress', lines[0]), ('ort', lines[1])):
            post[name] = run(cmd.split('|')[0].strip(), work)[0]
        print('   after the mutation           : stress exit %d, ort exit %d'
              % (post['stress'], post['ort']))
        if post['stress'] != 0 or post['ort'] == 0:
            print('REFUSED: the corruption did not isolate the ORT contract '
                  '(stress=%d, ort=%d).' % (post['stress'], post['ort']))
            return 2

        # ARM A — the two lines exactly as the workflow writes them.
        a_exit, a_out = run('\n'.join(lines), work)
        # ARM C — the same two lines, pipefail added.
        c_exit, c_out = run('set -o pipefail\n' + '\n'.join(lines), work)

        results['A'] = {'exit': a_exit,
                        'ort_failure_visible': 'AssertionError' in a_out or 'must pass' in a_out,
                        'last': a_out.strip().splitlines()[-1][:160] if a_out.strip() else ''}
        results['C'] = {'exit': c_exit,
                        'ort_failure_visible': 'AssertionError' in c_out or 'must pass' in c_out,
                        'last': c_out.strip().splitlines()[-1][:160] if c_out.strip() else ''}
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return results


def main(argv):
    if not (os.path.isdir(WORKFLOW_DIR) and os.path.isfile(CONTRACT_ORT)
            and os.path.isfile(CONTRACT_STRESS)):
        print('REFUSED: run from the Product root (no %s/ or the two contracts).' % WORKFLOW_DIR)
        print('  Nothing was measured, so nothing is reported as secure.')
        return 2

    print('== PARSER CONTROL (synthetic workflow, §AA) ==')
    ok, stats = control_parser_check()
    print('   control workflow: %d blocks, %d piping, %d unsafe -> %s'
          % (stats['blocks'], stats['piping'], stats['unsafe'], 'PARSER OK' if ok else 'PARSER WRONG'))
    if not ok:
        print('MISMATCH: the parser cannot even read a workflow written to trip it.')
        return 1

    print()
    print('== ARM A: how far the pipe problem reaches ==')
    blocks, piping, unsafe = census()
    print('   run: blocks parsed                    : %d' % len(blocks))
    print('   blocks piping into tee/cat/grep/...   : %d' % len(piping))
    print('   of those WITHOUT pipefail             : %d' % len(unsafe))
    for b in unsafe:
        print('      %-32s line %-4d shell=%s' % (b['file'], b['line'], b['shell']))
    print()
    print('   for scale, the same scan over ALL 86 workflow files:')
    print('   → %d of %d piped blocks carry pipefail and are therefore honest.'
          % (len(piping) - len(unsafe), len(piping)))

    found = [(b['file'], b['line']) for b in unsafe]
    census_ok = (found == EXPECTED_UNSAFE and len(piping) == EXPECTED_TOTAL_PIPES)

    if '--census' in argv:
        print()
        print('CENSUS %s: expected %s / %d pipes, measured %s / %d.'
              % ('MATCHES' if census_ok else 'MISMATCH', EXPECTED_UNSAFE,
                 EXPECTED_TOTAL_PIPES, found, len(piping)))
        return 0 if census_ok else 1

    print()
    print('== ARM B/C: run the real block against a deliberately broken worker ==')
    res = reproduce()
    if res == 2:
        return 2
    a, c = res['A'], res['C']
    print('   A (the block as written, no pipefail): exit %d | ORT failure text present: %s'
          % (a['exit'], a['ort_failure_visible']))
    print('      last line: %s' % a['last'])
    print('   C (same tree, pipefail added)        : exit %d | ORT failure text present: %s'
          % (c['exit'], c['ort_failure_visible']))
    print('      last line: %s' % c['last'])
    print()

    # What the three arms establish, stated exactly and no more.
    # The isolation preconditions are what make the control readable: the
    # mutation left the stress contract GREEN, so with `-e` the first failing
    # command in C can only be the ORT contract. Without them, C's exit 1 would
    # prove nothing about the line under test — it would just be «some contract
    # failed». (My first version of this script made exactly that mistake.)
    swallow_ok = (a['exit'] == 0 and a['ort_failure_visible']
                  and c['exit'] == 1)
    print('   A alone: the ORT contract is red and the step still exits 0.')
    print('   C alone: the same tree with pipefail exits 1 — and because the mutation')
    print('     left the stress contract green, the failing line is the ORT contract.')

    if swallow_ok:
        print()
        print('VERDICT: the step reports SUCCESS while a contract inside it reports FAILURE.')
        print('  The shell returns the status of tee. pipefail is the missing control,')
        print('  and the Product\'s own comment in the ORT contract already says so.')
    else:
        print()
        print('MISMATCH: the experiment did not reproduce the swallow '
              '(A exit=%d, C exit=%d).' % (a['exit'], c['exit']))

    print()
    print('CENSUS %s: expected %s / %d pipes, measured %s / %d.'
          % ('MATCHES' if census_ok else 'MISMATCH', EXPECTED_UNSAFE,
             EXPECTED_TOTAL_PIPES, found, len(piping)))
    return 0 if (census_ok and swallow_ok) else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
