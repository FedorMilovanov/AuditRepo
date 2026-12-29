# Инженерные решения и сравнительные замеры для `MAX SOLO` (W13 Cartography + G09 Genealogy)

- **Автор / позывной:** `АСТРОЛЯБИЯ-SVG` (`ASTROLABE-SVG`, `arena-f2bcb980` / `arena/f2bcb980-auditrepo`)
- **Дата:** `2026-12-28`
- **Проверенные якоря Product (read-only):**
  - `FedorMilovanov/gb-is-my-strength` `main`: `475e575d387399f5a846abfe44b98f1610378f2d` (PR `#2610`)
  - `FedorMilovanov/gb-is-my-strength` `PR #2536`: `462af36f17395d738391245877bba01a5eea9e38`
- **Прототипы и тесты:** [`./render-core/`](./render-core/), [`./evidence/pflp-hybrid-benchmark.json`](./evidence/pflp-hybrid-benchmark.json), [`./evidence/max-solo-defects-repro-475e575d.json`](./evidence/max-solo-defects-repro-475e575d.json)

---

## 1. Сравнительный бенчмарк PFLP: `SA+Leader Hybrid` vs `P8-Greedy` vs `SA-Default` vs `Legacy l/r`

Замер выполнен скриптом [`render-core/benchmark_pflp.mjs`](./render-core/benchmark_pflp.mjs) на всех **11 реальных маршрутах `karty/<map>/route.json` (`144` места)** из `main@475e575d` и на экстремальном скоплении **DEBT D-12 `jerusalem-cluster`** (`8` мест в `4×2` ед.):

| Алгоритм | 144 мест: пересечения | 144 мест: выносок | Суммарная длина выносок | D-12 `jerusalem-cluster` (8 мест) | Время на 11 карт |
|---|---:|---:|---:|---:|---:|
| `baseline-lr` (legacy `l`/`r` + `+12` сдвиг) | **22** (`yeshua`: 13) | 0 | 0 | **28** пар (все!) | < 1 ms |
| `p8-greedy-ring` (`maps-p8-solver`) | **0** | 37 (`yeshua`: 9) | — (`yeshua`: 389 px) | 0 overlaps | 11.5 ms |
| `sa-default` (SA + одиночное кольцо `2.6×`) | **0** | 41 (`yeshua`: 8) | — | 8/8, 0 overlaps | 117.0 ms |
| **`sa-leader-hybrid`** (`SA` + кольца + coordinate-descent tightening) | **0** | **33** (`yeshua`: **4**) | **1,868.7 px** (было `4,991.4 px` до tightening, **−62.6%**) | **8/8, 0 overlaps, 5 выносок (`257.3 px`)** | 159.6 ms |

### Ключевой инженерный вывод для переноса в `MapEngine`
Наивное добавление дальних колец (`leaderRings`) в Simulated Annealing ухудшает качество (вызывает 59 выносок и `4,991 px` суммарной длины), если SA инициализируется с последнего индекса и штрафует все выноски константой `15`. Переход к:
1. старту с нулевого (бесвыносочного) кандидата (`0`),
2. линейному штрафу по длине выноски (`24 + 0.9 * leaderDist`), и
3. двухпроходной локальной релаксации (`coordinate-descent tightening`) в [`render-core/cartoPflp.ts`](./render-core/cartoPflp.ts)

сокращает число выносок ниже и `P8-Greedy` (`33` vs `37`, на `yeshua` **вдвое: `4` vs `9`**), и `SA-Default` (`33` vs `41`), гарантируя `0` коллизий даже на D-12 без принудительного скрытия.

---

## 2. Точные патчи и воспроизведение 6 открытых дефектов `MAX SOLO`

Все 6 проверок воспроизводятся одной командой:
```bash
node --experimental-strip-types render-core/verify_max_solo_defects.mjs --repo /tmp/gb-product --pr2536 /tmp/gb-pr2536
```

### 2.1. `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` — важное уточнение по `PR #2536@462af36f`!
- На `main@475e575d` (`public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js`) **оба** обработчика бросают `ReferenceError: map is not defined`:
  - `artwork.onchange` (`L4208`): `artwork.onchange=()=>{art(artwork.selectedIndex);map.refreshLabels()}`
  - `afterprint` (`L5347`): `screenArt=null;ruler();map.refreshLabels()`
- **Критическая находка в `PR #2536@462af36f` (`6f8cd126bad3ca8f-map-engine.js`):**
  - В `PR #2536` починили **ТОЛЬКО `artwork.onchange` (`L4245`)** → `atlasMap?.refreshLabels()`,
  - **НО `afterprint` на строке `5603` ОСТАЛСЯ СЛОМАННЫМ:** `screenArt=null;ruler();map.refreshLabels()` по-прежнему бросает `ReferenceError: map is not defined` при выходе из печати!
- **Точное решение:** заменить в source-owner'е W13 (`afterprint`) `map.refreshLabels()` на `atlasMap?.refreshLabels()` (или привязать локальный `let atlasMap = null` внутри `attach(map)` / `init()`).

### 2.2. `GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH`
- **Причина:** В W13 `map-engine.js` элемент профиля рельефа задаёт `height=199` и `trace.setAttribute('preserveAspectRatio','none')` (и `chart.setAttribute('preserveAspectRatio','none')`). При `@media (max-height: 500px)` CSS сжимает SVG до `106px`, что даёт коэффициент сжатия **`106 / 199 = 0.5327×`** и визуальный кегль осей **`6.39 px`** вместо `12 px`.
- **Реализованное решение:** [`render-core/profileSvg.ts`](./render-core/profileSvg.ts) (`buildAdaptiveTerrainProfile`, `renderAdaptiveTerrainProfileSvg`), встроенное в [`cartography-atlas.html`](./cartography-atlas.html):
  - `viewBox="0 0 ${containerWidth} ${containerHeight}"` + `preserveAspectRatio="xMidYMid meet"` (`axisAspectRatio === 1.0`),
  - `vector-effect="non-scaling-stroke"` для линии рельефа,
  - адаптивное сокращение тиков (`5 → 3` при `plotH < 72`), сохраняющее чёткий шрифт **`12.0 px`** на `568×320`, `667×375`, `390×499` и `1440×900`.

### 2.3. `GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED`
- **Причина:** В `map-engine.js` `scaleResizeObserver = new ResizeObserver(...)` при изменении высоты `<canvas>` (когда на мобилке `320/390` открывается панель «Начать путь») вызывает **`cancelAnimationFrame(rafId)`**, обрывая начатый `flyTo(ur.x, ur.y, ...)` на ~16-й миллисекунде — камера застревает на Ханаане, а `Ур (1710, 897)` остаётся за краем экрана.
- **Реализованное решение:** [`render-core/cartoCamera.ts`](./render-core/cartoCamera.ts) (`beginCameraAnimation`, `retargetCameraAnimationOnResize`, `stepCameraAnimation`):
  - Хранит целевую точку `(targetCx, targetCy, targetW)` в мировых координатах;
  - В `ResizeObserver` НЕ отменяет анимацию, а пересчитывает `toViewBox` под новый `rect.width / rect.height` и продолжает движение к цели.
  - В тесте на `320×480 → 320×270` и `320×250`: Ур (`1710, 897`) и Харран (`1003, 194`) **100% видимы и центрированы** (`fixedRetargetedUrVisible: true`, `fixedRetargetedHarranVisible: true`).

### 2.4. `GBS-AVRAAM-PHOTO-KEYBOARD-FOCUS-LOSS`
- **Причина:** В `map-engine.js` (`L199360+`) кнопка загрузки фото делает `btn.replaceWith(im)`, вставляя не-фокусируемый `<img>`, из-за чего активный фокус клавиатуры проваливается в `document.body`.
- **Реализованное решение:** Контракт [`advancePhotoTriggerState`](./render-core/cartoCamera.ts) — при `load-success` вместо замены на голый `<img>` используется `<button type="button" class="me-photo-trigger" aria-label="Открыть фото ...">` вокруг `<img>` (или перенос фокуса на обёртывающий `<button>`), а при `close-modal` фокус возвращается на тот же `me-photo-trigger-${photoIndex}`.

### 2.5. `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` & Архитектура `SpatialAtlasView.tsx`
- На `main@475e575d` `src/components/genealogy/semanticGraph.ts` по-прежнему не защищает story anchors в `projectGenealogy()`, поэтому Ной подавляется коллизией с Адамом. В `PR #2536@462af36f` (`semanticGraph.ts:93`) добавлена защита `!(level === 0 && anchors.has(node.id))`, но PR остаётся незамерженным, а монолит **`SpatialAtlasView.tsx` + `spatialScene.ts` разросся до `5,798` строк (`257 КБ`)**.
- Наш [`render-core/`](./render-core/) решает все 5 сцен G09 (`l0`, `tribes`, `family`, `gospels`, `dualtree`) с 10/10 story anchors, 12/12 сыновьями Иакова и 75/181 `evidence.refs` за **`3,986` строк чистых переносимых TS-модулей** с нулевой связностью к DOM/React.

### 2.6. `GBS-GENEALOGY-SPLIT-SHORT-VIEWPORT-CLIPPING`
- В `SplitView.css` правило `.genealogy-split-footer` **не обнуляет `margin: 0`**, из-за чего на маршруте `/rodosloviye/` глобальные стили `site.css` для `<footer>` сжимают `.genealogy-split-columns` до нечитаемых `14.8 px` на `568×320`.
- **Точный CSS-фикс в `SplitView.css`:**
  ```css
  .genealogy-split-footer { margin: 0; }
  @media (max-height: 500px) {
    .genealogy-split-header { padding: 10px 14px; }
    .genealogy-split-header p { display: none; }
    .genealogy-split-footer { padding: 6px 14px; }
    .genealogy-split-dialog { overflow-y: auto; }
  }
  ```
  Это увеличивает доступную высоту колонок на `320 px` высоте с `~15–40 px` до **`~220 px`**.

---

### 2.7. Дополнение Волны 3: готовность всех 11 карт `karty/` и общий баг `karty/_engine/map-engine.js` (`L1873–1882`)

Помимо `avraam/atlas-w13`, проверены все **11** карт `/tmp/gb-product/karty/*/route.json` и shared-движок `karty/_engine/map-engine.js` ([`audit_all_maps_w13_readiness.mjs`](./render-core/audit_all_maps_w13_readiness.mjs) → [`evidence/all-11-maps-readiness-475e575d.json`](./evidence/all-11-maps-readiness-475e575d.json)):

1. **Shared `karty/_engine/map-engine.js` (`L1873–1882`)** на `/karty/ishod/` повторяет баг отмены `flyTo`: при сдвиге высоты в `ResizeObserver` вызывается `cancelAnimationFrame(rafId)` и камера замирает на промежуточном `view.x + view.w/2`. Заменить блок `L1877–1882` на `retargetCameraAnimationOnResize` из `cartoCamera.ts`.
2. **2-позиционный `declutterPlaceLabels()` не выдержит разблокировку 8 holding-карт:** в `route.json` у `yeshua` (`48` пар `<50px`, `min=0px`), `early-church` (`min=0px`), `melachim` (`31` пара, `min=5.1px`), `shvatim` (`26` пар), `shoftim` (`17` пар) и `maccabim` (`15` пар, `min=5.7px`) простая зеркалка (`authored`/`mirrored`) скроет большую часть подписей. `SA + Leader-Rings Hybrid` (`cartoPflp.ts`) уже размещает **`144/144` точек на всех 11 картах с `0` пересечений и `0` `unresolved`**.
3. Все **8** карт на `KartyHoldingPage.astro` (и `nachalo`) пока лишены `mobile_viewport_init` и `coord_system` в `meta` — добавить при переводе из holding-статуса в live.

