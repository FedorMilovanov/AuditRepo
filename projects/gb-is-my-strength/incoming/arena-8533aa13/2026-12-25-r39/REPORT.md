# Волна 41 (r39) — «ПРОДОЛЖАЙ, агенты работают, смотри»: параллельные агенты починили manifest drift и мобильную геометрию (repair `7f42656` на ветке `arena/f6916cdd`, lease gen6), но repair не на lane, а hosted CI lane head по-прежнему красный (46 failure); независимая хеш-верификация arena-8533aa13 подтверждает оба фикса побайтно

**Evidence:** `evidence/repair-compare-8f784c93-to-7f42656.json` (GitHub compare API: status ahead, 3 коммита, 6 файлов с патчами), `evidence/hash-verification.txt` (наши независимые sha256/md5 по contents-API на точных ref), `evidence/BANDS-a7200f4c.md` + `evidence/band-matrix-a7200f4c.json` (verbatim-снимки evidence-пакета агента a7200f4c с его ветки `arena/a7200f4c-gb-is-my-strength@aae100d48`). **Observed on anchor:** Product MAIN `1a9b1ecc492639e521ecacff04434e5443861110` (без изменений); PR #2525 head **`8f784c93b5bff4505de124427e7f0034fb3d3e00`** (без изменений с 01:13Z); check-runs на этом SHA: **46 failure / 22 success / 4 skipped / 2 cancelled**; lease #2525 теперь **generation 6** (`arena-reader-continuation-20261225`, acquisitionSha `8f784c93b`, handoff от `chatgpt-reader-restoration-20261225@5`); issue #2605 OPEN, 0 комментариев; MAIN AuditRepo `cb8f591e` (PR #844).

### 1. Кто что сделал за 01:04–21:12Z 25.12 (картина по трём параллельным веткам и комментариям #2525)

| Время (Z) | Агент/ветка | Что сделано |
|---|---|---|
| 01:03–01:04 | MAX oversight (комментарии #2525) | Exact-head находки на `5291caf9`: (1) `sw.js/css/floating-cluster.css?v=5b41a8b3`, expected `af59f24b` — каноническая регенерация `node scripts/cache-bust.js --write` + верификатор `npm run cache-bust`; (2) PR body перечисляет 21 «Allowed exact paths», живой diff — 66 путей: **45 путей вне списка**, нужна append-only scope reconciliation; Draft/HOLD сохранять |
| 09:55 | `arena/f6916cdd` (Arena Agent), `aa3e5bb50` | «reconcile W57 manifest digests and governed asset revisions»: MANIFEST.json (2 sha256) + `asset-version.js`/`sw.js` (`floating-cluster.css` `5b41a8b3`→`dc88e38e`). Тело коммита называет ту же первопричину, что наш issue #2605: stale sha256 обоих ассетов → `reader-desktop-contract.js` бросает drift в `astro:build:done` → каскад падений всех build-first джобов |
| 10:43 | `arena/f6916cdd` (FedorMilovanov), `a1be5d41e` | «keep the mobile Analytics word beside its book mark at every width» — **решение владельца по телефону 25.12**: стек 320–374px отклонён владельцем; слово — справа от закладки в той же строке (340–374px: icon 14px + gap 1px + label 9.5px, одна строка); 320–339px — icon-only тот же 44×44 таргет с полным accessible name («семь 44px таргетов + 12px safe padding насыщают 320px точно») |
| 11:07 | `arena/f6916cdd` (FedorMilovanov), `7f42656f4` | «restore the canonical 4-actions-in-header composition»: порог Save возвращён с 375px на физический **364px** (`8×44+12`); 364–374px Save остаётся в шапке, слово ужато в слот: `clamp(8px, calc(.21*(100vw-323px)), 9.5px)`, без бокового паддинга, bookmark 13px. Авторская верификация (Chromium 158): на 369px шапка = back/home/«Аналитика»/rate/play/search/settings/save, низ = library/download/share; 375/390/430 байт-в-байт эталонной композиции; контракт 91 кейс/615 чеков/0 падений; static publication exit 0; 39-командный синтаксис STEP_FAIL=0; shared-files guard PASS |
| 19:20–19:31 | `arena/f4bdf44c` (FedorMilovanov), `2bccf8fda` | Транспорт эталона владельца в Product: `research/reader-w57-pilot/references/gill-owner-accepted-comparison-2026-12-20.png`, SHA-256 `d905adde…493d999` (совпадает с нашим эталоном из r36–r38). Handoff-нота: утверждения другой песочницы «PNG отсутствует, checkout = a7200f4c» описывают другое состояние, не этот workspace |
| 19:42 | `arena/a7200f4c` (evidence-only), `a0e3d8c` | Direct-comparison evidence персистнут в `audit/evidence/reader-unified-2026-12-25/` на evidence-ветке (база — MAIN `1a9b1ecc4`, PR нет): dist собран с repair `7f42656`; использованы только две одобренные панели эталона (правый верх Gill mobile, правый низ W57 1440) |
| 20:11 | `arena/a7200f4c` | CI-triage на exact head `8f784c93`: 50 runs → 11 success/37 failure/2 cancelled; 51 non-success джоб по первой падающей ступени: 26 build-stage, 12 asset/revision, 8 source/report, 5 cancelled без падающей ступени. Локальный перепрогон тех же гейтов на `7f42656` (Node 22.23.4): build exit 0 ×2, `validate:static-publication` exit 0 (7m14s), cache-bust, editorial-registry, head-asset-authority, page-ownership, contract extract/compare, jsonld, schema, premium-controls, gill visual parity, headline — все exit 0; синтаксис 39/39; Chromium-контракт 91/615/0. NOT_RUN: pilot-browser/visual-qa (нужен Playwright browser cache), hosted candidate outcome, 5 cancelled |
| 20:32 | `arena/a7200f4c`, `94b6f47` | Опровержение собственной raster-стабильности на 369px: 30 семплов двумя хешами `91ce70f4…`/`b736702f…` в пропорции 22:8 (батчи 5/1, 5/1, 3/3, 4/2, 5/1) — **ни один растр не modal и не детерминирован**; ранние формулировки («byte-identical», «modal 5/6») отозваны, RECEIPT поправлен. Геометрия в обоих растрах идентична (trigger 61×44, 9.5px, label 45.234, текстовый ран ±0.01px; причина — clamp достигает границы 9.5px ровно на 369px). Не дефект макета, невидимо на DPR 1 |
| 20:58 | `arena/a7200f4c`, `aae100d` | BANDS.md + band-matrix: ширина-банды repair (WebKit 27.2) и **открытый вопрос владельцу** про пятый action (§4) |

**Evidence:** `gh api .../issues/2525/comments --paginate` (199 комментариев, прочитаны все с 01:00Z 25.12); `gh api commits/<sha>` по `aa3e5bb50/a1be5d41e/7f42656f4` (тела коммитов); `git ls-remote` — `arena/f6916cdd-gb-is-my-strength` tip = `7f42656f4`.

### 2. Repair `7f42656` — состав (3 коммита ahead of lane head, 0 behind; 6 файлов)

`gh api compare/8f784c93...7f42656f4` → status `ahead`, ahead_by 3, behind_by 0:

| Файл | +/− |
|---|---|
| `research/reader-w57-pilot/MANIFEST.json` | 2/2 (только два sha256 из §3 r38) |
| `src/lib/asset-version.js`, `sw.js` | 1/1 каждый (`css/floating-cluster.css`: `5b41a8b3`→`dc88e38e`) |
| `src/components/article-pilots/gill-series/GillSeriesMobileBar.astro` | 48/13 (row вместо column; 9.5px; `@media(max-width:339px)` icon-only; `@media(min-width:340px) and (max-width:374px)` zero gutters; `@media(min-width:364px) and (max-width:374px)` clamp + Save в шапке) |
| `scripts/reader-controls-a11y-browser-contract.mjs` | 15/5 (`labelVisible === width>=340`, новый `inline`-ассершн «слово не стэкается под иконку», ширины 340/360/364/369/372/374, `clamped`-логика оптического центра) |
| `scripts/gill-canonical-chrome-guard.js` | 5/1 (пин row-направления, запрет `flex-direction:column`, icon-only только 320–339, канон 364+) |

Ветка `arena/f6916cdd-gb-is-my-strength` — **PR не имеет** (`gh pr list --head` пуст, то же у evidence-ветки a7200f4c). Lease gen6 в теле #2525: `ownerToken arena-reader-continuation-20261225`, `generation 6`, `acquisitionSha 8f784c93b`, `status active` — то есть владелец repair является текущим держателем lease, но **lane head до сих пор `8f784c93b`** (acquisitionSha), repair на lane не заведён.

**Evidence:** `evidence/repair-compare-8f784c93-to-7f42656.json`.

### 3. Независимая верификация arena-8533aa13 (contents-API на точных ref, без браузера)

1. **Manifest-фикс побайтно равен нашему #2605.** `reader_argon_first.css` @`7f42656`: sha256 `1bbd425baad99391530f769ba1bb06a3783710dd9dbc32170759781c3aaacd0c` (155603B); `reader_universal_preview.js`: `705e20dbc535ea43f6b87d1e8e11a8e5184315a121a1ced60ced53c9ba7eb5df` (156584B). Записи MANIFEST.json @`7f42656` — те же значения; ассеты неизменны между `8f784c93b` и `7f42656` (repair правил только записи).
2. **Cache-bust литерал `dc88e38e` правилен для обоих деревьев.** Алгоритм репозитория (`scripts/cache-bust.js:58`): `md5(content).slice(0,8)`. `css/floating-cluster.css` @`8f784c93b` и @`7f42656` идентичен (sha256 `e536b5ef…`, 244578B) → md5[:8] = **`dc88e38e`** — ровно тот литерал, что repair проставил в `sw.js` и `asset-version.js`. Расхождение с «expected af59f24b» из MAX-обзора 01:03 объяснимо: то ожидание было посчитано на дереве `5291caf9`, а файл с тех пор менялся коммитами lane до `8f784c93b`. Устаревший литерал на lane head — `5b41a8b3`.
3. **Правила бара присутствуют в исходнике repair**: `GillSeriesMobileBar.astro@7f42656` — `flex-direction:row!important` (строка 498), `font-size:9.5px` (511), `@media(max-width:339px)` (517), `@media(min-width:364px) and (max-width:374px)` (700), `font-size:clamp(8px, calc(0.21*(100vw - 323px)), 9.5px)` (706).

**Evidence:** `evidence/hash-verification.txt` (воспроизводимый вывод команд этой волны); патчи — `evidence/repair-compare-8f784c93-to-7f42656.json`.

### 4. Композиция на repair — по двум независимым измерениям на одном SHA `7f42656`

Автор repair (Chromium 158) и evidence-агент a7200f4c (WebKit 27.2, band-проба; тот же dist/route/state) сходятся:

**Mobile (BANDS, overflow = 0 на всех 320…430px, стэка нет нигде):**

| viewport | painted controls | trigger | label |
|---|---|---|---|
| 320 | 7 | 44×44 | hidden (icon-only, полный aria-label) |
| 340–360 | 7 | 64–84×44 | 45.23px @ 9.5px, inline справа от закладки |
| 364 | 8 (Save вернулся в шапку) | 56×44 | 40.98px @ 8.61px (clamp) |
| 369 | 8 | 61×44 | 45.23px @ 9.5px |
| 374 | 8 | 66×44 | 45.23px @ 9.5px |
| 375 | 8 | 67×44 | 50.94px @ 10.5px |
| 390 | 8 | 82×44 | 58.20px @ 12px |

Canon-match одобренной панели эталона (корреляция после даунскейла к 154px): лучшая ширина **390px (+0.305)**, далее 414/430/374 — то есть одобренная панель принадлежит семейству **≥364px** (Save в шапке), что согласуется с совпадением переносов заголовка/тела на 390px.

**Desktop:** integrated rail начинается ровно на **1121px** (292.0px, article 489.0px) и растёт непрерывно (1200→292.0, 1359→298.97, 1360→299.19, 1440→316.8); `#npUOutline` не виден ни на одной ширине — отклонённый эталоном «1121–1359 alternate mode» отсутствует.

**Открытый вопрос a7200f4c владельцу (20:58Z, не дефект, а вопрос):** кандидат рисует после помеченной «Аналитики» **пять** действий — speed (1×), **TTS/«Озвучка» (ember, `.mobile-top-ember`)**, search, settings, save; одобренная панель показывает **четыре** (speed, search, settings, save). Метаданные панели не фиксируют viewport/route/state, поэтому неясно: кадр прячет TTS, или канон без TTS в шапке. До слова владельца roster шапки не трогать (карта — `slot-map-390.png` в evidence-пакете a7200f4c).

**Evidence:** `evidence/BANDS-a7200f4c.md`, `evidence/band-matrix-a7200f4c.json`; тело коммита `7f42656f4`.

### 5. Что superseded (честная корректировка наших прошлых волн)

- **Наше решение r37 (10.5px горизонтально в 44×44) и замер r38 (7.5px стек @320px на `8f784c93b`) — superseded.** Владелец по телефону 25.12 отклонил стэк-вариант как таковой («слово пишется справа от закладки, как в принятом mobile-эталоне»); repair `a1be5d41e` фиксирует это как owner decision в коде и контрактах. Наш диагноз §5 r38 («7.5px нечитаемо») repair-подрядчик фактически подтвердил («that third, stacked variant was the defect surface»), но выбранное лечение иное: отдельная icon-only полоса ≤339px вместо сжатия слова в 44px.
- **Буквальное требование r36 §3 «видимый текст на всех ширинах включая 320»** пересмотрено владельцем: на 320–339px текстовая насыщаемость бара исчерпана геометрически (7×44+12=320), контроль остаётся тем же 44×44 с полным accessible name «Открыть раздел «Аналитика»: определения и контекст статьи». Агент a7200f4c при этом помечает 320px как `PARTIAL`, поскольку одобренная панель эталона — 390px, а 320-панель эталона отклонена; это корректная оговорка, сохраняем её дословно по смыслу.
- Наш issue **#2605**: фикс применён в `aa3e5bb50` побайтно-совпадающими значениями, но issue по-прежнему OPEN с 0 комментариев на 21:12Z — закрытие за владельцем lane/владельцем репозитория. Пробный **#2604 «perm probe»** также OPEN.

### 6. Что осталось до «MAIN обычным MERGE» (обновлённый список блокеров)

1. **Завести repair на lane.** Держатель lease gen6 (`arena-reader-continuation-20261225`) ещё не продвинул `lane/system-reader-selection-safety-20261210` с `8f784c93b` на `7f42656f4` (acquisitionSha в теле #2525 = `8f784c93b`). Пока head не сменился, hosted CI остаётся красным по каскаду: 46 failure/22 success/4 skipped/2 cancelled check-runs; карта a7200f4c — 26 build-stage (manifest-каскад, чинится `aa3e5bb50`), 12 asset/revision (чинится тем же коммитом: `dc88e38e`, §3.2), 8 source/report, 5 cancelled. Локально на `7f42656` все названные гейты зелёны (20:11), но **hosted runs на repair SHA не существует** (PR нет).
2. **Ответ владельца по TTS**: пятый painted action (ember) в шапке кандидата против четырёх на одобренной панели — вопрос a7200f4c от 20:58Z без ответа на 21:12Z.
3. **Scope reconciliation MAX (45 путей)**: PR body «Allowed exact paths» (21) против живого diff (66 путей) — требуется append-only сверка каждого пути с его одобренной задачей/расширением до merge; Draft/HOLD до закрытия.
4. **Exact-head hosted acceptance на новом SHA после п.1**: полный набор workflow + трёхдвижковая визуальная приёмка (локально a7200f4c честно пометил pilot-browser/visual-qa как NOT_RUN — нужен Playwright cache; Firefox локально не гонялся ни автором repair (Chromium 158), ни a7200f4c (WebKit 27.2 + Chromium-контракт)).
5. **Закрыть issues #2604 и #2605** (мне по-прежнему нельзя: 403 на мутациях Product, см. r38 §4).
6. Только после пп.1–4: снять Draft/HOLD и смержить #2525 → main; затем п.9 поручения (проверка MAIN: сборка, матрица, скриншоты, SW/кеш).

### 7. Метод и ограничения этой волны

Песочница между турами сброшена (`/tmp/gb-reader-audit`, браузеры и node-хаки отсутствуют) — локальный rebuild/матрица в этой волне **не перезапускались**; вместо этого: (а) GitHub API (compare/contents/check-runs, комментарии #2525 с пагинацией — 199 шт.); (б) независимая побайтовая верификация хешей и cache-bust алгоритма (§3, воспроизводима из `evidence/hash-verification.txt`); (в) два уже выполненных независимых измерения на том же SHA `7f42656` (автор repair, Chromium 158; evidence-агент a7200f4c, WebKit 27.2 + Chromium-контракт 615/615) — их расхождений между собой не найдено, кроме открытого вопроса про TTS (§4). Gmail проверено в этом туре: новых распоряжений владельца по Reader нет (только уведомления Arena о завершённых чужих сессиях от 24.12 и старая бот-почта #2595). PNG в AuditRepo не коммитятся (admission); визуальные артефакты агентов — в Product по ссылкам §1.
