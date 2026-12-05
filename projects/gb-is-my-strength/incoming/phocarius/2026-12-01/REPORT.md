# REPORT — SLOT 9 (карты, атлас, генеалогия, структурированные исследования) @ b3b054c

> **MAX integration boundary (2026-12-05):** This packet preserves the historical `b3b054c` audit and independent glyph-scanner red-team receipts, not current whole-project certification. P9-01/02 were independently confirmed on later Product `dba57331` and absorbed into existing `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` by AuditRepo [#663](https://github.com/FedorMilovanov/AuditRepo/pull/663). They concern public data, not reader-visible UI on withheld maps. Native `hе` and `Чекy` examples are repaired; dead legacy/frozen research copies retain separate lifecycle boundaries. Product [#2431](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2431) repaired the selected-root and missing-coverage map publication guard; distinct llms/inbound-link policy and historical mapScopes self-description findings are not automatically closed or newly admitted. The genealogy 154-person projection and 25 affected Scripture verses are historical snapshots, not freshly recounted. Genealogy has an active owner and [living Product plan](https://github.com/FedorMilovanov/gb-is-my-strength/blob/80421c9685a99b6d9c76d5e9f8cf844ba1271a9c/docs/GENEALOGY-DEVELOPMENT.md); do not duplicate that lane. Retain the source/reader visibility distinction, positive and negative glyph fixtures, and unresolved archaeology/raw-publication owner decisions. Author's final handoff declares OWN_TASK_DONE; no new general scan required. Current dispositions belong to [MASTER](../../../verified/MASTER_BUG_MATRIX.md).

**АГЕНТ ФОКАРИЙ (Phocarius)** — direction slot 9 per `arena/4f9b7c96-auditrepo` (`0x4f9b7c96 mod 10 = 8 → slot 9`). Slot 9 свободен в текущей волне: open AuditRepo PRs на момент проверки — #610 (slot3/group3), #608 (Факел-8), #607 (SLOT 7), #606 (группа 4), #545/#544/#543/#538 (старые прототипы) — никто слот 9 не заявлял.

---

## A. Метаданные и адмиссия

| Поле | Значение |
|---|---|
| project | gb-is-my-strength (https://gospod-bog.ru) |
| source_repo | FedorMilovanov/gb-is-my-strength (READ-ONLY клон `/home/user/product-checkout`) |
| audited_anchor | `b3b054c3126a1f15f3a4107764127584c44932c0` (Product main) |
| branch_or_event_context | AuditRepo ветка `arena/4f9b7c96-auditrepo` от main `f7d8b98`; программа GOSPOD-BOG SUPER MAX, wave 2026-12-01, десять агентов |
| agent | АГЕНТ ФОКАРИЙ (Phocarius) |
| date | 2026-12-01 |
| environment | E2B sandbox, Debian, Node 22; source-audit + live W1 fetches; без сборки dist и без браузера (см. H) |
| report_type | source-audit (per `PROJECT_META.yml`) |

**Admission-поля (для каждой находки ниже):** signal-class, exact-anchor, proof-state, claim-boundary, preservation-boundary, semantic-owner — заданы в карточках D.

**Дополнительный якорь (W1/W5):** `https://gospod-bog.ru/deployments/current.json` → `releaseSha = b3b054c3126a…` = audited_anchor. Прод-дистрибутив идентичен проверяемому HEAD; все live-свидетельства относятся к тому же артефакту.

**ВАЖНАЯ КОРРЕКЦИЯ раннего наблюдения сессии:** при fetch_page JSON-файлов (`/karty/shvatim/route.json`) HTML-теги внутри строк JSON (`<div class="verse">`, `<span class="he-tr">`) конвертируются в markdown и исчезают, из-за чего поля `bible`/`he_deep` выглядят «склеенными» («…».ИИСУС НАВИН 10:12-13; «יְהוּדָהЙехудаОт ידה»). Это **артефакт инструмента чтения, НЕ дефект и НЕ признак старой ревизии**: в исходнике на HEAD все 11 `route.json` используют HTML-формат `<div class="verse">…<span>REF</span></div>`, 0 склеенных ссылок; `releaseSha` подтверждает совпадение прод↔HEAD. Никаких «plain-text bible» в live-дефектах не заявляется.

---

## B. Инвентаризация — волны 0–1 (authority/baseline + site census)

**WAVE 0 (база):** прочитаны `AUDITREPO_OPERATING_MODEL`, `PROJECT_META.yml`, `CONCURRENT_EDIT_PROTOCOL`, `MULTI_WITNESS_VERIFICATION_PROTOCOL`, `LOCAL_EXECUTION_RESOURCE_PROTOCOL`, `DOC_MAP.md`; в Product — `AGENTS.md`, `AGENTS-REFERENCE.md`, `docs/OWNER-INVARIANTS.md`, `docs/DOCUMENT-AUTHORITY.md`. SHAs совпали с выданным контекстом (Product `b3b054c`, AuditRepo main `f7d8b98`). Открытые Product PR: #2408 (print closing inscription) + dependabot #2402–2404 — не пересекаются с моим слотом.

**WAVE 1 (ценз, все знаменатели посчитаны скриптами из исходников @ b3b054c):**

| Источник | Знаменатель | Примечание |
|---|---|---|
| `migration/page-ownership.json` | **114 routes** = 113 `production-dist` + 1 `copy-as-built-asset` (`/konfessii/russkij-baptizm/_app/`) | все 13 karty/map/rodosloviye astro-owned, включая 8 hold-страниц |
| `data/route-profiles/*.json` | **115 файлов** | на 1 больше, чем routes — несогласованность знаменателей сохраняется, честно фиксирую (расхождение 114/115/104/105/43 не закрыто ни одним источником) |
| sitemap.xml | **104 loc** | из karty только `/`, `/avraam/`, `/ishod/` (остальные 8 карт `seo.indexable:false`) |
| feed.xml / feed-pastor-series.xml | 82 + 2 записи | |
| `data/search-manifest.json` | **105** (генер. 2026-11-23) | `/map/` «Атлас исследований», `/rodosloviye/` «Родословие от Адама до Христа» |
| `data/public-content-baseline.json` | **43** (2026-06-22) | устаревший baseline |
| `data/series.json` | 8 серий | |
| Astro routes | hub `src/pages/karty/index.astro` = 787-символьная тонкая обёртка; 8 hold-страниц = `<KartyHoldingPage slug=…/>` | |

**Два статуса карт (не путать):** hub-витрина (1 «открыта» = avraam; 9 «на аудите»; 0 «черновиков») и publication: 8×`temporary-placeholder` + `withheld`, avraam `none`(published), ishod `ready + withheld` (indexable, но вне hub), nachalo `draft + withheld` (0 сюжетов, ждёт G9). Хаб использует governed audit inventory «1 published, 9 audit-pending» — согласовано с live `/karty/` («1 карта открыта / 9 на аудите / 0 черновиков на витрине»).

---

## C. Глубокая работа — волны 2–6 в слоте 9 (фактический объём)

1. **Карты (11 route.json + app-скрипты + движок):** полный codepoint-скан mixed-script токенов по всем `karty/**` (json/js/html) + `data/atlas/**`, `data/genealogy/**`, `data/karty/**`, `data/glossary.json`, `data/term-links.json`; `node scripts/validate-map-routes.js` — **PASS** @ b3b054c (11 routes: avraam 22/8/5, early-church 11/4/5, ishod 11/6/4, maccabim 12/5/6, melachim 17/6/7, nachalo 9/5/0, pavel 10/3/4, revelation 7/1/5, shoftim 12/6/6, shvatim 18/3/5, yeshua 15/5/5); кросс-ссылки `stories[].place_ids/stage_ids` и timeline → все резолвятся (11/11 OK); `bible`-поля — HTML-формат везде (0 склеенных ссылок на HEAD).
2. **`hе`-applicability (открытый вопрос):** закрыт — см. P9-03.
3. **Генеалогия:** `node scripts/genealogy-runtime-data-boundary.mjs`, `genealogy-v2-publication-audit.mjs`, `genealogy-v2-publishable-audit.mjs` — все **PASS** @ b3b054c; ровно два известных блокера (dataset draft + RU_REVIEW_QUEUE 2825) = статусу PROGRAM Wave 4 OPEN.
4. **Глоссарий:** `data/glossary.json` — 137 terms / 379 aliases (в MASTER-строке было 130/370 — рост, не расхождение); шесть same-concept пар присутствуют; инфлектные заголовки «Кархемише», «козьего двора» на месте.
5. **Атлас:** `data/atlas-inventory-baseline.json` против route.json — все карты совпадают по счётчикам, кроме avraam (22 записи vs 19 в инвентаре = **definitional**: 19 route_places + 3 context по `meta.stats`; типы: main 14, cand 3, lot 2, ctx 2, region 1) — НЕ дефект, оборонительная пометка.
6. **W1 live:** `/karty/`, `/karty/avraam/` (текстовая версия), `/karty/shvatim/route.json`, `/karty/avraam/avraam-app.js`, `/data/genealogy/v2/name-etymology.json`, `/deployments/current.json` — все 200/содержимое соответствует HEAD.

---

## D. Новые находки

### P9-01 — Машинно-переводный мусор и смешанные письменности в `karty/shvatim/route.json:524` (Иерихон, `arch`) — CONFIRMED-CURRENT
- **Что:** одно поле `arch` содержит четыре дефекта сразу:
  - `Кенyon` (U+041A U+0435 U+043D + **U+0079 U+006F U+006E**) — смешанное написание фамилии Кеньон (Kathleen Kenyon);
  - `叙述у` (U+53D9 U+8FF0 + U+0443) в «библейскому叙述у о падении стен» — иероглифы китайского (叙述 = «повествование») в русском слове;
  - `прокляl rebuilding` — английское слово `rebuilding` (U+0072…U+0067) в русском тексте (должно быть «восстановление/перестройку», 3Цар 16:34);
  - «Пружина Айн-эс-Султан — источник» — false-friend: spring (водный источник) переведено как «пружина» (механическая); само предложение глядословит «— источник».
  - *Отдельно, UNPROVEN (не заявляется дефектом):* атрибуция «Bartolini (1997–2010)» раскопкам Телль эс-Султан — итальянские сезоны Sapienza связывают с Lorenzo Nigro; требует источника, помечено HOLD.
- **Свидетели:** W2 codepoint-разбор исходника @ b3b054c (python, exact codepoints выше); **W1 live**: `https://gospod-bog.ru/karty/shvatim/route.json` (chunk 3) возвращает идентичный текст `Кенyon…叙述у…rebuilding`; W5 `/deployments/current.json` releaseSha = b3b054c.
- **signal-class:** editorial-data / machine-translation residue. **exact-anchor:** `karty/shvatim/route.json:524` (place `jericho`, поле `arch`).
- **proof-state:** FAIL (дефект подтверждён) для токенов; UNPROVEN для «Bartolini». **applicability:** CONFIRMED-CURRENT.
- **claim-boundary:** карта shvatim = `temporary-placeholder + withheld`, hold-страница не рендерит контент (robots `noindex`, `data-pagefind-ignore`); но `route.json` публично раздаётся из dist (PUBLIC_DIRS `karty`) — дефект в **публично доступных данных**, читательский UI-экспозиции сейчас ноль.
- **preservation-boundary:** `karty/**` — контентные данные, не protected-ключи (`karty/_engine/**` защищены); правка — через объявленную data authority карт (см. reverify 2026-10-26 §20), не агентом.
- **semantic-owner:** map route.json data authority + systemic owner SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE.
- **Класс/приоритет:** DEFECT (editorial), **P2** (сильное текущее свидетельство W1+W2). Плюс: расширяет queue 2026-10-27 (там `Кенyon`, `библейскому叙述у`, `rebuilding` уже числились как fixtures — теперь у них есть projection-witness в виде публичного URL).

### P9-02 — Mixed-script одиночные гомоглифы в route.json удерживаемых карт — CONFIRMED-CURRENT
- **Что:** `Газa` ×2 в `karty/early-church/route.json:206` (U+0413 U+0430 U+0437 **U+0061** — латинская a; «Дорога Иерусалим–Газa… Газa — филистимский/эллинистический город»); `Элияhу` ×1 в `karty/melachim/route.json:308`, `he_deep` (U+042D U+043B U+0438 U+044F **U+0068** U+0443 — латинская h; «Ха-Кармель · Элияhу»). Оба токена проходят все текущие гарды (см. P9-04).
- **Свидетели:** W2 codepoint-разбор @ b3b054c; W1 по механизму: route.json удерживаемых карт публично раздаются (живой пример shvatim подтверждён напрямую); live-фетч early-church/melachim не делался — граница честная.
- **signal-class:** mixed-script homoglyph. **exact-anchor:** `karty/early-church/route.json:206`; `karty/melachim/route.json:308`.
- **proof-state:** FAIL для токенов (подтверждены в исходнике). **applicability:** CONFIRMED-CURRENT.
- **claim-boundary:** обе карты `temporary-placeholder + withheld` — hold-UI ничего не рендерит; экспозиция = публичный JSON. Live-доступность конкретно этих двух файлов не фетчилась напрямую (см. H).
- **preservation-boundary / semantic-owner:** как P9-01.
- **Класс/приоритет:** DEFECT, **P2**. Идут в fixtures-очередь systemic-строки (2026-10-27 явно просил не плодить строки), с новым статусом «projection witness есть».

### P9-03 — `hе` в legacy-тени `karty/avraam/avraam-app.js` — PARTIAL-NARROWED (нативный путь чист)
- **Что:** единственный остаток `hе` (U+0068 + U+0435) — `karty/avraam/avraam-app.js:52` («имя брата Аврама … (с `hе`)»). Нативный путь **исправлен**: `karty/avraam/route.json` содержит чистое `(с <em>he</em>)` (U+0068 U+0065 — кодпойнты проверены). Где живёт `avraam-app.js`: его загружает только legacy `karty/avraam/index.html:2374`; этот index.html **не попадает в dist** — `/karty/avraam/` astro-owned, `copy-legacy-to-dist.js` пропускает его (`shouldSkipLegacyFile` → routeForFile('/karty/avraam/') ∈ astroRoutes). Сам `avraam-app.js` копируется в dist и **публично раздаётся** (W1: `https://gospod-bog.ru/karty/avraam/avraam-app.js` отдаёт файл), но ни одна задеплоенная страница его не исполняет (нативная `AvraamMap.astro` грузит `../_engine/map-engine.js` + `route.json`; её header-комментарий: «Replaces the old cinematic-only avraam-app.js»). Там же: `Tелль` (U+0054+…) :929 и `layout-irован` :1542 (комментарий).
- **Свидетели:** W2 (кодпойнты, grep-потребители), W1 (live-доступность файла), W5 (механика copy-legacy-to-dist + page-ownership).
- **signal-class:** mixed-script residual in dead legacy asset. **exact-anchor:** `karty/avraam/avraam-app.js:52` (+929, +1542).
- **proof-state:** FAIL для наличия токена; N/A для читательской видимости. **applicability:** PARTIAL-NARROWED — проявление «native clicks expose visible `hе`» из MASTER-строки (2026-10-27) сейчас **STALE-ON-CURRENT-HEAD** (route.json чист, нативная панель показывает `<em>he</em>`); residual = source-surface + мёртвый публично раздаваемый ассет.
- **claim-boundary:** «публично раздаётся» ≠ «читатель видит»: исполнения на проде нет.
- **preservation-boundary:** legacy-файл вне `_engine`-защиты; ретир/правка — решение владельца (см. I).
- **semantic-owner:** avraam map data authority.
- **Класс/приоритет:** DEFECT (cleanup) / близко к OWNER DECISION, **P3**.

### P9-04 — Корневая причина класса: гарды не покрывают JSON/JS-наполнение карт (SYSTEMIC ROOT, подкрепление существующей строки)
- **Что:** `scripts/validate-map-routes.js` содержит ровно **3** `PROTECTED_MAP_NAME_FIXTURES` (Аварон→Аарон; Чекy→Чеку; `<em>hе</em>`→`<em>he</em>`) и сканирует `karty/**` (.json/.html) + `src/components/karty`, `src/pages/karty` (.astro/.mdx); `scripts/lib/mixed-script-tokens.js` сканирует **только собранный HTML** (READABLE_ATTRS: alt/aria-label/aria-description/title/placeholder + META) — не `karty/**/*.json`, не `.js` под karty, не `data/**`. `article-qa.js` (SCAN) тоже не захватывает `karty/**/*.json` (уже в MASTER). В результате все токены P9-01/02/06 проходят `npm run maps:validate` (PASS) при своём наличии в HEAD.
- **Свидетели:** W2 (исходники гард + PASS validate-map-routes при наличии токенов), W5 (замыкание surface-определения). **proof-state:** FAIL (пробел подтверждён). **applicability:** CONFIRMED-CURRENT.
- **claim-boundary:** заявляется как подкрепление существующей OPEN-строки `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`, **не новая строка** (по правилам отсутствия параллельных бэклогов и по просьбе reverify 2026-10-27 использовать эти токены как fixtures при закрытии systemic owner).
- **semantic-owner:** владелец `scripts/validate-map-routes.js` / `scripts/lib/mixed-script-tokens.js`.
- **Класс/приоритет:** SYSTEMIC ROOT, **P2** (блокирует закрытие строки). Closure-spec из reverify 2026-10-26 §20 остаётся эталонным: один owner корпуса source+final-publication (проза + JSON карт + quiz/metadata + print/AT + dynamic), Unicode-aware токенизация, allowlist для реальных `PDF-архив`/`3D-карта`, негативные фикстуры.

### P9-05 — `Чекy`: исправлено на HEAD (FIXED-CURRENT для копии route.json)
- **Что:** `karty/ishod/route.json:589` «Суккот = Чеку» = U+0443 (кириллическая у) @ b3b054c; фикс — merge `1c2668f` (#2397 «fix(maps): correct mixed-script map copy and guard known regressions»). Остаток `Чекy` (U+0079) ×2 только в `research/PIHAHIROTH_HISTORICAL_ROUTE_2026-08-02.json` — байт-замороженный форензик-снимок, `NEVER_COPY` (`research/`), **намеренно вне** скан-скоупа гарда (комментарий в validate-map-routes.js).
- **Свидетели:** W2 codepoint + W6 (`git log -S 'Чекy'` → 1c2668f), W1 (releaseSha = b3b054c). **proof-state:** PASS для исправления. **applicability:** FIXED-CURRENT (route.json-копия); research-копия = STALE-как-публикуемая (не публикуется вовсе).
- **Вердикт для MASTER-строки** `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` по этому токену: доказательство «источник существует и в route JSON, и в research-проекции» **STALE-ON-CURRENT-HEAD** для route JSON; строка остаётся OPEN по системному корню (P9-04) и новым токенам (P9-01/02/06).
- **Класс/приоритет:** подтверждение закрытия частного проявления; строка не трогается без systemic-владельца.

### P9-06 — Остаточные токены в раздаваемых `data/**`-файлах — CONFIRMED-CURRENT (fixtures-очередь)
- **Что:** `началo` (U+043D U+0430 U+0447 U+0430 U+043B **U+006F**) в `data/genealogy/v2/name-etymology.json` `_meta.expansion` («(началo Иего-/Ио-…)»); `conformировавшийся` / `conformироваться` ×2 в `data/term-links.json` (brief-поля). Оба файла раздаются из dist (PUBLIC_DIRS `data`; INTERNAL_SOURCE_DIRS только `data/bible`).
- **Свидетели:** W2 codepoint-разбор; **W1 live**: `https://gospod-bog.ru/data/genealogy/v2/name-etymology.json` — 200, 18 chunks, токен `началo` виден в `_meta` (прямое projection-witness). Для `term-links.json`: grep по src/scripts/js **не нашёл потребителей** (ни сборка, ни рантайм) — файл мёртвый, но раздаётся.
- **signal-class:** mixed-script / data-copy residue. **exact-anchor:** `data/genealogy/v2/name-etymology.json` (`_meta.expansion`); `data/term-links.json`.
- **proof-state:** FAIL (наличие подтверждено). **applicability:** CONFIRMED-CURRENT (публично раздаются; UI не рендерит).
- **claim-boundary:** раздача ≠ читательская видимость; name-etymology — фаза1-тултипы, «постоянно не показывается».
- **semantic-owner:** genealogy data authority / glossary-link data authority.
- **Класс/приоритет:** DEFECT (data-copy), **P3** — в fixtures-очередь systemic-строки, отдельные строки не заводятся.

### P9-07 — Полный сырой genealogy-v2 датасет публично раздаётся — OWNER DECISION (наблюдение, не строка)
- **Что:** весь `data/genealogy/v2/` (включая помеченный «phase1-draft — НЕ подключать в рантайм», 3056 persons / 2053 edges) попадает в dist и публично фетчится (W1: name-etymology.json 200). Сам рантайм-контур чист: `genealogy-runtime-data-boundary.mjs` — 19 runtime-файлов, режим publishable-v2, 0 ссылок на raw/legacy; UI использует курируемое подмножество 154/3056 (`partial-by-design`).
- **Свидетели:** W1 + W2 + W3 (аудит-скрипты PASS). **proof-state:** PASS для факта раздачи; оценка «так надо/не надо» — UNPROVEN (это решение владельца).
- **claim-boundary:** граничит с существующей строкой `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (там — reader-leak через map-проекции, 14 IDs/21 claims/80 sources). Это **смежное** наблюдение о политике публикации данных: публичная раздача черновика ≠ reader-leak. Прикладывается как supporting-свидетельство, новая строка не создаётся.
- **semantic-owner:** владелец политики публикации data/ (document-authority). **Класс/приоритет:** OWNER DECISION, **P3**.

---

## E. Корневые причины (волна 8)

1. **Единый корень всех mixed-script находок** — тот, что уже описан в `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`: машино-переводный конвейер кладёт в данные артефакты (латинские гомоглифы, целые английские слова, китайские иероглифы, false-friend переводы), а проверочный контур смотрит не на все поверхности (только собранный HTML + 3 фикстуры в map-гарде). P9-01/02/03/06 — один класс, разные поверхности.
2. **Двойственность «раздаётся / рендерится»** — `copy-legacy-to-dist.js` публикует `karty/**` и `data/**` целиком (кроме `data/bible`, `research/`, `docs/`, `migration/`), поэтому содержимое удерживаемых карт и черновиков данных доступно по прямым URL при нулевой UI-экспозиции. Дефекты копий данных нужно фиксить до возврата карт на витрину, иначе они станут reader-visible автоматически.
3. **Знаменатели учёта** (114/115/104/105/43) не сводятся друг с другом ни одним источником — процедурная слабость, не дефект продукта.

---

## F. Вердикты по блокам MASTER (волна 7, мой слот, @ b3b054c)

| Блок MASTER | Вердикт | Основание |
|---|---|---|
| SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE (OPEN) | **PARTIAL/NARROWED** — строка остаётся OPEN | `Чекy` route-копия FIXED-CURRENT (P9-05); класс CONFIRMED-CURRENT: P9-01/02/06 + пробел гардов P9-04; evidence «2 источника Чекy» частично STALE |
| GBS-GLOSSARY-CONCEPT-IDENTITY-CONSOLIDATION | **CONFIRMED-CURRENT** | 137 terms/379 aliases; все 6 пар (regula fidei/правило веры, pactum salutis/завет искупления, antinomianism/антиномианизм, well-meant offer/искреннее предложение, free offer/свободное предложение, особые/партикулярные баптисты/Particular Baptists) + инфлектные заголовки «Кархемише», «козьего двора» на месте |
| GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK (OPEN) | **не перепроверялся в этом проходе** | см. H; supporting-наблюдение P9-07 приложено |
| GBS-AVRAAM-MAP-HEADING-LOST-ON-READY (closed) | spot-check **PASS**, регрессии не видно | `AvraamMap.astro` содержит h1-структуру; live-страница отдаёт корректный заголовок |
| SYS-GENEALOGY-WEBKIT-WITNESS (closed) | не перепроверялся | W4/браузерный, вне прохода |
| SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION, SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY, SYS-READER-PRINT-ACTION-LABEL-SEMANTICS, SYS-READING-TABLE-KEYBOARD-SCROLL, GBS-CUSTOM-FONT-MATRIX-MIXED-FAMILY-RENDERING | **не перепроверялись** | требуют W4 (браузер/визуал) — вне ресурсного протокола этого прохода; не заявляю ни подтверждения, ни опровержения |

Открытые PR других участников (#610 slot3, #608, #607 SLOT 7, #606 group 4) — пересечений с моими находками нет (они про speakable/цитаты/богословие); дублей не вижу.

---

## G. Red team (самокритика)

1. **«Live-ревизия старее HEAD» — было ошибкой.** Причина: fetch_page снимает HTML-теги внутри JSON-строк. Исправлено через `releaseSha`-свидетельство и codepoint-проверку исходника. Никакие «склеенные ссылки» не заявляются как дефект.
2. **`прокляl` — false-positive.** Подозрение на латинскую `l` опровергнуто кодпойнтами: U+043B (кириллическая) во всех вхождениях.
3. **«Газa»-ловушка повторилась?** Нет: на этот раз токен искан регуляркой по mixed-script и подтверждён точными кодпойнтами (U+0061 в обоих вхождениях), а не «первым похожим совпадением».
4. **Не раздуваю статус удерживаемых карт.** Токены P9-01/02/06 находятся в публично раздаваемых данных при нулевом UI-рендере; я явно не называю их «читатель видит». По просьбе reverify 2026-10-27 отдельные MASTER-строки не заводятся — всё идёт fixtures-очередью к существующей systemic-строке.
5. **`hе` не выдаю за живой UI-дефект.** Нативный путь чист; мёртвый legacy-ассет помечен как PARTIAL-NARROWED, а проявление 2026-10-27 — STALE-ON-CURRENT-HEAD.
6. **«Bartolini» не выдаю за ошибку** — UNPROVEN/HOLD, требуется источник.
7. **Счётчик avraam 22 vs 19** — не дефект (definitional, разобрано в C.5).

---

## H. Границы покрытия (что НЕ проверено)

- **Не читаны** `docs/WORK_MODES.md`, `docs/ARTICLE-STANDARD-CHARTER.md`, `docs/EDITORIAL-SOURCE-POLICY.md`, `docs/CONTENT-QUALITY-REQUIREMENTS.md`, `data/document-authority.json` (WAVE 0 leftovers) — приоритет был отдать отчёт; на выводы не влияет, но полнота волны 0 неполная.
- **Не запускалась** `npm run strangler:build:production-like` и вообще тяжёлые job (LOCAL_EXECUTION_RESOURCE_PROTOCOL: ≤1 HEAVY на workstation, admission controller не развёрнут → fail-closed); report_type source-audit. W3-дист-проверки заменены W1 live-фетчами + W5-анализом скриптов сборки.
- **Нет W4** (браузер/визуал): smoke:maps, mobile, overlay:map:browser:test, a11y — не выполнялись. Стратегическая карта `/map/`, `/rodosloviye/` live не открывались (только данные/поиск-манифест).
- Live-фетч напрямую делался для shvatim route.json и avraam-app.js; **early-church/melachim route.json live не фетчились** (их публичность — по общему механизму PUBLIC_DIRS, не прямым свидетельством).
- Квизы: в слоте 9 нет отдельного quiz-корпуса (diotrophes-черновики в `data/` — статьевый слот); глубоко не проверял. Легенды/подписи карт — структурно (схема route.json), не визуально.
- Статьи/проза (слоты 1–5), теология/история (6–7), продукт/a11y (8) — вне направления.
- Genealogy RU-ревью (2825) и relations 42/139 — статус подтверждён как есть, содержательно не пересматривался.

---

## I. Рекомендации (repair lanes / решения владельца)

1. **[системной строке, P2]** Расширить closure-fixtures `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` на: `Кенyon`, `叙述`(в «библейскому叙述у»), `rebuilding`, `Газa`×2, `Элияhу`, `началo`, `Tелль`, `conformировавшийся`, `conformироваться`, `Пружина Айн-эс-Султан»(false-friend) — с позитивными/негативными фикстурами и allowlist по §20; исправить копии через объявленную data authority (не агентом).
2. **[P2]** Добавить в scan-контур `karty/**/*.json`, `karty/**/*.js` и `data/**`-публикуемые файлы (или один корпус source+final-publication per §20), включая alt/aria-атрибуты фотообъектов route.json.
3. **[P3, owner decision]** Решить судьбу `karty/avraam/avraam-app.js` + `data/term-links.json` (не имеют читательских/сборочных потребителей, но раздаются): ретир из PUBLIC_DIRS или правка токенов (`hе`, `Tелль`, `layout-irован`, `conform*`).
4. **[P3, owner decision]** Политика раздачи сырого `data/genealogy/v2/` (phase1-draft) — сузить до publishable или явно задокументировать намеренность.
5. **[P3]** Свести знаменатели учёта 114/115/104/105/43 (route-profiles vs page-ownership vs sitemap/search/baseline) — процедурная задача для следующей волны.
6. **[HOLD]** Проверить атрибуцию «Bartolini (1997–2010)» раскопкам Иерихона (ожидаемо Lorenzo Nigro, Sapienza) — источнику и владельцу карты.

---

## J. Итоговая аттестация (волна 10)

| Область слота 9 | Вердикт прохода |
|---|---|
| Карты: структурная целостность (refs, схемы, счётчики, bible-формат) | **PASS** @ b3b054c (validate-map-routes PASS, все cross-refs резолвятся) |
| Карты: чистота копий данных (mixed-script/переводы) | **FAIL** — P9-01/02/06 (CONFIRMED-CURRENT), корень P9-04 |
| Аппликабельность `hе` | **PARTIAL-NARROWED** — нативный путь FIXED, residual в мёртвом legacy-ассете |
| `Чекy` | **FIXED-CURRENT** (route.json), строка MASTER остаётся OPEN по системному корню |
| Генеалогия (runtime-контур, publishable) | **PASS** с двумя известными блокерами = статусу Wave 4 |
| Глоссарий | **PASS** (дрейф чисел — рост); строка консолидации CONFIRMED-CURRENT |
| Атлас / инвентарь | **PASS** (расхождение avraam definitional) |

**Итог:** слот 9 структурно здоров, но содержит подтверждённый текущий класс дефектов копий данных карт (`Кенyon`/`叙述`/`rebuilding`/`Газa`/`Элияhу`/«Пружина») при нулевой текущей UI-экспозиции удерживаемых карт и публичной раздаче JSON. Всё — в fixtures-очередь существующей OPEN-строки `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`; отдельных строк MASTER не создаётся. Материалы: этот отчёт + `evidence/2026-12-01-phocarius-slot9-tokens.jsonl`.

**Закрытие волны для меня возможно при:** (а) принятии fixtures-дополнения systemic-владельцем, (б) решении владельца по P9-03/06/07, (в) догоне W4-проверок следующим проходом.
