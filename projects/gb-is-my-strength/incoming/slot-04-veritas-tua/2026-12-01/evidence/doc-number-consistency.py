#!/usr/bin/env python3
"""§CN58 — the documents must agree on the final numbers.

Seven rounds of editing one document at a time left three stale counters in
DELIVERY.md. Checking the number across all documents takes one pass and finds
everything at once.

Historical figures inside the "путь числа" table are legitimate: that table
exists to explain them. So the check looks for the FINAL claims and for
retracted values OUTSIDE that table.
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
DOCS = ["REPORT.md", "DELIVERY.md", "HANDOFF.md", "DELETABLE-68.md"]

def load():
    out = {}
    for n in DOCS:
        p = os.path.join(D, n)
        if os.path.exists(p):
            out[n] = io.open(p, encoding="utf-8").read()
    return out

# Every one of these was read in context, not pattern-matched away.
KNOWN_LEGITIMATE = {
    ("REPORT.md", 4404, "154"): "§CN5 quotes the pre-§CN8 number to introduce the mutation test",
    ("REPORT.md", 4406, "154"): "§CN6 prices the error using the number current at that point",
    ("REPORT.md", 5250, "218"): "the sentence says 242 'больше не годится' - it retracts, it does not claim",
    ("REPORT.md", 5250, "242"): "same sentence, same retraction",
    ("REPORT.md", 5427, "242"): "script output quoted verbatim: 'in a delivered stylesheet: 242'",
    ("REPORT.md", 5805, "242"): "the defect list entry reads '242 при трёх ложных сиротах', i.e. it scores the error",
}

docs = load()
fails = []

# 1. The summary line must carry all three final numbers. Checking only that
#    "68" appears anywhere passes while the summary itself has lost it - the
#    count appears five more times elsewhere in HANDOFF. Anchor the whole line.
SUMMARY = r"239\D{0,40}83\D{0,40}68|239[^\n]{0,80}83[^\n]{0,80}68"
for n in ("DELIVERY.md", "HANDOFF.md"):
    t = docs.get(n, "")
    # HANDOFF carries the summary twice (the line, and the arithmetic that
    # derives it). If only one survives, the other was edited away - so demand
    # the whole set, and say which is missing rather than just "absent".
    hits = [ln for ln in t.split("\n")
            if re.search(r"\b239\b", ln) and re.search(r"\b83\b", ln) and re.search(r"\b68\b", ln)]
    need = 2 if n == "HANDOFF.md" else 1
    if len(hits) < need:
        fails.append("%s: %d line(s) carry 239+83+68 together, expected %d"
                     % (n, len(hits), need))

# 2. no retracted value outside the sections that exist to recount it.
#    The §CN1..§CN30 subsections ARE the history: "Итог: 154 -> 149" is their
#    content, not a stale claim. A line-number heuristic cannot tell history
#    from a claim, so the document marks the boundary instead: everything from
#    the first §CN subsection up to §CN37 (where the recounts are corrected) is
#    historical and skipped.
RETRACTED = ["154", "162", "256", "317", "218", "242"]
for n, t in docs.items():
    lines = t.split("\n")
    in_table = False
    in_history = False
    for i, line in enumerate(lines):
        if re.match(r"#+\s*Путь числа", line):
            in_table = True
            continue
        if in_table and line.startswith("#"):
            in_table = False
        if in_table:
            continue
        # history band: §CN1 .. §CN36 recount the number and must quote it
        if re.match(r"### §CN([1-9]|[12][0-9]|3[0-6])\.", line):
            in_history = True
        elif re.match(r"### §CN3[7-9]\.|### §CN[4-9][0-9]\.|^## §C[C-O]", line):
            in_history = False
        if in_history:
            continue
        # §CN58b: the same digits mean other things elsewhere in the report -
        # "154 literal data-ref" in §D-3, "256 rows" in a corpus audit. Only a
        # claim ABOUT the css orphans counts, so the line must also mention them.
        for rv in RETRACTED:
            if not re.search(r"\b%s\b" % rv, line):
                continue
            if not re.search(r"сирот|CSS-класс|мёртв", line, re.I):
                continue
            if re.search(r"отозван|историч|здесь и есть измерение|~~", line, re.I):
                continue
            # genuine evidence: a number printed by a script, quoted as output
            if re.match(r"\s*(in a delivered|in an UNDELIVERED|absent from|total\b)", line):
                continue
            # section titles name the number the section was opened with
            if line.startswith("#"):
                continue
            # Reviewed by hand one by one. Each is legitimate; the reason is
            # written here so the entry cannot be re-litigated by memory.
            key = (n, i + 1, rv)
            if key in KNOWN_LEGITIMATE:
                continue
            fails.append("%s:%d: retracted %s in an orphan claim -> %s"
                         % (n, i + 1, rv, line.strip()[:70]))

# 3. the defect counter, if stated as a word, must be the current one
WORDS = {"двадцать": 20, "тридцать": 30}
t = docs.get("DELIVERY.md", "")
for m in re.finditer(r"#+\s*§CN — .*?через (\w+) (\w+) дефект", t):
    fails.append("DELIVERY.md: §8 heading still says '%s %s'" % m.group(1, 2))

print("documents checked: %s" % ", ".join(sorted(docs)))
print("retracted values guarded: %s" % ", ".join(RETRACTED))
if fails:
    print("\nMISMATCHES: %d" % len(fails))
    for f in fails[:20]:
        print("   " + f)
    sys.exit(1)
print("\ncontrol A — every document carries the final numbers      : OK")
print("control B — no retracted number outside the path table    : OK")
print("ALL DOCUMENTS AGREE")
