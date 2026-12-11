# Spatial Atlas Lab — SVG-First Prototype & PFLP Convergence (`2026-12-10`)

- **Role:** Independent AuditRepo Prototype Lab (`projects/gb-is-my-strength/prototype/spatial-atlas-lab/`) validating the Quality-First SVG-first architecture specified in [`../../incoming/arena-f2bcb980/2026-12-10/SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md`](../../incoming/arena-f2bcb980/2026-12-10/SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md).
- **Owner / Author:** `arena-f2bcb980` (`arena/f2bcb980-auditrepo`)
- **Source Product Anchor:** `FedorMilovanov/gb-is-my-strength` `main` `43fc2d9af2229fcc2e4fcf87094b7977142d3179` (audited from `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`)
- **Status:** Reusable TypeScript/SVG Render Core (`render-core/`) + runnable Node & Chromium `153.0.8010.0` verification (`NOT` live Product production code; `gb-is-my-strength` untouched; `TACTILE` is Product G09 UI owner).

## Reusable Render Core (`./render-core/`)

Pure, zero-global-state, dependency-free TypeScript modules ready for `TACTILE` to import or copy into Product G09:

- [`render-core/types.ts`](./render-core/types.ts) — Boundary input types (`PublishableAdaptedInput`), normalized scene data (`NormalizedGenealogySceneData`), and SVG scene graph contracts (`SvgScene`, `SceneNode`, `SceneEdge`, `SceneThemeTokens`).
- [`render-core/themeTokens.ts`](./render-core/themeTokens.ts) — Light parchment & dark night SVG theme tokens (`getSceneThemeTokens`) + symbolic geometric crests (`renderCrestGlyph`, no invented portraits).
- [`render-core/sceneAdapter.ts`](./render-core/sceneAdapter.ts) — Single `id -> v1Id` boundary normalizer (`normalizePublishableSceneData`, `resolveBoundaryPersonId`), dynamic `11`-person outside-cluster discovery, `75/181` `evidence.refs` + `refsStatus` + `legal` role preservation (`adaptPublishableRelationEvidence`), progressive cluster slice (`getClusterFanSlice`), and independent paternal/maternal evidence (`getIndependentParentalEvidence`).
- [`render-core/sceneBuilder.ts`](./render-core/sceneBuilder.ts) — Deterministic pure builders (`buildGenealogyScene`) for all 5 views (`l0`, `tribes`, `family`, `gospels`, `dualtree`) with zero silent child truncation (`12/12` sons in `dualtree`), parent-preserving L2 grandparent routing, zero-overlap multi-column L0 fans (`0 px` spine shift), and `11` outside-cluster navigation pills.
- [`render-core/svgRenderer.ts`](./render-core/svgRenderer.ts) — Pure DOM-agnostic SVG string serializers (`renderSceneDefs`, `renderSceneBodyMarkup`, `renderFullSvgDocument`) + `buildMinimapContent`.
- [`render-core/index.ts`](./render-core/index.ts) — Clean public barrel export.
- [`render-core/render-core.test.mjs`](./render-core/render-core.test.mjs) — Runnable regression suite against real `/tmp/gb-product` data (`node --experimental-strip-types render-core/render-core.test.mjs --repo /tmp/gb-product`).

## Lab Deliverables

1. [`index.html`](./index.html) — Lab portal comparing current baselines vs SVG-first targets (`corridor 48 → 54` vs `raw PFLP 49 → 55`).
2. [`genealogy-atlas.html`](./genealogy-atlas.html) — Single-`<svg>` interactive Genealogy Atlas driven directly by `RenderCore` over GB `publishableAdapter.mjs` output (no hardcoded `DATA`):
   - **L0 Panorama (`REF04`):** Central golden Messianic spine, 11 cluster cards + **in-place progressive multi-column `[Веер · N]` / `[+ ещё …]` fan-outs** (`0 px` spine shift), 11 outside-cluster tray & `"Вне (11)"` search filter, live SVG minimap, era chapters, zoom/pan, parchment/night themes, full `evidence.refs` dossier, and paired semantic HTML/SR table (`Sharif et al. 2021`).
   - **L1 12 колен (`REF06`):** Radial wheel around Jacob with birth-order medallions `1..12`, independent father (`1 reviewed / 11 pending`) vs mother (`8/12 admitted`) status encoding, Levitical & Messianic callouts, and bidirectional deep-links into Cartography `Shvatim` (`./cartography-atlas.html#route=shvatim&tribe=<id>`).
   - **L1 Семья Авраама (`REF09`):** Structured multi-generational family grid (`Авраам ↔ Сарра`, `Агарь → Измаил`, `Хеттура → Мадиам`, `Исаак ↔ Ревекка`, `Иаков + 4 матери` (`Лия`, `Рахиль`, `Валла`, `Зелфа`) with all `12/12` clickable son chips + `Дина`) with `v2-draft` markers for unadmitted figures.
   - **L1 Матфей 1 / Лука 3 + L2 Двойное дерево (`A(x) ∪ D(y)`):** Chronological TimeNet-style comparative alignment view (`42` Mt / `76` Lk steps, `16` shared canonical IDs, `2/116` explicit textual forks `heli--luk-3-23` & `cainan--luk-3-36`) and interactive L2 Dual-Tree neighborhood explorer showing all parents, parent-preserving grandparents, spouses, and untruncated children (`12/12` for Jacob) across all `154` `v2/publishable` persons & `181` relations.
3. [`cartography-atlas.html`](./cartography-atlas.html) — Parchment Cartography Atlas converging `base-geo.svg` (`1900×1430`), `sheet-engine` museum styling, `avraam` (`22` places, `8` stages), `ishod` (`11` places, `6` stages, 3 fail-closed Pihahiroth corridors), and **`shvatim` (`13` tribal territorial polygons with Manasseh `(З)`/`(В)` disambiguation + `#route=shvatim&tribe=...` deep-linking back to `REF06`)**, live **Greedy (`48` non-corridor points, `49` raw baseline) vs Rank-Preserving Simulated Annealing (`54` non-corridor points, `55` raw baseline, `-40%` hidden `15 → 9`)** PFLP label toggle, and `.paper-fx` vector-PDF filter toggle (`25.24×` PDF size reduction).
4. [`build_lab.mjs`](./build_lab.mjs) — Deterministic Node builder importing `/tmp/gb-product/src/components/genealogy/publishableAdapter.mjs` + stripping TS types from `render-core/*.ts` cleanly via `node:module` `stripTypeScriptTypes`.
5. [`verify_lab.mjs`](./verify_lab.mjs) — Headless Chromium `153.0.8010.0` desktop (`1440×1000` light & dark) & mobile (`390×844` light & dark) interaction + same-frame `evidence/before/` vs `evidence/after/` capture + SVG marks cap + screen-overlap + `startViewTransition` + mobile overflow + bidirectional deep-link verifier (`report.ok` gated on all checks).
