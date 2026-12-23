# MASTER BUG MATRIX — video-channel-manager

[24 Dec Phase 4 current re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot `acf85313674413addc714d0d9d3b5bfeedfd529d`. PR #1403 merged documentation-only after code-bearing `66f2d286`; its final CI was 7/7. Phase 3 immutable-output fix PR #1404 is Draft with exact-head CI 10/10 PASS; Phase 4 state-integrity PR #1405 is Draft with exact-head CI queued. Neither is merged; remaining rows are not presumed closed. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

## Current state

| Field | Value |
|---|---|
| Active work units | **10** |
| Direct current defects | **7** |
| Verified necessary improvements | **2** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 7

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-OUTCOME | P0 | PR #1239 is integrated. Current MAIN is `acf85313` (documentation-only merge after code-bearing `66f2d286`); PR #1403 exact-head CI was 7/7. V8 scheduled run `51389609979` has matching provider receipt #1669, protected claim/dispatch/outcome and ledger `published/verified`. Keep public GET readback and cross-lane outcome reconciliation separate; no global terminal delivery claim. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | Generic Telegram persists exact no-effect retry evidence but non-pristine `pending` rows remain blocked by `pending_blocker`; no generic retry writer is wired. `plan_recorded_retry()` is pure and `REVIEW_DUE` is not send authority; V6 `review_failed_retry()` is diagnostic only. Test-only [PR #1406](https://github.com/FedorMilovanov/video-channel-manager/pull/1406) now covers the no-reselection/no-expiry-skip invariant for retryable no-effect rows; exact-head CI is queued. Issue #1308 remains the owner decision. PR #1397 is an old-base V9 single-attempt primitive without live selector/initializer/activation. No automatic retry or V9 route is active. | [24 Dec Phase 5](../verification/2026-12-23-autonomous-deep-diagnostic.md#15-phase-5--telegram-dispatch-claims-no-replay-and-retry-policy-audit) · [#1308](https://github.com/FedorMilovanov/video-channel-manager/issues/1308) |
| VCM-QUOTE-ADMISSION | P1 | V9 single-attempt primitive remains in open [PR #1397](https://github.com/FedorMilovanov/video-channel-manager/pull/1397), but selector/initializer/activation remain absent; no V9 live routing or provider write. Its base is old `5800fa0c`, not current MAIN `acf85313`; reconcile/rebase and fresh exact-head CI before merge. A25 midday 25 Dec overlap remains a pre-activation blocker. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | Current MAIN's generic and V6 Telegram writers consume an exact claim/lease on `state/lordchrist-telegram` before provider access; the transaction verifies clean exact base, only-claim/lease commit, non-forced push and remote-head witness. Existing tests cover racing clones, stale clones, lost push, tampering, orphan leases and no re-entry. No new claim-path defect found in this source/test audit; retain live lost-confirmation reconciliation as a separate operational witness. | [24 Dec Phase 5](../verification/2026-12-23-autonomous-deep-diagnostic.md#15-phase-5--telegram-dispatch-claims-no-replay-and-retry-policy-audit) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | #1241 fixed the earlier false-confirmation path. Charnock originals #11/#12 are already verified as Telegram #1601/#1602; the separate V4 reissues did not occur and have no `scheduled_reissue` receipt. Keep public readback separate from scheduler/selector success; verify only after a genuinely authorized reissue. Quiz S05 #1666 remains the existing verified receipt. | [24 Dec Phase 3](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W03 and W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-IMMUTABLE-OUTPUT | P1 | Reproduced TOCTOU defect in `youtube_stable_state.write_new_json`: concurrent writers both pass `Path.exists()` and both overwrite the immutable output. Draft [PR #1404](https://github.com/FedorMilovanov/video-channel-manager/pull/1404) replaces check-then-write with same-directory fsynced temp + atomic no-overwrite hard link and adds concurrency/pre-existing-file tests. Local Windows regression 2/2 and targeted integration 10/10 pass; exact-head CI is **10/10 PASS**. Not fixed on MAIN; PR remains Draft. | [24 Dec Phase 4](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [PR #1404](https://github.com/FedorMilovanov/video-channel-manager/pull/1404) |
| VCM-YOUTUBE-STATE-INTEGRITY | P1 | Draft [PR #1405](https://github.com/FedorMilovanov/video-channel-manager/pull/1405), latest head `1fc5baa3`, extends Phase 4: atomic lock metadata publication, path-hashed lock/journal temp namespaces, PID-reuse fail-closed behavior, strict duplicate-key parsing, and crash-after-upload-session `may_exist` replay barrier. Exact-head CI on earlier head `bb07e688` exposed an existing no-progress `os.write` compatibility test; latest commit restores the explicit positive-write loop before atomic link publication. Latest exact-head CI is pending; do not certify until the full matrix passes. Cross-host locking remains conditional on shared filesystem semantics, not distributed. | [24 Dec Phase 5](../verification/2026-12-23-autonomous-deep-diagnostic.md#14-phase-5--windows-lock-creation-crash-window-and-cleanup-isolation) · [PR #1405](https://github.com/FedorMilovanov/video-channel-manager/pull/1405) |

## VERIFIED NECESSARY IMPROVEMENTS — 2

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | The read-only cloud-dispatch preflight remains in open [PR #1396](https://github.com/FedorMilovanov/video-channel-manager/pull/1396), head `be71e316`, based on old `c042d41a`; it is not integrated or revalidated against current MAIN `acf85313`. Reconcile/rebase and rerun exact-head checks before merge. MAIN requires nine status contexts but zero mandatory approving reviews. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | S06/S07 remain `release_authorized=false` / EDITORIAL HOLD. [PR #1394](https://github.com/FedorMilovanov/video-channel-manager/pull/1394) remains open on old base `c042d41a`, not current MAIN `acf85313`; no independent `APPROVED` review or release authority was established. No activation is authorized. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W03](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | QUIZ S05 slot #2 is terminally `skipped/impossible`; slot #3 remains pending for 24 Dec 15:00–21:00 MSK. Scheduled run `51428346968` (23 Dec) was `publication_not_due`, no writer lock; owner documented manual recovery authority but this audit did not dispatch it. Quote V8 remains 5/6 verified, A23 pending for 24 Dec 10:00–11:00 MSK; prior admission run `51415723667` skipped writer. Charnock #12 is 25 Dec and blocked: V4 enable and calendar SHA Repository Variables were absent in owner-authenticated read-only check; manifest SHA is present. No recovery occurred in run `51373329233`. VK code 9, Instagram Meta asset assignment, Milovi release authority and Svodka ambiguous outcomes remain separate blockers. See Phase 2 platform matrix and Phase 3 checkpoint. | [24 Dec Phase 3](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
