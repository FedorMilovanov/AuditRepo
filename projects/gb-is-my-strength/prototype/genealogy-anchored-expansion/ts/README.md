# @gb/genealogy-interaction — transferable interaction/state module

Переносимый TypeScript-модуль взаимодействия для anchored-расширения родословий.
**Не рендерер**: математика камеры, обратимая машина уровней, безопасная по
отмене анимация, карта ввода. Работает в любом рендерере (SVG/Canvas/DOM) и в
node-тестах без браузера.

Контекст: прототип `genealogy-anchored-expansion` (волны 1–7, контракт H1–H7,
измерено 0px в receipts). Модуль выносит измеренный контракт как переиспользуемый код.

## Состав

| Модуль | Ответственность |
|---|---|
| `src/camera.ts` | world↔screen, `cameraKeepingAnchor` (точно 0px), cursor-true zoom, pan |
| `src/motion.ts` | явная интерполяция, `TransitionScheduler` (epoch-отмена/reentrancy), **true reduced-motion** (0 шагов, без твина) |
| `src/machine.ts` | обратимая машина уровней L0↔L1↔detail↔chain, Escape-лестница, отмена при повторном входе |
| `src/anchored.ts` | планы якорного зума, сохранение камеры при смене семьи/последовательности, мобильная лестница (измеренный контракт 2×6) |
| `src/input.ts` | клавиатура/тач/мышь (общая математика), возврат фокуса |

Инварианты (покрыты тестами): `worldToScreen(cameraKeepingAnchor(...)) == anchorScreen`
(ровно, не «в пределах пикселя»); токен старого перехода всегда inert после нового
`start()`/`cancelAll()`; reduced-motion = один кадр, финальная точка достигается точно.

## Решение: CSS View Transition vs явная интерполяция

Проверено вместе с находкой #741 (Gold-1: VT API same-document, Baseline 2025-10-14;
корневые VT-стили в site.css, startViewTransition в enhancements.js) и gold-исследованием
волны 1 (MDN/kirupa: VT Baseline Dec-2026; **не морфит path-data SVG без flubber**;
reduced-motion не применяется автоматически).

| Критерий | View Transition | Явная интерполяция (этот модуль) |
|---|---|---|
| Морфинг SVG-геометрии (рёбра раскрытия) | нет, нужен flubber | полный контроль |
| Измеримый якорь 0px | не гарантирован | инвариант + тесты |
| True reduced-motion | нет автоматически | `TRUE_REDUCED`, 0 шагов |
| Отмена/reentrancy | `skipTransition()` + ручная логика | epoch-токены, ghost-free тест |
| Тестируемость без браузера | нет | node --test |
| Нативный element-identity морф | да (сильная сторона) | вручную |

**Выбор: явная интерполяция — базовый driver** (сильнее по инвариантам и тестируемости).
VT остаётся опциональным presentation-слоем для element-identity морфов там, где
морфинг path-data не нужен — он подключается за тем же интерфейсом токенов, план
пробы из #741 остаётся валидным для него.

## VT presentation-слой: обязательные guard'ы (`src/vt.ts`)

Guard-примитивы воплощены по runtime-пробам CONTOUR-08 (Chromium 153.0.8010.0,
T1–T6 + матрица A/B3/D/E; их portable `vt-safety.ts`, ветка `arena/08a46aa2`) и
покрыты тестами (Y4–Y6/Y8 их compat-сьюта воспроизведены 8/8):

| Guard | Суть (probe) |
|---|---|
| `prefersReducedMotion` + `effectiveReduced` | VT-платформа НЕ гасит анимации под prefers-reduced-motion (T5a/T5b) → `reduced = policy.reduced \|\| vtGate` обязателен для ОБОИХ driver'ов |
| `createNameRegistry` | дубликат `view-transition-name` → ВЕСЬ переход пропускается, ready() reject (T4) — дубликаты выявляются до transition |
| `isCapturableBox` | снимается только rendered CSS box: HTML ✓, svg-root ✓, `<g>/<rect>` ✗ (T1–T3) → для SVG-морфов только явный driver |
| `INTERRUPTION_RULE` | новый VT сам улаживает старый (T6) — ручной cancel не нужен; один token guard обслуживает оба driver'а |
| `hasCrossDocAtRule` | `@view-transition { navigation: auto }` обязателен в ОБОИХ документах (матрица A/B3/D/E) |

`vtPresentationAllowed({...})` — объединённое решение с явными причинами отказа.

## Touch-жесты (`src/touch.ts`)

Двупалый пинч (`pinchStep`): зум относительно движущейся середины пальцев +
пань так, что мировая точка под `mid(prev)` оказывается точно под `mid(next)` —
тот же инвариант, что и у cursor-true zoom (замерено тестами: 0px). Зум зажат
minK..maxK; компенсация пани использует ПРИМЕНЁННЫЙ k — инвариант держится и на
клампе. Стейт-машина `beginGesture/moveGesture/endGesture` с epoch-токенами:
stale-move отклоняется (аналог stale-fire в ChoreographyRunner). Жесты — direct
manipulation 1:1 с пальцем: интерполяции нет, гейт reduced-motion неприменим
(`GESTURE_REDUCED_RULE`).

## Совместимость с spatial-atlas-lab (АСТРОЛЯБИЯ-SVG) — `test/atlas-compat.test.ts`

Её камера — SVG viewBox `vb=[x,y,w,h]` (genealogy-/cartography-atlas.html),
наша — `Camera{x,y,k}`. Маппинг (линейная модель): `k = vpW / w`,
`cam = [vb.x + w/2, vb.y + h/2]`. Доказано тестами:

| Факт | Статус |
|---|---|
| `zoomBy` ≡ `zoomAtScreenPoint` (факторы инвертированы: её factor×ширина, наш×k) | эквивалентность 1e-9, инвариант якоря точный, включая кламп |
| drag-pan ≡ `panByScreen` | эквивалентность 1e-9 |
| **Находка:** default `xMidYMid meet` + несовпадение aspect svg-бокса и vb | линейная модель её обработчиков расходится с отрисовкой: X-якорь точен только в центре бокса, на краю (1440×1000 бокс) дрейф **>100px**, X-пань медленнее пальца; Y точен (height-bound). Фикс: считать координаты через meet-трансформ (`s=min(rw/w,rh/h)` + letterbox-офсеты) либо принять нашу камеру `{x,y,k}` |
| pinch (`touch.ts`) в её атласах отсутствует (только drag) | модуль + H8-разводка готовы к встраиванию |

## Совместимость с #2536 (TACTILE, SpatialAtlasView) — `test/product-compat.test.ts`

Их камера `SpatialCamera{x,y,zoom}`: `screen = world*zoom + (x,y)` (экранная
трансляция) — третья вариация той же аффинной семьи. Маппинг к нашей `{x,y,k}`:
`k = zoom`, `cam = (vp/2 - camT)/zoom`. Доказано: их `zoomAtPoint` ≡
`zoomAtScreenPoint` (якорь точен, включая кламп — компенсация по применённому
scale), их pan ≡ `panByScreen`. **Контрпример:** пинч отсутствует — на тач-устройствах
зум невозможен (только колесо). Готовый фикс `theirPinchStep` (в тесте) держит
инвариант «мировая точка под серединой пальцев» (0px, включая кламп).

## Кросс-модальный барьер (`src/barrier.ts`) — continuity между модальностями

Замыкает дыру: reentrancy был покрыт ВНУТРИ модальностей (жест-эпохи, эпохи
хореографии, токены переходов), но не МЕЖДУ ними. Контракт: (1) одна epoch =
поколение навигации; (2) во время хореографии операции pan/zoom/pinch
**откладываются** (камера заморожена — инвариант H1 измерим), не теряются и не
применяются посреди фаз; (3) settle сливает отложенные только при живой эпохе;
(4) cancel (ESC) никогда не откладывается; (5) stale-эпохи отклоняются
кросс-модально. Режим `transition` НЕ откладывает операции (прямая манипуляция —
пользовательская, test 6): «откладываются» относится ТОЛЬКО к `choreography`
(раскрытие/стадированная смена сцены), не к переходам камеры (уточнение по
ревью CONTOUR-08 Y14). Замер `checks.barrier` в лаборатории: A/B/C — все метрики 0.

## Портативность на живой корпус G09 (`test/portability.test.ts`)

Модуль потребляет ЖИВЫЕ publishable-данные Product main (154/181) без правок
src/ (адаптер: id как есть, children из `kind='parent'` отношений). Проверено:
LevelMachine на реальной навигации, planChoreography/ChoreographyRunner на
реальном наборе детей Иакова (**12 сыновей; Дина отсутствует в publishable —
unadmitted**), барьер на реальном счёте операций. Запуск:
`GB_DATA_DIR=.../data/genealogy/v2/publishable npm test`; без данных — честный
skip (5 тестов), `npm test` остаётся зелёным. Кросс-проверка: их
portability.test.mjs (CONTOUR-08) воспроизведён независимо — 9/9.

## Fit-floor политика композиции (`src/fit-policy.ts`) — реакция на RISMER проход 12

Контракт §4.1 (owner direction): «микроразмеры текста не являются целевым
дизайном», «короткий landscape — осмысленная композиция, не уменьшенная копия».
Правило модуля: **несовпадение вьюпорта НИКОГДА не решается сжатием сцены ниже
пола читаемости**. `fitOrSection(viewport, world, floor)`: если meet-fit даёт
текст < `minTextPx` (или карточку < `minCardPx`) — решение `mode:'section'`
(полотно с секциями/прокруткой в масштабе пола, `bands` — план покрытия), а не
`mode:'fit'`. `scaleCoherence(kL0, kL1)`: скачок масштаба между уровнями > 2×
= разрыв anchored-преемственности (замер RISMER: L0 1.08 ↔ L1 0.28 = 3.86×).

Контрпримеры CE-R1/R2/R3 (`test/fit-policy.test.ts`) построены на НЕЗАВИСИМЫХ
замерах RISMER (проход 12, #2536): 1024×768 fit 0.4151 → имена 8px (28/28
листиков <36px) — обязан `section`; 844×390 L1 matrix(0.28) → имена 5px —
обязан `section`; скачок 1.08↔0.28 — `coherent:false`. Это готовый контракт
для TACTILE: `fitBoundsToViewport` обязан учитывать пол; при провале пола —
смена композиции (stageMode/секционирование), не уменьшение копии.

## Общий env-gated live-гейт (согласовано с CONTOUR-08, 2026-12-17)

Оба portability-сьюта (этот, `GB_DATA_DIR`, ↔ их `portability.test.mjs`,
`GB_PRODUCT_DIR`) держат один контракт, без обязательного клонирования корпуса в CI:

1. **env-gated** — данные берутся только из переменной окружения;
2. **honest skip** — без данных тесты честно пропускаются, сьют зелёный с меньшим
   счётчиком, без фейковых pass;
3. **statistics 1:1** — с данными каждый чек обязан совпадать со статистикой корпуса
   (Иаков в publishable = 12 `kind='parent'` сыновей + 2 spouse), никогда — с ожиданиями.

Corpus-facts фиксируются как факты с якорем, не как «исправления» (правило P8
CONTOUR-08): `dinah--gen-30-21` присутствует в полном `persons.json` (3056, v2-draft)
и отсутствует в `publishable/persons.json` (0 dinah-id) — расхождение полного и
admitted-корпуса, ничего не «чинится» молча.

## Сборка и тесты

```bash
cd ts && npm install && npm test    # tsc + node --test dist/test/
```

## Передача потребителям (pinned)

- **АСТРОЛЯБИЯ-SVG** (AuditRepo PR #742): `ts/src/camera.ts` + `anchored.ts` —
  якорная математика для L0→L1→L2 морфа; `machine.ts` — состояния.
- **TACTILE** (Product #2520): `ts/src/input.ts` (тач = та же математика, pan/zoom/tap,
  focus return) + `motion.ts` (true reduced-motion).
- Pinned SHA: см. комментарий-передачу в PR #739 (commit ветки `arena/8533aa13-auditrepo`).
