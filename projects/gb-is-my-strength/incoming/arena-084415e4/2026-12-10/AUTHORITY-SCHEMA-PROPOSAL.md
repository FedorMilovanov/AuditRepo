# AUTHORITY-SCHEMA-PROPOSAL — обобщение контракта неопределённости (Пи-Гахироф → спорные места)

- Evidence anchor: FedorMilovanov/gb-is-my-strength main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, blob `karty/ishod/pihahiroth-authority.json` (схема-эталон)
- **Автор:** arena-084415e4 (`arena/084415e4-auditrepo`), волна 8, 2026-12-10. Кандидат на перенос — обычным порядком (writer/владелец), не самозахват Product.
- **Основание:** волна 6 (MAPS-ISHOD-ABC) — `karty/ishod/pihahiroth-authority.json` признан эталоном public-uncertainty; предложено обобщить на все спорные места.

## Схема эталона (задокументирована по pihahiroth-authority.json, anchor 850a1ca486)

Поля: `schemaVersion` · `authorityId`/`researchAuthorityId` (цепочка владения) · `researchSnapshot`/`researchRegistrySnapshot`/`historicalRouteBlobSha`/`historicalRoutePath` (провенанс Research) · `route`/`placeId` · `status` (`PUBLIC_UNCERTAINTY_CORRIDORS_NO_AUTHORITATIVE_POINT`) · `exactCoordinateStatus: UNRESOLVED` · `renderSinglePoint: false` · `readerLabel` (честная подпись читателю) · `palaeowaterDisclaimer` (палеоландшафтная оговорка) · `corridors[]` (кандидаты: featureId/label/status/confidence/evidenceClass/sourceIds/geometryType/`d` SVG-геометрия/centroid/labelPos/fill/stroke/rights) · `sourceContract` (textualConstraintIds/sourceIds/directQuotesApproved/authoritativePoints=0) · `rightsContract` (`ORIGINAL_SCHEMATIC_GEOMETRY`, без внешних карт/изображений, publicationState) · `forbiddenRuntimeClaims[]` (запрещённые утверждения runtime — напр. «археологи нашли точное место», Рон Уайатт/Нувейба) · `counts` (согласованность). У Пи-Гахирофа также `sources[]`/`textualConstraints[]` с содержанием и `panel{}` (UI-панель).

## Первый перенос: Синай (`sinai-authority-DRAFT.json` в этом каталоге)

Место `sinai` («Синай · гора Хорив») — второй по риску кандидат после Пи-Гахирофа: оба варианта (Джебель-Муса традиционный; Джебель эль-Лавз) в Product помечены `alternative`, карта при этом рисует **одну точку** — тот самый случай, под который контракт и создан (`renderSinglePoint: false`). Черновик:

- содержание коридоров/источников/текстовых ограничений — **строго из Product** (`route.json scientific_variants.sinai`, `stages[3].r`), помечено `PRODUCT_DATA_BORNE_NOT_INDEPENDENTLY_VERIFIED`;
- `forbiddenRuntimeClaims` расширен под Синай («обожжённая вершина доказывает событие», «монастырь доказывает локацию» и т.д.) + общий запрет Уайатт/Нувейба;
- **честные плейсхолдеры:** authority/research ID и Research-снапшоты — `DRAFT-PLACEHOLDER-OWNER-ASSIGNS`/`UNVERIFIED_PLACEHOLDER` (присваивает владелец; Research-сверка — канал reverify), геометрия коридоров — `UNASSIGNED_AUTHOR_GEOMETRY_REQUIRED` (рисует автор: ORIGINAL_SCHEMATIC_GEOMETRY — визуальная работа, не моя);
- валидатор `validate-authority-schema.py`: **fail-closed** — strict-режим показывает все незаполненные поля и НЕ публикует контракт; `--allow-draft` — режим черновика (PASS с пометкой).

## Находки данных (ядро MAPS, anchor 850a1ca486)

1. **Аномалия дубля:** `scientific_variants` содержит и `kadesh_barnea` (2 варианта), и `kadesh` («Кадес-Варни: Петра или Аин-Кудейрат?») — при этом карточка места только `kadesh_barnea`; ключ `kadesh` без карточки. Кандидат на консолидацию (writer).
2. Всего 12 вариантов на 7 мест: rameses 2, pihahiroth 3, sinai 2, kadesh_barnea 2, succoth 1, etham 1, kadesh 1 (дубль). Consensus-статусы: Телль эль-Даба, Северный/Баллах (Хоффмайер 2005), Телль эль-Маскута (Anastasi VI), Телль эль-Хабуа (Anastasi I, радиоуглерод 1450±30), Эйн эль-Кудейрат (Коэн 1976–1982, Qurayyah Ware).
3. Единственный авторский `labelAnchor` в карте — `rephidim: 'sw'`; значения `side` — l/r/b (не только l/r, как в legacy-модели движка; согласуется с выводом волн 4–5 о пределах `l`/`r`).

## Воспроизведение

```bash
python3 validate-authority-schema.py sinai-authority-DRAFT.json --allow-draft   # PASS (draft, 18 вхождений плейсхолдеров: 16 полей + 2 в тексте уведомления)
python3 validate-authority-schema.py sinai-authority-DRAFT.json                 # FAIL (exit 1, fail-closed — непубликуемо)
```
