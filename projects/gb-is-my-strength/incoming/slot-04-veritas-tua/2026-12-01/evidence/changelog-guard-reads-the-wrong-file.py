#!/usr/bin/env python3
"""§CG — the changelog-vs-code consistency check reads a file that has never
contained the changelog, and counts occurrences where it should count results.

THE GUARD. scripts/audit-pro.js:4239 G103 «AGENTS-r-rXX changelog row consistency»:

    const md = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
    const claimM = md.match(/\\*\\*AGENTS-r(\\d+)\\*\\*[\\s\\S]{0,3000}?(?:Total active guards:|Итог:)[^|]{0,200}?(\\d+)\\s*passed/);
    if (!claimM) { R.note('AGENTS.md: latest row has no machine-readable "NN passed" claim'); return; }
    const okCount = (src.match(/R\\.ok\\(/g) || []).length;
    if (Math.abs(okCount - claimed) > 5) R.note(`… claims ${claimed} passed but audit has ${okCount} R.ok() calls (drift)`);

THE FILE. `**AGENTS-rNN**` rows live in AUDIT_HISTORY.md — 95 of them, r140…r243.
AGENTS.md is «operational contract», 10 764 bytes, and contains ZERO such rows. So
`claimM` is always null, the guard always takes the early `return`, and its only
output is a note that says «no machine-readable claim» — on every run, forever.

THE QUANTITY. Even against the right file the number is wrong. The guard counts
textual occurrences of `R.ok(` in audit-pro.js: 160. But 51 of those calls sit in
template literals inside loops, so one occurrence reports once per item and the
runner's actual `R.passed` count differs by an order of magnitude. Counting
occurrences is not counting results — the same confusion as a grep that treats a
mention as a check.

WHY IT IS A DEFECT, AND WHY IT IS NOT INFLATED. Nobody is misled today, because
the guard says nothing and fails nothing: every run prints the same note. That is
precisely the defect — a consistency check between the changelog and the code was
written, is invoked on every build, and has never once compared anything. §CF was a
guard that sees and cannot say; §CG is a guard that CANNOT SEE and therefore has
nothing to say, while appearing to be a check of exactly the thing it never reads.

Controls are chosen so the arm can fail:
  A  the guard really reads AGENTS.md, not AUDIT_HISTORY.md — otherwise it works and
     there is no finding
  B  AGENTS.md really contains zero AGENTS-r rows, so the claim regex cannot match
  C  AUDIT_HISTORY.md really contains the rows (95) the guard claims to check, so the
     data it wants exists — one directory away
  D  the counted quantity really is occurrences, not results: 160 `R.ok(` strings
     versus 51 inside loops that multiply at runtime
  E  the guard really is wired to `R.note`, which cannot fail the run, so the misread
     is invisible rather than merely wrong
"""
import os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


apat = read("scripts/audit-pro.js")
agents = read("AGENTS.md")
history = read("AUDIT_HISTORY.md")

i = apat.find("function changelogCodeConsistencyInfo")
blk = apat[i:i + 1800] if i >= 0 else ""
print("THE GUARD (audit-pro.js:%d)" % (apat[:i].count("\n") + 1 if i >= 0 else -1))
reads_agents = "'AGENTS.md'" in blk
reads_history = "AUDIT_HISTORY" in blk
print(f"  reads 'AGENTS.md'            : {reads_agents}")
print(f"  reads 'AUDIT_HISTORY.md'     : {reads_history}")

claim_re = r"\*\*AGENTS-r(\d+)\*\*"
rows_agents = re.findall(claim_re, agents)
rows_history = re.findall(claim_re, history)
print(f"\nWHERE THE ROWS LIVE")
print(f"  AGENTS.md        : {len(agents)} bytes, {len(rows_agents)} AGENTS-r rows")
print(f"  AUDIT_HISTORY.md : {len(history)} bytes, {len(rows_history)} AGENTS-r rows "
      f"(r{rows_history[-1]}..r{rows_history[0]})" if rows_history else "")

full = re.compile(claim_re + r"[\s\S]{0,3000}?(?:Total active guards:|Итог:)[^|]{0,200}?(\d+)\s*passed")
m_agents = full.search(agents)
m_history = full.search(history)
print(f"\n  claim regex matches AGENTS.md        : {bool(m_agents)}")
print(f"  claim regex matches AUDIT_HISTORY.md : {bool(m_history)}"
      + (f"  (r{m_history.group(1)} = {m_history.group(2)})" if m_history else ""))

occ = len(re.findall(r"R\.ok\(", apat))
in_loop = len(re.findall(r"R\.ok\(`", apat))
print(f"\nTHE QUANTITY THE GUARD COUNTS")
print(f"  occurrences of 'R.ok(' in audit-pro.js : {occ}")
print(f"    of which with a template literal     : {in_loop}  (one per item at runtime)")

note_only = bool(re.search(r"if \(!claimM\)\s*\{\s*R\.note\(", blk)) and \
           bool(re.search(r"R\.note\(`AGENTS-r", blk))
print(f"\n  the missing-claim branch calls R.note  : {note_only}")
print(f"  the drift branch calls R.note          : {'R.note(`AGENTS-r' in blk}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = reads_agents and not reads_history
print(f"control A — the guard reads AGENTS.md, not the changelog : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = len(rows_agents) == 0
print(f"control B — AGENTS.md has no AGENTS-r rows : {'OK' if ctrl_b else 'BROKEN'} ({len(rows_agents)})")
ctrl_c = len(rows_history) >= 50
print(f"control C — the rows exist one file away : {'OK' if ctrl_c else 'BROKEN'} ({len(rows_history)})")
ctrl_d = occ >= 100 and in_loop >= 40
print(f"control D — counted quantity is occurrences, not results : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({occ} vs {in_loop} looped)")
ctrl_e = note_only
print(f"control E — the misread is wired to an inert channel : {'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
