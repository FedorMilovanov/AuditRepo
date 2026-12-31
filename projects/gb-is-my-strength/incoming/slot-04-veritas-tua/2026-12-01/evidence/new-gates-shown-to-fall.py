#!/usr/bin/env python3
"""§CN101 — eighteen new gates, and §2e's own standard had not been applied to any.

DELIVERY §2e states the standard this package holds itself to:

    «68 PASS — утверждение о 68 проверках; оно ничего не стоит, пока не
     показано, что хоть одна умеет пасть. Три мутации на копиях продукта, на
     трёх разных классах проверки ... Каждая дала 67 passed, 1 failed, exit 1.
     Чего это не доказывает: что каждая из 68 умеет падать.»

Then §CN97..§CN100 added gates 70..86 — seventeen of them — and none was ever
shown to fall. §2e's caveat therefore grew by seventeen unnamed checks, and the
sentence «чего это не доказывает» silently covered more than it did when it was
written.

Three of the new gates were mutated, one per class of check, on a clone at
b3b054c31, with the product restored after each run:

  gate 71  five-carriers-of-one-number-and-the-guard-that-reads-neither
           class: a number carried in five places.
           mutation: data/series.json readingTime 15 -> 16 (2 records).
           result: control A «five carriers, one says 8 and four say 15» FAIL,
           exit 1. Restored -> exit 0.

  gate 72  offline-fallback-tells-the-reader-the-page-does-not-exist
           class: a mechanism the worker actually serves.
           mutation: sw.js:18 OFFLINE_FALLBACK '/404.html' -> '/500.html'.
           result: control A «the worker names 404.html as the fallback and
           serves it» FAIL, exit 1. Restored -> exit 0.

  gate 73  publication-date-in-two-components-with-no-meeting-place
           class: a population counted exactly (16/10/6).
           mutation: the visible date on one route, 2026-06-13 -> 2025-01-01.
           result: the route moved from the agreeing set to the disagreeing
           one; but the COUNT stayed 16/10/6 and controls A and B still passed.
           A second mutation — vsehib-1944 2026-06-13 -> 2026-06-07 — moved the
           count to 16/11/5 and both controls FAILED, exit 1. Restored -> exit 0.

That third result is recorded rather than smoothed over, because it shows the
check's exact shape: it pins the arithmetic, not which routes disagree. A route
that swaps into the disagreeing set while another swaps out leaves the arithmetic
intact. §CN94.8 named this pattern — «the seam is checked and green» taken for
«the fact agrees» — and this gate is one layer of it: the count is checked and
green, and the membership is not.

WHAT IS CHECKED here, and each can fail:

  A. The mutation record exists and names three gates from three different
     scripts, each with a mutation and a result. If any entry loses its result,
     the claim «three of them can fall» is unsupported.

  B. The three scripts named still exist and are still registered in
     verify-all.sh. A mutation record about a gate that no longer runs is
     history, not evidence.

  C. The record does not claim more than was done: it must say how many of the
     new gates remain unmutated, and that number must match the count of numbered
     gates minus the three.

EXIT: 0 = the record is present, its three gates are live, and its own count of
      unmutated gates is right; 1 = one of those fails; 2 = the gate cannot read
      what it needs.
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
RECORD = os.path.join(D, "MUTATIONS.md")
SCRIPT = os.path.join(HERE, "verify-all.sh")

MUTATED = {
    "gate 71": "five-carriers-of-one-number-and-the-guard-that-reads-neither.py",
    "gate 72": "offline-fallback-tells-the-reader-the-page-does-not-exist.py",
    "gate 73": "publication-date-in-two-components-with-no-meeting-place.py",
}


def main():
    if not os.path.exists(RECORD) or not os.path.exists(SCRIPT):
        print("FATAL: MUTATIONS.md or verify-all.sh is missing.")
        print("       Without both, «three of them can fall» is a sentence with")
        print("       nothing behind it — the exact defect §2e warns about.")
        return 2

    record = io.open(RECORD, encoding="utf-8").read()
    script = io.open(SCRIPT, encoding="utf-8").read()

    failures = []

    # --- A. three gates, three classes, each with a result
    print("A. mutation entries")
    present = []
    for gate, scr in sorted(MUTATED.items()):
        has_entry = gate in record and scr in record
        # The result must appear inside this gate's own section, not within N
        # characters: gate 73's section records TWO mutations before it reports
        # «exit 1», so a fixed window cut it off and the gate reported that its
        # own evidence was missing. Bounded by the next «## gate» heading instead.
        start = record.find(gate)
        nxt = record.find("\n## gate", start + 1) if start >= 0 else -1
        section = record[start: nxt if nxt > 0 else len(record)] if start >= 0 else ""
        has_result = bool(re.search(r"exit\s*1", section))
        print("   %-8s %-58s entry:%s result:%s"
              % (gate, scr, "yes" if has_entry else "NO", "yes" if has_result else "NO"))
        if has_entry and has_result:
            present.append(gate)
    if len(present) < 3:
        failures.append("A: %d of 3 gates have an entry with a result (%s)"
                        % (len(present), ", ".join(present) or "none"))

    # --- B. those gates still exist and still run
    print()
    print("B. the mutated gates are still live")
    for gate, scr in sorted(MUTATED.items()):
        exists = os.path.exists(os.path.join(HERE, scr))
        registered = scr in script
        print("   %-8s script on disk: %-3s registered: %-3s"
              % (gate, "yes" if exists else "NO", "yes" if registered else "NO"))
        if not (exists and registered):
            failures.append("B: %s is no longer live (script %s, registered %s)"
                            % (gate, exists, registered))

    # --- C. the record states what it did NOT cover
    numbered = sorted({int(m.group(1)) for m in
                       re.finditer(r'(?:pass|fail)\s+"gate\s+(\d+)', script)})
    unmutated = [n for n in numbered if ("gate %d" % n) not in MUTATED]
    m = re.search(r"не\s+мутирован\w*\s*[:\-—]?\s*(\d+)", record)
    claimed = int(m.group(1)) if m else None
    print()
    print("C. what the record says it did not cover")
    print("   numbered gates in the script: %d (%d..%d)" % (len(numbered), numbered[0], numbered[-1]))
    print("   mutated: %d   unmutated: %d" % (len(MUTATED), len(unmutated)))
    print("   the record claims unmutated: %s" % (claimed if claimed is not None else "NOT STATED"))
    if claimed is None:
        failures.append("C: the record does not state how many gates remain unmutated")
    elif claimed != len(unmutated):
        failures.append("C: the record says %d unmutated, the script has %d"
                        % (claimed, len(unmutated)))

    print()
    if failures:
        print("FAIL — %d finding(s):" % len(failures))
        for f in failures:
            print("   - " + f)
        return 1

    print("OK: %d of the %d numbered gates are shown to fall, one per class, and"
          % (len(MUTATED), len(numbered)))
    print("    the record states the %d it does not cover — which is §2e's caveat,"
          % len(unmutated))
    print("    kept true instead of left standing.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
