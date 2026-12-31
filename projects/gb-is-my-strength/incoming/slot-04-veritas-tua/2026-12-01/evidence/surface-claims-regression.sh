#!/bin/sh
# The gate in surface-claims.sh must still be able to fail.
#
# A comparison that has never returned non-zero is indistinguishable from one
# that cannot. Each case below is a transcript doctored in exactly one way —
# the way that defeats the check if the check is written carelessly.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
GATE="$HERE/surface-claims.sh"
T=$(mktemp)
trap 'rm -f "$T"' EXIT
FAILN=0

# A healthy baseline, built from the real transcript's shape.
baseline() {
    cat >"$T" <<'EOF'
  class A  tokens:  23   distinct:  12   verses:  23
  class B  chars :   2   distinct:   2   verses:   2
  affected verses (A ∪ B): 25   overlap A∩B: 0
  corpus meta verses: 31169
  verses with no Cyrillic (declared out of scope, counted): 0
READER SURFACE — 695 files (70 MDX + 625 .astro)
  class A tokens: 0
EOF
}

expect_pass() { baseline; if sh "$GATE" "$T" >/dev/null 2>&1; then printf '  ok    accepted: %s\n' "$1"; else printf '  FAIL  rejected a healthy transcript (%s)\n' "$1"; FAILN=$((FAILN+1)); fi; }
expect_fail() { baseline; sed -i "s/$2/$3/" "$T"; if sh "$GATE" "$T" >/dev/null 2>&1; then printf '  FAIL  ACCEPTED a doctored transcript: %s\n' "$1"; FAILN=$((FAILN+1)); else printf '  ok    rejected: %s\n' "$1"; fi; }

expect_pass 'undoctored transcript'

# The defect this script was written for: 23 -> 231 passed a substring grep.
expect_fail 'class A inflated 23 -> 231 (the substring defect)' 'class A  tokens:  23' 'class A  tokens:  231'
expect_fail 'class A deflated 23 -> 2'     'class A  tokens:  23' 'class A  tokens:  2'
expect_fail 'verses 25 -> 250'             'verses (A ∪ B): 25'  'verses (A ∪ B): 250'
expect_fail 'overlap 0 -> 1'               'overlap A∩B: 0'      'overlap A∩B: 1'
expect_fail 'corpus total 31169 -> 3116'   'meta verses: 31169'  'meta verses: 3116'
# The scope line must be present: an absent line is a silent blind spot.
expect_fail 'scope line removed entirely'  'verses with no Cyrillic (declared out of scope, counted): 0' ''
# The headline claim: a hit on the reader surface must not pass under unchanged corpus counts.
# One space vs two is the only difference between the corpus line and the
# surface line, so this sed hits the surface line alone — corpus stays 23/25.
expect_fail 'reader-surface class A 0 -> 1 (corpus untouched)' 'class A tokens: 0' 'class A tokens: 1'

if [ "$FAILN" -gt 0 ]; then echo "RESULT: $FAILN FAILED"; exit 1; fi
echo "RESULT: gate accepted the healthy transcript and rejected all 7 doctored ones"
exit 0
