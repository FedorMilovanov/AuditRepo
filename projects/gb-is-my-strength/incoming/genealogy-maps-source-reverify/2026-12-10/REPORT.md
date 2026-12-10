# Независимая source/data-перепроверка GENEALOGY и MAPS — 2026-12-10

## Метаданные отчёта

| Поле | Значение |
|---|---|
| project | `gb-is-my-strength` |
| source_repo | `FedorMilovanov/gb-is-my-strength` (READ-ONLY) |
| audited_anchor | Product `main@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` |
| agent | Arena Agent — независимая source/data-перепроверка |
| date | 2026-12-10 |
| AuditRepo context | Current branch `arena/0f6c1b22-auditrepo`; source review began at `cfb7ff60f796b066618474b1385512efdbe4d34b`, delivery base fast-forwarded to `ea9e81591571990ec983c6172a77035d8cc9dde6` |
| report_type | `source-reverify` — exact-head source inspection + независимые JSON/geometry пересчёты |
| изменения | Только этот intake-файл; Product, PR #734, MASTER и Product PR не редактировались |

Локальные AuditRepo checks после обновления intake и fast-forward к `ea9e815…`: `validate_audit_repo.py` (обычный и strict changed-intake path) — **PASS**; validator/structure/scaffold/ref-retirement/artifact-admission/workflow-syntax regression suites — **PASS**; `check_auditrepo_structure.py`, changed-artifact admission и workflow syntax — **PASS**; `matrix_coverage_regression_test.py` и `check_matrix_coverage.py --project gb-is-my-strength` — **PASS** (2069 evidence-only IDs помечены в отчёте coverage как non-blocking); отдельный trailing-whitespace scan — **чисто**. Это AuditRepo document/coverage checks, не Product build, browser witness или hosted Product CI.

## Source commit и метод

[Product `main@850a1ca`](https://github.com/FedorMilovanov/gb-is-my-strength/tree/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5) получен повторно через GitHub API. Это commit #2524 от `87d00bc91a6a06e649b95b2e4ac3500c2779c48d`; `850a1ca` — текущий `main` на момент перепроверки. Все 28 перечисленных ниже Product blob SHA совпадают на `87d00bc` и `850a1ca`, включая исполняемый GENEALOGY/MAPS-код, publishable data, L0/L1 JSON и текущие source-файлы маршрутов Pavel/Revelation. Значит, промежуточный TTS-коммит не изменил рассматриваемые поверхности; это не переносит на него прежние браузерные, release или visual witnesses.

Проверены исходники маршрута `/rodosloviye/`, адаптеры, publishable-файлы и существующие L0/L1 артефакты; MAPS runtime, Avraam/Ishod Astro-wrappers, текущие Pavel/Revelation HTML/route JSON, координатный registry и sheet/export scripts. Числа по `groups ∩ publishable` и прямоугольникам пересчитаны из сохранённых JSON-проекций. **Product build, browser, interaction/accessibility sweep и performance-тесты в этой проверке не запускались.** Ниже source finding не выдаётся за live или визуальное свидетельство.

### Проверенные неизменные Product blobs (`87d00bc` = `850a1ca`)

| Путь | Blob SHA |
|---|---|
| `src/pages/rodosloviye/index.astro` | `f62a2af15cab271be514b715fd557596b6414a4b` |
| `src/components/genealogy/GenealogyTree.tsx` | `11917bcdc4ef62d1ef6cef5e95f163a84b1ce84f` |
| `src/components/genealogy/GenealogyTree.css` | `03c167a6bbb54fbc31d42b60b813539d17ef2f73` |
| `src/components/genealogy/layout.ts` | `0e268f6b7475adb5fa0863dfdb8e00295b035052` |
| `src/components/genealogy/semanticGraph.ts` | `e43ef415ea536c95a667e6d34710e37ca056b1cd` |
| `src/components/genealogy/publishableAdapter.mjs` | `8c526e86892d7b946b3480aecca01f2d4b75ca9c` |
| `data/genealogy/v2/publishable/persons.json` | `18a746e0cec96f8f0d0f5468fc6fd23532900a65` |
| `data/genealogy/v2/publishable/relations.json` | `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9` |
| `data/genealogy/v2/publishable/meta.json` | `21e354f8a7d34254640f543a665c706edd1f285e` |
| `data/genealogy/v2/publishable/textual-assertions.json` | `42e44a9eb82e6f1fbf26b98a49390ee69351abc2` |
| `data/genealogy/v2/groups.json` | `4c03c44e2ed98632874ef01190cfb542c91bbd93` |
| `data/genealogy/v2/build/layout-l0.json` | `ab042205784cc9f732c243e65fc50501e948798e` |
| `data/genealogy/v2/build/layout-l1-tribes-12.json` | `8207513b9b24cfd62ec1be8a5e82a93758f632b8` |
| `karty/pavel/index.html` | `87fad21375f91e7081d64e65ec5706fbfba86a6f` |
| `karty/pavel/route.json` | `468497c8462019fbcf63acaa4a77f8e8f474a5de` |
| `karty/revelation/index.html` | `cdd5846c0eab5af33be78147c8de8ece8f4be47d` |
| `karty/revelation/route.json` | `6e271aa5b6389fa1e2e27f4942a0f7a2ffc8261a` |
| `karty/_engine/map-engine.js` | `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19` |
| `src/components/karty/avraam/AvraamMap.astro` | `6292ccead33f944e7c7b75789afda1cdb06500cd` |
| `src/components/karty/ishod/IshodMap.astro` | `f3a831615735a4f8d040eed2eb51ab91a16c9a31` |
| `data/atlas/coordinate-spaces.json` | `3c6e2e2c851eeb3a966979121e369861c601c0e3` |
| `scripts/lib/sheet-engine.js` | `854af38e9b3f378a2b4b98b56d6885a49496e881` |
| `scripts/atlas-build-sheet.js` | `c90787f10eddbda56cafdd26db63100d3219fbc1` |
| `scripts/atlas-export-sheet.js` | `69aa2c45413c7d83f140e19d7f8e8647f0a05379` |
| `docs/ATLAS-CONTRACT-2026-07-10.md` | `55eee089626fce8f37c6329467f44af00964366e` |
| `docs/ATLAS-VISUAL-QA-MARATHON-PROTOCOL-2026-08-02.md` | `eed1b6d80dee29e798361951a8dc6eafb5e47127` |
| `docs/GENEALOGY-DEVELOPMENT.md` | `cbaba70923821ebfac88085df44688d5a9f89736` |
| `docs/GENEALOGY-ENGINE-CONTRACT-2026-07-11.md` | `0a9bc4b273c064b162abd68ba89e11f866575875` |

## GENEALOGY — подтверждённые границы текущего source

### 1. Это ещё не SVG-first candidate

`/rodosloviye/` импортирует `GenealogyTree` как `client:only="react"` island и передаёт ему publishable persons, relations и textual assertions; route не импортирует `groups.json` или L0/L1 layouts. Текущий компонент использует React Flow; `layout.ts` строит multi-parent graph посредством Dagre. В semantic overview L0 выбирает ограниченный набор anchor IDs, а при пересечении карточек подавляет их. Это не spatial composition семантических семейных кластеров. Исторические L0/L1 JSON — доступная геометрия для повторной адаптации, не работающий новый renderer и не доказательство visual parity.

Источники: [route](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/pages/rodosloviye/index.astro#L12-L33), [React Flow](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/GenealogyTree.tsx#L1-L12), [Dagre layout](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/src/components/genealogy/layout.ts#L39-L61), [overview projection](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/src/components/genealogy/semanticGraph.ts#L29-L64).

### 2. Publishable IDs, relations и evidence — три отдельных слоя

Независимый пересчёт publishable JSON даёт:

- 154 person records; 154 unique canonical `id` и 154 unique `v1Id` — биекция, но значения не равны и не должны сопоставляться по префиксу/имени.
- 181 relation: 170 parent, 10 spouse, 1 legal-parent. Relation evidence: 75 reviewed / 106 pending; 74 direct-scripture relations. В `meta.json` — 116 textual assertions, 114 с relation crosswalk и 2 без него.
- Adapter policy материализует parent relations с authority `curated-v1-explicit-field` в person topology без проверки evidence status. Таких parent relations 158, из них 105 pending. Это существующая граница адаптера, а не свидетельство редакторского review: будущая сцена/инспектор должны сохранять evidence caveat. `curated-v1-children-index` gated отдельно и проходит в топологию только при выполнении условий explicit reviewed direct-text evidence. `legal-parent` исключён из обычной parent topology; юридическое родство не должно стать биологическим `father`.
- Среди 12 сыновей Иакова у 8 есть квалифицирующаяся материнская связь в текущем publishable projection; для Дана, Неффалима, Гада и Асира её здесь нет. Не дорисовывать эти четыре связи из художественной разметки L1 или из памяти: отсутствие в projection не объявляет библейскую связь неизвестной.

Источники: [adapter policy](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/publishableAdapter.mjs#L13-L30), [relation materialization](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/publishableAdapter.mjs#L145-L193), [publishable metadata](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/publishable/meta.json), [relations](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/publishable/relations.json).

### 3. Draft groups не являются admitted runtime counts

`groups.json` помечен `phase1-draft`. Я пересёк каждый `clusters[].members` с текущими 154 `publishable/persons[].id`; таблица показывает raw draft count и admitted membership intersection:

| Cluster | Draft count | Admitted |
|---|---:|---:|
| `antediluvian-patriarchs` | 25 | 14 |
| `nations-of-noah` | 63 | 25 |
| `abraham-descendants` | 764 | 102 |
| `ishmaelites` | 19 | 0 |
| `esau-edom` | 17 | 1 |
| `tribes-12` | 12 | 12 |
| `levites` | 266 | 10 |
| `priests` | 61 | 3 |
| `house-of-david` | 173 | 70 |
| `return-from-exile` | 583 | 0 |
| `matthew-1` | 42 | 42 |
| `luke-3` | 76 | 76 |
| `lords-relatives` | 4 | 0 |
| `disciples-apostles` | 14 | 0 |

Итого: 10/14 кластеров непусты; 355 admitted memberships (membership может повторять человека между группами), 143 уникальных admitted IDs внутри кластеров, 11 publishable persons вне этих кластеров.

Дополнительная проверка покрытия: эти 11 вне групп — Вирсавия, Вафуил, Ханаан, Ева, Лаван, Лия, Рахиль, Раав, Ревекка, Руфь и Фамарь. 8 из 11 женщин, являющихся источником хотя бы одной parent relation (Ева, Лия, Рахиль, Ревекка, Вирсавия, Раав, Руфь, Фамарь), не входят ни в одну cluster membership; остальные три такие женщины (Иохаведа, Мария, Сарра) входят. Все 23 mother relations в текущих publishable relations помечены reviewed. Это **не текущий дефект route**: `/rodosloviye/` не импортирует `groups.json`, а live runtime имеет свои способы поиска/навигации. Это риск покрытия для будущей L0, если тематические groups станут единственным способом находить персон; не выводить из него новые родственные рёбра или неутверждённые editorial memberships.

Это не повод подключать draft `count` как фактическую численность; scene должна считать видимые memberships из admitted source.

### 4. Что можно взять из старых L0/L1

По текущим статическим layout JSON: исходный L0 — 24 прямоугольника / 23 link, объявленный bbox 1360×1388, без pairwise rectangle overlaps. Этот bbox включает по 40 единиц padding с каждой стороны; content bbox исходного layout — 1280×1308. После удаления четырёх пустых admitted-кластеров остаются 20 прямоугольников (10 anchors + 10 groups), content bbox 1020×1150, также 0 overlaps. L1 «12 колен» — 13 прямоугольников, bbox 902×826, без overlaps. Это пригодный desktop-геометрический baseline, не browser-rendered кандидат. Ручные mother labels в историческом L1 нельзя переносить поверх отсутствующих/неподтверждённых runtime relationships.

Артефакты: [L0 JSON](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/build/layout-l0.json), [L1 JSON](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/build/layout-l1-tribes-12.json). Ни один из этих артефактов не сертифицирует mobile readability.

## MAPS — один geographic runtime, отдельная sheet projection

### 5. Разделять coordinate authority, held route pages и sheet scale

В exact `main@850a`:

1. `coordinate-spaces.json` помечает `mediterranean` active для `pavel`/`revelation`, но задаёт `kmPerUnit: null`, `baseGeo: null`; комментарий говорит, что scale не калиброван, а география художественная.
2. Сами `karty/pavel/index.html` и `karty/revelation/index.html` — текущие `noindex` audit/hold pages: заголовок и описание сообщают, что карты временно сняты с публикации до ручной доводки масштаба, подписей и mobile. В этих HTML не найдено ссылок на `map-engine.js`, `MapEngine` или `createMap`; route JSON также не задаёт `kmPerUnit`. Поэтому нельзя на основании общего MapEngine fallback утверждать, что `0.92` сейчас является effective scale этих двух route pages.
3. Отдельный sheet pipeline выбирает `mediterranean` для `pavel`/`revelation`; `sheet-engine.js` содержит `KM_PER_UNIT.mediterranean = 1.354`, использует его для масштаба листа и записывает в SVG `data-km-per-unit`. Это source-level значение генератора sheet, не доказательство точности и не live witness.
4. В `map-engine.js` остаётся общий runtime default/fallback `kmPerUnit: 0.92`, применяемый при некорректном/нулевом параметре. Это общий runtime contract risk для будущего/любого потребителя без override; в просмотренных источниках он не является подтверждённым текущим Mediterranean route scale. Avraam/Ishod используют этот общий runtime, но относятся к Levant family.

Итого подтверждено расхождение между `mediterranean.kmPerUnit: null` в registry и числовым `1.354` в отдельном sheet renderer; `0.92` — общий fallback, а не третье подтверждённое effective значение Mediterranean. Точность не устанавливал; нет оснований менять координаты, страницы, коэффициент или активные route lanes. Класс `null` ↔ runtime fallback уже обсуждался в coordinate-authority lane [PR #2448, W02](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2448#issuecomment-7433668892); этот отчёт добавляет точную sheet-константу и статус текущих pavel/revelation source pages. Это не новый defect ticket: будущую numeric scale для sheet/активного интерактивного маршрута должны reconcile существующие владельцы [PR #2448](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2448) и living plan [PR #2446](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2446).

Источники: [coordinate registry](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/atlas/coordinate-spaces.json#L35-L58), [Pavel page status](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/pavel/index.html#L11-L14), [Revelation page status](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/revelation/index.html#L11-L14), [MapEngine defaults/fallback](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js#L33-L68), [sheet scale](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/lib/sheet-engine.js#L12-L22), [family selection](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/atlas-build-sheet.js#L18-L24), [SVG scale projection](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/lib/sheet-engine.js#L713-L810).

### 6. Runtime/export boundary

Avraam и Ishod — проверенные по source интерактивные Astro wrappers общего `MapEngine`; это не основание заводить второй geographic runtime. Pavel и Revelation в том же exact Product main представлены статическими `noindex` audit/hold страницами без найденной ссылки на MapEngine. Sheet builder генерирует отдельную HTML/SVG projection из route JSON, поэтому её числовой scale нельзя выдавать за текущий live runtime behavior этих route pages. Exporter документирует редактируемый SVG и PNG 1536×960 / 6144×3840; просмотренный pipeline не объявляет PDF output. В `AvraamMap.astro` есть текстовая projection, у Ishod — no-JS и текстовый fallback. Наличие этих путей в source не удостоверяет визуальную, keyboard, screen-reader или print parity. В Product есть map browser contracts, но в этой сессии они не запускались.

Источники: [Avraam wrapper](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/karty/avraam/AvraamMap.astro#L131-L150), [Ishod fallback](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/karty/ishod/IshodMap.astro#L20-L62), [Pavel/Revelation source pages](https://github.com/FedorMilovanov/gb-is-my-strength/tree/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty), [sheet/export contract](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/atlas-export-sheet.js#L3-L21).

## Ownership, applicability и next step

- Владелец направил G09 к собственному SVG-first GenealogyEngine, сохранив старый renderer default до parity/acceptance ([#2520 direction](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581036452); [migration boundary](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7582460505)). Это направление не является разрешением на немедленную замену runtime.
- Свежий Product issue readback не показал нового G09 spatial PR/назначенного successor. Последняя запись MAX сообщает о восстановлении полного bundle на внешнем desktop, но это **owner-reported** offline evidence; я не видел файл/хеш или не повторял restore в этой среде. Тот же owner update оставляет единственный блокер как явный writer access/ownership ACK и чистый successor lane ([#2520 update](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7584036075)). Нового writer не назначаю.
- Открытые MAPS PR #2446/#2448/#2454/#2462/#2466 остаются отдельными владельческими полосами; этот intake не меняет их scope. Существующий AuditRepo PR #734 — общий reference, не второй план и не назначение владельца; этот документ не редактирует его.
- Практический следующий ход: G09 owner/MAX подтверждает единственного writer и exact clean base, после чего тот создаёт реальный route candidate с publishable IDs, evidence-preserving edges, cluster memberships и отдельно скомпонованным mobile view. Для возможного будущего Mediterranean numeric scale адресат — текущий #2448 owner: reconcile registry `null` с sheet constant `1.354`; общий runtime fallback `0.92` не считать текущим scale удерживаемых pavel/revelation страниц. Не менять число/координаты до согласованного контракта. Эти рекомендации не являются новыми Product tasks или самостоятельным implementation permit.

## Новые cohort-входы: bounded review, не adoption

Product `main` повторно проверен через GitHub API: на 2026-12-10T12:28Z он всё ещё `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`. Координатор #2520 прямо ограничивает использование research packages #736–#739: bounded input в существующий handoff, без нового writer или MASTER-строки ([#2520 comment 7584903986](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7584903986)). Ни Product source, ни PR #734 не редактировались.

### Текущие exact heads и CI в AuditRepo

Снимок PR API / check-runs, 2026-12-10 после 12:28Z. Это AuditRepo-пакеты, не Product PRs:

| PR | Head SHA | Base SHA, показанный PR API/run | Дифф | `preflight` | `validate` |
|---|---|---|---|---|---|
| [#734](https://github.com/FedorMilovanov/AuditRepo/pull/734) | `e1dcb5a049436613a570997362c42b69cef984be` | `2055b6bcf824547896bff55b2b16b699d9b92793` | 1 evidence report | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48538697241/job/149124782473) | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48538697015/job/149124780908) |
| [#736](https://github.com/FedorMilovanov/AuditRepo/pull/736) | `02718948b0d50c373a869e6d27f4dc798e3f91d2` | `ea9e81591571990ec983c6172a77035d8cc9dde6` | 36 incoming research/evidence files | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48545866546/job/149149733157) | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48545866667/job/149149734524) |
| [#737](https://github.com/FedorMilovanov/AuditRepo/pull/737) | `1d7d2189fc5c7b154a42cc3b1c3d3620cb7e1e5d` | `2055b6bcf824547896bff55b2b16b699d9b92793` | 4 incoming research/bridge files | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48539657916/job/149128133899) | [FAIL](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48539657897/job/149128134041) |
| [#738](https://github.com/FedorMilovanov/AuditRepo/pull/738) | `4435fb019df4fee1e6ce7da4b4c91c1d61f23908` | `2055b6bcf824547896bff55b2b16b699d9b92793` | 24 incoming + Prototype Lab files | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48540752735/job/149131953730) | [FAIL](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48540752736/job/149131953823) |
| [#739](https://github.com/FedorMilovanov/AuditRepo/pull/739) | `94b6a89561b52574d63590deb2545adc6af05d9b` | `2055b6bcf824547896bff55b2b16b699d9b92793` | 17 incoming + Prototype Lab files | [PASS](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48543750791/job/149142295072) | [FAIL](https://github.com/FedorMilovanov/AuditRepo/actions/runs/48543750932/job/149142296321) |

Remote AuditRepo `main` сейчас `ea9e81591571990ec983c6172a77035d8cc9dde6` (#740). Поэтому #734 всё ещё открыт на старом base `2055b6…`; #737–#739 также показывают `2055b6…` в PR/run records, тогда как #736 уже обновлён на `ea9e815…`. Дополнительный временной зазор: live `refs/pull/737,738,739/merge`, перечитанные после их запусков CI, имеют parent `ea9e815…`, хотя сохранённые run records указывают base `2055b6…`. Это разные readback-срезы; текущий merge ref не выдаю за historical checked commit, а replay changed-paths выше основан на base из run record. PASS checks на #734 не означают, что он интегрирован или что его base совпал с текущим `main`; перед любой интеграцией base требует отдельного точного readback. Это согласуется с ролью #734 как evidence-записи, а не полномочия на Product-изменение/новую стратегию.

### Что именно означает `validate` FAIL на #737–#739

GitHub job-step API на всех трёх exact heads показывает падение шага **`Validate repository rules`**; предыдущие `Check structure`, artifact admission и workflow syntax прошли, а preflight прошёл. Скачать runner logs через `gh run view --log-failed` не удалось (log endpoint вернул EOF), а check annotation содержит только общий `Process completed with exit code 1`. Поэтому ниже — не цитата runner log: я воспроизвёл именно strict repository validator на архиве каждого exact PR head, подав ему changed paths от base SHA `2055b6…` до этого head. Вывод воспроизведения:

- #737: у `incoming/arena-084415e4/2026-12-10/REPORT.md` отсутствует **распознанный explicit labelled evidence anchor**.
- #738: такой anchor не распознан в `incoming/arena-bf3d809e/2026-12-10/README.md` и `.../2026-12-10-r1/README.md`.
- #739: то же для `incoming/arena-8533aa13/2026-12-10/README.md` и `.../2026-12-10-r1/README.md`.

Наблюдаемая причина — формат заголовка: изменённые материалы используют `Анкер Product`, `Product anchor` или просто `Anchor`; validator для changed intake ждёт label из своей явной allowlist (`Audited anchor`, `Evidence anchor`, `Observed on anchor`, `Source commit(s)`, `Artifact identity` либо `Live snapshot`). Это ошибка metadata-gate AuditRepo, не оценка истинности GENEALOGY/MAPS claims, не Product build и не browser failure. Чужие PR и их документы здесь не правил.

### Ограниченный синтез содержимого

- Мой source/data пересчёт на `850a1ca…` подтверждает общий bridge #737/#738/#739: `355` admitted memberships, `143` distinct admitted people, `11` человек вне cluster union, четыре пустых кластера. Уточнение покрытия: эти 11 — 8 женщин-источников reviewed mother-relations и трое мужчин; все 23 publishable mother relations reviewed. Это риск discovery для возможной cluster-first композиции, **не дефект нынешнего `/rodosloviye/` route**, который не импортирует `groups.json`. Не создавать memberships/родства ради закрытия этого разрыва.
- #736 exact head `02718948…` добавляет Wave 3 и исправляет/ограничивает авторские формулировки: движковые sweep/telescoped runs, typed-sequence аспект `0.80→0.85` при неизменной карточке `26 px`, а также shallow-clone hazard — это отчёт автора и его lab artifacts, не мои browser/performance/visual measurements. Его Wave 3 прямо является cross-cutting AuditRepo/средовым контекстом, а не Product finding.
- Shallow-clone hazard из #736 независимо воспроизведён и закрыт в этой рабочей копии: до repair `git rev-parse --is-shallow-repository=true`, `.git/shallow` содержал границы `cfb7…` и `ea9e…`, а `rev-list --count origin/main=1`. После `git fetch --unshallow origin`: `origin/main` имеет 3105 видимых commits, исходный `cfb7…` является его предком, разница — 2 commits. `git diff cfb7… ea9e…` даёт 6 путей: 2 policy-файла #740 и 4 изменения/удаления W31 evidence на #735; более узкий diff `2055b6… ea9e815…` — два policy-файла. Поэтому shallow `rev-list` не был свидетельством потери peer packages или rewrite истории. Удалённый из актуального main W31 ZIP остаётся доступным в историческом commit; его не восстанавливал и не добавлял обратно. Затем **только текущая локальная Arena-ветка** была fast-forward к `origin/main@ea9e815…`; untracked intake SHA до/после совпал. Никакой другой branch и remote main не менял. При истории использую восстановленную ancestry и точные SHA.
- #737 MAPS archaeology сообщает о сохранённых sheet-engine/atlas-preview и разделяет print sheet, географический MapEngine и `/map/`; live visual raster автором помечен NOT VERIFIED. #738/#739 содержат Prototype Lab visual/interaction/measurement assertions. Собственные SVG/PNG, динамические прогоны и ссылки на browser/perf-замеры здесь не воспроизводились. Отдельный статический JSON cross-check сцены L1 из #738 выполнен ниже; он не становится браузерным свидетельством, production perf, принятым renderer или owner visual acceptance.

Сравнения Dagre/ELK, telescoping/compression, mobile capacity и Prototype Lab render/interaction claims в этой сессии **не воспроизводились**. Они не становятся принятым Product renderer, production-performance result, browser witness или owner visual acceptance оттого, что записаны в открытом AuditRepo PR. Следующий G09 шаг остаётся у уже назначаемого единственного writer после owner/MAX ownership ACK; этот отчёт не создаёт новый engine/task и не меняет MASTER.

## После подтверждённой доставки: GOLD/source recheck и независимая peer-перепроверка

Первоначальный пакет опубликован с текущей Arena-ветки и уже существующего для этого подхода PR — [AuditRepo #746](https://github.com/FedorMilovanov/AuditRepo/pull/746), initial head `5a368c2c9465cdacc2a9bcf584ad8f15a021c4e6`, base `ea9e815…`. Перед публикацией remote ref и PR отсутствовали; `origin`, текущий checkout и Arena ID `0f6c1b22` совпали с этой сессией. Remote branch API/`ls-remote`, Git blob SHA и скачанный через Contents API файл совпали с локальным. На initial head hosted `preflight` и `validate` прошли. Эта перепроверка — продолжение того же PR #746, не второй PR.

### P1. W45: landed tree подтверждён; это не эквивалент полного commit-архива

Независимый GitHub API readback [Product PR #2519](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2519): closed/merged; его бывший head — `716560175be9f51f120527c79ac2acc2f22e2eb9`, squash merge — `87d00bc91a6a06e649b95b2e4ac3500c2779c48d`. Оба commit object указывают на **одинаковый tree `dd22f7237bfb5021b69d3a3f3d4e505c6f182f71`**. API compare [W45 `51476ba…` → former head](https://github.com/FedorMilovanov/gb-is-my-strength/compare/51476ba113334aace87885ecb4151bde58c2bd3f...716560175be9f51f120527c79ac2acc2f22e2eb9) даёт `ahead_by=249`, `behind_by=0`, merge base `51476ba…`; current Product main `850a1ca…` является потомком `87d00bc…` на один commit.

Это независимо подтверждает узкое утверждение #738/#739: **содержимое финального дерева W45 попало в Product squash tree без tree diff**. Это не доказывает сохранность всех 249 промежуточных commits, не проверяет отдельно заявленные владельцем bundle SHA/offline restore и не доказывает долговечную доступность бывшего PR ref. Поэтому «tree landed» подтверждено; «полная commit-история архивирована» остаётся отдельным claim.

### P2. #738 L1 JSON: статическая геометрия и evidence labels сверены с Product

Сравнил #738 `scene-l1.json` blob `82bf9698a090d786f19ed9cb327dbcb474ee6733` (он присутствует в inspected snapshot `4435fb019df4fee1e6ce7da4b4c91c1d61f23908` и не менялся на последующих heads `c330e5a…` и `2b2cfb4…`) с Product `layout-l1-tribes-12.json` и publishable relations на `850a1ca…`. Peer package's `originals/layout-l1-tribes-12.json` имеет blob `8207513b9b24cfd62ec1be8a5e82a93758f632b8`, совпадающий с Product blob в source inventory выше. Самостоятельный Python comparator проверил идентификаторы, порядок, стихи, размеры и координаты с явной нормализацией translation: candidate anchor `(0, 636)`, узлы `x=layout.cx`, `y=layout.cy+636`. Результат: **12/12 stable IDs, max coordinate delta 0.0, 0 размеров/order/ref mismatch**.

Независимо пересчитал status fields candidate scene из Product relations: 12/12 Jacob→son parent edges совпали; один отец (Иуда) `editorially-reviewed`, 11 `relation-level-review-pending`; материнский слой — 8 `editorially-reviewed`, 4 `not-certified`, без новых Product relation edges. Отдельные `motherLabels` действительно отдают Валлу/Зелфу слою `scripture-text` / `italic-unlinked` с примечанием «не ребро графа», тогда как Лия/Рахиль отмечены `certified-relation`.

Это **подтверждает только статический data/geometry contract** опубликованного JSON specimen #738. Не подтверждает его браузерную трансформацию камеры, реальный in-place interaction, визуальную читаемость, accessibility, perf или release acceptance; этих прогонов я не запускал.

### P3. #738 L0 JSON: карточки, admitted-проекции и «веера» сверены с Product

На #738 snapshot `c330e5a666a9e81d2679d0c27d68cd15f1e3a5a5` независимо сравнил `evidence/scene-l0.json` (blob `8a428e3d82641709a00f37ece2d44aa9f313fa7d`) с Product `layout-l0.json` (blob `ab042205784cc9f732c243e65fc50501e948798e`), `groups.json` (`4c03c44e2ed98632874ef01190cfb542c91bbd93`) и publishable persons/relations на `850a1ca…`. Проверил через API, что этот L0 blob, L1 blob и GOLD bibliography blob остались теми же на более позднем и latest на момент проверки #738 head `2b2cfb411a63081ffdd45c8a0510dd6630f22cb8`. Сцену прочитал как JSON и Python-пересчётом сопоставил источник по ID, а не по имени.

- **24/24 карточки** совпадают с Product build-layout по ID, типу, label и координатам/размерам: 10 spine anchors и 14 `mega` clusters (`cluster--<id>` в Product layout). Никакая новая геометрия L0 или изменение Product layout этим specimen не вводится.
- Пересчёт `admitted(group) = groups[group].members ∩ publishable person IDs` даёт **355 membership pairs**. Во всех 14 scene clusters совпадают точные ID-множества, `corpus` raw count, `admitted` intersection count, `empty` flag и badge. `fanCurves` содержит ровно эти 355 уникальных `(cluster, member)` пар — ни пропуска, ни лишней пары; конечные координаты каждой кривой совпадают с координатами её member с точностью сериализации до 0.1 единицы (максимальный остаток по оси 0.0498).
- Отдельный `proposed-women-figures` содержит ровно 8 женщин-источников publishable mother relations, которые отсутствуют в union draft-clusters; все 8 ID и русские подписи сверены с persons source. В JSON группа помечена **`proposed`** и требует решения редакции/владельца: это не часть Product `groups.json`, не certified cluster и не новое родство.

Вывод ограничен **статической согласованностью данных и карточной геометрии** #738 с Product snapshot. Проверка не исполняла SVG-кривые в браузере и не удостоверяет hit-testing по fan, доступность, визуальное качество, производительность или принятие предложенной группы.

### P4. TimeNets: подтверждены библиографические данные; обнаружено несовпадение byline

Сверил цитату из #738 с first-party каталогом UW Interactive Data Lab на exact GitHub commit `76539633f3aa04e2e11bf1e5131a47778c73358b`: [`static/papers/timenets.json`](https://github.com/uwdata/uwdata.github.io/blob/76539633f3aa04e2e11bf1e5131a47778c73358b/static/papers/timenets.json), blob `4e497bbdd78c0d5a77e6edfde48f926a98799e9c`. Он идентифицирует *Tracing Genealogical Data with TimeNets*, AVI 2010, pp. 241–248, DOI `10.1145/1842993.1843035`, byline **Nam Wook Kim, Stuart K. Card, Jeffrey Heer** и указывает внешний PDF URL. Отдельно сверил вторичную GitHub-копию BibTeX-записей, README которой описывает сбор из ACM Digital Library: [`avi-2010.bib`](https://github.com/boudinfl/acm-cr/blob/0e65d68f5caae0eb902f4a3881575fd37fdb53e8/data/acm-dl/avi/avi-2010.bib#L582-L597), blob `b6be7ccf7c6135722593e980f54881aa0a23bb0a`; она совпадает по title, DOI, venue, страницам и авторам. Это лишь вторичное подтверждение библиографии, не publisher-hosted PDF.

В [#738 `gold-research-sources-2026-12-10.md`](https://github.com/FedorMilovanov/AuditRepo/blob/c330e5a666a9e81d2679d0c27d68cd15f1e3a5a5/projects/gb-is-my-strength/incoming/arena-bf3d809e/2026-12-10/artifacts/gold-research-sources-2026-12-10.md) (file blob `2ac5ab3d6ea80fb3b8ae75fc4034c3f51a97d0cd`, unchanged at latest checked #738 head `2b2cfb4…`) эта же title/PDF citation приписана **Brehmer, Lee, Haber, Karr, Bach, Munzner**. Это bibliographic mismatch с first-party lab catalogue и сверенным BibTeX mirror; в этом отчёте правильный byline указан выше. Это не доказывает, откуда были взяты проценты или p-values из peer note, и не опровергает их само по себе.

PDF живёт на внешнем host вне доступного здесь перечня; я его не загружал. Поэтому sample/task counts, timings, p-values и выводы исследования остаются **непроверенными в этой сессии / peer-reported**. Метаданные подтверждены; empirical findings и перенос на Product — нет. #738 не менял.

### P5. View Transitions G-7: core-механика подтверждена spec, с уточнением Baseline и snapshot semantics

На первоначально проверенном #738 head `2b2cfb411a63081ffdd45c8a0510dd6630f22cb8` прочитал wave-4 report (blob `9072e8f0ad48a4b6a1061e140e524cd2b5d4f659`), source HTML specimen `app/g09-slice.html` (blob `8abb765adec62f887707810b76068e51a323c8a5`) и helper `app/slice-state.mjs` (blob `71fb5914ca96732ce115235511335701f90fdaee`). Для core API перепроверил GitHub-hosted [CSS View Transitions Module Level 1](https://github.com/w3c/csswg-drafts/blob/ad269e3cb751c3ba3b45625da4a50b1c66ff1714/css-view-transitions-1/Overview.bs), [WICG explainer](https://github.com/WICG/view-transitions/blob/7e827093bf101b412b6959ddadf5132f4455495f/explainer.md), [MDN BCD: `Document.startViewTransition`](https://github.com/mdn/browser-compat-data/blob/528db56d598825650fad01586b7d22de05c3d3cd/api/Document.json), [BCD: `ViewTransition`](https://github.com/mdn/browser-compat-data/blob/528db56d598825650fad01586b7d22de05c3d3cd/api/ViewTransition.json), [BCD: `view-transition-name`](https://github.com/mdn/browser-compat-data/blob/528db56d598825650fad01586b7d22de05c3d3cd/css/properties/view-transition-name.json), browser release data for [Chrome](https://github.com/mdn/browser-compat-data/blob/528db56d598825650fad01586b7d22de05c3d3cd/browsers/chrome.json), [Firefox](https://github.com/mdn/browser-compat-data/blob/528db56d598825650fad01586b7d22de05c3d3cd/browsers/firefox.json) and [Safari](https://github.com/mdn/browser-compat-data/blob/528db56d598825650fad01586b7d22de05c3d3cd/browsers/safari.json), plus the [web-features entry](https://github.com/web-platform-dx/web-features/blob/73a5ab61ba4134e0625f87814af6010746256e18/features/view-transitions.yml).

- **Механика подтверждена, термин уточнён.** CSSWG описывает old-state capture → `updateCallback` → new-state capture. `view-transition-name` задаёт отдельно захватываемые элементы и пары для transition tree; это визуальная непрерывность через старый/новый snapshot-псевдоэлементы, а не сохранение или буквальный morph одного live DOM node. При одновременном duplicate name переход abort-ится, но update callback всё равно вызывается: смена состояния не блокируется.
- **Совместимость core path соответствует указанному дню Baseline.** BCD для `startViewTransition` и `view-transition-name`: Chrome 111, Safari 18, Firefox 144. Тот же BCD-репозиторий датирует выпуски Chrome 111 как `2023-03-07`, Safari 18 как `2024-09-16`, Firefox 144 как `2025-10-14`. Значит, дата `Baseline Newly available 2025-10-14` согласуется с последним из трёх основных browser versions; это независимый version/release cross-check, а не чтение упомянутой в #738 внешней статьи web.dev. В `web-features` core feature вычисляется от `api.ViewTransition`.
- **Не переносить Baseline core на optional APIs.** BCD ведёт `startViewTransition(options)` / `options.types` отдельно (в той же snapshot: Chrome 125, Safari 18.2, Firefox 147); `:active-view-transition-type()` и element-scoped transitions — отдельные feature/spec surfaces. Их версия/статус здесь не объявляется принятой рекомендацией.
- **Кандидат #738 действительно задаёт собственные fallback и reduced-motion правила.** В inspected HTML `go()` делает прямой DOM update, если API отсутствует или сохранённый JS-флаг reduced-motion активен; CSS media query отключает transition pseudo-element animations. Флаг в helper читается один раз при инициализации, так что реакция JS на изменение системной настройки в живой сессии статически не подтверждена. Это app policy, не автоматическое поведение API. `450ms` задано CSS кандидата; это не спецификационное default. WICG explainer подтверждает, что default group animates position/size; width/height transitions обычно могут идти по main thread, но это qualitative caveat, не замер Product.
- **Есть условный риск коллизии имён.** Helper формирует `g09-`-имя, заменяя каждый символ вне `[a-zA-Z0-9_-]` на `_`; преобразование неинъективно (например, `a.b` и `a/b` нормализуются одинаково). Если такие разные ключи есть среди реальных transition targets, правило duplicate-name может abort-ить визуальный переход. Имена/уникальность на реальном наборе здесь не подсчитывались, поэтому это риск проверки, не подтверждённый дефект данных.

Проверка подтверждает **только core specification, version data и статический код-контракт**. Не проверялись реальные браузерные transitions, текущая настройка reduced motion в browser, accessibility tree, память/кадры/latency или пригодность для Product. Заявление #738 об `Interop 2025` здесь отдельно не перепроверено.

### G1. Mapbox label placement: механизм подтверждён source, не Product acceptance

Проверены только GitHub-hosted источники:

- Архивированная [Mapbox GL Native wiki, Collision Detection](https://github.com/mapbox/mapbox-gl-native/wiki/Collision-Detection) сама датирует архитектурное описание концом 2017 года. В нём прямо описаны viewport-coordinate `GridIndex`, проход символов по priority, глобальная синхронизация `CrossTileSymbolIndex`, стабильность и fade при camera changes, а также жёсткий бюджет кадра.
- Исторический [Mapbox GL JS PR #5150](https://github.com/mapbox/mapbox-gl-js/pull/5150) merged 2017-10-18: viewport/global placement, foreground collision checks, fade по времени после collision и возможность делить placement на кадры. Это исходный engineering record, не текущая perf-метрика для другого приложения.
- В актуальном на момент чтения [Mapbox GL JS `v8.json` at `c4cb605…`](https://github.com/mapbox/mapbox-gl-js/blob/c4cb605090382d40a0f3eb204f49cb950577c25c/src/style-spec/reference/v8.json) (blob `0eacc2482dcf0b2a0fb82a4d69859330e413ae22`) определён `text-variable-anchor`: ordered candidates проверяются прежде, чем перейти к следующей подписи. Спецификация также указывает known issue при совместном использовании с `appearances`.

Вердикт: `REFERENCE` для принципов экранного declutter, приоритетов и стабильности labels; не evidence о численной производительности, не выбор Mapbox runtime и не готовый перенос в GENEALOGY. Географический продукт остаётся на одном `MapEngine`; генеалогические координаты не выводятся из screen-space placement.

### G2. Hachure tools: подтверждены как художественные/offline references, не authority картографии

- [`adamold/qgis-hachures@6374cde…`](https://github.com/adamold/qgis-hachures/tree/6374cde1f22647a2b0192f89245a2432d540e08b) описывает DEM-вход, hachure/relief guides и временный polygon layer; GitHub API классифицирует лицензию `GPL-3.0`, README — `GPL-3.0-or-later`.
- [`iwojima-dev/Raisz_relief_QGIS@91a1ae7…`](https://github.com/iwojima-dev/Raisz_relief_QGIS/tree/91a1ae796161bca62e5ddb37121a8b930dba69e8) указывает QGIS 3.40+, SVG/PDF vector export и прямо называет результат «picture, not a georeferenced raster»; API указывает `GPL-3.0`.

Это подтверждает наличие отдельных QGIS build/art workflows, но не их визуальное качество на наших Product refs, не точность координат/масштаба и не совместимость их кода/выходных материалов с Product. Классификация здесь — `REFERENCE/HOLD` для возможного будущего **offline art-layer** исследования; ничего не копировалось, лицензия/generated-output вопросы не разрешались, и эти плагины не являются вторым runtime или источником географии.

### P6. Currency recheck: подтверждённые source blobs не изменились на текущих heads

После обновления веток перепроверил точные головы на `2026-12-10`:

- Product `FedorMilovanov/gb-is-my-strength/main` на [`43fc2d9af2229fcc2e4fcf87094b7977142d3179`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/43fc2d9af2229fcc2e4fcf87094b7977142d3179) (`2026-12-10T22:20:53Z`): сравнение дерева показало **28/28 совпадений** с Product blob SHA, перечисленными в начале отчёта для `850a1ca…`. Это сохраняет актуальность конкретных P2/P3 входов на этом head, но не заменяет проверку не включённых в ту таблицу файлов или runtime acceptance.
- PR #738 — текущий observed head [`b7012e6ce5a21fac34d332bd447bd8f639091172`](https://github.com/FedorMilovanov/AuditRepo/commit/b7012e6ce5a21fac34d332bd447bd8f639091172): все шесть повторно прочитанных входов P2–P5 совпали с ранее изученными blob SHA — wave-4 report `9072e8f0…`, `app/g09-slice.html` `8abb765a…`, `app/slice-state.mjs` `71fb5914…`, `scene-l0.json` `8a428e3d…`, `scene-l1.json` `82bf9698…`, GOLD sources `2ac5ab3d…`. Следовательно, более поздний commit PR #738 не изменил именно проверенные здесь source/data.
- На том head #738 hosted `preflight` прошёл, а `validate` завершился failure; причину я не диагностировал и чужой PR не менял. Наш PR #746 на head `614a6afe…` имел успешные `validate` и `preflight`.

### Непроверенные GOLD claims остаются HOLD

Первичные PDF/arXiv/внешние DOI sources из #736–#739 в этой сессии не загружались. Узкое исключение: для TimeNets отдельно проверены только библиографические метаданные через first-party UW IDL GitHub record и ACM bibliography mirror (P4); PDF, авторские таблицы/числа и эмпирические результаты не проверены. Для View Transitions core отдельно проверены GitHub-hosted CSSWG/WICG spec sources, BCD support data и статический cohort candidate (P5); внешний web.dev article, `Interop 2025` attribution, browser behavior и performance не проверены. Поэтому narrow-drawing paper, TimeNets empirical claims, остальная graph-layout/performance literature и Scientific Reports retraction note остаются `HOLD` / peer-reported, а найденная ошибка TimeNets byline не используется для вывода о самих результатах. Проверки Mapbox/QGIS/View Transitions source-level не переносят acceptance на Product.

## Ограничения доказательства

P5–P6 дополнены только в этом source-review отчёте и переданы в открытый PR #746; Product и PR #738 не менялись. Изменения и проверки относятся к AuditRepo evidence, а не к Product acceptance.

Это source/data reverify, а не Product acceptance. Не открывались production browser session, страницы локальной сборки, G09/MapEngine interactions или экспортированные артефакты; не проверялись реальная точность scale, accessibility, print/PDF, performance, визуальное соответствие refs или release witness для `850a1ca`. Не создавался Product code или Product PR; использовались только текущая Arena-ветка и AuditRepo PR #746, без альтернативной ветки или новой матрицы.
