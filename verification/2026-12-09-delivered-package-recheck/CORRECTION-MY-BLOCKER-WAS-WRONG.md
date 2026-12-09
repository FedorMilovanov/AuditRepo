# Correction: the merge does not destroy anything, and my "nothing landed" was too strong

Two claims I made earlier in this session are wrong. Both were load-bearing.

## 1. "Merging the branch would destroy 126 files of another agent's package"

**Wrong.** `git diff --name-status origin/main..HEAD` does print 126 `D` lines,
all under `arena-slot5-supermax/`. That is a two-dot diff: *what the branch lacks
relative to main*, not *what merging it would delete*. I had already recorded this
exact misreading as a dead end and then published a decision based on it.

Checked properly with `git merge-tree --write-tree HEAD origin/main` (no working
tree, no branch created):

```
exit 1 — one conflict:
  projects/gb-is-my-strength/WORK_QUEUE.md
merge result contains all 9 files under incoming/arena-slot5-supermax/2026-12-01/
```

The merge is clean apart from one content conflict in a file that both sides edit
by design. **There was never a blocker.** Option 1 in `REMAINDER-AFTER-MERGE.md`
— rebase the package onto current main — was always available.

## 2. "gates 88–91 and §CN102–§CN105 did not land" — true, but I implied more

I wrote it as "`main` carries gates up to 87 and §CN101, so nothing after that
shipped". The gate half is right; the section half was misleading.

What `main` actually contains for this slot:

| | `main` | branch |
|---|---|---|
| gate numbers in the harness | **70–87** (18 gates) | 70–91 (22) |
| §CN93–§CN101 | **present** — `REPORT.md` (90 references), `WORK_QUEUE_HISTORICAL_APPEND.md` (16) | present |
| §CN102–§CN105 | absent | present |

So 18 gates and nine sections did ship. Exactly four gates and four sections did
not: the work done after `dfdf20ed`.

## 3. Why `dfdf20ed` is not the delivered state, which is why I misread it

I called `dfdf20ed` "the donor commit, therefore the delivered state". It is the
tip of a **side branch** that merged in through `656f9fce`; it is not on main's
first-parent line. That side branch carried a 1,415-line `WORK_QUEUE.md`.

`656f9fce` resolved that file to **169 lines, taken from both parents**:

```
656f9fce:WORK_QUEUE.md        169
  first parent (main side)    169
  second parent (side branch) 169
```

So the 1,415-line file never reached main, and `dfdf20ed` is the right answer to
"what did that branch look like" and the wrong answer to "what is delivered".
The sections it contained are delivered — in `REPORT.md`, not in `WORK_QUEUE.md`.

## What survives from the package-drift findings

Everything in `REPORT.md`. Three claims in the delivered `HANDOFF.md` are still
false against the live product: «70+ commits» (296), «2943 → 2952» (2953), «1 of
11 map routes» (12). Those were measured from `origin/main` through `git show«,
not inferred from a commit id, and they do not depend on either correction.

**The lesson is narrower than "verify more".** I re-verified claims about the
product sixteen ways and re-verified none of my own three-step chain —
branch tip → donor commit → delivered file — in which every step used a different
notion of "what landed".
