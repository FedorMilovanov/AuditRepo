# PR #613 is an open PR whose merge would undo a completed anonymization

## The state

`gh pr view 613` says `OPEN`, `CONFLICTING/DIRTY`, head `arena/d27f8683-auditrepo`.
`main` already carries the whole directory `projects/gb-is-my-strength/incoming/
arena-agent/2026-12-01/`, squashed in as `3e930a66` — whose message is
"Integrate anonymized Wave 8 research intake and narrow instrument guidance
(**#613**)".

## What the comparison shows

14 paths on each side. **10 are byte-identical.** The 4 that differ are exactly
the 4 that conflict:

```
README.md
REPORT.md
artifacts/measure-output.json
comments/comment-on-GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK.md
```

The difference is not newer work. It is anonymization. `main`'s README carries a
dated header:

> one unconfirmed-access Drive resource locator is replaced consistently by
> `redacted:drive-resource-01` in three files (11 occurrences, 9 artifact hrefs:
> 8 hidden / 1 visible)

Counted directly:

| | live `drive.google.com/file/d/…` locators |
|---|---|
| `main`, this directory | **0** |
| PR #613 | **11** |

## So what

**Closing #613 loses nothing** — all 14 paths exist in main, 10 identical and 4
superseded. **Merging it would put 11 live locators back.** The merge conflict is
not an obstacle to it landing; it is the only thing currently preventing the
undo.

This is worth saying plainly because the standard reading of `CONFLICTING/DIRTY`
is "needs a rebase". Here a rebase is precisely the harmful action, and the
correct one is to close the PR as superseded.

## Checked, and deliberately not reported as a finding

`main` holds 6 more `drive.google.com/file/d/` locators elsewhere —
`PROGRAM_CLOSURE_MATRIX.md`, `arena-baptisty-1971-witnesses/…` (2 files),
`arena-incompleteness-auditor/2026-09-30/REPORT.md`. I was about to report them
as the same class and then read the sentence around one:

> A public Drive appendix object `…/d/1bx53ua…/view` was accessible to an
> unauthenticated page fetch

That is a **confirmed public access**, recorded as evidence — the opposite of the
#613 case, where the label itself said public access was *not* confirmed. Same
URL shape, opposite evidential status. Reporting all six as a leak would have been
wrong, and the difference is only visible by reading the claim next to the link,
which is exactly what a locator-based scan cannot do.
