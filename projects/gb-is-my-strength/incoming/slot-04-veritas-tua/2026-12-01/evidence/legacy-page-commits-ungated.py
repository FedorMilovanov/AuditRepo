#!/usr/bin/env python3
"""§AR arm C — history: how often did a page the chain polices get edited
with the chain never executing in the pull request.

Method, honest about its own trap: `git log --name-only -- <pathspec>` prints
only paths matching the pathspec, so every such commit looks ungated. Read the
full history once and filter here instead.

A commit is COUNTED when
  * it touches a page listed in data/public-content-baseline.json, and
  * that page is outside deploy-candidate-contract's pull_request filter (the
    only PR-time entry to the chain), and
  * the commit touches NO path inside that filter — so GitHub would not have
    started the gate at all.

Counting these is a count of late detection, not of damage: deploy.yml
(push: main, paths '**') still runs the chain. The finding is WHERE the
verdict arrives — after merge, not before it.
"""
import json, os, re, subprocess, collections

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
WF = os.path.join(ROOT, ".github/workflows/deploy-candidate-contract.yml")


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, check=True,
                          capture_output=True, text=True).stdout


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
gated = lambda f: any(r.match(f) for r in rx)

baseline = json.load(open(os.path.join(ROOT, "data/public-content-baseline.json")))
pages = [p["file"] for p in baseline["pages"]]
ungated_pages = [p for p in pages if not gated(p)]

log = git("log", "--no-merges", "--name-only", "--format=@@%h|%ad|%s", "--date=short")
allc, cur = [], None
for l in log.split("\n"):
    if l.startswith("@@"):
        cur = {"meta": l[2:], "files": []}; allc.append(cur)
    elif l.strip() and cur is not None:
        cur["files"].append(l.strip())

uset = set(ungated_pages)
commits = [c for c in allc if set(c["files"]) & uset]
silent = [c for c in commits if not any(gated(f) for f in c["files"])]

print(f"baseline pages                                       : {len(pages)}")
print(f"  outside the PR gate filter                         : {len(ungated_pages)}")
print(f"  of these, that have a tracked src/ page            : "
      f"{sum(1 for p in ungated_pages if os.path.isdir(os.path.join(ROOT,'src/pages',os.path.dirname(p))))}"
      f" (a src/ edit DOES start the gate)")
print(f"non-merge commits touching an ungated page           : {len(commits)}")
print(f"  where NO gated path was touched in the same commit : {len(silent)}"
      f"  ({100*len(silent)/max(len(commits),1):.0f}%)")
print(f"  commits whose ONLY changes were such pages         : "
      f"{sum(1 for c in silent if all(f in uset for f in c['files']))}")

print("\nmost recent:")
for c in silent[:10]:
    h, d, s = c["meta"].split("|", 2)
    print(f"  {h} {d} | {s[:58]:58s} | {len(c['files'])} file(s)")

print("\nby year:", dict(sorted(collections.Counter(
    c["meta"].split("|")[1][:4] for c in silent).items())))
