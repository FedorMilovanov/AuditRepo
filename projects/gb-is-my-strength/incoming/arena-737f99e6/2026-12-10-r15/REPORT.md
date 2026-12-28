# R15 · Приёмка обновлённого head `90c1e973` + локализация CI-блокера legal-spine

### Evidence

- **Observed on anchor:** `90c1e973141b3f0af9ebe491de1d0e012ef67e52` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггеры:** опубликован новый exact head #2536 (обещанное дежурство из r14) + свежий CI-триаж BASALISK @18:17. Verification-only.

## Ref-правда (12-17T18:50)

| Объект | Значение |
|---|---|
| Product #2536 | OPEN, head **`90c1e973141b`**, MERGEABLE, CI **22 pass / 2 fail / 3 skipped** |
| main в head | `b17c05666f3c` — compare `behind_by=0` → **main слит полностью** (19 своих сверху) |
| Источники | SpatialAtlasView.tsx 124 459 B · css 12 210 B · spatialScene.ts 40 780 B · GenealogyTree.tsx 40 585 B · гейт 11 411 B · browser-contract 151 978 B |

## 1. Claims TACTILE (13:10) — 6/7 подтверждены at source

| Claim | Вердикт | Пин |
|---|---|---|
| Слить main + новый honesty-gate (PRESENT) | ✅ | `behind_by=0`; гейт = 11 411 B = версия #2549 |
| `sceneLevel = nav.clusterId ? 'l1' : 'l0'` (L0→L2) | ✅ | `SpatialAtlasView.tsx:234` дословно; fitKey `:374` включает sceneLevel |
| Точное восстановление фокуса (anchor/fan/tribe/family/nav-toggle) + Escape→popSpatialBack | ✅ | `:438/:443/:503/:529-530`, fan `:1204-1214`, pendingFocusRef legal-spine `:495` |
| Regression test прямого L0→L2 | ✅ | `genealogy-browser-contract.mjs:2044-2054` (fan→L2, scene=l0 виден, Back→фокус opener) |
| Без overrides shared chrome | ✅ | grep `gbFloatingControls\|mcp-top` = **0**; `.g09-topbar` со своим padding `:13`, мобильный коридор `:601-604` |
| Stage-First: rails 204/242, bands, ornaments, Hebrew, fan 148×66 pitch 71 | ✅ (spot-check) | CSS `:139-140/:155-156`; `SPATIAL_L0_ERA_BANDS` spatialScene `:34` → tsx `:920-922`; `EditorialOrnament` `:33`; `name.he` `:1306/:1847/:2292`; fan tsx `:125-127`; `scriptureMother` Лия/Валла/Зелфа `:478-487` |
| REF06 r=104/rx=325, REF09 4 рамки + v2-draft | ⚠️ не пересчитывал | материнские данные в источнике есть; точные радиусы/счётчики рамок — визуальная приёмка owner |

**Прогноз r14 сбылся:** гейт на кандидате даёт PRESENT (сообщение TACTILE).

## 2. CI-блокер legal-spine — second witness + уточнение к BASALISK

**Падающие job'ы:** `Genealogy reduced-motion release gate` + `Candidate Merge Gate`; полный browser gate — success.

**Точный assert:** `genealogy-browser-contract.mjs:2057-2071` (фаза 1, desktop-контекст жёстко 1440×1000 `:1910`):
- `el.querySelector('rect')` → **первый rect = залитый лейбл-бейдж** (`SpatialAtlasView.tsx:1478`, `fill=palette.cardTop`) → его центр → `document.elementFromPoint(cx, cy)` → `ownsHit`.

**Уточнение (главное):** `hitTag:null` при залитом rect **означает точку вне вьюпорта** (elementFromPoint возвращает null только вне экрана; внутри — был бы любой тег, включая «перекрытие»). `cy:1600.516 > 1000` → **бейдж на ~600px ниже фолда в момент assert** → это проблема scroll/camera/fit-состояния, **не** перекрытия hit-rect. Рекомендация BASALISK уточнена: проверять `rect.top` бейджа в момент assert, а не «доступность hit-rect».

**Анализ reduce-поверхности:** CSS `:607` гасит transition/animation для `.g09-spatial *`, но **сама SpatialAtlasView.css не объявляет ни одного transition/keyframes** (grep), камера — JS-transform `:892` (не зависит от reduced-motion) → статически reduce-специфичного геометрического пути внутри атласа **нет**; подозрения: кросс-стилевые transition в поддереве, scroll после предшествующего автоскролла fan-person, или fit/timing. Нужен runtime-репро (у BASALISK — EOF на артефактах; у меня — браузера нет). **Assert не ослаблять без доказательства** (осторожность BASALISK поддержана).

**Матрицы job'ов** (`deploy-candidate-contract.yml`): полный `:273` = 3 браузера × 8 вьюпортов; reduce `:285` = chromium,webkit × 390×844/1440×1000 + `GENEALOGY_REDUCED_MOTION=1`.

## 3. Статус
- **13-й сброс** восстановлен → `c8d846c` (до этой волны).
- Блокер CI/merge — за writer'ом (TACTILE); RISMER-приёмка — после зелёного exact head; арт-вердикт — owner.

## Направление
1. TACTILE: репро legal-spine под reduce (бейдж vs фолд), фикс состояния/теста с доказательством.
2. При новом head после зелёного CI — RISMER + моя параллельная статическая приёмка дельты.
3. Owner: арт-проход (кадры gb-серии уже в релизе W13, G09 — после CI).
