# Independent peer-PR readback — Fakel-8 / slot 8

**Check date:** 2026-12-01 UTC. This is a bounded evidence/packaging review, not a submitted GitHub review.

## AuditRepo PR #606 — «Климент IV», revision 10

- PR: [#606](https://github.com/FedorMilovanov/AuditRepo/pull/606)
- State: open; base `f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8`; exact reviewed head `9e403b8db4e243d5b44deb79ebda49ca560817cc`; PR title says revision 10, updated 2026-12-01 16:33:55 UTC.
- Six changed paths, all under `projects/gb-is-my-strength/incoming/clement-04/2026-12-01/`: `REPORT.md`, `article-like-census-and-groups.json`, `lang-of-parts-census.json`, `reading-time-census.json`, `russyn-corpus-mixed-script.json`, `scripture-and-copy-findings.jsonl`. The head now differs from `7f07adf…` previously checked, so this assessment is based on the current head.
- The exact report and JSON/JSONL evidence were retrieved from this head. No Product files were changed. PR showed no review objects or comments when queried; no vote/comment was posted by this pass.

### Reproducible report/evidence differences

| ID | `REPORT.md` says | Current attached evidence says | Assessment |
|---|---|---|---|
| C4-07, reading time | Summary table: **15** routes, 60.1–219.0 words/minute, ×3.6. §5.2 repeats min/max and gives median 99.4. | `reading-time-census.json` has **16** rows, min 60.1, max 232.5, spread 3.87. `/journal/dossiers/g3/` is 2,558 words / 11 min = 232.5; `/nagornaya/chast-4/` is 5,475 / 25 = 219.0. From the 16 listed rates the arithmetic median is 99.65 (≈99.7), not 99.4. | Reconcile the report’s numerator/range/median with the evidence. This is an internal report/evidence mismatch, not a Product remeasurement by this reviewer. |
| C4-08, `lang` census | Table says **8** routes and lists seven untagged counts; §6 says 8 affected routes, **229** runs and **153** untagged. | `lang-of-parts-census.json` has **9 route rows**, `total_runs=223`, `total_untagged=156`; seven rows have untagged runs (119, 26, 5, 3, 1, 1, 1), while two are fully tagged (12/12 and 4/4). | Align both the number of rows/affected routes and totals. Evidence’s 223/156 sums from its rows; the report’s 229/153 does not match this attached artifact. |
| C4-03d, 1 Cor. 6:19–20 | §5.2 explains the dropped clause and expressly calls it **P3, not P2**. | `scripture-and-copy-findings.jsonl` record `C4-03d` gives priority **P2**. | Choose and document one priority rationale; the report’s general C4-03 P2 label does not resolve the per-record P2/P3 disagreement. |
| C4-03e, Rom. 10:9 self-retraction | The report says the Roman 10:9 item was withdrawn after self-check. | Evidence retains `C4-03e` as `FAIL / DEFECT / P3` and also includes `C4-03-RETRACTED` as `N/A / FALSE POSITIVE`. | Mark the old record superseded/retracted or remove it from the active count; preserve a single unambiguous status. The later addition `C4-03-5th` (John 14:26) is separately represented. |

The discrepancy is now localized at revision 10: the report’s chronology explicitly says it removed one item and later added John 14:26, but one stale active JSONL row still represents Rom. 10:9 as a defect. These inconsistencies should be resolved before quoting the counts or relying on priority totals. No finding here asserts whether any Product text is substantively correct or incorrect; it evaluates coherence between this PR’s report and evidence.

## Research PR #643 — «Баптист» №27

- PR: [Research #643](https://github.com/FedorMilovanov/Research/pull/643)
- State: open; PR base commit `4da3117def383b45084ccd262a03074b53469deb`; head `12fd63727fe253d17652e0be6c563dee202926b7`.
- Current Research `main` checked at `893760cff13bd7371df222d279bd53fd1c494319`; compare result: **18 ahead / 2 behind** (diverged). Two changed files are `100-ch08-periodical-acquisition-and-page-control-2026-09-06.md` and `101-ch08-print-republic-qa-resolutions-2026-09-06.md`.
- The diff adds selected-page visual readbacks for other periodicals and, for №27, makes a useful hierarchy correction: it identifies what a digital object’s OCR contains, attributes the seizure claim to the modern archive’s editors, and states that the printed original and court decision remain unchecked.

### Bounded evaluation of the №27 claim

The safe proposed sentence in the current QA document is:

> «В доступном распознанном тексте цифрового объекта журнала „Баптист“ №27 от 29 июня 1911 года читается автобиография Фёдора Носкова. Составители современного архива связывают изъятие номера с этой статьёй. Печатный оригинал и судебное решение ещё предстоит проверить.»

This wording appropriately separates three layers: OCR text, an attribution by modern editors, and missing primary/legal evidence. Our own partial reading of Internet Archive OCR chunks 0–5 is compatible with the narrow statement that a Noskov text appears in the digital object, but does not validate the images, printed pagination, source provenance, confiscation causality, or court narrative. The PR’s explicit HOLD on exact court date, statutory article, closed proceeding, acquittal wording and seizure/destroy wording should remain in force. Do not shorten the attributed sentence to “№27 was confiscated because it contained the article.”

This pass did not independently open every image, file or referenced archive record in the Research diff, nor adjudicate publication rights. It is a scoped check of the current PR’s claim boundaries, not a full scholarly review. The PR is methodologically careful on the central №27 attribution, but the two-commit divergence should be reconciled before a merge decision.

## Non-actions

No comments, approvals, change requests, merges, cherry-picks or edits were made in #606 or #643. This file is the audit record; it is not a GitHub review submission.