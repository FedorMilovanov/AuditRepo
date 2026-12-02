#!/bin/sh
# Proves the id gate can still FAIL, without touching the real package.
# A mutation test that writes into the package leaves the fixture behind if
# anything goes wrong — mine did, and the fixture then failed the gate it was
# supposed to prove. So the copy is built outside the tree every time.
set -e
# walk UP to the repository root instead of counting ../ — the same lesson the
# gate scripts learned: count levels and you are wrong wherever the layout
# differs, silently.
REPO=$(dirname "$0")
while [ ! -f "$REPO/scripts/validate_audit_repo.py" ] && [ "$REPO" != "/" ]; do
    REPO=$(dirname "$REPO")
done
if [ ! -f "$REPO/scripts/validate_audit_repo.py" ]; then
    echo "refusing to run: repository root not found above $0"; exit 1
fi
PKG="$REPO/projects/gb-is-my-strength/incoming/slot-04-veritas-tua/2026-12-01"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
mkdir -p "$T/projects/gb-is-my-strength/verified"
cp "$REPO/projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md" \
   "$T/projects/gb-is-my-strength/verified/"
cp -R "$PKG" "$T/projects/gb-is-my-strength/incoming/slot-04-veritas-tua-2026-12-01" 2>/dev/null || true
mkdir -p "$T/pkg"
cp -R "$PKG"/. "$T/pkg/"
echo 'SYS-FABRICATED-ROW-THAT-DOES-NOT-EXIST' >> "$T/pkg/REPORT.md"
set +e
python3 "$T/pkg/evidence/id-attachment-check.py" > "$T/out" 2>&1
rc=$?
set -e
if [ "$rc" -eq 0 ]; then
    echo "REGRESSION FAILED: gate accepted a fabricated id"
    exit 1
fi
if ! grep -q 'SYS-FABRICATED-ROW-THAT-DOES-NOT-EXIST' "$T/out"; then
    echo "REGRESSION FAILED: gate failed, but not on the fabricated id"
    echo "--- output ---"; cat "$T/out"; exit 1
fi
echo "REGRESSION OK: fabricated id rejected, exit $rc"
