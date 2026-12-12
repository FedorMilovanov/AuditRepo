# I nearly published "main has one commit". The clone was shallow.

Applying to my own repository the method that took me four tries to learn on G6.

## The near-miss

The first measurement said:

```
origin/main total commits              1     (a merge commit, 2026-12-12)
my branch not in main                868
```

Read plainly, that is the largest finding of the session: the repository's main
branch containing a single merge commit, with every agent's work — mine included,
868 commits of it — stranded off to the side.

It is an artefact. `.git/shallow` contained two entries:

```
d6d431d1…  (origin/main)
f7d8b98c…  (the base every agent branch was cut from)
```

Both refs were shallow boundaries, so `git rev-list --count` could not walk past
them and each looked like a root. `git fetch --unshallow` gives the real numbers:

| | before | after |
|---|---|---|
| `origin/main` commits | 1 | **3141** |
| my branch's unmerged commits | 868 | **31** |

Every early figure in this file was wrong by two orders of magnitude, and wrong in
the direction that maximises drama. **A shallow clone does not announce itself.**
It produces small, confident, plausible integers, and the only tell is
`.git/shallow` — a file nobody reads.

## The corrected picture for AuditRepo

46 remote branches, 42 carrying unmerged commits, measured on a full history:

```
  628 unmerged  2026-11-28  lane/horeb-3d-lab-20261108
  413 unmerged  2026-11-24  lane/imena-boga-arena-reference-20261107
  143 unmerged  2026-11-13  lane/gb-premium-3d-library-lab-20261108
   71 unmerged  2026-12-05  arena/d27f8683-auditrepo
   40 unmerged  2026-08-01  archive/legacy-diverged-heads-20260801
   31 unmerged  2026-12-11  arena/8494d681-auditrepo          <- this branch
```

Three lanes hold 1,184 unmerged commits between them. The old `archive/` branches
are mostly settled and small. My own branch is sixth.

## Does this contaminate the G6 findings?

Checked, because the G6 work was measured in a different clone. That clone is
**full**: 6,671 commits, `is-shallow-repository` false, no `.git/shallow`. The two
fix branches are still absent from main on the complete history. **The G6
conclusions stand**; only the AuditRepo census was affected.

## Why this belongs in the report at all

Three times this session a finding of mine was superseded by the next one. This
time I caught it before publishing, and the thing that caught it was a check I had
added for a different reason — `git rev-parse --is-shallow-repository` — not
suspicion.

The transferable rule is small and boring: **before reporting any count that
compares two refs, establish that the history is complete.** `git rev-parse
--is-shallow-repository` costs nothing, and the failure mode is not a missing
number but a confident wrong one.

## The big unmerged lanes are open PRs, not orphans

The three largest tails are not abandoned work that nobody filed. Two of them are
pull requests already under review:

| branch | unmerged | open PR | files vs merge-base |
|---|---|---|---|
| `lane/horeb-3d-lab-20261108` | 628 | **#543** | 403 |
| `lane/imena-boga-arena-reference-20261107` | 413 | **#538** | 181 |
| `lane/gb-premium-3d-library-lab-20261108` | 143 | #545 | — |

This connects to what the standing audit task already established: **#538 is the
PR that weakens the validator (`+8/−18`) and cuts `.gitleaksignore` from 40
fingerprints to 7 with no replacement** — 33 secret-suppression entries removed by a
branch that predates them. Its 413 unmerged commits are not neutral cargo; merging
it as-is would revert work done since November.

So the correct statement is not "1,184 commits are stranded and should be merged".
It is: **the large unmerged tails are exactly the PRs whose merges would undo newer
work**, which is why they have stayed unmerged. The census and the earlier
per-PR findings agree, from opposite directions.

That mutual confirmation is worth more than either measurement alone: a count said
"these branches are far ahead", and a diff said "these branches would delete things",
and the same three branches appear in both lists.
