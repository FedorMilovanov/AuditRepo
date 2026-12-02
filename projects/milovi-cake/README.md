# Milovi Cake

- Source repo: `FedorMilovanov/Milovi_Cake`
- Production URL: https://milovicake.ru
- Main branch: `main`
- AuditRepo status: `active / 1 direct defect + 1 narrowed residual (Milovi_Cake#100)`

Current Product/CI/deploy truth remains in the source repository. AuditRepo records exact-anchor evidence and current necessary work; it does not mirror every Product commit.

## Current audit position

Current-head reconciliation on `2026-12-02` is anchored to `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b`:

- `MC-CATALOG-ATTR-ESCAPE-001` is a direct current Product accessibility/DOM-integrity defect: on `/` and all 14 suburb catalog pages, the quoted `Пирожное "Павлова"` name truncates three image alts and two carousel-button labels and creates five stray attributes per route. Exact source ownership is `js/main.js`; local Chromium DOM is the direct witness, successful exact-SHA Pages deployment and same served JS provide production-source association, not production DOM proof. Open Product PR `#200` does not repair it.
- `MC-MOBILE-PERF-BUDGET-001` remains one narrowed residual (`Milovi_Cake#100`). A/B `46932555667` completed `success`, but its artifact could not be downloaded/read, so no performance closure is claimed.
- KESTREL PR `#622` Telegram duality is intentional and regression-tested (direct chat for contact, channel for presence); its categorical VK absence claims are narrowed by current VCM CLI/modules/runbooks and historical accepted writes. ARGENT PR `#621` is closed/withdrawn and is not current peer verification.
- CALIPER PR `#623` is an open separate intake. SABLE corroborates only its pre-choice consent-state mechanism and keeps its candidates independent; no CALIPER row or counter is imported.

Earlier `2026-11-21` reconciliation at `8c67865d37e79f2772558f90c231f3aa2d604fc5` (PR `#182`):

- `MC-WEBKIT-RESILIENCE-001` is **closed** (PR `#107` merged; PR `#181` eliminated WebKit harness overload; PR `#182` passed all 4 WebKit and 2 Firefox jobs).
- `MC-LIGHTHOUSE-TBT-DIVERGENCE-001` is reconciled into `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`): CI `Lighthouse` and `Lighthouse artifact` now pass (`8` consecutive `success` runs), while non-blocking live LCP warnings (`/` and `/meringue-roll/`) and `/` artifact max TBT tails keep `#100` open under owner policy.
- `Milovi_Cake#82` closed `completed` (`2026-11-05`). Wait-for-signal/GSC items `Milovi_Cake#84` and `Milovi_Cake#145` are parked in `WORK_QUEUE.md`.

## Navigation

- `DOC_MAP.md` — fact ownership and placement rules.
- `verified/MASTER_BUG_MATRIX.md` — sole active current-work matrix.
- `verified/CLOSURE_LEDGER.md` — closed/superseded audit dispositions.
- `WORK_QUEUE.md` — non-defect follow-ups and measurement-first work.
- `reverify/CURRENT_HEAD_REVERIFY_2026-12-02_c02678a.md` — latest current-HEAD reconciliation (`c02678a`).
- `verification/2026-12-02-sable-current-head/REPORT.md` — current defect admission and residual-preservation evidence.
- `incoming/SABLE/2026-12-02/` — raw SABLE intake, probes, overlap comments and claim boundaries.
- `reverify/CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md` — prior `8c67865d` verification.
- `reverify/REVERIFY_76675a2_2026-10-29_current-owners.md` — prior `76675a2` verification record.
- `verification/2026-09-12-seo-analytics-baseline/REPORT.md` — 2026-09-12 SEO/analytics baseline evidence.
