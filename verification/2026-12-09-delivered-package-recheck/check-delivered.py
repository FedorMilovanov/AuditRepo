#!/usr/bin/env python3
"""Re-measure the package that was MERGED, not the one on my branch.

PR #693 merged at `dfdf20ed` (2026-12-09T11:51Z). Four sections and four gates
that exist on my branch did not land, so `main` carries `89 PASS, gates 27…87`.
This script asks a narrower and less flattering question:

    does the package in main still tell the truth about the product?

It does not re-run the 89 checks — that takes ~9 minutes and is done separately.
It re-reads the four numbers that the undeployed work proved false, against the
trees they describe:

  1. HANDOFF §1a says the product moved «70+ commits». Measured against live main.
  2. HANDOFF §1a says «classes 2943 → 2952». The scan says 2943 → 2953.
  3. The harness states «1 of 11 map routes». There are 12; maps_without already
     includes src/pages/map/index.astro.
  4. Gate 63's control prints BROKEN on live main while the harness wraps it in
     `if …; then pass …`, so the word never reaches the verdict.

Exit 0 means the delivered package is still consistent with the product. Exit 1
means `main` is carrying a claim that is false today — which is not a PRODUCT
defect, it is the audit package drifting from the thing it audited.
"""
import os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
SLOT_PATH = "projects/gb-is-my-strength/incoming/slot-04-veritas-tua/2026-12-01"
REF = os.environ.get("DELIVERED_REF", "origin/main")
ANCHOR = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
LIVE = os.environ.get("LIVE_ROOT", "/tmp/gbsmain")
ANCHOR_COMMIT = "b3b054c31"

findings = []
unmeasured = []


def have_product(root):
    """The two product trees are clones in /tmp and DO NOT SURVIVE a sandbox
    rebuild. A missing tree must be reported as unmeasured, never as a zero or
    as «0 map routes», and never as a traceback: this script's whole job is to
    distinguish a claim that is false from one that was not checked."""
    return os.path.isdir(os.path.join(root, "src", "pages"))


def sh(*args, cwd=None):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True).stdout


def read(rel):
    """Read a file AS DELIVERED in REF, never from the worktree.

    The first version of this script read the worktree and therefore measured
    my own branch — the defect §CN102 describes, reproduced by the tool built to
    find it. Reading through `git show REF:path` makes the subject unambiguous.
    """
    return subprocess.run(["git", "-C", REPO, "show", "%s:%s/%s" % (REF, SLOT_PATH, rel)],
                          capture_output=True, text=True).stdout


def exists(p):
    return os.path.exists(p)


print("0. what is actually delivered")
if not read("DELIVERY.md").strip():
    print("   %s carries no slot at %s — wrong ref?" % (REF, SLOT_PATH))
    sys.exit(2)
head = sh("git", "-C", REPO, "log", "-1", "--format=%h %s", REF, "--", SLOT_PATH).strip()
print("   last commit touching the slot: %s" % head[:90])
HARNESS = read("evidence/verify-all.sh")
has = {g: ("gate %s " % g) in HARNESS for g in (88, 89, 90, 91)}
print("   gates present in the delivered harness: " +
      ", ".join("gate %d=%s" % (g, "yes" if v else "NO") for g, v in has.items()))

hand = read("HANDOFF.md")

print("\n1. «how far the product moved»")
m = re.search(r"Продукт ушёл на \*\*(\d+)\+?\s*коммит", hand)
if not m:
    print("   claim not found — it may have been corrected")
else:
    said = int(m.group(1))
    if not have_product(LIVE):
        print("   HANDOFF says %d+   UNMEASURED: no live clone at %s" % (said, LIVE))
        unmeasured.append("1: «%d+ commits» — the live clone is absent (re-clone and re-run)" % said)
    else:
        real = sh("git", "-C", LIVE, "rev-list", "--count", "%s..HEAD" % ANCHOR_COMMIT).strip()
        real = int(real) if real.isdigit() else None
        print("   HANDOFF says %d+   measured %s" % (said, real))
        if real is None:
            unmeasured.append("1: anchor %s is not in the live clone" % ANCHOR_COMMIT)
        elif real > said * 2:
            findings.append("1: HANDOFF says «%d+ commits», measured %d" % (said, real))

print("\n2. «classes 2943 → N»")
m = re.search(r"Классов в стилях\s*(\d+)\s*→\s*(\d+)", hand)
if not m:
    print("   claim not found")
else:
    was, now = int(m.group(1)), int(m.group(2))
    # measured by orphan-css-classes.py in the branch's §CN104; cached here
    cache = os.path.join(HERE, "measured-classes.txt")
    a = l = None
    if exists(cache):
        with open(cache, encoding="utf-8") as fh:
            t = fh.read()
        ma = re.search(r"anchor\s+(\d+)", t)
        ml = re.search(r"live\s+(\d+)", t)
        if ma and ml:
            a, l = int(ma.group(1)), int(ml.group(1))
    print("   HANDOFF says %d → %d   measured %s → %s" % (was, now, a, l))
    if l is None:
        print("   NOTE: the scan costs ~7 min per tree and is not re-run here;")
        print("         measured-classes.txt carries the numbers from §CN104.")
        findings.append("2: HANDOFF says «2943 → %d», and the scan measured 2953 (§CN104) — unverified here, recorded there" % now)
    if l is not None and now != l:
        findings.append("2: HANDOFF says the live tree has %d classes, the scan says %d" % (now, l))
    if a is not None and was != a:
        findings.append("2: HANDOFF says the anchor had %d classes, the scan says %d" % (was, a))

print("\n3. the harness's map-route number")
h = HARNESS
m = re.search(r"one-map-skips-nine-do-not \((\d+) of (\d+) map routes", h)
if not m:
    print("   the harness no longer states it")
else:
    said_one, said_total = int(m.group(1)), int(m.group(2))
    routes = 0
    if not have_product(ANCHOR):
        print("   harness says %d of %d   UNMEASURED: no anchor clone at %s" % (said_one, said_total, ANCHOR))
        unmeasured.append("3: the map-route count — the anchor clone is absent")
        routes = None
    for base, _, files in (os.walk(os.path.join(ANCHOR, "src/pages")) if routes is not None else []):
        for f in files:
            if f.endswith(".astro"):
                rel = os.path.relpath(os.path.join(base, f), ANCHOR)
                if rel.startswith("src/pages/karty/") or rel == "src/pages/map/index.astro":
                    routes += 1
    if routes is not None:
        print("   harness says %d of %d   tree has %d map routes" % (said_one, said_total, routes))
    if routes is not None and said_total != routes:
        findings.append("3: harness says %d map routes, the tree has %d" % (said_total, routes))

print("\n4. on the anchor, does the delivered package's own gate pass or fail?")
gate63 = os.path.join(HERE, "gate63-as-delivered.py")
_gt = read("evidence/one-map-skips-nine-do-not.py")
if not _gt.strip():
    print("   gate 63's script is not in the delivered package")
else:
    open(gate63, "w").write(_gt)

    def run_gate(root):
        """Return (stdout, the script's OWN exit status).

        A shell pipeline to `grep` reports grep's status, not the script's; that
        is how this control first reported «exit=1 (consistent)» and then, with
        the same number, «BROKEN but exits 0». Both readings were the pipeline's.
        """
        r = subprocess.run([sys.executable, gate63], cwd=root,
                          env=dict(os.environ, PRODUCT_ROOT=root),
                          capture_output=True, text=True)
        return r.stdout, r.returncode

    if not have_product(ANCHOR):
        print("   UNMEASURED: no anchor clone at %s, so the shipped gate cannot be run" % ANCHOR)
        unmeasured.append("4: gate 63 on its anchor — the clone is absent")
        a_out, a_rc = "", None
    else:
        a_out, a_rc = run_gate(ANCHOR)
    if a_rc is not None:
        print("   anchor: control %s  exit=%d" % ("BROKEN" if "BROKEN" in a_out else "OK", a_rc))
    # The package is delivered against the anchor, so this is the honest test:
    # on the anchor the gate must agree with itself — a control it calls BROKEN
    # and a success status cannot both be true.
    if a_rc is not None and "BROKEN" in a_out and a_rc == 0:
        findings.append("4: on the anchor, gate 63 reports a BROKEN control and exits 0 — "
                        "the harness would turn it into a green line")

    if have_product(ANCHOR) and os.path.isdir(os.path.join(LIVE, "src/pages/karty")):
        l_out, l_rc = run_gate(LIVE)
        print("   live:   control %s  exit=%d" % ("BROKEN" if "BROKEN" in l_out else "OK", l_rc))
        print("           (a finding, not a failure: the package's anchor is %s, and the" % ANCHOR_COMMIT)
        print("            product moved 296 commits past it — §CN105 on my branch)")
        if "BROKEN" in l_out:
            # NOT a finding about the package. The gate is correct on its own
            # anchor; the product moved past it. Recording this as a package
            # failure would say "the document lies" when the truth is "the
            # product changed", and those need different owners. §CN105 on the
            # branch is the finding that the CONTROL cannot express the new
            # state, and it stays an owner decision there.
            print("           NOT counted as a package failure: gate 63 agrees with")
            print("           itself on its anchor, and the product moved past it.")

print()
if unmeasured:
    print("NOT MEASURED — %d claim(s) could not be checked here:" % len(unmeasured))
    for u in unmeasured:
        print("   ? " + u)
    print()
if findings:
    print("FAIL — %d claim(s) in the DELIVERED package are false today:" % len(findings))
    for f in findings:
        print("   - " + f)
    print()
    print("This is not a Product defect. It is the audit package in main drifting")
    print("from the tree it audits, which is what the undeployed §CN102/§CN104/§CN105")
    print("found and fixed on the branch.")
    sys.exit(1)
if unmeasured:
    print("INCOMPLETE: every claim that could be measured agrees, %d could not be." % len(unmeasured))
    sys.exit(3)
print("OK: the delivered package's live-tree claims still match the trees.")
sys.exit(0)
