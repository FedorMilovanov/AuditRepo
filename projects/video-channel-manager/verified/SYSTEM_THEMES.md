# System Themes — video-channel-manager

System themes group recurring symptoms by shared mechanism. They are not automatically current bugs; revalidate a theme when the owner selects it for work.
Use `active-work` only while an exact canonical row exists in `MASTER_BUG_MATRIX.md`.

## SCHEDULER-DELIVERY-CHAIN — active-work

- **Manifestations:** delayed or absent GitHub schedule runs; fallback cron fan-out; exact-main CI wait; writer-lock occupancy; a workflow success that may not prove a provider receipt; backlog counts without slot coverage.
- **Shared mechanism:** scheduling, admission, writer execution, provider delivery, durable receipt and public readback are separate stages. A single `created_at`, a green Actions run or a ledger count cannot prove the whole chain.
- **Class-level outcome:** preserve exact slot identity, one writer, immutable release approval, freshness windows, durable receipt and independent public readback. Use external clocks only after provider-free validation; reduce fallback crons only after shadow evidence.
- **Evidence boundary:** recent Quote v6 slots 7/7 and Quiz S04 slots 4/4 delivered. A cross-repo snapshot found 16 active jobs outside VCM, including six TheLegendaryPoet long-polling certification jobs. The exact account plan/cap remains unverified.
- **Recheck trigger:** new missed slot, changed cron/dispatcher, changed admission/writer boundary, or new receipt/public-readback mismatch.

## SEND-AUTHORIZATION-VS-OBSERVATION — active-work

- **Manifestations:** a readback-only Charnock run fails because `ENABLED=false`; receipt reconciliation also calls the approval-gated calendar loader.
- **Shared mechanism:** send permission and permission to inspect/reconcile an already-existing receipt are coupled.
- **Class-level outcome:** disable provider POSTs without disabling readback. Reconcile only an exact existing `sent` receipt, verify its digest and public object, and retain state CAS. Never let readback create a new send.
- **Evidence boundary:** current Charnock ledger has no outstanding `sent` reissue receipt; #09 is already verified. The defect is in the dormant recovery path, not a currently unresolved provider outcome.
- **Recheck trigger:** any disabled-lane readback run or any new `sent` receipt.

## RELEASE-LIFECYCLE-VS-CRON — active-work

- **Manifestations:** historical cycle-02 cron continues after its final date; stale pending entries remain visible.
- **Shared mechanism:** the workflow schedule outlives the finite approved release window.
- **Class-level outcome:** when no future approved slots remain and `backfill_policy=none`, retire the automatic trigger while preserving historical records and any separately authorized exact manual canary.
- **Evidence boundary:** cycle-02 ends 2026-10-03; eight pending entries are not backfillable. PR #1222 removes the expired schedule.
- **Recheck trigger:** new release cycle, changed final slot date or changed backfill policy.

## BACKLOG-TAXONOMY-VS-DELIVERY — active-work

- **Manifestations:** distinct `skipped`, `approval_missing` and `editorial_hold` states are collapsed in the human-readable summary; the daily report runs before delivery cutoffs.
- **Shared mechanism:** queue inventory is presented as if it were delivery health, and unlike states are grouped under generic labels.
- **Class-level outcome:** preserve state taxonomy and add expected-slot receipt coverage to the existing report; do not create a duplicate monitor or infer a missed slot from a missing run alone.
- **Evidence boundary:** PR #1221 addresses taxonomy; slot coverage remains open.
- **Recheck trigger:** next report schema change or next expected slot without a durable receipt.
