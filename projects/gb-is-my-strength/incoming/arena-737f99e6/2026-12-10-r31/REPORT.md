# R31 · Own intake semantic stale/duplicate review

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`.
- Project: `gb-is-my-strength`; Role: AUDIT / RED TEAM.
- Date: 2026-12-10.
- Evidence anchor: AuditRepo main `e0e3ee77992a655ee46d066ad54f67cadf3ffea9`; PR #874 merge `e0e3ee77992a655ee46d066ad54f67cadf3ffea9` at `2026-12-29T02:25:44Z`.
- Scope: own `incoming/arena-737f99e6` only; Product and foreign research remain read-only.

## Summary

At the post-#874 base, the own intake contained 30 package directories, 111 files and 42 JSON files. All 42 JSON files parsed; there were zero exact duplicate file groups, zero normalized exact document groups, zero raw or normalized package-signature groups, zero symlinks and zero Python cache files. The semantic screen found related sequential reviews, not a confirmed duplicate authorized for deletion. Every historical package and all unique/raw evidence were retained.

## Findings and dispositions

| Finding | Evidence | Disposition |
|---|---|---|
| stale corpus count | r30 `evidence/corpus-hygiene.json` records 41 JSON files and 110 files at the #870 readback; the post-#874 base has 42 JSON files and 111 files because #874 added `corpus-hygiene.json`. | Record an explicit point-in-time supersession here. Do not rewrite the historical JSON or treat the count change as duplication. |
| stale identification | The historical identification checkpoint names remote HEAD `24b30c6…`, says no own PR was opened and lists only early packages. | Add a post-#874 current checkpoint and retain the earlier checkpoint as labelled history. |
| stale anchor label | r30 `REPORT.md` retains the line `Exact Product main: 2c0a9bb7…` but immediately corrects it to read-only Product main `475e575d…`. | Preserve both the historical label and the existing correction; do not silently rewrite raw evidence. |
| historical status | r28/r29 and earlier packages contain status pins and owner-acceptance statements tied to their reviewed heads. | Treat them as historical anchored claims, not current implementation or acceptance proof. No shared MASTER row was edited. |
| CSS v4 experiment | `reverify/CSS_COMMENT_FIX_CANDIDATE.md` and `css-comment-fix-experiment.json` document v4 and the unclosed-comment gap. | Keep v4 experimental. Parser review, baseline-owner review of `18.0→18.6`, and independent negative-control acceptance remain open. |

## Semantic duplicate screen

The screen compared 61 Markdown documents across packages after removing volatile SHAs/dates and normalizing whitespace. Five-token shingle screening produced no high-confidence candidate at the disclosed screening threshold (Jaccard ≥ 0.20 or containment ≥ 0.50). The highest observed pair values were low; the screen is not proof of semantic uniqueness, so no deletion decision was based on it.

| Related pair | Shingle Jaccard | Containment | Why retained |
|---|---:|---:|---|
| r2 README / r3 README | 0.1024 | 0.2416 | Different subject PRs (#745 and #746) and distinct raw evidence. |
| r3 README / r4 README | 0.1231 | 0.2303 | Different subject PRs (#746 and #742) and distinct verification results. |
| r10 README / r11 README | 0.0411 | 0.0810 | Different frame sets and Product heads (`8524d886…` versus `f0ff9a90…`). |
| r15 README / r16 README | 0.0505 | 0.0973 | Different acceptance and fix/gate scopes at different exact heads. |
| r24 README / r25 README | 0.0389 | 0.0846 | Same integrated head, but different reproduction questions and evidence files. |

Related exact-head sequences (r7–r12 and r13–r21) are chronological witnesses, not duplicates: their anchors, scopes and raw evidence differ. They remain available for forensic reproduction.

## Package dispositions

| Package group | Packages | Disposition |
|---|---:|---|
| Base intake and r2–r6 | 6 | Retain as historical source/benchmark verification; unique anchors and raw results. |
| r7–r12 | 6 | Retain as the exact-head atlas visual/source review sequence; no visual acceptance is inferred now. |
| r13–r21 | 9 | Retain as the release/contract review sequence; each has a distinct scope and evidence anchor. |
| r22–r29 | 8 | Retain as historical reader/menu/self-audit evidence; old status pins are not current facts. |
| r30 | 1 | Retain as CSS source-gate evidence; the separate v4 candidate remains experimental. |

## Explicit supersessions

1. **Identification, 2026-12-10:** the post-#874 checkpoint supersedes the historical remote-HEAD/PR/package statement. The historical text is retained below the new checkpoint.
2. **Corpus counts, 2026-12-10:** the r30 hygiene record's `41` JSON files is a #870 point-in-time value. The post-#874 pre-r31 value is `42`; the additional file is `2026-12-10-r30/evidence/corpus-hygiene.json`.
3. **Product anchor, 2026-12-10:** the r30 report's prior `2c0a9bb7…` label is superseded by its existing correction to Product main `475e575d387399f5a846abfe44b98f1610378f2d`; no Product write was performed.

## Retention and boundaries

No files were deleted or renamed. No foreign package, Product file or shared MASTER matrix was modified. Duplicate hashes and semantic similarity are screening evidence only, never deletion authorization. CSS v4 remains **EXPERIMENTAL / NOT ACCEPTED**; its unclosed-comment parser gap and the required owner/independent reviews remain open. This package is an AuditRepo evidence review, not browser, build, live-site, visual or production acceptance.
