================================================================================
EXPERIMENT — THE README-BEFORE-REPORT PRIORITY, PROVEN ON A DISPOSABLE ROOT
================================================================================

WHY THIS FILE EXISTS
For hours I called the README-before-REPORT precedence "an untested ordering"
and recommended fixing it. That is an opinion dressed as a finding. The
validator honours AUDITREPO_ROOT, so the whole question can be settled in a
throwaway tree without touching the repository, Product, or scripts/.

SETUP
  /tmp/gatefix/            minimal root: README.md, AUDITREPO_OPERATING_MODEL.md,
                           PROJECT_REGISTRY.md, scripts/, projects/gb-is-my-strength
                           with the directory skeleton the validator demands
                           (working, verification, verified, repairs, reverify,
                           legacy, archive, verified/MASTER_BUG_MATRIX.md)
  one intake dir:
      projects/gb-is-my-strength/incoming/slot-04-veritas-tua/2026-12-01/
  the SAME REPORT.md in every run, carrying a valid strict anchor
  only README.md changes between runs
  run:
      AUDITREPO_ROOT=/tmp/gatefix \
      AUDITREPO_CHANGED_PATHS_FILE=/tmp/fx.txt \
      python3 scripts/validate_audit_repo.py

  (Two earlier attempts failed for unrelated reasons — my fixture README and
  REPORT were themselves missing identity markers, and matrix_coverage_lib was
  not on the path. Both were fixed in the fixture, not in the finding. Recording
  this because a test that silently fails for the wrong reason proves nothing.)

RESULT
  A. README.md present, NO anchor; anchor present in REPORT.md
     -> FAIL:
        intake identity file has no explicit labelled evidence anchor:
        .../2026-12-01/README.md

  B. README.md removed; the SAME REPORT.md still carries the anchor
     -> the intake reports NO anchor error at all. The anchor in REPORT.md is
        accepted.

  C. README.md restored, now carrying the SAME anchor line
     -> NO anchor error. Accepted.

WHAT IT PROVES, AND WHAT IT DOES NOT
  PROVES: the gate reads README.md when it exists and never falls through to
  REPORT.md. A perfectly valid anchor in REPORT.md is invisible in the presence
  of a README.md. The error message names README.md, so the cause is visible to
  whoever reads the output — but the FIX they will naturally attempt is to edit
  the substantive document, REPORT.md, which changes nothing.

  DOES NOT PROVE a live defect. In the real tree all 39 directories that carry
  both files are non-strict in BOTH, so no package is currently failing because
  of this precedence alone. I am not claiming one.

  WHY IT STILL MATTERS: the ordering is a trap that arms itself the moment
  someone repairs the anchor in the obvious place. It is cheap to state and
  currently free of consequence — which is exactly when it is worth writing
  down, rather than after it bites.

THE FIX IS TWO LINES, AND NOT MINE TO MAKE
  scripts/ is a protected layer. Options for the coordinator, in order of cost:
    1. check BOTH files when both exist (cheapest, no behaviour surprise);
    2. check the file that actually carries the anchor, and print which one
       was used;
    3. leave the precedence and print it in the output so the reader knows.
  I do not edit scripts/ under any pretext, including this one.

Reproduce: rebuild the fixture as described above; the three runs are the three
cases. The fixture is deliberately disposable and not committed.
