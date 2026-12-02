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
git diff --name-only origin/main...HEAD > /tmp/changed-recover.txt
AUDITREPO_CHANGED_PATHS_FILE=/tmp/changed-recover.txt \
    python3 scripts/validate_audit_repo.py | tail -1
python3 scripts/check_auditrepo_structure.py | tail -1
python3 scripts/check_matrix_coverage.py | tail -1
python3 scripts/check_artifact_admission.py \
    --changed-paths /tmp/changed-recover.txt | tail -1
echo "RECOVERED. Product (if needed): clone read-only at b3b054c3126a1f15f3a4107764127584c44932c0"
