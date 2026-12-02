#!/bin/sh
# Proves the id gate can still FAIL, without touching the real package.
# A mutation test that writes into the package leaves the fixture behind if
# anything goes wrong — mine did, and the fixture then failed the gate it was
# supposed to prove. So the copy is built outside the tree every time.
set -e
# walk UP to the repository root instead of counting ../ — the same lesson the
# gate scripts learned: count levels and you are wrong wherever the layout
# differs, silently.
# THE LOOP THAT NEVER ENDED. This used `dirname` — an EXTERNAL command — inside
# a walk-up loop whose only exit condition was "$REPO" = "/". `dirname .` is
# `.`, so when the script is invoked as `sh id-attachment-regression.sh` (which
# is exactly how verify-all.sh invoked it) $0 has no slash, REPO stays ".", and
# the condition its own comment says it exists to avoid — "count levels and you
# are wrong wherever the layout differs, silently" — was replaced by something
# worse: an infinite loop, silent, in a gate. It ran fine for weeks because
# every earlier invocation passed an ABSOLUTE path, where dirname terminates.
# Fixed with shell parameter expansion: no external command, and an explicit
# guard so a non-absolute path can never spin.
case "$0" in
    /*) ;;
    *)  echo "refusing to run: invoke with an absolute path or via verify-all.sh"; exit 1 ;;
esac
REPO=${0%/*}
while [ ! -f "$REPO/scripts/validate_audit_repo.py" ]; do
    REPO=${REPO%/*}
    if [ -z "$REPO" ] || [ "$REPO" = "/" ]; then
        echo "refusing to run: repository root not found above $0"; exit 1
    fi
done
PKG="$REPO/projects/gb-is-my-strength/incoming/slot-04-veritas-tua/2026-12-01"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
mkdir -p "$T/projects/gb-is-my-strength/verified"
cp "$REPO/projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md" \
   "$T/projects/gb-is-my-strength/verified/"
# ONE copy, not two. The earlier version copied the package in twice — once to
# an unused path, once to $T/pkg — which doubled the work and, once the fixtures
# grew, turned a fast regression into one that looked like a hang.
mkdir -p "$T/projects/gb-is-my-strength/incoming" "$T/pkg"
cp -R "$PKG" "$T/projects/gb-is-my-strength/incoming/slot-04-veritas-tua-2026-12-01"
cp -R "$PKG"/. "$T/pkg/"
# ── case 1: an id that exists nowhere at all ────────────────────────────────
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
echo "  ok    fabricated id rejected, exit $rc"

# ── case 2: THE DEFECT THIS REGRESSION MISSED FOR TWO WAVES ────────────────
# `SYS-PUBLICATION-MIXED-SCRIPT` is a PREFIX of the real row
# `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`. A substring test — `in` —
# called the prefix OK, and printed «OK» is what an id that will later be
# cited as its own evidence looks like. Case 1 could never catch this: a
# fabricated name is absent from the matrix, a prefix is PRESENT inside it.
# So the fixture must be built from a REAL row, truncated by one segment.
# restore from the PACKAGE, not from a backup of the already-doctored file:
# a backup taken after case 1 re-injected case 1's fixture into case 2, and the
# gate then failed for the wrong reason — a green-looking regression testing
# nothing it claimed to test.
cp "$PKG/REPORT.md" "$T/pkg/REPORT.md"
echo 'SYS-PUBLICATION-MIXED-SCRIPT' >> "$T/pkg/REPORT.md"
set +e
python3 "$T/pkg/evidence/id-attachment-check.py" > "$T/out" 2>&1
rc=$?
set -e
if [ "$rc" -eq 0 ]; then
    echo "REGRESSION FAILED: gate accepted a PREFIX of a real row as if it were a row"
    cat "$T/out"; exit 1
fi
if ! grep -q 'PREFIX of' "$T/out"; then
    echo "REGRESSION FAILED: gate failed, but not because it recognised a prefix"
    echo "--- output ---"; cat "$T/out"; exit 1
fi
echo "  ok    prefix-of-a-real-row rejected, exit $rc"
echo "REGRESSION OK: fabricated id and prefix-of-real-row both rejected"
