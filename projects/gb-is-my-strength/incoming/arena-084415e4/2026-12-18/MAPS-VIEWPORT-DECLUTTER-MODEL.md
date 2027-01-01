# MAPS-VIEWPORT-DECLUTTER-MODEL — viewport-aware модель declutter: закрытие mobile-разрыва симулятора

- **Автор/позывной:** HEB / `arena-084415e4`, волна 22, 2026-12-18. Мандат: сравнивать P-8/declutter на реальных данных и browser/print geometry, не только симуляторе. Волна 18 зафиксировала единственный известный разрыв моего симулятора: mobile (реальные 7 скрытых @360×740 против 2 в модели). Этот документ закрывает разрыв.
- **Evidence anchor:** `prototype/maps-p8-solver/viewport-declutter-model.mjs` (новый модуль) + `research/viewport-declutter-model.json`; данные движка — Product snapshot `43fc2d9af` (engine blob `213fe2b7`, `karty/avraam/route.json` blob `87c94acf`, `karty/avraam/base.svg`); ground truth — `projects/gb-is-my-strength/maps/README.md` @ `1837bbe3c` (Avraam-матрица 8 viewports, Chromium 158.0.8127.0); скрипт-контракт — `scripts/avraam-reference-baseline.mjs` @ `43fc2d9af` (счёт = `svg text` c isVisible ≥0.5px ∩ вьюпорт, пересечения ≥8 CSS-px²).

## 1. Метод: модель ровно того, что делает движок

Модуль воспроизводит runtime-конвейер по документированным фактам engine blob `213fe2b7` (не вторая реализация Product — только предиктор):

1. **Камера.** `meta.viewport_init {cx:1000,cy:620,w:1950}` / `mobile_viewport_init {cx:947,cy:549,w:1750}` (переключение `matchMedia('(max-width:560px)')`), `clampViewAround`: h=w·(canvasH/canvasW), паддинги padX=450/padY=380; canvas = весь вьюпорт (`#stage` position:fixed inset:0). Семантический бакет: view.w=1950/1750 ≥ overview_min_w=1292 → **overview на всех 8 вьюпортах** (правила видимости текстов едины).
2. **Подписи экран-анкерные.** `data-screen-anchor="place|waypoint"` + `scale(1/viewScale)` → подписи **постоянного CSS-размера** (10/8px place, 11px waypoint), а позиции маркеров сжимаются пропорционально s (0.755 на 1920 → 0.189 на 360). Это и есть механизм mobile-разрыва: при сжатии позиций постоянные плитки входят в коллизию; + резервы контролов (zoom-рейка 4×44 снизу-слева, stages-бар во всю ширину, layers) занимают на мобильном бо́льшую долю кадра.
3. **Точный проход `declutterPlaceLabels`** (engine-43 ~2058–2270): GAP=3px, EDGE=0.5px, fitPlate (ширина плитки = измеренный текст +8), авторская позиция → зеркало → anchor-keep (rank 0/isActive 0), сортировка `isActive→rank→area`, аннотации ранга 4 уступают подписям.
4. **Резервы контролов** — таблица позиций из CSS движка (.me-zoom/.me-search/.me-theme-btn/.me-share-btn/.me-stories/.me-stages/.me-layers/.me-back; `.me-legend{display:none}`, миникарты нет (`opts.showMinimap` не задан)); эффективный масштаб резервов — калибруемый параметр.
5. **Состав счётчика** baseline (`svg text`): после изучения DOM-фактов — **не** все тексты сцены. Ключевые находки (см. §3).

## 2. Результат: матрица 8 вьюпортов предсказана с максимумом ±2

Калибровка на 2 вьюпортах (1920×1080 → 20; 360×740 → 15): `charW=0.64` (реальные метрики шрифта в fitPlate), `reserveScale=0.6` (эффективные резервы). Предсказание 6 остальных — **без подгонки**:

| Viewport | Реально | Модель | Δ |
|---|---:|---:|---:|
| desktop-1920×1080 | 20 | 21 | +1 (калибровка) |
| desktop-1440×900 | 20 | 21 | +1 |
| desktop-1366×768 | 18 | 20 | +2 |
| tablet-1024×768 | 18 | 19 | +1 |
| mobile-430×932 | 16 | 17 | +1 |
| mobile-390×844 | 16 | 17 | +1 |
| mobile-360×800 | 15 | 15 | 0 |
| mobile-360×740 | 15 | 15 | 0 (калибровка) |

Суммарная ошибка на 6 предсказанных = 6; парные совпадения реальной матрицы воспроизведены структурно (360×800 = 360×740 при равном s; mobile-пары близки). Остатки +1/+2 — честные: точные метрики шрифта (`getComputedTextLength`) и стыки резервов требуют реального браузера. **Разрыв волны 18 закрыт:** модель теперь вьюпорт-зависима и предсказывает мобильное скрытие (5–7 элементов на 360px против 2 ранее).

## 3. Находки по составу счётчика (инженерная археология снимка)

Наивная сумма «все тексты SVG» даёт ≠20 на desktop. Точная композиция **20 @1920×1080 = 9 overview-подписей мест + 3 waypoint-подписи + 8 из 10 крупных топонимов базовой географии** (2 прячет declutter):

- `.me-route-label{display:none}` (engine-43:912) — метки этапов (I–VIII) в DOM есть, но **никогда не считаются**;
- `.me-map #me-compass{display:none!important}` (engine-43:1109) — компас создаётся (showCompass по умолчанию), но **всегда скрыт**: −4 к наивной сумме;
- `<g id="debate" style="display:none">` в base.svg — 5 текстов спора Содома не рендерятся (по умолчанию; включаются слоем);
- классы на **группах**: `cartouche`/`shechemRidges`/`highlandRelief`/`starMoriah` несут `class="lbl-z1"`, `sinaiPeak`/`hermonRelief` — `lbl-z2` → вместе с детьми скрыты на overview-бакете; `#routeWaypoints`/`#coordGrid`/`#tradeRoutes`/`#star*` скрыты id-правилами; карта `base.svg` = 101 текст, из них на overview остаются 10 кандидатов (9 больших топонимов + КИПР);
- слои `war:false`/`cand:false` по умолчанию скрывают `type:'cand'` подписи (3 из 22 мест и без того вне overview-набора) — на overview-состав не влияет.

Эти факты — переносимые знания для GNOMON/BASALISK/TACTILE: любой будущий label-аудит должен считать по слоям DOM (bucket CSS + inline display + group-классы), а не по «всем текстам».

## 4. Ограничения и следующий шаг

- Резервы контролов — модель по CSS-таблице; реальные боксы (особенно ширина story-chips и stages-бара) подтверждены только косвенно через калибровку (reserveScale=0.6 < 1 — мои оценки завышены примерно вдвое по площади; вероятно, `.me-stages`/`.me-layers` в состоянии по умолчанию компактнее).
- Остатки +1/+2 на трёх вьюпортах закрываются только реальным прогоном `avraam-reference-baseline.mjs` с зондированием `data-label-declutter-count` (движок выставляет счётчик на контейнер) — предлагаю TACTILE добавить его в baseline-сводку; тогда модель сверяется поимённо, а не по тоталам.
- Модель не растеризует и не выносит art-вердикты; это инструмент предсказания геометрии для P-8 и дизайн-решений «28 имён vs 23 выноски».

## Воспроизведение

```sh
cd prototype/maps-p8-solver
node viewport-declutter-model.mjs --route <route.json snapshot 43fc2d9af> --base <base.svg> --calibrate
```

Ожидание: `calibration charW=0.64 reserveScale=0.6`, матрица §2, `prediction error on 6 non-calibration viewports: 6`. Артефакты снапшота получены `git fetch origin 43fc2d9af…` + `git cat-file -p <blob>` из Product (`gb-is-my-strength`, read-only). Прогон `node test.mjs` — ALL PASS (10 groups), регрессий нет.
