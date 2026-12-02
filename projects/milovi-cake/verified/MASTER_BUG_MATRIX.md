# MASTER BUG MATRIX — Milovi Cake

> SSOT for current verified necessary work only.

## Current state

| Field | Value |
|---|---:|
| Active work units | **2** |
| Direct current defects | **1** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **1** |
| System verification lanes | **0** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 1

| ID | Current problem | Boundary | Evidence |
|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | Product `Пирожное "Павлова"` is interpolated unescaped into catalog `alt` and prev/next `aria-label` attributes: on `/` and all 14 suburb routes, three image alts and two arrow names truncate, and five stray `Павлова""` attributes appear per route. Visible `h3` stays correct. | Keep the repair in Product `js/main.js` attribute construction (`renderCatalog()` / `switchBentoTab()`): escape attribute values or build DOM safely, preserve visible copy/cart/Telegram/images, and add an attribute-integrity regression guard. Static first-party data means accessibility/DOM integrity, not demonstrated XSS. Product PR `#200` is merged as current `main@025b9b2` and did not repair the sink; exact current-head DOM and CDP AX probes reproduce the defect. | [`verification 2026-12-02`](../verification/2026-12-02-sable-current-head/REPORT.md), [`intake`](../incoming/SABLE/2026-12-02/REPORT.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 1

| ID | Current residual | Next boundary | Evidence |
|---|---|---|---|
| `MC-MOBILE-PERF-BUDGET-001` | Owner issue `Milovi_Cake#100` remains open: CI `Lighthouse` and `Lighthouse artifact` pass on `main@8c67865d`, but non-blocking warnings remain for `largest-contentful-paint > 2500 ms` on `/` (`3157.17 ms`) and `/meringue-roll/` (`2868.61 ms`), `/` artifact `n=3` hits `LCP 2327/2520 ms` and max `TBT 1574 ms` (median `72 ms`), and field CrUX p75 is unproven. | Trace and reduce cold mobile main-thread Layout/hero paint delay on `/` and `/meringue-roll/` until `LCP <= 2500 ms` and `TBT <= 300 ms` pass across runs without threshold relaxation, `content-visibility:auto`, or protected UI/SEO regressions. | [`reverify 8c67865`](../reverify/CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md) |

## SYSTEM VERIFICATION LANES — 0

| ID | Verified work package | Next boundary |
|---|---|---|

## OWNER DECISIONS — 0

| ID | Missing decision |
|---|---|

## Current disposition

The 2026-12-02 SABLE current-head pass at Product `025b9b241c0d51156157f54f7f65320918dc7179` (merged PR `#200`) admits one bounded direct defect, `MC-CATALOG-ATTR-ESCAPE-001`. Evidence is clean-checkout local rendered DOM and independent CDP accessibility-tree names on `/` and all 14 suburb catalogs plus exact source (45 truncated image alts/names, 30 truncated arrow names, 75 malformed attributes, 15 correct headings). The successful exact-SHA Pages deployment and same-served-JS production association belong to predecessor `c02678ae8229ccae88116e71231e2d97c0748b7b`; the new deployment and direct production DOM remain unconfirmed. The owner reports TBT improvement from PR `#200` but explicitly keeps `#100` open for LCP/field-p75 acceptance; SABLE's raw A/B artifact remains unread after three download failures.

The 2026-09-12 suburb sitemap-freshness root and `MC-WEBKIT-RESILIENCE-001` (closed across PRs `#107`, `#181`, and `#182` at `main@8c67865d37e79f2772558f90c231f3aa2d604fc5`) remain closed and absent from MASTER.

`MC-LIGHTHOUSE-TBT-DIVERGENCE-001` is reconciled into `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`): CI `Lighthouse` workflows are green, while strict owner mobile LCP/TBT budgets remain unproven in cold runs and field CrUX.

Product issue `#82` closed `completed` on `2026-11-05`. Measurement/GSC wait-for-signal items `#84` and `#145` remain in `../WORK_QUEUE.md`, not MASTER defects.

## Terminal rule

Admit a row only after exact-current evidence proves mandatory work. Solved work leaves this matrix in the same closure wave.
