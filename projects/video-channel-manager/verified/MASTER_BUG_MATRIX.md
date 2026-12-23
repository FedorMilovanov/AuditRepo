# MASTER BUG MATRIX — video-channel-manager

[23 Dec current re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot acf85313674413addc714d0d9d3b5bfeedfd529d. PR #1403 merged documentation-only after the code-bearing 66f2d286 snapshot; its final CI was 7/7. 23 Dec Phase 2 partial current re-verification; remaining rows are not presumed closed. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

## Current state

| Field | Value |
|---|---|
| Active work units | **8** |
| Direct current defects | **5** |
| Verified necessary improvements | **2** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 5

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-OUTCOME | P0 | PR #1239 is integrated. Current MAIN is `acf85313` (documentation-only merge after code-bearing `66f2d286`); PR #1403 exact-head CI was 7/7. V8 scheduled run `51389609979` has matching provider receipt #1669, protected claim/dispatch/outcome and ledger `published/verified`. Keep public GET readback and cross-lane outcome reconciliation separate; no global terminal delivery claim. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | `telegram_retry_policy.py` provides pure fresh-intent admission with durable attempt evidence; `REVIEW_DUE` is not send authorization and no automatic 429 executor exists. Issue #1308 remains open. PR #1397 is still open on old base `5800fa0c`; it supplies only a V9 single-attempt primitive, not selector/initializer/activation. No retry or V9 route is active. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [§3](../verification/2026-12-12-astro-delivery.md) |
| VCM-QUOTE-ADMISSION | P1 | V9 single-attempt primitive remains in open [PR #1397](https://github.com/FedorMilovanov/video-channel-manager/pull/1397), but selector/initializer/activation remain absent; no V9 live routing or provider write. Its base is old `5800fa0c`, not current MAIN `acf85313`; reconcile/rebase and fresh exact-head CI before merge. A25 midday 25 Dec overlap remains a pre-activation blocker. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | Current MAIN has durable claim/lease evidence and regression tests for two-clone races, stale-clone rejection, lost-push witness, orphan leases and no re-entry. The historical #1242 PR was closed unmerged; rely on current source and tests, not that PR label. Keep the remaining V6-specific integration and live lost-confirmation reconciliation under review. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | #1241 fixed the earlier false-confirmation path, but the 22 Dec Charnock V4 #11 send never occurred and therefore has no new public presentation to verify. Keep public readback separate from scheduler/selector success; verify only after a genuinely authorized send. Quiz S05 #1666 remains the existing verified receipt. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W03 and W10](../verification/2026-12-12-astro-delivery.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 2

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | The read-only cloud-dispatch preflight remains in open [PR #1396](https://github.com/FedorMilovanov/video-channel-manager/pull/1396), head `be71e316`, based on old `c042d41a`; it is not integrated or revalidated against current MAIN `acf85313`. Reconcile/rebase and rerun exact-head checks before merge. MAIN requires nine status contexts but zero mandatory approving reviews. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | S06/S07 remain `release_authorized=false` / EDITORIAL HOLD. [PR #1394](https://github.com/FedorMilovanov/video-channel-manager/pull/1394) remains open on old base `c042d41a`, not current MAIN `acf85313`; no independent `APPROVED` review or release authority was established. No activation is authorized. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W03](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | QUIZ S05 v2 dispatch and stale-slot recovery are integrated (#1401/#1402); slot 2 is terminally skipped. Run `51428346968` was `publication_not_due` with no writer lock; next slot #3 is 24 Dec 15:00–21:00 MSK. Quote V8 is 5/6 verified, with A23 due 24 Dec 10:00–11:00 MSK; latest admission run `51415723667` skipped the writer. Charnock #11 was not reissued; #12 is 25 Dec. Owner-authenticated read-only Actions Variables inspection found V4-specific `LORDCHRIST_CHARNOCK_RECOVERY_V4_ENABLED` and `LORDCHRIST_CHARNOCK_RECOVERY_V4_SHA256` absent (404), while the common manifest SHA variable is present and matched in the run log; old V3 `RECOVERY_ENABLED` is not a V4 substitute. Run `51373329233` was a no-op, not a recovery. Owner must supply the two exact V4 Repository Variables before #12. VK, Instagram, Shorts, Milovi Telegram and Svodka publisher workflows are manual-only in the examined repo snapshot; this is a schedule fact, not automatically a defect. VK code 9, Instagram Meta asset assignment, Milovi release authority and Svodka ambiguous outcomes remain separate blockers. See the Phase 2 platform matrix and evidence in the linked report. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
