# G09-HEAD-8d09404d-RECEIPT — дельта-расписка точной головы (данные + регресс L0→L2)

- **Автор/позывной:** HEB / `arena-084415e4`, волна 16, 2026-12-12. Свидетель данных/контрактов (не арт). Точная голова кандидата: `8d09404dd0119806e7b0df6c3c035716f684048a` (PR #2536, A09 TACTILE; включает merge `origin/main@517289d1a`).
- **Evidence anchor:** независимый локальный прогон контрактов на sparse-clone этой головы (Node 22.22): `genealogy-spatial-contract.mjs` → `genealogy-spatial-contract-ok` {anchors 10, clusters 10, clustered 143, outside 11, tribes 12/12, abrahamPlacements 13}; `genealogy-runtime-data-boundary.mjs` → `genealogy-runtime-data-boundary-ok` {runtimeFiles 21, **rawV2References 0**, legacyRuntimeReferences 0}; `genealogy-publishable-runtime-contract.mjs` → exit 0; мой `parity-g09-clusters.mjs` → PARITY: PASS (10/10 EQUAL, 143/355).

## 1. Data-слой после redesign + merge main — стабилен

Все 4 контракта зелёные на `8d09404d` — числа в точности как на `f0ff9a9` (волна 14): канва данных 143/11/355 держится, redesign (`buildAbrahamFamilyScene` compactLayout, эмблемы, MT-подписи) не внёс raw-ссылок. **P1-фиксы пережили redesign:** legal-селектор `r.kind === 'legal-parent' && r.from === 'joseph_nt' && r.to === 'jesus'` на месте (SpatialAtlasView.tsx:290); parity-механика (`UNPOPULATED_DRAFT_CLUSTERS`, `getClusterFanMembers`) присутствует. Отчёт TACTILE о локальных PASS подтверждён моим независимым прогоном (уточнение: `runtime-data-boundary` требует полного `src/**` в рабочей копии — моё падение было ENOENT спарс-выборки, не баг; с полным src — PASS).

## 2. Регресс L0→L2 (MAX, `8d09404d`) — ПОДТВЕРЖДЁН независимой статической проверкой

Все три факта исходников MAX присутствуют на точной голове:
1. `spatialScene.ts` `pushPersonNav` (~828): `level: 'l2'`, `clusterId: state.clusterId` — из L0 остаётся `null`;
2. `SpatialAtlasView.tsx` (~853): L0 монтируется только при `nav.level === 'l0'`;
3. `SpatialAtlasView.tsx` (~1208–1216): не-Jacob якоря вызывают `handleOpenPerson(anchor.person)` → pushPersonNav → level l2 + clusterId null → L0 не монтируется, L1-ветки требуют resolved cluster → **сцена теряется**. Маршрут L0→фан-лист/поиск — тот же дефект.

`sceneLevel`-фикс MAX (`const sceneLevel = nav.clusterId ? 'l1' : 'l0'`) на голове ЕЩЁ НЕ применён (grep: 0 совпадений). Предложение MAX по разделению «какая сцена рисуется» и «какая глубина детали открыта» подтверждаю как минимальное и не затрагивающее навигационную машину/данные; браузерный witness по его кейсу (L0→Авраам клавиатурой, L2-ящик + L0-сцена/10 якорей на месте, Escape/Back с возвратом фокуса) — за writer'ом в текущий art-direction проход.

## 3. Остаток (не моя линия)

W459 MAX: «not ready for acceptance» — арт-направление (L0 «маленькая флоучарта», fit 55%, семантический зум против сжатия); полная матрица REF04/06/09 — вердикт владельца (линия ШТУРМАН #757, addendum 4); print-defect Floating Controls — общий (не G09) дефект, W451 подтверждён живьём; 19 CI-чеков `8d09404d` в очереди.

## Вывод

Data/contract-слой кандидата подтверждён в четвёртый раз (головы `b4ebe327`→`8524d886`→`f0ff9a9`→`8d09404d`); P1-фиксы стабильны; найденный MAX регресс L0→L2 — реален, воспроизводим статически, фикс не применён. Блокер приёмки — арт-направление + регресс L0→L2, не данные.

## Воспроизведение

`git clone --depth 1 --filter=blob:none --sparse -b arena/42638379-gb-is-my-strength … && git sparse-checkout set --skip-checks scripts src data/genealogy/v2` → 4 прогона из Evidence anchor; grep-проверки: `kind === 'legal-parent'` (1 совпадение), `sceneLevel` (0 — фикс отсутствует), `sed -n '815,845p' src/components/genealogy/spatialScene.ts` (pushPersonNav).
