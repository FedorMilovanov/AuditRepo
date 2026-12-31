#!/usr/bin/env python3
"""§CN83 — the changelog/code consistency guard reads a file that never held the
changelog, so it has never compared anything.

§CG1: audit-pro.js G103 `changelogCodeConsistencyInfo`:
    const md = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
    const claimM = md.match(/\\*\\*AGENTS-r(\\d+)\\*\\*[\\s\\S]{0,3000}?(?:Total active guards:|Итог:)[^|]{0,200}?(\\d+)\\s*passed/);
    if (!claimM) { R.note('AGENTS.md: latest row has no machine-readable "NN passed" claim'); return; }

MEASURED ON THE ANCHOR, with the guard's OWN regex copied out of the product:
    AGENTS.md            : 0 rows `AGENTS-r`  -> match = null, every run, always
    AUDIT_HISTORY.md     : 95 rows `**AGENTS-rNN**` -> match = r212 = "164 passed"

So the data the guard wants exists — in the neighbouring file — one path change
away. The guard is not wrong about what to compare; it reads the wrong document.

SECOND LAYER, and it survives the path fix. Even reading the right file, it counts
    const okCount = (src.match(/R\\.ok\\(/g) || []).length;
i.e. TEXTUAL occurrences of `R.ok(` in audit-pro.js, not results. Occurrences are a
static property of the source; `R.passed` is a runtime quantity that grows once per
iteration inside loops. Counting occurrences is not counting results — the same
mistake as a grep that takes a mention for a check (§CB).

THIRD LAYER: the guard ends at `R.note`, which cannot fail a run (§CN82). So all
three faults are individually invisible.

CONTROLS
  A  the guard really reads AGENTS.md, not AUDIT_HISTORY.md (else it works)
  B  AGENTS.md really has zero `AGENTS-r` rows, so the regex cannot match
  C  AUDIT_HISTORY.md really has those rows and the same regex matches there
  D  the counted quantity is textual occurrences, not results
  E  the guard reports through R.note, which cannot fail the run
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
AUDIT = os.path.join(ROOT, "scripts/audit-pro.js")
AGENTS = os.path.join(ROOT, "AGENTS.md")
HISTORY = os.path.join(ROOT, "AUDIT_HISTORY.md")

src = open(AUDIT, encoding="utf-8").read()
agents = open(AGENTS, encoding="utf-8").read()
history = open(HISTORY, encoding="utf-8").read()

# ---- locate the guard by its own label, then copy ITS regex out of the source
start = src.find("G103. AGENTS-r-rXX changelog row consistency")
body = src[start:src.find("})();", start) + 5] if start >= 0 else ""

reads_agents = "path.join(ROOT, 'AGENTS.md')" in body
reads_history = "AUDIT_HISTORY" in body

regex_line = [l for l in body.splitlines() if "md.match(" in l]
pattern_src = None
if regex_line:
    m = re.search(r"md\.match\(/(.*)/\)", regex_line[0])
    if m:
        pattern_src = m.group(1)
regex = re.compile(pattern_src) if pattern_src else None

match_agents = regex.search(agents) if regex else None
match_history = regex.search(history) if regex else None

rows_agents = len(re.findall(r"AGENTS-r\d+", agents))
rows_history = len(re.findall(r"\*\*AGENTS-r\d+\*\*", history))

# ---- D: what the guard counts
counts_occurrences = re.search(r"src\.match\(/R\\\\?\.ok\\\\?\(/g\)", body) is not None
ok_occurrences = len(re.findall(r"R\.ok\(", src))
err_occurrences = len(re.findall(r"R\.err\(", src))

# how many R.ok( sit inside template strings within loops (a result multiplier)
loops = re.findall(r"for\s*\([^)]*\)\s*\{[\s\S]{0,4000}?\n\}", src)
in_loops = sum(len(re.findall(r"R\.ok\(", chunk)) for chunk in loops)

# ---- E: the reporting channel
reports_note = "R.note(" in body
reports_err = "R.err(" in body

print("A. WHICH FILE THE GUARD READS")
print(f"   body located            : {start >= 0}  ({len(body)} chars)")
print(f"   reads AGENTS.md         : {reads_agents}")
print(f"   reads AUDIT_HISTORY.md  : {reads_history}")
print()

print("B. AGENTS.md — THE FILE IT READS")
print(f"   `AGENTS-r` rows         : {rows_agents}")
print(f"   the guard's own regex   : {'MATCH' if match_agents else 'null  -> early return, every run'}")
print()

print("C. AUDIT_HISTORY.md — WHERE THE DATA IS")
print(f"   `**AGENTS-rNN**` rows   : {rows_history}")
if match_history:
    print(f"   the same regex matches  : r{match_history.group(1)} = «{match_history.group(2)} passed»")
else:
    print("   the same regex matches  : null")
print()

print("D. WHAT THE GUARD WOULD COUNT")
print(f"   counts textual R.ok(    : {counts_occurrences}")
print(f"   R.ok( occurrences       : {ok_occurrences}")
print(f"   R.err( occurrences      : {err_occurrences}")
print(f"   R.ok( inside loop bodies: {in_loops}")
print("   occurrences are a static property of the source; R.passed at runtime")
print("   grows once per iteration — the two are not the same quantity")
print()

print("E. HOW THE GUARD REPORTS")
print(f"   R.note (cannot fail)    : {reports_note}")
print(f"   R.err  (would fail)     : {reports_err}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", reads_agents and not reads_history, "the guard reads AGENTS.md and never AUDIT_HISTORY.md")
control("B", rows_agents == 0 and match_agents is None,
        "AGENTS.md has zero changelog rows, so the regex cannot match")
control("C", rows_history > 0 and match_history is not None,
        f"the data exists next door ({rows_history} rows) and the same regex matches")
control("D", counts_occurrences and ok_occurrences != (int(match_history.group(2)) if match_history else -1),
        f"it counts occurrences ({ok_occurrences}), not results (claim says "
        f"{match_history.group(2) if match_history else '?'})")
control("E", reports_note and not reports_err,
        "it reports through R.note, which cannot fail a run")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: the guard that declares changelog/code consistency reads AGENTS.md")
print(f"         (0 changelog rows) instead of AUDIT_HISTORY.md ({rows_history}). Its regex")
print("         cannot match, so it has never compared anything; had the path been right")
print("         it would have counted source occurrences, not results; and it reports")
print("         through a channel that cannot fail.")
sys.exit(0)
