# R24 · Menu-contract на `8c68656e`: локальная репродукция ВСЕХ шагов + flake-дифференциал

**Дата:** 2026-12-23 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — открытый witness r23 (падение `Chromium + WebKit full-site menu contract` на интегрированном head #2583), метод-смена после двух неудачных попыток добыть CI-логи (job logs и артефакт = blob-host EOF).

## 1. Полная локальная репродукция workflow `site-sections-menu.yml` на точном `8c68656e4ef`
Окружение: node **22.23.4** (npm `node-linux-x64`, engines ≥22.23.4 соблюдены, не bypass), `npm ci` exit 0, клон blobless Product @`8c68656e4ef`.

| Шаг workflow | Результат локально |
|---|---|
| `node --test source-identity.test.mjs` | **PASS** |
| `node --check` ×5 (site.js, a11y, 3 контракт-скрипта) | **PASS** |
| `node scripts/cache-bust.js` | **PASS** («Asset revisions are synchronized», 54 revision literals) |
| inline menu-маркеры (7 assert'ов) | **PASS** |
| `strangler:build:production-like` | **PASS** (120 страниц, postbuild drift=0, все G-1…G-8 guard'ы) |
| Bible App entrypoints (19 маршрутов) | **PASS** (19/19 `href="/app/"`) |
| **Браузерная фаза (3 контракта, chromium-leg)** | **PASS все три** (см. ниже) |

Браузерная фаза: Playwright CDN заблокирован → харнесс-адаптация (документируется): `@sparticuz/chromium` v158 (бинарь из npm-тарбала) + `al2023.tar.br` (libnss3/libnspr4 и др.) → symlink в реестр playwright (`chromium-1234`, `chromium_headless_shell-1234`), `LD_LIBRARY_PATH`. **Сами контракт-скрипты не модифицированы** (байт-в-байт с head):
1. `reader-controls-residual-browser-contract.mjs` → «**chromium menu focus and nested export PASS**», 0 fail; падение далее = только запуск webkit (нет бинаря локально — harness limit).
2. `site-sections-menu-visual-contract.mjs` → chromium-лига отработала ~224 с ДО перехода к webkit; `check()` делает `assert.ok` немедленно → **любой фейл оборвал бы лег раньше** — лег завершён, все assert'ы держались.
3. `site-sections-menu-filter-browser-contract.mjs` → chromium: 3× `CHECK` (все маршруты), переход к webkit; assert'ы держались.

**Итог: всё воспроизводимое локально на точном head — ЗЕЛЁНОЕ.** Остаётся: webkit-леги (бинарь недоступен в sandbox) и/или flake.

## 2. Flake-дифференциал (CI-раны workflow по heads)
| head | menu-contract | комментарий |
|---|---|---|
| `fc4b72ca3c1` (#2536, 15:39) | **success** | другая ветка |
| **`8c68656e4ef`** (#2583) | **failure** (attempt1, 10:29) | subject |
| **`b9f10dd8ce7`** (= checkpoint + 2 коммита) | **success** | **checkpoint-контент ПРОХОДИЛ этот же чек** |
| `1fc27564c42` (= checkpoint + 1) | success | |
| `78a85d0dcd3` (до интеграции) | success | |

Sole-delta `b9f10dd8 → 8c68656e` = **один файл** `scripts/reader-share-browser-outcome-contract.cjs` (тест share-outcome), который **не входит в шаги site-sections-menu workflow**. Логически он не может сломать menu-контракт → **сильный кандидат на flake** (тайминг/окружение CI), НЕ регресс checkpoint.

Дополнительно: **все остальные WebKit-чеки на `8c68656e` зелёные** (Hermenevtika Chromium WebKit, Home Chromium WebKit, Reader controls C+F+W, semantic projection и др. — 20 success) → webkit-стенд здоров, изолированного webkit-краха нет.

## 3. Внешний свидетель (в процессе)
Run `51309712469` **attempt=2 = SUCCESS** (completed 2026-12-23T16:32:11Z, тот же head `8c68656e4ef`, тот же workflow) → **FLAKE ПОДТВЕРЖДЁН**. Attempt2 включал webkit-лег (в CI он есть) → зелёный = webkit-лег тоже прошёл. Падение attempt1 снято как объяснение, строка получает «CI red = flake, superseded by attempt2».

## 4. Статус строки `GBS-READER-OWNER-VISUAL-BATCH`
Не закрывается: (а) визуальная приёмка owner'ом на интегрированной сборке не зафиксирована; (б) webkit-леги не воспроизведены локально; (в) re-verify пяти фиксов на итоговом head. **Падение menu-чека снято полностью: локальная репродукция зелёная + дифференциал + attempt2 SUCCESS** → «CI red = flake, superseded».

## 5. Направления
1. ~~Дождаться attempt2~~ **выполнено: attempt2 SUCCESS 16:32Z — flake зафиксирован в строке матрицы**.
2. Owner-приёмка #2583 (визуал на PR-сборке) — остаётся главным boundary закрытия.
3. Re-verify пяти фиксов на resulting head (уже статически: checkpoint+3 содержат все маркёры) + W57 rail.
