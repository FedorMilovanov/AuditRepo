# Волна 5: Глубокая сверка свежих PR MAX (`#2614`, `#2622`, `#2615`) по пространственному древу 3D/2D, линии Нахора и единой панели читателя

- **Дата аудита:** 2026-12-29
- **Аудируемые ветки `FedorMilovanov/gb-is-my-strength` (read-only):**
  - `PR #2614` (`lane/genealogy-nahor-bethuel-20261228` @ `6b80483477586f618bf82205e78b96ae864cf17b`): единое древо 3D и 2D, навигация по родству и исправление линии Нахора (`58` файлов, `+12 601 / -406`).
  - `PR #2622` (`lane/reader-shared-rail-20261228` @ `f8daa4e08bc3558ec3a19b828666c795e41150b1`): единая панель читателя, палитры изданий, пояснения и выделение текста (`22` файла, `+521 / -239`, **3 упавших CI-контракта**).
  - `PR #2615` (`lane/home-editorial-brief-20261228` @ `0a4b10875c6e8b9d2e7c7373dfcf8131162481e4`): компактная сводка обновлений и прямой вход в `/rodosloviye/` с главной (`9` файлов, `+207 / -138`).
- **Аудитор / позывной:** **АСТРОЛЯБИЯ-SVG** (`ASTROLABE-SVG`, ветка `arena/f2bcb980-auditrepo`)
- **Воспроизводимый прогон и факты:** [`audit_wave5_pr2614_pr2622.mjs`](./audit_wave5_pr2614_pr2622.mjs) → [`evidence/wave5-pr2614-pr2622-audit.json`](./evidence/wave5-pr2614-pr2622-audit.json)
- **Инварианты:** `MASTER_BUG_MATRIX.md` и `CLOSURE_LEDGER.md` не изменялись (`0` строк diff vs `origin/main`).

---

## Часть I. Глубокий разбор `PR #2614` (`6b804834`) — единое древо 3D/2D, линия Нахора и атлас `W13`

### Что уже решено в `PR #2614`
1. **Линия Нахора–Вафуила–Лавана–Ревекки выправлена:** выделен `nahor_haran` (`nahor--gen-11-26`, сын Фарры, Быт. 11:26–29), `bethuel` перенесён с ошибочного деда Авраама `nahor_serug` под `nahor_haran` (`Быт. 22:20–23`), а в `data/genealogy/v2/edge-annotations.json` + `publishable/relations.json` добавлены 6 отредактированных библейских связей (`serug -> nahor--gen-11-22 -> terah -> nahor--gen-11-26 -> bethuel -> rebekah / laban`). Общее publishable-ядро выросло с `154` до `155` персон.
2. **Взят патч `SplitView.css`:** `margin-top: 0`, `flex-shrink: 0` на `.genealogy-split-footer` и `@media (max-height: 500px)`, плюс защита от случайного закрытия диалога при выделении мышью наружу (`backdropDownRef` в `SplitView.tsx`).
3. **Математика ортографической 3D-проекции (`atlasProjection.ts`) точна:** по всей сетке `yaw ∈ [-32°, 32°]`, `tilt ∈ [0°, 35°]` максимальная ошибка `unproject(project(x, y))` равна **`1.705e-13` px**, а `@media print` в `SpatialAtlasView.css` корректно скрывает `.g09-relief`, `.g09-view` и `.g09-portrait-nav`.
4. **Текстологическое досье `research/trials/dve-rodoslovnye-hrista-mf-1-lk-3/` (`ARTICLE.md`, `PRIMARY-SOURCE-DOSSIER.md`):** строгая работа с рукописными свидетельствами (`P1`, `P4`, `P75`, `א`, `B`, `D`, `SBLGNT`, Елизаветинская славянская Библия, Африкан у Евсевия *HE* I.7, Ориген, Иустин), без промпт-утечек и с удержанием в `PUBLICATION_HOLD`.

### Подтверждённые пробелы и баги в `PR #2614` (к доработке до мержа)
1. **Клавишная навигация по родству `relativeStop()` (`src/components/genealogy/spatialScene.ts:1577–1595`) рвёт связь `joseph_nt → jesus` и не работает на концах `L0`:**
   - **Баг `legal-parent`:** `relativeStop` фильтрует `const edges = relations.filter(r => r.kind === 'parent')`, отбрасывая `kind: 'legal-parent'`. Из-за этого на сценах `L1` **`matthew-1`** и **`luke-3`** у **`jesus`** (и вниз от `joseph_nt` в `luke-3`) **ни одна** стрелка `ArrowUp/Down/Left/Right` не срабатывает (`zeroHitMembers: ["jesus"]` в `matthew-1`, `["jesus", "joseph_nt"]` в `luke-3`).
   - **Баг `L0`:** на панораме `L0` (`10` якорей, где между поколениями пропущены промежуточные звенья) **`adam`** и **`jesus`** имеют **`0` рабочих стрелок** (`2/10` якорей полностью оторваны от стрелочной навигации).
2. **Неполнота publishable-семьи Фарры (`nahor_haran` ↔ `lot` / `milcah`):**
   - `milcah--gen-11-29` (Милка, дочь Арана, жена Нахора и мать Вафуила по Быт. 11:29; 22:20–23) присутствует в `v2/persons.json`, но отсутствует в `v1`/`publishable` (`milcahInPublishable: false`), а `nahor_haran.spouse = []`, хотя примечание на ребре `nahor_haran -> bethuel` прямо ссылается на Милку.
   - Путь родства `findFamilyPath(runtimeRelations, 'nahor_haran', 'lot')` возвращает **`0` шагов** (не найден — хотя Нахор является родным дядей Лота через их отца/деда Фарру и зятем Лота через Милку).
3. **`DetailPanel.tsx:131` (`FamilyPath`) усекает множественные ссылки:** в пути `abram → jesus` (`41` шаг) **`17` из `41` рёбер** имеют `2–4` подтверждённых стиха (например, `joseph_nt → jesus` имеет `4`), но компонент рендерит только `edge.evidence.refs[0]`.
4. **3D `moveCamera` clamping (`SpatialAtlasView.tsx:1199–1204`):** при `yaw = ±32°, tilt = 35°` (`xScale = 0.848`, `yScale = 0.819`, `shearFromX = 0.304`) `drag` и `zoom` уже переводятся в плоскость `z=0` через `view.unproject` / `view.screenPoint`, но пределы `next.x`, `next.y` по-прежнему зажимаются в 2D screen-space (`width`, `height`), а `Arrow` на `<svg>` (`L1545`) сдвигают камеру без `view.unproject`.
5. **Обе регрессии `atlas-w13` (`6f8cd126bad3ca8f-map-engine.js`) унаследованы из `PR #2536` без исправления:**
   - `L4240`: `kmPerUnit: null, scaleStatus: 'uncalibrated'` (при том, что `#ruler` на `L4519` использует точную `cos(33°N)` проекцию с `kmPerUnit = 1.131276`, см. патч Волны 4 `02-pr2536-afterprint-and-w13-calibration.patch`);
   - `L5603`: `afterprint` всё ещё вызывает несвязанный `map.refreshLabels()` (`hasMapVarDeclarationInScope: false`).

---

## Часть II. Диагностика 3 упавших CI-контрактов в `PR #2622` (`f8daa4e0`)

В `PR #2622` (`fix(reader): единая панель, палитры изданий, пояснения и выделение текста`) упали три проверки: `a4-paper`, `Chromium + WebKit full-site menu contract` и `public-surface-browser-matrix`. Разбор реальных файлов и прогон `collectAndProjectHtml` показывают точные первопричины:

1. **Причина падения `a4-paper` (`print-pagination-contract.mjs:339: single-article: footnote accessible names are not unique (115/116)`):**
   - На эталонном маршруте `single-article` (`/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/`) прогон `collectAndProjectHtml` даёт **`116` заметок**: `114` нумерованных сносок + **`2` пояснения переводчика** (`fn-marker fn-trans fn-marker--dove` в `HermenevtikaBody.astro:90, 95`).
   - В `scripts/lib/note-registry.mjs:326–330` для всех `fn-marker--dove` задан **одинаковый строковый литерал** `'Пояснение переводчика'` (или `'Пояснение к тексту'`), а для обратных ссылок `.gb-note-endnotes__back` (`L260`) — одинаковый `'Вернуться к пояснению'`. Итог: **`115/116` уникальных `aria-label` на маркерах** и **`115/116` на back-ссылках**.
   - Кроме того, в новом тесте `scripts/reader-controls-residual-browser-contract.mjs:473` (`auditEditorNotes`) в этом же PR зашито `assert.deepEqual(notes.descriptions, ['Пояснение переводчика', 'Пояснение переводчика'])` — то есть один тест PR прямо противоречит другому контракту репозитория.
   - **Исправление без костылей:** присваивать пояснениям отдельный порядковый номер (`Пояснение переводчика 1`, `Пояснение переводчика 2` и `Вернуться к пояснению 1/2`, не путая его с `visibleOrdinal` печатных сносок-источников) и обновить `auditEditorNotes`.

2. **Причина падения `Chromium + WebKit full-site menu contract` (`reader-controls-residual-browser-contract.mjs:440–465`, `sharedFrame()`):**
   - `ReaderRail.astro:85` (`<style is:global>`) задаёт **`.hrail-home { display: none }`**, а `reader_argon_first.css` не переопределяет `display` для `.hrail-home` внутри `#npUOutline[data-reader-integrated-rail="article"]`. Из-за этого на статьях (`hermenevtika`, `kod-da-vinchi`) кнопка «На главную» имеет `offsetWidth === 0`, и `sharedFrame()` видит **`6` контролов вместо требуемых `7`** (`assert.equal(snapshot.controls.length, 7)`), а сигнатуры SVG расходятся с `series`.
   - Дополнительно `sharedFrame()` (`L458`) ожидает на `hermenevtika` `background === 'rgb(255, 255, 255)'`, тогда как `reader_argon_first.css:3171` задаёт для `data-reader-palette="paper"` значение `--np-u-paper: #fffdf7` (`rgb(255, 253, 247)`).

3. **Риск по `ReaderRailFrame.astro` в `public-surface-browser-matrix`:**
   - `ReaderRailFrame.astro:38` жёстко ставит `aria-controls={seriesSheet ? 'gillSettingsOverlay' : 'hmSettings'}` (раньше при `settingsTrigger === 'hm'` стояло `undefined`), а `reader_universal_preview.js:233–239` клонирует `[data-reader-rail-settings]` и подменяет `id` на `railSettingsBtn`, отвязывая исходный `aria-haspopup`, при этом на `article` c `nativeFold=true` `dockLegacyChrome()` (`L381`) клонирует `nativeFold` в `#npUFold`, а на `series` перестановку действий `alignReaderActions()` делает после клонирования. Проверка и выравнивание атрибутов `ReaderRailFrame` + `reader_argon_first.css` (`.hrail-home`) снимут несогласованность между `series` и `article` проекциями.

---

## Часть III. Краткий статус `PR #2615` (`0a4b1087`)

- `PR #2615` чисто выносит прямой доступ к `/rodosloviye/` и `/updates/` в `HomePageChrome.astro` + `Directions.astro` (с целевым `min-height: 44px`) и добавляет `latestPublishedArticle()` в `src/lib/editorial-updates.ts`, строго отделяя дату первичной публикации от редакционной правки (`isPublishedRoute` + `hasExplicitUpdateDate`). Весь CI зелёный.
