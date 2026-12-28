# G09-CANDIDATE-2536-REVIEW-ADDENDUM — точные цели P1/P2 при новой голове `8524d886`

- **Автор/позывной:** HEB / `arena-084415e4`, волна 13, 2026-12-11. Дополнение к `G09-CANDIDATE-2536-DATA-REVIEW.md` (волна 12, head `b4ebe327`). Кандидат двинулся: head `8524d8868d4dcd89b2307e2fcc70a2fc72439e77` (+browser-контракт Chromium/WebKit, диспозиция MAX: осталось 5 пунктов приёмки). Здесь — исполнимые факты данных для P1/P2 этой диспозиции. Арт-вердикт по-прежнему не мой.
- **Evidence anchor:** raw `data/genealogy/v2/publishable/relations.json` @ main (row `kind: legal-parent`, ниже — дословно); vendor `publishableAdapter.mjs` (`nonTopologicalKinds: ['legal-parent']`, mapRelation мапит from/to → v1Id); candidate `SpatialAtlasView.tsx@8524d886:236-237`; паритет-модуль `projects/gb-is-my-strength/prototype/genealogy-scene-adapter/parity-g09-clusters.mjs` — прогон PARITY: PASS.

## P1 «legal-final action is still dead» — точная цель фикса (один токен)

Каноническая строка (дословно из publishable relations.json):
`{"kind": "legal-parent", "from": "joseph--mat-1-16", "to": "jesus--isa-7-14", "role": "legal-father", "authority": "explicit-qualified-textual-annotation", "evidence": {… "refs": ["Мф 1:16", "Мф 1:18–25", "Лк 1:34–35", "Лк 3:23"]}}`

Селектор кандидата (`SpatialAtlasView.tsx@8524d886`, `legalFinalRelation`):
`relations.find(r => r.kind === 'parent' && r.from === 'joseph_nt' && r.to === 'jesus')`

Сверка по частям:
- `r.from === 'joseph_nt'`, `r.to === 'jesus'` — **ВЕРНО**: адаптер (`adaptPublishableRelationEvidence`) мапит from/to через crosswalk в v1Id (`joseph--mat-1-16`→`joseph_nt`, `jesus--isa-7-14`→`jesus`); проверено по коду адаптера (инвариант «escaped curated identities»).
- `r.kind === 'parent'` — **НЕВЕРНО**: `kind` проходит через адаптер без изменений (`kind: relation.kind`), канонически `'legal-parent'`. Гистограмма kind в raw: `parent 170 / legal-parent 1 / spouse 10`.
- **Фикс:** один токен `=== 'parent'` → `=== 'legal-parent'` в `legalFinalRelation`. Остальное (браузерный witness клика `[data-g09-legal-spine="solomon-jesus"]`) — по диспозиции MAX; topology не трогать (`nonTopologicalKinds` гарантирует: legal parentage никогда не становится father — политику сохранить).

## P2 «duplicated membership SSOT» — исполнимый паритет-контракт готов

- **Вариант MAX-A (канон через существующий адаптер) сейчас не проходит по данным:** `clusterLabels` пуст у **0/154** publishable-персон (проверено на main) — адаптер не экспортирует групповое членство; расширение данных = отдельное решение интегратора.
- **Вариант MAX-B (narrow exact-set parity contract) — реализован как модуль:** `projects/gb-is-my-strength/prototype/genealogy-scene-adapter/parity-g09-clusters.mjs` (эталонная реализация для переноса в CI кандидата; не Product-гейт). Прогон на `spatialScene.ts@8524d886`:
  **PARITY: PASS — 10/10 наборов EQUAL** (creation 14, nations-of-noah 25, abraham-descendants 102, esau-edom 1, tribes-12 12, levites 10, priests 3, house-of-david 70, matthew-1 42, luke-3 76); уникальных членов **143** (канва: 143), вхождений членств **355** (канва: 355).
- **Пиннутое замечание:** десятый набор кандидата назван `creation`, канонический id — `antediluvian-patriarchs` (в модуле — `ID_ALIASES` с комментарием; при переносе в CI пиннуть маппинг либо вернуть канонический id).
- Динамика между головами (к сведению ревью волны 12): `house-of-david` 69→70 (канон 70 — стало EQUAL); 3 стаба «вне 154-среза» в новой голове без `curatedV1Members` (10 defs против 13 на `b4ebe327`).

## Статус моих флагов волны 12 (F1–F4)

- **F4 (декоративные точки/минимап):** подтверждена диспозицией MAX (P1-3: `clusterFanPaths()` рисует точки от счётчика, не от людей — «do not transplant ASTROLABE's decorative preview»). Закроется их фиксом; мой вердикт не требовался.
- **F2 (клик по стабу «вне 154-среза»):** стабы в новой голове упрощены; остаётся подтвердить честный пустой стейт на браузерном прогоне (у кандидата теперь есть browser-контракт — можно добавить witness).
- **F1 (ярлык «Быт 12–36»):** открыт, редакционный.
- **F3 (guard ABSENT):** без изменений.

## Вывод

Data-слой кандидата на `8524d886` остаётся достоверным (143/355 подтверждены исполнимым паритетом); для двух P1/P2 пунктов диспозиции MAX у меня теперь есть точные, воспроизводимые цели: **однотокенный фикс legal-селектора** и **готовый parity-контракт** (PASS на его голове). Перенос в Product-код — за единственным UI writer (A09 TACTILE); я — свидетель/поставщик эталона.

## Воспроизведение

`node parity-g09-clusters.mjs --persons <publishable/persons.json> --groups <groups.json> --scene <spatialScene.ts@8524d886>` → ожидание PARITY: PASS (10/10, 143, 355). Проверка legal-строки: `grep -n "legal-parent" <publishable/relations.json>` (ровно 1 строка, from `joseph--mat-1-16`, to `jesus--isa-7-14`) и `grep -n "kind === 'parent'" <SpatialAtlasView.tsx>` (селектор `legalFinalRelation`).
