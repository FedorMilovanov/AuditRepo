#!/usr/bin/env python3
"""§CN84 — two components with zero imports, and both are guarded by machinery that
cannot tell the difference between "used" and "present".

§CJ. A file nobody imports is junk. Here the junk is PROTECTED:

  1. .github/workflows/vosk-loader-failure-state.yml lists
     src/components/baptisty-rossii/BaptistyRossiiBody.astro in `paths:` of BOTH
     triggers. Editing that file cannot change any page, and still starts a run.
  2. scripts/owner-ui-regression-guard.js:120 asserts that
     ui/premium-controls/PremiumControlAnchor.astro exists and contains
     `data-pc-anchor`. The guard is green precisely because nobody deleted the file
     it guards.

So the guard makes a dead file immortal: delete it and the guard goes red.

THE CONTRAST THAT MAKES IT A DEFECT, not just tidy-up: the same workflow lists two
siblings in the same directory — BaptistyRossiiBookLanding.astro and
BaptistyRossiiSpravochnikBody.astro — and BOTH are imported twice. The list is not
"declared paths are irrelevant"; it is a list that mostly holds live files and holds
one dead one, with nothing distinguishing them.

CONTROLS
  A  both files really have zero importers (the premise)
  B  the workflow really lists the dead one in BOTH triggers
  C  the guard really asserts on the dead file's existence/marker
  D  the siblings in the SAME list really are imported, so the list is not inert
  E  the guard's assertion would fail if the file were deleted — i.e. the protection
     is real, not decorative
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
BODY = "src/components/baptisty-rossii/BaptistyRossiiBody.astro"
ANCHOR = "src/components/ui/premium-controls/PremiumControlAnchor.astro"
WF = os.path.join(ROOT, ".github/workflows/vosk-loader-failure-state.yml")
GUARD = os.path.join(ROOT, "scripts/owner-ui-regression-guard.js")
SIBLINGS = [
    "src/components/baptisty-rossii/BaptistyRossiiBookLanding.astro",
    "src/components/baptisty-rossii/BaptistyRossiiSpravochnikBody.astro",
]

wf = open(WF, encoding="utf-8").read()
guard = open(GUARD, encoding="utf-8").read()


def importers(target):
    """count references from src/ excluding the file's own definition"""
    base = os.path.basename(target)
    stem = base.rsplit(".", 1)[0]
    n = 0
    hits = []
    for root, _, files in os.walk(os.path.join(ROOT, "src")):
        for f in files:
            p = os.path.join(root, f)
            if os.path.relpath(p, ROOT) == target:
                continue
            try:
                t = open(p, encoding="utf-8", errors="ignore").read()
            except Exception:
                continue
            if stem in t:
                n += 1
                hits.append(os.path.relpath(p, ROOT))
    return n, hits


body_n, body_hits = importers(BODY)
anchor_n, anchor_hits = importers(ANCHOR)

print("A. THE PREMISE — WHO IMPORTS THEM")
print(f"   {BODY}")
print(f"     importers in src/ : {body_n}  {body_hits if body_hits else ''}")
print(f"   {ANCHOR}")
print(f"     importers in src/ : {anchor_n}  {anchor_hits if anchor_hits else ''}")
print()

# B: the workflow lists it in both triggers
triggers = re.findall(r"^\s*(push|pull_request):\s*$", wf, re.M)
body_in_wf = wf.count(BODY)
print("B. THE WORKFLOW")
print(f"   triggers            : {triggers}")
print(f"   lists the dead file : {body_in_wf} time(s)")
print()

# C: the guard asserts
# a COMMENTED-OUT assert is not an assert: skip lines whose first token is a comment.
# (This is the §CN73 lesson applied to my own probe: a mention is not a check.)
guard_line = [
    l.strip() for l in guard.splitlines()
    if "PremiumControlAnchor" in l and not l.strip().startswith("//")
]
asserts_existence = any(l.startswith("mustContain(") for l in guard_line)
print("C. THE GUARD")
print(f"   asserts on the file : {asserts_existence}")
if guard_line:
    print(f"   line :120 -> {guard_line[0][:100]}")
print()

# D: siblings are alive
sib = []
for s in SIBLINGS:
    n, _ = importers(s)
    sib.append((os.path.basename(s), n))
print("D. THE SAME LIST, FOR CONTRAST")
for name, n in sib:
    print(f"   {name:38s} importers: {n}")
print()

# E: would the guard fail if deleted? read mustContain's implementation
must_impl = re.search(r"function mustContain\(([^)]*)\)\s*\{([\s\S]{0,500}?)\n\}", guard)
reads_file = must_impl is not None and ("readFileSync" in must_impl.group(2) or "read(" in must_impl.group(2))
print("E. IS THE PROTECTION REAL?")
print(f"   mustContain reads the file : {reads_file}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", body_n == 0 and anchor_n == 0, "both files have zero importers in src/")
control("B", body_in_wf >= 2 and set(triggers) == {"push", "pull_request"},
        f"the workflow lists the dead component {body_in_wf} times across {triggers}")
control("C", asserts_existence, "the guard asserts the dead file exists and carries its marker")
control("D", all(n > 0 for _, n in sib),
        f"the siblings in the same list are imported: {sib}")
control("E", reads_file, "mustContain reads the file from disk, so deleting it would fail")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: two zero-import components are each guarded — one by a workflow that")
print(f"         starts a run when it changes ({body_in_wf} path entries), one by a guard")
print("         asserting its existence. Both siblings in the same list are imported twice.")
print("         The list and the guard make a dead file immortal, not verified.")
sys.exit(0)
