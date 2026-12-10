#!/usr/bin/env python3
"""Re-measure the Atlas content-loss gate G6 against a live product checkout.

MAX ATLAS asked for the strongest next delivery for MAPS. The answer I can
defend is not another map: it is a gate that shows whether the numbers other
people publish are still true. This is that gate, for the Atlas.

It runs the product's own inventory script in --check mode and reads ITS exit
code — not a pipeline's — because the whole point is that "loss detected" must
be distinguishable from "loss absent" and from "could not check".

    ATLAS_ROOT=/tmp/gbsmain python3 atlas-gate-check.py

Exit: 0 = no content loss; 1 = loss detected (finding); 3 = could not measure.
"""
import os
import subprocess
import sys

ROOT = os.environ.get("ATLAS_ROOT", "/tmp/gbsmain")
SCRIPT = "scripts/atlas-inventory.js"
BASELINE = "data/atlas-inventory-baseline.json"


def main() -> int:
    if not os.path.isdir(os.path.join(ROOT, "data", "atlas")):
        print("UNMEASURED: no atlas at %s (set ATLAS_ROOT)" % ROOT)
        return 3
    script = os.path.join(ROOT, SCRIPT)
    if not os.path.isfile(script):
        print("UNMEASURED: %s is absent — the gate itself is missing" % SCRIPT)
        return 3

    proc = subprocess.run(["node", SCRIPT, "--check"], cwd=ROOT,
                          capture_output=True, text=True)
    out = (proc.stdout + proc.stderr).strip()
    print("atlas inventory --check")
    print("  exit status (the script's own, not a pipe's): %d" % proc.returncode)
    for line in out.splitlines()[:12]:
        print("  " + line)

    if proc.returncode == 0:
        print("\nOK: no content loss against the recorded baseline.")
        return 0

    # A non-zero status means loss. Name the baseline's age, because that is what
    # turns a red gate into a decision: a stale baseline detects real removals and
    # real additions at the same time, and only a human can say which was intended.
    age = subprocess.run(
        ["git", "log", "-1", "--format=%ci", "--", BASELINE],
        cwd=ROOT, capture_output=True, text=True).stdout.strip()
    print("\nbaseline last updated: %s" % (age or "unknown"))
    print("FAIL: the product reports content loss. Either restore the content or")
    print("      update the baseline in the same change, stating why — which is")
    print("      exactly what the gate's own message asks for.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
