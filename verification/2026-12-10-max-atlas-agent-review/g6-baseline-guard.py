#!/usr/bin/env python3
"""Does running the Atlas inventory tool bare destroy its own baseline?

`a038ee25b` says writing "now requires --write" and that a bare run is read-only.
This checks whether that is true of the code, by running it.

    ATLAS_ROOT=/tmp/gbsmain python3 g6-baseline-guard.py

The check is destructive BY DESIGN and therefore always runs on a copy: it runs
the tool bare, then compares the baseline bytes. Never point it at a tree you
care about — it makes its own copy first and refuses if it cannot.

Exit: 0 = read-only (fix present); 1 = destructive (defect present);
      3 = could not measure.
"""
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile

SRC = os.environ.get("ATLAS_ROOT", "/tmp/gbsmain")
BASE = "data/atlas-inventory-baseline.json"


def sha(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def main() -> int:
    if not os.path.isfile(os.path.join(SRC, BASE)):
        print("UNMEASURED: no baseline at %s" % os.path.join(SRC, BASE))
        return 3
    if not os.path.isfile(os.path.join(SRC, "scripts/atlas-inventory.js")):
        print("UNMEASURED: the inventory script is absent")
        return 3

    work = tempfile.mkdtemp(prefix="g6guard-")
    try:
        copy = os.path.join(work, "tree")
        shutil.copytree(SRC, copy, symlinks=True,
                        ignore=shutil.ignore_patterns(".git", "node_modules"))
        target = os.path.join(copy, BASE)
        before = sha(target)

        proc = subprocess.run(["node", "scripts/atlas-inventory.js"], cwd=copy,
                              capture_output=True, text=True)
        after = sha(target)
        changed = before != after

        print("bare run: exit %d" % proc.returncode)
        print("  baseline before: %s" % before[:16])
        print("  baseline after : %s" % after[:16])
        print("  changed        : %s" % ("YES" if changed else "no"))

        if not changed:
            print("\nREAD-ONLY: a bare run left the baseline intact. The fix")
            print("described in a038ee25b is present in the code.")
            return 0

        # The defect. Show its consequence rather than asserting it.
        check = subprocess.run(["node", "scripts/atlas-inventory.js", "--check"],
                               cwd=copy, capture_output=True, text=True)
        print("\n  after that run, --check exits %d" % check.returncode)
        first = (check.stdout + check.stderr).strip().splitlines()
        if first:
            print("  %s" % first[0][:90])
        print("\nDESTRUCTIVE: one bare run rewrote the baseline and --check is now")
        print("green. a038ee25b claims this requires --write; the code has no such")
        print("flag, and the --check hint still recommends the bare command.")
        return 1
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
