# PR #729 deletes §1.2, merged three hours before it

## The finding

`#733` merged at **2026-12-10T08:28:24Z** as `21ab2388`, adding §1.2 to
`LOCAL_EXECUTION_RESOURCE_PROTOCOL.md`: direct authorized API first, metered tools
by demonstrated need.

`#729`'s tree does not contain it. Measured against `origin/main`, not a worktree:

```
origin/main :LOCAL_EXECUTION_RESOURCE_PROTOCOL.md  has §1.2   1
origin/pr729:LOCAL_EXECUTION_RESOURCE_PROTOCOL.md  has §1.2   0
git diff --numstat origin/main..origin/pr729      1 added, 14 removed
```

Merging #729 would therefore remove the policy and revert the status line's "and
execution environments" back to "on the owner's Windows workstation".

This is the fourth instance today of one pattern — #613 (anonymization), #608 (two
protocol clauses), #538 (a validator guard and 33 secret suppressions), #729 (a
policy). Each is a stale branch whose two-dot diff against current main reads as
housekeeping.

## And the methodological correction that had to happen first

I misread this three times in a row before getting it right, and the reasons are
worth more than the finding.

1. **First reading, wrong.** A list of directories with 289, 229, 73 deletions
   under `milovi-cake/ANVIL`, `slot-04-veritas-tua`, `sever-glas` — I was one
   sentence from writing "PR #538 deletes 1,655 files including my own package".
   Those were stale-base artifacts: a two-dot diff against an old base reports
   everything that landed since as deleted. **The exact error I had recorded as a
   dead end a week earlier, made again, against someone else's PR.**

2. **Second reading, wrong.** I concluded #729 *adds* §1.2 because the diff showed
   it with `-` lines going one way. I did not check which side was which.

3. **Third reading, also wrong, and the instructive one.** I grepped the
   **worktree** for §1.2 and got zero, then concluded "main does not have it
   either". My worktree is at `6e771ee9`, which predates `21ab2388`. `git show
   origin/main:...` returns 1. **I had been reading files from a stale checkout
   while reasoning about current main** — the same class of error as the stale
   branches I was criticising, committed in the act of criticising them.

The rule that settles all three: **for any claim about main, read `origin/main`
through `git show`, never the worktree.** The worktree is my branch at my last
commit and has no authority about anything else.

## What survives

Three findings stand, each verified against `origin/main`:

- **#613** — merging re-introduces 11 live Drive locators that main already
  anonymized. (0 in main, 11 in the PR.)
- **#608** — removes two §5 protocol entries that main still has, while adding a
  good one.
- **#538** — removes a validator guard (`+8/−18`) and 33 of 40 `.gitleaksignore`
  suppressions (40 in main, 7 in the PR), with no replacement disposition.

**#729 is the fourth**, and the freshest: three hours of policy lifetime.
