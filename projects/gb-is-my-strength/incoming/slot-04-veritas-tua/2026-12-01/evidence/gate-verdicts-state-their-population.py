#!/usr/bin/env python3
"""gate 91 — a gate that prints a second number in its own control has two claims.

one-map-skips-nine-do-not.py prints, on the live tree:

    map routes rendering one    : 3 -> [...]
    control A — the split is real (1 : 9) : BROKEN

Both numbers describe the same subject. The line is built from
`len(maps_without)` — which is 9 — but the control tested `len(maps_with) == 1`,
and that is now 3. So the control FAILED while the number printed beside it
looks like the control's own verdict, and the harness wraps the whole script in
`if ...; then pass ...` and never looks at the word BROKEN.

On the anchor it reads «1 of 11 … OK». On live main the mapping is 3 of 12 — the
product moved, the control broke, and the package's own harness text still says
«1 of 11». HANDOFF §1a quotes the new split («3 из 12») without noticing that
quoting it is quoting the thing that broke the control.

This gate checks the three places that can hide it:

  A. every harness `pass` line that states a finding's split must match what the
     script prints today. The line is prose, so it is compared to the ACTUAL
     output, not to a count of gates;
  B. a gate whose output contains a BROKEN control may not be reported as PASS.
     Measured on both trees: on the anchor the control is OK, on live it is
     BROKEN, so the same gate is a witness on one tree and a broken witness on
     the other — and the harness wraps it in exit-0 either way;
  C. HANDOFF §1a's «§CE» cell and the gate's own printed split must agree, and
     the cell must say the control is broken, or the table is quoting a number
     whose control has failed.

EXIT: 0 = every stated split matches its script and no broken control is called
PASS, 1 = one of them is hiding.
"""
import os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ANCHOR = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
LIVE = os.environ.get("LIVE_ROOT", "/tmp/gbsmain")
GATE = "one-map-skips-nine-do-not.py"

findings = []


def run(product):
    """Return (combined output, the gate's OWN exit status).

    The exit status is returned rather than discarded because this gate asserts
    things about it. An earlier version read only the text and then claimed
    «the gate still exits 0» — a statement about a number it never looked at.
    The gate in fact exits 1, so that finding was false, and it was false in the
    direction that makes the package look worse, which is the harder kind to
    catch.
    """
    env = dict(os.environ, PRODUCT_ROOT=product)
    r = subprocess.run([sys.executable, os.path.join(HERE, GATE)], env=env,
                       capture_output=True, text=True, cwd=product)
    return r.stdout + r.stderr, r.returncode


def split_of(out, rc):
    """Counts and the BROKEN flag, plus the gate's exit status that produced them."""
    m1 = re.search(r"map routes rendering one\s*:\s*(\d+)", out)
    m2 = re.search(r"map routes rendering none\s*:\s*(\d+)", out)
    broken = "BROKEN" in out
    return (int(m1.group(1)) if m1 else None,
            int(m2.group(1)) if m2 else None, broken, rc)


def map_total(product):
    """Count map routes from the tree, not by adding two buckets that overlap.

    maps_without includes src/pages/map/index.astro as well as src/pages/karty/*,
    so one + none double-counts nothing but is not the route total either. The
    first version of this gate added them and reported «the anchor measures 1 of
    12» against a harness line that says 11 — the gate was wrong, not the line.
    """
    n = 0
    for base, _, files in os.walk(os.path.join(product, "src/pages")):
        for f in files:
            if not f.endswith(".astro"):
                continue
            rel = os.path.relpath(os.path.join(base, f), product)
            if rel.startswith("src/pages/karty/") or rel == "src/pages/map/index.astro":
                n += 1
    return n


def has_tree(product):
    """A directory is not a product tree. An empty PRODUCT_ROOT used to yield
    one=0 none=0 printed as a measurement; the split is only meaningful when
    src/pages exists."""
    return os.path.isdir(os.path.join(product, "src", "pages"))


print("A. the harness states the split in prose; the script prints it")
if not has_tree(ANCHOR):
    print("   anchor %s MISSING — cannot measure" % ANCHOR)
    findings.append("A: anchor tree absent, nothing measured")
    a = (None, None, None, None)
else:
    a = split_of(*run(ANCHOR))
    print("   anchor %-22s one=%s none=%s control_broken=%s exit=%s" % (ANCHOR, *a))

if has_tree(LIVE):
    l = split_of(*run(LIVE))
    print("   live   %-22s one=%s none=%s control_broken=%s exit=%s" % (LIVE, *l))
else:
    l = (None, None, None, None)
    findings.append("A: the live tree is absent, so the drift cannot be measured — "
                    "re-run with LIVE_ROOT (this is not a pass)")
    print("   live   %s MISSING — the anchor claim is checked, the drift is not" % LIVE)

harness = open(os.path.join(HERE, "verify-all.sh"), encoding="utf-8").read()
m = re.search(r'pass "one-map-skips-nine-do-not \(([^)]*)\)"', harness)
if not m:
    findings.append("A: the harness no longer states the split for this gate")
    said = None
else:
    said = m.group(1)
    print("   harness says: «%s»" % said)
    q = re.search(r"(\d+) of (\d+) map routes", said)
    if q:
        s_one, s_total = int(q.group(1)), int(q.group(2))
        if a[0] is not None and (s_one, s_total) != (a[0], a[0] + a[1]):
            tot = map_total(ANCHOR)
            print("   anchor is %d of %d, the harness says %d of %d"
                  % (a[0], tot, s_one, s_total))
            findings.append("A: the harness says «%d of %d», the anchor measures %d of %d"
                            % (s_one, s_total, a[0], tot))

print("\nB. a PASS may not carry a BROKEN control")
if a[2]:
    findings.append("B: on the anchor the control is BROKEN — the witness cannot be trusted there")
if l[2] and l[0] is not None:
    print("   live main: gate exit=%d, control=%s" % (l[3], "BROKEN" if l[2] else "OK"))
    print("   %d map routes render a skip link and the control still demands exactly 1," % l[0])
    print("   so control A is BROKEN on live main. The count printed beside it is built")
    print("   from the OTHER set (%d), so the line reads as if the control passed." % l[1])
    if l[3] == 0:
        findings.append("B: on live main the control is BROKEN and the gate exits 0, "
                        "so the harness reports PASS")
    else:
        # The gate refuses; the harness's `if ...; then pass` never fires on it.
        # The defect is then the pending control, not the plumbing.
        print("   the gate exits %d, so the harness reports fail — the plumbing is" % l[3])
        print("   honest here. What remains is that the control still demands")
        print("   exactly one map route while three render a link: an owner decision.")
        findings.append("B: on live main the split is %d one / %d none and control A still "
                        "demands 1 — the gate fails honestly, the assertion is obsolete"
                        % (l[0], l[1]))

print("\nC. HANDOFF §1a may not quote a split whose control has failed")
hand = open(os.path.join(ROOT, "HANDOFF.md"), encoding="utf-8").read()
c = re.search(r"\*\*§CE\*\*[^|]*\|[^|]*стало \*\*(\d+) из (\d+)\*\*", hand)
if not c:
    findings.append("C: HANDOFF no longer states the §CE split")
else:
    h_one, h_total = int(c.group(1)), int(c.group(2))
    print("   HANDOFF says %d of %d" % (h_one, h_total))
    if l[0] is not None and (h_one, h_total) != (l[0], l[0] + l[1]):
        findings.append("C: HANDOFF says %d of %d, live main measures %d of %d"
                        % (h_one, h_total, l[0], l[0] + l[1]))
    if l[2]:
        print("   and that split is exactly what broke the control: quoting it is")
        print("   quoting the number whose control now fails")
        if "BROKEN" in hand[c.start():c.start() + 400]:
            print("   the cell now names the broken control — the quote carries its own caveat")
        else:
            findings.append("C: the cell quotes a split whose control is BROKEN, and says nothing about it")

print()
if findings:
    print("FAIL — %d finding(s):" % len(findings))
    for f in findings:
        print("   - " + f)
    sys.exit(1)
print("OK: every stated split matches its script, no BROKEN control is reported as")
print("    PASS, and the table does not quote a number whose control has failed.")
sys.exit(0)
