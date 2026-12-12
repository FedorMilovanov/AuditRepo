# Correction: the Genealogy "open question" was answered in a file I did not open

My earlier delivery ended with an unresolved finding, stated carefully but plainly:

> 154 published persons carry 181 relations … a ratio with no stated denominator …
> I cannot tell these apart from the files.

**It is answered, in `data/genealogy/v2/publishable/meta.json`** — a file sitting in
the same directory I was reading, which I never opened because I checked
`v2/meta.json` and assumed the publishable subset had no metadata of its own.

## What it says

```json
"status": "curated-subset-release-candidate",
"scope": { "type": "closed-curated-subset", "curatedPersons": 154,
           "rawPersons": 3056, "completeness": "partial-by-design" },
"policy": { "identities": "all curated v1 persons mapped 1:1 to v2 TIPNR identities;
            ru.review must be false",
            "parents": "explicit father/mother first; children[] supplements only
            missing non-conflicting same-role links",
            "rawGraph": "TIPNR-only persons and raw TIPNR-only edges are excluded" }
```

The 154 is not a filter that stopped partway. It is a **closed curated subset**,
selected by a stated rule, sitting deliberately on top of a 3,056-person draft that
stays out of runtime. `completeness: "partial-by-design"`.

## And the numbers I called unverifiable verify

I claimed 181 relations had no expected count to check against. `publishable/meta.json`
declares fourteen counts, and three independent decompositions each reconstruct 181:

```
parentRelations 170 + spouseRelations 10 + legalParentRelations 1   = 181  ✓
relationEvidenceReviewed 75 + relationEvidencePending 106           = 181  ✓
textualAssertionsMatchedRelations 114 + without 2                   = 116  ✓ (= textualAssertions)
```

Re-derived from `publishable/relations.json` itself, `kind` is exactly
`{parent: 170, spouse: 10, legal-parent: 1}` — summing to 181, matching the declared
split with no leftover category. Roles decompose as `{father: 147, mother: 23,
legal-father: 1}`, totalling 171 — and measured against the file, relations carrying
a `role` are exactly the 171 whose `kind` is parent or legal-parent, with the 10
spouse relations carrying none. Every declared number has a definition and every
definition reproduces.

**So the dataset is stronger than I reported, not weaker.** My "one unexplained
corner" does not exist.

## Why this happened, and it is the same error as the other four

I searched the directory listing for `meta.json` and found `v2/meta.json`, then
stopped. I never ran a listing of `v2/publishable/` itself. The same failure as G6,
one level down: **I described what I had not looked at, and my care in hedging the
claim ("I do not assert the second") made it read as rigour when it was actually
missing a `ls`.**

Hedged language is not verification. A finding phrased with appropriate caution is
still wrong if the answer was one directory listing away.

## Also of note

A separate AuditRepo intake (`#746`, `genealogy-maps-source-reverify`) independently
arrived at 154 persons from a different product HEAD (`850a1ca4`). Two teams, two
anchors, same number — the kind of agreement that is worth more than either check.
