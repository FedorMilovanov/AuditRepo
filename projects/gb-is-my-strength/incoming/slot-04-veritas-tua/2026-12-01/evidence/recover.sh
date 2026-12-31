#!/bin/sh
# Restore this session after the workspace is recreated at the branch base.
#
# This has now happened three times. Each time the package reappears as
# UNTRACKED files on top of f7d8b98, and each time the safe recovery is the same
# six steps. Writing them down once is cheaper than re-deriving them under
# pressure — and pressure is exactly when someone reaches for reset --hard.
#
# Never used here, and never should be: reset --hard, git clean, force-push.
set -e

BRANCH=arena/8494d681-auditrepo
PKG=projects/gb-is-my-strength/incoming/slot-04-veritas-tua

cd "$(dirname "$0")"
REPO=$(pwd)
while [ ! -f "$REPO/scripts/validate_audit_repo.py" ] && [ "$REPO" != "/" ]; do
    REPO=$(dirname "$REPO")
done
[ -f "$REPO/scripts/validate_audit_repo.py" ] || { echo "repo root not found"; exit 1; }
cd "$REPO"

echo "1. backing up whatever is currently on disk"
BK=/tmp/slot04-recover-$(date +%s).tar.gz
[ -d "$PKG" ] && tar czf "$BK" "$PKG" && echo "   $BK"

echo "2. fetching"
git fetch -q origin "$BRANCH"

echo "3. moving the ref only (reset --soft: no file is touched)"
git reset -q --soft "origin/$BRANCH"

echo "4. restoring worktree and index from HEAD"
git restore --source=HEAD --worktree --staged .

echo "5. verifying"
DIRTY=$(git status --porcelain | wc -l)
HEAD=$(git rev-parse HEAD)
REMOTE=$(git ls-remote origin "$BRANCH" | cut -f1)
echo "   HEAD   $HEAD"
echo "   remote $REMOTE"
echo "   dirty  $DIRTY"
[ "$HEAD" = "$REMOTE" ] || { echo "HEAD != remote — stop and inspect"; exit 1; }
[ "$DIRTY" -eq 0 ] || { echo "worktree still dirty — stop and inspect"; exit 1; }

echo "6. gates"
# THE PIPELINE SWALLOWED THE EXIT STATUS. Every gate here used to be run as
#     python3 scripts/<gate>.py | tail -1
# and a pipeline reports the status of its LAST component. `tail` exits 0, so a
# failing gate produced exit 0, `set -e` never fired, and the script printed
# RECOVERED over a broken tree. Demonstrated on a throwaway repo with a gate
# that exits 1:
#     ERROR: three problems
#     RECOVERED.          <- exit 0, failure swallowed
# The recovery script is the one thing that runs when the environment has
# already been destroyed once; «it said RECOVERED» must mean the gates passed.
# Status is now captured explicitly, and the failing gate stops the run.
git diff --name-only origin/main...HEAD > /tmp/changed-recover.txt || true
GATELOG=/tmp/recover-gates.txt
: > "$GATELOG"
gate() {
    name=$1; shift
    if "$@" >>"$GATELOG" 2>&1; then
        printf '   PASS  %s\n' "$name"
    else
        printf '   FAIL  %s\n' "$name"
        tail -5 "$GATELOG"
        echo "RECOVERY INCOMPLETE: $name failed. Do not proceed; inspect above."
        exit 1
    fi
}
export AUDITREPO_CHANGED_PATHS_FILE=/tmp/changed-recover.txt

# WHAT «PASS» DID NOT SAY (§AE). validate_audit_repo.py in its default mode
# returns PASS with ZERO content findings on this tree; the same tree in STRICT
# mode reports 44. Both are true, but only the second is a sentence about the
# packages — and for six recoveries this script printed the first, one word,
# with no sign that a stricter measure existed.
#
# STRICT cannot simply be switched on: those 44 findings are in OTHER agents'
# packages, pre-existing, so a strict gate here would refuse a correct recovery
# over defects this session neither introduced nor may edit. The honest report
# is the PAIR against a baseline: the strict TOTAL must not rise, and THIS
# package's share must be zero.
#
# NOTE FOR FUTURE EDITS, LEARNED THE HARD WAY: step 4 restores the worktree from
# HEAD, so an UNCOMMITTED edit to this very file is erased the moment the script
# runs. Twice in a row a correct repair to this block vanished without a message
# and the next run passed the OLD code. Commit the edit before running it, or
# the fix tests itself by disappearing.
BASELINE=44
STRICT_OUT=$(AUDITREPO_STRICT_REPORT_CONTENT=1 \
    python3 scripts/validate_audit_repo.py 2>&1 || true)
# grep -c EXITS 1 WHEN IT COUNTS ZERO, and `set -e` turns that into a silent
# abort — the script stopped mid-step-6 and printed nothing further. Same family
# as everything above: a measurement whose exit status means something other
# than what the caller assumes. Zero is a SUCCESSFUL count.
STRICT_N=$(printf '%s\n' "$STRICT_OUT" | grep -c '^- ' || true)
MINE_N=$(printf '%s\n' "$STRICT_OUT" | grep '^- ' | grep -c 'slot-04-veritas-tua' || true)
STRICT_N=${STRICT_N:-0}
MINE_N=${MINE_N:-0}
echo "   strict-mode findings: $STRICT_N total (baseline $BASELINE), $MINE_N in this package"
if [ "$MINE_N" -ne 0 ]; then
    echo "RECOVERY INCOMPLETE: this package has $MINE_N strict findings of its own."
    printf '%s\n' "$STRICT_OUT" | grep '^- ' | grep 'slot-04-veritas-tua'
    exit 1
fi
if [ "$STRICT_N" -gt "$BASELINE" ]; then
    echo "RECOVERY INCOMPLETE: strict findings rose above baseline ($BASELINE -> $STRICT_N)."
    exit 1
fi
gate validate_audit_repo.py   python3 scripts/validate_audit_repo.py
gate check_auditrepo_structure.py python3 scripts/check_auditrepo_structure.py
gate check_matrix_coverage.py python3 scripts/check_matrix_coverage.py
gate check_artifact_admission.py python3 scripts/check_artifact_admission.py \
     --changed-paths /tmp/changed-recover.txt
echo "RECOVERED. Product (if needed): clone read-only at b3b054c3126a1f15f3a4107764127584c44932c0"
