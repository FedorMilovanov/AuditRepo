# The delivered package re-checked — 2026-12-09

## Why this exists

`PR #693` merged at `dfdf20ed` (2026-12-09T11:51Z). Four gates and four report
sections I wrote afterwards exist only on the branch. So the question worth
asking is not "is my branch good" but **"does the package that actually shipped
still tell the truth about the product?"**

Answer: **it does not, in four places.** Each is the audit package drifting from
the tree it audits, not a Product defect — and the difference matters, because
the fix belongs to whoever owns the package, not to the Product team.

## What the delivered package says, and what the trees say today

Run: `python3 check-delivered.py` → **exit 1**, four findings. Reproduction in
`check-delivered.txt`.

| # | the delivered package says | measured |
|---|---|---|
| 1 | HANDOFF §1a: the product moved **«70+ commits»** | **296** (`b3b054c31..2ea621d38`, re-measured after the sandbox rebuild) |
| 2 | HANDOFF §1a: classes **2943 → 2952** | **2943 → 2953** |
| 3 | harness prose: **«1 of 11 map routes»** | **12** map routes — `maps_without` already includes `src/pages/map/index.astro` |
| 4 | gate 63 control A `(1 : 9)` | on live main the third map has the link; **control prints BROKEN**, gate exits 1, harness reports `fail` |

Point 4 was not a lie in the delivered state: on its own anchor `b3b054c31` the
control is OK and the gate exits 0. **I checked this and it changed my reading.**
What shipped is correct *for its anchor*; it is only false about the live tree,
and the package never claimed the live tree — §1a did, in points 1 and 2.

## What held up

Before reporting drift I ran the delivered harness itself, extracted from
`origin/main` into a checkout with a real repository root:

```
RESULT: 89 passed, 0 failed, 0 skipped, 0 not run
```

So the headline `89 PASS` is true, the 89 checks reproduce, and every finding
above is about the sentences the package writes about the live tree, not about
its own machinery. A first attempt at this reported `85 passed, 4 failed` — that
was my isolation error (`git archive` outside the repo, so four checks that need
a repository root refused to report OK). **Withdrawn**, and the reason is
recorded because the package's own §CN103 and §CN105 record the same class of
mistake.

## What this does not decide

Nothing here says the package must be amended now, or that the four undeployed
sections must land. That is the owner's call, listed with three options in
`REMAINDER-AFTER-MERGE.md` on the branch. This report only establishes the
measurement, so the decision has a number under it.

## A third outcome, added after a mistake

`check-delivered.py` used to crash when a product clone was missing, and to
print `0 map routes` for an absent anchor — a zero that reads like a
measurement. Both product clones were destroyed when the sandbox was rebuilt
(see `SANDBOX-WIPE-2026-12-09.md`), which exposed it. Absent inputs are now
`exit 3 / NOT MEASURED`, naming each uncheckable claim. A claim that is false
and a claim that was not checked must not share a code path.

## Files

- `check-delivered.py` — reads `DELIVERED_REF` (default `origin/main`) through
  `git show`, never the worktree, and prints the four comparisons.
- `check-delivered.txt` — its output and the mutations.
- `measured-classes.txt` — the two class counts, with the tree each belongs to.
- `gate63-as-delivered.py` — a copy of the delivered gate, written out at run
  time so the comparison runs the shipped code rather than mine.
- `SANDBOX-WIPE-2026-12-09.md` — the sandbox was rebuilt mid-session and the
  shallow clone it left behind mimicked a destroyed history. How that was
  caught, and the ordering rule it produces.
