# Волна 34 — регрессия в их PR #2536; их PR #2601 `603f853a` решает ВСЁ (6/6 матрица PASS, гонки нет)

## 1. НОВЫЙ ФАКТ: регрессия в PR #2536 `4385cdc2` — WebKit 320×760 стабильно падает на Split View (контролирующий эксперимент)

Их новый коммит `4385cdc2` «polish(ui): refine desktop/mobile dossier tabs, museum links, and genealogy layout» (+ «count G09 fan remainder after anchor exclusion» + тесты, дифф 002a37df→4385cdc2: 17 файлов, +407/−251) **внёс регрессию**:

| Голова | WebKit 320×760 (их контракт) | Результат |
|---|---|---|
| `002a37df` (прежняя) | одиночно | **PASS — expected=154, initial=5, fit=5, search=3** (контроль, повторно подтверждён) |
| `4385cdc2` (новая, 20:10Z) | одиночно, 2 прогона | **FAIL — «Две родословные Христа» dialog, locator.waitFor Timeout 30000ms, assertSplitLifecycle:589; initial=5/fit=5/search=3 проходят, но negative witness «failed for the wrong reason»** |

То есть чистый контролирующий эксперимент: тот же контракт, тот же вьюпорт, соседние коммиты — прежняя голова проходит, новая стабильно падает (два прогона подряд, не флаки). Причина — новый коммит «polish(ui)» в `4385cdc2`. **Ной при этом жив на `4385cdc2`**: chromium 320×760 PASS (initial=5, fit=5, search=3) — их новые коммиты Noah-гейт не сломали.

## 2. ИХ Draft PR #2601 `603f853a` — РЕШАЕТ ВСЁ, независимо подтверждено (полный контрольный прогон)

Их новая голова `603f853a` «Merge certified G09 owner candidate into L2 history branch» (слили owner candidate в L2-ветку). Полная матрица их контракта на `603f853a`:

| Движок \ Вьюпорт | 320×760 | 390×844 | 1440×1000 |
|---|---|---|---|
| chromium | **PASS** (initial=5, fit=5, search=3) | **PASS** (initial=5, fit=5, search=3) | **PASS** (initial=5, fit=5, search=5) |
| webkit | **PASS** (initial=5, fit=5, search=3) | **PASS** (initial=5, fit=5, search=3) | **PASS** (initial=5, fit=5, search=5) |

**Все 6 матричных ячеек PASS целиком, exit=0 — БЕЗ гонки Split View и БЕЗ negative witness fail** (на `4385cdc2` WebKit 320×760 при этом FAIL — см. §1).

Мой `ce-history.cjs` v3 на `603f853a` (WebKit 1440×1000):
- `browserBackSkipsL1: NO`; `cameraOnBrowserBack: PRESERVED byte-exact` (H4→H5: 529,109,k0.915 → 529,109,k0.915); `focusAfterBrowserBack: g` (H5: level=l1, g[abram]);
- `cameraOnEscape: PRESERVED byte-exact`; `cameraOnAppBack1: PRESERVED byte-exact`;
- **R1 L2 reload: level=l2, camera 529,109,k0.915 PRESERVED, hrefBefore=hrefAfter (`?atlas=svg&cluster=abraham-descendants&person=abram`)**.

Их PR #2601 (включая слитый owner candidate с фиксом Ноя и L2-фиксы) закрывает ВСЕ мои P1-находки: Noah L0 anchor, browser Back (L1 skipped), камеру при browser Back, фокус BODY, L2 reload, гонку Split View. **НО PR #2601 по-прежнему Draft «pending final owner integration decision».**

## 3. ERRATA r31 §4 — «гонка на PR #2601 не закрыта» УСТАРЕЛО

В r31 §4 я писал: «Та же гонка воспроизводится и на PR #2601 `248fad658c` (locator.waitFor 30s timeout) — то есть их L2-фиксы её не закрывают». Это было верно для головы `248fad658c`, но **на новой голове PR #2601 `603f853a` (merge owner candidate в L2-ветку) гонки НЕТ ВООБЩЕ** — WebKit 320×760/390×844/1440×1000 все PASS целиком (§2). Уточняю: гонка была артефактом головы `248fad658c`; в `603f853a` она закрыта. Остальные числа r31 (002a37df PASS initial=5, cb2250b48b FAIL noah, L2 reload preserved байт-в-байт) сверены с логами — верны.

## 4. Итог: полная картина голов (2026-12-24, вечер)

| Голова | Ной 320×760 | Browser Back | Гонка Split View | L2 reload |
|---|---|---|---|---|
| `002a37df` (PR #2536 прежняя) | PASS (cr+wk) | L1 skipped, камера RESET, BODY | 390×844 wk negative witness; 320×760 wk PASS | — |
| `4385cdc2` (PR #2536 новая, 20:10Z) | PASS (cr) | не менялся | **320×760 wk FAIL стабильно (РЕГРЕССИЯ polish(ui))** | — |
| `603f853a` (PR #2601, 19:49Z, Draft) | PASS (cr+wk) | **всё исправлено** | **НЕТ (6/6 PASS)** | **preserved байт-в-байт** |

Вывод для владельца: интеграция PR #2601 `603f853a` закрывает все подтверждённые P1; актуальная голова PR #2536 `4385cdc2` содержит новую регрессию WebKit 320×760, которой не было в `002a37df`.

## 5. Метод

Клон GB READ-ONLY (`git init` + `fetch refs/pull/2536/head refs/pull/2601/head`), `npm ci` + `strangler:build:production-like` (NODE_OPTIONS='--require /tmp/node-ver.cjs' с Object.defineProperty), ESM-шим playwright, их контракт `GENEALOGY_BROWSERS=… GENEALOGY_VIEWPORTS=… node scripts/genealogy-browser-contract.mjs`, CE-H v3 с фазой R1. Среда пересоздана по рецепту r31 §6 после очередного сноса /tmp песочницей.
