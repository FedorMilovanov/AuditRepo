# One broken gate, two independent fixes, six commits, no merge

Measured on `gb-is-my-strength` at `05c111b2f`, 94 remote branches scanned.

## The failure mode is not "nobody noticed"

I previously reported the G6 baseline defect as an unimplemented claim, then
corrected it to "the fix exists on an abandoned branch". Both readings were too
narrow. Searching by **file** across every ref instead of by commit SHA gives the
full picture in one command:

```
git log --all --since=2026-12-01 -- scripts/atlas-inventory.js
```

Six commits, on **two independent branches**, none of them in main:

| branch | commits | earliest |
|---|---|---|
| `arena/b7e9221c-gb-is-my-strength` | 4 | 2026-12-06 14:09 |
| `arena/cc70cc23-gb-is-my-strength` | 2 | 2026-12-07 13:41 |

`b7e9221c` fixes the write gate and the misleading hint. `cc70cc23` does the same
job again under a different title — `feat(g6): read-only default + explicit
--write` — plus a missing-counter guard. **Two agents diagnosed the same defect
within 31 hours of each other, each wrote a correct fix, and neither reached main.**

## Why my method failed, precisely

I searched by SHA. That only works if you already know the commit, which is
exactly what a newcomer does not. The file-based search is the one that answers
"has this been dealt with?" and it took one command and four seconds.

This is the same error three times in one session: I published a finding before
establishing whether the repository already held the answer. The cost is not
hypothetical — my second report would have sent a third agent to write a third
fix for a gate that already had two.

## The measurable statement

Main's `scripts/atlas-inventory.js` still rewrites its baseline on a bare run, so
`--check` goes green after one invocation. Two branches fix it. Neither is merged.
The defect has been live and silent since at least 2026-12-06.

## What would have caught this, in one line

Not a matrix, not a process document. A single question asked before diagnosing
any red gate:

```
git log --all --since=<when it broke> -- <the file>
```

That is the whole check. It requires no tooling, no owner decision and no new file
in the repository. What it requires is doing it **before** writing a report, which
I did not do, and which is why this delivery exists at all.

## Re-confirmed on today's product HEAD

The product moved while I was working (`a4de36d9a` → `05c111b2f`). Re-ran the
destructive sequence against the new HEAD so the finding is not stale:

```
HEAD 05c111b2f  baseline before  bb8af769…
                node scripts/atlas-inventory.js   (no flags)
                baseline after   540995102d…      <- REWRITTEN
                node scripts/atlas-inventory.js --check
                ✅ контент-паритет соблюдён        exit 0  <- STILL GREEN
```

Still destructive, still silent, on a HEAD newer than both fixes. The defect is
not a leftover someone forgot to close — it is being actively re-shipped.
