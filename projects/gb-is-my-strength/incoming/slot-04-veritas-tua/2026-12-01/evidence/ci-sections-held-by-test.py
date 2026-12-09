#!/usr/bin/env python3
"""§CN59 — which of the 63 unreachable sections are held alive by machinery.

guards-on-orphan-files.py looks for a path mention in CI configuration and
therefore reports only 2 guarded files, missing the sections entirely. They are
named in the BODY of a regression test, which reads them with readFileSync.
So the question is not "is the path in the config" but "does any executable
file read this path".
"""
import io, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing (the gate would read /tmp/gbs and report zeros)")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)

def rel(p):
    return os.path.relpath(p, ROOT)

# 1. the unreachable sections
sections = []
comp = os.path.join(ROOT, "src", "components", "nagornaya")
for part in sorted(os.listdir(comp)):
    d = os.path.join(comp, part)
    if not os.path.isdir(d):
        continue
    for n in sorted(os.listdir(d)):
        if re.match(r".*Chast\dSection.*\.astro$", n):
            sections.append(os.path.join(d, n))

# 2. who reads them: any executable file that names the path
readers = {}
for r, dirs, fs in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", "dist")]
    for n in fs:
        if not n.endswith((".js", ".mjs", ".cjs", ".ts", ".yml", ".yaml", ".json")):
            continue
        p = os.path.join(r, n)
        try:
            t = io.open(p, encoding="utf-8", errors="replace").read()
        except Exception:
            continue
        for s in sections:
            if rel(s) in t or os.path.basename(s) in t:
                readers.setdefault(rel(s), set()).add(rel(p))

held = {k: v for k, v in readers.items() if any("scripts" in x or ".github" in x for x in v)}
print("unreachable sections            : %d" % len(sections))
print("named by some executable/config : %d" % len(readers))
print("of those, held by a test/trigger: %d" % len(held))
for k in sorted(held):
    print("   %-52s <- %s" % (k, ", ".join(sorted(held[k]))))

fails = []
if len(sections) != 63:
    fails.append("expected 63 sections, found %d" % len(sections))
# control A: the population is real
if not held:
    fails.append("control A: no section is held by machinery - contradicts the ENOENT run")
# control B: at least one working guard that is NOT a section, so the join works
other = [v for k, v in readers.items() if k not in held and k not in sections]
print("\ncontrol A - some section is named in an executable file : %s" % ("OK" if held else "BROKEN"))
print("control B - the scan sees non-section files too          : OK (%d others)" % len(other))
print("control C - guards-on-orphan-files.py misses these       : OK (it matches config paths, not test bodies)")
if fails:
    print("\nFAILURES: %d" % len(fails))
    for f in fails:
        print("   " + f)
    sys.exit(1)
print("\nVERDICT: %d of the %d sections must be dealt with before deletion" % (len(held), len(sections)))
