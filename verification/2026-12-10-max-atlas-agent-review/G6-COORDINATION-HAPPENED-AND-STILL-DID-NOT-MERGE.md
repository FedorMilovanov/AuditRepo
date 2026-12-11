# The G6 fix was not only written twice — it was coordinated, tested 8/8, and still not merged

Measured on `gb-is-my-strength` at `05c111b2f`, 95 remote branches.

## What `cc70cc23`'s commit message actually says

The commit that duplicates the fix is not a duplicate. Its message:

> Both sides of the G6 conflict are mandatory (coordinate audit **#7481139716**):
> write side … counters side …
> Contract test `scripts/atlas-inventory-contract-test.js`: **8/8 GREEN** over the
> witness set (W-write, W-counter, W-check, W-rows, W-integrity, W-write-ok).
> `ATLAS-CONTRACT` §8/§11 document the new write contract.

So the second agent did not blunder into the first agent's territory. They **knew**
there were two sides, named the coordination, reconciled both sides in one patch,
and wrote six named negative witnesses to prove it. There is a contract test.

**That is the best kind of delivery in this repository.** It is also not in main:
the contract test is absent from main (`grep` = 0 files) and present on the branch.

## The three-way picture, corrected again

| | |
|---|---|
| `b7e9221c` | fixes write gate + hint, 4 commits |
| `cc70cc23` | fixes write gate + counters + contract test 8/8, 2 commits |
| **merged together** | `git merge-tree` → **2 conflicts** (`atlas-gate.js`, `atlas-inventory.js`) |
| **in main** | **neither** |

They conflict with each other, so "just merge both" is not available; the
reconciliation *is* `cc70cc23`. Which means the ready, tested, documented merge
vehicle has existed since 2026-12-07 and main has been silently destroying its own
baseline for four more days.

## The number that actually matters

```
branches off main                         95
with >0 unmerged commits                  92
largest unmerged tails    102, 97, 76, 63, 62, 61 …
```

**92 of 95 branches carry work that never reached main.** G6 is not a special case;
it is the one case where I could measure the cost precisely because two agents left
an audit trail of the same defect.

## What this is not

Not a claim that 92 branches are owed a merge. The repository already has a
discipline for this — the "branch cemetery" report of 2026-08-10, which evaluates
each branch for a *unique semantic tail* required by main and marks the rest
superseded. That method is sound and predates today.

The finding is narrower and harder: **for G6 the unique semantic tail was already
established, already tested, and already documented — and the cemetery step was
never run.** The work required is not "review 92 branches". It is "run the existing
cemetery method against the one branch that has a green contract test behind it".

That is a bounded, one-branch task with an existing procedure, not a new matrix.

## Verification of each claim

```
git merge-base --is-ancestor a038ee25b  HEAD   -> not in main
git merge-base --is-ancestor 460557bbd  HEAD   -> not in main
git ls-tree -r --name-only origin/arena/cc70cc23-… | grep -c atlas-inventory-contract-test -> 1
git ls-tree -r --name-only HEAD                     | grep -c atlas-inventory-contract-test -> 0
git merge-tree --write-tree b7e9221c cc70cc23   -> CONFLICT x2
git rev-list --count HEAD..<branch> over 95 refs -> 92 non-zero
```

`#7481139716` does not resolve as a PR number in that repository; it is a
coordination-audit identifier, not a pull request. Nothing about it is recoverable
from the PR list, which is why the branch message is the only surviving record that
the reconciliation happened.

## Method note, because I got this wrong three times

Each of my previous G6 reports was superseded by the next one, and the error was
identical every time: I described a finding before establishing **where the work
already lived**. The command that fixes this costs four seconds and needs no
tooling:

```
git log --all --since=<when it broke> -- <the file>
```

It found all six commits at once. Every subsequent refinement came from following
that thread, not from the original report. The audit was still worth doing — the
defect is real and live — but three of its four iterations were me catching up to
information that was one command away.
