# CI has never run on this branch, and that is by design

## The measurement

Read from `gh` (§5: "gh output is authoritative for refs"), not inferred:

```
commits/e211cf13/check-runs   total_count = 0     <- my branch HEAD
commits/bed4df4a/check-runs   total_count = 2     <- main HEAD
commits/f7d8b98c/check-runs   total_count = 4     <- an older main commit
```

And the trigger, from `.github/workflows/auditrepo-validate.yml`:

```yaml
on:
  push:
    branches: [main]
  pull_request:
```

## So what

This branch pushes are `push` events on a non-`main` branch, which matches
neither trigger. It ran zero checks — not failed, not skipped, never started.
The absence was never a signal that anything was wrong; it is the shape of the
trigger.

**Every "validate_audit_repo.py: PASS, exit 0" in this session's receipts is a
local run.** That was true, and I only started saying it out loud in the last
turn. The gate result itself is real: the script exits 0 on the extracted tree,
unpiped. But it carries no CI weight, because there is no CI run behind it, and
there cannot be one on this branch.

## Why this matters more than it sounds

The pattern in this session has been: measure locally, report confidently, and
be corrected later by a check I had not run. A branch that never enters CI is a
branch where every such correction has to be invented rather than delivered by a
workflow. The repository's own §5 anticipates this — "distinguish unavailable
evidence from a confirmed failed check" — and my receipts did not.

## What would change it

A `pull_request` event. Opening a PR against `main` would run
`auditrepo-validate.yml` on this branch and produce check runs. §5 forbids
opening a *replacement* PR for a merged one automatically — that decision is the
owner's — so I have not opened one. **This is the concrete thing that is missing
from the handoff, and it is one owner decision away.**

## The check that corrects this file

I wrote the section above and then re-read my own claim before reporting it. It
said CI «never ran», and that is false for the branch's history:

```
PR #693 (head dfdf20ed, MERGED) -> 2 checks
  validate:  SUCCESS
  preflight: SUCCESS
```

So CI *did* run on this branch, on 2026-12-09, while the PR was open — and it
passed. What is true is narrower: **CI has not run since the PR merged**, because
merging removed the `pull_request` trigger and left only `push: branches: [main]`,
which this branch never matches.

That distinction matters more than the original claim. «CI never ran» reads as a
neglected branch. «CI ran and passed on the work that shipped, and has been dark
since» reads as what it is: the only work CI ever blessed is the 89-PASS package
at `dfdf20ed`, and everything after it — §CN102–§CN105 and today's three gate
fixes — has no CI behind it at all.

I left this section in the file rather than quietly rewriting the one above,
because the correction is the more useful fact and it only exists because the
first version was checked.

## Verified, for the record

Re-ran the gate unpiped on the extracted tree, no `.git`, at HEAD:

```
python3 scripts/validate_audit_repo.py   ->   AUDITREPO VALIDATION: PASS   exit=0
```

Local, honest, and correctly labelled this time.
