# MASTER BUG MATRIX — video-channel-manager

[Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot 535529ffa85e2949643b89a2aa55f45de1fa512c. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

## Current state

| Field | Value |
|---|---|
| Active work units | **9** |
| Direct current defects | **5** |
| Verified necessary improvements | **3** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 5

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-OUTCOME | P0 | В MAIN 535529ff возможен повтор после принятия. #1239 e8ab52e2 прошёл 177 тестов с локальными отказами и строгим ID. Проверить hosted CI и итоговый MAIN. | [§1 и W09](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | V6 теряет retryable и останавливается после 429 или ConnectTimeout. Generic теряет Retry-After, а отчёт считает безопасный pending неопределённым. Исправить вместе после P0. | [§3](../verification/2026-12-12-astro-delivery.md) |
| VCM-QUOTE-ADMISSION | P1 | В #1240 ожидание V6 вынесено из writer. Измерить цену второго job и задержку после интеграции. Чарнок остаётся отдельной задачей. | [§2 и W09](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | Смена MAIN или отказ допуска после записи intent оставляет блокировку без отправки. #1240 отделяет persist от archive. Остаются сверка V6 и защита от повторной подачи intent в чистой копии. Разделить no-effect и восстановление результата без POST. | [§3 и W09](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | #1241 проверяет текст Чарнока, но принимает противоречивый ok. Сверять видимое оформление, строгий message_id, активную версию объяснения Quiz и ссылку. Не дублировать. | [W03 и W09](../verification/2026-12-12-astro-delivery.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 3

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | Устранить влияние постороннего CI на сертифицированный исполнитель при сохранении немедленного отзыва и совместимости. | [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | Перенести исследование прав, источников, обложки и исторического согласования в подготовку. Изолировать смену даты и адресный HOLD, сохранить актуальное разрешение. | [W03](../verification/2026-12-12-astro-delivery.md) |
| VCM-SLOT-DEADMAN | P1 | После интеграции #1238 исправить undated 2/2 pending Quiz S04. Сопоставлять runtime и ledger, показать ID и причины обоих skipped, проверять окно до секунды. Разделить переносимый материал и истёкшее разрешение. | [§5 и W09](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | Проверить отказоустойчивость и видимый результат на реальных разрешённых слотах. Отделить календарь, runner, writer, API и публичное отображение. VK 31 отложенная запись с недоступным чтением. Проверить выход и расходы. | [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
