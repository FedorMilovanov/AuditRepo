#!/usr/bin/env python3
"""§AJ — who RUNS the gates?

The previous wave found a gate that was red on the audited anchor
(`reader-citation-atomic-source-contract.cjs`) and asked why nobody knew. This
script answers the question structurally: a check that nothing invokes cannot
report anything, no matter how loudly it fails.

Run from the Product root:

    python3 gate-census.py                # census + the orphaned set
    python3 gate-census.py --run          # also execute the dist-INDEPENDENT
                                          # orphans and classify why each fails
    python3 gate-census.py --check        # compare against gate-census.txt

Exit codes: 0 = census reproduced what the report states; 1 = it did not;
2 = refused (not run from Product, so nothing was measured).

§AF applies: this file asserts and exits non-zero. §AD applies: an empty script
set refuses instead of reporting «0 gates, all fine». §AA applies: the
denominator is every check in scripts/, discovered by walking the directory,
not a list I typed.
"""
import glob
import json
import os
import re
import subprocess
import sys

SCRIPTS = 'scripts'
# A file is a CHECK if it can fail: it throws, asserts, or sets a status code.
CHECK_RE = re.compile(r"require\('node:assert|assert\.|process\.exitCode|"
                      r"process\.exit\(1\)|throw new Error")
# A check is dist-DEPENDENT if it mentions a built dist tree. dist/ is gitignored
# (`.gitignore:28`), so such a check can never pass in a clean CI checkout —
# which is the mechanical reason a whole family of them was never wired.
DIST_RE = re.compile(r"""['"]dist['"]|DIST_ROOT|path\.join\(\s*\w*dist\w*\s*,"""
                     r"""|path\.resolve\([^)]*['"]dist['"]""", re.I)


def discover():
    """Every candidate script, by walking scripts/ — not a hand-kept list."""
    out = []
    for pat in ('*.cjs', '*.mjs', '*.js'):
        out += glob.glob(os.path.join(SCRIPTS, pat))
    return sorted(set(out))


def seeds():
    """Everything that could plausibly launch a script: npm scripts + workflows."""
    with open('package.json', encoding='utf-8') as fh:
        pkg = json.load(fh)
    out = list(pkg.get('scripts', {}).values())
    for path in glob.glob('.github/workflows/*.yml') + glob.glob('.github/workflows/*.yaml'):
        out.append(open(path, encoding='utf-8', errors='ignore').read())
    return out


def reachable(seed_texts):
    """Transitive: a runner may name a launcher that names the check.

    A flat substring test would be wrong here, and I checked: 13 workflows
    mention `scripts/*` patterns and one (`interactive-audit-runner.js`) spawns
    a hard-coded list of guards. Following references to a fixed point is the
    only way to avoid calling a wired check an orphan.
    """
    seen = set()
    queue = list(seed_texts)
    while queue:
        text = queue.pop()
        for ref in re.findall(r'([A-Za-z0-9_.\-/]+\.(?:cjs|mjs|js))', text):
            base = os.path.basename(ref)
            if base in seen:
                continue
            seen.add(base)
            path = os.path.join(SCRIPTS, base)
            if os.path.exists(path):
                queue.append(open(path, encoding='utf-8', errors='ignore').read())
    return seen


def census():
    cands = discover()
    if not cands:
        print('REFUSED: no scripts under %s/ — nothing measured.' % SCRIPTS)
        sys.exit(2)
    reach = reachable(seeds())
    with open('package.json', encoding='utf-8') as fh:
        npm = ' '.join(json.load(fh).get('scripts', {}).values())
    checks, orphans = [], []
    for path in cands:
        text = open(path, encoding='utf-8', errors='ignore').read()
        if not CHECK_RE.search(text):
            continue
        base = os.path.basename(path)
        checks.append((base, path, text))
        if base not in reach:
            orphans.append((base, path, text))
    return len(cands), checks, orphans, reach, npm


def classify(orphans):
    """Split the orphans by WHY they are orphans — the difference is the finding.

    Three buckets, and they are not interchangeable:
      needs-dist   — asserts on a gitignored build tree; cannot pass in CI
      needs-env    — needs node_modules / a cache / a browser; unrunnable here
      red-on-content — runs from the repository alone and DISAGREES with it
    Only the third is a defect the repository is carrying right now.
    """
    dist, pure = [], []
    for base, path, text in orphans:
        (dist if DIST_RE.search(text) else pure).append((base, path, text))
    return dist, pure


WRITE_RE = re.compile(r"writeFileSync|fs\.write|appendFileSync|mkdirSync|"
                      r"createWriteStream|writeFile\(")


def is_writer(text):
    """Can this script modify the tree it is run in?

    This matters more than it sounds. The first version of this script executed
    all 52 dist-free orphans in Product directly. THREE of them are atlas
    writers, and they rewrote data/atlas-inventory-baseline.json,
    data/atlas/generated/labels-levant.json and data/atlas/places-draft.json —
    4 762 deleted lines. Product is read-only for this audit (§K). The damage
    was reverted with `git checkout --` and the tree verified clean at
    b3b054c31, but the instrument was wrong and the finding is: 35 of the 52
    dist-free orphans CAN write, and a census that runs them is a mutation, not
    an observation.
    """
    return bool(WRITE_RE.search(text))


def runnable(pure):
    ok, env, red, timeout, usage = [], [], [], [], []
    writer = []
    for base, path, text in pure:
        if is_writer(text):
            # NEVER executed against Product: a check that writes is not a
            # check under a read-only protocol.
            writer.append(base)
            continue
        try:
            proc = subprocess.run(['node', path], capture_output=True, text=True, timeout=60)
        except subprocess.TimeoutExpired:
            timeout.append(base)
            continue
        out = proc.stdout + proc.stderr
        if proc.returncode == 0:
            ok.append(base)
            continue
        # A non-zero exit is NOT automatically a verdict about the repository.
        # Five of the first six «red» results were the tool asking for something
        # it did not get: a CLI with no arguments, a missing dist tree, a
        # network fetch, a cache file. Classifying those as content defects is
        # precisely the error this audit keeps finding, so the buckets are
        # named for the CAUSE, and only the last one is a claim about the code:
        #   usage    — invoked without its required arguments
        #   env      — missing module, browser, cache, network, or build tree
        #   content  — ran against this repository and disagreed with it
        env_markers = ('Cannot find module', 'ERR_MODULE_NOT_FOUND', 'playwright',
                       'нет кэша', 'Missing production-like dist', 'ENOENT',
                       'TLS connection', 'socket disconnected', 'ECONNREFUSED')
        usage_markers = ('usage:', 'Supply exactly one', 'Missing required',
                         'must be called with', 'no arguments')
        if any(m in out for m in usage_markers):
            usage.append(base)
        elif any(m in out for m in env_markers):
            env.append(base)
        else:
            red.append((base, out.strip().split('\n')[0][:120]))
    return ok, env, red, timeout, usage, writer


def main(argv):
    if not (os.path.isdir(SCRIPTS) and os.path.isfile('package.json')):
        print('REFUSED: run from the Product root (no scripts/ or package.json).')
        print('  Nothing was measured, so nothing is reported as clean.')
        return 2

    total, checks, orphans, reach, npm = census()
    dist, pure = classify(orphans)

    print('scripts/ files                       : %d' % total)
    print('  are checks (can fail)              : %d' % len(checks))
    print('  invoked by npm or a workflow       : %d' % (len(checks) - len(orphans)))
    print('  INVOKED BY NOTHING                 : %d' % len(orphans))
    print('     of which assert on gitignored dist/ : %d' % len(dist))
    print('     of which never touch dist/          : %d' % len(pure))
    print()

    if '--run' in argv:
        ok, env, red, timeout, usage, writer = runnable(pure)
        print('the %d dist-independent orphans, executed:' % len(pure))
        print('  GREEN today                              : %d' % len(ok))
        print('  cannot run here (module/browser/cache/net): %d' % len(env))
        print('  needs required arguments                  : %d' % len(usage))
        print('  RED on content                            : %d' % len(red))
        print('  NOT RUN — would write into Product        : %d' % len(writer))
        if timeout:
            print('  timed out                                : %d  %s' % (len(timeout), timeout))
        print()
        for base, msg in red:
            print('  RED: %-46s %s' % (base, msg))
        print()
        print('VERDICT: %d gates run by nothing; %d of them read this repository '
              'alone and disagree with it' % (len(orphans), len(red)))
        if red:
            return 1

    if '--check' in argv:
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gate-census.txt')
        if not os.path.exists(path):
            print('REFUSED: no gate-census.txt. Generate: python3 %s > gate-census.txt' % __file__)
            return 2
        recorded = {}
        for line in open(path, encoding='utf-8'):
            m = re.match(r'^(\w[\w\-/.]*)\t(\d+)$', line.strip())
            if m:
                recorded[m.group(1)] = int(m.group(2))
        measured = {'script_files': total, 'checks': len(checks),
                    'wired': len(checks) - len(orphans), 'orphan': len(orphans),
                    'orphan_dist': len(dist), 'orphan_pure': len(pure)}
        moved = [(k, recorded.get(k), v) for k, v in measured.items() if recorded.get(k) != v]
        print('%d figures compared against %d recorded' % (len(measured), len(recorded)))
        if moved:
            print('VERDICT: FAIL — the census moved without the document being updated:')
            for k, was, now in moved:
                print('  %-16s was %-6s now %s' % (k, was, now))
            return 1
        print('VERDICT: PASS — every census figure still holds')
        return 0

    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
