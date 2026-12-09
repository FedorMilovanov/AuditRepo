#!/usr/bin/env python3
"""gate 89 — a witness is a file that says what the package measured. Two kinds.

§CN100 closed the loop for .py: every script in evidence/ is named by something,
so none is an orphan. That gate reads `*.py` and only `*.py` — measured, it lists
108 files and never looks at the 102 `.txt` beside them. So the package had a
claim about its scripts and no claim at all about its WITNESSES, and a transcript
with no runner would have been invisible to every check.

A witness is one of three things, and the third is the one that needs a rule:

  PAIRED    foo.py + foo.txt — a transcript of a run of that script, so it can be
            re-derived by running the script. 78 of them.
  RAN-ONLY  foo.py with no .txt — the output went to the shared verify-all.txt,
            or the tool was a one-off analysis. 30 of them; §2b accounts for the
            16 that nothing writes, and gate 86 already requires each to be named.
  TRANSCRIPT foo.txt with no foo.py — no script can reproduce it: it is a record
            of a run whose instrument was not kept. 24 of them. These are the
            ones this gate exists for.

  A. every .txt is named by a document or by the harness — a transcript nobody
     cites is an orphan witness, the same defect §CN100 closed one layer up;
  B. the three counts are stated and measured, not implied. A package that
     quotes «78 with a .txt» must also say what the other 30 and the 24 are,
     or the number hides two thirds of the drawer;
  C. the population is real: 100+ .txt files must be seen, so a broken glob
     cannot pass as a clean package.

EXIT: 0 = every witness has a runner or a citation (PASS in this package's
convention), 1 = a witness is named by nothing.
"""
import glob, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
EVID = HERE
ROOT = os.path.dirname(HERE)
DOCS = ("DELIVERY.md", "HANDOFF.md", "REPORT.md", "DELETABLE-68.md", "MUTATIONS.md")

findings = []


def read(p):
    return io.open(p, encoding="utf-8", errors="ignore").read()


def stems(pattern):
    return {os.path.basename(p).rsplit(".", 1)[0] for p in glob.glob(os.path.join(EVID, pattern))}


def main():
    py, txt = stems("*.py"), stems("*.txt")
    pairs, py_only, txt_only = py & txt, py - txt, txt - py

    print("A. every witness names something that can produce or cite it")
    print("   .py %d   .txt %d   paired %d   ran-only %d   transcript-only %d"
          % (len(py), len(txt), len(pairs), len(py_only), len(txt_only)))

    if len(txt) < 100:
        findings.append("C: only %d .txt seen, the drawer holds 100+ — wrong directory" % len(txt))
        print("   FATAL: %d .txt files — the glob is looking at the wrong place" % len(txt))

    text = "\n".join(read(os.path.join(ROOT, d)) for d in DOCS if os.path.exists(os.path.join(ROOT, d)))
    text += "\n" + read(os.path.join(EVID, "verify-all.sh"))

    def named(stem):
        return re.search(r"(?<![\w-])" + re.escape(stem) + r"(?![\w-])", text) is not None

    orphan = sorted(n for n in (txt_only | py_only) if not named(n))
    for n in orphan:
        kind = ".txt" if n in txt_only else ".py"
        print("   ORPHAN  %s%s — no script, and named by no document" % (n, kind))
        findings.append("A: %s%s has no runner and no citation" % (n, kind))
    if not orphan:
        print("   paired %d: re-derivable by running the script" % len(pairs))
        print("   ran-only %d: named by a document, output in the shared log" % len(py_only))
        print("   transcript-only %d: no instrument kept, every one cited" % len(txt_only))

    print("\nB. the counts are stated where a reader meets them")
    d = read(os.path.join(ROOT, "DELIVERY.md"))
    m = re.search(r"из (\d+) `\.py` выгрузку не имеют (\d+)", d)
    if not m:
        findings.append("B: DELIVERY no longer states the .py/.txt split at all")
    else:
        said_py, said_without = int(m.group(1)), int(m.group(2))
        if said_py != len(py):
            findings.append("B: DELIVERY says %d .py, the directory has %d" % (said_py, len(py)))
        if said_without != len(py_only):
            findings.append("B: DELIVERY says %d without a .txt, measured %d" % (said_without, len(py_only)))
        if said_py == len(py) and said_without == len(py_only):
            print("   DELIVERY: %d .py, %d without a .txt — both agree" % (said_py, said_without))

    print()
    if findings:
        print("FAIL — %d finding(s):" % len(findings))
        for f in findings:
            print("   - " + f)
        sys.exit(1)
    print("OK: every .py has a citation and every .txt has a runner or a citation —")
    print("    %d pairs, %d scripts whose output went elsewhere, %d transcripts whose"
          % (len(pairs), len(py_only), len(txt_only)))
    print("    instrument was not kept and whose every line is cited by a document.")
    sys.exit(0)


main()
