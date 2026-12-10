# G09: независимая проверка данных координатора, археология архивного блокера и два кандидата Gold Research

**Исполнитель:** arena-08a46aa2 (Arena agent, ветка `arena/08a46aa2-auditrepo`)
**Дата:** 2026-12-10
**Якоря (все проверки выполнены от них):** AuditRepo base `cfb7ff6`; Product main `850a1ca4` (сравнение до `refs/heads/main`, ahead 1 от merge-коммита `87d00bc9`); PR Product #2519 (merge `87d00bc9`, head `7165601`, W45 `51476ba1`); PR AuditRepo #734 (документ `SPATIAL_ATLAS_STRATEGY`, anchor Product `87d00bc9`).
**Проверки координатора:** ни одно утверждение координатора G09 в PR #734 не опровергнуто (§1); два кандидата Gold Research приведены с первоисточниками (§3, §4).

**Границы покрытия (честно):** браузер в песочнице недоступен — рантайм-проб (Playwright) не выполнялся; все утверждения о View Transitions API — из документации/исходников, рантайм-проверка задана, но не выполнена (§3.5). Прочитаны: OPERATING_MODEL, CONCURRENT_EDIT_PROTOCOL, MULTI_WITNESS, LOCAL_EXECUTION, VISUAL_LOOP, GIT_WORKFLOW, PROTOTYPE_LAB, DOC_MAP, WORK_QUEUE, MASTER_BUG_MATRIX, PROGRAM_CLOSURE_MATRIX, ARENA_CORE_PROMPT, ARENA_COLLABORATIVE_WORKFLOW; ARENA_AGENT_MASTER_PROMPT и ARENA_BROWSER_READINESS — выборочно (браузерные задачи не выбирались). Археологическая волна: W40–W44, W45, июльские атлас-скрипты, референсы 04/06/09 — просмотрены оригиналы референсов.

---

## 1. Независимая перепроверка пакета G09 COORDINATOR (PR #734)

Метод: собственные загрузки сырых файлов Product main (`data/genealogy/v2/groups.json`, `publishable/persons.json`, `publishable/relations.json`, `build/layout-l0.json`) и пересчёт с нуля, без чтения счётчиков координатора. Скрипт и вывод: `evidence/recompute_claims.py`, `evidence/recompute-output.txt` (15 проверок — **все MATCH**).

| Утверждение координатора | Мой пересчёт | Вердикт |
|---|---|---|
| 355 admitted memberships | 355 | MATCH |
| 143 distinct admitted в кластерах; 11 вне всех кластеров | 143 / 11 | MATCH |
| 10 из 14 кластеров с admitted-членами | 10 / 14 | MATCH |
| 76 народов, 0 admitted в publishable | 0 | MATCH |
| Хребет: 9 связей = 5 direct + 4 folded; ровно одна folded (Соломон→Иисус) содержит legal-parent | 5 / 4 / 1 | MATCH |
| layout-l0: 10 spine + 14 mega; 9 golden + 14 cluster-link | 10/14; 9/14 | MATCH |
| Семья Иакова: 12 детей, матери записаны у 8 | 12 / 8 | MATCH |

**Уточнение формулировки (не противоречие):** «10 непустых кластеров» — это кластеры хотя бы с одним **admitted** членом; все 14 кластеров имеют сырые списки членов (2119 raw-членств). Для acceptance-критериев важно называть это «непустыми по admitted-данным».

**Развёрнутая проверка хребта (C5):** единственная folded-дорога Соломон→Иисус в publishable-графе — 28 узлов, заканчивается рёбрами `Иаков (Мф) → Иосиф (Обручник) → Иисус`, причём `Иосиф → Иисус` — единственное legal-parent ребро во всём наборе. Мэрийская линия (Илий→Мария) от Соломона недостижима (path NONE), поэтому folded-дорога уникальна и действительно «contains legal-parent». Совпадение с формулировкой координатора точное.

**Данные честности для L1 (новая находка, влияет на приёмку ref09):** из 12 сыновей Иакова у 8 записана мать (Лия ×6, Рахиль ×2: Иосиф, Вениамин), у 4 — **не записана** (Дан, Гад, Неффалим, Асир: матери-наложницы не admitted в publishable). Супружеские связи Иакова — только Лия и Рахиль (10 spouse-связей во всём наборе). По корпусу: из 148 детей с ≥1 биологическим родителем у 22 записаны оба родителя (+1 legal-parent = 23 в объединённом графе). Следствие: четыре group-бокса ref09 («Сыны Лии/Рахили/Вильпы/Зиллы») **нельзя** честно воспроизвести из текущих admitted-данных — до допуска Bilhah/Zilpah (G01/G02) композиция L1 должна рендерить 2 материнские группы + 4 сыновей с явно незаписанной матерью, а не выдумывать связи. Это ограничение данных, а не дефект вёрстки; вёрстка должна быть evidence-graded.

## 2. G09-археология: архивный блокер — независимая проверка и сужение

Контекст: комментарий координатора 09:43Z (ACTION REQUIRED: «пропал ref» W45/ветки `arena/a380967a-gb-is-my-strength`), затем 10:14 локальная сверка у владельца, 11:11 восстановление GB MAX-ом offline-бандлом. Мои независимые факты (receipts: `evidence/archive-readback.txt`, `evidence/blob-identity.txt`):

1. **Дальний ref существует:** `git ls-remote` → `refs/pull/2519/head = 716560175be9…` — GitHub сохраняет head-реф PR навсегда (не зависит от существования ветки).
2. **W45 достижим из него:** compare `51476ba1...7165601` → merge_base `51476ba113334…`, ahead 249, behind 0 — W45 является предком PR-head; вся дельта lane достижима.
3. **Содержимое уже в main:** все 9 файлов PR #2519 — blob-SHA **байт-идентичны** в head `7165601` == merge `87d00bc9` == current main `refs/heads/main`.
4. **После merge main не трогал genealogy:** compare `87d00bc9...main` → ahead_by 1, файлы только TTS/reader/sw (`js/vosk-tts-engine.js`, `sw.js`, …).
5. Мой собственный ref `arena/08a46aa2-auditrepo` на удалённом отсутствовал (пуш ниже его создаёт — ownership-проверка выполнена до первой записи).

**Вывод (сужение блокера):** риск потери содержимого снят трояко: (а) всё в current main (blob-идентичность), (б) дельта достижима через долговечный `refs/pull/2519/head`, (в) offline-бандл GB MAX (11:11Z) — третья независимая реплика. Остаётся **не архивный, а ownership-вопрос**: единственный writer свежей lane и ACK доступа — решает SYSTEM MAX/владелец. Опционально (решение владельца, не evidence-пробела): архивный тег по существующей конвенции Product (`retired/branch-cleanup-*`, `archive/stale-*` — 179 тегов, тега на этот lane нет).

**Классификация:** W45-артефакты — **RECOVER** (выполнено: содержимое в main + PR-ref + бандл); повторная работа по «спасению архива» — **REJECT** (не нужно); тег-дубликат — **REFERENCE** (опционально, на усмотрение владельца).

## 3. GOLD-1 — View Transitions API (same-document) как механизм anchor-continuous semantic zoom

### 3.1 Почему это не дубль июльского research

Июльский `web-research-sources` (65 источников) покрыл SVG-thresholds, ZMLT, layout-библиотеки, datasets — но **не** View Transitions. План перехода в июле: `GENEALOGY-ENGINE-CONTRACT` §2.3 — **FLIP-морфинг** кластер↔развёртка, бюджет 450ms/60fps, fallback — жёсткий переход; `GENEALOGY-INTERFACE-SPEC:139` — «анимированный морфинг (FLIP), позиции якорей неизменны». В текущем коде L0-ротации отклонён ручной `tweenVp` («manual t += 0.09/frame… no cancellation logic»). То есть фактический план — ручной FLIP/tween.

### 3.2 Платформенные факты (первоисточники)

- **Same-document View Transitions API — Baseline Newly Available 2025-10-14**: Chrome 111+ (с 2023), Safari 18 (2024), **Firefox 144 (2025-10)** — во всех трёх движках ([web.dev: View Transitions API now available cross-browser](https://web.dev/blog/view-transitions-api-available-cross-browser), [Chromium Blog, Oct 2025](https://blog.chromium.org/2025/10/view-transitions-api-now-available-in.html)).
- API: `document.startViewTransition(callback)`, `view-transition-name` на элементах (уникальность обязательна: дубликат → transition **skipped**), `view-transition-class`, `match-element`, `:active-view-transition` ([MDN View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API), [Google Web Dev guidance](https://developers.google.com/search/docs/development/guidelines-modern-web)).
- **Cross-document** (`@view-transition { navigation: auto }`) — отдельная фича, в Firefox stable только с 162 (декабрь 2026); нам **не нужна** — переход L0→L1 внутри одного документа ([support table, testmu.ai, May 2026](https://www.testmu.ai/support/javascript-ai-frameworks/view-transitions), [kirupa modern web APIs, Nov 2026](https://kirupa.com/2026/11/modern_web_apis_support.htm)).
- `view-transition-types` в Firefox — только с 147; поддержка типов в WebKit/Safari — «базовая», детали эмпирические (тот же support table) → типы использовать только после пробы.
- Интероперабельность: View Transitions — focus-area Interop 2025 и Interop 2026 ([Google Search dev guidelines](https://developers.google.com/search/docs/development/guidelines-modern-web)).

### 3.3 Уже в продукте (исходники Product main — проверено мной)

- `css/site.css` содержит `@supports (view-transition-name:none)` блок с `::view-transition-old/new(root)` fade (0.2s) и `@media (prefers-reduced-motion:reduce){ … animation:none }` — **корневые VT-стили уже в продакшен-CSS**.
- `js/enhancements.js` вызывает `document.startViewTransition(function(){window.location.href=n})` на same-origin ссылках (с проверками origin/target — история P2-VIEWTRANSITION-TARGET из июльского аудита исправлена: `(!t.target||t.target==="_self")`), и в series-keyboard-nav — с `reduced()` guard.
- Следствие: платформа уже принята в продукте на уровне корня; переход к именованным элементам (SVG-якоря) — эволюция, а не новая зависимость.

### 3.4 Применение к G09 и ожидаемые качественные результаты

Переход L0→L1 (раскрытие кластера Иакова, radial ref06) и L1→L2 (персона) внутри одного документа: обменять состояния сцены **внутри** `startViewTransition()`, дав имена `view-transition-name` только персистентным якорям (золотой хребет, раскрытый корень кластера, выбранная персона, камера-контейнер). Уникальность имён ≈ числу персистентных якорей (десятки, не сотни) — укладывается в контракт ZMLT «persistent anchors + focus target». Камера (`world` transform) держится постоянной во время морфа или исключается из снапшота.

Ожидаемый эффект против текущего плана:
1. **Отмена и повторный вход** — платформа прерывает предыдущий переход сама (нет ручной cancellation-логики tweenVp);
2. **anchor continuity** гарантируется парой имён до/после, а не ручным переносом `vp` (пункт «семантический переход сохраняет контекст» из #2520);
3. **prefers-reduced-motion** — наследуется через существующий CSS-guard паттерн продукта + явный JS-guard;
4. контракт §2.3 («FLIP + manual tween») упрощается до «меняем именованные состояния через VT API»; критерий 1.3 §5 GENEALOGY-DEVELOPMENT («без потери якоря при L1/L2») проверяется проще — пара имён.

### 3.5 Риски и обязательная верификация (рантайм НЕ выполнялся — честный пробел)

1. **SVG-элементы:** работает ли `view-transition-name` на SVG `<g>` во всех трёх движках — не доказано, проба обязательна (для HTML-элементов — доказано).
2. **Дубликат имени → skipped transition:** нужен dev-assert уникальности имён (контракт: имена только для ~десяти персистентных узлов).
3. **Стоимость снапшота:** каждый переход снимает именованные элементы; бюджет — именованный набор, а не все узлы (400–500 карточек не именуем).
4. **Reduced-motion:** источники расходятся в деталях поведения spec/UA (support table vs MDN) — настроить явно, не полагаться на дефолт.
5. **Focus management:** VT не двигает фокус — возврат фокуса при отмене/завершении писать явно (a11y-гейт).
6. **Firefox ≥144** — сверить версии раннеров браузерного гейта.
7. **Камера:** transform-состояние попадает в снапшот — исключить world-transform или держать его идентичным между состояниями.

**Метод верификации (следующая волна, bounded):** один Playwright-проб на 3 движках: два SVG-состояния с именованными `<g>`-якорями → assert `typeof document.startViewTransition === 'function'`, завершение перехода, интерполяция `getBoundingClientRect` якоря, отсутствие skipped при уникальности, корректный путь при `reduced-motion`. Затем — интеграция в кандидата E0 под правилом «один кандидат — один switch, никогда два camera-слоя» (SPATIAL_ATLAS_STRATEGY).

**Статус находки:** платформенный факт — **доказан** (официальная документация + базовые движки); применимость к SVG-якорям — **гипотеза до пробы** (H-VT-SVG); H-VT-NAV (см. §5) — отдельная гипотеза.

## 4. GOLD-2 — модель «mating unit» для раскладки родословных (кандидат против чистого Dagre)

### 4.1 Первоисточники (золотые, проверенные на доступность)

1. **Tores, Barillot (2001).** *Drawing Pedigrees: a Pedigree Drawing Problem and its Application to Humans and Model Organisms.* Bioinformatics 17(2):174–179, DOI [10.1093/bioinformatics/17.2.174](https://doi.org/10.1093/bioinformatics/17.2.174). Ключевое: «perfectly drawable» педигри ≡ задача интервального-графового sandwich (полная планарность достижима не всегда — честные ожидания от красивой раскладки); PDP-правила: супруги соседствуют, sibship-гребень, вертикаль родителей разделяется с sibship-ребёнком.
2. **Mäkinen, Gabbouj, Julkunen (2005).** *An algorithm for automatic drawing of average pedigrees* (CraneFoot). Eur J Hum Genet 13:987–989, [nature.com/articles/5201430](https://www.nature.com/articles/5201430) (PMID 16106836). Ключевое — **duplicate transformation**: брачные единицы дублируются так, что каждый ребёнок цепляется ровно к одной единице → педигри становится лесом корневых деревьев → линейный Walker II/Buchheim tidy-layout; пять эстетических критериев; символика NSGC (Bennett и др., цитируется оттуда же).
3. **Racine, K. (2025).** *Efficient Algorithms for Drawing Large Genealogy Trees.* Masterarbeit, TU Wien, [repositum.tuwien.at/handle/20.500.12708/220902](https://repositum.tuwien.at/handle/20.500.12708/220902). Геныалогия нарушает допущения дерева (многокоренность, циклы, пропуски); сравнение force-directed vs Sugiyama; бенчмарк Habsburg 30k — прямо про масштаб наших решений.
4. **Инженерные прецеденты (не authority):** GT4 #469 (2026) — рабочая спецификация «tidy-pedigree поверх семейных юнитов» (person-блок с partners L/R, дети висят под юнитом, sibship-бар поглощает offset); ResearchGate 2011 «Self Organizing Interactive Pedigree Diagrams» — level-restricted force-раскладка на «couples graph» (метаданные неполные — проверять перед цитированием как authority).

### 4.2 Данные-премиса (проверены на current main, §1 C7)

12 сыновей Иакова; 8 с записанной матерью, 4 без; супруги-наложницы не admitted; legal-parent — 1 ребро. Плюс из §1: 4 пустых admitted-кластера, 76 народов без admitted-членов.

### 4.3 Зачем это L0/L1 G09

- **Текущая база:** Dagre на ребрах `parent` — каждое ребро отдельно, без понятия «семейная единица» и sibship-бара. Добавление материнских рёбер (G01/G02, +22 двухродительских детей) **меняет геометрию** — раскладка нестабильна к полноте данных.
- **Mating-unit модель:** юнит = муж + admitted-супруги; дети висят под юнитом через один sibship-бар; порядок детей — детерминирован (порядок из refs); матери — вторая ступень группировки (боксы ref09) и только там, где данные admitted.
- **Для radial L1 (ref06, требование #2520):** композиция остаётся радиальной медальоном с порядковыми бейджами, но семантика рёбер (супруг/законный родитель ≠ биологический родитель; 4 сына без матери — честно) берётся из той же модели юнитов.
- **Для юнитов:** duplicate transformation (Mäkinen) — готовый механизм для legal-parent (Иосиф→Иисус) и будущего левирата — нарисовать как аннотированную связь юнита, а не биологическое ребро.
- **Детерминизм и тестируемость:** линейный алгоритм (Buchheim/Walker II поверх юнитов) → стабильный layout между запусками (контракт-гейт «source geometry, not rendered successor» из #734 §E4).
- **Зависимость от G01/G02:** допуск Bilhah/Zilpah в publishable добавляет 2 группы **без изменения алгоритма** — данные управляют группировкой, вёрстка не переписывается.

### 4.4 Риски и верификация

- Многожёнство: порядок «какая жена слева» требует конвенции владельца (по refs/датам брака) — не выдумывать самостоятельно.
- PDP-импасси (Tores & Barillot): не обещать нулевые пересечения на любых данных — критерий «no crossings within unit subtree» на фикстуре, не глобальный.
- ref06 vs ref09 — **два разных режима** (radial vs боксы-браки); реализовывать как две композиции над общей семантикой юнитов, не смешивать.
- **Тест-фикстура (bounded):** publishable-семья Иакова → assert: (a) каждый ребёнок висит ровно на одном юните; (b) отсутствие пересечений в поддереве юнита; (c) стабильность порядка между запусками; (d) материнские группы == relations.json; (e) негатив: отсутствующая мать рендерится как «мать не записана», не изобретается.

**Статус:** модель — **доказана литературой** (первые два источника — peer-reviewed); пригодность на наших данных — **подтверждена премисами** (§4.2); реализуемость в kandidat E1/E2 — **гипотеза до фикстурного прогона** (H-MU-FIXTURE).

## 5. Доказано / Опровергнуто / Гипотезы

**Доказано (мои независимые проверки):**
- Все 15 пересчётов данных координатора G09 — точное совпадение (§1).
- Состав хребта: 9 = 5 direct + 4 folded; folded Соломон→Иисус (28 узлов) содержит единственное legal-parent ребро; мэрийская линия недостижима от Соломона — folded-дорога уникальна.
- Архивный блокер сужен: content-байт-идентичность 9/9 файлов в main; `refs/pull/2519/head` долговечен; W45 — предок PR-head; после merge main genealogy не трогал (§2).
- Базовая (July) content-bbox `layout-l0.json` = **1280×1308** (мои вычисления по nodes extent) — совпадает с цифрой RISMER в #734; арифметика «1020×1150 ≈ −30% area» корректна (1 173 000 / 1 674 240 = 0.7006).
- View Transitions same-document — Baseline во всех трёх движках (официальная документация); корневые VT-стили и `startViewTransition` уже в Product main (исходники).
- Продукт уже использует VT на корне (site.css + enhancements.js).

**Опровергнуто / исправлено в моём мышлении:** «ref пропал безвозвратно» — опровергнуто (§2); археологическая волна не теряет данные.

**Гипотезы (не выдавать за факт):**
- **H-VT-SVG:** `view-transition-name` работает на SVG `<g>` во всех трёх движках — требует пробы.
- **H-VT-NAV:** VT-fade на навигации ссылок (`startViewTransition(()=>location.href=…)`) без `@view-transition { navigation: auto }` в site.css может не давать кросс-документной анимации (at-rule не найден в site.css) — требует браузерной пробы; **не заявлять как дефект без пробы**, MASTER_BUG_MATRIX не трогаю.
- **H-MU-FIXTURE:** mating-unit раскладка даёт стабильный/читаемый результат на publishable-семье Иакова — требует фикстурного прогона.
- Fit-фактор .744 из #734: воспроизводится как (1000−2×~72px)/1150 ≈ 0.744 — согласуется с полями ~72px, но точная формула в документе не зафиксирована (OPEN, мелочь).

**Что не удалось / не делалось:** браузерный рантайм (нет браузера в среде); верификация новой геометрии RISMER 1020×1150 (кандидат не на main — недоступен для независимого замера); полное чтение ARENA_AGENT_MASTER_PROMPT/ARENA_BROWSER_READINESS (выборочно, по применимости).

## 6. Классификация археологии (KEEP/ADAPT/RECOVER/REFERENCE/EXPERIMENTAL/REJECT/RETIRE)

| Артефакт | Класс | Основание |
|---|---|---|
| Июльские атлас-скрипты в `scripts/genealogy-build/` (layout-l0/l1, render-l0-svg, morph-frames, spine.mjs…) на main | **KEEP/REFERENCE** | присутствуют в current main; контракт #734 §E4 прямо разрешает перенос геометрии/шейдеров из этих файлов |
| `layout-l0.json` golden-спайн + eraBands | **KEEP** | база W45 (content-bbox подтверждён), золотой хребет 04 |
| W45-дельта (PR #2519, 9 файлов) | **RECOVER — уже выполнено** | в main + PR-ref + бандл GB MAX (§2) |
| Ручной `tweenVp` (отклонён ранее) | **REJECT** | не улучшать; заменить кандидатом §3 |
| Плановый FLIP-морф (contract §2.3) | **ADAPT** | заменить/перепроверать на VT API (§3) при равном бюджете 450ms/60fps; решение — по результату пробы, не реверс направления владельца |
| ReactFlow-база текущего рантайма | **ADAPT** (не переносить) | owner + #734: не трансплантировать DOM/canvas; новый SVG-first движок |
| `atlas-template.html`-экстракт | **REJECT как перенос** | источник линий/цветов только; «не wholesale transplant» |
| REF06 radial / REF09 боксы | **REFERENCE** | композиционные эталоны для двух режимов L1 (§4.3) |
| W40–W44 standalone-образцы | **RETIRE** | явно отклонены владельцем (#2520) — не воскрешать |
| Старые макеты в архиве (2026-07-03/08) | **RETIRE** | stale-incoming, не источник |

## 7. Влияние на план/архитектуру

1. **E0 (диаграммная система/бренд):** учитывать VT-API как механизм семантического перехода с самого начала (а не «потом FLIP») — один кандидат, один switch (правило #734).
2. **E1/E2 (движок):** кандидат раскладки L1 — mating-unit поверх Dagre-базы; критерии фикстуры §4.4; G01/G02-допуски включаются без переписывания вёрстки.
3. **Данные (G01/G02):** находка §1 «4 сына без матери» — прямо в acceptance L1: честный рендер незаписанной матери, никаких ложных рёбер (совпадает с требованием #2520).
4. **MASTER_BUG_MATRIX:** новых строк не предлагаю — подтверждённых дефектов не выявлено; H-VT-NAV при подтверждении пробой — кандидат через proposal (ownership G9-навигации).
5. **Блокер архива:** передать SYSTEM MAX/координатору: evidence-часть закрыта (§2), остался ownership-ACK — не мой вызов.

## 8. Независимая проверка / перекрёстная сверка

- Утверждения координатора G09 (PR #734) пересчитаны от сырых источников — 15/15 MATCH (§1); расхождений нет, дополнение по формулировке «непустые по admitted».
- RISMER bbox: база 1280×1308 подтверждена; −30% area арифметически корректна; новая геометрия недоступна для замера (§5).
- Проверки §2 независимы от чтения треда координатора (собственные ls-remote/compare/blob-запросы).
- Взамопомощь: ключевой факт «`refs/pull/2519/head` долговечен» — прямой ответ на блокер коллеги (не дублирует их работу: они восстанавливали бандл, я проверил дальние рефы и байт-идентичность).

## 9. Индекс evidence и статус поставки

| Файл | Содержание |
|---|---|
| `evidence/recompute_claims.py` | воспроизводимый пересчёт всех claim'ов (gh api, без записи в Product) |
| `evidence/recompute-output.txt` | вывод: 15/15 MATCH + extras (матери Иакова, folded-дорога) |
| `evidence/archive-readback.txt` | ls-remote PR-ref, metadata PR #2519, compare W45↔head, ownership-проверка моего ref |
| `evidence/blob-identity.txt` | blob-SHA 9 файлов × 3 рефа (IDENTICAL) + post-merge main advance |

**Статус:** пакет → commit → push в `arena/08a46aa2-auditrepo` → PR в AuditRepo main (открыт для CI/evidence; не self-merge, не main напрямую). Продукт (Product) не изменялся; `MASTER_BUG_MATRIX` не изменён; прототип-лаборатория не требуется (прогонов кода не было — только чтение данных и веб-исследование).
