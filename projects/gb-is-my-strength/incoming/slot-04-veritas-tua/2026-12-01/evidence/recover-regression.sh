#!/bin/sh
# recover.sh's gate step must be able to FAIL.
#
# Why this exists: the first version ran every gate as `<gate> | tail -1`, and a
# pipeline reports the status of its last component. `tail` exits 0, so a
# failing gate produced success, `set -e` never fired, and RECOVERED was printed
# over a broken tree. This script pins the property that repair established:
# a failing gate must stop the run and must NOT reach RECOVERED.
#
# It does not run recover.sh (that would move refs). It runs the same `gate`
# function over the same shapes of command, in a scratch directory.
set -u
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
FAILN=0

# The function is extracted from recover.sh itself, not re-typed, so this test
# cannot drift from the thing it tests.
SRC=$(cd "$(dirname "$0")" && pwd)/recover.sh
sed -n '/^gate() {/,/^}/p' "$SRC" > "$T/gate.fn"
if [ ! -s "$T/gate.fn" ]; then
    echo "REGRESSION FAILED: could not extract gate() from recover.sh"
    exit 1
fi

harness() {
    cat > "$T/h.sh"
    cat "$T/gate.fn" >> "$T/h.sh"
    printf '%s\n' \
      'gate fails sh -c "echo boom; exit 1"' \
      'echo "RECOVERED."' > "$T/call.sh"
    cat "$T/call.sh" >> "$T/h.sh"
    printf 'set -e\nGATELOG=%s/log\n: > "$GATELOG"\n' "$T" > "$T/head.sh"
    cat "$T/h.sh" >> "$T/head.sh"
    sh "$T/head.sh" > "$T/out" 2>&1
    printf '%s' $?
}

# case 1: a failing gate must exit non-zero and must not print RECOVERED
rc=$(harness)
if [ "$rc" -eq 0 ]; then
    echo "  FAIL  a failing gate did not stop the run (exit 0)"; FAILN=$((FAILN+1))
elif grep -q 'RECOVERED' "$T/out"; then
    echo "  FAIL  a failing gate still reached RECOVERED"
    sed 's/^/        /' "$T/out"; FAILN=$((FAILN+1))
else
    echo "  ok    failing gate stopped the run, no RECOVERED (exit $rc)"
fi

# case 2: a passing gate must exit 0 and must print RECOVERED — otherwise case 1
# could pass for the trivial reason that nothing ever reaches RECOVERED.
sed -i 's/gate fails sh -c "echo boom; exit 1"/gate passes sh -c "echo fine; exit 0"/' "$T/call.sh" 2>/dev/null || true
cat > "$T/call.sh" <<'INNER'
gate passes sh -c "echo fine; exit 0"
echo "RECOVERED."
INNER
{ printf 'set -e\nGATELOG=%s/log2\n: > "$GATELOG"\n' "$T"; cat "$T/gate.fn"; cat "$T/call.sh"; } > "$T/h2.sh"
sh "$T/h2.sh" > "$T/out2" 2>&1
rc2=$?
if [ "$rc2" -eq 0 ] && grep -q 'RECOVERED' "$T/out2"; then
    echo "  ok    passing gate reached RECOVERED (exit 0)"
else
    echo "  FAIL  passing gate did not reach RECOVERED (exit $rc2)"; FAILN=$((FAILN+1))
fi

if [ "$FAILN" -gt 0 ]; then echo "RESULT: $FAILN FAILED"; exit 1; fi
echo "RESULT: recover.sh gate step fails loudly on failure and passes on success"
exit 0
