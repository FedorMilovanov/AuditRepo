# Волна 33 — обновление устаревших данных: фикс Ноя подтверждён, их PR #2601 решает все мои P1

## 1. ГЛАВНОЕ: фикс Ноя ПОДТВЕРЖДЁН независимо — моя миссия «Noah missing» РЕШЕНА

**Контролирующий эксперимент (волнa 33):**

| Голова | Движок 320×760 | Результат их контракта |
|---|---|---|
| `002a37df` (PR #2536 голова, 17:02Z) | chromium | **PASS — expected=154, initial=5, fit=5, search=3** |
| `002a37df` | webkit | **PASS — expected=154, initial=5, fit=5, search=3** |
| `cb2250b48b` (старая голова) | chromium | **FAIL «Initial L0 must show every story anchor», actual ['abram','adam','david','jesus'], -noah** |

Механизм фикса — их же CSS-митигейшн `d29679a76` «fix(ci): compact 320px genealogy scrolled toolbar and widen desktop dossier tabs» (GenealogyTree.css +11/−3: компактный тулбар <63.99em, скрытие heading <479px) — устраняет сжатие канваса при скролле тулбара на 320px, которое я диагностировал в r28 CE-DIAG (scrollY 0→3429, canvas 438→384). **W14 в #798 был прав**: «owner CSS mitigation passed the exact failing 320x760 browser gate» — теперь подтверждено мной лично на обоих движках. Их утверждение «recovery PR #2597 was closed without merge per the no-competing-implementation rule» — подтверждаю как корректное; общий `projectGenealogy()` overlap suppression остаётся латентным рисом, не текущим воспроизведённым отказом.

**Мои данные r30 устарели и исправляются:** утверждение «фикса Ноя на owner head НЕТ (noah missing)» было верно для `cb2250b48b`, но owner branch теперь `d29679a76`, а PR #2536 голова `002a37df` — обе проходят гейт.

## 2. ИХ Draft PR #2601 (`248fad658c`, против owner branch) — РЕШАЕТ ВСЕ МОИ P1 ПО BROWSER BACK, независимо подтверждено

Их заявление #798 «L2 reload preserves URL, history.length=3, history index 1, activePersonId abram, camera zoom ~0.6564; immediate post-reload state remains L2» — **подтверждено мной лично, байт-в-байт**: их контракт на `248fad658c` WebKit 390×844 и 1440×1000 оба PASS (initial=5); лог `L2 before reload` и `state immediately after reload` идентичны: `href=…?atlas=svg&person=abram`, `historyLength=3`, `level=l2`, `activePersonId=abram`, `camera {x:529, y:88.76409774436092, zoom:0.6563674812030075}`.

Мой собственный улучшенный `ce-history.cjs` v3 (добавлена фаза R1 L2 reload) на `248fad658c`:

| Вердикт | `002a37df` (PR #2536) | `248fad658c` (PR #2601) |
|---|---|---|
| browserBackSkipsL1 | YES (l2→l0, L1 skipped) | **NO** |
| cameraOnBrowserBack | RESET (529,109,k0.915→631,90,k0.670) | **PRESERVED byte-exact** |
| cameraOnEscape | PRESERVED byte-exact | PRESERVED byte-exact |
| cameraOnAppBack1 | PRESERVED byte-exact | PRESERVED byte-exact |
| focusAfterBrowserBack | BODY | **g** |
| R1 L2 reload | (нет в этой голове) | **level=l2, camera 529,109,k0.915 PRESERVED, hrefBefore=hrefAfter, historyLength=6** |

То есть их PR #2601 (8 коммитов: restore L2 before person data hydrates, distinguish restored L2 from actual drawer close, avoid reopening explicitly closed restored drawer, retain person opener across Back and Forward, restore focus origin after L2 reload, owned HOME for Firefox) закрывает ВСЕ мои P1-находки r30 по browser Back (перескок L1, сброс камеры, фокус BODY). **НО PR #2601 остаётся Draft «pending final owner integration decision» — на актуальной голове PR #2536 `002a37df` регрессии browser Back живы.** Это главный открытый вопрос для владельца.

## 3. Что ещё нового на `002a37df` (сверх фикса Ноя)

GenealogyTree.tsx +33: focus management — opener ref для split view (splitOpener.current), «Подробнее» в туре ставит returnFocus на `[data-g09-tour]`, Escape-focus fallbacks с tour/exit-spatial, фокус после переключения atlasMode через requestAnimationFrame; SpatialAtlasView.css: кнопки тура min-height/min-width **44px** (touch targets). Их контракт WebKit 1440×1000 на `002a37df` — **PASS целиком** (initial=5, fit=5, search=5, spatial-atlas desktop/mobile/landscape metrics: l0Items=48, fanPersonCount=19, jesusBottom=901, legendTop=958, printSvg 1440×775, printPrimitives text=110/path=199).

## 4. Гонка Split View — ЖИВА везде (уточнение моих данных)

Моё утверждение r30 «гонка жива на owner head cb2250b48b» остаётся в силе, но уточняется: на `002a37df` WebKit 390×844 одиночно — initial=5/fit=5/search=3 проходят, но `negative witness failed for the wrong reason`, actual=`page.waitForFunction: Timeout 30000ms exceeded` (и в комбинированном прогоне — `locator.waitFor: Timeout 30000ms` на диалоге «Две родословные Христа», assertSplitLifecycle:589). **Та же гонка воспроизводится и на PR #2601 `248fad658c`** (locator.waitFor 30s timeout) — то есть их L2-фиксы её не закрывают. WebKit 1440×1000 одиночно на `002a37df` стабильно PASS (дважды).

## 5. Итог: какие мои данные устарели (полный список)

1. «фикса Ноя нет на owner head cb2250b48b (noah missing)» (r30 §4) — **устарело**: owner branch `d29679a76` и PR #2536 голова `002a37df` проходят гейт на обоих движках (доказано §1).
2. «owner head cb2250b48b» (r30 README/REPORT, REGISTER) — **устарело**: owner branch теперь `d29679a76ec1a757dbc94ba100a5efc44ba57763`.
3. «camera on browser Back RESET, L2→L0, L1 skipped, фокус BODY» (r30 §3) — **верно для PR #2536 `002a37df`, но для их Draft PR #2601 `248fad658c` устарело**: там всё исправлено (доказано §2).
4. Мой вывод «их semantic-projection-contract отсутствует на owner head» (r30 §4) — остаётся верным для `d29679a76`/`002a37df`, но их контракт в PR #2601 дополнен (+59 строк в genealogy-browser-contract.mjs).

## 6. Метод (воспроизведение)

Клон GB READ-ONLY: `git init /tmp/gb-audit && git fetch origin refs/pull/2536/head:… refs/pull/2601/head:…`; `git checkout <sha>`; `npm ci` + `NODE_OPTIONS='--require /tmp/node-ver.cjs' npm run strangler:build:production-like`; ESM-шим playwright (webkit→/tmp/webkit-install/launcher.sh, chromium→/tmp/chromium-install/chromium-launcher.sh --no-sandbox с LD_LIBRARY_PATH=/tmp/webkit-install/libs/usr/lib/x86_64-linux-gnu:/tmp/webkit-install/libs/lib/x86_64-linux-gnu); их контракт: `GENEALOGY_BROWSERS=chromium|webkit GENEALOGY_VIEWPORTS=320x760 node scripts/genealogy-browser-contract.mjs`; CE-H v3: `NODE_PATH=/tmp/webkit-install/node/node_modules ARENA_WEBKIT_INSTALL=/tmp/webkit-install DIST_DIR=/tmp/gb-audit/dist OUT_JSON=… node ce-history.cjs`. ВАЖНО: /tmp/node-ver.cjs должен использовать `Object.defineProperty(process.versions, 'node', { value: '22.23.4' })` — простое присваивание не работает.
