# MASTER BUG MATRIX — video-channel-manager

> SSOT for current verified necessary work only. This is a working queue, not an archive and not a mirror of the source repository. Detailed evidence and snapshot boundaries: [2026-12-10 publication-delivery Wave 2](../verification/2026-12-10-publication-delivery-wave2.md).

## Current state

| Field | Value |
|---|---|
| Active work units | **8** |
| Direct current defects | **1** |
| Verified necessary improvements | **2** |
| Narrowed residuals | **2** |
| System verification lanes | **1** |
| Owner decisions | **2** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 1

| ID | Severity | Current problem | Boundary |
|---|---|---|---|
| VCM-HISTORICAL-CRON | P2 | The historical cycle-02 schedule continues after its final authorized date (2026-10-03), despite `backfill_policy=none`. Eight pending entries are not eligible for catch-up. | Workflow defect; [PR #1222](https://github.com/FedorMilovanov/video-channel-manager/pull/1222) removes the dead trigger and preserves the exact manual canary. Open; not closed until exact-head CI and merge. |

## VERIFIED NECESSARY IMPROVEMENTS — 2

| ID | Severity | Needed implementation | Why |
|---|---|---|---|
| VCM-QUOTE-ADMISSION | P2 | Move Quote v6 exact-main CI admission outside the shared writer lock, matching the proven Quiz S04 pattern without creating a second writer. | [PR #1220](https://github.com/FedorMilovanov/video-channel-manager/pull/1220) covers Quiz S04 only; Quote v6 still has an in-lock wait. |
| VCM-SLOT-DEADMAN | P2 | Extend the existing backlog report with expected-slot → durable-receipt coverage and distinct delivered/skipped/approval-missing/expired/ambiguous states; run after delivery cutoffs. | The current 06:17 UTC report is before the Quote/Quiz cutoffs and does not detect missing slot receipts. Do not create a second monitor. |

## NARROWED RESIDUALS — 2

| ID | Severity | Current residual |
|---|---|---|
| VCM-CHARNOCK-READBACK | P2 | Daily `RECOVERY_READBACK_ONLY` is blocked by `ENABLED=false` and `require_approved=True`; run 48430898187 fails before readback. No outstanding sent receipt exists now (#09 is verified). Reconciliation of an existing receipt must remain possible while new sends are disabled. |
| VCM-BACKLOG-TAXONOMY | P2 | Human-readable backlog output conflates `skipped` with blocked and `approval_missing` with `editorial_hold`. [PR #1221](https://github.com/FedorMilovanov/video-channel-manager/pull/1221) implements separate counts; exact-head CI is pending. |

## SYSTEM VERIFICATION LANES — 1

| ID | Severity | Verified work package | Next boundary |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P2 | Verify the full chain for the active Quote v6 and Quiz S04 lanes: nominal slot → workflow run → admission → single writer → provider receipt → public readback. Recent due slots were delivered (7/7 and 4/4), but GitHub schedule lag is substantial and no external Quote/Quiz dispatcher is installed. | Preserve exact cohorts and denominators. Cross-repo load is proven (16 active jobs outside VCM, including six long-polling TheLegendaryPoet certification jobs); the exact account cap is unverified. Obtain owner authorization for the intended Windows identity before installation. |

## OWNER DECISIONS — 2

| ID | Missing decision |
|---|---|
| VCM-WINDOWS-IDENTITY | Confirm the intended Desktop Commander identity for external Quote/Quiz dispatcher installation. The previously used Desktop Commander identity is offline; an alternate session was online but was not used for writes. |
| VCM-QUOTE-SPACING-MIGRATION | PR #1216 proposes a pending-only 9-card spacing migration while preserving 21 published entries. The PR body claims owner authorization, but no independently verifiable source was found. Confirm the exact migration before merge or protected-ledger mutation. |
