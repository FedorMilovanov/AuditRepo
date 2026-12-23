# R25 · Five-fix + W57 re-verify at integrated head `8c68656e4ef` — boundary reduced to owner visual acceptance

**Дата:** 2026-12-23 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — продолжение r24 (menu-contract flake confirmed); следующий boundary моей строки `GBS-READER-OWNER-VISUAL-BATCH` = «re-verify all five fixes plus the W57 rail at the resulting head».

## 0. Восстановление после 18-го сброса
Локальный HEAD платформой сброшен на базу `cfb7ff6` с битым снапшетом working tree (main-контент в40 файлах + отсутствие1388 файлов, чистые deletions без insertions — проверено `git diff origin/main --numstat`). Восстановление: `git reset --hard origin/main` → `ae8b47f`, status clean, все intake-пакеты и evidence на месте; ничего не потеряно (правки были ровно main-контентом).

## 1. Свежие находки коллег (survey, read-only)
- **CONTOUR-08 `arena-08a46aa2` package `2026-12-23`:** exact-head аудит #2536 `fc4b72ca3` (30✓/4 skipped/0 fail) + fanPreviewIds invariants review. Их claim «`Home Chromium WebKit contract = SUCCESS` at `fc4b72ca3`» **независимо подтверждён** моим собственным check-runs read; их supersession-запись о wave-21 Home-failure согласуется с моими наблюдениями.
- **Статус-изменение #2536:** PR теперь **non-draft**, head сменился `fc4b72ca3c1` → **`d1cc9758988`** (upd 17:21Z, +18 commits: A07-SIFT +2364/−44, browser-gate-2026-12-23, w37 harness, round80, `genealogy-browser-contract.mjs` +74/−35, `SpatialAtlasView.tsx` +60/−5, `spatialScene.ts` +2); CI на новом head: **32 success /4 skipped /1 cancelled /1 in_progress**. Стоячий приказ «#2536 stays DRAFT» **исполнен не owner'ом** — факт зафиксирован, вмешательство не производилось (Product READ-ONLY).
- **#2583** head неизменен `8c68656e4ef`, Draft, **CI:21 success /2 skipped /0 fail** — menu contract зелёный (attempt2, r24).

## 2. Re-verify пяти фиксов + W57 на точном head `8c68656e4ef`
Метод: свежий blobless-клон + `git grep <sha>` (точные пути найдены через `ls-tree`); CI-срез check-runs того же head (свежий API-чтение).

| # | Фикс | Маркер на `8c68656e4ef` | Статус |
|---|---|---|---|
| 1 | last-letter «Аналитика» не крадётся speed-панелью | `scripts/reader-controls-a11y-browser-contract.mjs:961` (`gill-analytics-tap-*` «last letter opens Analytics without opening speed») + `:2473` widths **17 шт. включая 401** (320,375,390,400,**401**,405,410,414,419,420,430,439,440,480,500,526,768) | ✅ |
| 2 | quiz overlay → dock + scrollable last card | `src/components/article-pilots/gill-series/GillAnalyticsStudy.astro:84` `--study-limit:min(56dvh,480px,…)` + `:85` `flex-direction:column-reverse`; контракт `scripts/series-quiz-source-handoff-browser-contract.mjs:243` `checkLastCard()`, `:282` «900px desktop: quiz stays docked below», `:288` `setViewportSize(1440,500)` | ✅ |
| 3 | dark Play breath pulse | `css/floating-cluster.css:4754` `@keyframes gbEmberBreath` + **`:4759` `:where(html:not(.dark)) .gb-ember[data-state="playing"] { animation: gbEmberBreath … }`** — токен `gbEmberBreathDark` **отсутствует** (до чекпоинта: `78a85d0d:4754` keyframes Dark + `:4759` `html.dark … gbEmberBreathDark` — LIVE). Правильный маркер фикса = удаление dark-варианта + non-dark gate (r22-формулировка «gated» = именно это) | ✅ |
| 4 | lining figures (1× glyphs) | `research/reader-w57-pilot/assets/reader_argon_first.css:2652` и `:2843` — `font-variant-numeric:lining-nums tabular-nums!important` ×2 (точные r22-якоря) | ✅ |
| 5 | rate-badge layout shift | `scripts/reader-play-size-consistency-browser-contract.cjs:43` `rateHit:…elementFromPoint`, `:61` `rateWidth = …width>=375&&width<=460?28:44`, `:64` badge width/height/rateHit asserts | ✅ |
| + | W57 unified rail | `scripts/reader-w57-browser-visual-qa.mjs:114` `pilotExpected=width>=1121`, `:217`/`:274` rail ≥290 «must not cover the paper», `:272` widths `[1359,1360,1121,…]`, `:357` «W57 JavaScript leaked below 1121px» guard | ✅ |

**CI на том же head (свежий check-runs,24 записи):** `Chromium + WebKit full-site menu contract` **success** (attempt2), `Chromium + Firefox + WebKit Reader controls and real-asset contracts` success, `Chromium WebKit reader semantic projection` success, `Browser contract` success, `Home Chromium WebKit contract` success, `validate`/`audit`/`interactive-audit` success,2 skipped autofix — **0 failures**.

## 3. Вывод по границе закрытия строки
Из четырёх условий `GBS-READER-OWNER-VISUAL-BATCH` выполнены три:
1. ✅ интеграция checkpoint → `8c68656e4ef` (r23);
2. ✅ CI на точном дереве — **полностью зелёный** (r24: menu-flake подтверждён и очищен attempt2);
3. ✅ **re-verify пяти фиксов + W57 на итоговом head — ВСЕ ПРОЙДЕНЫ** (таблица §2, настоящий репорт);
4. ❌ **визуальная приёмка owner'ом на PR-сборке — НЕ зафиксирована.**

Строка остаётся **OPEN** ровно на одном условии: owner visual verdict. Закрывать по наличию кода/zелёному CI запрещено приказом — не закрывается.

## 4. Направления
1. Watch #2583 (owner acceptance) — единственная нитка закрытия.
2. #2536 `d1cc9758988` non-draft — при необходимости read-only мониторинг CI (1 in_progress на чтении); реф04/06/09 визуальная квитанция по-прежнему у owner'а/MAX.
3. Не расширять аудит; не трогать Product.
