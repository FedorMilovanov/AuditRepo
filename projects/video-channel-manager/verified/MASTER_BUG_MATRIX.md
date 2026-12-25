# MASTER BUG MATRIX — video-channel-manager

[Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot f07fbff892c23508ba86b79da90f58cb4e7f0b85. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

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
| VCM-OUTCOME | P0 | #1239 интегрирован в f07fbff8. Дерево совпало, локально 177 PASS. Дождаться итогов push на MAIN, отдельно подтвердить доставку. | [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | V6 теряет retryable и останавливается после 429 или ConnectTimeout. Generic теряет Retry-After, а отчёт считает безопасный pending неопределённым. Исправить вместе после P0. **Точный статус 2026-12-25:** изолированный поддефект «Generic (read-only) теряет header-only Retry-After» ИСПРАВЛЕН и подтверждён регрессией на реальном Windows (старый код: pytest exit=1, «1 failed, 1 passed»; новый код: pytest exit=0, «2 passed») — [PR #1416](https://github.com/FedorMilovanov/video-channel-manager/pull/1416) в video-channel-manager, ветка `fix/vcm-readonly-retry-after-1798159885`, коммит `9f2a595ea1a85873cd3b708bc6f8e155ef90da42`, base main `7d50c9b1d980301b5c1964e8fcdae6208538f759`. Остальные фасеты (V6 retryable-loss после 429/ConnectTimeout; классификация безопасного pending в отчёте) остаются ОТКРЫТЫ — дефект VCM-RETRY целиком НЕ закрыт. | [§3](../verification/2026-12-12-astro-delivery.md) · [scoped-fix 2026-12-25](../incoming/arena-16c8f83f/2026-12-25/README.md) |
| VCM-QUOTE-ADMISSION | P1 | #1240 8f8bb7d2. Исправить учёт read-only admission в тесте сериализации, проверить Linux Pester, повторить CI и измерить задержку writer. | [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | #1242 e8cab315 защищает от повторного использования intent в локальных гонках. Исправить формат, проверить CI и восстановление после потери подтверждения. Отдельно V6 после смены MAIN. | [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | #1241 e2736c80 устранил ложное подтверждение Чарнока в тестах. После синхронизации проверить реальный вид, вложения и ссылку. Quiz сверить с активной версией. | [W03 и W10](../verification/2026-12-12-astro-delivery.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 3

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | Устранить влияние постороннего CI на сертифицированный исполнитель при сохранении немедленного отзыва и совместимости. | [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | Перенести исследование прав, источников, обложки и исторического согласования в подготовку. Изолировать смену даты и адресный HOLD, сохранить актуальное разрешение. | [W03](../verification/2026-12-12-astro-delivery.md) |
| VCM-SLOT-DEADMAN | P1 | После интеграции #1238 исправить undated 2/2 pending Quiz S04. Сопоставлять runtime и ledger, показать ID и причины обоих skipped, проверять окно до секунды. Разделить переносимый материал и истёкшее разрешение. | [§5 и W10](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | Проверить отказоустойчивость и видимый результат на реальных разрешённых слотах. Отделить календарь, runner, writer, API и публичное отображение. VK 31 отложенная запись с недоступным чтением. Проверить выход и расходы. | [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
