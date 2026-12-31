# Editorial Wave 1 — quality triage and disposition

**Date:** 2026-12-23  
**Agent branch reviewed:** `arena/f2bcb980-auditrepo`  
**Agent branch HEAD:** `696b445b2a84815bce406b130a4327e3515bac38`  
**Agent PR:** [#763](https://github.com/FedorMilovanov/AuditRepo/pull/763)  
**Input report:** `Вставленный текст(20261223-153952).txt`, 302 lines / 47,980 UTF-8 bytes  
**Input SHA-256:** `4fcd5e91d8b7cbd4f3c195b6cfb9d4e8a49165648d5ef1797a071e22c35c06b5`

## Executive disposition

The report contains useful observations and several potentially important editorial findings. It is **not yet a current, independently reproducible audit package** and must not be treated as an approved repair backlog.

The right next step is a bounded current-head re-verification, followed by project-owned evidence records. Do not copy its entire table into either active MASTER matrix. The existing AuditRepo model already separates raw intake, verification synthesis, current engineering MASTER, optional WORK_QUEUE, program completion, and closure history.

## Quality assessment

| Dimension | Assessment | Reason / required correction |
|---|---|---|
| Scope inventory | PARTIAL | TLP counts 16 profiles + 24 essay files; GB counts 108 routes + 71 MDX + 45 pilot directories. The report does not include a reproducible inventory manifest, command, file list, or per-surface coverage receipt. |
| Deep sample | PARTIAL | Eight materials are deeply discussed, but the selection rule and coverage denominator are not defined. Broad scan is not equivalent to deep audit of every route/file. |
| Source anchoring | INSUFFICIENT | TLP anchor `941d945d7af3b004128d1768d016f9d85b7ab73f` and GB anchor `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef` are historical snapshots. Current source main, current PR ownership, and current live applicability are not established in the report. |
| Reproducibility | INSUFFICIENT | Several findings cite direct file reading or a Python counter but provide no committed script/output, line-range manifest, or artifact hash. |
| External-source proof | MIXED | Some academic locators are named, but several claims explicitly remain “URL/page to verify”; recommendations sometimes precede source-level confirmation. |
| Classification | NEEDS REWORK | A/B/C/D/E mixes epistemic confidence, defect status, and recommendation type. “A fact”, “D suggestion”, and “E defect” are not mutually exclusive states. |
| Duplicate control | PARTIAL | The same content can exist in MDX and a live Astro pilot. The report sometimes counts both as independent occurrences (e.g. 63 + 63) without first proving whether they are separate reader-facing copies. |
| Actionability | PARTIAL | Proposed edits are often detailed, but they are not consistently separated from verified observations, owner decisions, or unverified bibliographic work. |
| Portfolio separation | WEAK | TLP and GB are combined in one report and one cross-project defect table. Findings need to live under their own project evidence authorities. |
| Matrix discipline | NOT SATISFIED | The report says “audit complete, waiting for edits” but does not establish current admission, owner, duplication check, or a verified current root. It must not be copied wholesale into MASTER. |

## Finding-by-finding disposition

All eight deep-audit items are retained as **historical candidates requiring current re-witness**, not as current verified defects.

| Item | Project | Candidate | Initial disposition |
|---|---|---|---|
| 1 | TLP | Fet, `fetSiyalaNochEssay.ts`: Suno production metadata in reader-facing copy; poem/reflection/source apparatus | Recheck current source and publication contract. Separate clear internal-metadata leak from optional theological/editorial choices. |
| 2 | TLP | Yesenin, `yeseninKutezhi.ts`: internal Research URL, poem transcription/attribution, source quality | High-value candidate. Verify exact live/exported owner file, canonical edition and exact lines before promotion. |
| 3 | TLP | Brik/Makovsky: declared Bible references not actually discussed; source mismatch | Recheck both the live visual owner and source registry; avoid treating a proposed reflection as an already-required engineering defect. |
| 4 | TLP | Gumilev/Tsvetaeva profiles: internal Drive note, poem truncation, biographical wording, missing testimonies, weak locators | Split into independent claims; historical fact and editorial completeness require different sources and decisions. |
| 5 | GB | Gill part 4: visible part numbering vs slug/navigation, unexplained `[21; 12]`, split bibliography | Existing GB editorial evidence already discusses Gill III/IV slug numbering (AQ-10). Crosswalk before creating any new work item; permalink changes require owner/SEO decision. |
| 6 | GB | 1 Peter 4:5–6 article: missing required source section and outline-like prose | Check current live source owner and editorial charter. Bibliography and prose quality are separate claims. |
| 7 | GB | Krajne article: source apparatus, 63 “не X, а Y” patterns, Wayback locator, missing citations | Existing GB editorial corpus already covers prose metrics and citation/source quality. Raw counts alone are not defects; verify exact reader-facing owner and sample. |
| 8 | GB | Baptist 1884 article: calendar style, bibliography completeness, author-card | Mostly editorial completeness. Confirm current source and owner standard; do not promote as engineering bug without a concrete functional failure. |

The broad radar observations (weak links, empty `poems` / `testimonies`, repeated rhetorical patterns, MDX-vs-Astro ownership) remain **candidate signals**, not admitted rows. They require a separate population manifest and bounded validation.

## Existing AuditRepo authority — do not duplicate

- GB current engineering work: `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md`.
- GB optional ideas: `projects/gb-is-my-strength/WORK_QUEUE.md`.
- GB program completion: `projects/gb-is-my-strength/PROGRAM_CLOSURE_MATRIX.md`.
- GB editorial evidence index E0–E7: `projects/gb-is-my-strength/verification/2026-11-11-editorial-evidence-decision-index.md`. This already crosswalks Gill slug numbering, prose metrics, Research/publication leakage and source apparatus. New Wave 1 findings must be deduplicated against it.
- TLP current engineering work: `projects/the-legendary-poet/verified/MASTER_BUG_MATRIX.md`.
- TLP closure history: `projects/the-legendary-poet/verified/CLOSURE_LEDGER.md`.
- TLP optional work: `projects/the-legendary-poet/WORK_QUEUE.md`.

**No MASTER, WORK_QUEUE, PROGRAM_CLOSURE_MATRIX, or CLOSURE_LEDGER rows were changed by this triage.** That is intentional: current applicability and duplicate ownership have not yet been established.

## Required next wave

1. Re-read current TLP and GB `main`, open Product PRs, and identify the actual live source owner for each of the eight selected items. Record exact full SHAs.
2. Build a machine-readable inventory for the broad scan: exact file paths, file counts, duplicate/derived render owners, and scan command/script. Do not call it a full audit without coverage receipts.
3. Reverify one candidate at a time against the current owner file. Include exact line ranges and a minimal excerpt; for historical claims include the primary edition/page or authoritative archive locator.
4. Separate the finding into: observation; evidence; interpretation; severity; confidence; current applicability; duplicate/crosswalk; owner; recommended action.
5. For prose/style observations, show the complete relevant section and explain the reader consequence. Do not use raw “не X, а Y” counts as a proxy for AI authorship or as automatic defect severity.
6. Only add a row to a project's MASTER when a current necessary engineering defect/root or owner decision is verified and admitted under that project's rules. Put optional editorial ideas in that project's WORK_QUEUE; program-wide editorial completion belongs in the existing program roadmap. Preserve detailed evidence under the correct project.
7. Append a compact closure-ledger entry only when a meaningful disposition is reached. Never mark a finding fixed merely because it was handed to MAX or mentioned in a PR.
8. Keep Product repositories READ-ONLY unless a separate explicit Product-writing mandate exists. Do not change release state or owner HOLDs.

## Agent execution disposition

The branch `arena/f2bcb980-auditrepo` currently points to `696b445b2a84815bce406b130a4327e3515bac38`; compare against AuditRepo main reports **12 commits ahead / 148 behind**, with PR #763 open and reported non-mergeable at review time. Do not use that stale branch as the base for this editorial-triage package or merge it as a side effect. Its existing Spatial Atlas work is a separate scope and must remain intact.

The uploaded Wave 1 report is preserved as the original conversation attachment; its SHA-256 is recorded above. This triage is a structured disposition, not a claim that the underlying eight findings have been independently reverified.
