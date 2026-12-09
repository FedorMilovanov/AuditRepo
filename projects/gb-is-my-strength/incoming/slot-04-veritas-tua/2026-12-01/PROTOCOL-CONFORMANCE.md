# Protocol conformance — what this package did and did not follow

Written while re-reading the repository instructions *after* PR #693 merged,
rather than before writing the package. That ordering is itself the finding.

## 1. Status labels — required, and absent

`MULTI_WITNESS_VERIFICATION_PROTOCOL.md` ends with a section titled **Required
report labels**:

> `verified-source`, `verified-build`, `verified-artifact`, `verified-browser`,
> `verified-live`, `verified-lifecycle`, `current-confirmed-for-work`,
> `necessary-improvement`, `systemic-root`, `audit-drift`, `wrong-build`,
> `stale`, `invalid` … `owner-decision`

Measured in this package (`REPORT.md`, `HANDOFF.md`, `DELIVERY.md`):

| label | occurrences |
|---|---|
| `verified-source` … `verified-lifecycle` | **0** |
| `current-confirmed-for-work`, `necessary-improvement` | **0** |
| `systemic-root`, `audit-drift`, `wrong-build` | **0** |
| `owner-decision` | **0** |

Thirteen of fifteen are zero. The repository does use them — `git grep` over
`projects/gb-is-my-strength` on `main` finds `verified-source` 411 times,
`owner-decision` 60, `audit-drift` 44, `verified-live` 26 — so this is not a
dead convention, it is a convention this package skipped.

**Why it matters, concretely.** Without a label, a reader cannot tell whether a
number was measured on the live product (`verified-live`), read from source
(`verified-source`), or is the package auditing itself (`audit-drift`). This
package contains all three kinds, and distinguishes them only in prose:

| finding | what kind of evidence it is | label it should have carried |
|---|---|---|
| §AM closed — 91 of 91 piped blocks carry `pipefail` | measured on a clone of live `main` | `verified-live` |
| §CN 239 orphans of 2943 (anchor) / 2953 (live) | same | `verified-live` |
| §BS alive — the `updated` slot carries the publication date | measured on live `main` | `verified-live` |
| gate 63 `control A : BROKEN` | **this package's own instrument is broken** | `audit-drift` |
| §CN104 «70+ commits» against 293 | the package's own claim had rotted | `audit-drift` |
| gate 63 demands «exactly one map» where there are three | evidence sufficient, decision is not mine | `owner-decision` |
| §CN105 four layers of green over one BROKEN | one mechanism, many symptoms | `systemic-root` |

The labels are supplied above as a mapping, not retrofitted into the prose of
sections already written: editing finished sections to insert tokens would
change what those sections measured, and the protocol's own rule is to correct
with a new explicit entry rather than rewrite older ones.

## 2. Merge resolution — right outcome, missing record

`CONCURRENT_EDIT_PROTOCOL` §6 says a real conflict is resolved by *"selecting
one verifier disposition or recording an unresolved conflict"* and §8 warns
against *"broad take ours/theirs replacement"*.

My merge `94b8b5f` resolved five files to HEAD. Checked afterwards: only
superseded numbers were dropped (`90` → `93` PASS, `108` → `111` `.py`,
`178` → `181` sections), so the outcome was correct and the other side lost
nothing that was still true.

What is missing is the **record**. The choice lives in a commit message, which
is not a verifier document, and §6 asks for the disposition to be recorded
where a reviewer looks. This note is that record, written after the fact:

> **Disposition:** `94b8b5f` took HEAD for `DELIVERY.md`, `HANDOFF.md`,
> `MUTATIONS.md`, `REPORT.md`, `WORK_QUEUE.md` and took the origin copy of
> `verify-all.sh` plus a re-added gate 89 block. Justification: the origin side
> was the same documents taken *before* §CN103 existed, so no origin line was
> removed except ones §CN103 had already superseded. No finding was overwritten
> and no evidence package was dropped.

## 3. What this note is not

It is not a new process, not a second MASTER, and not a request to re-open the
merged PR. It is the handoff that the instruction asks for when work is
finished but not delivered: state the remainder, state the blocker, state the
owner-sensitive choices, and let the owner decide.
