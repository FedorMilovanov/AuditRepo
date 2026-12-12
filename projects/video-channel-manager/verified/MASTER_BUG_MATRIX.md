# MASTER BUG MATRIX — video-channel-manager

[Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot 2da4952af8a6bb0b88e62da7e2395ba49734f61f. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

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
| VCM-OUTCOME | P0 | В MAIN 535529ff возможен повтор после принятия. #1239 da36bbfa исправляет проверенные случаи. Разделить локальный отказ фото до HTTP и may_exist, проверить рестарт, CI и итоговый MAIN. | [§1 и W08](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | V6 теряет retryable и останавливается после 429 или ConnectTimeout. Generic теряет Retry-After, а отчёт считает безопасный pending неопределённым. Исправить вместе после P0. | [§3](../verification/2026-12-12-astro-delivery.md) |
| VCM-QUOTE-ADMISSION | P1 | Цитаты и выключенный Чарнок занимают общий writer до проверки готовности. Вынести ожидание и пустые запуски, сохранить CAS и один writer. | [§2](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | Смена MAIN или отказ допуска после записи intent оставляет блокировку без отправки. После отправки отказ archive пропускает persist, legacy-сверка отвергает V6. Разделить no-effect и восстановление результата без POST. | [§3 и W06](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | У Чарнока верный URL может скрыть исчезновение анонса. Сверять видимое оформление, строгий message_id, активную версию объяснения Quiz и ссылку. Не дублировать. | [W03 и W08](../verification/2026-12-12-astro-delivery.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 3

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | Устранить влияние постороннего CI на сертифицированный исполнитель при сохранении немедленного отзыва и совместимости. | [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | Перенести исследование прав, источников, обложки и исторического согласования в подготовку. Изолировать смену даты и адресный HOLD, сохранить актуальное разрешение. | [W03](../verification/2026-12-12-astro-delivery.md) |
| VCM-SLOT-DEADMAN | P1 | Backlog теряет даты 2/2 pending Quiz S04. Сопоставлять runtime и ledger, показать ID и причины обоих skipped, проверять окно до секунды. Разделить переносимый материал и истёкшее разрешение. | [§5 и W07](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | Проверить отказоустойчивость и видимый результат на реальных разрешённых слотах. Отделить календарь, runner, writer, API и публичное отображение. VK 31 отложенная запись с недоступным чтением. Проверить выход и расходы. | [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
