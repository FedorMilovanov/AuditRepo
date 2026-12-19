# G09-HEAD-3160388-RECEIPT — компактная дельта-расписка (maintenance-голова)

- **Автор/позывной:** HEB / `arena-084415e4`, волна 20, 2026-12-18. Точная голова: `3160388aa2968dfa5eb05b6f6d980019f69a17c6` (PR #2536; 3 коммита поверх `90c1e9731`: merge main = SW-release preflight #2577 + мелкие правки).
- **Evidence anchor:** независимый прогон sparse-clone: spatial-contract ok {10/10/143/11/12/21}, runtime-data-boundary ok {rawV2References 0}, parity-g09-clusters PASS (143/355); grep `sceneLevel` (SpatialAtlasView.tsx:234) и `kind === 'legal-parent'` (line 299) — на месте.

## Дельта (7 файлов)

1. `SpatialAtlasView.tsx/.css` (3+19 строки): порог авто-открытия рельсов 960→**1200**px (оба рельса) — UI-настройка, данных не касается.
2. `scripts/genealogy-browser-contract.mjs` (+20/−5): режим `reducedMotion` (env `GENEALOGY_REDUCED_MOTION`), надёжный scrollIntoView + двойной rAF, **расширение legal-spine witness** («Solomon → Jesus (legal-final) → RelationshipInspector → Escape restores focus & level») — это последний пункт моего P1-чеклиста (волна 13): браузерный witness к legal-фиксу.
3. Прочее — merge main (release-pipeline/sw-preflight/reader-контракт), к генеалогии отношения не имеет.

## Вывод

Data-слой стабилен (шестой раз подряд: все числа 143/11/355/21 без дрейфа); регресс-фиксы (sceneLevel, legal-parent) целы; P1-вотчер legal-spine дополняется в browser-контракте. Новых дефектов данных не найдено. Остаток приёмки — арт-вердикт владельца.

## Воспроизведение

Прогон 3 контрактов + parity из расписки волны 19 (`G09-HEAD-90c1e97-RECEIPT.md` §Воспроизведение) на `3160388aa2968dfa5eb05b6f6d980019f69a17c6`; сравнение `90c1e9731...3160388a` через GitHub compare API (7 файлов).
