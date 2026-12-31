# Волна 58 (r56) — LIVE MAIN MATRIX: `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` сужена — деплой восстановился на `63c832e92` (2 success + Pages deployment), governed целы; closure ждёт live-pointer readback

**Evidence anchor:** AuditRepo MAIN `9dc6638b`; Product MAIN `63c832e926de6eacf8ea929f5be7c4dacd225cb5`. **Evidence:** `evidence/deploy-recovery.txt` (runs/jobs/deployments API + governed-пересчёты этой волны).

### 1. Практический результат: сужение строки по свежим доказательствам

Цепочка из семи провальных head'ов (волна 57 admission) прервана на текущем main: два подряд успешных `Deploy to GitHub Pages` @`63c832e92` — runs 52553050977 (15:30:50Z) и 52558041663 (15:57:29Z), attempt 1, по 2 job'а, 0 failures; deployments API показывает `github-pages` запись 8935275636 для sha `63c832e92` (15:56:37Z). Promotion-шаг, красневший на семи head'ах, demonstrably работает.

Governed на promoted head прямым пересчётом целы: css-пара сдвинулась синхронно (245545B, md5 `9719796a` == sw литерал `?v=9719796a` — в main влилась css-правка и sw обновлён парно), argon `df763beb…` и preview `705e20db…` == MANIFEST.

**Closure boundary строки не получен полностью**, поэтому строка сужена, а не закрыта: равенство live `current.json` == promoted release прочитать не удалось (egress наблюдателя к gospod-bog.ru недоступен — HTTP 000 пятую волну; TCP-коннект встаёт) и устойчивость успеха на следующих head'ах ещё не свидетельствована. В матрицу внесены: NARROWED-параграф в строку, датированная нота в Current state, запись в CLOSURE_LEDGER; арифметика без изменений 39+3+1+21=64.

### 2. Заодно по первоисточникам (без изменения строк)

- **PR #2622:** по-прежнему BEHIND (head `9377cbd9`, base `077097203`, main уже `63c832e92`), draft. Readback владельца (17:01Z): на `63c832e92` подтверждён shared `GBReaderPreferences` SVG-theme regression (`js/reader-preferences.js` blob `5c2fd512…` идентичен в #2622 и merged tree) — дефект маршрутизирован Reader-лайну; дублирующую строку не завожу.
- **#2575:** без движения (draft, head `f96a12d73`).

### 3. Метод

LIVE MAIN MATRIX: оба MAIN SHA получены с remote; матрица прочитана из `origin/main`; governed — прямой пересчёт contents-API raw; деплой-исходы — runs/jobs/deployments API. Работа в изолированном клоне (рабочее дерево загрязнено чужими файлами), Product READ-ONLY, чужие строки не тронуты.
