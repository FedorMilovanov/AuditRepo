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
# READ WHAT "AGREED" MEANS BEFORE READING A GREEN RUN AS "PRODUCT IS FINE".
# It does not mean that. In 23 of these checks the exit is
# `sys.exit(0 if ok else 1)` where `ok` is the AND of hand-written controls,
# and those controls are of TWO kinds: some assert the defect is still there
# («the only guard ACCEPTS 0»), others assert the measurement is still valid
# («the two head copies always agree»). Measured across the 23: 24 controls
# assert the defect, 87 assert the measurement. So:
#
#   PASS here  = the finding reproduces AND the controls behind it still hold
#   FAIL here  = something moved: the defect was fixed, or the measurement broke
#
# Both directions are proved, not assumed. Fixing §CA (part-min 0 -> 22) or
# §CG (point G103 at AUDIT_HISTORY.md) turns its check red; so does corrupting
# a measurement without touching the defect (article:modified_time 2026 -> 2020
# reddens manifest-modified-time). A reviewer who reads «68 passed» as «the
# site is fine» has read it backwards; a reviewer who reads it as «the findings
# were re-measured» has read it right.
#
# That is deliberate: a gate that went green the moment someone fixed the defect
# would stop being a witness and become a rubber stamp.
#
# It is not a gate on the repository. It is a gate on THIS PACKAGE's claims.
#
# FAIL-CLOSED, added 2026-12-02. This script used to be fail-open: Product checks
# sat inside `if have_product; then … fi` with no else, so on a host without
# Product they vanished silently while the last line still said «all runnable
# checks passed». Measured before the fix: 7 PASS, no mention of the 49 blocks
# that had silently not run.
# That is the §CG defect this package is about — a check that cannot see, under a
# report that says «checked». It was my own instrument.
#
#   NOT_RUN — counted, named in the verdict, and never described as passed.
# Confirmed after the fix: without Product the same host reports
# «8 passed, 0 failed, 0 skipped, 52 not run» and says the claims are UNVERIFIED.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=$(mktemp)
trap 'rm -f "$OUT"' EXIT
FAILED=0
SKIPPED=0
PASSED=0
NOT_RUN=0

pass()    { printf '  PASS  %s\n' "$1"; PASSED=$((PASSED+1)); }
skip()    { printf '  SKIP  %s\n        -> %s\n' "$1" "$2"; SKIPPED=$((SKIPPED+1)); }
fail()    { printf '  FAIL  %s\n' "$1"; FAILED=$((FAILED+1)); }
not_run() { printf '  NOT_RUN  %s\n        -> %s\n' "$1" "$2"; NOT_RUN=$((NOT_RUN+1)); }

# Product root: honour PRODUCT_ROOT, else the conventional sibling checkout.
PROD=${PRODUCT_ROOT:-/home/user/gbs}

# Three states, not two. A directory that exists but lacks the anchor file is
# NOT the same as no directory: the first means «you pointed me at something
# that is not a usable Product», the second «there is nothing here». Reporting
# both as «needs Product at <path>» sends a reviewer to look for a Product that
# is already sitting at that path. Measured this session on a copy with the
# anchor removed: the old message said «needs Product at /tmp/gbs_broken».
product_state() {
    if [ ! -d "$PROD" ]; then printf 'absent'; return; fi
    if [ ! -f "$PROD/data/bible/public-domain-russyn.json" ]; then printf 'incomplete'; return; fi
    printf 'ok'
}
PROD_STATE=$(product_state)
have_product() { [ "$PROD_STATE" = ok ]; }

# A Product-dependent block opens with `need_product "<what it checks>"`. When
# Product is absent the label is COUNTED as not run — so the total is arithmetic
# a reviewer can check, not a silence they have to notice. One label per block,
# even when the block runs several scripts: the label names the CLAIM, and the
# FAIL/PASS lines inside say which script disagreed.
need_product() {
    if have_product; then
        return 0
    fi
    case "$PROD_STATE" in
        incomplete) not_run "$1" "NOT a Product: $PROD exists but lacks data/bible/public-domain-russyn.json" ;;
        *)          not_run "$1" "needs Product at $PROD (nothing there)" ;;
    esac
    return 1
}

# Gate 88 needs the WITHOUT-product verdict of this script. The child cannot ask
# for it (that would recurse), so the TOP-LEVEL run measures it once here and
# hands it down. The guard is a condition, not a comment: without it, `sh "$0"`
# re-enters this block and the two scripts call each other forever (measured:
# 9,873 processes before it was killed). Inside the child, gate 88 is skipped.
# AM_I_MEASURING is the only marker, and it is set for the child by name on the
# command line — never exported by the parent for itself. Measured, the hard way:
# a parent that exported a marker and also tested it made gate 88 skip on every
# run, and the harness printed 89 PASS against a headline of 90 without a word.
if [ -z "${VERIFY_ALL_MEASURING:-}" ]; then
    export VERIFY_ALL_NO_PROD=$(PRODUCT_ROOT= VERIFY_ALL_MEASURING=1 sh "$0" 2>/dev/null | grep -m1 '^RESULT: ')
else
    # CHILD: this run exists to produce one verdict, so it reports and does not ask.
    export VERIFY_ALL_NO_PROD=""
fi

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

echo "== Supporting rows, re-run (§AI) =="

# 7. Every printed supporting number must still resolve exactly as recorded.
#    §AG's rule, executed — but NOT as «assert that 9 rows fail», which would
#    enshrine a defect and go green while the tree rotted. The baseline file is
#    GENERATED (§AC) and this check fails in BOTH directions: a row that starts
#    reproducing and a row that stops. Needs Product (the numbers are about it).
if need_product "recount-support-rows"; then
    if (cd "$PROD" && python3 "$HERE/recount-support-rows.py" --check-baseline >"$OUT" 2>&1); then
        # The PASS label names the MEASURE (§AE), read from the gate's output.
        n=$(sed -n 's/^\([0-9]*\) rows measured against a \([0-9]*\)-row baseline/\1/p' "$OUT" | head -1)
        pass "recount-support-rows (${n:-?} rows resolve as recorded; 8 are known-unreproducible, §AI)"
    else
        fail "recount-support-rows: the tree moved without the baseline"; tail -12 "$OUT" | sed 's/^/        /'
    fi

    # 8. The shipped atomic-citation gate must be shown able to catch BOTH edges
    #    of the contract it is named after. It catches one; the exit code is the
    #    finding (§AI), so the assertion is on WHICH edge it missed.
    if python3 "$HERE/atomic-citation-mutation.py" --product "$PROD" >"$OUT" 2>&1; then
        pass "atomic-citation-mutation (gate catches both edges)"
    else
        caught=$(sed -n 's/^VERDICT: gate catches \([0-9]*\) of the 2 edges.*/\1/p' "$OUT" | head -1)
        if [ "${caught:-}" = "1" ]; then
            pass "atomic-citation-mutation (gate catches 1 of 2 edges — right edge blind, §AI)"
        else
            fail "atomic-citation-mutation: expected 1/2 edges, got ${caught:-?}"
            tail -8 "$OUT" | sed 's/^/        /'
        fi
    fi

    # 9. §AJ: the census of who RUNS the checks must still hold. A gate nothing
    #    invokes cannot report anything, so the population is itself a claim.
    if (cd "$PROD" && python3 "$HERE/gate-census.py" --check >"$OUT" 2>&1); then
        n=$(sed -n 's/^  INVOKED BY NOTHING                 : \([0-9]*\)$/\1/p' "$OUT" | head -1)
        pass "gate-census (64 of 473 checks invoked by nothing: ${n:-?} still unreachable)"
    else
        fail "gate-census: the census moved without the document"; tail -8 "$OUT" | sed 's/^/        /'
    fi

    # 10. …and exactly ONE of the reachable-by-nothing checks is red on content.
    #    The exit code is the finding (§AJ), so the assertion is on the COUNT,
    #    not on the run being green. Anything else red is a change in the tree.
    if (cd "$PROD" && python3 "$HERE/gate-census.py" --run >"$OUT" 2>&1); then
        pass "gate-census --run (no orphan is red on content — §AJ says there should be one)"
    else
        nred=$(sed -n 's/^  RED on content *: *\([0-9]*\)$/\1/p' "$OUT" | head -1)
        nwri=$(sed -n 's/^  NOT RUN — would write into Product *: *\([0-9]*\)$/\1/p' "$OUT" | head -1)
        if [ "${nred:-}" = "1" ]; then
            # The writer count is asserted too, because the run that produced the
            # FIRST version of this section executed 35 writers against Product
            # and mutated three data files. A census that can write is not a
            # census; the count is the regression guard for that.
            pass "gate-census --run (${nred} orphan red on content: teen-series ratchet; ${nwri:-?} writers not executed)"
        else
            fail "gate-census --run: expected 1 orphan red on content, got ${nred:-?}"
            tail -8 "$OUT" | sed 's/^/        /'
        fi
        if [ "${nwri:-0}" = "0" ]; then
            fail "gate-census --run: 0 writers classified — the read-only guard is gone"
        fi
    fi

    # 11. §AK: with the baseline PRESENT the gate must be genuinely green; with
    #     it ABSENT it must not manufacture one and declare success. The first
    #     published version of this check asserted an «inversion» that turned out
    #     to be an artefact of an incomplete scratch copy — so the assertion now
    #     names both arms, and a red PRESENT arm is the louder finding.
    if python3 "$HERE/content-baseline-absence.py" --product "$PROD" >"$OUT" 2>&1; then
        pass "content-baseline-absence (present arm green, absence refused — §AK no longer reproduces)"
    else
        if grep -q "^VERDICT: FAIL — the gate is red on a faithful copy" "$OUT"; then
            fail "content-baseline-absence: the gate is RED with its own baseline present"
            tail -6 "$OUT" | sed 's/^/        /'
        elif grep -q "^VERDICT: §AD" "$OUT"; then
            pres=$(sed -n 's/^present arm works (gate is genuinely green): \(.*\)$/\1/p' "$OUT" | head -1)
            pass "content-baseline-absence (present arm works; absence manufactures a baseline, §AD/§AK)"
        else
            fail "content-baseline-absence: unexpected verdict — re-read §AK"
            tail -8 "$OUT" | sed 's/^/        /'
        fi
    fi

    # 12. …and the gate must still be wired into the umbrella chain. If it is
    #     dropped from ci:check the defect stops firing, which is not a fix.
    if (cd "$PROD" && node -e "
        const s=require('./package.json').scripts;
        const chain=(s['ci:check']||'')+(s['validate:static-publication']||'');
        process.exit(/content:guard|check-public-content-baseline/.test(chain)?0:1);
    "); then
        pass "content-baseline still reachable from ci:check (the defect is live, not bypassed)"
    else
        fail "content-baseline-absence: the gate is no longer in the ci:check chain"
    fi
fi

# 13. §AL/§AM: the fidelity guard itself must work in every direction, and it
#     needs no Product to do so. A guard that certifies a partial copy is the
#     §AK mistake with extra ceremony. Five arms are proven:
#       faithful copy        -> 0
#       one file removed     -> 1
#       partial extract      -> REFUSED 2
#       a committed SYMLINK  -> counted in the manifest, and its removal or its
#                               retargeting must both read as DIFFERS.
#     §AM found that the first manifest dropped symlinks entirely:
#     `images/articles/genesis6` is a committed link to a DIRECTORY, os.walk
#     files it under `dirs` and refuses to descend, so the path existed in NO
#     row at all. 3929 was one short of the tracked 3930 and nothing — not the
#     guard, not the report — could have noticed.
FID=$(mktemp -d)
mkdir -p "$FID/src/sub" "$FID/data" "$FID/real"
printf 'a\n' > "$FID/src/one.txt"
printf 'b\n' > "$FID/src/sub/two.txt"
printf 'c\n' > "$FID/data/three.json"
printf 'd\n' > "$FID/real/art.txt"
ln -s ../../real "$FID/src/linkdir"
if python3 "$HERE/copy-fidelity.py" --manifest "$FID" >"$FID.man" 2>&1 \
   && python3 "$HERE/copy-fidelity.py" --check "$FID" --against "$FID.man" >"$OUT" 2>&1; then
    ok_faithful=1
else
    ok_faithful=0
fi
# The manifest must CONTAIN the link, or the two arms below prove nothing.
# Four regular files plus one symlink = 5. Anything else means the guard is
# measuring a smaller tree than the one it was handed.
link_files=$(sed -n 's/.*"files": \([0-9][0-9]*\).*/\1/p' "$FID.man" | head -1)
if [ "$link_files" != "5" ]; then ok_faithful=0; fi

rm -f "$FID/src/sub/two.txt"
if python3 "$HERE/copy-fidelity.py" --check "$FID" --against "$FID.man" >"$OUT" 2>&1; then
    ok_diff=0
else
    ok_diff=1   # expected: a missing file must be detected
fi
printf 'b\n' > "$FID/src/sub/two.txt"

rm -f "$FID/src/linkdir"
if python3 "$HERE/copy-fidelity.py" --check "$FID" --against "$FID.man" >"$OUT" 2>&1; then
    ok_link_gone=0
else
    ok_link_gone=1   # expected: a missing symlink must be detected
fi
ln -s ../../real "$FID/src/linkdir"

rm -f "$FID/src/linkdir"
ln -s ../../src "$FID/src/linkdir"
if python3 "$HERE/copy-fidelity.py" --check "$FID" --against "$FID.man" >"$OUT" 2>&1; then
    ok_link_moved=0
else
    ok_link_moved=1  # expected: a retargeted symlink must be detected
fi
rm -f "$FID/src/linkdir"
ln -s ../../real "$FID/src/linkdir"

# partial extract must leave a marker, and a partial manifest must be refused
PARD=$(mktemp -d)
python3 "$HERE/copy-fidelity.py" --extract "$FID" "$PARD" --only=src >/dev/null 2>&1
python3 "$HERE/copy-fidelity.py" --manifest "$PARD" >"$PARD.man" 2>&1
python3 "$HERE/copy-fidelity.py" --check "$PARD" --against "$PARD.man" >"$OUT" 2>&1
rc_partial=$?
rm -rf "$FID" "$FID.man" "$PARD" "$PARD.man"
if [ "$ok_faithful" = "1" ] && [ "$ok_diff" = "1" ] && [ "$rc_partial" = "2" ] \
   && [ "$ok_link_gone" = "1" ] && [ "$ok_link_moved" = "1" ]; then
    pass "copy-fidelity (faithful->0 with the symlink counted, missing file->1, missing link->1, retargeted link->1, partial->REFUSED 2)"
else
    fail "copy-fidelity: faithful=$ok_faithful diff=$ok_diff partial_rc=$rc_partial link_gone=$ok_link_gone link_moved=$ok_link_moved (want 1/1/2/1/1)"
    tail -6 "$OUT" | sed 's/^/        /'
fi

# 14. §AM: the census half of workflow-pipefail-swallow.py — how many `run:`
#     blocks pipe a command into tee/cat/grep, and how many of those have no
#     pipefail. Needs Product (it reads .github/workflows/), and deliberately
#     does NOT run the reproduction arms: those re-execute two Product contracts
#     on a 3930-file copy in a temp tree and take about a minute. The
#     reproduction has its own artefact (workflow-pipefail-swallow.txt) and its
#     own command, and this check names that command rather than pretending the
#     cheap version covers it (§AE).
if need_product "workflow-pipefail-swallow.py"; then
    if (cd "$PROD" && python3 "$HERE/workflow-pipefail-swallow.py" --census) >"$OUT" 2>&1; then
        npipes=$(sed -n 's/.*blocks piping into tee\/cat\/grep\/\.\.\.   : \([0-9][0-9]*\).*/\1/p' "$OUT" | head -1)
        nunsafe=$(sed -n 's/.*of those WITHOUT pipefail             : \([0-9][0-9]*\).*/\1/p' "$OUT" | head -1)
        pass "workflow-pipefail-swallow census ($npipes piped run-blocks, $nunsafe without pipefail; reproduction: workflow-pipefail-swallow.txt)"
    else
        fail "workflow-pipefail-swallow census (the expected unsafe block moved or changed)"
        tail -8 "$OUT" | sed 's/^/        /'
    fi
fi

# 15. §AN: a step that cannot fail because its command always fails.
#     `scripts/download-fonts.js` prints a retirement notice and exits 2 for
#     every invocation. Two workflows run it as
#         node scripts/download-fonts.js || echo "Fonts download skipped"
#     so the step is green on every run and reports «skipped» over a command
#     that was removed. The notice it suppresses names the script CI must run
#     (`verify-font-assets.mjs`), and neither of these two workflows runs it.
#     Needs Product; about five seconds (it runs the real step in a temp tree).
if need_product "workflow-dead-command-swallow.py"; then
    if (cd "$PROD" && python3 "$HERE/workflow-dead-command-swallow.py") >"$OUT" 2>&1; then
        nsteps=$(grep -c "^      node scripts/" "$OUT" | head -1)
        pass "workflow-dead-command-swallow ($nsteps steps green over a command that always exits 2; replacement verified absent)"
    else
        fail "workflow-dead-command-swallow (the dead step changed, or a workflow now runs the replacement)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 16. §AO: a content gate that says «passed» after checking zero things.
#     mdx:structure:audit is in ci:check. With the article corpus empty it
#     prints «MDX structure audit passed — 0 errors, 0 warnings», «Checked 0
#     MDX files» and exits 0. Its self-check validates the REGEX against a
#     synthetic string, so it certifies the rule while the rule's subject is
#     gone. The same arm finds a SECOND defect in the same file: /\\bмін\\b/ uses
#     \b on a Cyrillic word, and \b is ASCII-only in JavaScript, so one of its
#     two ERROR rules cannot ever fire.
if need_product "mdx-audit-empty-corpus.py"; then
    if (cd "$PROD" && python3 "$HERE/mdx-audit-empty-corpus.py") >"$OUT" 2>&1; then
        pass "mdx-audit-empty-corpus (0 files -> «passed»/exit 0; /\\bмін\\b/ rule dead, literal rule alive and exit 1)"
    else
        fail "mdx-audit-empty-corpus (empty corpus no longer passes, or a dead rule woke up)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 17. §AP: of nine rules, how many can fail the build?
#     mdx-structure-audit routes only two kinds to `errors`; the chain invokes it
#     WITHOUT --strict, so the other seven can only write a line into a log. One
#     of the two that can fail is the /\bмін\b/ rule §AO proved cannot match.
#     Also checks each rule against the example printed in its own description:
#     mixed-word-glue does not match «труженикаnister», the example its own desc
#     gives, because the rule demands an UPPERCASE Latin letter after Cyrillic.
if need_product "mdx-audit-strict-gap.py"; then
    if (cd "$PROD" && python3 "$HERE/mdx-audit-strict-gap.py") >"$OUT" 2>&1; then
        pass "mdx-audit-strict-gap (7 of 9 rules warning-only without --strict; 2 error rules, 1 dead; 1 rule misses its own example)"
    else
        fail "mdx-audit-strict-gap (routing or example mismatch changed)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 18. §AQ: a strict flag that would catch a real defect, implemented and never
#     passed. compare-url-contract.js routes a changed <title> to warnings unless
#     --strict-title is given, and that flag appears in ZERO invocations across
#     package.json and all 86 workflows. Two article titles have already changed;
#     without the flag they are ℹ️ warnings under a ✅ line and the chain exits 0.
if need_product "unrequested-strict-flags.py"; then
    if (cd "$PROD" && python3 "$HERE/unrequested-strict-flags.py") >"$OUT" 2>&1; then
        pass "unrequested-strict-flags (--strict-title: 0 invocations; 2 titles changed; plain exit 0, strict exit 1)"
    else
        fail "unrequested-strict-flags (a flag was passed, or the titles changed again)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 19. §AR: the asset-revision step inspects four files and skips every page the
#     publication baseline promises to guard. cache-bust.js's own protected set
#     covers 43 of 43 baselined pages; a stale ?v= on one of them exits 0 while
#     the same breakage in 404.html exits 1. 51 of 52 reference-only copies
#     disagree with src/lib/asset-version.js by 95% while the step prints
#     "Asset revisions are synchronized".
if need_product "cache-bust-protected-set.py"; then
    if (cd "$PROD" && python3 "$HERE/cache-bust-protected-set.py") >"$OUT" 2>&1; then
        pass "cache-bust-protected-set (inspected: 4 of 57; baselined pages protected: 43/43)"
    else
        fail "cache-bust-protected-set (inspection surface changed)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
    if (cd "$PROD" && python3 "$HERE/cache-bust-blind-page.py") >"$OUT" 2>&1; then
        pass "cache-bust-blind-page (stale ?v= in 404.html -> exit 1; on baselined pages -> exit 0)"
    else
        fail "cache-bust-blind-page (control broke: harness invalid)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
    if (cd "$PROD" && python3 "$HERE/legacy-shadow-divergence.py") >"$OUT" 2>&1; then
        pass "legacy-shadow-divergence (684/720 refs disagree with canonical; 51/52 pages; control agrees)"
    else
        fail "legacy-shadow-divergence (control file now disagrees — comparison invalid)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 22. §AR-E: `ci:check` is named after CI and no automatic trigger reaches it.
#     The chain does run (deploy.yml, deploy-candidate-contract.yml). The third
#     segment does not: two of the four workflows:check scripts are reachable
#     only through dist-dry-run.yml, whose sole trigger is workflow_dispatch.
#     Both are real contracts — the arm proves each fails on a real violation.
if need_product "ci-check-not-in-ci.py"; then
    if (cd "$PROD" && python3 "$HERE/ci-check-not-in-ci.py") >"$OUT" 2>&1; then
        pass "ci-check-not-in-ci (2 of 4 workflows:check scripts never run automatically; both proven able to fail)"
    else
        fail "ci-check-not-in-ci (control broke: scan cannot see the automatic executors)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 23. §AS: two of the chain's 48 scripts assert on source TEXT, and text is not
#     behaviour. ci-browser-print-stability-contract-test.mjs reads its subject
#     with readFileSync and matches regular expressions against it: removing the
#     reload anchor from the code and leaving it in a // comment keeps it green,
#     as does removing the .mso-backdrop selector, as does expressing a forbidden
#     `force: true` through a variable. Removal of the text entirely does fail it
#     — so it detects deletion, not substitution.
if need_product "source-text-contract-census.py"; then
    if (cd "$PROD" && python3 "$HERE/source-text-contract-census.py") >"$OUT" 2>&1; then
        pass "source-text-contract-census (2 of 48 chain scripts assert on source text; both controls hold)"
    else
        fail "source-text-contract-census (classifier disagrees with its own controls)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
    if (cd "$PROD" && python3 "$HERE/source-text-contract-blindspots.py") >"$OUT" 2>&1; then
        pass "source-text-contract-blindspots (3 bypasses pass; outright deletion exits 1)"
    else
        fail "source-text-contract-blindspots (a bypass stopped working, or the control broke)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 25. §AT: the publication baseline can only see pages that have a file on disk.
#     check-public-content-baseline.js walks the tree for *.html; an Astro page has
#     no file, so 60 of the 104 URLs in sitemap.xml (58% of the site) are outside
#     the guard's reach entirely. Two of the three files added since the baseline
#     was written are build templates, not pages.
if need_product "baseline-corpus-blindspot.py"; then
    if (cd "$PROD" && python3 "$HERE/baseline-corpus-blindspot.py") >"$OUT" 2>&1; then
        pass "baseline-corpus-blindspot (gate corpus 46; 60/104 sitemap URLs Astro-only and unreachable)"
    else
        fail "baseline-corpus-blindspot (the walk no longer covers the baseline)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 26. §AT: two Gill parts carry a URL number that contradicts the heading number,
#     and scripts/gill-series-data-consistency-audit.js encodes the contradiction
#     as canonical reading order — it PASSES. check-public-content-baseline.js also
#     passes, because H1 changes are «ℹ️ Non-blocking».
if need_product "gill-slug-numeral-divergence.py"; then
    if (cd "$PROD" && python3 "$HERE/gill-slug-numeral-divergence.py") >"$OUT" 2>&1; then
        pass "gill-slug-numeral-divergence (chast-4 = «Часть III», chast-3 = «Часть IV»; gate encodes and passes)"
    else
        fail "gill-slug-numeral-divergence (slug/heading agreement changed — re-read before publishing)"
        tail -10 "$OUT" | sed 's/^/        /'
    fi
fi

# 27. §AU: the Gill reading-time audit checks propagation, never truth. Part III
#     declares 71 minutes for 4 186 words (~23 at 180 wpm) while the other five
#     parts sit within 0.94–1.39x. The gate passes: frontmatter, series.json,
#     links-graph, search-manifest and all six pages agree with each other.
#     The correct fix already exists — 20f1d8b73 (2026-11-13, 71 -> 23) — on
#     remotes/origin/arena/4786e4e2-gb-is-my-strength, not an ancestor of main.
if need_product "abandoned-reading-time-fix.py"; then
    if (cd "$PROD" && python3 "$HERE/abandoned-reading-time-fix.py") >"$OUT" 2>&1; then
        pass "abandoned-reading-time-fix (part III 71 min vs 4186 words; gate exit 0; fix 20f1d8b73 unmerged)"
    else
        fail "abandoned-reading-time-fix (the numbers or the git history moved — re-read before publishing)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 28. §AV: 69 of 72 remote branches are not merged into main, 48 of them touch
#     product code. One — arena/4786e4e2 — carries a documented owner policy
#     (180 wpm, round up, reader-visible text only) in five scripts that exist
#     nowhere in main. Applying that policy's own functions to the pages main
#     serves finds five series parts off by more than 20%, one by 173%.
if need_product "unmerged-reading-time-policy.py"; then
    if (cd "$PROD" && python3 "$HERE/unmerged-reading-time-policy.py") >"$OUT" 2>&1; then
        pass "unmerged-reading-time-policy (5 of 9 parts off >20%; policy scripts absent from main)"
    else
        fail "unmerged-reading-time-policy (branch refs changed or policy unreadable — re-read)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 29. §AW: §AU and §AV measured `articles/<slug>/index.html`, which is tracked but
#     not delivered — 52 of 85 tracked HTML files are `owner: astro` and are
#     skipped by copy-legacy-to-dist.js. The delivered page declares readingTime
#     AND wordCount in one SITE_CONFIG object; 9 page heads declare both, 8 agree
#     and 1 contradicts itself by 3.09x. The finding survives the switch to the
#     delivered page, and the §AV table was measuring a non-delivered artefact.
if need_product "delivered-page-truth.py"; then
    if (cd "$PROD" && python3 "$HERE/delivered-page-truth.py") >"$OUT" 2>&1; then
        pass "delivered-page-truth (§AU survives on delivered page: 3.09x; §AV measured non-delivered files)"
    else
        fail "delivered-page-truth (ownership map or page heads changed — re-read)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 30. §AX: five Nagornaya page heads publish "wordCount" inside their JSON-LD —
#     the one place a wrong number is machine-read rather than skimmed. Four
#     match their own prose (0.97–1.01); chast-4 claims 8094 against 5223 words
#     actually delivered (1.55x), and the number is not reachable from any part
#     of the page. Carried verbatim out of the legacy document in 975e6be43.
if need_product "published-wordcount-truth.py"; then
    if (cd "$PROD" && python3 "$HERE/published-wordcount-truth.py") >"$OUT" 2>&1; then
        pass "published-wordcount-truth (4 of 5 JSON-LD word counts honest; chast-4 1.55x; 35 orphan sections)"
    else
        fail "published-wordcount-truth (page heads or ownership changed — re-read)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 31. §AY: 48 owner-approved editorial date decisions in 9 ledgers, and the
#     registry holds the state BEFORE them (1 approved, 42 inconsistent). The
#     decisions can no longer be applied at all: 6 name routes the registry does
#     not contain, and applyReviewDecisions() throws on the first of them, so the
#     42 perfectly applicable ones never run. The check that would report the
#     split needs a dist/ build; the one that runs without one prints ✅.
if need_product "editorial-decisions-unapplied.py"; then
    if (cd "$PROD" && python3 "$HERE/editorial-decisions-unapplied.py") >"$OUT" 2>&1; then
        pass "editorial-decisions-unapplied (48 approved decisions; 6 orphan the apply step; registry 1 approved / 42 inconsistent)"
    else
        fail "editorial-decisions-unapplied (ledgers or registry changed — re-read)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 32. §AZ: the registry's own policy says editorial-time-is-not-build-time, and
#     14 of 48 pages publish a dateModified that is, to the second, the committer
#     timestamp of a service commit — 9 of them a github-actions bot run whose
#     own clock it wrote back into the article. 34 pages carry human dates, so
#     the criterion measures provenance rather than asserting it.
if need_product "editorial-dates-are-build-times.py"; then
    if (cd "$PROD" && python3 "$HERE/editorial-dates-are-build-times.py") >"$OUT" 2>&1; then
        pass "editorial-dates-are-build-times (14 of 48 pages dated by a machine instant; 34 human)"
    else
        fail "editorial-dates-are-build-times (page heads or history changed — re-read)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 33. §BA: §AU..§AZ are one causal chain, not six findings. This asserts the
#     chain — every arrow is a check. If a link stops being true the arm names
#     it and fails, because a narrative whose links are not executable is the
#     exact defect this series has been documenting for six waves.
if need_product "reading-time-chain.py"; then
    if (cd "$PROD" && python3 "$HERE/reading-time-chain.py") >"$OUT" 2>&1; then
        pass "reading-time-chain (9 links AU->AZ all hold; every wave represented)"
    else
        fail "reading-time-chain (a link in the AU..AZ chain no longer holds — see which)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 34. §BB: 22 of 34 asset references in tracked pages name a revision the file no
#     longer has — and cache-bust, whose job is to fix that, is forbidden to
#     touch them because they are `reference-only` protected. It prints 「↪
#     preserved protected HTML artifacts: 53」 and then ✅ synchronized. The one
#     unprotected file (404.html) is fully current, which proves the rewrite
#     works and the protection is what freezes the stale set.
if need_product "stale-asset-revisions.py"; then
    if (cd "$PROD" && python3 "$HERE/stale-asset-revisions.py") >"$OUT" 2>&1; then
        pass "stale-asset-revisions (22 of 34 references stale; protected files frozen; 404.html current)"
    else
        fail "stale-asset-revisions (guard behaviour or asset set changed — re-read)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 35. §BC: the reading time of one article is declared in five carriers. Four of
#     them say 15; the page the reader opens says 8, and the page's own wordCount
#     (1597 -> 9 min) backs the page. The search UI shows the wrong one. The page
#     head has said 8 since the native port (6a2430d54, 2026-06-23) — one carrier
#     was corrected and four were left behind.
if need_product "five-carriers-one-number.py"; then
    if (cd "$PROD" && python3 "$HERE/five-carriers-one-number.py") >"$OUT" 2>&1; then
        pass "five-carriers-one-number (4 carriers say 15, page says 8, page arithmetic agrees)"
    else
        fail "five-carriers-one-number (carriers changed — re-read; do not trust the count)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 36. §BD: llms.txt is the file published FOR machines. It lists 56 URLs; the
#     site advertises 104. 49 sitemap pages are not in it, and 18 of those belong
#     to whole series the file never names. The guard that exists (G88) checks
#     only what IS listed. This checks what is missing.
if need_product "llms-txt-completeness.py"; then
    if (cd "$PROD" && python3 "$HERE/llms-txt-completeness.py") >"$OUT" 2>&1; then
        pass "llms-txt-completeness (49 of 104 pages absent; 18 belong to 3 unlisted series)"
    else
        fail "llms-txt-completeness (the omission set changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 37. §BE: feed.xml takes each <pubDate> from search-manifest.publishedTime, and
#     the manifest says something different from the page's own JSON-LD on 16 of
#     26 measurable items. `rss-feed-normalizer.js --check` is green because it
#     compares the feed to its own two inputs, never to the pages it describes.
if need_product "rss-dates-two-sources.py"; then
    if (cd "$PROD" && python3 "$HERE/rss-dates-two-sources.py") >"$OUT" 2>&1; then
        pass "rss-dates-two-sources (feed==manifest, 16 of 26 pages disagree with both)"
    else
        fail "rss-dates-two-sources (the divergence moved — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 38. §BF: 19 pages publish a BreadcrumbList to search engines and show the
#     reader no breadcrumb at all. Google's breadcrumb feature requires the trail
#     to be on the page. G78 (audit-pro.js:3388) tests for the string
#     "BreadcrumbList" inside two path regexes, so it passes what it can see and
#     never looks at the other 27 routes carrying breadcrumbs.
if need_product "breadcrumbs-markup-not-path.py"; then
    if (cd "$PROD" && python3 "$HERE/breadcrumbs-markup-not-path.py") >"$OUT" 2>&1; then
        pass "breadcrumbs-markup-not-path (42 markup trails, 19 with no visible path)"
    else
        fail "breadcrumbs-markup-not-path (the split changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 39. §BG: offline, an unvisited chapter falls back to 404.html — which tells the
#     reader the page does not exist, the link is stale and the address may be
#     wrong. The page exists; the reader is offline. The offline browser test
#     asserts the fixture's own h1 and never reads the real page's wording.
if need_product "offline-says-not-found.py"; then
    if (cd "$PROD" && python3 "$HERE/offline-says-not-found.py") >"$OUT" 2>&1; then
        pass "offline-says-not-found (fallback works, says «не найдена» x2, «offline» x0)"
    else
        fail "offline-says-not-found (the fallback changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 40. §BH: every map route ships a route.json declaring its own publication
#     policy; nothing executes it. /karty/ishod/route.json says hub=withheld AND
#     indexable:true, sitemap:true — and the site is wholly public. Two routes
#     declare llms:false while llms.txt lists them.
if need_product "route-json-self-contradiction.py"; then
    if (cd "$PROD" && python3 "$HERE/route-json-self-contradiction.py") >"$OUT" 2>&1; then
        pass "route-json-self-contradiction (2 contradicted; ishod is withheld and public)"
    else
        fail "route-json-self-contradiction (the flags moved — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 41. §BI: check-data-consistency.js holds a rule comparing the search manifest's
#     title with the page's h1, and its readTime with the page's printed times.
#     Both are guarded by legacyIsAuthoritative(profile) — and 0 of 104 routes
#     qualify, so the rule runs for nobody while the file exits 0.
if need_product "gate-reaches-zero-pages.py"; then
    if (cd "$PROD" && python3 "$HERE/gate-reaches-zero-pages.py") >"$OUT" 2>&1; then
        pass "gate-reaches-zero-pages (guard satisfied by 0 of 104; 5 genuine drifts behind it)"
    else
        fail "gate-reaches-zero-pages (the population changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 42. §BJ: G74 is the only alt-text rule, and it does `if (!alt) continue; // empty
#     alt = decorative, that's OK`. That is true only when the image IS decorative;
#     WCAG requires the author to say so with aria-hidden/role. 20 content images
#     carry an empty alt with no such marker, 10 of them on delivered pages, and
#     the neighbouring caption already holds the text the alt should contain.
if need_product "alt-empty-is-not-decorative.py"; then
    if (cd "$PROD" && python3 "$HERE/alt-empty-is-not-decorative.py") >"$OUT" 2>&1; then
        pass "alt-empty-is-not-decorative (0 missing alt; 20 content images empty, 0 marked decorative)"
    else
        fail "alt-empty-is-not-decorative (the alt population changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 43. §BK: the skip link lives in BaseLayout.astro:188 and 38 pages use it, all
#     resolving to a real id. The routes that hand-write their own <html> —
#     /map/, /karty/*, /konfessii/* — never render it: 14 delivered pages have no
#     skip link, 5 of them no <main> to skip to. The one contract that asserts it
#     computes over /articles/ alone; audit-pro.js never mentions skip-link.
if need_product "skip-link-one-layout-only.py"; then
    if (cd "$PROD" && python3 "$HERE/skip-link-one-layout-only.py") >"$OUT" 2>&1; then
        pass "skip-link-one-layout-only (38 work, 14 delivered pages omit it, 5 have no <main>)"
    else
        fail "skip-link-one-layout-only (the population changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 44. §BL: 113 of 114 routes are `owner: astro`; copy-legacy-to-dist.js skips
#     every one of them and deploy.yml ships `dist`. So the 52 root index.html
#     files are shadows — and audit-pro.js, the tree-wide HTML checker, walks the
#     root with `dist` in skipDirs and calls its own subject "source-shadow
#     contracts". The repo says the same thing in check-mdx-html-parity.js:
#     "root legacy HTML are reference representations". Measured on the layer that
#     ships instead: §BJ's 20 empty-alt images are 0 (10 of them were never
#     delivered), and §BK's "5 pages with no <main>" is 0 (all 14 have <main>).
if need_product "delivered-layer-is-not-the-file.py"; then
    if (cd "$PROD" && python3 "$HERE/delivered-layer-is-not-the-file.py") >"$OUT" 2>&1; then
        pass "delivered-layer-is-not-the-file (113 astro routes; 52 shadows ship none; §BJ 20->0, §BK 5->0)"
    else
        fail "delivered-layer-is-not-the-file (the shadow/delivered split changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 45. §BM: the follow-up to §BL. scripts/lib/audit-pro-source-corpus.js:91 pushes a
#     registered route without a root shadow into `distOnly` and `continue`s, so it
#     never enters sourcePages — and all 140 per-page guards in audit-pro.js iterate
#     sourcePages. 52 of 113 astro routes still have a shadow; 61 have none. The
#     "mandatory production contracts" that receive them is dist-publication-audit.js,
#     which names 17 files explicitly and whose ONE rule over every dist HTML checks
#     the CSP meta tag. alt is checked nowhere on the dist side.
if need_product "rules-run-on-half-the-routes.py"; then
    if (cd "$PROD" && python3 "$HERE/rules-run-on-half-the-routes.py") >"$OUT" 2>&1; then
        pass "rules-run-on-half-the-routes (52 of 113 shadowed; 61 skipped by 140 guards; dist gate names 17)"
    else
        fail "rules-run-on-half-the-routes (the corpus split changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 46. §BN: three series keep image alt in a data module — apostasySeriesMedia (6),
#     teenSeriesMedia (8), genesis6SeriesData (6) — and their <img> tags carry
#     `alt={media.alt}` / `alt={item.coverAlt}` / `alt={cover.alt}`. Two of the three
#     have a contract that reads that alt and asserts on it (teen-series-release,
#     genesis6-research-provenance), both wired to workflows. apostasy-series has
#     none: no script and no workflow outside src/ names its media module. G74 in
#     audit-pro.js matches alt only when quoted, so `alt={…}` never matches it —
#     a source-side rule could not see these values even if it reached the file.
if need_product "alt-in-data-checked-for-two-series.py"; then
    if (cd "$PROD" && python3 "$HERE/alt-in-data-checked-for-two-series.py") >"$OUT" 2>&1; then
        pass "alt-in-data-checked-for-two-series (genesis-6 + teen checked; apostasy has no contract; G74 blind to alt={})"
    else
        fail "alt-in-data-checked-for-two-series (the data-alt coverage changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 47. §BO: audit-pro's G57 (imageDimensionsCLSGuard) tests only whether width and
#     height are PRESENT — `if (hasW && hasH) continue` — and never opens the file
#     the img points at. On the 52 delivered astro pages 128 <img> carry both
#     attributes and resolve to a local file: 51 state the real pixel size, 77 do
#     not, across 16 routes, and G57 reports zero offenders either way. All 77 sit
#     in a box whose CSS owns the geometry, so no visible shift follows today —
#     the arm counts that state separately instead of inflating it.
if need_product "declared-size-never-compared-to-file.py"; then
    if (cd "$PROD" && python3 "$HERE/declared-size-never-compared-to-file.py") >"$OUT" 2>&1; then
        pass "declared-size-never-compared-to-file (51 truthful / 77 unrenderable / 0 naked; G57 sees neither)"
    else
        fail "declared-size-never-compared-to-file (the presence-vs-truth split changed — re-read before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 48. §BP — A FINDING I WITHDREW, held so it cannot be re-derived. On the committed
#     shadows 15 routes declared pagefindPolicy=include lack data-pagefind-body, which
#     is exactly what scripts/lib/search-index-policy-contract.js:80-82 forbids. Read
#     that way it is a defect. It is not one: all 15 are astro-owned, all 15 sources
#     carry the attribute, and the contract does run (search-manifest-policy.yml,
#     --strict, on src/pages/**). The shadows are older than their sources — the same
#     class as §BM's «shadow newer than source != drift», in the other direction.
#     This arm asserts the finding AND the refutation, so the false version cannot
#     come back and the true one cannot be overstated either.
if need_product "apparent-search-violations-are-stale-shadows.py"; then
    if (cd "$PROD" && python3 "$HERE/apparent-search-violations-are-stale-shadows.py") >"$OUT" 2>&1; then
        pass "apparent-search-violations-are-stale-shadows (15 on shadows, 15/15 fixed in source, contract runs)"
    else
        fail "apparent-search-violations-are-stale-shadows (either the shadows changed or a real violation appeared — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 49. §BQ: each article states its publication date twice, from two components that
#     do not know about each other — the head writes it into JSON-LD datePublished,
#     the body writes it into the visible byline as
#     <time datetime=… data-editorial-slot="published">. Nothing compares them: the
#     editorial-metadata assertions check a synthetic fixture's projection, never a
#     real page's JSON-LD against its real byline. On the delivered astro sources 16
#     routes carry both markers, 10 agree and 6 disagree — one by ten years (JSON-LD
#     2016-09-01, byline 2026-04-13), five by 1-4 days.
if need_product "publication-date-stated-twice-and-disagrees.py"; then
    if (cd "$PROD" && python3 "$HERE/publication-date-stated-twice-and-disagrees.py") >"$OUT" 2>&1; then
        pass "publication-date-stated-twice-and-disagrees (16 carry both; 10 agree; 6 disagree, one by 10 years)"
    else
        fail "publication-date-stated-twice-and-disagrees (the split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 50. §BR: every page carries the headline four times — <title>, <h1>, og:title,
#     twitter:title. The og/twitter pair are two literal strings in one head
#     component, read by link previews and by X cards respectively. The contract that
#     compares them (scripts/article-headline-contract.js) is correct and runs on
#     everything (indexnow.yml, paths '**') but its ARTICLES list holds ONE entry.
#     Measured: of 64 pages with both literals, 47 agree and 17 disagree (7 by brand
#     suffix only, 10 in the text itself); of 63 pages with both descriptions, 22
#     disagree. Same §BN form as gate 46 — a real mechanism applied selectively.
if need_product "headline-copied-for-preview-and-card-untested.py"; then
    if (cd "$PROD" && python3 "$HERE/headline-copied-for-preview-and-card-untested.py") >"$OUT" 2>&1; then
        pass "headline-copied-for-preview-and-card-untested (64 titles: 47 agree / 17 differ; contract covers 1 page)"
    else
        fail "headline-copied-for-preview-and-card-untested (the split or the contract scope changed — re-measure)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 51. §BS: the byline renders two editorial slots so dates can be projected. The slot
#     named `modified` must carry dateModified. On 13 routes that render it, 5 carry
#     dateModified (labelled «Обновлено»), 5 carry datePublished (labelled
#     «Опубликовано») — the whole /nagornaya/ series — and 3 do not resolve here.
#     So a reader is shown the publication date under the word "Published" inside a
#     slot the machine files as "modified", and the page's real dateModified
#     (2026-06-22) appears nowhere. The correct shape already exists in the product;
#     nothing compares a slot's name to the date it carries.
if need_product "updated-slot-carries-publication-date.py"; then
    if (cd "$PROD" && python3 "$HERE/updated-slot-carries-publication-date.py") >"$OUT" 2>&1; then
        pass "updated-slot-carries-publication-date (13 slots: 5 modified, 5 published mislabelled, 3 unresolved)"
    else
        fail "updated-slot-carries-publication-date (the slot split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 52. §BT: a breadcrumb is a claim about hierarchy made twice — once machine-readable
#     (BreadcrumbList) and once to the reader (a visible trail). Both are hand-written
#     per page and nothing compares them. 97 routes declare, 82 show, 80 do both,
#     **17 declare a trail they never show** (the whole /nagornaya/ series, /karty/,
#     /journal/, /konfessii/, /articles/, /map/) and 2 show one they never declare.
#     Where both are static (11 routes) they disagree on 9. And the crumb standing
#     for /articles/ is «Публикации» in 23 files and «Статьи» in 3 — one URL, two names.
#     Also: the visible trail has no single identifying mark (81 use aria-label,
#     1 uses a bare class), so any detector that knows one form misses the other.
if need_product "breadcrumb-one-url-two-names.py"; then
    if (cd "$PROD" && python3 "$HERE/breadcrumb-one-url-two-names.py") >"$OUT" 2>&1; then
        pass "breadcrumb-one-url-two-names (1 URL 2 names; 97 declared / 82 shown / 17 machine-only; 11 pairs, 9 disagree)"
    else
        fail "breadcrumb-one-url-two-names (the declared-vs-shown split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 53. §BU: four places state «when this page was updated» — JSON-LD dateModified,
#     article:modified_time, the visible slot=modified (§BS) and
#     data/search-manifest.json modifiedTime, which the sitemap normalizer turns
#     into <lastmod>. Measured seam by seam: the two copies in the SAME <head>
#     agree 38/38, and the moment the fact leaves the page it stops agreeing —
#     page vs manifest 24 of 48, visible vs manifest 0 of 10. 15 of the 24 have
#     the manifest older (worst 63 days) with generatedAt 2026-11-23, so it did not
#     pick the dates up. `node scripts/sitemap-policy-normalizer.js --check` exits
#     0: the sitemap is provably in step with the manifest, and the manifest is not
#     in step with the page. A clean seam beside a broken one hides it.
if need_product "manifest-modified-time-disagrees-with-page.py"; then
    if (cd "$PROD" && python3 "$HERE/manifest-modified-time-disagrees-with-page.py") >"$OUT" 2>&1; then
        pass "manifest-modified-time-disagrees-with-page (head 38/38 clean; page vs manifest 24/48; visible vs manifest 0/10)"
    else
        fail "manifest-modified-time-disagrees-with-page (the seam split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 54. §BV: the Gill series has two parts whose URL slug and stated number are
#     transposed — /dzhon-gill-chast-4-ekzeget/ carries «Часть III» and
#     /dzhon-gill-chast-3-nasledie/ carries «Часть IV». A historical URL alone is
#     not a defect; the defect is that the product disagrees with itself: of 22
#     anchors that print «Часть N» beside a slug link, 11 name the other number,
#     and every one is that same swap. series.json n, the title, the h1 and the
#     visible label all say III for ekzeget — only the slug says 4. The reading
#     order also differs between product files (series.json/gillSeriesData/
#     BiografiiRecent/src-data-site vs mobileChromeRegistry/search-manifest).
#     No rule compares an href to the number printed inside it.
if need_product "gill-part-number-contradicts-its-url.py"; then
    if (cd "$PROD" && python3 "$HERE/gill-part-number-contradicts-its-url.py") >"$OUT" 2>&1; then
        pass "gill-part-number-contradicts-its-url (11 of 22 labels name the other part; both reading orders live in the product)"
    else
        fail "gill-part-number-contradicts-its-url (the numbering split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 55. §BW: every one of the seven teen pages prints two positions on one line —
#     «Подросток за кадром · <mark> · Шаг N из 7». The step count is right (7),
#     but the mark splits: pages 1–3 say «Часть I/II/III» (reads as a series of
#     three, with no IV–VII to look for) and pages 4–7 say «Раздел A/B/C/D» (reads
#     as a different document, not step 4 of the same series). The split is LOCKED:
#     scripts/teen-series-release-contract.mjs fails if A–D stop being 'label', so
#     making them IV–VII breaks the build. That same contract asserts «Шаг N из 7»
#     everywhere and forbids the legacy «Часть N из 3» — it guards the count and
#     forbids one stale wording while holding the label that contradicts the count.
if need_product "teen-series-two-numbering-systems.py"; then
    if (cd "$PROD" && python3 "$HERE/teen-series-two-numbering-systems.py") >"$OUT" 2>&1; then
        pass "teen-series-two-numbering-systems (7 pages: 3 roman «Часть», 4 label «Раздел», both beside «Шаг N из 7»)"
    else
        fail "teen-series-two-numbering-systems (the mark split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 56. §BX: the Genesis 6 hub states its own size twice on one screen and the two
#     disagree. Kicker (hand-typed literal): «девять частей и два экскурса».
#     Counters (computed from the array): «{GENESIS6_SERIES_ITEMS.length}
#     опубликованных разборов» -> 6. Measured from the item data: 4 items are
#     tier 'part' («Часть VI/VII/VIII/IX») and 2 are tier 'satellite'
#     («Экскурс VI-A/VI-B») — so not nine parts. A fourth copy of the same fact
#     sits in data/series.json as n = 6, "6A", "6B", 7, 8, 9 (mixed int/str in one
#     field). No contract reads the kicker string, and the computed counters are
#     always self-consistent, which makes them look like the authority beside a
#     literal that contradicts them.
if need_product "genesis6-hub-count-contradicts-its-counter.py"; then
    if (cd "$PROD" && python3 "$HERE/genesis6-hub-count-contradicts-its-counter.py") >"$OUT" 2>&1; then
        pass "genesis6-hub-count-contradicts-its-counter (kicker 9 parts vs computed 6; 4 parts + 2 excursions)"
    else
        fail "genesis6-hub-count-contradicts-its-counter (the kicker/counter split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 57. §BY: the Nagornaya series tells the reader «120+ источников» on 20 surfaces
#     (hub, all five parts, the sources page, the findings page, the hub head). The
#     page whose job is to list them, /nagornaya/istochniki/ («Источники серии»),
#     enumerates 9 distinct external works; data/nagornaya/source-registry.json —
#     scope «nagornaya», lastReviewed 2026-07-22 — holds 3 sources and 6 claims.
#     So one fact carries three numbers and the reader sees the largest. Nothing
#     reads the string: no contract greps for «источников», and the page and the
#     registry are never compared.
if need_product "nagornaya-120-sources-claim-vs-listed.py"; then
    if (cd "$PROD" && python3 "$HERE/nagornaya-120-sources-claim-vs-listed.py") >"$OUT" 2>&1; then
        pass "nagornaya-120-sources-claim-vs-listed (prose 120+, page lists 9, registry holds 3)"
    else
        fail "nagornaya-120-sources-claim-vs-listed (the claim/list split changed — re-measure before quoting)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 58. §BZ: floating-cluster-controller.js turns three <body> attributes into the
#     series percentage the reader sees. In the russian-baptism series those 30
#     values live in TWO places — baptistFlatSeriesConfig.ts (arithmetic perfect,
#     10/10, sum 229 = TotalMin) and, hand-typed, in each of the ten part pages.
#     The guard, baptisty-rossii-visual-parity-audit.js, pins exactly one of the
#     thirty: mustContain('route explicit total minutes', page,
#     'data-gbs2-total-min="229"') — on the LANDING, which is not one of the parts.
#     It never reads done-min or part-min and never asserts a progress attribute on
#     any part route. The two sources agree today, so this is a LATENT split, not a
#     live error: the point is that nothing keeps them agreeing.
if need_product "progress-attrs-hand-typed-and-one-of-thirty-guarded.py"; then
    if (cd "$PROD" && python3 "$HERE/progress-attrs-hand-typed-and-one-of-thirty-guarded.py") >"$OUT" 2>&1; then
        pass "progress-attrs-hand-typed-and-one-of-thirty-guarded (30 values, 2 sources, guard pins 1; sources agree today)"
    else
        fail "progress-attrs-hand-typed-and-one-of-thirty-guarded (the split or the guard scope changed — re-measure)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 59. §CA: /baptisty-rossii/ renders <b id="gbs2Pct">0%</b> and <div id="gbs2Ring">
#     while its <body> says part-min="0". The controller computes
#     seriesPc = round(((done + pct*part/100) / total) * 100), so a zero part makes
#     the whole expression 0 at every scroll position: the ring is present, looks
#     live and cannot move, on a route that carries data-pagefind-body and an
#     <article>. Every part page beside it carries part-min 17..28 and moves — which
#     is what teaches the reader the widget tracks them. G57 in audit-pro.js only
#     asserts the attributes are PRESENT and "0" matches \d+, so the only check that
#     touches these values passes.
if need_product "landing-progress-pinned-to-zero.py"; then
    if (cd "$PROD" && python3 "$HERE/landing-progress-pinned-to-zero.py") >"$OUT" 2>&1; then
        pass "landing-progress-pinned-to-zero (part-min=0 on a reading route: seriesPc=0 for pct 0..100)"
    else
        fail "landing-progress-pinned-to-zero (the landing's progress wiring changed — re-measure)"
        tail -12 "$OUT" | sed 's/^/        /'
    fi
fi

# 60. §CB: reader-controls-a11y.js is the SINGLE WRITER of aria-controls /
#     aria-expanded / aria-haspopup for overlay triggers — that is the table a screen
#     reader reports from. reader-controls-a11y-browser-contract.mjs re-declares the
#     same relations by hand and never reads the registry, so it can only confirm its
#     own copy. Measured drift: runtime 6 pairs, contract 7, and FOUR of the nine exist
#     on one side only — including a DEAD runtime row (#mobTocBtn renders nowhere in
#     src/) that the contract cannot see because it does not read that table.
#     No live user-visible error is claimed: #mobSettingsBtn carries the right
#     aria-controls in its own markup today, and the registry's other five rows resolve.
if need_product "a11y-report-from-hand-copied-table.py"; then
    if (cd "$PROD" && python3 "$HERE/a11y-report-from-hand-copied-table.py") >"$OUT" 2>&1; then
        pass "a11y-report-from-hand-copied-table (6 runtime vs 7 hand-typed relations, 4 one-sided, 1 dead row)"
    else
        fail "a11y-report-from-hand-copied-table (the two tables changed — re-measure)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 61. §CC: the book landing says the corpus is FOUR chapters — three times — and on
#     :91 the literal 4 sits beside a COMPUTED {totalMinutes}, so the minutes are
#     derived and the chapter count is typed. Under «Какие узлы уже обеспечены
#     материалом» the list runs II, III, IV: 'Глава I.' occurs 0 times in the file.
#     The guard pins the COUNT (mustContain publishedLabel '4 главы · 9 статей +
#     справочник') but names no chapter heading, so the number is watched and the
#     list that should carry four heads is not.
if need_product "four-chapter-claim-lists-three.py"; then
    if (cd "$PROD" && python3 "$HERE/four-chapter-claim-lists-three.py") >"$OUT" 2>&1; then
        pass "four-chapter-claim-lists-three (4 главы stated 3x; list runs II/III/IV; count guarded, list not)"
    else
        fail "four-chapter-claim-lists-three (the chapter enumeration changed — re-measure)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 62. §CD: 51 components emit og:image, 38 also emit og:image:alt, 13 do not — and 11
#     of those 13 are the whole baptisty-rossii family (landing + ten parts). The og
#     property sets differ by EXACTLY one property: og:image:alt. The product HAS a rule
#     requiring it, and applies it to one page: audit-pro.js:4369, inside the 404.html
#     guard. The other mention of the property (:486, singletonMetaProps) only flags
#     DUPLICATES. seo-audit.js checks width/height/type and never any image alt.
if need_product "og-image-alt-required-on-404-only.py"; then
    if (cd "$PROD" && python3 "$HERE/og-image-alt-required-on-404-only.py") >"$OUT" 2>&1; then
        pass "og-image-alt-required-on-404-only (11 baptisty heads omit the only differing property; rule applies to 404.html)"
    else
        fail "og-image-alt-required-on-404-only (the og property sets changed — re-measure)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 63. §CE: of 113 routes, 19 render no skip link anywhere in their mount tree — and 11
#     of those are the map family. Exactly one map page is not among them: /karty/avraam/,
#     where AvraamMap.astro:14 carries <a class="map-skip-link" href="#stage"> inside
#     itself. Every other map gets its <main> from a shared body component
#     (KartyHoldingPage:88) that never grew the link. So «the map family supports
#     keyboard skip» is true of 1 of 11, and nothing states which.
if need_product "one-map-skips-nine-do-not.py"; then
    if (cd "$PROD" && python3 "$HERE/one-map-skips-nine-do-not.py") >"$OUT" 2>&1; then
        pass "one-map-skips-nine-do-not (map routes and their skip links, as the script prints them)"
    else
        fail "one-map-skips-nine-do-not (the skip-link distribution changed — re-measure)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 64. §CF: audit-pro.js:3770 ogImageHeroAlignmentGuard compares every page's og:image
#     with its fetchpriority="high" (LCP) image, finds 6 disagreements today, and
#     reports them through R.note — which lands in `info`. The script's verdict is
#     :4792 process.exit(R.errors.length ? 1 : 0), and `info` is never consulted. The
#     same file owns R.err, which does decide the exit code, so this is a choice inside
#     one runner, not a limitation of it. The guard's own wording says «consider
#     aligning», so the defect is NOT «6 pages are wrong» — it is that the divergence
#     was never triaged and cannot be.
if need_product "guard-that-can-see-and-not-say.py"; then
    if (cd "$PROD" && python3 "$HERE/guard-that-can-see-and-not-say.py") >"$OUT" 2>&1; then
        pass "guard-that-can-see-and-not-say (og vs LCP: 6 of 25 differ; reported via R.note, which cannot fail)"
    else
        fail "guard-that-can-see-and-not-say (the note/err wiring or the divergences changed — re-measure)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 65. §CG: audit-pro.js:4239 G103 «AGENTS-r-rXX changelog row consistency» reads
#     AGENTS.md and looks for **AGENTS-rNN** rows with a «NN passed» claim. Those rows
#     live in AUDIT_HISTORY.md — 95 of them, r140..r243 — and AGENTS.md contains zero,
#     so the regex never matches, the guard takes its early return, and it has never
#     compared anything. Its own comment promises «INFO only, no fail», but it is also
#     no READ: §CF could see and not say; §CG cannot see. Even against the right file
#     the number would be wrong: it counts occurrences of 'R.ok(' (160) rather than
#     results, and 51 of those sit in loops.
if need_product "changelog-guard-reads-the-wrong-file.py"; then
    if (cd "$PROD" && python3 "$HERE/changelog-guard-reads-the-wrong-file.py") >"$OUT" 2>&1; then
        pass "changelog-guard-reads-the-wrong-file (AGENTS-r rows: 0 in AGENTS.md, 95 in AUDIT_HISTORY.md; counts 160 R.ok( strings)"
    else
        fail "changelog-guard-reads-the-wrong-file (the guard's file or the changelog moved — re-measure)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# 66. §CH: this package's findings rest on four parsers, and every one answered
#     WRONGLY at least once before it was fixed — a shifted field group (§BZ), a
#     named slug counted as coverage (§CB), direct imports instead of the transitive
#     graph (§CE, 90 wrong pages instead of 19), og:image counted in page files that
#     render it from components (§CF). A wrong answer that still exits 0 is worse
#     than a crash. This pins each parser to a fixture whose right answer is known by
#     construction. Needs no Product.
if python3 "$HERE/parser-self-test.py" >"$OUT" 2>&1; then
    n=$(grep -c '^  ok' "$OUT")
    pass "parser-self-test ($n of $n assumptions hold: §BZ triple grouping, §CB name!=check, §CE transitive graph, §CF attribute order)"
else
    fail "parser-self-test (a parser changed shape — every finding built on it must be re-measured)"
    grep '^  FAIL' "$OUT" | sed 's/^/        /'
fi

# 67. §CI: 63 section components under src/components/nagornaya carry the SAME text
#     as their MainShell and nothing imports them — 321 008 bytes that no build
#     reaches. Asserted only: zero imports, and the text really is the shell's own
#     (so they are not a second, reachable version). Whether they should be deleted
#     is the owner's call, not this gate's. Needs Product.
if need_product "nagornaya-orphan-sections"; then
    if (cd "$PROD" && python3 "$HERE/nagornaya-orphan-sections.py") >"$OUT" 2>&1; then
        n=$(sed -n 's/^TOTAL: \([0-9]*\) section files.*/\1/p' "$OUT" | head -1)
        b=$(sed -n 's/.*carry their shell.*//p; s/^\([0-9]*\) bytes$/\1/p' "$OUT" | head -1)
        pass "nagornaya-orphan-sections (${n:-?} section files, 0 imported, text is the shell's own)"
    else
        fail "nagornaya-orphan-sections (a section became reachable, or its text split from the shell)"
        tail -8 "$OUT" | sed 's/^/        /'
    fi
fi

# 68. §CJ: two files are watched by machinery and rendered by nothing — a CI
#     workflow fires when BaptistyRossiiBody.astro changes (it cannot alter a
#     page, 0 imports), and a regression guard passes by confirming that
#     PremiumControlAnchor.astro still exists with its data attribute. A guard
#     whose pass is satisfied by a dead file is the §CG form one level out.
if need_product "guards-on-orphan-files"; then
    if (cd "$PROD" && python3 "$HERE/guards-on-orphan-files.py") >"$OUT" 2>&1; then
        n=$(sed -n 's/^TOTAL ORPHANS: \([0-9]*\).*/\1/p' "$OUT" | head -1)
        w=$(sed -n 's/.*WATCHED BY A GUARD OR TRIGGER: \([0-9]*\).*/\1/p' "$OUT" | head -1)
        pass "guards-on-orphan-files (${n:-?} unrendered components; ${w:-?} still watched by a guard or trigger)"
    else
        fail "guards-on-orphan-files (an orphan became reachable, or its watcher stopped naming it)"
        tail -8 "$OUT" | sed 's/^/        /'
    fi
fi

# 69. §CN: 154 of 1416 css classes match no markup — 138 appear in no non-css
#     file in the tree at all. Unit and call paths are stated in the script
#     before the number (§CM). Not a defect: unused css does not break a page.
#     This gate exists so the number cannot drift unnoticed, and so the next
#     reader gets the list instead of re-deriving it. Needs Product.
if need_product "orphan-css-classes"; then
    if (cd "$PROD" && python3 "$HERE/orphan-css-classes.py") >"$OUT" 2>&1; then
        n=$(sed -n 's/^of those, absent from every source *: \([0-9]*\)/\1/p' "$OUT" | head -1)
        t=$(sed -n 's/^classes declared across those sources *: \([0-9]*\)/\1/p' "$OUT" | head -1)
        pass "orphan-css-classes (${n:-?} of ${t:-?} css classes match no markup; controls hold)"
    else
        fail "orphan-css-classes (the css or the markup changed shape — re-read before quoting)"
        tail -8 "$OUT" | sed 's/^/        /'
    fi
fi

echo "== Checks that need Product on disk =="

# 4. My corrected scanner, run against the audited anchor.
#    The claim comparison lives in surface-claims.sh, not inline: it must
#    itself be testable, and surface-claims-regression.sh proves it fails.
if need_product "surface-glyph-scan"; then
    if (cd "$PROD" && python3 "$HERE/surface-glyph-scan.py" >"$OUT" 2>&1); then
        if sh "$HERE/surface-claims.sh" "$OUT" >"$OUT.claims" 2>&1; then
            pass "surface-glyph-scan (23 tokens, 25 verses, surface 0, controls clean)"
        else
            fail "surface-glyph-scan: a published number changed"; sed 's/^/        /' "$OUT.claims"
        fi
    else
        fail "surface-glyph-scan (exit non-zero: controls tripped)"; tail -5 "$OUT" | sed 's/^/        /'
    fi
fi

# 5. The shipped product rule, for comparison.
# glyphguard.py had NO exit code until §AE: it printed 23/2/25 and returned
# 0 for every corpus, so this branch answered «did it run», never «did it
# agree». It asserts now.
if need_product "glyphguard.py"; then
    if (cd "$PROD" && python3 "$HERE/glyphguard.py" >"$OUT" 2>&1); then
        pass "glyphguard.py (shipped rule reproduces 23/2/25 — exit code, not a print)"
    else
        fail "glyphguard.py (exit non-zero: shipped rule disagrees with 23/2/25)"
        tail -5 "$OUT" | sed 's/^/        /'
    fi
fi

# ----------------------------------------------------------------
# Gates 70-80, added 2026-12-09 (§CN86-§CN96). These scripts already
# existed with .txt transcripts but were never registered here — which
# broke this package's own convention: a script WITH a transcript is a
# witness, not a one-off analysis tool, and a witness that no run reaches
# is the very defect the package is about. Each block below names the
# CLAIM, so a reviewer counts claims, not scripts.
# ----------------------------------------------------------------

if need_product "stale-revisions-live-only-in-the-shadows.py"; then
    if (cd "$PROD" && python3 "$HERE/stale-revisions-live-only-in-the-shadows.py") >"$OUT" 2>&1; then
        pass "gate 70 stale-revisions-live-only-in-the-shadows (45/45 declared revisions current; 5/5 literal; the stale ones are in the shadows)"
    else
        fail "gate 70 stale-revisions-live-only-in-the-shadows changed — re-read before quoting (§BB)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "five-carriers-of-one-number-and-the-guard-that-reads-neither.py"; then
    if (cd "$PROD" && python3 "$HERE/five-carriers-of-one-number-and-the-guard-that-reads-neither.py") >"$OUT" 2>&1; then
        pass "gate 71 five-carriers-of-one-number (8 vs 15 x4; the reconciliation is bypassed by route status, not absent)"
    else
        fail "gate 71 five-carriers-of-one-number changed — re-read before quoting (§BC)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "offline-fallback-tells-the-reader-the-page-does-not-exist.py"; then
    if (cd "$PROD" && python3 "$HERE/offline-fallback-tells-the-reader-the-page-does-not-exist.py") >"$OUT" 2>&1; then
        pass "gate 72 offline-fallback (404.html says «not found»; the test answers /404.html with its own fixture)"
    else
        fail "gate 72 offline-fallback changed — re-read before quoting (§BG)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "publication-date-in-two-components-with-no-meeting-place.py"; then
    if (cd "$PROD" && python3 "$HERE/publication-date-in-two-components-with-no-meeting-place.py") >"$OUT" 2>&1; then
        pass "gate 73 publication-date (16 routes carry both, 10 agree, 6 disagree; the meeting place needs a build)"
    else
        fail "gate 73 publication-date changed — re-read before quoting (§BQ)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "headline-in-two-surfaces-and-the-component-nobody-uses.py"; then
    if (cd "$PROD" && python3 "$HERE/headline-in-two-surfaces-and-the-component-nobody-uses.py") >"$OUT" 2>&1; then
        pass "gate 74 headline-two-surfaces (literal pairs disagree; Seo.astro already derives both from one field)"
    else
        fail "gate 74 headline-two-surfaces changed — re-read before quoting (§BR)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "breadcrumb-declared-to-machines-and-shown-to-readers.py"; then
    if (cd "$PROD" && python3 "$HERE/breadcrumb-declared-to-machines-and-shown-to-readers.py") >"$OUT" 2>&1; then
        pass "gate 75 breadcrumb-declared-vs-shown (97 declare, 82 show, 17 declare a trail they never show)"
    else
        fail "gate 75 breadcrumb-declared-vs-shown changed — re-read before quoting (§BT)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "eleven-anchors-name-the-number-their-url-denies.py"; then
    if (cd "$PROD" && python3 "$HERE/eleven-anchors-name-the-number-their-url-denies.py") >"$OUT" 2>&1; then
        pass "gate 76 anchors-print-wrong-part-number (every mismatch is one transposition; a guard freezes the 4-then-3 order)"
    else
        fail "gate 76 anchors-print-wrong-part-number changed — re-read before quoting (§BV)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "one-line-two-numberings-both-frozen-by-contracts.py"; then
    if (cd "$PROD" && python3 "$HERE/one-line-two-numberings-both-frozen-by-contracts.py") >"$OUT" 2>&1; then
        pass "gate 77 teen-two-numberings («Шаг N из 7» beside Часть/Раздел; two contracts require the split)"
    else
        fail "gate 77 teen-two-numberings changed — re-read before quoting (§BW)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "one-date-four-carriers-each-behaving-as-the-source.py"; then
    if (cd "$PROD" && python3 "$HERE/one-date-four-carriers-each-behaving-as-the-source.py") >"$OUT" 2>&1; then
        pass "gate 78 one-date-four-carriers (38/38 inside the head; 24 of 48 against the manifest; it lags)"
    else
        fail "gate 78 one-date-four-carriers changed — re-read before quoting (§BU)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "the-slot-named-modified-carries-the-publication-date.py"; then
    if (cd "$PROD" && python3 "$HERE/the-slot-named-modified-carries-the-publication-date.py") >"$OUT" 2>&1; then
        pass "gate 79 modified-slot-carries-published (5 of 5 Nagornaya parts; «Опубликовано» under a slot named modified)"
    else
        fail "gate 79 modified-slot-carries-published changed — re-read before quoting (§BS)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "six-waves-one-question-nobody-asks.py"; then
    if (cd "$PROD" && python3 "$HERE/six-waves-one-question-nobody-asks.py") >"$OUT" 2>&1; then
        pass "gate 80 six-waves-one-question (no script divides words by a rate; G-6 compares five copies and never recomputes)"
    else
        fail "gate 80 six-waves-one-question changed — re-read before quoting (§BA)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# Gate 81 reads the PACKAGE, not the Product: it is a check on this report's own
# bookkeeping, so it must run even when PRODUCT_ROOT is wrong. need_product is
# deliberately not used — an unparsed or absent product has no bearing on whether
# the document issued a number twice.
if python3 "$HERE/form-numbers-not-reissued.py" >"$OUT" 2>&1; then
    pass "gate 81 form-numbers-not-reissued (each counter issues every number once; no parent-named record claims a new number)"
else
    fail "gate 81 form-numbers-not-reissued — the count is now consistent, so §CN97 no longer holds: re-read it before quoting (§CN97)"
    tail -14 "$OUT" | sed 's/^/        /'
fi

# Gate 82, like gate 81, reads the PACKAGE and not the Product, so it runs with
# or without PRODUCT_ROOT. The sentence a reader checks first — "how many checks
# does this claim, and does it run them" — must be derived from the script.
if python3 "$HERE/delivery-summary-matches-script.py" >"$OUT" 2>&1; then
    pass "gate 82 delivery-summary-matches-script (the PASS count, the gate range and the .py/.txt split all agree with the package)"
else
    fail "gate 82 delivery-summary-matches-script — the summary and the script disagree (§CN98)"
    tail -14 "$OUT" | sed 's/^/        /'
fi

if need_product "crumb-path-must-be-rendered.py"; then
    if (cd "$PROD" && python3 "$HERE/crumb-path-must-be-rendered.py") >"$OUT" 2>&1; then
        pass "gate 83 crumb-path-must-be-rendered (the parent crumb is a link the page renders (6 of 42 do not))"
    else
        fail "gate 83 crumb-path-must-be-rendered changed — re-read before quoting (§CN62 / §BF)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "llms-txt-owner-approved-missing.py"; then
    if (cd "$PROD" && python3 "$HERE/llms-txt-owner-approved-missing.py") >"$OUT" 2>&1; then
        pass "gate 84 llms-txt-owner-approved-missing (23 owner-approved articles are absent from llms.txt)"
    else
        fail "gate 84 llms-txt-owner-approved-missing changed — re-read before quoting (§CN60 / §BD)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

if need_product "book-chapters-data-vs-prose.py"; then
    if (cd "$PROD" && python3 "$HERE/book-chapters-data-vs-prose.py") >"$OUT" 2>&1; then
        pass "gate 85 book-chapters-data-vs-prose (the page says four chapters and its literal list names three)"
    else
        fail "gate 85 book-chapters-data-vs-prose changed — re-read before quoting (§CN63 / §CC)"
        tail -14 "$OUT" | sed 's/^/        /'
    fi
fi

# Gate 86 reads the PACKAGE, not the Product: it is the rule §2b states about
# evidence/ itself, so it runs with or without PRODUCT_ROOT.
if python3 "$HERE/every-name-has-an-incoming-reference.py" >"$OUT" 2>&1; then
    pass "gate 86 every-name-has-an-incoming-reference (no file in evidence/ is named by nothing; §2b still records its check)"
else
    fail "gate 86 every-name-has-an-incoming-reference — a witness or tool is named nowhere (§CN100)"
    tail -14 "$OUT" | sed 's/^/        /'
fi

# Gate 87 reads the PACKAGE: it checks that §2e's own standard was applied to the
# gates this session added, and that the record states what it does not cover.
if python3 "$HERE/new-gates-shown-to-fall.py" >"$OUT" 2>&1; then
    pass "gate 87 new-gates-shown-to-fall (the mutated gates fall, the record states what it does not cover)"
else
    fail "gate 87 new-gates-shown-to-fall — the mutation record and the script disagree (§CN101)"
    tail -14 "$OUT" | sed 's/^/        /'
fi

# Gate 88 reads a RECIPE. A stale headline is argued with; a stale recipe is
# followed, so the commands and the quoted verdicts are checked, not just §10.
# GATE88_NO_PRODUCT is set by gate 88 itself, in the child it starts to measure
# the without-product state: in that child this very block must not run again.
# Gate 88 runs in BOTH states of this script. The child run must include it, or
# the verdict handed back measures a smaller package than the one a reviewer runs.
# Recursion is prevented inside gate 88, not by skipping it here: the copy in the
# child cannot start another child, because VERIFY_ALL_MEASURING is inherited.
if python3 "$HERE/how-to-reproduce-matches-the-script.py" >"$OUT" 2>&1; then
    pass "gate 88 how-to-reproduce-matches-the-script (every named script exists, every count equals the run)"
else
    fail "gate 88 how-to-reproduce-matches-the-script — the recipe would not reproduce this package (§CN102)"
    tail -16 "$OUT" | sed 's/^/        /'
fi

# Gate 89 reads the drawer, not the script: 103 .txt beside 109 .py, and §CN100
# only ever counted the .py half. A transcript with no instrument kept is a
# witness nobody can re-derive, so it must at least be cited.
if python3 "$HERE/every-witness-has-a-runner.py" >"$OUT" 2>&1; then
    pass "gate 89 every-witness-has-a-runner (pairs, ran-only and transcript-only all accounted for)"
else
    fail "gate 89 every-witness-has-a-runner — a witness has no runner and no citation (§CN103)"
    tail -14 "$OUT" | sed 's/^/        /'
fi

# Gate 90 reads the ONE part of this package that describes another tree. §1a
# says what the live product looks like; the product moves, and nothing re-read
# the sentence. Two trees are needed, so it declines rather than guessing.
if [ ! -d "${LIVE_ROOT:-/tmp/gbsmain}" ]; then
    not_run "gate 90 drift-claims-match-the-live-measurement" \
            "needs LIVE_ROOT (a clone of the product's main) — set it and re-run"
elif LIVE_ROOT="${LIVE_ROOT:-/tmp/gbsmain}" python3 "$HERE/drift-claims-match-the-live-measurement.py" >"$OUT" 2>&1; then
    pass "gate 90 drift-claims-match-the-live-measurement (the commit count, the class drift and the input shape all agree)"
else
    fail "gate 90 drift-claims-match-the-live-measurement — a claim about the live tree has rotted (§CN104)"
    tail -14 "$OUT" | sed 's/^/        /'
fi

# Gate 91 reads gates that state a number in TWO places: the script prints the
# split, and the harness wraps it in prose. On live main one of them went BROKEN
# and every layer above it stayed green.
if [ ! -d "${LIVE_ROOT:-/tmp/gbsmain}" ]; then
    not_run "gate 91 gate-verdicts-state-their-population" \
            "needs LIVE_ROOT (a clone of the product's main) — set it and re-run"
elif LIVE_ROOT="${LIVE_ROOT:-/tmp/gbsmain}" python3 "$HERE/gate-verdicts-state-their-population.py" >"$OUT" 2>&1; then
    pass "gate 91 gate-verdicts-state-their-population (stated splits match their scripts; no BROKEN control called PASS)"
else
    fail "gate 91 gate-verdicts-state-their-population — a split is stated in two places and they disagree (§CN105)"
    tail -16 "$OUT" | sed 's/^/        /'
fi

echo
# One decider: the sentence and the exit code are produced together, so the
# report can never be more optimistic than the run.
if [ "$FAILED" -gt 0 ]; then
    printf 'RESULT: %s passed, %s failed, %s skipped, %s not run\n' \
        "$PASSED" "$FAILED" "$SKIPPED" "$NOT_RUN"
    echo "        failing checks disagree with the published result"
    exit 1
fi
printf 'RESULT: %s passed, %s failed, %s skipped, %s not run\n' \
    "$PASSED" "$FAILED" "$SKIPPED" "$NOT_RUN"
if [ "$NOT_RUN" -gt 0 ]; then
    echo "        $NOT_RUN check(s) could not run on this host — the package's"
    echo "        claims about them are UNVERIFIED here, not confirmed"
    if [ "$PROD_STATE" = incomplete ]; then
        echo "        NOTE: $PROD exists but is not a usable Product (anchor file missing)."
        echo "        These checks were skipped because the path is wrong, not because"
        echo "        the host lacks the Product — fix PRODUCT_ROOT and re-run before"
        echo "        treating this as an environment limitation."
    fi
else
    echo "        every check this package claims ran and agreed"
fi
exit 0
