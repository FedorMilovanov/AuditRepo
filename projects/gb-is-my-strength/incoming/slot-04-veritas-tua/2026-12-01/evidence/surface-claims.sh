#!/bin/sh
# Compare one surface-glyph-scan transcript against this package's published
# claims.
#
# Factored out of verify-all.sh for one reason: a comparison that cannot be
# shown to fail is not a comparison. surface-claims-regression.sh hands this
# script doctored transcripts and requires a non-zero exit for each.
#
# WHY EXACT MATCH, NOT grep. The first version of this gate read
#
#     grep -q 'class A  tokens:  23'
#
# which is a SUBSTRING test: the string 'class A  tokens:  23' is a prefix of
# 'class A  tokens:  231'. A ten-fold inflated count therefore passed the gate
# that was supposed to notice a changed count. Every number below is now pulled
# out of its line and compared whole.
#
# usage: surface-claims.sh <transcript>
set -u
T=${1:?usage: surface-claims.sh <transcript>}

# "<label> : <integer>" — first occurrence. Full-token by construction: the
# captured group is the whole run of digits, not a prefix of it.
#
# The label is the literal text BEFORE the colon and may contain a trailing
# space (`class B  chars :`) or a closing paren (`... counted):`) — both are
# literal in BRE. Both were wrong here first time round, which is the point of
# surface-claims-regression.sh: it caught this before the gate ever ran green.
num() { sed -n "s/.*$1 *: *\([0-9][0-9]*\).*/\1/p" "$T" | head -1; }

bad=""
chk() {
    got=$(num "$1")
    if [ "$got" != "$2" ]; then
        bad="${bad}FALSE $3: got '${got:-absent}', claimed $2
"
    fi
}

chk 'class A  tokens'          23    'class A token count (corpus)'
chk 'class B  chars '          2     'class B char count (corpus)'
chk 'affected verses (A ∪ B)'  25    'affected verses, A ∪ B'
chk 'overlap A∩B'              0     'A ∩ B overlap'
chk 'corpus meta verses'       31169 'corpus verse total'
chk 'out of scope, counted)'   0     'verses with no Cyrillic (silently dropped before)'

# The claim this whole package rests on: the defect is in the CORPUS, not on
# the READER SURFACE. That is a claim about a second measurement, so it is
# checked separately and it must be 0 — reading only the corpus numbers would
# let a surface hit slide through under an unchanged 23/25.
surf=$(sed -n 's/^  class A tokens: *\([0-9][0-9]*\).*/\1/p' "$T" | tail -1)
[ "$surf" = '0' ] || bad="${bad}FALSE reader-surface class A: got '${surf:-absent}', claimed 0
"

if [ -n "$bad" ]; then
    printf '%s' "$bad"
    exit 1
fi
exit 0
