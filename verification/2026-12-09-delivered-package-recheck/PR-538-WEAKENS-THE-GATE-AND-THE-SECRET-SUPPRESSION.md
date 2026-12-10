# PR #538 removes a validator guard and drops 33 of 40 secret-scan suppressions

## Checked because #613 and #608 both turned out to undo completed work

Four open PRs are `DIRTY`. After finding that #613 would re-introduce an
anonymized Drive locator and #608 would delete two protocol clauses, I checked
the remaining two the same way. #544 conflicts only in `README.md`. #538 is the
finding.

## 1. It removes a validator guard that main still has

`scripts/validate_audit_repo.py`, `+8/−18`. The deleted block refuses to run when
an explicitly supplied changed-paths file is missing or unreadable:

> An explicitly supplied but unavailable scope is not an empty diff. Preserve the
> no-manifest legacy mode, but never silently downgrade an attempted
> changed-intake admission to the legacy rules.

```
main still contains that guard:  yes
#538's version contains it:      no
```

It also drops `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md` from the root allowlist,
which would make that file fail validation the moment anyone edits it — including
#733, which edits exactly that file right now.

**The guard being removed is the one against silent downgrade.** Without it, a
typo in the changed-paths filename turns a scoped admission check into the weaker
legacy rules, silently. That is the failure mode the comment names, deleted along
with the code.

## 2. `.gitleaksignore` goes from 40 suppressions to 7

| | entries |
|---|---|
| `main` | **40** |
| PR #538 | **7** |

Set difference: **33 fingerprints present in main are absent from the PR; zero are
added.** So this is purely a reduction of what is suppressed, and only 5 distinct
paths are involved — meaning the PR keeps 7 of what appear to be the same family
and silently drops the rest.

All five paths still exist in `main`. Whether each remaining fingerprint is a
genuine false positive or a real secret is not something I can settle from the
files; gitleaks would have to run. What I can say is narrower and still material:
**the PR removes 33 suppressions that main relies on, and gives no replacement
disposition for them.** If any of those is a true positive, the next secret-scan
run starts failing on a PR that claims to be a documentation change.

## 3. What I am not claiming

I am not saying the 33 are secrets. The PR's own added comment describes `PREFS_KEY`
as "an inert browser localStorage preference ID, not a credential", and that
reasoning may well extend to the rest. **A suppression list is a ledger of
decisions; deleting rows from it without recording why is the defect, not the
presence or absence of the secrets themselves.**

Same shape as #613: a stale branch, a two-dot diff, and deletions that look like
housekeeping. Same remedy — close as superseded, or rebase and restore.

**Recommendation:** do not merge #538 as it stands. If the intent is to tidy the
suppression ledger, do it as a rebase that keeps all 40 rows and annotates them,
and keep the validator guard.
