# MASTER BUG MATRIX — video-channel-manager

[Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [Wave 9 `8d39e3c7`](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) · [Wave 10 `ee3090bd` reverify](../verification/2026-12-29-wave10-vcm-main-ee3090bd-matrix-reverify/REPORT.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot `ee3090bd375053e0ba29385415f2b85d82f8745f` (`PR #1492`, 2026-12-29; supersedes `8d39e3c7`). MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

> **2026-12-29 wave-10 main reconciliation (`ee3090bd`, PRs `#1489`–`#1492`):** `PR #1489` (`8efe2334`, Shorts-4 materialization hardening, atomic outcome writes, subprocess timeouts) and `#1490`–`#1492` (`_paragraphize_rich_html`, `<p>`/`<br>` in `telegram_html_entities.py`, `unicodedata` normalization in `telegram_multichannel_transport.py`, `hymnsforgod-scheduled-poster.yml` `RELEASE_DIGEST`) landed on `main`. Scheduled `Quiz` (`52600842230`, `52579927831`), `Quote` (`52596608595`, `52578308278`), and `Charnock` (`52579598397`, `52575275734`) succeeded on `ee3090bd`, while `HymnsForGod scheduled hymn-study poster` had one failure (`52579788451` at `Prepare strict-next scheduled dispatch with fresh target proof`). Active arithmetic remains **8 units (`4` direct + `3` improvements + `0` residual + `1` system)**. Evidence: `../verification/2026-12-29-wave10-vcm-main-ee3090bd-matrix-reverify/REPORT.md` and `evidence/wave10-vcm-facts.json`.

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
| VCM-INTENT | P1 | **NARROWED (`ee3090bd`):** `#1242` `CLOSED`; `_write_atomic_outcome`, `telegram_github_outcome_artifact.py`, `telegram_lordchrist_outcome_artifact.py` (`#1482`, `#1484`, `#1487`, `#1488`), and **`PR #1489` (`8efe2334`, merged on `main`: Shorts-4 materialization hardening, atomic outcome artifacts, subprocess timeouts)** are landed on `main`; остаётся V6-сверка восстановления после потери подтверждения (включая 2 живых кейса `state: "unknown", provider_effect: "may_exist"` из 25 леджеров на `state/lordchrist-telegram`: `hymnsforgod-adeste-fideles` и `research-v2` `lordchrist-research-three-preachers-numbers`). | [W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) · [W10-R](../verification/2026-12-29-wave10-vcm-main-ee3090bd-matrix-reverify/REPORT.md) |
| VCM-PRESENTATION | P1 | **NARROWED (`ee3090bd`):** `#1241` (`22d1efbf`), `lordchrist_charnock_reschedule.py:1573`, `#1483`/`#1485`/`#1486`, и **`#1492` (`ee3090bd`: `_paragraphize_rich_html`, `<p>`/`<br>` в `telegram_html_entities.py`, `unicodedata` в `telegram_multichannel_transport.py`, после `52565198720` `"Telegram returned rich text that differs from the exact provider payload"`)** уже на `main`; остаётся проверить реальный вид активных публикаций (включая HymnsForGod и `research-v2` link-preview semantics), вложения/ссылку и сверить Quiz с активным `PR #1394`. | [W03/W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) · [W10-R](../verification/2026-12-29-wave10-vcm-main-ee3090bd-matrix-reverify/REPORT.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 3

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | Устранить влияние постороннего CI на сертифицированный исполнитель при сохранении немедленного отзыва и совместимости. | [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | Перенести исследование прав, источников, обложки и исторического согласования в подготовку. Изолировать смену даты и адресный HOLD, сохранить актуальное разрешение. | [W03](../verification/2026-12-12-astro-delivery.md) |
| VCM-SLOT-DEADMAN | P1 | **NARROWED (`8d39e3c7`):** `#1238` `CLOSED`; `_bound_schedule` в `scripts/lordchrist_telegraph_backlog.py` и `queue_lifecycle.py` уже сопоставляют runtime и ledger (`pending_window_status`), а `Slot alert acceptance` (`52512888596`) `success` на `8d39e3c7`; остаётся закрыть детализацию ID/причин обоих `skipped` и актуальное расписание Quiz S04 (`PR #1394`). | [§5/W10](../verification/2026-12-12-astro-delivery.md) · [W9](../verification/2026-12-29-wave9-vcm-main-8d39e3c7-matrix-reverify/REPORT.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | **ACTIVE (`ee3090bd`):** проверить отказоустойчивость и видимый результат на реальных разрешённых слотах (включая живую доставку после закрытия `VCM-OUTCOME`). На `ee3090bd` зелёные `Quiz` (`52600842230`), `Quote` (`52596608595`), `Charnock` (`52579598397`), `HymnsForGod` `manual-control` (`52573839567`), но scheduled `HymnsForGod` (`52579788451`) заблокирован fail-closed на `Prepare strict-next scheduled dispatch with fresh target proof`: в `state/lordchrist-telegram` (`cycle-2027-01-redated-v3/ledger.json`) слот `hymnsforgod-adeste-fideles` висит в `state: "unknown", provider_effect: "may_exist"` от run `52565198720` (`358a4a39`, до `#1492`) с ошибкой `"Telegram returned rich text that differs from the exact provider payload"`. Отделить календарь, runner, writer, API и публичное отображение; VK 31 отложенная запись с недоступным чтением; проверить выход и расходы. | [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) · [W10-R](../verification/2026-12-29-wave10-vcm-main-ee3090bd-matrix-reverify/REPORT.md) |
