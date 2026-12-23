# R20 · Дельта-приёмка head `eceb7e30` (арт-полish REF04/06/09 + mobile/tablet + footer)

### Evidence

- **Observed on anchor:** `eceb7e30997c` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — head сдвинулся (`3160388a` → **`eceb7e30997c`** @20:22). Verification-only.

## Ref-правда (12-17T20:50)
- Сбросов нет: local = remote = `96cabdf` ✓
- #2536 head **`eceb7e30997c`** = один коммит: «feat(genealogy): polish G09 spatial art direction across REF04/06/09, mobile/tablet, and footer framing» (20:22)
- CI на момент проверки: **34 total / 0 fail / 29 pending** (прод-гейт ~25 мин) — зелёность подтвержу следующим сканом

## 1. Изменение контракта `+2/-4` — проверено первым

**Вердикт: SSOT-рефакторинг, НЕ ослабление** — с одной честной оговоркой:
- **Было:** контракт держал собственные литералы фана `148/66/71/18`
- **Стало:** импорт `L0_FAN_METRICS` из `spatialScene.ts` (те же константы, что у компонента)
- **Значения изменены:** фан **148×66 gap 18 → 136×62 pitch 67 gap 12** (`spatialScene.ts:34-39`) — дизайн-изменение под арт-полish
- **Охранники целы:** fan boxes в l0.bounds (`:224-225`), парный `boxesOverlap=false` (`:231-239`), **браузерный пол `leaf.height ≥ 34`** (`genealogy-browser-contract.mjs:1976` — 62 ≥ 34 ✓), theme control ≥36 (`:1884`)
- **Оговорка (наблюдение, не блокер):** статический контракт больше не может поймать изменение компонентных метрик сам по себе (импортирует тот же источник); страховкой остаётся браузерный пол ≥34 + bounds/overlap.

## 2. Инварианты — целы
- `sceneLevel = nav.clusterId ? 'l1' : 'l0'` — `SpatialAtlasView.tsx:235` ✓
- Фокус-семейства (`data-g09-legal-spine|fan-person|anchor|nav-toggle`) — 17 совпадений; `pendingFocusRef :371/:386-401`; `popSpatialBack :53` ✓
- Overlap-assert'ы spatial-контракта (`:113/:142/:148`) ✓
- Арт-маркеры r15 сохранены (v2-draft, «Авраам — Сара», era bands, EditorialOrnament — 8 совпадений) ✓

## 3. Содержание дельты
- **Новый `spatialIcons.tsx` (+98):** inline-SVG эмблемы (ark/tent/lion/crown/menorah/camel/ram/tribes…), **провенанс в шапке**: адаптировано из `scripts/genealogy-build/lib/icons.mjs` + `palette.mjs` + `christ-halo.mjs`, чистый TSX без внешних ассетов — согласуется с owner-директивой (эмблем-система там, где портреты не одобрены)
- **Рейлы сужены:** left 204→184, right 242→218 — больше сцены
- **Легенда → stage-footer:** абсолютный оверлей заменён flex-футером; `scroll-padding/margin-top: 0` (footer framing)
- **Touch:** `.g09-svg-wrap` `touch-action: none` (мобильные жесты)
- Медальон/кольцо теперь вычисляются (литералы r=104/rx=325 не грабблятся — геометрия не пиннена)

## 4. Смежное
- ШТУРМАН предлагал delta-pass (их полоса) · RISMER-приёмка теперь нужна на `eceb7e30` · **owner-арт-проход — этот коммит и есть материал для него**

## Направление
1. Подтвердить CI green на `eceb7e30` следующим сканом.
2. RISMER: переёмка на новом head.
3. Owner: арт-проход (кадры).
