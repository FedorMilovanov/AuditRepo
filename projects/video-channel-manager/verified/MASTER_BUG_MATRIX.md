# MASTER BUG MATRIX — video-channel-manager

[23 Dec current re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot 66f2d286bb7972cbc3ab9edae3abcb266d0df096. 23 Dec partial current re-verification; remaining rows are not presumed closed. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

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
| VCM-OUTCOME | P0 | PR #1239 is integrated; current MAIN `66f2d286` has exact CI 7/7. V8 scheduled run `51389609979` has matching provider receipt #1669, protected claim/dispatch/outcome and ledger `published/verified`. Keep public GET readback and cross-lane outcome reconciliation separate; no global terminal delivery claim. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | `telegram_retry_policy.py` now provides pure fresh-intent admission with durable attempt evidence; it never sends or mutates a ledger, and `REVIEW_DUE` is not authorization. No automatic 429 executor is enabled. Keep as an owner decision under [Issue #1308](https://github.com/FedorMilovanov/video-channel-manager/issues/1308); do not activate without a separate approval. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [§3](../verification/2026-12-12-astro-delivery.md) |
| VCM-QUOTE-ADMISSION | P1 | V9 single-attempt primitive is in open [PR #1397](https://github.com/FedorMilovanov/video-channel-manager/pull/1397), but selector/initializer/activation remain absent; no V9 live routing or provider write. Its checks pass on the PR head, but base is old `5800fa0c`, not current MAIN `66f2d286`; rebase/reconcile and fresh exact-head CI before merge. A25 midday 25 Dec overlap remains a pre-activation blocker. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | Current MAIN has durable claim/lease evidence and regression tests for two-clone races, stale-clone rejection, lost-push witness, orphan leases and no re-entry. The historical #1242 PR was closed unmerged; rely on current source and tests, not that PR label. Keep the remaining V6-specific integration and live lost-confirmation reconciliation under review. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | #1241 fixed the earlier false-confirmation path, but the 22 Dec Charnock V4 #11 send never occurred and therefore has no new public presentation to verify. Keep public readback separate from scheduler/selector success; verify only after a genuinely authorized send. Quiz S05 #1666 remains the existing verified receipt. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W03 and W10](../verification/2026-12-12-astro-delivery.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 2

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | The read-only cloud-dispatch preflight remains in open [PR #1396](https://github.com/FedorMilovanov/video-channel-manager/pull/1396), based on old `c042d41a`; checks pass on its own head but it is not integrated or revalidated against current MAIN. Preserve exact-main CI proof and recheck writer/admission coupling after reconciliation. MAIN requires nine status contexts, but has zero mandatory approving reviews. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | S06/S07 remain `release_authorized=false` / EDITORIAL HOLD. [PR #1394](https://github.com/FedorMilovanov/video-channel-manager/pull/1394) is open, mergeable=false and based on old `c042d41a`; checks passed on its own head but it does not supply independent `APPROVED` review or lift the HOLD. No activation is authorized. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W03](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | QUIZ S05 v2 dispatch and stale-slot recovery are integrated; slot 2 is terminally skipped (#1401/#1402), next slot 3 is 24 Dec 15:00 MSK. Quote V8 has 5/6 entries published/verified; scheduled run `51389609979` delivered #1669 in the evening window and later admission-only runs did not repeat it; next V8 slot A23 is 24 Dec 10:00 MSK. Charnock V4 slot #11 was missed because ENABLED and V4 calendar approval variables were empty; 23 Dec run `51373329233` was a no-op, not a recovery. Verify exact owner variables before #12 on 25 Dec. The examined VK/Instagram/Shorts/Milovi/Svodka publisher workflows are manual `workflow_dispatch` only; confirm whether automatic scheduling is intended. Keep runner-lag and public-readback checks separate; VK 31 deferred record still needs fresh read evidence. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
