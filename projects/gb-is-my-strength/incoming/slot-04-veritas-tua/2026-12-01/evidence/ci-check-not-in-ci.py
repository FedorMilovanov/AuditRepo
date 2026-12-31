#!/usr/bin/env python3
"""§AR arm E — `ci:check` is named after CI and no automated run invokes it.

    package.json  ci:check = cache-bust && validate:static-publication && workflows:check

The chain DOES run automatically — deploy.yml (push:main) and
deploy-candidate-contract.yml (pull_request) both run validate:static-publication.
The third segment does not. `workflows:check` is four scripts:

    check-workflows.js                            automatic (node-toolchain-contract, …)
    node-toolchain-pin-contract-test.mjs          automatic (node-toolchain-contract)
    github-actions-global-pin-contract-test.mjs   ONLY inside ci:check
    ci-browser-print-stability-contract-test.mjs  ONLY inside ci:check

and ci:check is invoked by dist-dry-run.yml, whose only trigger is manual.

Both orphaned contracts are real and working: this arm proves each one can
fail, so the finding is not «they are broken» but «they are never asked».
  * global-pin: unpinning actions/checkout to @v4 -> exit 1, names the line.
  * browser/print: removing the domcontentloaded reload anchor -> exit 1.
The subjects of the second one ship from route-registry-validators.yml and
print-paper-contract.yml, both of which do trigger on pull_request — so the
regression's blast radius is live while its guard is a button.

Control: the scan must find check-workflows.js reaching an automatic trigger.
If it cannot find the automation that exists, it is not trusted about the rest.
"""
import os, re, shutil, subprocess, sys, tempfile

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
WF = os.path.join(ROOT, ".github/workflows")
AUTO = ("push", "pull_request", "schedule", "workflow_run", "workflow_call")


def triggers(path):
    lines = open(path, encoding="utf-8").read().split("\n")
    i = next((n for n, l in enumerate(lines) if re.match(r"^on:", l)), None)
    if i is None:
        return []
    out, j = [], i + 1
    while j < len(lines) and (not lines[j].strip() or lines[j].startswith(" ")):
        m = re.match(r"^  ([a-z_]+):", lines[j])
        if m:
            out.append(m.group(1))
        j += 1
    return out


wf = [(f, triggers(os.path.join(WF, f)), open(os.path.join(WF, f), encoding="utf-8").read())
      for f in sorted(os.listdir(WF)) if f.endswith((".yml", ".yaml"))]

PARTS = ["check-workflows.js", "node-toolchain-pin-contract-test.mjs",
         "github-actions-global-pin-contract-test.mjs",
         "ci-browser-print-stability-contract-test.mjs"]

print("workflows:check parts and their automatic executors:")
auto, orphan = [], []
for p in PARTS:
    users = [(f, t) for f, t, b in wf
             if p in b and not re.search(r"^\s*-\s*['\"]?" + re.escape(p), b, re.M)]
    a = [f for f, t in users if any(x in AUTO for x in t)]
    print(f"  {p:46s} {a or 'NONE'}")
    (auto if a else orphan).append(p)

print(f"\nparts with an automatic run                 : {len(auto)} / {len(PARTS)}")
print(f"reachable only through the manual button    : {orphan}")
for f, t, b in wf:
    if re.search(r"npm run ci:check\b", b):
        print(f"`npm run ci:check` is invoked by           : {f}  triggers={t}")

# --- prove both orphaned contracts can fail ---
work = tempfile.mkdtemp(prefix="ar-ci-")
tree = os.path.join(work, "t")
os.makedirs(tree)
subprocess.run(f"git archive HEAD | tar -x -C {tree}", shell=True, cwd=ROOT, check=True)


def run(script):
    return subprocess.run(["node", script], cwd=tree, capture_output=True, text=True)


def mutate(path, old, new, count=-1):
    p = os.path.join(tree, path)
    s = open(p, encoding="utf-8").read()
    s2 = s.replace(old, new) if count < 0 else s.replace(old, new, count)
    assert s2 != s, f"mutation did not apply to {path}"
    open(p, "w", encoding="utf-8").write(s2)


print("\ncan the orphaned contracts fail?")
r = run("scripts/github-actions-global-pin-contract-test.mjs")
mutate(".github/workflows/deploy.yml",
       "uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1",
       "uses: actions/checkout@v4", 1)
r2 = run("scripts/github-actions-global-pin-contract-test.mjs")
print(f"  global-pin        clean exit {r.returncode}  ·  after unpinning: exit {r2.returncode}"
      f"  {'(fails on real violation)' if r.returncode == 0 and r2.returncode != 0 else '<-- INCONCLUSIVE'}")

r = run("scripts/ci-browser-print-stability-contract-test.mjs")
mutate("scripts/public-surface-cross-browser-matrix.mjs",
       "waitUntil: 'domcontentloaded'", "waitUntil: 'networkidle'")
r3 = run("scripts/ci-browser-print-stability-contract-test.mjs")
print(f"  browser/print     clean exit {r.returncode}  ·  after removing anchor: exit {r3.returncode}"
      f"  {'(fails on real regression)' if r.returncode == 0 and r3.returncode != 0 else '<-- INCONCLUSIVE'}")
shutil.rmtree(work, ignore_errors=True)

ctrl = [p for p in auto if p == "check-workflows.js"]
print(f"\ncontrol — check-workflows.js reaches an automatic trigger: "
      f"{'OK' if ctrl else 'BROKEN — finding withheld'}")
sys.exit(0 if ctrl else 1)
