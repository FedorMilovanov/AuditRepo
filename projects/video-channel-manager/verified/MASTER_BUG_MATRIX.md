# MASTER BUG MATRIX — video-channel-manager

[23 Dec current re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [Evidence and implementation order](../verification/2026-12-12-astro-delivery.md) · [History](CLOSURE_LEDGER.md) · [Themes](SYSTEM_THEMES.md)

Product snapshot 66f2d286bb7972cbc3ab9edae3abcb266d0df096. 23 Dec partial current re-verification; remaining rows are not presumed closed. MAX integrates Product. ASTRO verifies evidence. A row never grants publication rights.

## Current state

| Field | Value |
|---|---|
| Active work units | **8** |
| Direct current defects | **5** |
| Verified necessary improvements | **2** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 5

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-OUTCOME | P0 | #1239 интегрирован в f07fbff8. Дерево совпало, локально 177 PASS. Дождаться итогов push на MAIN, отдельно подтвердить доставку. | [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-RETRY | P1 | V6 теряет retryable и останавливается после 429 или ConnectTimeout. Generic теряет Retry-After, а отчёт считает безопасный pending неопределённым. Исправить вместе после P0. | [§3](../verification/2026-12-12-astro-delivery.md) |
| VCM-QUOTE-ADMISSION | P1 | #1240 8f8bb7d2. Исправить учёт read-only admission в тесте сериализации, проверить Linux Pester, повторить CI и измерить задержку writer. | [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-INTENT | P1 | #1242 e8cab315 защищает от повторного использования intent в локальных гонках. Исправить формат, проверить CI и восстановление после потери подтверждения. Отдельно V6 после смены MAIN. | [W10](../verification/2026-12-12-astro-delivery.md) |
| VCM-PRESENTATION | P1 | #1241 e2736c80 устранил ложное подтверждение Чарнока в тестах. После синхронизации проверить реальный вид, вложения и ссылку. Quiz сверить с активной версией. | [W03 и W10](../verification/2026-12-12-astro-delivery.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 3

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-EXECUTOR-CI | P1 | Устранить влияние постороннего CI на сертифицированный исполнитель при сохранении немедленного отзыва и совместимости. | [§4](../verification/2026-12-12-astro-delivery.md) |
| VCM-ACCEPTANCE | P1 | Перенести исследование прав, источников, обложки и исторического согласования в подготовку. Изолировать смену даты и адресный HOLD, сохранить актуальное разрешение. | [W03](../verification/2026-12-12-astro-delivery.md) |

## SYSTEM VERIFICATION LANES — 1

| ID | Priority | Action | Evidence |
|---|---|---|---|
| VCM-SCHEDULE-DELIVERY | P1 | QUIZ S05 v2 dispatch and stale-slot recovery are integrated and slot 2 is terminally skipped (#1401/#1402). Charnock V4 slot #11 was missed because the ENABLED and V4 calendar approval variables were empty; verify exact owner variables before slot #12 on 25 Dec. Keep runner-lag and public-readback checks separate; VK 31 deferred record still needs fresh read evidence. | [23 Dec re-verification](../verification/2026-12-23-autonomous-deep-diagnostic.md) · [W04 / W08 / §6](../verification/2026-12-12-astro-delivery.md) |
