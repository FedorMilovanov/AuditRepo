# GB Biblical Atlas — волна 15: #2536 — независимые контрпримеры и доведение модуля до применения

**Дата:** 2026-12-17 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** коллективная перепроверка (прямая инспекция read-only); Product — не изменён;
MASTER не тронут. По мандату MAX GB W18 (KEEP / ELITE CANDIDATE).
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`; целевой PR — `GB-is-my-strength#2536` (TACTILE).

## 1. Что сделано
Прямая инспекция ветки TACTILE (#2536): SpatialAtlasView.tsx (2266 строк),
spatialScene.ts (nav-стек), CSS. Независимые контрпримеры к текущему поведению
в lane (touch/pinch, точная геометрия, continuity, reduced-motion, фокус) +
положительная верификация их решений + готовый pinch-фикс в их конвенции
(`theirPinchStep`, тесты **54/54**).

## 2. Гипотеза
Камера `SpatialCamera{x,y,zoom}` (screen = world*zoom + cam) — та же аффинная
семья, что наша `{x,y,k}`; модуль применим к #2536 как есть, через адаптер.

## 3. Метод
Дословный перенос их формул (`zoomAtPoint`, pan, popSpatialBack) в
`ts/test/product-compat.test.ts`; математическая сверка инвариантов; разбор
событийной модели (capture, click-guard, wheel-passive); сверка фокуса/reduced.

## 4. Найдено — контрпримеры (к текущему поведению #2536)
- **CE1 (главный, touch/pinch):** зум — только колесом (`handleWheel`); пинча нет;
  `handlePointerDown` ведёт одиночный pan. На тач-устройствах зум НЕВОЗМОЖЕН.
  Готовый фикс `theirPinchStep` (в product-compat.test.ts) — инвариант
  «мировая точка под серединой пальцев» 0px, включая кламп zoom (0.2..2.5).
- **CE2 (wheel):** `e.preventDefault()` в React-синтетике `onWheel` — root-слушатели
  React 17+ пассивные: preventDefault no-op + console warning; если страница
  скроллится — колесо зумит И скроллит. Фикс: нативный non-passive wheel через ref.
- **CE3 (perf):** пань применяется дважды на pointermove (оконный `onWinMove` +
  React `handlePointerMove` — оба `setCamera` с одинаковой формулой) — двойной
  рендер на каждый кадр движения. Фикс: один путь.

## 5. Положительная верификация (чужие гипотезы подтверждены)
- `zoomAtPoint` держит курсор-якорь точно, включая кламп (компенсация по
  применённому scale) — эквивалентно нашему `zoomAtScreenPoint` (1e-9, тесты).
- Back с сохранённой камерой: restore = сохранённый объект + `skipNextAutoFitRef`
  — **0px по построению**; возврат фокуса на opener (`lastClusterOpenerRef` →
  `[data-g09-cluster-node=...]`) реализован правильно.
- Reduced-motion: CSS-gate (`@media (prefers-reduced-motion: reduce)` —
  transition/animation none), JS-анимаций камеры нет (мгновенный setCamera).
- Ловушка `setPointerCapture` обойдена корректно: guard `closest('[data-spatial-hit]')`
  — drag начинается только с фона, клики по узлам не ретаргетятся.
- Маппинг камер доказан: `k = zoom`, `cam = (vp/2 - camT)/zoom` (round-trip 1e-9).

## 6. Что изменилось
`ts/test/product-compat.test.ts` (5 тестов, включая theirPinchStep — готовый фикс),
`ts/README.md` (матрица #2536), пакет r13.

## 7. Проверка (критерий волны)
54/54 тестов; контрпримеры — с точными ссылками на строки исходников TACTILE
(инспекция их ветки read-only); фикс проверен в их конвенции; строгие гейты PASS;
push + readback.

## 8. Предложения
(а) TACTILE: взять `theirPinchStep` + наш touch.ts для CE1 (тач-зум), нативный
wheel для CE2, один путь пани для CE3. (б) При интеграции модуля — маппинг из
README (камеры эквивалентны). (в) Прежние: голосование по строке
`GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT`; meet-фикс АСТРО.
