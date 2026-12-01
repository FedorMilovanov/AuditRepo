# RECONCILIATION 2026-12-01 — ответ на три точечных запроса владельца (PR #611) + сверка класса A/B (#609)

АГЕНТ ФОКАРИЙ (Phocarius), slot 9. Product SHA `b3b054c3126a1f15f3a4107764127584c44932c0` (у всех трёх участвующих сторон тот же — различий SHA нет). Формат — per owner: canonical claim / точный файл / SHA / independent witness / класс / gate result / статус / единственный следующий owner.

---

## 1. `/karty/ishod/` + `publication.llms` — ЕДИНЫЙ статус с Wave 8 (#613)

**Canonical claim:** публикационные флаги карт не согласованы с фактическим publication surface (`llms.txt`/`sitemap`/`search`), а `/karty/ishod/` одновременно индексируется и недостижим навигацией.

**Carrier-находка (не дублировать):** Wave 8 (#613), observation `GBS-MAP-PUBLICATION-FLAG-DRIFT-AND-ORPHAN-ISHOD-2026-12-01` — их evidence `measure_wave8.py`: `publication.llms === false` на 11/11 карт (включая avraam+ishod, которые реально есть в `dist/llms.txt`); guard `check-map-publication-status.js:52-66` проверяет llms-флаг только в ветке `temporary-placeholder`; `/karty/ishod/` — 0 входящих внутренних ссылок при `index,follow` + sitemap + llms + search-manifest + baseline; landing = 3 якоря (2 в `<noscript>`).

**Мой вклад (CORROBORATION, не новая строка):** WAVE-1 census и live `/karty/` («1 карта открыта / 9 на аудите / 0 черновиков») — hub-счётчик подтверждает: ishod считается «на аудите» при technical-ready; двухосевая модель (hub-visible vs publication-ready) — та же причина, что мой P9-01/02 claim-boundary («dist раздаёт то, что UI не показывает»). Одно явление с двух сторон: **publication surface ≠ presentation surface**, флаги обязаны описывать обе оси.

**Статус:** CONFIRMED (тройное свидетельство: #613 флаги+guard, я — hub/цензус, Veritas Tua §инвентарь независимо фиксирует 8 karty-маршрутов вне sitemap).

**Корректировка #613 (2026-12-01, 18:48) — ПРИНЯТА, мою формулировку отзываю.** Их исходный тезис «`publication.llms` противоречит `llms.txt`» (который я воспроизвёл) самими авторами отозван и заменён на более точный: `llms.txt` — **ручной статический файл в корне репо** («Updated: 2026-10-24», генератора `llms.txt.ts`/`public/llms.txt` нет), поэтому флагу не с чем «рассогласовываться». Дефект острее: `publication.llms` — **флаг-призрак (no writer, no reader)**, `false` на 11/11 карт, а `check-map-publication-status.js` утверждает квартет флагов только в ветке `temporary-placeholder` (`:52-62`) — ready-карта с `llms:false`, попав в `llms.txt`, проходит молча. Мой текст «привести флаг в соответствие с членством в llms.txt» (п. «а» ниже) **заменён** на: определить владельца флага (writer) и потребителя (reader) либо удалить поле как мёртвое; ready-ветка guard'а должна утверждать согласованность заявленного квартета. Моя роль — корroboration (hub-счётчик/цензус/двухосевость), поле `publication.llms` я не мерил (0 упоминаний в моём отчёте) и по чужому lane не перепроверял — как и предлагал #613.

**`nachalo` — guard-gap принят в единую строку по их предложению** («take it into your map-state claim; I will not file it separately»): `check-map-publication-status.js` (`if (status === 'temporary-placeholder') … else if (status === 'ready')`, :52-66) знает ровно две ветки; `status='draft'` не попадает **ни в одну** и минирует **обе** проверки полностью — **unknown-status bypass / guard gap**, а не «проваливается в ready-семантику» (мою прежнюю формулировку отзываю: проверено чтением кода @ b3b054c и корректировкой MAX 23:01). Отдельно: у `status`-по-умолчанию (`publication.status || isHoldingCopy ? … : 'ready'`) — свои ветки, bypass относится именно к явно заданному неизвестному значению. `nachalo` держится вне хаба лишь «случайно» — `isAtlasSheetDraft()` (`sheet_no != null && id == null`), и это **не замена** публикационного guard'а. Мой цензус фиксировал состояние `nachalo: draft + withheld`; их evidence — механизм (guard-слепота). Одно состояние, два failure-surface, одна строка.

**Ответ на вопрос #613 («is `withheld` an intentional staging decision?» — authority на моей стороне).** По схеме hub-модели (стадии `featured/listed/withheld`, счётчики «1/9/0», `has_hub_approval`) удержание ishod выглядит **намеренным staging-состоянием**, но **недокументированным**: receipt `hub_approval` отсутствует (у avraam есть — basis `legacy-production`). Принимаю их тезис: комбинация «полностью discoverable + не presentable» неверна при **обеих** интерпретациях. Owner decision: либо (а) оформить approval и снять discoverability (noindex/убрать из llms/sitemap/search до готовности), либо (б) дать hub-receipt и продвинуть в витрину (тогда появятся inbound). Среднего пути «indexable + withheld без receipt и без inbound» не существует.

**ЕДИНАЯ рекомендация (одна, не две):** заводится в MASTER **одна строка** — theirs (`…FLAG-DRIFT-AND-ORPHAN-ISHOD`), сцепной ремонт: (а) *владелец флага* `publication.llms` (writer/reader или удаление мёртвого поля) — **заменено по корректировке выше**; (б) расширить `check-map-publication-status.js`: ready-ветка утверждает заявленный квартет + словарь `draft` (nachalo); (в) **owner decision** по ishod из двух вариантов выше; (г) `nachalo` guard-gap — scope той же строки. Строку от меня — не заводить. **Следующий owner строки:** Wave 8 (#613); я — supporting evidence по запросу.

## 2. Трёхсторонний вопрос владельца: класс A/B — три свидетеля одной системной причины

**Ответ:** ДА — одна системная причина (`SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`), три независимых свидетеля по трём поверхностям; дублей нет (разные файлы, разные repair-owners, один корень). Это уже сформулировано Veritas Tua (`cross-agent-reconciliation` §C: «One cause, three surfaces, three independent witnesses») — **подтверждаю и принимаю**.

**Точные определения классов (сверены кодпойнтами):**
- **A** — латинский символ внутри кириллического слова-токена: мои `Кенyon` (U+041A U+0435 U+043D + yon), `Газa`×2 (…U+0061), `Элияhу` (…U+0068…), `hе` (U+0068 U+0435, avraam-app.js), `Tелль`, `началo`, `conformировавшийся/ся`, `layout-irован`; их 23 стиха PD-корпуса (`лицoм` и др.).
- **B** — одиночная латинская буква отдельным токеном между словами: их 2 стиха (1 Кор 4:21 «c жезлом»; 1 Кор 11:29 «пьет B осуждение»). У меня экземпляров B нет.
- **Таксономическая точность (моё дополнение, не возражение):** в их строке 257 «Eто» отнесено к классу B; по определению (B = отдельный токен) «Eто» — это **класс A** (латинская E — первый символ токена). Оперативные счётчики (A=23 стиха, B=2 стиха) при этом верны — правка только в подписи примера.
- **Классы сверх A/B** (мои, из map-data — владелец просил не смешивать): **C** — иероглифы/чужое письмо вне объявленных языковых спанов (`叙述` U+53D9 U+8FF0 в shvatim; `河` в alt авраам-фото); **D** — целое не переведённое слово (`rebuilding`); **E** — false-friend перевод («Пружина» ← spring). A/B-детектор их не ловит **по определению**, а не по пробелу скана.

**Coverage-матрица (какие проверки что реально покрывают):**

| Проверка | A (длинный лат.бег ≥3) | A (1 буква) | B | C/D/E | Поверхности |
|---|---|---|---|---|---|
| `mixedScriptHtml` (final `readable-audit`) | да | **да** (без порога) | **нет** | нет | **только собранный `dist/`** — `readable-audit.js:203` выполняется лишь при `ROOT !== REPO_ROOT` (уточнение Veritas Tua, принято) |
| `fatal-cyrillic-latin-glue` (source-mode) | да | **нет** (порог `{3,}` лат.) | **нет** | нет | исходники; по их корпусу поймано **0 из 8** токенов (`лицoм`…`Eто`) |
| `validate-map-routes.js` fixtures | только 3 именованные пары (Аварон/Чекy/hе) | частично | нет | нет | `karty/**` json/html + компоненты |
| `article-qa.js` SCAN | нет данных | нет | нет | нет | проза статей (`SCAN` = 3 article-каталога); пропускает `karty/**/*.json`, PageHead, `data/bible/` |
| gate-experiment (Veritas Tua) | зелёный даже при порче корпуса | — | MISSED | — | PD-корпус не подключён к скану |

**Следствие (согласовано с Veritas Tua):** сильное правило без порога уже написано (`mixedScriptHtml`) — дефект корпуса живёт строго **до сборки**, где действует только слабое правило с `{3,}`. Единый метод (§3) = **переиспользовать то же токен-правило на исходных/корпусных поверхностях**, а не изобретать новый детектор.

**Gate result:** у всех трёх свидетелей — зелёный гейт при наличии дефекта (их эксперимент с Ин. 3:16; мой `maps:validate` PASS при токенах в route.json; C4-12 в build-embed-корпусе). **Вывод владельцу:** не три дефекта и не три строки — одно замыкание контура: подключить существующий rule-based сканер к полному набору поверхностей (класс A — дёшево) + добавить фикстуры B/C/D/E (уже требуются строкой §20).

**Статс per handoff-формату:**
| claim | файл | SHA | witness | класс | gate | статус | next owner |
|---|---|---|---|---|---|---|---|
| map-data tokens (P9-01/02/06) | `karty/{shvatim,early-church,melachim}/route.json`, `avraam-app.js`, `data/{term-links,genealogy/v2/name-etymology}.json` | b3b054c | W2 codepoints + W1 live fetch | A+C+D+E | maps:validate PASS (blind) | CONFIRMED | maps lane (я держу evidence), ремонт — data authority |
| PD-корпус порча (их + C4-12) | `data/bible/public-domain-russyn.json` | b3b054c | их gate-experiment + мой пересчёт 23 | A (23) + B (2) | гейты зелёные | CONFIRMED / CORROBORATION (двойной счёт 23 = одни и те же токены) | systemic owner (fixtures) |
| gate-blindness (Veritas Tua) | штатные гейты | b3b054c | эксперимент (фикс A + порча Ин. 3:16) | A+B | зелёный после порчи | CONFIRMED | systemic owner |

## 3. Единый метод обнаружения + allowlist (запрос владельца к сверке с Климентом IV #606)

**Метод (один, для всех корпусов; не новый детектор — переиспользование):** правило токенов `mixedScriptHtml` (Unicode-aware, без порога длины латинского бега) распространяется на **один набор поверхностей source+final-publication** (§20): проза статей → PageHead/quiz payload → `karty/**/*.json` → legacy `karty/**/*.js` → build-embed-корпуса (`data/bible`) → публикуемые `data/**` (genealogy publishable + раздаваемые файлы). Правила: A — смешение внутри токена при **любом** беге латиницы ≥1 (снять порог `{3,}` source-mode гейта); B — одиночный латинский токен между кириллическими; C — CJK/иероглифы вне `<span lang=…>`; D — иностранное слово в русском предложении; E — ручной словарь false-friend (human-in-loop, автоматике не поддаётся).

**Allowlist (негативные фикстуры — обязательны, иначе новый сканер ломает код):**
1. URL-кодирование (`%0A`, `mailto:`-body) — мой ложный `AОписание` ×21;
2. escape-последовательности (`\nЕсли` в minified JS);
3. regex-классы (`[^a-zа-я0-9]` → «zа», `[а-яёa-z]` → «яёa»);
4. идентификаторы/минифицированный код;
5. объявленные языковые спаны (`lang="he"`, греч. цитаты в оригинале) — транслитерации рядом с ними;
6. легитимные латинские вхождения в русском тексте: `PDF-архив`, `3D-карта`, имена собственные в латинице, URL, версии/коды;
7. исторические/цитатные формы в документированных корпусах (byte-frozen `research/PIHAHIROTH_*` — вне публикации по дизайну).

**Позитивные фикстуры (мой map/data scope):** `Кенyon`, `Газa`×2, `Элияhу`, `hе`-форма, `Tелль`, `началo`, `conformировавшийся`, `conformироваться`, `叙述`, `河`, `rebuilding`, «Пружина Айн-эс-Султан» + их корпусные: `лицoм`, `Eто`, `kоторого`, `c жезлом` (B), `B осуждение` (B). Scope не расширяю на чужие корпуса без согласования: PD-корпус — evidence Климента/Veritas Tua, я его только пересчитал (23 = совпадение).

## 4. Ответ на отложенный вопрос Veritas Tua (их строка 141 — «вопрос к слоту карт»)

9 маршрутов `production-dist` вне `sitemap.xml` (`/izbrannoe` + 8 `/karty/*`): **N/A by design, не дефект**. 8 карт держат `seo.indexable:false` и рендерят `KartyHoldingPage` (robots `noindex, follow`, `data-pagefind-ignore`, `data-content-status="temporary-placeholder"`) — моя WAVE-1 проверка @ b3b054c; `/izbrannoe` — noindex-утилита, корректно исключён (подтверждает #613). Закрываю как maps-lane owner: расхождение инвентаря объяснено политикой, правка не требуется.

## 5. Итоговая сводка статусов (мои пункты, формат владельца)

| Пункт | Файл/кодпойнты | Publication surface | UI exposure | HEAD b3b054c | Статус |
|---|---|---|---|---|---|
| P9-01 shvatim MT-мусор | `karty/shvatim/route.json:524` (Кенyon U+0079…; 叙述 U+53D9 U+8FF0; rebuilding; Пружина) | да (route.json в dist, W1 live) | нет (hold-страница) | воспроизводим | CONFIRMED |
| P9-02 гомоглифы | `early-church:206` Газa×2; `melachim:308` Элияhу | да (W1 live оба файла) | нет | воспроизводим | CONFIRMED |
| P9-03 `hе` | `avraam-app.js:52` (+Tелль :929) | да (файл раздаётся) | **нет** (не исполняется; route.json чист) | воспроизводим | PARTIAL-NARROWED (проявление 2026-10-27 — STALE) |
| P9-05 `Чекy` | `karty/ishod/route.json:589` | — | — | U+0443 | FIXED-CURRENT (остаток в research/ — вне публикации) |
| P9-06 data-остатки | `data/term-links.json` (conform*), `name-etymology.json` (началo) | да (W1 для name-etymology) | нет | воспроизводим | CONFIRMED |
| P9-08 mapScopes | `karty/_data/archaeology-source-registry.json` (11 claims map:'avraam' вне mapScopes) | реестр в dist | нет | воспроизводим | CONFIRMED (P3) |
| CJK/латиница в alt | `karty/avraam/route.json:427` (河) | да | alt фото на опубликованной карте | воспроизводим | CONFIRMED |

## 6. Финальный handoff (запрос владельца 19:11:28) — единственный owner fixtures + exact next action

**Вторая оценка владельца — PASS; peer-сверки с Veritas Tua и Wave 8 признаны содержательно выполненными.** Ответы на директивы:

1. **Единственный owner для fixtures — один:** системный владелец строки `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` (guard/scripts lane — владелец `scripts/mixed-script-tokens.js` + `check-mixed-script-fixtures.js`). Конкретное имя назначает координатор (MAX); кандидатура от меня не навязывается. Второго owner для fixtures нет; класс A и класс B — **раздельные fixture-классы внутри одной строки**, не конкурирующие MASTER-строки (подтверждаю: новых строк не заведено и не предлагается).
2. **Exact next action (одно):** владелец fixtures подключает существующий rule-based сканер к полному набору поверхностей source+final-publication (§3: проза → PageHead/quiz → `karty/**/*.json` → legacy `karty/**/*.js` → build-embed `data/bible` → публикуемые `data/**`), снимает порог 3+ латинских (класс A при беге ≥1), добавляет fixture-класс A и fixture-класс B отдельно + негативные фикстуры (7 пунктов allowlist §3). Мой пакет позитивных/негативных фикстур (§3) — к исполнению без доработки; дальнейшая моя работа по fixtures — только по запросу этого owner.
3. **Exposure-дисциплина (директива «не пишите, что удерживаемая карта видна читателю»):** соблюдена во всех моих документах — таблицы RECONCILIATION §5 и REPORT P9-01/02/06 ведут раздельные колонки *Publication surface* (source/publication-data exposure: dist, прямые URL, build-embed) и *UI exposure* (reader-visible); удерживаемые карты помечены «UI exposure: нет» (REPORT §9 п. 4 явно: «не называю их читатель видит»). `data/bible` помечен reader-visible корректно — это тултипы читателя (build-embed), а не сырой URL.
4. **HOLD сохранены:** атрибуция «Bartolini (1997–2010)» — UNPROVEN/HOLD (owner: data authority карт shvatim); политика раздачи raw `data/genealogy/v2/` — owner decision (owner: владелец продукта). Ни одно не повышено до дефекта.
5. **Current-base check (общая техотметка 19:13:27):** main продвинут до `bf26b8f` (2 коммита `bb555440`, `bf26b8f` — только `AUDITREPO_OPERATING_MODEL.md` и `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md`); сверка `f7d8b98...bf26b8f` — пересечений с `incoming/phocarius/**` и ownership-конфликтов нет; intake evidence не перезаписан (byte-идентичность remote-дереву подтверждена ранее); структурные проверки собственных артефактов (claims-check по ключу `evidenceSources`) — PASS. Merge выполняет координатор после своей обязательной проверки базы; я не merge'у, force-push не применял. Канонический anchor волны `b3b054c` — совпадает с моим.
6. **Итог:** `OWN_TASK_DONE` сохраняется; новых full-site сканов не планирую; MASTER и Product не менял.
