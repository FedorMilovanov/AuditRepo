#!/usr/bin/env python3
"""§AR — the only PR-time gate that runs the 52-command chain, and its blind spot.

Chain entry points, read from the tree:
    ci:check                    -> dist-dry-run.yml        (workflow_dispatch ONLY)
    validate:static-publication -> deploy.yml              (push: main ONLY)
                                -> deploy-candidate-contract.yml  (pull_request)  <-- the one
Of the three, only deploy-candidate-contract.yml can stop a defect before merge.

Its `paths:` filter is read from the file itself and applied to every tracked
path; nothing is hardcoded here. Two controls run first, so a broken matcher
cannot quietly "prove" a defect:
    control A  a path the filter obviously covers must be reported covered
    control B  a nested index.html must be reported uncovered (GitHub's `*.html`
               does not cross `/`; a matcher that lets it cross is wrong here
               in the safe direction and would hide the finding)
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
WF = os.path.join(ROOT, ".github/workflows/deploy-candidate-contract.yml")


def glob_to_re(p):
    i, out = 0, []
    while i < len(p):
        c = p[i]
        if c == "*":
            if p[i:i + 2] == "**":
                out.append(".*"); i += 2
                if p[i:i + 1] == "/":
                    i += 1
                continue
            out.append("[^/]*")
        elif c == "?":
            out.append("[^/]")
        else:
            out.append(re.escape(c))
        i += 1
    return re.compile("^" + "".join(out) + "$")


# --- read the paths: block that belongs to pull_request, by indentation ---
lines = open(WF, encoding="utf-8").read().split("\n")
pats, in_pr = [], False
for i, l in enumerate(lines):
    if re.match(r"^  pull_request:", l):
        in_pr = True
    elif in_pr and re.match(r"^  [a-z_]+:", l):
        break
    elif in_pr and re.match(r"^    paths:\s*$", l):
        j = i + 1
        while j < len(lines) and lines[j].startswith("      - "):
            pats.append(lines[j].strip()[2:].strip().strip('"').strip("'"))
            j += 1
        break

rx = [glob_to_re(p) for p in pats]
covered = lambda f: any(r.match(f) for r in rx)

# --- controls, before any claim ---
assert covered("scripts/audit-pro.js"), "control A failed: matcher rejects a path it must accept"
assert covered("src/pages/index.astro"), "control A failed"
assert not covered("baptisty-rossii/index.html"), \
    "control B failed: matcher lets *.html cross '/' — results would be meaningless"
print("control A (scripts/**, src/** accepted)      : OK")
print("control B (*.html does not cross '/' )       : OK")
print(f"paths on pull_request                        : {len(pats)}")

files = subprocess.run(["git", "ls-files"], cwd=ROOT, check=True,
                       capture_output=True, text=True).stdout.splitlines()
baseline = json.load(open(os.path.join(ROOT, "data/public-content-baseline.json"),
                          encoding="utf-8"))["pages"]

ungated = [p["file"] for p in baseline if not covered(p["file"])]
gated = [p["file"] for p in baseline if covered(p["file"])]
print(f"\nbaseline pages                               : {len(baseline)}")
print(f"  can start the PR chain gate                : {len(gated)}  {[p for p in gated]}")
print(f"  cannot                                     : {len(ungated)}")
clusters = {}
for f in ungated:
    d = "/".join(f.split("/")[:-1]) or "(root)"
    clusters[d] = clusters.get(d, 0) + 1
for k, v in sorted(clusters.items()):
    print(f"     {v:3d}  {k}")
print(f"\ntracked files that cannot start the gate     : "
      f"{sum(1 for f in files if not covered(f))} / {len(files)}")
sys.exit(0)
