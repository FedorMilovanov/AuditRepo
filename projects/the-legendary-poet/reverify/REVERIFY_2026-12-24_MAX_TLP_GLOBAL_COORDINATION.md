# REVERIFY — MAX TLP Global Coordination
**Date:** 2026-12-24  
**Scope:** TheLegendaryPoet repository, linked Research/AuditRepo/PromptRepo state, Arena/Remote Desktop evidence, Borodino festival packet, music/video provenance.  
**Purpose:** Preserve one evidence-based checkpoint for the new MAX TLP assignment. This is not a second bug matrix and does not certify the whole project.

## 1. Repository snapshot

- Main repository: [TheLegendaryPoet](https://github.com/FedorMilovanov/TheLegendaryPoet)
- Main HEAD at checkpoint: `267d40f66cb54ec7e9374cb7e34d9604f9c83ee6` (includes PR #730).
- Open PRs: 24; remote branches: 90.
- Supporting repositories inspected: [PromptRepo](https://github.com/FedorMilovanov/PromptRepo), [AuditRepo](https://github.com/FedorMilovanov/AuditRepo), [Research](https://github.com/FedorMilovanov/Research), [arena-local-bridge](https://github.com/FedorMilovanov/arena-local-bridge).
- Repository search for `TheLegendaryPoet` and `The Legendary Poet` found no additional TLP-named repository.
- PromptRepo currently exposes only its three root-level general instruction files; no TLP-specific MAX/Reader/video/Suno instruction pack was found there. No new PromptRepo instructions were created.
- The active TLP project instructions are in TheLegendaryPoet's own `AGENTS.md`, `docs/`, and `suno/` trees. Existing owner decisions remain authoritative.

## 2. Completed integration

### PR #730 — PROMO production protocol
- [PR #730](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/730) was reviewed as a one-file documentation change.
- CI, Project Contracts, Site Route Integrity, Brand Deep Reference and Motion Audit, and Merge Certification passed. The Merge Certification correctly treated the change as documentation-only; Browser QA was not a required gate for this diff.
- Squash-merged with expected head SHA.
- Merge commit: `267d40f66cb54ec7e9374cb7e34d9604f9c83ee6`.
- Post-merge verification confirmed `suno/clips/PROMO.md` on main contains the new reserve-frame rule.
- This is the only TLP integration performed in this audit wave. No production media, visual references, or released assets were changed.

## 3. Current TLP PR and agent matrix

| Lane / PR | Evidence at checkpoint | Status | Required next action |
|---|---|---|---|
| Reader exact-passage donor — [#595](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/595) | Draft; 15 ahead/113 behind, 105 files. Latest owner note retains NO-GO: an earlier identical paragraph can make the unchanged address silently resolve to the wrong occurrence; eight conflict paths with #592 were previously recorded. | BLOCKED / HISTORICAL DONOR | Do not merge or cherry-pick unchanged. Any revival needs a small current-main design with stable occurrence identity or fail-closed ambiguity handling and insertion-before-selection regression. |
| Citation identity — [#676](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/676) | Draft; 12 ahead/1 behind, nine files against checkpoint main. The old PR-body ahead/behind figures are stale. Exact-head full tests and independent source/editorial acceptance are still absent; discovery manifest must be regenerated on the final composed tree. | WAITING / ACCEPTANCE HOLD | Keep Draft. Reconcile the one-commit drift, run exact-head CI and source/editorial checks; do not merge on local semantic review alone. |
| Visual realism donor — [#683](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/683) | 3 ahead/66 behind, one file. Its 55-line visual-realism section is already present in main through corrected successor #709. Original PR is intentionally preserved for Arena-session continuity. | COMPLETED / SUPERSEDED | Do not merge or close this donor; use the already-integrated #709 payload. |
| Arena peer-policy donor — [#693](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/693) | 4 ahead/63 behind, one file. Corrected policy is already present in main through #711; unsupported universal role/count/budget claims from the original donor were deliberately rejected. Original PR is preserved for Arena-session continuity. | COMPLETED / SUPERSEDED | Do not merge or close this donor; use current-main #711 policy. |
| Historical source review — [#678](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/678) | Draft; 39 ahead/66 behind, 35 files against checkpoint main. Research/source material remains a candidate, not an accepted production release. | WAITING / SOURCE HOLD | Preserve; no merge or publication until exact source review, owner acceptance and current-main reconciliation. |
| Reader immersive exit — [#736](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/736) | Head `68780460`; two Manual Browser QA failures on immersive exit/overlay teardown. A focused coordinator comment was posted with a three-way isolation request. No response or new commit observed at checkpoint. | ACTIVE_UNCONFIRMED | Existing writer to isolate shared exit handler vs dialog teardown vs test fixture; make the smallest fix; rerun exact-head Chromium/WebKit/mobile checks and Merge Certification. |
| Reader mini-player/route chrome — [#734](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/734) | Head `1ebc74ce`; two iPhone Safari failures: explicit immersive invoker restoration and hidden route chrome after navigation. A focused coordinator comment was posted. No response or new commit observed at checkpoint. | ACTIVE_UNCONFIRMED | Existing writer to trace teardown and trusted-scroll restoration separately; prove both regressions fixed on exact HEAD. |
| Telegram delivery/retry — [#735](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/735) | Head `36f633b`; Manual Browser QA reached 5/5 PASS on attempt 3, but Merge Certification remains FAIL. Independent review identified missing proof for delayed acknowledgement after the retry window and an untested 15-second lock timeout. Review comment posted. | COMPLETED_PENDING_ACCEPTANCE | Add deterministic delayed-ACK and lock-timeout tests; obtain a fresh exact-head Merge Certification pass. Do not merge on Browser QA alone. |
| Deploy workflow dependency — [#733](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/733) | One workflow-file change; Merge Certification passed, but Manual Browser QA reported a Reader immersive-dialog failure. | BLOCKED_PENDING_REVIEW | Keep separate from Reader fixes; determine whether the failure is baseline/flaky and respect the repository's certification result. No merge performed. |
| Mayakovsky visual instructions — [#724](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/724) and [#731](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/731) | Both are non-draft documentation PRs based on the same older main SHA (each is now one commit behind checkpoint main: #724 is 4 ahead/1 behind; #731 is 6 ahead/1 behind) and both modify `suno/clips/projects/mayakovsky-elka-budet.md`. #724 contains the 15-Dec checkpoint; #731 adds a 17-Dec top section but retains stale lower checkpoint details. | BLOCKED_BY_RECONCILIATION | Combine the 15-Dec and 17-Dec updates into one consistent canonical file before either merge. Do not merge both independently. |
| WebKit diagnostic lifecycle — [#729](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/729) | Draft; 11 ahead/1 behind, 23 files against checkpoint main; last updated 17-Dec. | WAITING | Keep Draft until full browser/runtime acceptance and owner decision. Do not treat diagnostic harness work as a product fix. |
| SEO MAX — [issue #630](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/630), [PR #633](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/633) | W99 update on 24-Dec; PR #633 is Draft, 42 ahead/82 behind, 46 changed paths against current checkpoint main. Recent issue activity exists; no independent live agent heartbeat was confirmed. | ACTIVE_UNCONFIRMED | Preserve the existing SEO lane; do not create a duplicate performance task or take over its branch. |
| Suno repair — [PR #697](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/697) | 5 ahead/62 behind, four files; documentation changes; no current exact-main acceptance evidence. | STALE / REASSESS | Do not merge. Reassess only if the existing owner still needs the unique content. |
| Fet production — [issue #642](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/642), [PR #727](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/727), [PR #628](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/628) | Owner hold remains on final text/audio/rights. #727 is a Draft metadata candidate with 31 fixtures and 27 manual reconciliations; #628 is Draft, 11 ahead/100 behind, 24 files. | BLOCKED | No publication, regeneration, or asset replacement until owner-approved text, source, audio, metadata and rights are reconciled. |
| Editorial chronology/crosslink — [PR #672](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/672), [PR #669](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/669) | PR #672 explicitly lacks owner acceptance; #669's destination media was not independently verified in this audit. | COMPLETED_PENDING_ACCEPTANCE | Preserve as candidates; do not merge until content and destination are independently checked and owner acceptance is recorded. |

### Orphan Arena branches
- `arena/32c8780c`: 2 ahead/61 behind, no open PR or matching issue found. Contains a Mayakovsky image-search candidate ledger with a private Drive identifier. Preserve as evidence; do not merge or copy private identifiers into public files.
- `arena/67623931`: 8 ahead/371 behind, no open PR or matching issue found. Contains older Suno instructions superseded by current mainline documentation. Preserve; do not merge.
- `arena/af099439`: 0 ahead/61 behind; no unique commits relative to the observed main base. Stale; do not delete without a separate retention decision.
- No branch was deleted or force-updated.

## 4. Research — Borodino corpus

- The current Research main at checkpoint was `3402b737ed4e2da98ba0965cbc725ef17bb82475`.
- The TLP-relevant corpus remains in [Research PR #651](https://github.com/FedorMilovanov/Research/pull/651), branch `research/borodino-literary-history-20261203`, head `d89257db4a9caa3ff275d6bd8cf47f59dc456512`.
- Relative to current Research main, the branch is 49 commits ahead and 41 behind, with a three-file unique delta (`SELF_PLAN.md`, `SOURCE_REGISTER.md`, `VISUAL_ATLAS.svg`). The 17 paths changed on current main since the common ancestor do not overlap those three paths. Raw PR metadata still reports a larger file count because its recorded base is stale.
- Three current-head workflow checks passed. The PR is not merged and its content remains research-only; source ownership, original binary custody and publication rights are not established.
- The older Research anchor `678e2f` is not current main. Do not treat it as the current corpus.
- The existing Research writer should reconcile the 41-commit main drift and continue the already assigned BR-FR intake/reader-fragment work. No competing write was made to Research.

## 5. Borodino — festival packet and source provenance

### Festival
- [TLP issue #677](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/677) received a dated MAX TLP audit comment on 24-Dec.
- The current official 2027 form: https://poetryfilmtage.de/wp-content/uploads/2026/08/WeimarPoetryFilmAward_2027_call_for_entries.pdf
- Official deadlines: early-bird 31-Dec-2026; regular 28-Feb-2027. Maximum film length 15 minutes; films from 2024 onward; English subtitles or a dialogue list required for a non-English film; synopsis limit 300 characters; specific AI tools must be disclosed.
- The form includes meaningful permissions for promotional excerpts, showreels, TV/online use, additional programmes and archive use. No rights were granted by this audit.
- The organizer previously confirmed that a published YouTube film may be submitted, direct email submission is free, and the jury decides the category for a sung poem. The follow-up asking about Russia eligibility/prize payment had no reply in the inspected thread.
- The full packet remains a Gmail draft; no formal entry or submission was confirmed. The draft synopsis is 410 characters, exceeding the 300-character form limit.
- No email was sent, no form was signed, and no rights were granted.

### Suno source
- Located the public Suno source record matching the documented 24-Nov-2025 baseline: [Бородино — Suno](https://suno.com/song/4a3108ab-f224-43d9-b7d8-fe14b4376b62).
- Clip ID `4a3108ab-f224-43d9-b7d8-fe14b4376b62`; created `2025-11-24T11:11:56.421Z`; duration `289.881 s` (`4:49.881`); status complete; public; owner-liked.
- This identifies the original Suno source record but does not prove a byte-for-byte match to the released YouTube film soundtrack. The published video master still needs direct comparison.
- Suno metadata lyrics contain phonetic respellings, damaged tokens and Intro/Interlude repeats; they are not an authoritative transcript or timed subtitles.
- December 2026 R01–R19/M01 experimental entries are not accepted replacements. No new generation, remaster, remix, export or upload was performed.
- A documentation PR, [TLP #737](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/737), records this source provenance with explicit limitations. It is ready for review; CI/Merge Certification was still running at this checkpoint.

### Local visual archive
- The authorized Windows archive contains a Borodino visual-generation candidate folder, not a verified release package.
- Its 6-Dec wave-state records 288 image files (290 inventory records including two missing originals), 36 unregistered items, 51 exact 16:9 images, two duplicate groups, zero generated attempts and zero accepted shots. All ten provisional shots remain HOLD.
- The `ВИДЕО` subfolder contains generated fragments; `Сделаны` contains images. This archive is not proof of the published film master or accepted festival stills.
- The local `SUNO/MP3` listing showed an R10 experimental variant, not the 2025 baseline. A recursive `SUNO/WAV` listing remained executing and its result could not be stored; therefore no claim is made that no local WAV copy exists.
- No local archive files were modified.

## 6. Audience research — private analytics boundary

A vidIQ channel audit was run against the connected **The Legendary Poet** channel. Private analytics are intentionally not copied into this public AuditRepo report. The audit widget and chat checkpoint contain the detailed metrics. Public channel metadata observed: approximately 1.49K subscribers, 368K lifetime views and 206 videos. No publishing or thumbnail changes were made from the audit.

## 7. Arena and Desktop Commander

- The Arena Local Bridge repository's issue #67 is validation-only; its referenced PR #92 is no longer open. The open Bridge PRs are #67, #9 and #5. No live Arena agent heartbeat/queue was confirmed from this source.
- The Windows computer was confirmed Online through the currently available Milovi Desktop Commander connection. No account was treated as a permanent default.
- Some Remote Desktop Commander read/list calls completed remotely but their results failed to store with `TypeError: fetch failed`. This is consistent with the already-recorded result-persistence investigation in AuditRepo main (commit `02f7913a`).
- Upstream [DesktopCommanderMCP PR #1176](https://github.com/wonderwhy-er/DesktopCommanderMCP/pull/1176) is still open at head `d8d76b7b16df5489cbc082a3db8891543f5c6809` (24 commits, five files; not merged). Current CodeRabbit review flags two unresolved issues: the full-suite rollout fixture still expects a second terminal write after an ambiguous completed-result write, and a console-capture assertion should use `util.format(...args)`.
- The owner's validation-only [fork PR #2](https://github.com/FedorMilovanov/DesktopCommanderMCP/pull/2) is active at head `5e39aed02464e92b47e307a2ed2f7b96aceb3a2c`; Codespell and targeted regression jobs are queued, while full validation is in progress. Its body explicitly says **do not merge**; it is a test runner only.
- Therefore the result-persistence fix is in progress, not deployed. Do not treat the current Online device as proof that result retrieval is reliable. Inspect remote call history before any retry; no further workstation reads were started after the persistence failures.
- The `SUNO/WAV` listing remained executing at checkpoint. No process was stopped, no duplicate heavy job was started, and no local files were modified.

## 8. Acceptance and next actions

1. Keep #734 and #736 with their existing writers; wait for targeted fixes and exact-head browser evidence.
2. Keep #735 on HOLD until delayed-ACK and lock-timeout evidence passes and Merge Certification is freshly green.
3. Reconcile #724/#731 into one canonical Mayakovsky project checkpoint before merging either.
4. Keep #737 open until all applicable checks and Merge Certification pass; then independently verify the README on main.
5. Continue the existing Research #651 writer's branch synchronization; do not create a competing Borodino corpus.
6. For Weimar, locate the exact released video master, compare its soundtrack with the Suno source, verify subtitle/dialogue-list assets, identify actual film stills, document exact AI tools, obtain the organizer's Russia/payment answer, shorten the synopsis to 300 characters or fewer, and obtain owner approval for every rights permission. No submission until then.
7. Do not update the Master Bug Matrix from these PR-only failures: no new production defect on current main was independently established in this audit.
8. Do not delete stale branches or close old PRs until their unique content and retention status are checked.

## 9. Change log / non-actions

- TLP main changed only through verified PR #730.
- TLP PR #737 is an open documentation candidate, not integrated.
- No other PR was merged.
- No owner-approved visual, audio or video asset was changed.
- No new Suno generation or image/video generation was run.
- No email, festival application, rights grant or public upload was performed.
- No Research main change was made.
