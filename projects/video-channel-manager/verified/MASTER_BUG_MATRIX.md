# MASTER BUG MATRIX — video-channel-manager

[Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [Wave 9 `8d39e3c7` reverify](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot `8d39e3c744e4478ed5a2fa6be557149cc03f19ca` (`PR #1488`, 2026-12-29; supersedes `f07fbff8` of 2026-12-12). MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

> **2026-12-29 wave-9 main reconciliation (`8d39e3c7`, PR `#1488`):** `VCM-OUTCOME` retired to `CLOSURE_LEDGER.md` (repository closure: `#1239` merged 2026-12-12, `CI` run `52512888631` on `8d39e3c7` `success`, `telegram_transport.py` `consistent_success`/`consistent_rejection`, `telegram_multichannel_cli.py` `provider_invoked` + `_write_atomic_outcome`, and `lordchrist_charnock_reschedule.py:1573` `error_code` guard active on `main`; live public delivery confirmation remains under `VCM-SCHEDULE-DELIVERY`). Stale Dec-12 unmerged PR refs `#1238`, `#1240`, `#1242` (`CLOSED`) removed from active rows and re-anchored to `8d39e3c7` implementations. Active arithmetic: **8 units (`4` direct + `3` improvements + `0` residual + `1` system)**. Evidence: `../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md` and `evidence/wave9-vcm-facts.json`.

## Current state

| Field | Value |
|---|---|
| Active work units | **8** |
| Direct current defects | **4** |
| Verified necessary improvements | **3** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 4

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-RETRY | P1 | **NARROWED (`8d39e3c7`):** `telegram_retry_policy.py` (`valid_retry_after`, `plan_retry`), `telegram_multichannel_outcome.py` (`retry_after_seconds` + `retry_observed_at_utc`), `lordchrist_quote_v6_publisher.py` (`_retry_history`), and `lordchrist_telegraph_backlog.py` (`confirmed_absent`) already exist on `main`; завершить сквозную runtime-сверку V6 и Generic после 429/`ConnectTimeout` на живых очередях. | [§3](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) |
| VCM-QUOTE-ADMISSION | P1 | **NARROWED (`8d39e3c7`):** `.github/workflows/lordchrist-quote-v6-publisher.yml` уже разделяет read-only `scheduled-admission` (`lordchrist-quote-v6-admission-${{ github.run_id }}`) и writer `lordchrist-telegram-publisher` (`queue: max`), `Quote workflow_dispatch / publish-batch` (`52518575033`) `success` на `8d39e3c7` (`#1240` `CLOSED`); остаётся измерить задержку writer в очереди и Linux Pester-покрытие. | [W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) |
| VCM-INTENT | P1 | **NARROWED (`8d39e3c7`):** `#1242` `CLOSED`, однако атомарная запись outcome и recovery-модули (`_write_atomic_outcome`, `telegram_github_outcome_artifact.py`, `telegram_lordchrist_outcome_artifact.py`, `#1482`, `#1484`, `#1487`, `#1488`) уже на `main@8d39e3c7` при зелёном `CI` (`52512888631`); остаётся V6-сверка восстановления после потери подтверждения (и открытый Shorts-4 `PR #1489`). | [W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) |
| VCM-PRESENTATION | P1 | **NARROWED (`8d39e3c7`):** `#1241` (`22d1efbf`) влит, `lordchrist_charnock_reschedule.py:1573` проверяет `sent.get("ok") is not True or "error_code" in sent`, а `#1483`/`#1485`/`#1486` подтвердили удаление/readback; остаётся проверить реальный вид активных публикаций, вложения/ссылку и сверить Quiz с активным `PR #1394`. | [W03/W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 3

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | Устранить влияние постороннего CI на сертифицированный исполнитель при сохранении немедленного отзыва и совместимости. | [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | Перенести исследование прав, источников, обложки и исторического согласования в подготовку. Изолировать смену даты и адресный HOLD, сохранить актуальное разрешение. | [W03](../verification/2026-12-12-astro-delivery.md) |
| VCM-SLOT-DEADMAN | P1 | **NARROWED (`8d39e3c7`):** `#1238` `CLOSED`; `_bound_schedule` в `scripts/lordchrist_telegraph_backlog.py` и `queue_lifecycle.py` уже сопоставляют runtime и ledger (`pending_window_status`), а `Slot alert acceptance` (`52512888596`) `success` на `8d39e3c7`; остаётся закрыть детализацию ID/причин обоих `skipped` и актуальное расписание Quiz S04 (`PR #1394`). | [§5/W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | Проверить отказоустойчивость и видимый результат на реальных разрешённых слотах (включая живую доставку после закрытия `VCM-OUTCOME`). Отделить календарь, runner, writer, API и публичное отображение. VK 31 отложенная запись с недоступным чтением. Проверить выход и расходы. | [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
