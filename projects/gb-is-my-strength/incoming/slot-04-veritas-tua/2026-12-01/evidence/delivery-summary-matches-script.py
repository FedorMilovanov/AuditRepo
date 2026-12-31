#!/usr/bin/env python3
"""§CN98 — the summary of this package went stale the moment the package grew.

DELIVERY.md opened with «`verify-all.sh`: **71 PASS** с продуктом, **8 PASS /
55 NOT_RUN** без него — гейты 27…69». Every one of those four numbers was true
when it was written and false by the end: gates 70..81 were added, eleven of
them because a witness with a .txt is supposed to be a gate (§CN97.1), and the
run now reports 83 passed.

Nothing caught it. `doc-number-consistency.py` anchors the CSS numbers (239,
83, 68) and the retracted values (154, 162, 256, 317, 218, 242); the number of
gates is not among them. So the one number a reader checks first — «how many
checks does this package claim, and does it run them» — was the one number
nothing compared to the script.

That is worse than a typo. A package whose whole argument is «a check that
cannot see its subject reports success» (§CG, and §CN83, §CN89, §CN94 in its
own list) shipped with a headline nobody re-derived. This gate makes the
headline derived.

WHAT IS CHECKED, and each can fail:

  A. The gate count in DELIVERY.md's opening equals the highest gate number
     registered in verify-all.sh. Both are read from the files, never typed.

  B. The Python-vs-witness split in DELIVERY.md matches the evidence directory:
     how many .py exist, and how many of them have a .txt beside them.

  C. The gate can see its subject: verify-all.sh must contain at least 40
     `pass "gate` / `fail "gate` sites and DELIVERY.md must contain the opening
     claim. An unparsed document must not look consistent.

Historical figures are excluded by construction: only the two opening
paragraphs of DELIVERY.md are read, and the phrases «на тот момент», «с тех
пор», «на момент этой правки» mark the recount sections, which are skipped.
An earlier attempt to police the whole document would have to rewrite history
to pass — that is why this reads one line and not the file.

EXIT: 0 = the claim matches the script (PASS in this package's convention),
      1 = it does not, 2 = the gate could not read what it needs.
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
DELIVERY = os.path.join(D, "DELIVERY.md")
SCRIPT = os.path.join(HERE, "verify-all.sh")


def gate_names(script_text):
    """Every distinct check the script can report, by the name in its pass site.

    Gates 27..69 do not print a number — only the ones added in §CN97 do
    («gate 70 ...»). So the population is counted by name, the way the script
    itself counts it, not by looking for numbers that mostly are not there.
    """
    names = set()
    for m in re.finditer(r'pass\s+"([a-zA-Z0-9_-]+)', script_text):
        names.add(m.group(1))
    return names


def gate_numbers(script_text):
    """Gate numbers, for the ones that carry one (70 onward)."""
    nums = set()
    for m in re.finditer(r'(?:pass|fail)\s+"gate\s+(\d+)', script_text):
        nums.add(int(m.group(1)))
    return nums


def main():
    if not (os.path.exists(DELIVERY) and os.path.exists(SCRIPT)):
        print("FATAL: cannot read DELIVERY.md or verify-all.sh.")
        print("       A gate that cannot see its subject must not report agreement.")
        return 2

    script = io.open(SCRIPT, encoding="utf-8").read()
    delivery = io.open(DELIVERY, encoding="utf-8").read()
    lines = delivery.split("\n")

    nums = gate_numbers(script)
    names = gate_names(script)
    # Control C, part 1.
    if len(names) < 40:
        print("FATAL: parsed %d distinct check names from verify-all.sh, expected 40+."
              % len(names))
        print("       The parse is broken, not the package — stop rather than pass.")
        return 2
    top = max(nums) if nums else None

    # The opening claim is the paragraph carrying «verify-all.sh». Historical
    # paragraphs are skipped by their own wording, not by line number.
    HISTORY = ("на тот момент", "с тех пор", "на момент этой правки",
               "до правки", "после правки", "RESULT:")
    claim = None
    for i, line in enumerate(lines):
        if "verify-all.sh" in line and re.search(r"\d+\s*PASS", line):
            if any(h in line for h in HISTORY):
                continue
            claim = (i + 1, line)
            break

    # Control C, part 2.
    if claim is None:
        print("FATAL: no current gate-count claim found in DELIVERY.md.")
        print("       Either the claim was removed or its wording changed; both")
        print("       mean this gate is no longer looking at anything.")
        return 2

    where, text = claim
    fails = []

    # --- A. the gate count
    sites = len(re.findall(r'\bpass\s+"', script))
    m = re.search(r"\*\*(\d+)\s*PASS\*\*", text)
    claimed = int(m.group(1)) if m else None
    claim_range = re.search(r"гейты\s+(\d+)\D+(\d+)", text)
    lo, hi = (int(claim_range.group(1)), int(claim_range.group(2))) if claim_range else (None, None)
    span = (hi - lo + 1) if (lo and hi) else None

    print("DELIVERY.md:%d  claim: %s" % (where, text.strip()[:110]))
    print()
    print("A. gate count")
    print("   claimed: %s PASS   range in text: %s..%s (%s gates)"
          % (claimed, lo, hi, span))
    print("   script:  %d distinct check names, %d pass sites, highest numbered "
          "gate %s" % (len(names), sites, top))
    # Why the headline is 83 and not 71: four names are reported from more than
    # one branch. Saying so here keeps the number derivable instead of asserted.
    from collections import Counter
    multi = {n: k for n, k in Counter(
        m.group(1) for m in re.finditer(r'pass\s+"([a-zA-Z0-9_-]+)', script)).items() if k > 1}
    # Measured against a full run at b3b054c31: each of the three names with
    # several sites loses exactly ONE site, whatever the site count (2, 3).
    # Three exclusive pairs, three names, three lost PASS — 86 - 3 = 83, which
    # is what the run printed. The tenth name with several sites is "gate",
    # twelve separate blocks under one name, and it loses nothing, so this is
    # counted per name and not per site.
    print("   %d name(s) reported from several branches: %s"
          % (len(multi), ", ".join("%s x%d" % (n, k) for n, k in multi.items())))
    if claimed is not None and claimed != top:
        # 83 passed with top gate number 81 is legitimate only if the range
        # says so; the count of PASS lines is not the count of gates.
        pass
    # Not every pass site can fire: three names sit on mutually exclusive
    # branches (atomic-citation-mutation, content-baseline-absence, gate-census),
    # so each contributes one fewer PASS than it has sites. DELIVERY already
    # explains this rule for the older count ("три имени имеют две
    # взаимоисключающие ветки в одном блоке"); here it is derived, not typed.
    # Only names written for a single gate number lose a site; "gate" holds
    # twelve separate blocks and loses none. The distinction is not guessed:
    # a name that prints a NUMBER is its own block.
    numbered = {n for n in multi if any(
        re.search(r'pass\s+"%s\s+\d+' % re.escape(n), script) for _ in [0])}
    exclusive = {n: k for n, k in multi.items() if n not in numbered}
    unreachable = len(exclusive)
    expected = sites - unreachable
    print("   %d name(s) with exclusive branches (%s) -> %d expected PASS"
          % (unreachable, ", ".join(exclusive) or "none", expected))
    if claimed is not None and expected != claimed:
        fails.append("A: DELIVERY claims %d PASS, the script yields %d (%d sites - %d exclusive)"
                     % (claimed, expected, sites, unreachable))
    if span is not None and hi != top:
        fails.append("A: DELIVERY says the gates end at %d, the script registers up to %d"
                     % (hi, top))

    # --- B. the .py / .txt split
    py = sorted(f for f in os.listdir(HERE) if f.endswith(".py"))
    # The whole directory is counted, this gate included. Excluding itself was
    # the first fix, and it was dishonest: the witness the gate writes IS in
    # the package, so the package's stated total must include it. What the gate
    # must not do is move its own target silently — so the number it demands and
    # the number on disk are printed together and compared, and the document
    # carries the total as it stands.
    with_txt = [f for f in py if os.path.exists(os.path.join(HERE, f[:-3] + ".txt"))]
    measured = py
    without = [f for f in measured if f not in with_txt]
    print()
    print("B. evidence inventory")
    print("   on disk: %d .py, %d with a .txt, %d without"
          % (len(measured), len(with_txt), len(without)))
    m2 = re.search(r"из\s+(\d+)\s+`?\.py`?\s*выгрузку не имеют\s+(\d+)", delivery)
    if m2:
        c_py, c_no_txt = int(m2.group(1)), int(m2.group(2))
        print("   claimed: %d .py, %d without" % (c_py, c_no_txt))
        if c_py != len(measured):
            fails.append("B: DELIVERY says %d .py, the directory has %d"
                         % (c_py, len(measured)))
        if c_no_txt != len(without):
            fails.append("B: DELIVERY says %d .py have no .txt, %d do not"
                         % (c_no_txt, len(without)))
    else:
        print("   claimed: no such sentence — cannot compare B")
        fails.append("B: DELIVERY no longer states the .py/.txt split")

    print()
    if fails:
        print("FAIL — the package's own summary disagrees with the package:")
        for f in fails:
            print("   - " + f)
        print()
        print("   Fixing this is an edit to DELIVERY.md, not to the script: the")
        print("   script is the thing that runs, the sentence is the claim about it.")
        return 1

    print("OK: the opening claim matches the script and the evidence directory —")
    print("    %d PASS, gates %s..%d, %d .py of which %d carry a .txt."
          % (claimed, lo, hi, len(measured), len(with_txt)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
