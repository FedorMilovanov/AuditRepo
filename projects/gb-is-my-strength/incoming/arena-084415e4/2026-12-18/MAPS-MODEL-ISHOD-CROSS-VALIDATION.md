# MAPS-MODEL-ISHOD-CROSS-VALIDATION — кросс-валидация viewport-модели на второй сцене (Ishod)

- **Автор/позывной:** HEB / `arena-084415e4`, волна 24, 2026-12-18. Волна 22 откалибровала модель на Avraam; настоящая волна проверяет её **обобщение на другую сцену** — Ishod (другие камера, данные, коридорные подписи) против независимого ground truth Atlas-Ledger («An additional 1440×900 view… 22 visible SVG text labels… „Северный" hidden by declutter, „Баллах" and „Тимсах / Горькие" remained visible», `maps/README.md` @ `1837bbe3c`).
- **Evidence anchor:** `prototype/maps-p8-solver/viewport-declutter-model.mjs` (расширен: бакеты, инлайн вложенных SVG, `--authority`, `--viewport`) + Ishod-артефакты snapshot `43fc2d9af` (route blob `d0b54d28`, `pihahiroth-authority.json`, `karty/ishod/base.svg` = обёртка `<image href="/karty/avraam/base.svg">`, инлайнится движком `inlineNestedBaseGeo`).

## 1. Что пришлось добавить в модель (факты движка, не подгонка)

1. **Бакеты semantic zoom.** Ishod `semantic_zoom` не задан → пороги по умолчанию (overview_min_w=1292, upp≥1.25); `viewport_init {cx:450,cy:933,w:1200}` на 1440×900 → upp=0.833 → **бакет `region`** (не overview, как у Avraam). Правила CSS по бакетам параметризованы: overview прячет lbl-z1/lbl-z2/region-he + группы routeWaypoints/tradeRoutes/coordGrid/star*; region — lbl-z2/region-he/coordGrid; detail — ничего из этого; `.lbl-overview` виден только на overview. На region все 11 подписей мест участвуют (detail-скрытие действует только на overview).
2. **Инлайн вложенной географии.** `karty/ishod/base.svg` не содержит текстов — это `<image href="/karty/avraam/base.svg">`, который движок инлайнит в `#me-base-geo` (`inlineNestedBaseGeo`, до глубины 3). Модель теперь принимает список `--base a.svg,b.svg` (транзитивная география).
3. **Подписи коридоров Пи-Гахирофа** (`--authority`): 3 текста `shortLabel` @ `labelPos` (anchor middle, 8px, `data-map-declutter-annotation` → rank 4) + страницная caption «Пи-Гахироф — точное место не установлено» (384,846, 9px) — она **вне declutter** (не является элементом-кандидатом), модель учитывает это флагом `neverHidden`.

## 2. Результат @ 1440×900 (единственная точка ground truth для Ishod)

| Показатель | Реально | Модель charW=0.64 (Avraam-калибровка) | Модель charW=0.55 |
|---|---|---|---|
| Видимых текстов | 22 | 23 (+1) | 24 (+2) |
| «Северный» | скрыт | скрыт ✓ | скрыт ✓ |
| «Баллах» | виден | **скрыт ✗** | виден ✓ |
| «Тимсах / Горькие» | виден | виден ✓ | виден ✓ |

- Тоталы устойчивы в диапазоне charW 0.50–0.70 (23–24): **модель обобщается на вторую сцену в пределах +1…+2**, без переобучения под Ishod.
- Вердикты коридоров 3/3 при charW≤0.55 и 2/3 при 0.64: чувствительный маргинальный случай «Баллах» (его плита на расстоянии ~3px от соседней — порог GAP). Это указывает на границу одного глобального charW: курсив/болд и разные семейства шрифтов дают разные метрики; для браузерной точности нужны реальные `getComputedTextLength`.
- Кадр Ishod (view x≤1050) обрезает месопотамскую часть географии — именно поэтому 22, а не 50+: подтверждено работой inView-фильтра модели.

## 3. Передача раскладок (волна 23 → GNOMON/TACTILE)

`research/p8-viewport-compare.json` дополнен **поимёнными раскладками** вариантов B/C на всех 8 вьюпортах: для каждого имени — `status` (direct/leader/hidden), направление `dir`, радиус `r`. Это готовый вход для TACTILE (внедрение после решения владельца) и для GNOMON (сверка с каноническим компаратором `vendor/label-priority.mjs` — порядок решения совместим).

## 4. Границы

- Ishod ground truth — одна точка (1440×900) и один прогон Atlas-Ledger (их probe, не полный baseline-скрипт); тотал 22 может отличаться на ±1 от `counts.labels` полного скрипта — сверено по описанию их README.
- Маргинальные вердикты коридоров зависят от метрик шрифта ±2px; закрывается только браузерным прогоном (предложение волны 22: `data-label-declutter-count` + поимённые ключи в сводке baseline).
- Art-вердикт по выноскам/выпадению имён — за владельцем/ШТУРМАНОМ; здесь — геометрия и её честные границы.

## Воспроизведение

```sh
cd prototype/maps-p8-solver
node viewport-declutter-model.mjs --route <ishod route.json @43fc2d9af> \
  --base ishod/base.svg,avraam/base.svg --authority pihahiroth-authority.json --viewport 1440x900
node viewport-declutter-model.mjs --route <avraam route.json> --base avraam/base.svg --calibrate   # регрессия Avraam: ошибка 6, без изменений
node p8-viewport-compare.mjs --route <avraam route.json> --base avraam/base.svg --out research/p8-viewport-compare.json
node test.mjs   # ALL PASS (10 groups)
```
