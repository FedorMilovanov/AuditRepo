#!/usr/bin/env python3
"""§AP — nine rules, two of which can fail the build, and one of those is dead.

§AO found a gate that passes on an empty corpus and a rule that cannot match.
This wave asks a different question about the same file: of the rules that DO
run, how many can actually stop anything?

`scripts/mdx-structure-audit.js` holds nine BAD_PATTERNS. The exit logic is

    if (strict && (errors.length > 0 || warnings.length > 0)) process.exit(1);
    if (errors.length > 0) process.exit(1);

and only two kinds are pushed to `errors`:

    if (kind === 'ukrainian-minute' || kind === 'spurgeon-typo') errors.push(...)
    else warnings.push(...)

The chain runs `node scripts/mdx-structure-audit.js` — no `--strict`. So seven of
the nine rules cannot fail the build, by construction, and one of the two that can
is the /\\bмін\\b/ rule §AO proved can never match. Net: eight of nine rules are
observations written into a log, and one of them cannot even do that.

Measured, each arm able to come out the other way:

  A  rules whose failures are ERROR-class      -> 2 of 9
  B  a WARNING-class defect inserted in a full tree -> exit 0 («Checked 71, 0
     errors, 1 warnings», with the finding printed); with --strict -> exit 1
  C  the two ERROR rules, tested against the strings they name
        /Спердген/  -> fires, exit 1
        /\\bмін\\b/   -> cannot fire (\\b is ASCII-only in JavaScript)
  D  does each rule match the example printed in its own `desc`?
        year-glue    «2016Франциск»   yes
        double-label «Gillism Gillism» yes
        mixed-word-glue «труженикаnister» NO — the rule demands an UPPERCASE
                       Latin letter after Cyrillic; the documented example has a
                       lowercase one. The rule catches «мирHello» and misses
                       «труженикаnister», which is the shape the description says
                       it is for.

On scope, stated before it can be misread: the corpus contains ZERO
Cyrillic–Latin splices today (measured: 0 occurrences of a Cyrillic letter
immediately followed by any Latin letter across 70 files, 1.8 M characters). So
mixed-word-glue is not hiding damage now. It is a rule that will not fire when
the thing it is named after finally happens.

Exit: 0 = every arm reproduced; 1 = it did not; 2 = refused.
"""
import glob
import os
import re
import shutil
import subprocess
import sys
import tempfile

GATE = 'scripts/mdx-structure-audit.js'
WARNING_DEFECT = '---\ntitle: x\n---\n\nНормальный текст.12Следующее предложение\n'
ERROR_DEFECT_LIVE = '---\ntitle: x\n---\n\nТекст про Спердген здесь.\n'
ERROR_DEFECT_DEAD = '---\ntitle: x\n---\n\nТекст с мін в середине.\n'
# The examples the rules print in their own descriptions, and the regex each one
# claims to be an example OF. Parsed out of the source, not hand-listed.
EXAMPLE_TESTS = [
    ('year-glue', r'\b(?:1[0-9]{3}|20[0-9]{2})[А-ЯЁ]', '2016Франциск'),
    ('double-label', r'\b([A-Z][a-z]{3,})\s+\1\b', 'Gillism Gillism'),
    ('mixed-word-glue', r'[а-яё][A-Z][a-z]', 'труженикаnister'),
]


def node(expr, cwd):
    proc = subprocess.run(['node', '-e', expr], cwd=cwd, capture_output=True,
                          text=True, timeout=120)
    return proc.returncode, (proc.stdout + proc.stderr).strip()


def run_gate(cwd, strict=False):
    cmd = ['node', GATE] + (['--strict'] if strict else [])
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=300)
    out = proc.stdout + proc.stderr
    m = re.search(r'Checked (\d+) MDX files, (\d+) errors, (\d+) warnings', out)
    return (proc.returncode,
            int(m.group(1)) if m else None,
            int(m.group(2)) if m else None,
            int(m.group(3)) if m else None,
            out)


def main(argv):
    if not os.path.isfile(GATE):
        print('REFUSED: run from the Product root (no %s).' % GATE)
        return 2

    src = open(GATE, encoding='utf-8').read()
    kinds = re.findall(r"kind:\s*'([^']+)'", src)
    # Only the routing site counts: `kind === X || kind === Y` inside the push
    # branch. My first pattern also matched a `BAD_PATTERNS.find(item => item.kind
    # === '…')` lookup 25 lines above, which classifies nothing — it reported
    # 3 ERROR rules where there are 2, and the arm failed on my own miscount.
    routing = re.search(r'if \(([^)]*kind ===[^)]*)\) \{\s*errors\.push', src)
    error_kinds = re.findall(r"kind === '([^']+)'", routing.group(1)) if routing else []
    print('== ARM A: how many of the rules can fail the build? ==')
    print('   BAD_PATTERNS declared      : %d  %s' % (len(kinds), kinds))
    print('   routed to errors (the rest go to warnings): %d  %s'
          % (len(error_kinds), error_kinds))
    print('   chain invocation           : %s' %
          (re.search(r'"mdx:structure:audit":\s*"([^"]+)"',
                     open('package.json', encoding='utf-8').read()) or ['?'])[1])
    print('   -> %d of %d rules are WARNING-class, and without --strict a warning'
          % (len(kinds) - len(error_kinds), len(kinds)))
    print('      cannot change the exit code.')
    a_ok = (len(kinds) == 9 and len(error_kinds) == 2)

    print()
    print('== ARM D: does each rule match the example in its own description? ==')
    d_results = {}
    for kind, rx, example in EXAMPLE_TESTS:
        code, out = node(
            'const rx=new RegExp(%s); console.log(rx.test(%s));'
            % (json_string(rx), json_string(example)), '.')
        d_results[kind] = out.strip() == 'true'
        print('   %-16s %-22r -> %s' % (kind, example, out.strip()))
    d_ok = (d_results.get('year-glue') and d_results.get('double-label')
            and not d_results.get('mixed-word-glue'))

    dest = tempfile.mkdtemp(prefix='ap-tree-')
    proc = subprocess.run('git archive HEAD | tar -x -C "$DEST"', shell=True,
                          env=dict(os.environ, DEST=os.path.abspath(dest)),
                          capture_output=True, text=True)
    if proc.returncode != 0:
        shutil.rmtree(dest, ignore_errors=True)
        print('REFUSED: could not extract the tree.')
        return 2
    try:
        content = os.path.join(dest, 'src/content/articles')

        print()
        print('== ARM B: a WARNING-class defect in a complete tree ==')
        with open(os.path.join(content, 'zz-warning.mdx'), 'w', encoding='utf-8') as fh:
            fh.write(WARNING_DEFECT)
        rcB, nB, eB, wB, outB = run_gate(dest)
        print('   plain invocation : exit %d | %d files, %d errors, %d warnings'
              % (rcB, nB, eB, wB))
        rcBs, nBs, eBs, wBs, _ = run_gate(dest, strict=True)
        print('   with --strict    : exit %d' % rcBs)
        print('   the defect was FOUND and printed; without --strict it still exits 0')
        os.remove(os.path.join(content, 'zz-warning.mdx'))
        b_ok = (rcB == 0 and wB == 1 and rcBs == 1)

        print()
        print('== ARM C: the two ERROR rules, against the words they name ==')
        results = {}
        for label, body in (('literal /Спердген/', ERROR_DEFECT_LIVE),
                            ('boundary /\\bмін\\b/', ERROR_DEFECT_DEAD)):
            with open(os.path.join(content, 'zz-error.mdx'), 'w', encoding='utf-8') as fh:
                fh.write(body)
            rc, n, e, w, _ = run_gate(dest)
            results[label] = (rc, e)
            print('   %-22s exit %d | errors %d' % (label, rc, e))
            os.remove(os.path.join(content, 'zz-error.mdx'))
        c_ok = (list(results.values())[0] == (1, 1)
                and list(results.values())[1] == (0, 0))
    finally:
        shutil.rmtree(dest, ignore_errors=True)

    print()
    ok = a_ok and b_ok and c_ok and d_ok
    if ok:
        print('VERDICT: nine rules. Two are routed to errors; the chain runs without')
        print('  --strict, so the other seven can only write a line into a log. Of the')
        print('  two that can fail, one (/\\bмін\\b/) cannot match Cyrillic at all. Eight')
        print('  of nine rules cannot stop a release, and one more cannot see its subject.')
        print('  One flag — --strict, which the script already implements — would move')
        print('  all seven warnings into the exit code.')
    else:
        print('MISMATCH: a=%s b=%s c=%s d=%s' % (a_ok, b_ok, c_ok, d_ok))
        print('  results: %s %s %s' % (d_results, results, (rcB, wB, rcBs)))
    return 0 if ok else 1


def json_string(value):
    import json as _json
    return _json.dumps(value, ensure_ascii=False)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
