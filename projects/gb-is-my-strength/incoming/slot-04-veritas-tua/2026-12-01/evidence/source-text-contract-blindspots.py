#!/usr/bin/env python3
"""§AS — two chain contracts assert on source TEXT, and text is not behaviour.

ci-browser-print-stability-contract-test.mjs and node-toolchain-pin-contract-test.mjs
read a .mjs source with readFileSync and assert with assert.match / doesNotMatch.
No parse, no comment stripping, no execution. Three consequences, each measured
in a throwaway `git archive` copy (never Product):

  1. POSITIVE assertion satisfied by a comment.
     Remove `await page.reload({ waitUntil: 'domcontentloaded' })` from the code,
     leave the exact string in a // comment -> contract PASSES with the behaviour
     deleted. Same for the `.mso-backdrop` selector.

  2. NEGATIVE assertion satisfied by spelling.
     `assert.doesNotMatch(browser, /force:\\s*true/)` forbids a literal. Inject
     `{ force: FORCED }` with `const FORCED = true` -> identical behaviour,
     contract PASSES.

  3. The subjects move without the guards moving.
     scripts/print-pagination-contract.mjs has 31 commits; 1 also touched the
     contract file. scripts/public-surface-cross-browser-matrix.mjs: 5 commits,
     0 touched the contract.

None of this says the contracts are wrong today — they are green and their anchors
are present. It says a green result from them carries no information about whether
the behaviour they name still exists.

Control: an honest contract must FAIL when the behaviour is genuinely gone. The
same mutation with the text removed entirely makes both contracts exit 1 — so the
harness detects real removal and misses substitution.
"""
import os, re, shutil, subprocess, sys, tempfile

PRODUCT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
CONTRACT = "scripts/ci-browser-print-stability-contract-test.mjs"
MATRIX = "scripts/public-surface-cross-browser-matrix.mjs"


def fresh(dst):
    shutil.rmtree(dst, ignore_errors=True)
    os.makedirs(dst)
    subprocess.run(f"git archive HEAD | tar -x -C {dst}", shell=True, cwd=PRODUCT, check=True)


def run(dst, script=CONTRACT):
    return subprocess.run(["node", script], cwd=dst, capture_output=True, text=True).returncode


def edit(dst, rel, old, new, count=1):
    p = os.path.join(dst, rel)
    s = open(p, encoding="utf-8").read()
    assert old in s, f"anchor missing in {rel}: {old[:40]}"
    open(p, "w", encoding="utf-8").write(s.replace(old, new, count))


base = tempfile.mkdtemp(prefix="as-base-")
probe = tempfile.mkdtemp(prefix="as-probe-")
fresh(base)
fresh(probe)

rc0 = run(base)
print(f"clean tree                              : contract exit {rc0}")

# --- 1a: behaviour removed, text survives in a comment ---
edit(probe, MATRIX,
     "await page.reload({ waitUntil: 'domcontentloaded' });",
     "await page.reload({ waitUntil: 'networkidle' });  // OLD: page.reload({ waitUntil: 'domcontentloaded' })",
     count=-1)
rc1 = run(probe)
print(f"reload anchor: code removed, kept in //  : contract exit {rc1}"
      f"  {'<-- PASSES WITH BEHAVIOUR GONE' if rc1 == 0 else ''}")

# --- 1b: selector removed, name survives in a comment ---
fresh(probe)
edit(probe, MATRIX,
     "'.gill-settings-overlay,.mso-backdrop,.mso-panel'",
     "'.gill-settings-overlay,.mso-panel'")
edit(probe, MATRIX,
     "await page.reload({ waitUntil: 'networkidle' });" if False else
     "await page.reload({ waitUntil: 'domcontentloaded' });",
     "await page.reload({ waitUntil: 'domcontentloaded' });  // .mso-backdrop is no longer needed",
     count=1)
rc2 = run(probe)
print(f".mso-backdrop: selector removed, in //   : contract exit {rc2}"
      f"  {'<-- PASSES WITH SELECTOR GONE' if rc2 == 0 else ''}")

# --- 2: forbidden literal expressed through a variable ---
fresh(probe)
edit(probe, MATRIX,
     "await close.click({ timeout: 3000 });",
     "const FORCED = true;\n  await close.click({ timeout: 3000, force: FORCED });")
rc3 = run(probe)
note3 = "  <-- PASSES, the doesNotMatch literal never appears" if rc3 == 0 else ""
print(f"force-click via a variable               : contract exit {rc3}" + note3)

# --- control: genuine removal must fail ---
fresh(probe)
edit(probe, MATRIX,
     "await page.reload({ waitUntil: 'domcontentloaded' });",
     "await page.reload({ waitUntil: 'networkidle' });", count=-1)
rc4 = run(probe)
print(f"CONTROL — anchor deleted outright        : contract exit {rc4}"
      f"  {'(fails on real removal: harness works)' if rc4 != 0 else '<-- BROKEN'}")

# --- 3: churn in the subjects ---
def commits(path):
    out = subprocess.run(["git", "log", "--format=%h", "--", path],
                         cwd=PRODUCT, capture_output=True, text=True, check=True).stdout.split()
    return out


def also_touched(sha, path):
    files = subprocess.run(["git", "show", "--name-only", "--format=", sha],
                           cwd=PRODUCT, capture_output=True, text=True, check=True).stdout
    return path in files


print("\nchurn vs guard:")
for subj in ("scripts/print-pagination-contract.mjs", MATRIX):
    cs = commits(subj)
    guard = sum(1 for c in cs if also_touched(c, CONTRACT))
    print(f"  {subj:46s} {len(cs):3d} commits · {guard} also touched the contract")

shutil.rmtree(base, ignore_errors=True)
shutil.rmtree(probe, ignore_errors=True)
ok = rc0 == 0 and rc1 == 0 and rc2 == 0 and rc3 == 0 and rc4 != 0
print(f"\nall three bypasses pass and the control fails: {'CONFIRMED' if ok else 'INCONCLUSIVE'}")
sys.exit(0 if ok else 1)
