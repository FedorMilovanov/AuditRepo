# MASTER BUG MATRIX — video-channel-manager

> SSOT for current verified necessary work only. This is a working queue, not an archive and not a mirror of the source repository.

## Current state

| Field | Value |
|---|---|
| Active work units | **4** |
| Direct current defects | **4** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **0** |
| System verification lanes | **0** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 4

| ID | Current problem | Boundary |
|---|---|---|
| VCM-SENT-RECOVERY | verified-source 760f7c42. После durable sent потеря runner лишает штатного пути подтверждения. | MAX SOLO #997. GET по точной сохранённой квитанции и условная запись. Новый runner на следующий день завершает с нулём POST. [Опыт и приёмка](../verification/2026-12-08-publication-reliability.md) |
| VCM-PUBLIC-READBACK | verified-source 760f7c42. HTTP-заглушка проходит как удаление, общий префикс href проходит как точная ссылка. | Владелец Telegram recovery #997. Различать неизвестный исход и доказанное отсутствие; проверить ссылку в конкретном посте. [Опыт и приёмка](../verification/2026-12-08-publication-reliability.md) |
| VCM-BACKLOG-COVERAGE | verified-source 760f7c42. Верхняя сводка теряет истёкшие слоты, а агрегатор может потерять ID без диагностической строки. | Владелец отчёта #997. Проверить испорченную запись, исчезнувший ledger и календарный HOLD в одном отчёте. [Опыт и приёмка](../verification/2026-12-08-publication-reliability.md) |
| VCM-CATALOG-IDENTITY | verified-source 760f7c42. Эвристика совпадения названия превращается в конкретный ID для размещения. | Владелец каталога #774. Проверить два исполнения с одинаковым названием и подтверждённую пару с изменённым названием. [Опыт и приёмка](../verification/2026-12-08-publication-reliability.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 0

| ID | Current residual |
|---|---|

## SYSTEM VERIFICATION LANES — 0

| ID | Verified work package | Next boundary |
|---|---|---|

## OWNER DECISIONS — 0

| ID | Missing decision |
|---|---|
