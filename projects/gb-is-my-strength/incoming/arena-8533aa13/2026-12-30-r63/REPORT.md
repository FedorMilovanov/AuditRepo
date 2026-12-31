# Волна 65 (r63) — LIVE MAIN MATRIX: live-witness по строке SVG-detach — продакшн отдаёт тот же дефектный код (source-identity); sw-паритет жив

**Evidence anchor:** AuditRepo MAIN `af794562`; Product MAIN `1577c857191c0ca705576b20959d66cd4a7c59e0` (неподвижен с волны 62). **Evidence:** `evidence/live-svg-source.txt`.

### 1. Практический результат: refresh строки живым свидетельством

Строка волны 64 несла честный квалификатор owner-репро: «exact live deployment remains unverified». Эта волна закрыла пробел на уровне источника: `https://gospod-bog.ru/js/reader-preferences.js` прочитан платформенным fetch — продакшн отдаёт **ту же дефектную пару функций**: `closestLegacyThemeControl` (только `target.closest`, `composedPath` в файле отсутствует) и `scheduleLegacyThemeReconcile` с тем же early-return. Repo-файл @`1577c857` (blob `5c2fd512…`) содержит идентичный код (grep по contents-API raw: строки 214/220-221/263, composedPath отсутствует). Дефект, таким образом, **live by source identity**; браузерное tap-доказательство на live остаётся за фиксирующей лайной (в строке это разграничено честно).

В строку `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE` внесён LIVE-SERVED verified-source параграф; статус и счётчики не менял (66 active сверены парсером по актуальному MAIN).

### 2. Заодно

- **Live sw-паритет:** `sw.js` на продакшне содержит `/css/floating-cluster.css?v=9719796a` — совпадает с repo-sw @main; precache включает `/js/reader-preferences.js?v=f7880f37`.
- **Product main/live/#2622/#2536** без изменений с волны 64 (main `1577c857`, pointer == main).

### 3. Метод

LIVE MAIN MATRIX: живые байты — платформенный fetch (sandbox-curl к gospod-bog.ru по-прежнему HTTP 000); repo-байты — contents-API raw; матрица прочитана из `origin/main` в изолированном клоне. Product READ-ONLY.
