# R29 · Self-audit round 2: line-anchor audit + strict sweep of own corpus + full independent re-run of the menu-contract pre-browser and browser phases

**Дата:** 2026-12-24 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** повторный «мощный аудит и проверка самого себя» — второй круг туда, где r28 не копал.

## 0. Восстановление (20-й сброс)
HEAD снова на базе `cfb7ff6` с битым снапшотом (проверено: **0 insertions** против origin/main) → `git reset --hard origin/main` → `c00ac18` (мой r28), status clean.

## 1. Line-anchor аудит: КАЖДАЯ ссылка `file:line` в строке матрицы — на её SHA
| Якорь (строка) | Claim | Проверка на заявленном SHA | Вердикт |
|---|---|---|---|
| `reader-controls-a11y-browser-contract.mjs:960` | r22: last-letter record @checkpoint | `5695c98b`: строка960 = `record(checks,'gill-analytics-tap-'+width,…)` | ✅ точен; на `8c68656e` та же строка = **:961** (r25) — **legitimate line-drift +1** из-за +3 коммитов, оба якоря верны для своих SHA |
| `GillSeriesMobileBar.astro:279` | `initGillAnalyticsOpticalAlignment` @checkpoint | `5695c98b`:279 = `function initGillAnalyticsOpticalAlignment() {` | ✅ |
| `series-quiz-source-handoff-browser-contract.mjs:241-315` | dock+drawer+checkLastCard @checkpoint | `5695c98b`:241 = dock-clear assertion, `checkLastCard` =:243 — блок241-315 покрывает заявленное | ✅ |
| `reader_argon_first.css:2652/:2843` | lining-nums ×2 @checkpoint | `5695c98b`: обе строки = `font-variant-numeric:lining-nums…` | ✅ |
| `reader-play-size-consistency-browser-contract.cjs:61` | rateWidth formula @checkpoint | `5695c98b`:61 = `rateWidth=…width<456 ? Math.max(24,width/2-184) : 44` (на `8c68656e`:61 = другая формула после b9f10dd8 — оба верны на своих SHA) | ✅ |
| `reader-w57-browser-visual-qa.mjs:114/:272/:357` | pilotExpected / widths / leak-guard | `5695c98b`: все три строки точны | ✅ |
| `css/floating-cluster.css:4753` | dark breath **live на Product main** | Product main `1a9b1ecc`:4753 = `html.dark .gb-ember…gbEmberBreathDark 2.8s` — **жив до сих пор** (keyframes :4748) | ✅ актуально и сегодня |
| `floating-cluster.css:4754/:4759` + `GillAnalyticsStudy.astro:84/:85` | r25 integrated-head маркеры | `8c68656e`: точны (keyframes + non-dark gate; study-limit + column-reverse) | ✅ |

**Итог:9/9 якорей верны; внутренних противоречий «960 vs 961» нет** — это дрейф строк между двумя SHA, оба записаны корректно.

## 2. Strict sweep: ВЕСЬ свой корпус через текущие (жёсткие) правила
`AUDITREPO_CHANGED_PATHS_FILE` = **все98 своих путей** (r1–r28 REPORT/README/evidence + reverify-док):
- `AUDITREPO VALIDATION: PASS`
- `AUDITREPO ARTIFACT ADMISSION: PASS`
(То есть корпус выдерживает и ужесточённые правила «Evidence anchor: <sha>» из чужого fix `16d2706e` — не только «зелёный на момент своего merge».)

## 3. Полный независимый re-run меню-контракта на точном head `8c68656e4ef`
Окружение пересобрано с нуля: blobless-clone + checkout, **node22.23.4** (`node-linux-x64@22.23.4` — сначала npm поставил v27-alpha, заменён на точный engines-floor), `npm ci` exit0 (378 packages).

| Фаза | Шаг (verbatim из workflow) | Результат |
|---|---|---|
| pre | `node --test scripts/lib/source-identity.test.mjs` | **8/8 PASS**, exit0 |
| pre | `node --check` ×5 | PASS ×5 |
| pre | `node scripts/cache-bust.js` | PASS — «Asset revisions are synchronized», **54 revision literals** (r24-claim совпал точно),12/12 authority checks |
| pre | inline-маркеры (**реальный блок** `ssm.yml:120-137`) | **7/7 PASS** |
| pre | `npm run strangler:build:production-like` | **exit0** —120 HTML, drift0, heading hygiene, **G-1…G-8 все passed** |
| pre | entrypoints (19 маршрутов, `href="/app/"`) | **PASS19/19** |
| browser | `reader-controls-residual` (`READER_CONTROLS_BROWSERS=chromium`) | **PASS (1568/1568; chromium; mobile+desktop)**, exit0 |
| browser | `site-sections-menu-filter` (`GB_MENU_FILTER_BROWSERS=chromium`) | **PASS (90 checks,3 routes; chromium)**, exit0 |
| browser | `site-sections-menu-visual` (хардкод chromium→webkit) | chromium-лег отработал без единого assertion-фейла (log:0 `AssertionError`/`✗`), падение = только запуск webkit (harness limit) — как и в r24 |

**Все pre-browser claim'ы r24 перезапущены и подтверждены во второй раз**, chromium-лиги браузерных контрактов перезапущены и зелёные. Окружение: sparticuz chromium158 + al2023 libs (nspr/nss), playwright-симлинки, `LD_LIBRARY_PATH`.

## 4. Найденный и исправленный ПРОЦЕССНЫЙ баг (собственный)
Первый прогон маркеров я сделал **по выдуманным строкам** (`gbSiteMenu`, `hMobileMenuBtn` в не том файле и т.п.) → **ложный FAIL2/7**. Замена на verbatim-блок из `ssm.yml` → **7/7 PASS**. Урок задокументирован: **контракт-строки никогда не реконструировать — только дословный блок из workflow/исходника**. Ложный результат в отчёт не попал (исправлен до пакетирования).

## 5. Свежие пины (2026-12-24T07:43Z)
- **#2583** head `8c68656e4ef` неизменен, Draft, CI **21 success/2 skipped/0 fail**; newest-комментарий по-прежнему **2026-12-22T12:42Z** → **owner-визуальная приёмка НЕ зафиксирована** → строка `GBS-READER-OWNER-VISUAL-BATCH` **OPEN** (3/4) — без изменений (ошибок в строке не найдено).
- **#2536** head снова сменился: `056f3d5feb9` → **`cb2250b48b4`** (upd01:16:25Z), non-draft — чужая полоса, read-only.

## 6. Правила
Product READ-ONLY; чужие файлы/строки не тронуты; арифметика не менялась; строка не редактировалась (ошибок нет); все правки только в своих файлах и только новые (история PR не переписывается).

## 7. Directions
1. Watch #2583 owner acceptance — единственная нитка закрытия строки.
2. #2536 `cb2250b48b4` — read-only мониторинг.
3. При следующем круге: повторить JSON/Identity/line-anchor чеки (машинные, дешёвые) — регресс-скансобственного корпуса.
