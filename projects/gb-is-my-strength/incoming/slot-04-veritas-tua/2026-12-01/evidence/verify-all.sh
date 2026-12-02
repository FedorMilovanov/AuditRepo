#!/bin/sh
# One command for a reviewer: run everything this package claims, and say
# plainly what could NOT be run.
#
# A reviewer should not have to reconstruct which of ten scripts matter, in what
# order, or which of them need Product on disk. This script answers that once:
#   PASS   — ran and agreed with the published result
#   SKIP   — needs Product, which is not present (and says the exact command)
#   FAIL   — disagrees; the whole run exits non-zero
#
# It is not a gate on the repository. It is a gate on THIS PACKAGE's claims.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=$(mktemp)
trap 'rm -f "$OUT"' EXIT
FAILED=0
SKIPPED=0

pass() { printf '  PASS  %s\n' "$1"; }
skip() { printf '  SKIP  %s\n        -> %s\n' "$1" "$2"; SKIPPED=$((SKIPPED+1)); }
fail() { printf '  FAIL  %s\n' "$1"; FAILED=$((FAILED+1)); }

# Product root: honour PRODUCT_ROOT, else the conventional sibling checkout.
PROD=${PRODUCT_ROOT:-/home/user/gbs}
have_product() { [ -f "$PROD/data/bible/public-domain-russyn.json" ]; }

echo "== Product-independent checks =="

# 1. id attachment: every id resolves to a MASTER row or is labelled foreign.
if python3 "$HERE/id-attachment-check.py" >"$OUT" 2>&1; then
    # The count in this label is READ FROM THE GATE'S OUTPUT, not restated.
    # «13» sat here for many waves and was never a number the gate produced —
    # the gate prints its own counts and they changed (7 ids, then 6 rows + 1
    # family) while the PASS label kept saying 13. A hardcoded count in a
    # label is the §Y defect in its smallest form: a published number nobody
    # compares to anything. `grep … || echo '?'` keeps a parse failure visible
    # as '?' instead of silently printing an empty count.
    nrows=$(sed -n 's/^MASTER ids used \.* \([0-9][0-9]*\)$/\1/p' "$OUT" | head -1)
    nfam=$(sed -n 's/^WILDCARD family forms \([0-9][0-9]*\).*/\1/p' "$OUT" | head -1)
    nfor=$(sed -n 's/^FOREIGN ids used \.* \([0-9][0-9]*\).*/\1/p' "$OUT" | head -1)
    pass "id-attachment-check (${nrows:-?} MASTER rows, ${nfam:-0} wildcard family, ${nfor:-?} foreign, all resolve)"
else
    fail "id-attachment-check"; sed 's/^/        /' "$OUT"
fi

# 2. id attachment regression: the gate must still be able to fail.
# invoked with its ABSOLUTE path: the regression's walk-up guard refuses a
# bare filename, and that refusal is the fix for a loop that spun silently.
if sh "$HERE/id-attachment-regression.sh" >"$OUT" 2>&1; then
    pass "id-attachment-regression (mutant rejected)"
else
    fail "id-attachment-regression"; sed 's/^/        /' "$OUT"
fi

# 3. gate population: four surface shapes, partition must sum.
if python3 "$HERE/gate-population.py" >"$OUT" 2>&1; then
    pass "gate-population (197 dirs at the walked shapes == independent walk; 4 shapes non-empty)"
else
    fail "gate-population"; tail -5 "$OUT" | sed 's/^/        /'
fi

# 4. The claim comparison must still reject doctored numbers.
if sh "$HERE/surface-claims-regression.sh" >"$OUT" 2>&1; then
    pass "surface-claims-regression (healthy transcript accepted, 7 rejected)"
else
    fail "surface-claims-regression"; tail -5 "$OUT" | sed 's/^/        /'
fi

# 5. master-row-citations.txt must still describe the tree.
#    Hand-written once, it said «every row the report relies on» and listed four
#    of six, with two row numbers taken from PROSE mentions instead of table
#    rows. It is generated now, and this check fails when the document and the
#    tree disagree — including when a row's line number moves.
if python3 "$HERE/master-row-citations.py" --check >"$OUT" 2>&1; then
    pass "master-row-citations (regenerated from the tree, no stale numbers)"
else
    fail "master-row-citations"; tail -8 "$OUT" | sed 's/^/        /'
fi

# 6. The recovery script's gate step must not swallow a failing status.
if sh "$HERE/recover-regression.sh" >"$OUT" 2>&1; then
    pass "recover-regression (failing gate stops the run, no RECOVERED)"
else
    fail "recover-regression"; tail -5 "$OUT" | sed 's/^/        /'
fi

echo "== Checks that need Product on disk =="

if ! have_product; then
    skip "surface-glyph-scan (23 tokens / 2 chars / 25 verses)" \
         "PRODUCT_ROOT=$PROD python3 $HERE/surface-glyph-scan.py"
    skip "glyphguard.py (shipped rule, 23 tokens)" \
         "run from Product root; see evidence/glyphguard-output.txt"
else
    # 4. My corrected scanner, run against the audited anchor.
    #    The claim comparison lives in surface-claims.sh, not inline: it must
    #    itself be testable, and surface-claims-regression.sh proves it fails.
    if (cd "$PROD" && python3 "$HERE/surface-glyph-scan.py" >"$OUT" 2>&1); then
        if sh "$HERE/surface-claims.sh" "$OUT" >"$OUT.claims" 2>&1; then
            pass "surface-glyph-scan (23 tokens, 25 verses, surface 0, controls clean)"
        else
            fail "surface-glyph-scan: a published number changed"; sed 's/^/        /' "$OUT.claims"
        fi
    else
        fail "surface-glyph-scan (exit non-zero: controls tripped)"; tail -5 "$OUT" | sed 's/^/        /'
    fi

    # 5. The shipped product rule, for comparison.
    # glyphguard.py had NO exit code until §AE: it printed 23/2/25 and returned
    # 0 for every corpus, so this branch answered «did it run», never «did it
    # agree». It asserts now.
    if (cd "$PROD" && python3 "$HERE/glyphguard.py" >"$OUT" 2>&1); then
        pass "glyphguard.py (shipped rule reproduces 23/2/25 — exit code, not a print)"
    else
        fail "glyphguard.py (exit non-zero: shipped rule disagrees with 23/2/25)"
        tail -5 "$OUT" | sed 's/^/        /'

    fi
fi

echo
if [ "$FAILED" -gt 0 ]; then
    echo "RESULT: $FAILED FAILED, $SKIPPED skipped"
    exit 1
fi
echo "RESULT: all runnable checks passed, $SKIPPED skipped (see above for why)"
exit 0
