# Wave 9 Matrix Drift Audit — `video-channel-manager` (`main@8d39e3c7`)

- **Date**: 2026-12-29
- **Product anchor**: `FedorMilovanov/video-channel-manager` `main@8d39e3c744e4478ed5a2fa6be557149cc03f19ca` (`PR #1488`)
- **Previous matrix anchor**: `f07fbff892c23508ba86b79da90f58cb4e7f0b85` (`2026-12-12`)
- **Automated witness**: `audit_wave9_vcm_facts.py` → `evidence/wave9-vcm-facts.json`
- **Hosted CI witness on exact `8d39e3c7`**:
  - `CI` (`52512888631`) — `success`
  - `Slot alert acceptance` (`52512888596`) — `success`
  - `Quote workflow_dispatch / publish-batch` (`52518575033`) — `success`
  - `HymnsForGod scheduled hymn-study poster` (`52518088753`) — `success`
  - `Quiz workflow_dispatch / publish-exact-slot` (`52517205220`) — `success` (after earlier `52516005323` failure)

## Findings against `MASTER_BUG_MATRIX.md`

1. **`VCM-OUTCOME` → Closed (repository implementation on `main@8d39e3c7`)**:
   - `#1239` was merged on `2026-12-12`, `CI` (`52512888631`) on `main@8d39e3c7` is green, and strict mutation response & post-boundary exception safety is active across `telegram_transport.py` (`consistent_success`/`consistent_rejection`), `telegram_multichannel_cli.py` (`provider_invoked` guard + `_write_atomic_outcome`), and `lordchrist_charnock_reschedule.py:1573` (`sent.get("ok") is not True or "error_code" in sent`).
   - Live public delivery confirmation remains explicitly tracked under `VCM-SCHEDULE-DELIVERY`.
2. **`VCM-RETRY`, `VCM-QUOTE-ADMISSION`, `VCM-INTENT`, `VCM-PRESENTATION`, `VCM-SLOT-DEADMAN` → Re-anchored to `main@8d39e3c7`**:
   - Stale Dec-12 candidate PRs `#1238`, `#1240`, and `#1242` were closed unmerged (`CLOSED`), while their underlying runtime fixes landed via later main waves (`#1463`–`#1488`):
     - `VCM-RETRY`: `telegram_retry_policy.py` (`valid_retry_after`, `plan_retry`), `telegram_multichannel_outcome.py` (`retry_after_seconds` + `retry_observed_at_utc`), `lordchrist_quote_v6_publisher.py` (`_retry_history`), and `lordchrist_telegraph_backlog.py` (`confirmed_absent`) are implemented; end-to-end 429/`ConnectTimeout` runtime re-verification remains open.
     - `VCM-QUOTE-ADMISSION`: `.github/workflows/lordchrist-quote-v6-publisher.yml` already separates read-only `scheduled-admission` (`lordchrist-quote-v6-admission-${{ github.run_id }}`) from writer `lordchrist-telegram-publisher` (`queue: max`), and `Quote workflow_dispatch / publish-batch` (`52518575033`) passed on `8d39e3c7`; writer queue latency and Linux Pester evidence remain open.
     - `VCM-INTENT`: `_write_atomic_outcome` and the outcome artifact modules (`#1482`, `#1484`, `#1487`, `#1488`) are merged on `main@8d39e3c7`; V6 recovery under lost confirmation and `PR #1489` remain open.
     - `VCM-PRESENTATION`: `#1241` merged (`22d1efbf`), `lordchrist_charnock_reschedule.py:1573` closes the `error_code` confirmation gap, and `#1483`/`#1485`/`#1486` verified deletion/readback; live presentation of active posts and current Quiz (`PR #1394`) remain open.
     - `VCM-SLOT-DEADMAN`: `_bound_schedule` (`scripts/lordchrist_telegraph_backlog.py`) and `queue_lifecycle.py` track `pending_window_status`, and `Slot alert acceptance` (`52512888596`) passed on `8d39e3c7`; current Quiz S04 schedule and skip reason-code checks remain open.
