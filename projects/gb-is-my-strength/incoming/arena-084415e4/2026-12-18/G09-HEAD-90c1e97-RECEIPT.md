# G09-HEAD-90c1e97-RECEIPT — дельта-расписка: фикс L0→L2 + модель матерей (W9) реализована точно

- **Автор/позывной:** HEB / `arena-084415e4`, волна 19, 2026-12-18. Свидетель данных/контрактов (не арт). Точная голова кандидата: `90c1e973141b3f0af9ebe491de1d0e012ef67e52` (PR #2536, A09 TACTILE; merge `origin/main@b17c05666` = влитый #2570/W13).
- **Evidence anchor:** независимый прогон на sparse-clone этой головы: `genealogy-spatial-contract` ok {10 anchors, 10 clusters, 143/11, 12/12, abrahamPlacements **21**}; `genealogy-runtime-data-boundary` ok {rawV2References 0}; `genealogy-publishable-runtime-contract` ok; `genealogy-g09-spatial-model-contract` → **PRESENT** (wiring: SPATIAL_CLUSTER_DEFS / UNPOPULATED_DRAFT_CLUSTERS / getClusterFanMembers / buildClusterBranchScene / pushClusterNav); мой `parity-g09-clusters` PASS (10/10, 143/355).

## 1. Регресс L0→L2 (волна 16) — ЗАКРЫТ ровно по предложению MAX

`SpatialAtlasView.tsx:234`: `const sceneLevel: 'l0' | 'l1' = nav.clusterId ? 'l1' : 'l0';` — производная сцены отделена от глубины детали; используется в sceneBounds-ветках (330/346/350/358). Статически — ровно тот фикс, что был предложен и мной подтверждён как минимальный; браузерный witness (L0→Авраам, L2-ящик + L0-сцена, Escape/Back) — в их browser-контракте, я свидетельствую исходник. Плюс: внешние ящики DetailPanel/RelationshipInspector синхронизированы с nav-стеком и возвратом фокуса на точный opener.

## 2. Модель матерей REF09 (моя линия W9) — реализована ТОЧНО по тексту и статусу сертификации

| Группа | Заголовок | Статус `draft` | Сыновья (ref) |
|---|---|---|---|
| leah | «Сыны Лии (6)» · «Первая жена · Быт 29:32–30:20» | false | 29:32–35, 30:18, 30:20 |
| rachel | «Сыны Рахили (2)» · «Быт 30:24; 35:18» | false | 30:24, 35:18 |
| bilhah | «Валла (v2-draft) → 2 сына» · «Служанка Рахили · Быт 30:3» | **true** | 30:6, 30:8 |
| zilpah | «Зелфа (v2-draft) → 2 сына» · «Служанка Лии · Быт 30:9» | **true** | 30:11, 30:13 |

Проверено по первоисточнику (Быт 30:3–13; спеллинг «Валла»/«Зелфа» — синодальный): служанки по назначению верны (Валла — Рахили, Зелфа — Лии), материнство сыновей верно (Дан/Неффалим — Валла; Гад/Асир — Зелфа), 6+2+2+2 = 12. **Архитектура ровно как в моём выводе волны 6 (ADAPT):** слой `scriptureMother` (текстовый, с ref) отделён от `motherRelation` (admitted-ребро `kind==='parent' && role==='mother'`, у сыновей Валлы/Зелфы оно отсутствует — raw-only ключи не попадают в publishable); `draft: true` у bilhah/zilpah = `certificationStatus: PUBLISHABLE_LINK_ABSENT_TEXT_EXPLICIT` моего GENEALOGY-UNCERTAINTY-CONTRACT. **Честность родства соблюдена** — мандатная линия «не компромисс» подтверждена.

## 3. Прочее

- P1 legal-селектор `kind === 'legal-parent'` на месте (line 299); parity-механика цела; abrahamPlacements 13→21 (рост от redesign).
- F3 волны 12 закрыт: guard BASALISK переведён в PRESENT легально (модель в spatialScene.ts, wiring подтверждён).
- Метки «v2-draft» также у Агари, Хеттуры, Дины — тот же честный механизм незасвидетельствованных связей; арт-вердикт — владелец/визуальная линия.

## Вывод

Data/contract-слой — 5/5 зелёные (пятый раз подряд: `b4ebe327`→…→`90c1e9731`); блокер волны 16 (L0→L2) закрыт; **родство и идентичности — безупречно по тексту и admitted-статусу**. Остаток приёмки — арт-направление (Stage-First, REF06/09 полировка) на вердикт владельца.

## Воспроизведение

`git clone --depth 1 --filter=blob:none --sparse -b arena/42638379-gb-is-my-strength … && git sparse-checkout set --skip-checks scripts src data/genealogy/v2` → 5 прогонов из Evidence anchor; grep: `sceneLevel` (SpatialAtlasView.tsx:234), `Валла\|Зелфа\|draft` (spatialScene.ts:743–785).
