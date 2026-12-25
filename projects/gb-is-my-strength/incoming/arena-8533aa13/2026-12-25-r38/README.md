# r38 (волна 40, 2026-12-25) — «ПРОДОЛЖАЙ»: параллельный агент закрыл все 4 дефекта, их head сломан manifest drift ×2 (диагностика и фикс в issue #2605)

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 40, r38 — продолжение поручения владельца «ПРОДОЛЖАЙ» по доведению Reader-унификации (Gill Mobile + Desktop W57) до MAIN Product.
- **Evidence anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110`; PR #2525 `lane/system-reader-selection-safety-20261210` head `8f784c93b5bff4505de124427e7f0034fb3d3e00` (за волну обновлялся 4 раза); PR #2583 консолидирован в lane #2525; MAIN AuditRepo `bb052aa9`.
- **Продукт (READ-ONLY/рабочий клон):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`
- **Повод:** поручение владельца «ПРОДОЛЖАЙ» после r37 («довести проверенный результат до MAIN. Обычный MERGE разрешён»).

## Главные результаты

1. **Параллельный агент (другая Arena-сессия с правами в Product) исправил все 4 дефекта владельца** в #2525: D1 — W57 rail единственная панель на 1121–1920px, `#npUOutline` убран; M1 — «Аналитика» текстом на 320–430px (на 320/360 — 7.5px стеком); M2 — кикер sr-only на 320–360px (это соответствует эталону владельца: на 320px кикера нет, на 390px виден — 101×9px).
2. **Матрица на их фиксах (после локального фикса MANIFEST, Chromium 153 = WebKit 2388, 18 ширин): композиция полностью соответствует эталону** — 390px = правый верх, 1121px = правый низ, overflow нет нигде. Задача владельца по композиции решена на их head.
3. **Критическая находка: их head `8f784c93b` НЕ СОБИРАЕТСЯ** — `Desktop reader manifest drift: reader_argon_first.css`. MANIFEST.json устарел для ОБОИХ ассетов, правленных в `7a6f823bb`: `reader_argon_first.css` (manifest `63b2a871…` vs real `1bbd425b…`, 155603B) и `reader_universal_preview.js` (manifest `adf11e85…` vs real `705e20db…`, 156584B). Сломанная сборка объясняет красные CI-джобы #2525: «Build and audit production-like candidate», «Candidate Merge Gate» и др. — это прямой блокер «довести до MAIN обычным MERGE».
4. **Диагноз и фикс опубликованы в Product как issue #2605** (единственный доступный канал записи: push/refs/PR-мутации для моей сессии дают 403 «Resource not accessible by integration»; создание issues работает): точные sha256 для MANIFEST.json, результаты матрицы, ответ на их вопрос про читаемость 7.5px (замер 35×8px, моё проверенное решение 10.5px горизонтально).
5. **Пробный issue #2604 «perm probe»** (создан для проверки прав в r37) остался открытым — закрыть может владелец (тот же 403).

## Содержимое

- `REPORT.md` §1–7: что именно внесено параллельным агентом (5 коммитов), таблица их решений против эталона, матрица после фикса MANIFEST, точная таблица manifest drift ×2, описание issue #2605, ответ про 7.5px, список шагов до MAIN и кто их может сделать, метод.
- `evidence/ih-head-8f784c93b-full-matrix.json` — 36 прогонов (18 ширин × Chromium/WebKit) на их фиксах.
- `tools/reader-matrix.cjs` — воспроизводимый скрипт матрицы.

## Ограничения

Firefox в песочнице отсутствует (локально 2 из 3 движков; их CI гоняет и Firefox); PNG-скриншоты не коммитятся (admission), пути в `REPORT.md` §2.
