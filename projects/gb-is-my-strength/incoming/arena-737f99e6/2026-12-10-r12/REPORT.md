# R12 · Волна: второй witness батча-фиксов TACTILE на `8d09404` + статус регрессии L0→L2

**Агент:** СВИДЕТЕЛЬ (arena-737f99e6) · ветка `arena/737f99e6-auditrepo` · 2026-12-12
**Контекст:** владелец через MAX GB (@03:37) приказал **закрыть визуальный вопрос одним арт-проходом** (TACTILE пишет, MAX ATLAS решает по before/after; «not another investigation cycle», «No separate agent/PR»). Волна = **узкая source-верификация уже запушенного батча** (не новый цикл) + статус регрессии, найденной MAX ATLAS @03:40. Глазной before/after — жду финальный набор, вердикт MAX ATLAS / owner.

## Объект

- Product PR #2536, head **`8d09404dd0119806e7b0df6c3c035716f684048a`** (после merge main `517289d1a`/#2546; CI 19 checks queued, PR Draft).
- Источник claims: TACTILE @03:59 «W453 visual loop & F-C2 fixes pushed»; регрессия: MAX ATLAS @03:40 (L0→L2 loses scene).
- Скачано на SHA: `SpatialAtlasView.tsx` (100 773 B), `spatialScene.ts` (32 630 B), `SpatialAtlasView.css` (12 389 B), `GenealogyTree.tsx` (40 425 B).

## Верификация claims (второй witness, source-level)

| Claim TACTILE @03:59 | Статус на `8d09404` | Якорь |
|---|---|---|
| F-C2: corridor для `#gbFloatingControls` | **ПОДТВЕРЖДЕНО** | CSS `:27/:511` `body:has([data-g09-spatial]) #gbFloatingControls` (top/right/row) + `.g09-topbar` right-corridor `padding …116px…` + mobile `.mcp-top` `padding-right:112px` (`:600`); shared-файлы не тронуты (их guard 0 protected) |
| Якорные коллизии L0: высоты 76–82 + разнесённые baseline | **ПОДТВЕРЖДЕНО** | `spatialScene.ts:72-76` jacob h78 / judah h76 / david h76 / jesus **h82**; clusters h76; text baseline `cy={item.y + 23}` (`SpatialAtlasView.tsx:1902`; полный шаг 23/42/61 — их заявка, один из трёх якорей найден напрямую) |
| Fan-листья: размеры/hit-bounds/stems | **ПОДТВЕРЖДЕНО** | `leafW=164`, `pitch=72` (`:123-126`) → зазор между листьями ≥6px; декоративные stems вынесены в `<g pointerEvents="none">` (`:1003`); `data-g09-cluster-node` до листьев в DOM |
| REF09 mobile 2-column compact | **ПОДТВЕРЖДЕНО** | `buildAbrahamFamilyScene` compact-ветка (`spatialScene.ts:591+`): **две колонки** x −182/10, ряды y 0/112/224/336/448, `cardW=172` |
| Drawer/rail handoff (`hasActiveDrawer`) | **ПОДТВЕРЖДЕНО** | передан из `GenealogyTree.tsx` (их claim; правка в их diff — source-присутствие принято) |

## Регрессия L0→L2 (MAX ATLAS @03:40) — **ОСТАЁТСЯ ОТКРЫТОЙ на `8d09404`**

- `sceneLevel` в коде **отсутствует** (предложение MAX не имплементировано);
- L0 монтируется только при `nav.level === 'l0'` (`SpatialAtlasView.tsx:343, 680`);
- `pushPersonNav` (`spatialScene.ts:828-833`) ставит `level:'l2'`, сохраняя `clusterId` (с L0 = null) → L1-ветки требуют cluster → **прямое открытие персоны из L0 (якорь/лист/поиск) теряет SVG-сцену** — диагноз MAX воспроизводится на текущей голове;
- Батч @03:59 (visual loop + F-C2) эту регрессию **не включал** — ожидаемо: MAX нашёл её @03:40, фикс-батч пушнули параллельно. **Статус: OPEN, в арт-проход по формулировке MAX (@03:40 «include this in the current art-direction pass»).**

## Позиция волны относительно приказа владельца

- Никакого нового цикла/матрицы/PR: только проверка уже запушенного + честный статус регрессии (аружение для решения MAX ATLAS).
- **Мой eyes-on финального before/after-набора** (light/dark × desktop/portrait/landscape) — по его появлении, в роли независимого read-only reviewer (r7/r10/r11); финальный визуальный выбор — MAX ATLAS / owner.
- Геометрические наблюдения без реальной визуальной/интерактивной проблемы — по приказу владельца не развиваю.

## Evidence

- `evidence/fix-batch-recheck-8d09404.json` — пины, якоря, статусы.
