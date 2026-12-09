# Remainder after PR #693 merged — what did not land, and why this branch cannot carry it

**Written 2026-12-09, after the merge, by the agent that produced the work.**
Nothing here is a new finding about the Product. It is the handoff the
instruction requires when a PR is already merged.

## 1. The merge carried an earlier state than I thought

| fact | value |
|---|---|
| PR #693 state | **MERGED**, 2026-12-09T11:51:27Z, merge commit `656f9fce` |
| Intake donor named by the integrated README | `dfdf20ed` — that is **§CN101** |
| My HEAD at the time of writing | `6ee0399` |
| Delivered gates in `main` | up to **87** |
| Gates that exist only on this branch | **88, 89, 90, 91** |

So §CN101 is in the repository as history. **§CN102, §CN103, §CN104 and §CN105
are not**, and neither are the four gates or their witnesses. The delivered
DELIVERY says `89 PASS (gates 27…87)`; this branch says `93 PASS (27…91)` with one
failure kept deliberately red.

## 2. Why I cannot publish this branch as it stands

`git diff --name-status origin/main..HEAD` reports **126 deletions** that are
not mine:

```
D  projects/gb-is-my-strength/incoming/arena-slot5-supermax/2026-12-01/…
```

That package entered `main` through **PR #710**
(`fc97dff`, integration/auditrepo-slot5-historical-20261209) *after* this branch
had forked. My commits never deleted it — `git log --diff-filter=D 087f5319..HEAD`
is empty — the directory simply never existed in this history. Merging this
branch as-is would delete another agent's work. That is the blocker, and it is
mine to prevent, not another writer's to discover.

## 3. What is actually owed

Four sections of `REPORT.md`, four gates with witnesses, and the document
numbers that go with them:

| gate | script | witness | section |
|---|---|---|---|
| 88 | `how-to-reproduce-matches-the-script.py` | `.txt` | §CN102 — the recipe measured a different package |
| 89 | `every-witness-has-a-runner.py` | `.txt` | §CN103 — 103 `.txt` were counted by nobody |
| 90 | `drift-claims-match-the-live-measurement.py` | `.txt` | §CN104 — the claim about the live tree had rotted |
| 91 | `gate-verdicts-state-their-population.py` | `.txt` | §CN105 — four layers of green over one BROKEN |

Each was measured on both trees (`b3b054c31` anchor, `9b3485757` live main),
each was shown to fall by mutation, and each has the errors found in itself
recorded in the section — including, in §CN105, the four mistakes in how it
measured the without-product state.

## 4. What integration should do — owner's call, not mine

The rule is explicit: *do not resurrection-push, do not open a replacement PR
automatically; MAX/owner decides.* The options, stated without a recommendation:

1. **Rebase this package onto current `main`** in a fresh branch that starts
   from `main`, so slot5 is present and only the four gates and their documents
   appear as a delta. Narrowest diff, no deletions.
2. **Take the remainder as a patch** — the four `.py`, four `.txt`, the
   `verify-all.sh` block, the four report sections — applied by whoever owns
   the current integration.
3. **Leave it as history.** Four gates and four sections stay undeployed; the
   delivered package keeps `89 PASS` and its §1a re-measurement remains the
   stale one §CN104 describes.

Option 3 is the only one with a cost that is invisible in the repository: the
package in `main` would keep claiming `70+ commits` and `2952 classes` against
a product that says 293 and 2953.

## 5. One thing worth keeping regardless

§CN105 found that `one-map-skips-nine-do-not.py` prints
`control A — the split is real (1 : 9) : BROKEN` on live `main` while exiting 0,
and that the harness wraps it in `if …; then pass …`. Four layers of green sat
above that word: the gate, the run, DELIVERY, and the table. It is still true in
`main` today, because the fix is in this branch. The owner decision it needs is
small and concrete: gate 63 asserts *"exactly one map has a skip link"*, and
there are now three.
