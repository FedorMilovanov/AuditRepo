#!/usr/bin/env python3
"""§AR arm D — a real stale revision on a real page, and what the step says.

Arm B: 43 of 43 baseline pages are in cache-bust's protected set; the only
inspected HTML is 404.html (13 refs, all fresh) plus three verification stubs.

Arm D asks the operational question — if a baselined page carries a stale
?version, does the step notice? It cannot, because it skips the file. Read-only
measurement, and a control proves the harness itself works.

CONTROL FIRST: break the same reference in 404.html, which IS inspected.
If the control does not fail, the harness is broken and the arm reports
nothing rather than reporting a defect.
"""
import json, os, re, shutil, subprocess, tempfile

PRODUCT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
work = tempfile.mkdtemp(prefix="ar-blind-")
tree = os.path.join(work, "tree")
os.makedirs(tree)
subprocess.run(f"git archive HEAD | tar -x -C {tree}", shell=True, cwd=PRODUCT, check=True)


def run(rel, marker="v=BADHASH"):
    """Corrupt the first ?v= on `rel`, run the real script, restore."""
    p = os.path.join(tree, rel)
    orig = open(p, encoding="utf-8").read()
    broken, n = re.subn(r"\?v=[0-9a-f]{6,8}", "?" + marker, orig, count=1)
    if n == 0:
        return None
    open(p, "w", encoding="utf-8").write(broken)
    r = subprocess.run(["node", "scripts/cache-bust.js"], cwd=tree,
                       capture_output=True, text=True)
    open(p, "w", encoding="utf-8").write(orig)
    return r


cases = [
    ("404.html", "CONTROL (inspected)"),
    ("baptisty-rossii/spravochnik/index.html", "baselined page (protected)"),
    ("articles/kod-da-vinchi/index.html", "baselined page (protected)"),
    ("nagornaya/chast-1/index.html", "baselined page (protected)"),
]
print(f"{'file':44s} {'role':28s} {'exit':>4s}  verdict")
results = []
for rel, role in cases:
    r = run(rel)
    if r is None:
        print(f"{rel:44s} {role:28s} {'-':>4s}  no ?v= reference found")
        continue
    verdict = "DETECTED" if r.returncode else "NOT DETECTED"
    results.append((rel, role, r.returncode, verdict))
    print(f"{rel:44s} {role:28s} {r.returncode:>4d}  {verdict}")

control = [x for x in results if "CONTROL" in x[1]]
ctrl_ok = bool(control and control[0][2] != 0)
print(f"\ncontrol (stale ?v= in an inspected file fails the step): "
      f"{'OK' if ctrl_ok else 'BROKEN — harness invalid, finding withheld'}")

if ctrl_ok:
    silent = [x[0] for x in results if "protected" in x[1] and x[2] == 0]
    print(f"baselined pages that accepted a stale ?v= without a word: {len(silent)}"
          f" / {len([x for x in results if 'protected' in x[1]])}")
    for f in silent:
        print("   ", f)

shutil.rmtree(work, ignore_errors=True)
raise SystemExit(0 if ctrl_ok else 1)
