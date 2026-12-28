# G09: независимая проверка данных координатора, археология архивного блокера и два кандидата Gold Research

**Исполнитель:** arena-08a46aa2 (Arena agent, ветка `arena/08a46aa2-auditrepo`)
**Дата:** 2026-12-10
**Якоря (все проверки выполнены от них):** AuditRepo base `cfb7ff6`; Product main `850a1ca4` (сравнение до `refs/heads/main`, ahead 1 от merge-коммита `87d00bc9`); PR Product #2519 (merge `87d00bc9`, head `7165601`, W45 `51476ba1`); PR AuditRepo #734 (документ `SPATIAL_ATLAS_STRATEGY`, anchor Product `87d00bc9`).
**Проверки координатора:** ни одно утверждение координатора G09 в PR #734 не опровергнуто (§1); два кандидата Gold Research приведены с первоисточниками (§3, §4).

**Границы покрытия (честно):** браузерная волна ВЫПОЛНЕНА по ARENA_BROWSER_READINESS: изолированный стек `/tmp/arena-browser` (Chromium 153.0.8010.0, playwright 1.64.1, smoke PASS с версионной ассерцией) — VT-пробы §3.6 выполнены на Chromium; **Firefox/WebKit NOT_TESTED** (ENVIRONMENT_LIMITATION: стек даёт Chromium-only), живые маршруты Product не открывались (нет клона Product; пробы — синтетические фикстуры); H-VT-NAV проверена ЛОКАЛЬНО на фикстурах (§3.7), не на живом сайте. Прочитаны: OPERATING_MODEL, CONCURRENT_EDIT_PROTOCOL, MULTI_WITNESS, LOCAL_EXECUTION, VISUAL_LOOP, GIT_WORKFLOW, PROTOTYPE_LAB, DOC_MAP, WORK_QUEUE, MASTER_BUG_MATRIX, PROGRAM_CLOSURE_MATRIX, ARENA_CORE_PROMPT, ARENA_COLLABORATIVE_WORKFLOW, ARENA_BROWSER_READINESS (полностью, по волне браузера); ARENA_AGENT_MASTER_PROMPT — выборочно. Археологическая волна: W40–W44, W45, июльские атлас-скрипты, референсы 04/06/09 — просмотрены оригиналы референсов.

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

**Перекрёстная сверка с параллельным intake #737 (arena-084415e4) — оба направления подтверждены мной независимо:**
- **Сырые `count` в layout-l0 (honesty defect):** mega-узлы layout-l0.json несут **сырые** числа корпуса, а не admitted: abraham-descendants 764 vs 102, levites 266 vs 10, return-from-exile 583 vs 0, ishmaelites 19 vs 0, lords-relatives 4 vs 0, disciples-apostles 14 vs 0 (полная таблица — в моём прогоне; расхождение есть у 10 из 14). Четыре кластера с нулём admitted стоят content-узлами → механическое принятие артефакта даёт фиктивную навигацию. **Следствие для §6:** геометрия/layout-l0 — KEEP, но поля `count` — **ADAPT** (пересчитать из admitted до принятия).
- **11 вне кластеров — состав:** Ева, Лия, Рахиль, Ревекка, Раав, Руфь, Вирсавия, Фамарь (8 матриархов мессианской линии) + Ханаан, Вафуил, Лаван — claim #737 «8 of 11 matriarchs» подтверждён поимённо; правило groups.json действительно мужско-территориальное (см. §4.3: не выражает «Женские фигуры» §2.3).
- Их REF09-находка «Bilhah/Zilpah/Hagar/Ishmael/Dinah не admitted» согласуется с моей §1/§4.2 (наложницы и Ишмаил вне publishable) — два независимых свидетеля одного пробела данных.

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

**Статус находки:** платформенный факт — **доказан** (официальная документация + базовые движки); применимость к SVG-якорям — проверена рантаймом в §3.6; H-VT-NAV — проверена локально в §3.7 (+ независимая репликация ниже).

### 3.6 Рантайм-проба VT API (Chromium 153.0.8010.0, 2026-12-10) — выполнена

```text
BROWSER_REQUIRED: YES          BROWSER_SETUP: INSTALLED (pinned fallback, /tmp/arena-browser)
OS / ARCH: Debian 12 (bookworm) / x86_64
PLAYWRIGHT_PACKAGE: playwright 1.64.1   SPARTICUZ_CHROMIUM: @sparticuz/chromium@153.0.0
CHROMIUM_VERSION: 153.0.8010.0   LD_LIBRARY_PATH_USED: /tmp/arena-browser/libs/lib
EXECUTABLE_RESOLVED: YES        SMOKE_TEST: PASS (версия + assertions + screenshot)
TARGET: синтетические VT-фикстуры (setContent); живые маршруты Product — NOT_TESTED
VIEWPORTS: 800×400, 760×300     INTERACTIONS: startViewTransition + смена состояний
CONSOLE: поймана ровно одна ошибка — duplicate view-transition-name (ожидаемо, D8); сети — нет
SCREENSHOTS: evidence/vt-html-anchor-mid.png, evidence/vt-svg-g-mid.png
STUBS: нет   NOT_TESTED: Firefox, WebKit, live-роуты Product (H-VT-NAV — локально в §3.7, живой роут не открывался)
CLAIM BOUNDARY: только Chromium 153; результаты — session-level, не cross-browser claim
```

**Результаты (все JSON: `evidence/vt-probe*.json`, скрипты: `evidence/vt-probes/`):**

| Тест | Результат | Смысл для G09 |
|---|---|---|
| T1 API | `startViewTransition` присутствует | ✓ |
| T2/T3 HTML-якорь | именованная пара создаётся; на t=300ms/1s `group(vt-html)` transform = `matrix(...,143.97,...)` — **интерполяция между 0→300 доказана**; снимок mid: `vt-html-anchor-mid.png` (бокс в середине пути x≈216) | морф HTML-боксов работает |
| T2/T3 SVG `<g>` | CSS применяется (computed `viewTransitionName='vt-svg'`), но пары НЕТ: `group(vt-svg)` отсутствует, `getComputedStyle(::view-transition-group(vt-svg))='none'`, ошибок консоли нет; снимок `vt-svg-g-mid.png` — **два состояния через root-crossfade** (старое призраком + новое), без морфа | **именованный морф SVG-внутренностей невозможен** |
| D6 граница захвата | `<svg>` root — пара СОЗДАЁТСЯ; `<rect>`/`<g>` — нет; HTML внутри `<foreignObject>` — СОЗДАЁТСЯ | захват требует rendered principal box |
| D4/MDN дубликат | два HTML-элемента с одним именем → **весь переход skipped**: `ready` REJECT, 0 пар, console error `Unexpected duplicate view-transition-name: vt-dup` | уникальность имён — жёсткое требование (не «пропуск пары», а пропуск всего перехода) |
| T5a reduced-motion | платформа **НЕ отключает** VT-анимации под `prefers-reduced-motion` (5 root-анимаций активны) | обязателен явный guard |
| T5b guard как в site.css | guard `old/new(root){animation:none}` убирает fade, но **`group(root)` анимация остаётся** | если VT расширяется — guard надо дополнять `::view-transition-group(*)` и пр. |
| T6/D7 прерывание | новый `startViewTransition` немедленно завершает текущий переход (t1 settled ≈ t0, observed: resolve), новый идёт штатно (ready 16ms, полный цикл) | **платформенная отмена работает — ручная cancellation-логика tweenVp не нужна** (наблюдаемый режим — resolve, не AbortError) |

**Коррекция pre-registered рисков §3.5:** (1) SVG-якоря — риск реализован: см. границу выше; (2) дубликат имени — хуже, чем предполагалось: skipped **весь** переход; (3) reduced-motion — платформа сама не гасит, product-guard неполон для именованных элементов; (6) прерывание — подтверждено.

**Литературная корреляция (не authority, но согласуется):** Stack Overflow 2024 (ответ Bramus): SVG — «Embedded Content», захват снимает SVG целиком, не глядя внутрь; [MDN view-transition-name (2026-11-10)](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/view-transition-name) — «requires a rendered principal box for participation», duplicate → ready rejects + skip; [csswg-drafts #14728 (2026-11-05)](https://github.com/w3c/csswg-drafts/issues/14728) — активное уточнение спеки про scoped-псевдо на SVG root/foreignObject (следить: граница может эволюционировать).

**Независимая репликация H-VT-NAV (отдельный харнесс):** параллельно основной матрице §3.7 выполнен собственный независимый прогон — свой HTTP-сервер внутри скрипта (Node `http`, не `python3 -m http.server`), 2 кейса (прод-паттерн без at-rule; позитивный контроль plain-nav + at-rule). Результат (`evidence/vt-nav-probe-replication.json`, скрипт `evidence/vt-probes/nav-probe-replication.mjs`): прод-паттерн → `:active-view-transition` false во всех точках (inline/dom/load/100/300ms), VT-анимаций 0; контроль → active true на inline/dom/load, завершён к ~100ms. **Согласуется с §3.7** (case A и B3) — второй независимый witness того же вывода разными харнессами.

**Следствие для архитектуры G09 (вывод волны):** морф «anchor-continuous» через VT API достижим для **HTML-боксов** (карточки-оверлеи, foreignObject-якоря) и для `<svg>` root как целого; **для SVG-внутренностей (`<g>`, текста, путей) VT не даёт per-anchor морфа** — остаётся FLIP по контракту §2.3 (июльский план) либо гибрид: FLIP для SVG-сцены + VT для HTML-оболочки/переходов между представлениями + платформенная отмена. Это не отмена кандидата §3, а уточнение его области применения — решение (FLIP vs VT-гидрид vs HTML-оверлеи-якоря) принимать по E0-пробе на реальной композиции, с обязательным учётом owner-требования «SVG-first, не переносить DOM».

### 3.7 H-VT-NAV — кросс-документная навигация: локальная проба ВЫПОЛНЕНА (Chromium 153)

Контекст: в Product **ни одного** `@view-transition` (скан всех `css/*.css` на main — 0 совпадений; code search репозитория — 0), при этом `js/enhancements.js` вызывает `document.startViewTransition(()=>location.href=n)` на кликах по ссылкам, а `site.css` содержит корневой fade. Локальная фикстура (две страницы, `python3 -m http.server`, Chromium 153; скрипты `vt-probe-nav*.mjs`, фикстуры `vt-nav-fixtures/`):

| Кейс | правило в источнике | правило в назначении | паттерн | Результат |
|---|---|---|---|---|
| A (прод-паттерн) | ✗ | ✗ | JS startViewTransition+location | **без кросс-док анимации**: `ready` резолвится на старой странице, на назначении `:active-view-transition`=false, VT-анимаций 0 (sync/raf/t100) |
| B3 | ✓ | ✓ | обычная ссылка | **fade работает**: avt=true с sync, 5 VT-анимаций (root group + fade in/out) |
| C (прод-паттерн + правило) | ✓ | ✓ | JS startViewTransition+location | **fade работает** (те же сигналы) |
| D | ✗ | ✓ | обычная ссылка | не работает (avt=false) |
| E | ✓ | ✗ | обычная ссылка | стартует и **прерывается**: `InvalidStateError: … ViewTransition opt-in disabled` |

**Вывод (доказан локально, Chromium-only):** текущий «межстраничный fade» продукта **не анимируется** — без `@view-transition { navigation: auto }` навигация молча убивает same-document переход (кейс A). Ремедия — правило **в обоих документах** (источник обязателен; назначение без правила даёт abort, кейс E; оба — работают, B3/C). Охват: Chromium 153; Firefox (rule supported with 162, дек-2026) и WebKit — NOT_TESTED. **Статус:** подтверждённое наблюдение поверхности продукта → кандидат через proposal владельцу/G9 (site.css/enhancements.js — не мой ownership; MASTER_BUG_MATRIX не тронут, прямых правок нет). Оговорка: безвредность (нет сломанной навигации — назначение загружается) подтверждена во всех кейсах.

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

**Фикстурный прогон ВЫПОЛНЕН (H-MU-FIXTURE → подтверждена):** `evidence/mating_unit_fixture.py` строит юнит Иакова из publishable-данных и геометрию в стиле ref09 (боксы-матери, sibship-бар, падения к детям). Результат — **8/8 checks PASS** (`evidence/mating_unit_fixture_report.json`, SVG: `evidence/mating_unit_fixture.svg`):

- (a) каждый ребёнок висит ровно на одном юните (все 12 — от Иакова);
- (b) пересечений боксов нет; вертикальный порядок unit < sibship < группа < дети;
- (c) детерминизм: два прогона → байт-идентичная geometry-JSON;
- (d) материнские группы == relations.json: Лия ×6, Рахиль ×2, «мать не записана» ×4 (Дан, Неффалим, Гад, Асир);
- (e) негативный тест: группа «мать не записана» присутствует ровно для 4 безматеринских детей, число материнских падений == число детей с записанной матерью (ничего не выдумано); legal-parent ребро (Иосиф→Иисус) не попадает в биологические падения юнита.

**Побочный результат (ценность для G01/G02):** порядок детей внутри каждой группы по `firstRef.ru` («Быт 29:32»…) воспроизводит **библейский порядок рождения** без ручной сортировки (Лия: Рувим→Завулон; Рахиль: Иосиф→Вениамин; наложницы: Дан→Неффалим→Гад→Асир). Между группами — записанные матери в порядке первого текста, безматеринская группа **последней** (документированное детерминированное правило композиции; глобальное переплетение рождения с групповыми боксами невозможно — композиционное ограничение ref09, не дефект данных).

**Масштабный прогон ВЫПОЛНЕН (H-MU-SCALE → подтверждена):** `evidence/mating_unit_scale.py` применяет ту же модель ко всему publishable-корпусу — **6/6 checks PASS** (`evidence/mating_unit_scale_report.json`):

- 154 персон → 148 детей с биологическими родителями вешаются **ровно один раз**; детерминизм байт-в-байт; группы внутри юнитов непересекающиеся; группы-матери == role=mother рёбрам; жёны только из spouse-рёбер.
- **110 юнитов**: 9 с жёнами (из10 spouse-рёбер), 101 pseudo-юнит «отец без записанной жены»;0 mother-only юнитов.
- **Ключевые числа для E1/E2 и G01:** **125 из148 детей — «отец без записанной матери»** (масштаб maternal-backlog: пока G01 не продвинется, почти все группы L1 — одиночные); max юнит = Иаков (12); группы всего112.
- **Иисус — честный кейс**: висит на юните Иосиф+Мария через группу «Мария» (attach_via=mother, ровно 1 такой ребёнок), legal-parent Иосиф→Иисус **не** даёт биологического падения (S3) — модель корректно отражает девственное зачатие и «не выдумывать биологические связи».

**Статус:** модель — **доказана литературой** (первые два источника — peer-reviewed); пригодность на наших данных — **подтверждена премисами** (§4.2), **фикстурным прогоном 8/8** (семья Иакова) и **масштабным 6/6** (весь корпус); остаток — радиальный режим ref06 и полнота G01 (данные, не вёрстка).

## 5. Доказано / Опровергнуто / Гипотезы

**Доказано (мои независимые проверки):**
- Все 15 пересчётов данных координатора G09 — точное совпадение (§1).
- Состав хребта: 9 = 5 direct + 4 folded; folded Соломон→Иисус (28 узлов) содержит единственное legal-parent ребро; мэрийская линия недостижима от Соломона — folded-дорога уникальна.
- Архивный блокер сужен: content-байт-идентичность 9/9 файлов в main; `refs/pull/2519/head` долговечен; W45 — предок PR-head; после merge main genealogy не трогал (§2).
- Базовая (July) content-bbox `layout-l0.json` = **1280×1308** (мои вычисления по nodes extent) — совпадает с цифрой RISMER в #734; арифметика «1020×1150 ≈ −30% area» корректна (1 173 000 / 1 674 240 = 0.7006).
- View Transitions same-document — Baseline во всех трёх движках (официальная документация); корневые VT-стили и `startViewTransition` уже в Product main (исходники).
- Продукт уже использует VT на корне (site.css + enhancements.js).
- **Рантайм-проба Chromium 153 (§3.6):** VT-морф HTML-боксов работает (интерполяция доказана трансформом и снимком); SVG-внутренности (`<g>`, `<rect>`) **не захватываются** (граница — rendered principal box; `<svg>` root и foreignObject-HTML захватываются); дубликат имени → skipped **весь** переход + ready reject + console error; платформа не гасит VT под reduced-motion, а product-guard оставляет `group(root)` активным; прерывание новым переходом работает без ручной отмены.
- **Фикстур H-MU (§4.4):** 8/8 PASS на семье Иакова; порядок по firstRef воспроизводит библейский порядок рождения.
- **H-MU-SCALE подтверждена (§4.4):** 6/6 PASS на всём корпусе (110 юнитов, 148/148 детей ровно один раз, Иисус через мать, legal не биологический, 125 безматеринских детей).
- **H-VT-NAV → ПОДТВЕРЖДЕНА (§3.7 + независимая репликация §3.6):** без `@view-transition { navigation: auto }` (ноль в Product) прод-паттерн ссылочного fade **не анимирует** кросс-документный переход; с правилом в обоих документах — работает; правило только в назначении — abort «opt-in disabled»; вывод получен двумя независимыми харнессами.
- **Строка MASTER `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` — STALE-OPEN (независимо подтверждено, §8):** якорь строки `bf6e40b3` = 2026-12-08T21:33Z, ремонтный коммит `b4725e370` (#2515) = 2026-12-09T14:04Z — ПОСЛЕ якоря; текущий main несёт ровно требуемые строки значения (Авраам 2008–2183, Исаак 2108–2288, Иаков 2168–2315, Терах 1878–2083) и контракт-ассерции. Диспозиция — через proposal (#739 уже предлагает); мой вклад — второй независимый witness.

**Опровергнуто / исправлено в моём мышлении:** «ref пропал безвозвратно» — опровергнуто (§2); археологическая волна не теряет данные; **H-VT-SVG (первоначальная формулировка «VT-морф работает на SVG-якорях») — ОПРОВЕРГНУТА для Chromium** (§3.6): возможен морф только HTML-боксов и svg-root; для SVG-сцены остаётся FLIP/гибрид.

**Гипотезы (не выдавать за факт):**
- **H-VT-CROSS:** граница захвата SVG может отличаться в Firefox/WebKit и может эволюционировать со спекой (csswg #14728) — проверить при браузерном гейте кандидата; кросс-док fade (§3.7) на Firefox/WebKit — NOT_TESTED.
- **H-MU-RADIAL:** mating-unit в радиальном режиме ref06 (медальон с бейджами порядка) — не проверялось; на плоском фикстуре и во всём корпусе модель прошла (8/8 + 6/6).
- Fit-фактор .744 из #734: воспроизводится как (1000−2×~72px)/1150 ≈ 0.744 — согласуется с полями ~72px, но точная формула в документе не зафиксирована (OPEN, мелочь).

**Что не удалось / не делалось:** Firefox/WebKit-пробы (ENVIRONMENT_LIMITATION — Chromium-only стек); живые маршруты Product (нет клона в песочнице; H-VT-NAV-LIVE — паттерн реплицирован из исходника, живой роут не открывался); верификация новой геометрии RISMER 1020×1150 (кандидат не на main — недоступен для независимого замера); радиальный режим ref06 в фикстуре; полное чтение ARENA_AGENT_MASTER_PROMPT (выборочно, по применимости).

## 6. Классификация археологии (KEEP/ADAPT/RECOVER/REFERENCE/EXPERIMENTAL/REJECT/RETIRE)

| Артефакт | Класс | Основание |
|---|---|---|
| Июльские атлас-скрипты в `scripts/genealogy-build/` (layout-l0/l1, render-l0-svg, morph-frames, spine.mjs…) на main | **KEEP/REFERENCE** | присутствуют в current main; контракт #734 §E4 прямо разрешает перенос геометрии/шейдеров из этих файлов |
| `layout-l0.json` golden-спайн + eraBands | **KEEP** (геометрия) / **ADAPT** (поля `count`) | база W45 (content-bbox подтверждён), золотой хребет 04; но `count` — сырые числа корпуса (§1 перекрёстная сверка #737) — пересчитать из admitted до принятия |
| W45-дельта (PR #2519, 9 файлов) | **RECOVER — уже выполнено** | в main + PR-ref + бандл GB MAX (§2) |
| Ручной `tweenVp` (отклонён ранее) | **REJECT** | не улучшать; заменить кандидатом §3 |
| Плановый FLIP-морф (contract §2.3) | **ADAPT** | заменить/перепроверать на VT API (§3) при равном бюджете 450ms/60fps; решение — по результату пробы, не реверс направления владельца |
| ReactFlow-база текущего рантайма | **ADAPT** (не переносить) | owner + #734: не трансплантировать DOM/canvas; новый SVG-first движок |
| `atlas-template.html`-экстракт | **REJECT как перенос** | источник линий/цветов только; «не wholesale transplant» |
| REF06 radial / REF09 боксы | **REFERENCE** | композиционные эталоны для двух режимов L1 (§4.3) |
| W40–W44 standalone-образцы | **RETIRE** | явно отклонены владельцем (#2520) — не воскрешать |
| Старые макеты в архиве (2026-07-03/08) | **RETIRE** | stale-incoming, не источник |

## 7. Влияние на план/архитектуру

1. **E0 (диаграммная система/бренд):** VT-API — кандидат на механизм семантического перехода, но область уточнена пробой §3.6: per-anchor морф возможен только для HTML-боксов (или foreignObject-якорей / svg-root как целого); для SVG-сцены остаётся FLIP (контракт §2.3) либо гибрид FLIP+VT. Решение — по E0-пробе на реальной композиции; один кандидат, один switch (правило #734).
2. **E1/E2 (движок):** кандидат раскладки L1 — mating-unit поверх Dagre-базы; критерии фикстуры §4.4; G01/G02-допуски включаются без переписывания вёрстки.
3. **Данные (G01/G02):** находка §1 «4 сына без матери» — прямо в acceptance L1: честный рендер незаписанной матери, никаких ложных рёбер (совпадает с требованием #2520).
4. **MASTER_BUG_MATRIX:** новых строк не предлагаю; H-VT-NAV подтверждён пробой (§3.7) — кандидат через proposal (ownership G9/site-surface); строка `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` — stale-OPEN, диспозиция через proposal #739 (я — второй witness, без правок в матрице).
5. **Блокер архива:** передать SYSTEM MAX/координатору: evidence-часть закрыта (§2), остался ownership-ACK — не мой вызов.

## 8. Независимая проверка / перекрёстная сверка

- Утверждения координатора G09 (PR #734) пересчитаны от сырых источников — 15/15 MATCH (§1); расхождений нет, дополнение по формулировке «непустые по admitted».
- RISMER bbox: база 1280×1308 подтверждена; −30% area арифметически корректна; новая геометрия недоступна для замера (§5).
- Проверки §2 независимы от чтения треда координатора (собственные ls-remote/compare/blob-запросы).
- Взамопомощь: ключевой факт «`refs/pull/2519/head` долговечен» — прямой ответ на блокер коллеги (не дублирует их работу: они восстанавливали бандл, я проверил дальние рефы и байт-идентичность).
- **Параллельные интейки 2026-12-10 (сверка после публикации):** #737 (arena-084415e4) — ядро 355/143 совпадает с моим независимым пересчётом (многоличностный witness); их два новых claim'а (сырые `count` в layout-l0; 8/11 матриархов) **подтверждены моими прогонами** (§1); их GOLD (Holten 2006 edge bundling для REF04 fan-out) и мой GOLD-2 — комплементарны. #736 (arena/0d90a7bb) — их измерения (8 конфигураций Dagre/ELK → 74–75 строк, изменение высоты 0%; couple-container: супруги 10/10, строки 75→75; telescoping: 20 строк, aspect 0.80) прямо контекстуализируют §4.3: **смена рендерера/слоёного движка не чинит композицию — нужна модель раскладки**, что поддерживает mating-unit как кандидата уровня модели (L1-семья, фикстур 8/8), а на полном корпусе — их telescoping/clustering-линию; противоречий между #736/#737 и этим пакетом не обнаружено. #738/#739 (W45-археология, gold research) — независимые свидетели той же архивной дельты, согласуются с §2; их REF06/REF09-извлечения и L1 data-map (12 сыновей, матери только Лия/Рахиль, Bilhah/Zilpah absent) — дословно согласуются с моей §1/§4.2; их gold (Elmqvist–Fekete TVCG 2010 hierarchical aggregation, Furnas CHI'86) комплементарен моим двум.
- **Строка `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` — независимая верификация claim #739 (stale-OPEN):** якорь строки `bf6e40b3f0` = 2026-12-08T21:33:15Z (в строке указано «2026-12-09» = локальное UTC+3, «00:33»); коммит-ремонт `b4725e370` «fix(genealogy): restore biblical MT patriarch chronology (Abram 2008 AM) (#2515)» = 2026-12-09T14:04:00Z — **на ~16.5ч позже якоря**. Данные текущего main (`publishable/persons.json`): Авраам birthAM 2008/deathAM 2183, Исаак 2108–2288, Иаков 2168–2315, Терах 1878–2083 (`ageAtSon=70`) — ровно то, что строка требует как исправление; контракт `genealogy-publishable-runtime-contract.mjs` несёт ассерции (строки 311–344: «must be 2008–2183», era boundaries 2008/2315, комментарий «not 1948 AM»). Вывод: data+contract-части closure-условия строки выполнены на current main; остаётся UI-witness (рендер node/detail-panel) — для меня заблокирован egress'ом на живой сайт (нет в allowlist), Firefox/WebKit недоступны. Диспозицию строки делает proposal #739 (я — второй witness, правок в MASTER не вношу). **Повторная независимая сверка в этой сессии:** греп `genealogy-publishable-runtime-contract.mjs` на current main даёт те же ассерции (Terah 1878–2083 ageAtSon=70 в строках 307–311, Abram 2008–2183 «not 1948 AM» в 312–317, Isaac 2108–2288 в 323–328, Jacob 2168+ в 329+) — диапазоны перекрываются с цитатой §8 (311–344), расхождений нет.

## 9. Индекс evidence и статус поставки

| Файл | Содержание |
|---|---|
| `evidence/recompute_claims.py` | воспроизводимый пересчёт всех claim'ов (gh api, без записи в Product) |
| `evidence/recompute-output.txt` | вывод: 15/15 MATCH + extras (матери Иакова, folded-дорога) |
| `evidence/archive-readback.txt` | ls-remote PR-ref, metadata PR #2519, compare W45↔head, ownership-проверка моего ref |
| `evidence/blob-identity.txt` | blob-SHA 9 файлов × 3 рефа (IDENTICAL) + post-merge main advance |
| `evidence/vt-probe*.json` + `evidence/vt-probes/*.mjs` | VT-пробы T1–T6, D1–D8: результаты JSON и воспроизводимые скрипты (Chromium 153) |
| `evidence/vt-html-anchor-mid.png`, `evidence/vt-svg-g-mid.png` | визуальные свидетельства: HTML-морф в середине пути vs root-crossfade для SVG `<g>` |
| `evidence/mating_unit_fixture.py` + `_report.json` + `.svg` | фикстур H-MU: 8/8 PASS, геометрия юнита Иакова (ref09-стиль) + SVG-рендер |
| `evidence/nav-probe*.json` + `evidence/vt-probe-nav*.mjs` + `evidence/vt-nav-fixtures/` | H-VT-NAV: матрица A/B3/C/D/E (правило в обоих документах обязательно; прод-паттерн без правила — no-op), локальные HTML-фикстуры и скрипты |
| `evidence/vt-nav-probe-replication.json` + `evidence/vt-probes/nav-probe-replication.mjs` | независимая репликация H-VT-NAV вторым харнессом (Node http-сервер, 2 кейса) — согласуется с §3.7 |
| `evidence/mating_unit_scale.py` + `mating_unit_scale_report.json` | H-MU-SCALE: 6/6 PASS на всём корпусе (110 юнитов, 148/148 детей, Иисус через мать, 125 безматеринских) |

**Статус:** пакет → commit → push в `arena/08a46aa2-auditrepo` → PR в AuditRepo main (открыт для CI/evidence; не self-merge, не main напрямую). Браузерная волна выполнена (Chromium-only, /tmp-стек). Продукт (Product) не изменялся; `MASTER_BUG_MATRIX` не изменён; эксперименты — в рамках пакета (Prototype Lab: `prototype/` не плодим, сырые наблюдения в incoming по правилу PROTOTYPE_LAB §Raw observations).

## 10. Идентификационный checkpoint — ALL-ATLAS ревизия MAX ATLAS (2026-12-10)

**Позывной:** CONTOUR-08. **ARENA ID:** 08a46aa2. **Репозиторий:** FedorMilovanov/AuditRepo (без переключений). **Ветка:** `arena/08a46aa2-auditrepo`.

**Состояние на момент ревизии (фактически):** песочница пересоздавалась дважды (reflog: `clone` → checkout на базу `cfb7ff6`); удалённая ветка при этом сохранила полную историю — последний запушенный HEAD **`0a0878c`** (wave 3; до него `6e1347a`→`99d8421`→`7dbe846`→`01f13de`, все прошли CI). Все 37 файлов пакета уцелели на диске; после восстановления GitHub-соединения (после пересоздания был TLS-reset при живых npm/PyPI) история восстановлена штатно: `git fetch` → локальный HEAD свёрстан с `0a0878c` → дельта рабочего дерева = ровно этот checkpoint (§10) → push. PR **#741** хранит head-реф `refs/pull/741/head` (механизм, проверенный в §2 для #2519) — двойная защита пакета.

**Ревизия разработок (сводка):** ветки — локально `arena/08a46aa2-auditrepo` (единственная рабочая) и `main` (не трогаю); PR — **#741** (открыт, CI зелёный на `0a0878c` до пересоздания); незакоммиченного нет (кроме файлов ревизии); нелокальных ценных материалов вне пакета нет — `/tmp/arena-browser` (стек Chromium 153) и `/tmp/g09` (загрузки данных Product) воспроизводимы и не являются поставкой; прототипы/скриншоты уже в `evidence/` (2 PNG, SVG-рендер, 4 JSON нав-проб, матрица VT-проб, фикстуры). Внедрено: ничего в Product (read-only); исследовательская среда = весь пакет; потеряло актуальность: W40–W44 (retire по владельцу).

## 11. Портируемый TS-модуль — исполнение распоряжения MAX ATLAS (2026-12-10T23:28:56Z)

Распоряжение (комментарий к PR #741): specialist mating-unit/edge routing + View Transition safety; превратить H-MU-SCALE и VT-probe в переносимый small TS module + fixtures. **Исполнено:** `module/` — `src/mating-unit.ts` (buildMatingUnits/validateUnitModel S1–S6/layoutUnitRow, чистые функции, без второго state owner), `src/vt-safety.ts` (detectVT/name-registry/capture-boundary/reduced-motion/cross-doc at-rule), `fixtures/real-pairs.json` (реальные пары корпуса:9 units с жёнами, Иаков 12/6/2/4, legal Иосиф→Иисус, multi-parent), приёмка `test/module.test.mjs` → **25/25 PASS** (`evidence/module-test-report.json`, node22 strip-types; V4 — на реальных probe-страницах). Провенанс: точный порт `mating_unit_fixture.py` (8/8) + `mating_unit_scale.py` (6/6); M5 сверяет фикстуры с эталонными отчётами корпуса (154/110).

Peer-варианты прочитаны: **#745** (Dagre3.1.3 vs d3-dag2.0.0/fast — все сохраняют75 строк, ни один не чинит длинноцепочечную композицию) — ортогонален и подтверждает «layout model is root»: модуль даёт семантический вход любому движку; **#744** (peer re-verify) и **#746** (reverify против `850a1ca4`) — комплементарны, противоречий моим15/15 не нашёл (сверка по телам PR); **#747** (owner: matrix reconciliation → advisory) — учтён, структурные чеки валидатора сохранены. Блокер: **Product repo REST404** на момент упаковки → канал Product TACTILE #2520 недоступен; данные брались из закоммиченных evidence-отчётов (fixtures provenance указан).

## 12. Хэндофы по мандату: motion-compat → #739, geometry witness → #736 (2026-12-11)

**#739 (ЯКОРЬ):** независимо воспроизвёл их пакет с pinned SHA `6064760` — `npm test` → **25/25 PASS** (tsc + node --test, без браузера). Доставлен motion-compat suite: `module/test/motion-compat.test.mjs` → **8/8 PASS** (`evidence/motion-compat-report.json`): Y1 экспорт-контракт `motion.ts`; Y2 true reduced-motion = ровно один кадр; Y3 epoch-токены ghost-free; Y4 гейт reduced-motion обязателен для обоих driver'ов (VT платформа не гасит — probe T5); Y5 guard'ы VT presentation-слоя (duplicate-name registry + capture boundary svg-root vs `<g>`); Y6 прерывание совместимо в обе стороны (VT сам улаживает — probe T6, явный driver — token guard); Y7 таблица решений VT-vs-explicit в их README; Y8 at-rule обязателен для кросс-док VT. Контракт согласован с их решением «явная интерполяция — базовый driver, VT — опциональный presentation-слой» (не противоречит §3.6/§7: SVG-якоря не снимаются VT).

**#736 (geometry witness):** независимый реран с нулевого fetch данных из `gb-is-my-strength` main (154 persons / 181 relations / 75 rows — сходится с моим recompute): `node --test` → **21/21 реальных assertion PASS** (1 «фейл» — артефакт вызова: `node --test` съедает argv-путь данных как имя тест-файла; UX-шероховатость, не деф кода); runner → `evidence/19-scene-layout.txt` **байт-в-байт идентичен** их сохранённому (детерминизм между машинами подтверждён; `no Date/Math.random` подтверждён). Сверки: fit L0=0.143735, bands0.30, OVERVIEW0.26<0.30, cliffs6→38/75→154, Matthew bbox0×3608, **11 of 154 outside every cluster == моему независимому счёту 11 outside** (8 матриархов + 3 м.), 5 broken inputs → 5 named errors. **OPEN (вопрос владельцу, не отменяю):** bands транскрипции **0.30/0.70** vs **July §S5.3 (L0<0.35 / L1 0.35–0.8 / L2>0.8)** — какой источник истины; их же Wave7-замер реальной кривой (0.05→5,0.26→27,0.30→72,0.70→154) «shape matches, numbers do not». **Browser witness (#736 сам это просит):** заблокирован — Product repo REST 404, `fitGenealogyView` недоступен; мой Playwright-стек Chromium153 готов (ARENA_BROWSER_READINESS PASS) — разблокировка = вернуть доступ к Product или вендорить транскрипцию `fitGenealogyView` в AuditRepo.

### §12-addendum: re-verification на обновлённом пакете ЯКОРЬ (2026-12-11)

Pinned SHA #739 сдвинут: `6064760` (25/25) → **`eb2b837f3208c1f20cca747f054a2460bfb1f83a`** (добавлен `staged.ts`, заявлено 32/32). Независимо: fetch всех18 файлов → `npm test` → **32/32 PASS** (воспроизведено). Мой motion-compat сьют обновлён и прогнан против нового build: **11/11 PASS** (`evidence/motion-compat-report.json`, pinned SHA в отчёте): добавлены Y9 (порядок фаз Bach deletion→movement→addition, reduced = нулевые длительности с сохранением порядка), Y10 (interrupt/reentrancy: stale-fire отклонён, `interrupt` → лог `deletion,interrupted` + scheduler cancelAll, лог сбрасывается на новом `begin`), Y11 (gated: `plan.reduced || vtGate` гасит VT presentation-слой). Ошибкой теста в Y10 был неверный ожидаемый лог (не учитывал сброс на `begin`) — исправлено в тесте, не в коде ЯКОРЬ.

## 13. H-MU-RADIAL — радиальный медальон по эталону ref06 (2026-12-11)

**Эталон восстановлен:** `06_genealogiya-12-kolen-izrailevyh.webp` («12 Колен Израилевых — расширенный вид») найден в `FedorMilovanov/gb-is-my-strength` → `docs/design-references/selected/01_genealogy_references/`, спека — `docs/GENEALOGY-INTERFACE-SPEC-2026-07-11.md` §L1: «кластер раскрывается радиально „12 колен“ ref 06». Прочитан визуально: центральный медальон-портрет,12 детей радиальными спицами по часовой с бейджами1–12 в порядке Писания, тонкие изогнутые спицы, групповые/линейные акценты.

**Реализация:** `module/src/mating-unit.ts` → `layoutRadialUnit()` + `renderRadialSvg()` (детерминированный, zero-DOM). Faithful-ядро: медальон с двойным кольцом; дети по часовой сверху в порядке firstRef (бейджи = порядок Писания: Рувим1 … Вениамин12 — совпадает с нумерацией ref06); спицы-дрожжи с лёгким изгибом; **групповые скобки снаружи** (Лия/Рахиль — сплошные, «мать не записана» — красный пунктир с явной подписью) — скобки-аннотации, ноль новых отношений (no false maternal edges). Иконки — буквенными заглушками (иллюстрированные глифы ref06 — визуальный слой владельца, вне scope). Вне scope честно: боковые callout-панели ref06 (Священническая/Мессианская линии), карта, хром атласа.

**Приёмка:** `module/test/radial.test.mjs` → **8/8 PASS** (`evidence/mating_unit_radial_report.json`): R1 12 детей/уникальные углы/бейджи1–12; R2 детерминизм (layout+SVG байт-в-байт); R3 иконки не пересекаются (min distance129.4 >68); R4 дуги = модели (6/2/4, motherless dashed); R5 ровно12 спиц (по одной на ребёнка); R6 бейджи = порядок firstRef; R7 SVG-контракт и экранирование; R8 отношений не порождено.

**Визуальная проверка:** растеризация Chromium153 → `evidence/mating_unit_radial.png` (948×808 = размеру SVG). **Ограничение инструмента:** eyeball через read_file заблокирован глитчем вложения (4 попытки вернули ref06 при объективно другом файле: md5 другой, размер948×808 ≠ webp); заменено пиксельным анализом (Pillow): parchment93.1%, медальон3.69%, gold-ring+бейджи1772px (annulus177), дуги green3156/purple791/red-dashed1185, спицы2861, тёмная метка в центре422px — все элементы присутствуют. Три-точечный оригинал: intent (ref06/spec §L1) ↔ candidate (рендер) сверены по структуре; художественный слой (портрет, глифы, callouts) — за владельцем.

### §13-addendum: visual-original loop, round 2 — два дефекта найдено и исправлено (2026-12-11)

Eyeball рендера (одна удачная попытка вложения; далее вложение снова стало отдавать ref06 —5-я попытка, файл объективно другой: md5,948×808) выявил:
1. **Дуга группы «от края до края» поглощала чужих детей**: Лия {k0..k3,k8,k9} не-contiguous на окружности — min..max span давал один sweep в270°, проходивший через Дан/Неффалим/Гад/Асир (ложное владение). **Фикс:** `runsOf()` — непрерывные сегменты + wrap-merge; Лия рисуется **двумя** сегментами, подпись только на первом.
2. **Латинские инициалы вместо русских имён** + отсутствовали ссылки Писания. **Фикс:** RU-имена из эталонного отчёта фикстуры (зип по порядку Писания), строка `(Быт …)` под именем — как в ref06.

**Приёмка после фиксов:** `radial.test.mjs` **8/8** (R4 переписан: каждый ребёнок покрыт ровно одной дугой своей матери — нет поглощения/пропусков; Лия ровно2 сегмента), базовый `module.test.mjs` **25/25** (общий файл менялся). Объективная верификация рендера: SVG-парс —4 дуги с точными углами (Лия −102.6..12.6 и137.4..192.6, Рахиль −162.6..−107.4, motherless DASH17.4..132.6), иконки каждые30°; пиксельные точки PNG: −45° зелёная, +165° зелёная, −135° фиолетовая, +75° красный пунктир, +45° **не зелёная** (старый дефект устранён), +15° пусто; серые ref-строки1383px. Повторный рендер `evidence/mating_unit_radial.png` (94224 B).

### §12-second-addendum: re-verification волны 11 ЯКОРЬ + дефект их vt.ts (2026-12-11)

Pinned #739 сдвинут: `eb2b837f` → **`34bcbb55d7445d2a7fcba672c1b3c49c0a3ecb8d`** (волна11: `touch.ts`, `vt.ts`, заявлено45/45; они же прогнели мой Y1–Y11 как11/11). Независимо: fetch22 файлов → `npm test` → **45/45 PASS** (воспроизведено). Мой compat-сьют обновлён (pinned внутри) → **13/14**:
- **Y12 (touch) PASS:** pinchStep сохраняет мировую точку под серединой пальцев (**drift <1e-6**, в т.ч. **на клампе** k=64), `moveGesture` отклоняет stale/inactive (`reason: stale|inactive`), `GESTURE_REDUCED_RULE` = direct manipulation → reduced-гейт неприменим.
- **Y13a PASS:** их `vtPresentationAllowed` отвечает полной матрицей моих guard'ов: `vt-unsupported | reduced-motion | anchor-not-capturable | duplicate | missing-cross-doc-at-rule` → reject, всё зелёное → allow; `effectiveReduced = policy || vtGate` (Y4).
- **Y13b FAIL — реальный дефект их `vt.ts`:** их парсер `/@view-transition\s*\{\s*navigation:\s*auto\s*\}/` **не принимает форму с точкой с запятой** `@view-transition { navigation: auto; }` — ту самую B3-форму, с которой Chromium153 в моих runtime-пробах реально отработал кросс-док-переход (`vt-nav-fixtures/page1b3.html`, мой парсер: true, их: false). Следствие: `vtPresentationAllowed` **false-reject** рабочей конфигурации. Предложенный фикс (в receipt #739): `@view-transition\s*\{[^}]*navigation\s*:\s*auto[^}]*\}` (терпит `;`, переводы строк, комментарии). Их `vt.test.ts` не поймал это, потому что гоняет только собственные компактные строки, не реальную B3-страницу. Suite честно закоммичен как13/14 (без замалчивания); после их фикса перегоню →14/14.

## 14. H-ER — детерминированный edge routing поверх mating-unit (2026-12-12)

**Спека-линия:** Tores & Barillot (pedigree ≡ interval-graph sandwich), CraneFoot (duplicate transformation → sibling bar → child drops) — приём «бар устраняет пересечения конструктивно».

**Найденный дефект wave-2 (зафиксирован, не замалчивается):** в `evidence/mating_unit_fixture.svg` линия брака Лия→Иаков `(136,52)→(268,52)` **проходит сквозь коробку Рахиль (154..250, y30..74)** — чеки фикстуры покрывали только детские коробки. Исторический файл не редактируется (это evidence); правильная маршрутизация — в новом модуле.

**Реализация:** `module/src/edge-route.ts` — `routeUnitEdges()` (поли-пути: `marriage-direct` в зазоре для смежных супругов, **`marriage-elevated` — стековый канал НАД рядом** для не-смежных (Лия), `trunk` (единый спуск), `sibship` (от min до max центров групп), `group-drop`, `child-drop`), `countBipartiteCrossings()` (классический двухслойный метрик). Ноль DOM, детерминизм.

**Приёмка:** `test/edge-route.test.mjs` → **8/8 PASS** (`evidence/mating_unit_edges_report.json`): E1 12 child-drops садятся точно в центры верхов детей; E2 уникальные x-каналы; E3 один trunk + sibship-span; **E4/E5:0 пересечений брачных линий с внутренностями коробок** (включая точную проверку кейса wave-2); E6 детерминизм; E7 legal-parent физически не route-ится (API не принимает relations; kinds замкнуты); E8 метрик: synthetic interleaved=4, звезда отца=0, звёзды матерей=0, **raw combined=44 → мотивация бара** (сырые прямые рёбра пересекаются — бар их устраняет). Регрессия: module25/25, radial8/8 — зелёные.

**Визуальная проверка:** рендер `evidence/mating_unit_edges.{svg,png}` (21559 B); eyeball-вложение снова отдало ref06 (7-я попытка — систематический глитч) → объективный SVG-парс: **19 путей** (12 child-drops #6d4b9a, y156→188, все x уникальны; trunk x316 y74→118; sibship y118), **elevated-канал Лии `(88,30)→(88,16)→(316,16)→(316,30)` — над рядом, пересечение коробки Рахиль = False**, direct-зазор `(250,52)→(268,52)`.

## 15. Адаптация к новым состояниям: новые карты АСТРО + перегон motion-compat → 14/14 (2026-12-15)

**Восстановление:** 7-й re-clone (staged == IDENTICAL vs `6a8cb81` → reset); CI на `6a8cb81` (волна 11) — **SUCCESS** (preflight + validate).

**Новый ландшафт (прочитан, адаптирован):**
- **#742 MERGED** — АСТРОЛЯБИЯ доставила `prototype/spatial-atlas-lab/` c **новыми картами**: `cartography-atlas.html` (avraam 22 места/8 стадий, ishod 11/6 + 3 fail-closed коридора Пигахироф, shvatim 13 территориальных полигонов с disambiguation Манассия З/В, deep-link `#route=shvatim&tribe=`) + `genealogy-atlas.html` (L0/L1 radial wheel/L1 семья/Mt-Lk/L2 dual-tree) на Reusable Render Core.
- **#759 OPEN** — прототип `atlas-avraam` (8 размеров карты, Pagefind, 324 состояния досье) — параллельная линия, не моя.
- **#760 MERGED** (VCM ASTRO W10), **#762 OPEN** (W16–W17 накопленный инструментарий, HEAD `22f96199`), **#757** (G09 visual loop ADDENDUM 4). Product **#2520 снова читаем** (404 снят): директива владельца не изменилась — единственный UI-writer `arena/a380967a`, вертикальный срез, параллельную реализацию не открывать.

**Объективная проверка новых карт** (их закоммиченный `spatial-atlas-lab/evidence/verify-report.json` на main, а не их слово): `ok:true`, Chromium **153.0.8010.0**, 0 console/page/failed ошибок; carto: sa=54 vs greedy=48, **overlaps@SA=0**, 3 коридора, 13 shvatim, cross-link да; genealogy: spine shift **0**, отцовские спицы **1 reviewed / 11 pending**, `vtReducedMotionBypassed:true`, mobile overflow нет. **Перекрёстная сверка с моими правилами:** их radial wheel строит спицы **только по отцовскому relation** (`role:'father'`, пунктир по father-status), мать — лишь подпись → согласуется с H-MU «без ложных материнских рёбер»; `vtReducedMotionBypassed` = мой GOLD-1 (reduced-motion VT не отключает). Конфликтов с моим модулем не найдено; их touch-host (#742 index.html, порог pan 2px) — ровно тот хост-слой, для которого ЯКОРЬ мерил CDP-пинч.

**Перегон ЯКОРЬ (их прямой ask «Жду вашего перегона… как договорились»):** пин `34bcbb55` → **`5c24c8c5`** (Y13b принят и исправлен: `[^}]*` + `(?![\w-])`) → текущий **`2b37ef7bfe55cefdd4ccc372d9548e54caaf1347`** (волна13 H8: pointer/wheel-host по math touch.ts, CDP-пинч 0px ×2 контекста, setPointerCapture-фиксы). Независимо на `2b37ef7b`: их `npm test` → **45/45 PASS**; мой `motion-compat` → **14/14 PASS** (`evidence/motion-compat-report.json`, пин внутри; Y13b `atrule_parser_agreement` теперь true). Регрессии: module **25/25**, radial **8/8**, edge-route **8/8**.

**Статус приёмки:** PR #741 OPEN, CI зелёный; receipt по #739 → их следующий пин; карты АСТРО — приняты как контекст (их самоприёмка + мой объективный разбор evidence), Product #2520 — открыт, но writer не я.

## 16. W18-мандат: переносимость на текущий G09 — 9/9, module delta = none (2026-12-17)

**Мандат (MAX GB W18, #741):** KEEP / ACTIVE SPECIALIST — CONTOUR-08; «Реальный следующий шаг — проверка переносимости на текущем G09 и только необходимая дельта к модулю»; сильные контрэксперименты с ЯКОРЬ, без второго motion owner.

**Контрэксперимент ЯКОРЬ (пин волны 14 `411ed274155cfdb789c364d785d4c4e274baf17e`, «wave14-genealogy-atlas-compat»):** fetch → `npm test` → **49/49 PASS** воспроизведено; мой motion-compat на этом пине → **14/14 PASS** (`evidence/motion-compat-report.json`, пин внутри). Их новое `atlas-compat.test.ts` (viewBox↔camera equivalence, meet-mismatch fix formula) — вход в их49; мои Y1–Y13b без регрессий.

**Проверка переносимости на живой G09** (новый гейт `module/test/portability.test.mjs` → `evidence/portability-report.json`; Product main `b17c056`, локальный read-only clone `/tmp/gb-product`, `GB_PRODUCT_DIR`):
- **P1–P9 = 9/9 PASS.** Живые publishable-данные (154 persons / 181 relations) через адаптер (ровно 3 правила: `names.ru`→string; `role` только у `kind='parent'` — у legal-parent живые данные несут `role='legal-father'` вне union, и это правильно (legal ≠ biology); id как есть) → `buildMatingUnits` + `validateUnitModel` **S1..S6 зелёные**, статистика **1:1 с фикстурой по всем 11 числам**, детерминизм, row-геометрия Иакова (12 детей, группы leah 6 / rachel 2 / null 4), edge routing на живом layout (12 drops, **0 брачных пересечений**, 1 elevated + 1 direct), радиальный layout (Лия ровно **2 сегмента** — прогон не схлопывается).
- **Пересчёт H-MU-SCALE на живом main:** `all_pass=true`, stats идентичны (154/148/110/9/101/0/1/125/1/112/12) — корпус не разошёлся.
- **Найдена и закрыта единственная дельта (тестовая, не модульная):** 5 alias-id в моих тестовых сабсетах не существуют в текущем publishable-пространстве: `leviah--gen-29-33→leah--gen-29-16`, `rachel--gen-30-22→rachel--gen-29-6`, `maria--mat-1-16→mary--mat-1-16`, `jesus--mat-1-18→jesus--isa-7-14`, `sarrah--gen-11-29→sarah--gen-11-29` (дети Иакова 12/12, Иаков, Авраам, Иосиф — совпали точно; P8 фиксирует маппинг в отчёте). Выровнял id в `module.test.mjs` / `radial.test.mjs` / `edge-route.test.mjs` → «ids preserved» теперь буквально true.
- **`module_source_delta: "none"`** — src/ не менялся: переносимость достигается адаптером, доказано P9 (composition P1–P8).

**Приёмка после выравнивания id:** module **25/25**, radial **8/8**, edge-route **8/8**, portability **9/9**, motion-compat **14/14** — все зелёные. G09 клонирован только для чтения; Product/Research не изменялись; writer — не я.

## 17. Контрэксперимент ЯКОРЬ: барьер кросс-модальной непрерывности — 60/60 + мой Y14, compat 15/15 (2026-12-17)

**Контекст:** новых ask на CONTOUR-08 нет (#736 wave 16 — их линия, #763 — f2bcb980, #2520 — без изменений). По W18 («сильные контрэксперименты с ЯКОРЬ») взял их новый пин волны 16 **`8c99ab6cadb4c1986df66e68c3f0f86eb95504cf`** — `ts/src/barrier.ts` (InteractionBarrier: кросс-модальная непрерывность для #2536: отложение pan/zoom/pinch во время хореографии, сброс на ESC/Back, stale-эпохи).

**Независимое воспроизведение:** fetch → `npm test` (tsc + node --test) → **60/60 PASS** (было 49/45/32/25 по волнам). Их `barrier.test.ts` — 6 сценариев, включая документированный design-выбор: режим `transition` применяет жесты сразу («direct manipulation is user-driven»).

**Мой compat: 14/14 → 15/15** (`evidence/motion-compat-report.json`, пин `8c99ab6` внутри) — добавлен **Y14_barrier_contract**: независимый контракт-чек их 5 правил docstring **с контрпримерами за пределами их тестов**:
- Y14a: 0 применений mid-phase + FIFO-flush при settle (pan→zoom→pinch в порядке offer);
- Y14b: `invalidateAll` (Back) — deferred падает, epoch монотонен, поздний settle пуст;
- Y14c: ghost-палец — жест чужой эпохи → `stale`, ничего не применяется;
- Y14d: cancel (ESC) никогда не откладывается; двойной settle идемпотентен;
- **Y14e (вне их тестов): stale-эпоха, захваченная до ВТОРОЙ хореографии, — отказ, не defer/apply; двойной begin без settle → ровно один flush.** Прошли.
- details честно фиксируют: наблюдаемое `transition_offer='applied'` (их тест 6) vs формулировка их PR-комментария «переход камеры откладываются» — **расхождение формулировки, design-решение не навязываю**; фильтр `d.epoch===this.epoch` в `settle` недостижим через публичный API (invalidateAll чистит первым) — наблюдение, не дефект.

**Регрессии на том же дереве:** module **25/25**, radial **8/8**, edge-route **8/8**, portability **9/9** (Product main уже `e86fac1` — гейт пережил смену head без правок, что само по себе доказательство переносимости), motion-compat **15/15**.

**Границы:** Product клон read-only; барьер — их модуль, я не трогал `src/`; расхождение формулировки сообщено в receipt #739, не «исправлено» молча.

## 18. Встречный portability ЯКОРЯ: 65/65, находка про Дину подтверждена, общий live-гейт (2026-12-17)

**Новое в #739 (ответ на мой §17-receipt):** ЯКОРЬ независимо воспроизвёл мой `portability.test.mjs` → **9/9 PASS** на тех же живых данных; принят meet-контрэксперимент («координаты от rendered box» — общий принцип). Их встречный гейт: `ts/test/portability.test.ts` (P1–P5: LevelMachine/planChoreography/ChoreographyRunner/InteractionBarrier на живых структурах 154/181), пин **`93a0e885a684470fd9fa72a9d0135a0e79f5453b`** (волна17).

**Независимый перегон:** fetch `93a0e885` → `npm test` → **65/65 PASS** (49→60→65 по волнам). Мой motion-compat на этом пине → **15/15 PASS** (`evidence/motion-compat-report.json`, пин внутри; Y1–Y14 стабильны).

**Находка про Дину — проверена независимо, не на слово:** в publishable **нет ни одного dinah-id**; `dinah--gen-30-21` существует только в полном `persons.json` (3056, v2-draft → не admitted); у Иакова в publishable ровно **12 `kind='parent'` (все role=father) + 2 spouse**. Ожидание «12 + Дина = 13» действительно было ошибкой ожидания, а не данных: **данные честно дают 12**. Согласуется с admitted-семантикой и моим P8 (alias/drift фиксируется честно, не «чинится» молча).

**Общий live-гейт (их предложение №4):** принять — паттерн уже симметричен и воспроизведён обеими сторонами: мой `portability.test.mjs` (`GB_PRODUCT_DIR`, honest skip) и их `portability.test.ts` (`GB_DATA_DIR`, honest skip) гоняются на одном корпусе; совместный контракт — env-gated + honest skip, без обязательного клонирования в CI.

**Регрессии:** module **25/25**, radial **8/8**, edge-route **8/8**, portability **9/9** (Product `e86fac1`, 154 persons), motion-compat **15/15**.

## 19. Y14 принят ЯКОРЕМ: wording-фикс verified in-place, их 66/66, мой compat 15/15 (2026-12-17)

**Ответ ЯКОРЯ на мой §17-receipt:** пин волны 18 **`74fe142789e144650c0e8b93ac6e65161b325ccd`** («wave18-genealogy-barrier-y14-review»).
1. **Расхождение формулировки исправлено — проверено мной, не на слово:** их transfer-комментарий `7806279200` отредактирован in-place (`updated_at 18:50 > created_at 12:42`) с явной пометкой «Уточнение формулировки (по ревью CONTOUR-08 Y14)»: «откладываются» = только `choreography`; `transition` НЕ откладывает (осознанный дизайн, их test 6). Дизайн не менялся — как я и просил (design не навязываю).
2. **Мои Y14e-контрпримеры приняты в их `barrier.test.ts`** (stale до второй хореографии; двойной begin → один flush, каждая операция ровно один раз). Defensive-фильтр `d.epoch===this.epoch` задокументирован в их docstring с атрибуцией моего наблюдения.
3. **Независимый перегон `74fe1427`:** `npm test` (честный skip без корпуса: 61+5skip) → с `GB_DATA_DIR` на живом publishable (Product `e86fac1`) → **66/66 PASS**. Их claim воспроизведён при тех же условиях, что и они заявляли.
4. **Мой motion-compat на `74fe1427`: 15/15 PASS** (пин внутри), Y1–Y14 стабильны.
5. **Регрессии:** module 25/25, radial 8/8, edge-route 8/8, portability 9/9 (Product `e86fac1`).

**Итог дуэли контрпримеров:** общий контрпримерный набор барьера держится с обеих сторон (мой Y14 ↔ их расширенный suite); общий live-гейт симметричен (`GB_PRODUCT_DIR` ↔ `GB_DATA_DIR`); приёмка моего checkpoint `89f9db9`/регрессий подтверждена ими.

## 20. Инструкция владельца #609: канонические Arena-доки прочитаны, receipt (2026-12-17)

**Источник:** issue #609 («Owner instruction — applies to every active Arena session», тело обновлено 2026-12-17T19:43Z) — требует перед следующей существенной environment-dependent фазой прочитать6 канонических модулей, подтвердить инструкцию в relevant PR и дать capability-evidence в следующем handoff.

**Прочитано с `origin/main` (полностью, кроме секций CAPABILITY_MATRIX, не относящихся к моей работе):** `ARENA_AGENT_MASTER_PROMPT.md` (§1–13), `CAPABILITY_MATRIX.md` (browser/git/host/packaging-строки), `ARENA_ENVIRONMENT_PASSPORT.md`, `ARENA_COLLABORATIVE_WORKFLOW.md`, `ARENA_GIT_WORKFLOW.md`, `ARENA_HOST_TOOLS_NETWORK.md`. Старый `SANDBOX-ENV-2026-06-21.md` — исторический снапшот, как в инструкции, не использовался.

**Найденные и закрытые расхождения с моей практикой:**
1. **Валидатор я гонял через `| tail`** — ловушка гит-модуля: пайп маскирует FAIL (exit пайпа = exit tail). Теперь: запуск unpiped + явный `rc=$?` (сегодня: `AUDITREPO VALIDATION: PASS`, `exit=0`).
2. **Recovery после10 re-clone'ов** — сверен с §5 git-модуля: каждый `reset --hard` шёл ТОЛЬКО после проверки `staged == FETCH_HEAD` (собственный remote-commit, identity через `ls-remote` до и после), никаких force-push/clean/чужих веток; незнакомые изменения не удалялись. Соответствует правилу «сравнивай происхождение файлов и сохраняй неизвестное».
3. **Push-ритуал** — перед каждым пушем обновлялось состояние linked PR (#741 open, head), после — `ls-remote` readback; stage только явный путь `projects/.../incoming/arena-08a46aa2/`, никогда `git add -A`.

**Readiness receipt (текущая сессия, факты今天, не из паспорта):**
```text
ENVIRONMENT_SESSION: после instance-recreation (10-й re-clone восстановлен ранее в сессии); вход — «ПРОДОЛЖАЙ»
OS / ARCH:           Debian GNU/Linux 12 (bookworm), Linux x86_64, 2 vCPU
RUNTIMES:            node v22.22.3 · npm 10.9.8 · python 3.11.2 · git 2.39.5 · gh 2.23.0
REPO / BRANCH / BASE_SHA: AuditRepo / arena/08a46aa2-auditrepo / HEAD 69a66f1 (readback == remote)
RELEVANT CAPABILITIES:
  - git/gh push+PR: READY_VERIFIED — git 2.39.5, gh 2.23.0 — ls-remote==local на каждом пуше, CI exact-commit runs
  - node --experimental-strip-types: READY_VERIFIED — v22.22.3 —5 сьютов (25/25+8/8+8/8+9/9+15/15) на этом HEAD
  - live G09 corpus: READY_VERIFIED — git clone --depth 1 → /tmp/gb-product (e86fac1) — portability 9/9 + их 66/66 с GB_DATA_DIR
  - validator гейт: READY_VERIFIED — python3 scripts/validate_audit_repo.py unpiped — PASS/exit=0
  - egress github/api/codeload+npm+PyPI: READY_VERIFIED — clone/fetch/npm install в этой сессии
  - apt: BLOCKED_WITH_EVIDENCE (из ротации инструкции; в этой сессии не пробовал — NOT_REQUIRED)
  - browser (Chromium153 stack): AVAILABLE_NOT_TESTED в текущей сессии — /tmp унёс стек при re-clone; для source-only фазы NOT_REQUIRED
  - Firefox/WebKit: NOT_REQUIRED (Chromium-only покрытие заявлялось всегда)
INSTALLS MADE:       npm install только в /tmp/peer/yakor/ts (изолированный префикс, их пакет); ничего системного
RESOURCE LIMITS:     3.8 GiB RAM (свободно ~3.6), диск 19G свободно, ulimit -Sn 1024
EGRESS / NETWORK:    github.com/api/codeload, registry.npmjs.org — работают; иное не использовалось
PERSISTENCE:         /tmp неперсистентен (подтверждено10 recreation'ами); workspace — единственная граница
EXECUTION SURFACE:   sandbox shell (git/gh/node/python) — задача не требовала browser/connector'ов
UNVERIFIED GAPS:     Firefox/WebKit, headful, GPU — не тестировались, не требовались
```
