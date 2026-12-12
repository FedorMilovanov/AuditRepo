# Spatial Atlas Architecture, Historical Archaeology & Empirical Benchmarks

- **Authoring agent:** `arena-f2bcb980` (`arena/f2bcb980-auditrepo`)
- **Date:** `2026-12-10`
- **Audited Product Anchor:** `FedorMilovanov/gb-is-my-strength` `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- **Audited AuditRepo Anchor:** `FedorMilovanov/AuditRepo` `main` `2055b6bcf824547896bff55b2b16b699d9b92793`
- **Evidence companion:** [`evidence/measure_atlas_baselines.cjs`](./evidence/measure_atlas_baselines.cjs) & [`evidence/atlas-baseline-measurements.json`](./evidence/atlas-baseline-measurements.json)

---

## 1. Visual Original & Reference Canon (`docs/design-references/selected/`)

Direct visual inspection of the owner's reference plates (`gb-is-my-strength/docs/design-references/selected/`) establishes the non-negotiable aesthetic, structural, and editorial contract for both flagship engines:

### 1.1 Genealogy Reference Canon (`01_genealogy_references/`)
1. **`04_bibleyskiy-atlas-rodosloviy.webp` (`REF04`, Macro L0 Studio):**
   - Warm parchment 3-column studio (`left`: era chapters + «О проекте», `center`: full SVG scenegraph, `right`: navigator with minimap, zoom controls, search, filters, quick links).
   - Central vertical golden Messianic spine (`Адам → Ной → Авраам → Иаков → Давид → Иисус Христос`) with subtle radial light halo on the Messiah node, flanked by scroll/cluster cards (`Допотопные патриархи`, `Народы от Ноя`, `12 колен Израиля`, `Измаильтяне`, `Исав / Едом`, `Дом Давида`, `Родословная Матфея / Луки`, `Родственники Господа`) connected via organic dotted/dashed fan-out curves and a clean bottom legend.
2. **`06_genealogiya-12-kolen-izrailevyh.webp` (`REF06`, L1 Archetype 1 — Radial Covenant Wheel):**
   - Radial 12-tribe wheel around central `Иаков (Израиль)` with birth-order numbered medallions (`1..12`), explicit maternal encoding (`Лия` / `Рахиль` / `Валла` / `Зелфа`), highlighted Levitical sub-branch callout box, accented Messianic continuation (`Иуда → Фарес → … → Иисус Христос`), and synchronized settlement/tribe minimap + filters.
3. **`09_genealogiya-semi-avraama.webp` (`REF09`, L1 Archetype 3 — Patriarchal Family Grid):**
   - Multi-generational structured family grid (`Авраам ↔ Сарра`, `Агарь → Измаил`, `Хеттура → …`, `Исаак ↔ Ревекка`, `Иаков + Лия/Рахиль/Валла/Зилпа`), explicit marriage/concubinage glyphs, grouped maternal son chips + `Дина`, top breadcrumb (`Атлас → Патриархи → Семья Авраама`), and mini-map of patriarchal routes.

### 1.2 Cartography Reference Canon (`02_maps_desktop_core/`, `03_maps_mobile_tablet/`)
- **`01` / `13` / `15` (Desktop) & `02` (Tablet):** Warm light parchment landmass (`#ecdcb4`–`#efe2c4`) with soft shaded relief/hachures, calm slate-blue seas (`#8fb7cb`–`#bcd6e4`), curved directional routes with stage chevrons, numbered milestones, high-contrast haloed labels, floating/docked place dossiers with excavation photos + Scripture verses, and a synchronized bottom stage/timeline ribbon.
- **`05_site_map_references/01*.webp`:** Architectural blueprint style for site-wide topic/article navigation (`/map/`), strictly distinct from historical geography.

---

## 2. Historical Archaeology: What Already Exists vs. Where the Split Happened

### 2.1 Genealogy Archaeology (July 2026 SVG Contract vs. Current ReactFlow Runtime)
Between `2026-07-11` and `2026-07-17` (`claude-genealogy-atlas-strategy`, `GENEALOGY-ENGINE-CONTRACT-2026-07-11.md`, `GENEALOGY-INTERFACE-SPEC-2026-07-11.md`), the project specified and prototyped a **zero-framework SVG-first engine** (`d3-zoom` + single `<svg>` scenegraph + build-time L0/L1 layouts + viewport-culled L2 lazy chunks + FLIP morph + Astro static SEO/SR HTML layer).

Inspecting `scripts/genealogy-build/` and `data/genealogy/v2/build/` at `850a1ca48` reveals that **21 deterministic SVG/HTML build artifacts** (`~1.5 MB` total) already exist:

| Artifact (`data/genealogy/v2/build/`) | Bytes | Total SVG Marks | Key Primitives | Role / Gap |
|---|---:|---:|---|---|
| `genealogy-l0-preview.svg` | 56,292 | 610 | `path:108, rect:58, circle:293, text:81, use:25` | Proves `REF04` aesthetic & weight (`~15 KB` gz) |
| `genealogy-l1-tribes-12.svg` | 21,918 | 217 | `path:54, rect:16, circle:41, text:62, use:13` | Proves `REF06` radial wheel |
| `genealogy-l1-matthew-luke.svg` | 30,465 | 272 | `path:112, rect:32, circle:42, text:57, use:5` | Proves L1 columnar Mt 1 / Lk 3 comparison |
| `genealogy-l1-nations.svg` | 56,331 | 494 | `path:63, rect:17, circle:82, line:72, text:247` | Proves L1 Table of Nations (Gen 10) |
| `genealogy-l2-person-david.svg` | 16,186 | 137 | `path:56, rect:19, circle:14, text:34, use:4` | Proves L2 local person card/context |
| `genealogy-morph-frames.svg` | 22,534 | 213 | `path:55, rect:32, circle:52, line:27, text:29` | Proves L0→L1→L2 morph storyboard |
| `atlas-interactive.html` | 294,799 | 71 (shell) | Sample-injected JS scene (`14` cards) | **Gap:** Uses hardcoded sample array, not full `3,056`-person DAG |

Meanwhile, production `/rodosloviye/` (`src/pages/rodosloviye/index.astro` → `src/components/genealogy/GenealogyTree.tsx`) runs `@xyflow/react@12.12.1` + `@dagrejs/dagre@3.1.3` over `v2/publishable/*`:
- **Curated scope (`v2/publishable`):** `154` persons, `181` relations (`170` `parent`, `10` `spouse`, `1` `legal-parent`; `75` `editorially-reviewed`, `106` `relation-level-review-pending`), `22` persons with `>=2` parents, max `12` children for one parent (`Jacob`), `42` Matthew / `76` Luke occurrences in `gospel-sequences.json`.
- **Full v2 scope (`v2/persons.json` + `edges.json`):** `3,056` persons, `2,053` edges (`1,908` `parent`, `1` `ancestor`, `144` `spouse`), **`282` persons with `>=2` parents**, max `21` children, **`1,308` connected components** (largest: `1,079` nodes; **`982` isolated singletons** = `32.1%`; next components `[45, 19, 19, 17, 16, 15, 13, 10, 9]`).
- **Why W40–W44 was rejected (`gb#2520`):** `semanticGraph.ts` collapses overview down to ~5–10 uniform ReactFlow boxes (`overviewIds`) with orthogonal/smoothstep Dagre wiring. It lacks `REF04` golden spine + cluster scrolls + dotted fan-outs, lacks `REF06` radial 12 tribes and `REF09` family grids, lacks FLIP morph, and still loses child-index/legal-parent nuances outside the 12 reviewed maternal edges (`publishableAdapter.mjs`), while raw `build.mjs:221-232` drops `11` `(?)` offspring markers (`Research#667` `HO-V2-07`).

### 2.2 Maps Archaeology (`MapEngine` v0.60 vs. `sheet-engine.js` + `atlas-labels.js`)
Across `karty/` (`11` routes: `2` `ready` [`avraam`, `ishod`], `8` `temporary-placeholder`, `1` `draft` [`nachalo`]), two incompatible cartographic pipelines coexist:

| Dimension | Production `MapEngine` (`karty/_engine/map-engine.js`) | Build-Time Sheet Engine (`scripts/lib/sheet-engine.js` + `atlas-reader.js`) |
|---|---|---|
| **Code size** | `243,915 B` (`4,042` lines) — nearly equal to legacy `avraam-app.js` (`247,987 B`) | `97,403 B` (`1,251` lines) + `18,993 B` reader (`334` lines) |
| **Default visual aesthetic** | Dark `#070a10` canvas + light toggle | Light warm parchment (`#ecdcb4`), slate sea (`#8fb7cb`), `feTurbulence` grain, engraved `<symbol>` glyphs, graticules, compass rose |
| **Route curves & labels** | Straight/polyline stages + manual offsets | Catmull-Rom smooth curves + `route_via` + curve-tangent chevrons + 8-anchor + leader-line labels (`paint-order: stroke`) |
| **Semantic zoom** | ViewBox zoom + basic layer toggles | `z2` (`>=1.6×`), `z3` (`>=3.1×`), `z4` (`>=5.5×`) CSS LOD + viewport edge-label culling (`visible < 0.6`) + dynamic km HUD |
| **Non-point & governance** | Integrated with `IshodMap.astro` Pihahiroth 3-corridor adapter (hardened in `gb#2454`) | Historically read raw `route.json` directly; `gb#2448` adds effective-route projection & coordinate-family registry |
| **Label collision pipeline** | Not wired to `labels-levant.json` | Not wired to `labels-levant.json` (only `atlas-build-shell-preview.js` uses `labels-levant.json`) |

---

## 3. Track A Target Architecture: `GenealogyEngine` (SVG-First Quality-First)

### 3.1 Empirical Justification from Gold Research

1. **Graph Layout Weight & Latency (`dagre` vs `d3-dag` vs `elkjs`):**
   - Independent Oct 2026 benchmarks ([`Sanoma-AI/sanoma#95`](https://github.com/Sanoma-AI/sanoma/pull/95), [`lfcfoundry/JS-modules#223`](https://github.com/lfcfoundry/JS-modules/pull/223)) establish exact bundle and latency bounds:
     - `elkjs 0.12.1`: **439.7–509 KB gzipped** (`1,502.6 KB` min), async only, **`3.4–6.0 ms`/shape** (4–17× slower than `dagre`), throws in cluster-port model-order options, and carries **`EPL-2.0 OR GPL-3.0-or-later`**.
     - `d3-dag 1.2.2`: **42.1 KB gzipped** (`137.5 KB` min), MIT, layered Sugiyama.
     - `dagre 0.8.5`: **27.8 KB gzipped** (`101.7 KB` min), **`0.2–1.4 ms` sync**, MIT.
   - **Architectural ruling:** Never ship `elkjs` to the browser. Run Sugiyama / crossing-minimization / cluster compaction **at build time** in Node (`scripts/genealogy-build/`), emit deterministic coordinates for L0 and L1 archetypes, and ship only lightweight `d3-zoom` + deterministic SVG scenegraph + small local L2 neighborhood layout (`<= 45–70 KB gz` total client JS).
2. **Multi-Parent DAG & Marriage Modeling:**
   - Because `fullV2` contains **`282` persons with `>=2` parents** (`22/154` in `publishable`) and plural marriages (`Jacob × 4 wives`), single-root tree algorithms (`d3-hierarchy`) fail structurally.
   - Adopt the two foundational genealogical graph patterns:
     - **Local Marriage Blocks + Drop-Lines** ([Kim, Card & Heer 2010, *TimeNets*](https://vis.stanford.edu/files/2010-TimeNets-AVI.pdf)): Group spouses into local union blocks (`Авраам↔Сарра`, `Иаков + 4 матери` as in `REF09`) before running global generation layout, and render uncertain/disputed/textual-gap links with distinct dashed/alpha-gradient drop-lines rather than conflating biology with legal/levirate/textual succession.
     - **Dual-Tree (`A(x) ∪ D(y)`) Local Explorer** ([McGuffin & Balakrishnan 2005](https://www.dgp.toronto.edu/~mjmcguff/research/genealogyVis/genealogyVis.pdf)): In L2 person exploration, allow smooth focus transitions showing all ancestors `A(x)` above and descendants `D(y)` below without global hairball clutter.
3. **Semantic Zoom Invariants & Anti-Supernode Warning:**
   - Formalize **ZMLT invariants** ([De Luca et al. 2019, arXiv:1906.05996](https://arxiv.org/abs/1906.05996)):
     1. *Persistence:* Once a spine anchor (`Адам`, `Ной`, `Авраам`, `Иаков`, `Давид`, `Христос`) appears at L0, it remains in stable relative frame at deeper zoom so users never lose their mental map.
     2. *Real vertices/paths + area proportionality ($CM_i = A_{\text{draw}}(i)/A_{\text{labels}}(i)$):* Labels never overlap at any zoom band.
     3. *Literal warning from ZMLT literacy studies:* Users frequently misread opaque "super-nodes". Therefore L0 cluster scrolls (`Потомки Авраама → 764 имён`) must show honest member previews + immediate morph/expand on click or zoom (`k >= 0.9`), never dead-end badges.
4. **SVG DOM Virtualization Ceiling & Accessibility:**
   - Published studies ([Horak et al. 2018](https://imld.de/cnt/uploads/Horak-2018-Graph-Performance.pdf), Zhao et al. 2025, [Coupey 2025](https://romaincoupey.com/posts/svg-vs-canvas-charts/)) observe study-specific interactive SVG cliffs around **`~2,000–3,200` marks** (`~10,000` primitives; `3,200` marks in those study workloads = `2,100 ms` style recalc + `840 ms` layout). Those numbers are benchmark guidance rather than a fixed Product limit; real-device profiling in Product governs final ceilings.
   - Paired with [`Sharif et al. (ASSETS 2021)`](https://strapi.io/blog/chart-libraries) showing **73%** screen-reader accuracy for SVG + semantic tabular HTML backup vs **17%** for standalone SVG and **11%** for Canvas, the target architecture mandates:
     - **Hard DOM budget:** Render **`<= 1,500` live SVG marks** at any frame via L0 (`610` marks) → L1 sub-scenes (`137–494` marks) → viewport-culled L2 lazy chunks (R-tree / spatial grid index).
     - **Mandatory paired Astro HTML/SR layer:** Pre-rendered semantic `<section>`/`<table>`/`<dl>` genealogy index in static HTML for SEO, print, no-JS fallback, and 73%-grade screen-reader navigation.

### 3.2 Concrete Target Pipeline (`GenealogyEngine` v2)
1. **Build-Time Authority & Hygiene (`scripts/genealogy-build/`):**
   - Fix `HO-V2-07` (`build.mjs` reading `rec.offspring` `(?)` markers), `gb#2461` (`KEY_OVERRIDES` for `Enoch@Gen.5.18` & `Deborah@Jdg.4.4`), and `HO-V2-01..14` before promoting any raw `3,056`-person L2 chunks to public runtime.
   - Keep `v2/publishable/*` (`154` persons, `181` relations) + `gospel-sequences.json` (`42` Mt / `76` Lk) + reviewed `name-etymology` core as the **Phase 1 L0/L1 release dataset**, adding explicit `legal-parent`, `maternal`, `childIndex`, and `textual-assertion` edge metadata without silent truncation.
2. **Precomputed Multi-Archetype Scene JSON (`data/genealogy/v2/build/scenes/`):**
   - `scene-l0.json` (`REF04` golden spine + 12 cluster scrolls + era rail + bottom history strip).
   - `scene-l1-tribes-12.json` (`REF06` radial wheel around Jacob with maternal dot encoding + Levitical/Messianic callouts).
   - `scene-l1-family-abraham.json` (`REF09` structured patriarchal union grid: Abraham/Isaac/Jacob + 4 mothers + grouped son chips).
   - `scene-l1-matthew-luke.json` (dual-column Gospel sequence comparison with explicit `Salathiel`/`Zerubbabel` textual non-equating note + toggleable harmonization overlay).
   - `scene-l1-nations.json` (Gen 10 `70/76` nations stratified by `certain`/`probable`/`disputed`/`obscure` + `mythWatch`).
   - `chunks-l2/<component>.json` (lazy-loaded JSON chunks for extended DAG browsing, partitioned by the `1,308` components / sub-lineages).
3. **Browser Runtime (`src/components/genealogy/svg-engine/` — Vanilla TS + `d3-zoom`):**
   - Single `<svg>` canvas with shared `<defs>` (`#paperGrad`, `#goldGrad`, `#cardShadow`, `<symbol>` icons), semantic zoom breakpoints (`k < 0.45` L0 overview, `0.45 <= k < 1.15` L0+expanded clusters, `k >= 1.15` or card click → FLIP morph into L1 archetype or L2 Dual-Tree view).
   - Keep existing ReactFlow `GenealogyTree.tsx` behind feature flag / fallback route until Playwright visual + keyboard + mobile parity passes against `REF04`, `REF06`, and `REF09`.

---

## 4. Track B Target Architecture: `MapEngine` + `SheetEngine` + `LabelPipeline` Convergence

### 4.1 Unifying Data Authority & Coordinate Families (Extending `gb#2448` & `gb#2454`)
1. **Single `CoordinateSpaceRegistry` (`data/atlas/coordinate-spaces.json`):**
   - Enforce strict membership (no unknown slugs, no duplicate map membership, no invented numeric `kmPerUnit` on uncalibrated spaces such as `mediterranean` until `base-geo-mediterranean.svg` exists — resolving `D-14`).
   - Explicitly document the non-linear southern artistic warp of `levant` (`x = 623 + (lon - 35.22)*100`, `y = 800 - (lat - 31.78)*120` holds in Galilee/Judea/Samaria, whereas Sinai/Red Sea is artistically compressed — `DEBT-REGISTER` `D-13`) and distinguish `levant` (artistic SVG) from `urheimat` (equirectangular).
   - When `base-geo` 2.0 is authored per family, use **Visvalingam–Whyatt weighted simplification + TopoJSON shared-arc topology** ([`mapshaper`](https://mapshaper.org/docs/examples/basics.html)) from Natural Earth 1:10m PD coastlines + DEM oblique hillshading from upper-left light ([Eduard Imhof 1965, *Cartographic Relief Presentation*](https://icaci.org/eduard-imhof-1895-1986/)).
2. **Canonical `AtlasSceneModel`:**
   - Merge `data/atlas/places/*.json` (`123` canonical entities, `110/110` Wikidata-linked per `A02-GNOMON`) with per-map `karty/<slug>/route.json` stage/story/timeline overrides via one build-time compiler (`effective-route-projection`), enforcing `gb#2454`'s finite-point predicate so non-point dossiers (`pihahiroth`, `18` `region` entities) NEVER emit fabricated point markers, minimap pins, or camera flights when `uncertainty` capability is absent.
   - Adopt OpenBible-style multi-candidate & uncertainty-field visual grammar ([`openbibleinfo/Bible-Geocoding-Data`](https://github.com/openbibleinfo/Bible-Geocoding-Data), [`pieteradejong/bible`](https://github.com/pieteradejong/bible), [`jdegreef/open-word-bible#547`](https://github.com/jdegreef/open-word-bible/pull/547)): verified locations render as solid engraved symbols; disputed/probable sites render with dashed uncertainty rings/halos; crossing corridors and regional territories render as semi-transparent confidence polygons/ribbons (`Ishod` Pihahiroth 3-corridor contract).

### 4.2 Empirical PFLP Benchmark (`scripts/atlas-labels.js`)
Per [Christensen, Marks & Shieber (1995, *ACM TOG* 14(3))](https://www.eecs.harvard.edu/~shieber/Biblio/Papers/tog-final.pdf), Point-Feature Label Placement (PFLP) is NP-hard, and single-pass greedy placement gets trapped in local optima on dense clusters. We benchmarked the existing greedy pipeline in `scripts/atlas-labels.js` against a deterministic seeded Simulated Annealing (`12,000` iterations) prototype on the real `123` place cards and `routes/*.json` of `gb-is-my-strength@850a1ca48`:

| Metric (`levant` `1900×1430` viewBox) | Greedy Baseline (`atlas-labels.js`) | SA Unconstrained (`demoteCost=40`) | SA Rank-Preserving (`rank1/2 demoteCost=1000`) |
|---|---:|---:|---:|
| Runtime (Node v22, single thread) | `12.95 ms` | `152.18 ms` | `141.71 ms` |
| **Labels placed** (out of `64` non-excluded/non-clustered) | **`49`** | `56` (`+14.3%`) | **`55` (`+12.2%`)** |
| Bucket distribution (`far` / `mid` / `close` / `detail`) | `15 / 11 / 23 / 0` | `13 / 13 / 30 / 0` | **`15 / 11 / 29 / 0`** |
| Rank-1/2 demotions | `1` (`jericho: far→mid`) | `3` (unwanted `far` drops) | **`1` (zero extra demotions)** |
| Leader lines used | `16` (`32.7%`) | `21` | `21` |
| **`hiddenAtStatic` (rank-3 suppressed)** | **`15`** | `8` (`-46.7%`) | **`9` (`-40.0%`)** |
| Hard overlaps (label×label / marker / route) | `0` | `0` | **`0`** |

**Conclusion & Next Step for `atlas-labels.js`:**
1. Integrate deterministic `saRankPreserving` as an optional/default build-time Stage 2 optimizer in `scripts/atlas-labels.js` (recovers `+6` static biblical sites with zero rank-1/2 degradation in `<150 ms`).
2. Extend `atlas-labels.js` beyond the single `1900×1430` overview to emit **per-map viewport & multi-zoom LOD label tables** (`z1` overview, `z2 >= 1.6×`, `z3 >= 3.1×`, `z4 >= 5.5×`), so zoomed regional maps (`shvatim` `w=400`, `melachim` `w=520`, `yeshua` `w=420`) display all rank-3 sites natively without leader-line clutter.
3. Wire the generated label JSON into BOTH `sheet-engine.js` and `MapEngine` so static exports and interactive web views share identical collision-free typography.

### 4.3 Converging `MapEngine` + `sheet-engine.js` & Fixing Vector PDF Export
1. **Single SVG Layer Composer:** Extract the parchment palette (`#ecdcb4` / `#8fb7cb`), `<symbol>` cartographic stamps (`peak`, `camel`, `ziggurat`, `city`, `harbor`, `spring`), Catmull-Rom + `route_via` smooth pathing, tangent chevrons, graticules, and `paint-order: stroke` label halos out of `scripts/lib/sheet-engine.js` into a shared ES module consumed by **both** build-time SVG/PNG sheet generation and runtime `MapEngine` (`karty/_engine/map-engine.js`), making light museum parchment the **default** `MapEngine` theme while keeping the dark canvas as an explicit night-mode toggle (`?theme=dark`).
2. **Modularize `MapEngine` (`244 KB` → `<40 KB gz` core + lazy route plugins):** Split `ARCHAEOLOGY_REFERENCES` data, signature renderers (`water-split`, `sea-voyage`, etc.), and Abraham-specific caravan/ambient-audio hooks out of the core engine into explicit `hooks` + `layers` plugins (`ENGINE-CONTRACT-RETHINK.md`), enforcing `destroy()` listener hygiene and removing duplicated `avraam-app.js` dead weight after parity verification.
3. **Vector-Safe PDF & High-DPI Export (`atlas-export-sheet.js`):**
   - Per 2026 SVG-to-PDF tests ([`dev.to/createsun`](https://dev.to/createsun/keeping-svg-vectors-when-exporting-to-pdf-svg2pdf-vs-print-to-pdf-408d), [`dev.to/usman_basheers`](https://dev.to/usman_basheers/why-your-svg-to-pdf-export-rasterizes-and-how-to-stop-it-3603), [`typst/svg2pdf`](https://docs.rs/svg2pdf/latest/svg2pdf/)):
     - Isolate `feTurbulence` / `feGaussianBlur` filters (`#parchmentGrain`, `#paperTex`, `#goldSoft`) into `<g class="paper-fx">` and strip/disable them in `--pdf-vector` mode so routes, coastlines, and Cyrillic/Hebrew text remain 100% sharp vectors instead of rasterizing under Chromium `printToPDF`.
     - Pass `preferCSSPageSize: true` to Playwright `page.pdf()` when honoring `@page { size: ...; margin: 0 }`.
     - Embed or subset permitted OFL fonts (`Playfair Display` / `Cormorant Garamond` / `Noto Serif`) in standalone SVGs so cartouche titles do not overflow when rendered outside the web shell (`gb#2462` C2), and replace `non-scaling-stroke` with explicit scale-aware `stroke-width` during fixed-size 4× (`6144×3840`) rasterization (`gb#2462` C3).

---

## 5. Track C Boundary: Site Map Relation Compiler (`/map/`, `src/lib/relations/engine.mjs`)

`src/lib/relations/engine.mjs` (`v1.2.0`, schema v1) is a deterministic cross-content graph compiler linking site articles, series, and map slugs (`/map/`). It has **zero** spatial coordinates or SVG layout responsibilities.
- **Architectural rule:** Keep `relations/engine.mjs` strictly decoupled from `GenealogyEngine` and `MapEngine` rendering internals. Expose only stable canonical IDs (`mapSlug`, `placeId`, `personId`) so `/map/` links cleanly into `/karty/<slug>/?place=<id>` and `/rodosloviye/?person=<id>` without dragging content-graph logic into spatial canvas code.

---

## 6. Recommended Phased Execution Roadmap (For Product / Coordinator Lanes)

1. **Wave S1 — Data & Contract Locks (no visual risk):** Land/integrate `gb#2448` (coordinate-space authority), `gb#2454` (non-point runtime safety), `gb#2461` (`Enoch`/`Deborah` key overrides), `HO-V2-07` (`build.mjs` `offspring (?)` fix), and `saRankPreserving` in `scripts/atlas-labels.js`.
2. **Wave S2 — `GenealogyEngine` SVG-First Pilot (`/rodosloviye/` behind fallback toggle):** Wire `v2/publishable/*` + `gospel-sequences.json` + reviewed core etymologies into a single `<svg>` `d3-zoom` runtime rendering `REF04` L0 Spine+Clusters + `REF06`/`REF09`/Mt-Lk L1 archetypes + paired semantic HTML/SR table, retaining ReactFlow `GenealogyTree.tsx` as rollback until visual parity against `REF04`/`REF06`/`REF09` passes.
3. **Wave S3 — `MapEngine` + `SheetEngine` Convergence (`avraam` flagship first, then `ishod` & 8 placeholders):** Share one light-parchment SVG composer + `labels-<family>.json` + uncertainty corridor grammar + `.paper-fx` vector-PDF separation; validate via Playwright `pixelmatch` and keyboard/a11y gates before re-enabling any of the 8 `temporary-placeholder` maps.
4. **Wave S4 — Full L2 Genealogy (`3,056` persons) & New Atlas Cycles (`Kings/Prophets`, `Daniel`, `Jerusalem` plan):** Unlock only after `HO-V2-01..14` + `Research#672` regnal-synchronism resolutions and `base-geo` 2.0 (`levant` south / `mediterranean` / `urheimat`) pass editorial signoff.
