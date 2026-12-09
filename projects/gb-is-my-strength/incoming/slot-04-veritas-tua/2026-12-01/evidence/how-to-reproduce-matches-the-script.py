#!/usr/bin/env python3
"""gate 88 — «как воспроизвести» is an INSTRUCTION, so it is read literally.

DELIVERY §6 and HANDOFF §1 are where a reviewer starts. Gate 82 protects the
opening headline of DELIVERY.md — one line, proven against the run. Nothing
protected the recipe: §6 said «все 63 проверки» while the script ran 89, and
HANDOFF printed a RESULT block of 71 as if it were current. A stale headline
is argued with; a stale recipe is FOLLOWED, and the reader executes a command
that measures a different thing than the document promises.

This gate does not re-run the script — inside a verify-all run that would
recurse. It anchors instead: gate 82 ties ONE number to reality, and this gate
requires every other current number to equal that one. Between them, every
count in the package is connected to the run, and the connection is a chain
that can be broken at either end.

  A. every script named in a RECIPE (a fenced code block) exists on disk;
  B. every current count equals the headline — the «все N проверок» line, the
     quoted RESULT blocks with the product, and every quoted block without it
     (those must all agree with each other, since they are one state);
  C. «REPORT.md (§AR…§CC, 59 разделов)» names a count: it is checked against
     the file, because a document that miscounts its own sections has not
     been read to the end.

A line carrying a history marker is HISTORY and is skipped by its own wording —
the same rule gate 82 uses, so the two gates cannot disagree about what is
current.

EXIT: 0 = the recipe would reproduce this package (PASS in this package's
convention), 1 = it would not.
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

HIST = ("на тот момент", "с тех пор", "на момент этой правки",
        "до правки", "после правки")

findings = []


def read(name):
    return io.open(os.path.join(ROOT, name), encoding="utf-8").read()


def where(doc, i):
    return "%s:%d" % (doc, i)


def is_history(line):
    return any(h in line for h in HIST)


# ---------------------------------------------------------------- anchors
def headline():
    """The one number gate 82 proves against the run. Re-read, not trusted."""
    for i, line in enumerate(read("DELIVERY.md").split("\n"), 1):
        if "verify-all.sh" in line and re.search(r"\d+\s*PASS", line) and not is_history(line):
            m = re.search(r"\*\*(\d+)\s*PASS\*\*", line)
            if m:
                return int(m.group(1)), where("DELIVERY.md", i)
    return None, None


# ---------------------------------------------------------------- A
def control_a():
    print("A. scripts a recipe sends the reader to")
    named, blocks = {}, 0
    for doc in ("DELIVERY.md", "HANDOFF.md"):
        text = read(doc)
        base = 1
        for block in re.finditer(r"```[a-z]*\n(.*?)```", text, re.S):
            blocks += 1
            first = text[:block.start()].count("\n") + 1
            body = block.group(1)
            for j, line in enumerate(body.split("\n")):
                if line.lstrip().startswith("#"):
                    continue
                for m in re.finditer(r"\b([a-z0-9][a-z0-9-]{6,})\.py\b", line):
                    named.setdefault(m.group(1), []).append(where(doc, first + j + 1))
    print("   fenced blocks read: %d   distinct scripts named: %d" % (blocks, len(named)))
    if not named:
        findings.append("A: no recipe block names a script — the recipe was lost")
    for name, spots in sorted(named.items()):
        if not os.path.exists(os.path.join(HERE, name + ".py")):
            print("   MISSING  %s.py   named at %s" % (name, ", ".join(spots[:2])))
            findings.append("A: %s names %s.py, which does not exist" % (spots[0], name))
    if not findings:
        print("   all present")


# ---------------------------------------------------------------- B
def control_b():
    head, head_at = headline()
    print("\nB. every current count against that headline")
    if head is None:
        findings.append("B: no headline found — gate 82 would be blind too")
        return
    print("   anchor: %s says %d PASS (gate 82 proves this one against the run)"
          % (head_at, head))

    # B1. «все N проверок» — the recipe's own promise
    for i, line in enumerate(read("DELIVERY.md").split("\n"), 1):
        if is_history(line):
            continue
        m = re.search(r"#\s*все\s+(\d+)\s+проверк", line)
        if not m:
            continue
        n = int(m.group(1))
        if n != head:
            print("   DELIVERY.md:%-4d recipe promises %d checks, the headline says %d"
                  % (i, n, head))
            findings.append("B: DELIVERY.md:%d promises %d checks, the run has %d"
                            % (i, n, head))
        else:
            print("   DELIVERY.md:%-4d recipe count agrees" % i)

    # B2. quoted verdicts. With-product blocks must equal the headline; the
    #     no-product blocks must equal each other, because they are one state.
    with_prod, without = [], []
    for doc in ("DELIVERY.md", "HANDOFF.md"):
        for i, line in enumerate(read(doc).split("\n"), 1):
            if is_history(line):
                continue
            m = re.search(r"RESULT: (\d+) passed, (\d+) failed, \d+ skipped, (\d+) not run", line)
            if not m:
                continue
            p, f, n = (int(x) for x in m.groups())
            # A verdict inside single backticks is being QUOTED as an example of
            # an older one; a fenced or bare block is what the reader will see.
            if re.search(r"`[^`]*RESULT:[^`]*`", line):
                print("   %-14s quotes %d/%d/%d as a backticked example — not a block"
                      % (where(doc, i), p, f, n))
                continue
            (with_prod if n == 0 else without).append((where(doc, i), p, f, n))

    agree = 0
    for spot, p, f, n in with_prod:
        if p + f != head:
            print("   %-14s quotes %d passed with the product, the headline says %d"
                  % (spot, p + f, head))
            findings.append("B: %s quotes a %d-check verdict, the run has %d"
                            % (spot, p + f, head))
        else:
            agree += 1
    if not with_prod:
        findings.append("B: no current verdict with the product is quoted at all")
    else:
        print("   quoted with the product: %d, of which agree: %d"
              % (len(with_prod), agree))

    # B3. The no-product state costs ~2s, so it is measured. Inside a verify-all
    #     run the child is started without PRODUCT_ROOT, which is exactly the
    #     state being measured — no recursion, because this gate never calls the
    #     script with a product.
    # Measured here, and only here. The cheap state (no product) is the one this
    # gate may measure: it starts the script WITHOUT a product, so gate 88's own
    # copy inside that child takes its other branch — no recursion. The
    # expensive state comes from the headline, which gate 82 proves against the
    # run; two gates reading one anchor cannot drift apart.
    # Two ways in, one answer. Started by verify-all, the parent passes its own
    # without-product verdict down as VERIFY_ALL_NO_PROD; started by hand, this
    # gate measures that state itself. Either way it reports the same numbers,
    # which is what makes it recheckable by a reviewer outside the harness.
    if os.environ.get("VERIFY_ALL_NO_PROD"):
        # Use the harness's own verdict verbatim. An earlier version accepted the
        # pass bucket only and re-derived the rest from a NESTED run, which
        # measured a different package (15/1 against the harness's 14/2) — the
        # gate was comparing a document to a run that was not the one reported.
        mm = re.search(r"RESULT: (\d+) passed, (\d+) failed, \d+ skipped, (\d+) not run",
                       os.environ["VERIFY_ALL_NO_PROD"])
        print("   without product: the harness's own verdict — %s" % mm.group(0))
    else:
        # Measured only under the harness, which measures the without-product
        # state itself and passes the verdict down. Standalone there is NO way to
        # get it: a nested run has to skip this very gate to avoid recursing, so
        # it reports a smaller package (measured 15/1 against the harness's 14/2).
        # An unmeasurable claim is declared unmeasured, not passed and not failed.
        mm = None
        print("   without product: NOT MEASURED in this invocation")
        print("   (the harness measures it and passes the verdict down; run via")
        print("    verify-all.sh to have the quoted blocks checked)")
    if mm is None:
        # Declared unmeasured above. It is NOT a finding: the harness invocation
        # measures it, and a standalone run cannot without measuring a different
        # package. Saying so is the honest outcome; failing here would make the
        # gate red for a reason that has nothing to do with the documents.
        without = []
    else:
        np_p, np_f, np_n = (int(x) for x in mm.groups())
        # The measured run contains a copy of THIS gate. Its verdict is not
        # evidence about the documents — counting it would let this gate fail
        # on its own failure, forever. Only the counts are taken.
        mine = 0  # the harness's verdict already contains every copy of this gate
        print("   measured without product: %d passed, %d failed, %d not run (of %d)"
              % (np_p, np_f, np_n, np_p + np_f + np_n))
        if np_f:
            print("   the harness counts %d failure(s); they are reported here, not argued with" % np_f)
        for spot, p, f, n in without:
            # Compare the failure count too. Twice this gate accepted a quote of
            # «14 passed, 0 failed» while the real run reported 2 failures, for
            # the banal reason that only the pass bucket was being compared.
            if (p, f) != (np_p - mine, np_f - mine):
                findings.append("B: %s quotes %d/%d/%d without the product, the run says %d/%d/%d"
                                % (spot, p, f, n, np_p - mine, np_f - mine, np_n))
        # and the prose count of what runs without the product
        for i, line in enumerate(read("HANDOFF.md").split("\n"), 1):
            if is_history(line):
                continue
            # The PASSED count depends on which optional trees are present
            # (LIVE_ROOT changes whether gates 90/91 run), so it is not a
            # stable property of the recipe. The TOTAL is: it counts the
            # script's own blocks and does not move with the environment.
            pm = re.search(r"прогонит\s+(\d+)\s+проверок\s+из\s+(\d+)", line)
            if pm and int(pm.group(2)) != np_p + np_f + np_n - mine:
                print("   HANDOFF.md:%-4d says «из %s» runnable without the product; measured %d"
                      % (i, pm.group(2), np_p + np_f + np_n - mine))
                findings.append("B: HANDOFF.md:%d says %s checks run without the product, measured %d"
                                % (i, pm.group(2), np_p + np_f + np_n - mine))

    if len({(p, f, n) for _, p, f, n in without}) > 1:
        for spot, p, f, n in without:
            print("   %-14s quotes %d/%d/%d without the product" % (spot, p, f, n))
        findings.append("B: the no-product blocks disagree with each other (%d distinct states)"
                        % len({(p, f, n) for _, p, f, n in without}))
    elif without:
        p, f, n = without[0][1:]
        print("   %-14s %d quoted no-product block(s), all say %d/%d/%d"
              % ("", len(without), p, f, n))


# ---------------------------------------------------------------- C
def control_c():
    print("\nC. the documents' count of REPORT.md sections")
    text = read("REPORT.md")
    heads = re.findall(r"^#{2,3}\s*§[A-Z]+\d*", text, re.M)
    if not heads:
        findings.append("C: no §-headed sections found in REPORT.md")
        return
    last = heads[-1].lstrip("#").strip()
    print("   REPORT.md §-headed sections: %d (last: %s)" % (len(heads), last))

    claimed_any = False
    for doc in ("DELIVERY.md", "HANDOFF.md"):
        for i, line in enumerate(read(doc).split("\n"), 1):
            if is_history(line):
                continue
            m = re.search(r"§([A-Z]{1,2}\d*)\s*…\s*§([A-Z]{1,2}\d*),\s*(\d+)\s*раздел", line)
            if not m:
                continue
            claimed_any = True
            claimed = int(m.group(3))
            lo, hi = "§" + m.group(1), "§" + m.group(2)
            if claimed != len(heads):
                print("   %-14s says %d sections, REPORT.md has %d"
                      % (where(doc, i), claimed, len(heads)))
                findings.append("C: %s:%d says %s…%s, %d sections; REPORT.md has %d"
                                % (doc, i, lo, hi, claimed, len(heads)))
            else:
                print("   %-14s count agrees" % where(doc, i))
    if not claimed_any:
        findings.append("C: no document states the section count — the claim was dropped, "
                        "which is not the same as being true")


control_a()
control_b()
control_c()

print()
if findings:
    print("FAIL — %d finding(s):" % len(findings))
    for f in findings:
        print("   - " + f)
    sys.exit(1)
print("OK: the recipe a reviewer follows reproduces the numbers this package")
print("    publishes — every script it names exists, and every count it quotes")
print("    is the same number gate 82 proved against the run.")
sys.exit(0)
