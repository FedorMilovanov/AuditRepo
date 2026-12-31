# Волна 59 (r57) — LIVE MAIN MATRIX: `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` ЗАКРЫТА — live-указатель прочитан и равен текущему main `63c832e92`; матрица 64→63

**Evidence anchor:** AuditRepo MAIN `33348a82`; Product MAIN `63c832e926de6eacf8ea929f5be7c4dacd225cb5`. **Evidence:** `evidence/live-current.json`, `evidence/live-immutable-52553050977-1.json` (live readback этой волны через fetch-инструмент платформы); governed @promoted head — волна 58 (`2026-12-29-r56/evidence/deploy-recovery.txt`).

### 1. Практический результат: closure строки по полученной границе

Admission-boundary строки (волна 57): успешный деплой на текущем main + live `current.json` == promoted release + governed-пересчёт на promoted head. В этой волне получена отсутствовавшая часть — live-указатель прочитан впервые за шесть волн (sandbox-curl по-прежнему HTTP 000, но платформенный fetch работает):

- `current.json`: releaseSha == controlPlaneSha == `63c832e926de6eacf8ea929f5be7c4dacd225cb5` (текущий Product main, не двигался с волны 58), runId 52553050977 attempt 1, immutablePath `/deployments/63c832e92…/52553050977-1.json`, digest `sha256:a12558dc…`.
- Immutable-запись подтверждает: generatedAt 2026-12-29T15:56:31.718Z, 1564 файла, node 22.23.4, profiles 117 / html 116 / sitemap 106.
- Успешные деплой-раны и целость governed на promoted head — волна 58 (2 success runs, css `9719796a` == sw, argon/preview == MANIFEST).

**Диспозиция:** строка удалена из активной таблицы; счётчики 64→63 / systems 21→20 (summary + заголовок секции сверены с фактическими строками: 39+3+1+20); датированная closure-нота в Current state; запись в CLOSURE_LEDGER; `MATRIX_ID_ALIASES.json` — `retired` с причиной. Re-open требует fresh admission с воспроизведёнными promotion-failure на текущем head'е.

### 2. Заодно по первоисточникам (без изменения строк)

- **PR #2575 закрыт без merge** (2026-12-29T15:59:18Z, merged=false) — ленa b9b667e8; свидетельствую пассивно.
- **PR #2622:** по-прежнему BEHIND (head `9377cbd9`, base `077097203`, main `63c832e92`), draft; SVG-theme регрессия `GBReaderPreferences` — Reader-ланe (волна 58).
- **Product main** не двигался с `63c832e92`; новых deployable-head'ов нет — устойчивость успеха дальше будет свидетельствовать следующая волна при движении main.

### 3. Метод

LIVE MAIN MATRIX: оба MAIN SHA с remote; матрица из `origin/main`; live — платформенный fetch (не sandbox-curl); изменения только по моей строке, счётчики пересчитаны программно, coverage checker зелёный (63 active). Работа в изолированном клоне, Product READ-ONLY.
