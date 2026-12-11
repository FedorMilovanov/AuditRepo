# Genealogy: 3,056 persons, 154 published — an unusually clean dataset with one open question

Measured against a fresh clone of `gb-is-my-strength` at `a4de36d9a`.

## What exists

`data/genealogy/v2/` — 4.8 MB, `pipelineVersion 0.3.0-phase1-explicit-gospels`,
derived from STEPBible/STEPBible.org (CC BY 4.0), attribution recorded in
`meta.json`.

## Every declared number reproduces exactly

I re-derived each count in `meta.json.counts` from the arrays themselves:

| declared | meta | measured | |
|---|---|---|---|
| persons | 3056 | **3056** | OK |
| edges | 2053 | **2053** | OK |
| parentEdges | 1908 | **1908** | OK |
| spouseEdges | 144 | **144** | OK |
| ancestorEdges | 1 | **1** | OK |
| isolatedPersons | 982 | **982** | OK |
| ruNamed | 3056 | **3056** | OK |
| ruCoveragePct | 100 | **100** | OK |

Edge kinds found in the data are exactly `{parent: 1908, spouse: 144, ancestor: 1}`
— they sum to 2053 and match the declared split with no leftover category.

Input provenance is honest too. `meta.json.inputs` records SHA-256 for its two
sources, and both verify:

```
v1Skeleton       OK  data/genealogy/genealogy.json
gospelSequences  OK  data/genealogy/gospel-sequences.json
```

**This is the cleanest dataset I have audited in this repository.** Numbers,
categorisation and provenance all agree with what the files actually contain. No
finding.

## The contract is respected

`meta.json.status` says `phase1-draft — НЕ подключать в рантайм до exit-критериев
Phase 1`. I checked whether runtime obeys it: it does. The page imports
`v2/publishable/*`, a separate filter output, not `v2/persons.json`:

| | count |
|---|---|
| `v2/persons.json` (draft) | 3056 |
| `v2/publishable/persons.json` (runtime) | **154** |
| withheld | **2902 (95.0%)** |
| publishable relations | 181 |

So the runtime publishes 5% of the tree, and the 95% stays behind an explicit
draft gate. That is the right shape for a claim-level dataset: it is far easier to
withhold 2902 persons deliberately than to retract them after publishing.

## The open question, and it is not a defect I can prove

**154 published persons carry 181 relations.** For a family tree that is sparse —
an average of 1.18 relations per person, where a connected genealogy of 154 people
needs at least 153 edges to be a tree at all and typically more.

That is consistent with two very different readings:

1. **Deliberate.** Only relations whose textual warrant is explicit are
   published (`phase1-explicit-gospels` names exactly this policy), so 181 is the
   size of the evidenced subset, not a loss.
2. **Incomplete.** The publishable filter emits persons before relations, or
   stopped partway.

I cannot tell these apart from the files, and I will not assert the second. What I
can say precisely: **the filter's input/output relationship is undocumented, so
"154 persons, 181 relations" cannot be checked against an expected count the way
every number in `meta.json` can.** Every other figure in that file has a
measurable definition; this one is a ratio with no stated denominator.

## The concrete, small recommendation

Add a `counts` block to whatever produces `v2/publishable/`, stating the rule that
selected those 154 of 3056 persons and 181 relations. Then the published subset
becomes auditable the same way the whole set already is — and this dataset, which
is currently the strongest thing in the repository, would have no unexplained
corner left.

## The runner and its mutations

`genealogy-integrity.py` re-derives all 13 declared counts and both input hashes.
Nothing in the product does this today; `meta.json` is maintained by hand.

```
GENEA_ROOT=/tmp/gbsmain   -> exit 0   every count and hash reproduces
persons 3056 -> 3057      -> exit 1   MISMATCH, three declared values disagree
GENEA_ROOT=/nonexistent   -> exit 3   UNMEASURED, not zero
```

The middle case is the one that matters: changing a single number in `meta.json`
by one turns the runner red. That is the only evidence that a green run means
anything.
