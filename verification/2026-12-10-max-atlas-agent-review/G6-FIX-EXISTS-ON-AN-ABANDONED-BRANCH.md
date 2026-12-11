# The G6 fix exists, is correct, and has never been merged

This supersedes `G6-FIX-CLAIMED-BUT-NOT-IN-CODE.md` on one material point. The
defect I reproduced is real, but it is **not** an unimplemented claim. Someone
implemented it correctly four days ago and it never reached main.

## What I found by following the commit rather than trusting it

`a038ee25b` and `9b346cab5` are both absent from `origin/main`. They are not
orphaned either — they live on **`origin/arena/b7e9221c-gb-is-my-strength`**:

| | |
|---|---|
| commits ahead of main | **100** |
| commits behind main | **256** |
| branch tip | 2026-12-11 (F98 morning intake) |
| pull request | **none — `gh pr list --head` returns `[]`** |

And the fix on that branch is not a stub. It is exactly the change the commit
message describes:

```js
const WRITE_MODE = process.argv.includes('--write');   // line 47
...
} else if (WRITE_MODE) {                               // line 247
...
обнови базовую линию (node scripts/atlas-inventory.js --write)  // line 227
```

Write is gated, the bare run prints a summary instead of writing, and the
`--check` hint names `--write`. **Correctly diagnosed, correctly fixed, correctly
documented — and still not in main.**

## So the accurate statement is not "the fix is missing"

It is: **main and the branch that fixes main have been diverging for four days**,
100 commits one way and 256 the other, with no PR to reconcile them. The fix is
not lost; it is stranded. Anyone reading main sees a gate that erases its own
baseline, and would conclude the maintainers do not know. They demonstrably do —
they wrote the fix.

## Correction to my own previous report

I wrote "the fix is two lines and it was believed to be already merged" and framed
the commit message as describing something absent from the code. **That was
half-wrong.** The code exists; it is on another branch. The gap is between branches,
not between claim and implementation. My report would have sent someone to rewrite
a fix that is already written, which is worse than useless in a repository where
two agents have already duplicated each other's work.

I did not check whether the commit was reachable from main before describing it as
a false claim. That is the third time this session I have published before
establishing where a finding actually lives.

## What is worth doing about it

Not a merge — that is the workflows lane's decision, and the branch is 256 commits
behind. What is worth doing is one line of visibility: **a check in main that asks
whether a fix for a red gate exists on a newer branch before anyone re-diagnoses
it.** That is a question a person can ask in ten seconds and I failed to ask twice.

The measurable statement I can defend: the two-line patch I delivered as a
hypothetical in `g6-baseline-guard.py`'s mutation is byte-equivalent in intent to
what `b7e9221c` already ships. Two independent implementations of the same two
lines now exist, and neither is in main.

## Both versions measured side by side

I checked out each branch's `scripts/atlas-inventory.js` into the same tree and ran
the same sequence. Unpiped exit codes, because a pipe would have hidden them.

**main — the gate erases its own evidence:**

```
baseline before  bb8af769…
node scripts/atlas-inventory.js          (no flags)
baseline after   540995102d…             <- REWRITTEN
node scripts/atlas-inventory.js --check
✅ контент-паритет соблюдён (11 карт)    exit 0     <- GREEN
```

**b7e9221c — the gate survives:**

```
baseline before  bb8af769…
node scripts/atlas-inventory.js          (no flags)
baseline after   bb8af769…               <- UNCHANGED
node scripts/atlas-inventory.js --check
❌ потеря контента: avraam 5 → 3          exit 1     <- RED, correctly
```

Same tree, same baseline, same command, opposite outcomes. Two lines of difference.
One branch tells the truth about avraam; the other has been silent since 2026-12-06.
