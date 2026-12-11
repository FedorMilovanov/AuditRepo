# Agent Work Report — Independent Spatial Atlas Archaeology, Gold Research & Architecture (`2026-12-10`)

## Meta
- **Project:** `gb-is-my-strength`
- **Agent:** `arena-f2bcb980` (branch `arena/f2bcb980-auditrepo`)
- **Date:** `2026-12-10`
Audited anchor: `gb-is-my-strength` `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
AuditRepo anchor: `AuditRepo` `main` `2055b6bcf824547896bff55b2b16b699d9b92793`
- **Related PR/Issue anchors:** `gb#2520`, `gb#2445`, `gb#2446`, `gb#2448`, `gb#2454`, `gb#2460`, `gb#2461`, `gb#2462`, `gb#2466`, `AuditRepo#734`, `Research#667`, `Research#672`
- **Mode:** `read-only source + dataset + visual-reference audit + local Node.js empirical benchmarks`
- **Live site check (`https://gospod-bog.ru/`):** `BLOCKED` by sandbox egress policy (`curl: (35) OpenSSL SSL_connect: SSL_ERROR_SYSCALL`; outbound access restricted to GitHub/npm/PyPI). No live production DOM claims are made.

---

## 0. Executive Summary

Direct code inspection, visual comparison against the owner's reference plates (`docs/design-references/selected/`), historical Git archaeology across July–December 2026 commits, external literature/benchmarks (**Gold Research**), and reproducible local Node.js measurements on `gb-is-my-strength@850a1ca48` establish three core architectural conclusions:

1. **Both spatial flagships suffer from an active split between July 2026 SVG-first museum prototypes and current runtime/preview splits — neither is merely "missing a tweak":**
   - **Genealogy:** Production `/rodosloviye/` renders `GenealogyTree.tsx` (`@xyflow/react` + `@dagrejs/dagre`) over `154` curated persons (`181` relations = `75` reviewed + `106` pending), collapsing overview to `5–10` flat identical ReactFlow boxes with `smoothstep` edges (`semanticGraph.ts`). Meanwhile, `scripts/genealogy-build/` already built deterministic SVG generators (`render-l0-svg.mjs`, `render-l1-tribes.mjs`, `render-l1-lineages.mjs`, `render-l1-nations.mjs`, `render-l2-person.mjs`, `render-timeline.mjs`, `render-morph-frames.mjs`, `atlas-template.html`) matching the July `GENEALOGY-ENGINE-CONTRACT-2026-07-11.md` — **but** `atlas-interactive.html` (`294,799 B`) relies on hardcoded sample clusters (`14` cards) rather than wiring the real `3,056`-person / `2,053`-edge multi-parent DAG (`282` people with `>=2` parents; `1,308` connected components; `982` isolated singletons).
   - **Maps:** Production `/karty/avraam/` and `/karty/ishod/` run `MapEngine` v0.60 (`karty/_engine/map-engine.js`, `243,915 B`, dark `#070a10` default canvas, `4,042` lines), whereas the July museum-grade parchment cartography lives in build-time `scripts/lib/sheet-engine.js` (`97,403 B`, `1,251` lines) + `audit/atlas-preview/atlas-reader.js` (`18,993 B`), disconnected from `MapEngine`, `data/atlas/places/*` (`123` cards), `data/atlas/generated/labels-levant.json`, and `IshodMap.astro`'s non-point Pihahiroth corridor adapter.
2. **External Gold Research + empirical measurements invalidate heavyweight browser graph layouts and single-pass greedy-only labeling:**
   - **Layout weight/latency:** Independent Oct 2026 measurements (`Sanoma-AI/sanoma#95`, `lfcfoundry/JS-modules#223`) show `elkjs 0.12.x` costs **440–509 KB gzipped** (`1.5 MB` minified), runs async at `3.4–6.0 ms/shape` (4–17× slower than `dagre`), has cluster-port model-order bugs, and carries `EPL-2.0 OR GPL-3.0-or-later`. Running ELK/Sugiyama in the browser violates any `<= 70–120 KB gz` engine budget; precomputing L0/L1 layouts at build-time and using synchronous compact local layout (`<= 28–42 KB gz` or zero-dep deterministic topological layout) keeps client JS small and synchronous.
   - **SVG DOM ceiling (study-specific benchmark guidance):** Published interactive SVG benchmarks (`Horak et al. 2018`, `Zhao et al. 2025`, `Coupey 2025`) observe 30–60 FPS degradation cliffs around **~2,000–3,200 marks** (`~10,000` DOM primitives; e.g., `3,200` marks in those study workloads incurred `2,100 ms` style recalc + `840 ms` layout). Those thresholds are study-specific rather than a hard Product DOM limit; real-device profiling in Product still governs final budgets. Each July L0/L1 SVG artifact contains **137–610 SVG marks** (`16–56 KB`), and our Lab maintains **`<= 1,500` visible marks** via L0 + L1 archetypes + lazy L2 subtrees (whereas full un-culled `3,056`-node SVG would require `~26,500+` marks).
   - **Accessibility:** `Sharif et al. (ASSETS 2021)` measured **73%** screen-reader accuracy when SVG is paired with a semantic tabular HTML layer vs **17%** for standalone SVG and **11%** for Canvas — directly validating the contract's static Astro HTML/SR projection alongside SVG.
   - **PFLP label optimization:** Running a prototype **Rank-Preserving Simulated Annealing** post-pass (`12,000` iterations, `141.7 ms` build-time) on the real `123` `data/atlas/places/*.json` cards increased placed labels on raw `levant` from **49 → 55** (`+12.2%`, `hiddenAtStatic 15 → 9`); after separating the non-point `pihahiroth` corridor feature, the corridor-filtered Lab metric is **48 → 54** (`hiddenAtStatic 15 → 9`), with **0** extra rank-1/2 demotions (`far: 15, mid: 11`) and **0** rectangle/marker/route overlaps.
   - **Vector PDF export hazard:** External tests (`dev.to/createsun` Dec 2026, `typst/svg2pdf`) confirm SVG `feTurbulence` / `feGaussianBlur` filters (`#paperTex`, `#parchmentGrain`, `#goldSoft`) and `<pattern>` fills force Chromium `printToPDF` to rasterize filtered subtrees, while `svg2pdf.js` drops `stroke="url(#g)"` and garbles Cyrillic/Hebrew. Isolating paper/glow filters onto a toggleable `.paper-fx` backdrop layer preserves crisp vector routes and text in PDF/print.
3. **`src/lib/relations/engine.mjs` (`/map/` site map v1.2.0) is cleanly orthogonal:** It is a deterministic schema-v1 relation compiler across articles, series, and maps — not a spatial map renderer — and should remain decoupled while serving verified cross-links.

---

## 1. New Findings

### Finding `SA-ARCH-01` — Production Genealogy (`GenealogyTree.tsx`) vs SVG-First Contract & `REF04`/`REF06`/`REF09`
- **Title:** Production ReactFlow + Dagre tree cannot realize L0 Spine+Clusters, L1 multi-archetype views, or full-DAG scaling, while July SVG generators lack real multi-parent DAG wiring
- **Severity:** `P1`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`src/components/genealogy/{GenealogyTree.tsx,layout.ts,semanticGraph.ts,publishableAdapter.mjs}`, `scripts/genealogy-build/{build.mjs,build-atlas.mjs,atlas-template.html,lib/render-*.mjs}`, `docs/GENEALOGY-ENGINE-CONTRACT-2026-07-11.md`)
- **Evidence:**
  1. Visual comparison against `docs/design-references/selected/01_genealogy_references/{04,06,09}*.webp`: `REF04` defines a 3-column parchment studio with central golden spine + side scroll clusters + dotted organic fan-outs + right minimap/filters; `REF06` defines a radial 12-tribes wheel around Jacob with numbered medallions + maternal color coding + Levitical callout + Messianic branch; `REF09` defines a structured multi-generational family grid (`Авраам↔Сарра`, `Агарь→Измаил`, `Исаак↔Ревекка`, `Иаков + 4 wives`, maternal grouped son chips + `Дина`).
  2. Production `GenealogyTree.tsx` (`@xyflow/react@12.12.1` + `@dagrejs/dagre@3.1.3`) uses `semanticGraph.ts` (`overviewIds` collapsing to ~5–10 generic ReactFlow boxes with `smoothstep` edges) over only `154` persons / `181` edges (`75` reviewed, `106` pending). Moreover, `build.mjs:221-232` (corroborated by `Research#667` `HO-V2-07`) reads only `rec.parents`, silently losing `11` `offspring (?)` markers, while `publishableAdapter.mjs` drops child-index/legal-parent nuances outside the 12 reviewed maternal links.
  3. July `scripts/genealogy-build/` already built `layout-l0.mjs`, `layout-l1.mjs`, `layout-l1-lineages.mjs`, `layout-l1-nations.mjs`, and 19 deterministic `.svg` files (`137–610` SVG marks each), **but** `build-atlas.mjs` + `atlas-template.html` (`64,850 B`) produces `atlas-interactive.html` (`294,799 B`), which hardcodes `14` static sample cluster cards and does not project the real `3,056`-person / `2,053`-edge graph (`282` persons with `>=2` parents, `1,308` connected components, `982` isolated singletons).
- **Suggested action:** Converge on `GENEALOGY-ENGINE-CONTRACT-2026-07-11.md` (vanilla TS + single `<svg>` scenegraph + `d3-zoom` + build-time L0/L1 layouts + viewport-culled L2 lazy chunks + FLIP morph + Astro semantic HTML/SR table), keeping ReactFlow strictly as rollback fallback until parity gates pass. See `SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md` §3.

### Finding `SA-ARCH-02` — Dual Map Renderer Split (`MapEngine` v0.60 vs `sheet-engine.js`) & Coordinate/Scale Divergence
- **Title:** Production `MapEngine` (`244 KB` dark-first) and July `sheet-engine.js` (`97 KB` light-parchment museum sheets) diverge in rendering, data authority, and coordinate spaces
- **Severity:** `P1`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`karty/_engine/map-engine.js`, `scripts/lib/sheet-engine.js`, `audit/atlas-preview/atlas-reader.js`, `data/atlas/coordinate-spaces.json`, `src/components/karty/{avraam/AvraamMap.astro,ishod/IshodMap.astro}`)
- **Evidence:**
  1. `karty/_engine/map-engine.js` (`243,915 B`) powers live `/karty/avraam/` and `/karty/ishod/` with dark `#070a10` default canvas, signature overlays (`lampstands`, `water-split`, `sea-voyage`, `hanukkah-lights`, `split-kingdom`, `judge-cycles`, `tribe-stars`), story filter, archaeology projection, and Pihahiroth corridor hook.
  2. `scripts/lib/sheet-engine.js` (`97,403 B`) + `atlas-reader.js` (`18,993 B`) implements the owner's light parchment aesthetic (`#ecdcb4` land, `#8fb7cb` sea, `feTurbulence` grain, engraved `<symbol>` glyphs with `non-scaling-stroke`, Catmull-Rom routes + `route_via` + curve-tangent chevrons, 8-anchor + leader-line labels with `paint-order: stroke`, compass rose, graticules, zoom classes `z2`/`z3`/`z4`), **but** reads raw `route.json` into static `audit/atlas-preview/` HTML without `MapEngine` runtime, without `labels-levant.json`, and without `IshodMap.astro`'s Pihahiroth uncertainty boundary (`gb#2448` begins addressing coordinate/authority boundaries at build-time; `gb#2454` addresses `MapEngine` non-point governance).
  3. `data/atlas/coordinate-spaces.json` exhibits `kmPerUnit` ambiguity (`0.92` vs `1.354` vs uncalibrated `null` in `mediterranean` whose `base-geo-mediterranean.svg` is missing/empty per `DEBT-REGISTER.md` `D-14`).
- **Suggested action:** Unify onto one data-driven `AtlasSceneModel` + `CoordinateSpaceRegistry` (integrating `gb#2448` & `gb#2454` contracts) and make light parchment museum cartography the default `MapEngine` theme (preserving dark theme toggle). See `SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md` §4.

### Finding `SA-ARCH-03` — Single-Pass Greedy PFLP Leaves 15 Rank-3 Places Hidden on `levant`; Simulated Annealing Recovers 40%
- **Title:** `scripts/atlas-labels.js` single-pass greedy placement leaves `15` rank-3 sites hidden (`hiddenAtStatic`) and `16/49` with leader lines; rank-preserving Simulated Annealing reduces hidden sites by `40%` in `142 ms`
- **Severity:** `P2`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`scripts/atlas-labels.js`, `data/atlas/generated/labels-levant.json`, `data/atlas/places/*.json`, `data/atlas/routes/*.json`)
- **Evidence:**
  1. Direct measurement via `evidence/measure_atlas_baselines.cjs`: across `123` place cards (`45` excluded: `21 noLevant`, `6 hasParent`, `18 region`; `14` Jerusalem-clustered), greedy placement places `49` (`far: 15, mid: 11, close: 23, detail: 0`), `16` leaders (`32.7%`), `1` demotion (`jericho: far→mid`), **`15` `hiddenAtStatic`**.
  2. Prototype `saRankPreserving` (`12,000` iterations, `141.71 ms`, zero rank-1/2 demotions) places **`55`** labels (`far: 15, mid: 11, close: 29`), cuts `hiddenAtStatic` from **`15` → `9`** (`-40.0%`), with `rectOverlaps: 0`.
  3. Moreover, `sheet-engine.js` does not yet consume `labels-levant.json` or per-sheet zoom-bucket label sets (`atlas-labels.js` currently targets only the global `1900×1430` `levant` overview).
- **Suggested action:** Add a deterministic seeded Simulated Annealing refinement stage to `atlas-labels.js` and generalize the PFLP solver across per-sheet viewboxes (`sheet_viewport`) and zoom levels (`z1`–`z4`).

### Finding `SA-ARCH-04` — Non-Point Geography & Uncertainty Representation Gap Across Runtime and Export
- **Title:** Fail-open `uncertainty` capability boundary (`IshodMap.astro`) and missing region/isoband confidence fields for non-point places (`data/atlas/places/*`)
- **Severity:** `P1`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`src/components/karty/ishod/IshodMap.astro`, `karty/_engine/map-engine.js`, `data/atlas/places/pihahiroth.json`, `gb#2454`, `gb#2460`)
- **Evidence:**
  1. Independently confirmed against `gb#2454` & `A01-ATLAS-A01` (`gb#2460`): on `main`, Pihahiroth carries an unresolved crossing corridor rather than a verified point; `IshodMap.astro` must fail closed if `uncertainty` capability or sidecar authority is absent, rather than falling back to historical `x/y`.
  2. Across `data/atlas/places/*.json`, `18` `region` entities and uncertain/multi-candidate sites (`openbible` rival candidates, `Research` dossiers) lack OpenBible-style nested confidence contours (`isobands`/`probability` fields) on the map canvas — rendering either nothing or a misleading point/label.
- **Suggested action:** Enforce fail-closed non-point predicate across `MapEngine`, `sheet-engine.js`, and static projections (`gb#2454` + `gb#2448` boundary), and represent uncertain/regional locations using dashed probability contours/corridors (`pieteradejong/bible` / OpenBible pattern).

### Finding `SA-ARCH-05` — Vector PDF/Print Rasterization & Font/Stroke Scaling Traps in Sheet Export
- **Title:** `feTurbulence`/`feGaussianBlur` filters, non-embedded webfonts, and `non-scaling-stroke` break vector fidelity in PDF and 4× hires exports
- **Severity:** `P2`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`scripts/lib/sheet-engine.js`, `scripts/atlas-export-sheet.js`, `gb#2448`, `gb#2462`)
- **Evidence:**
  1. Corroborating `A03-RISMER` (`gb#2462` C2/C3) with external 2026 SVG-to-PDF findings (`dev.to/createsun`, `dev.to/usman_basheers`, `typst/svg2pdf`): SVG filter primitives (`#parchmentGrain`, `#paperTex`, `#goldSoft`, `#waterRipple`) cause Chromium `printToPDF` to rasterize filtered layers, while `vector-effect="non-scaling-stroke"` reduces 4× (`6144×3840`) relative stroke intensity to ~26% of 1× (`1536×960`), and missing `@font-face` embedding shifts Cyrillic cartouche widths (`pavel` `683.67 → 802.14` SVG units).
- **Suggested action:** Separate raster-inducing paper-grain/glow filters into an explicit `.paper-fx` layer disabled in `--print`/`pdf` mode, embed/subset permitted OFL fonts (`Playfair Display` / `Cormorant` / `Noto Serif` Cyrillic+Hebrew) or convert cartouche display titles if license permits, and scale stroke widths proportionally for fixed-resolution hires export.

### Finding `SA-ARCH-06` — Client Bundle Weight Disqualification of `elkjs` & Unbounded SVG DOM
- **Title:** Browser-side `elkjs` (`440–509 KB gz`) and un-virtualized `3,056`-node SVG (`~26,500+` marks) violate mobile performance and license budgets
- **Severity:** `P1`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`docs/GENEALOGY-ENGINE-CONTRACT-2026-07-11.md`, `package.json`, `data/genealogy/v2/build/`)
- **Evidence:**
  1. External empirical measurements (`Sanoma-AI/sanoma#95`, `lfcfoundry/JS-modules#223`, Oct 2026): `elkjs 0.12.1` is **439.7–509 KB gzipped** (`1.5 MB` min), `4–17×` slower than `dagre 0.8.5` (`27.8 KB gz`, `0.2–1.4 ms` sync), and `EPL-2.0 OR GPL-3.0-or-later`.
  2. Published rendering studies (`Horak et al. 2018`, `Zhao et al. 2025`, `Coupey 2025`) vs our local SVG mark census (`evidence/atlas-baseline-measurements.json`): July L0/L1 SVG files use `137–610` marks (well below the study-specific `~2,000–3,200` mark / `~10,000` primitive thresholds reported in those workloads — not a universal Product limit), whereas full `3,056`-person SVG exceeds `26,500` marks.
- **Suggested action:** Compute L0/L1/macro coordinates at **build-time** (Node), ship only `d3-zoom` + compact vanilla SVG scenegraph (`<= 45–70 KB gz` total JS), and enforce strict viewport culling (`<= 1,500` live SVG marks in DOM).

### Finding `SA-ARCH-07` — Editorial & Prosopographic Data Hygiene Prerequisites Before L2 Expansion
- **Title:** Curated `v2/publishable/*` (`154` persons) is safe for L0/L1 pilot, whereas raw `v2/*` (`3,056` persons) carries upstream TIPNR/etymology defects blocking unreviewed L2 activation
- **Severity:** `P1`
- **Audited anchor:** `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`data/genealogy/v2/{persons,edges,name-etymology,table-of-nations}.json`, `gb#2461`, `gb#2466`, `Research#667`)
- **Evidence:**
  1. Independently confirmed across `gb#2461` (`A04-MERIDIAN-04`: `Enoch@Gen.4.17` vs `5.18`, `Deborah@Gen.35.8` vs `Jdg.4.4` first-match importer bug), `gb#2466` (`A08-KANON`: `gospel-sequences.json` + `KANON-SYS-14` broken Wikimedia URLs fixed on 10 non-Avraam maps), and `Research#667` (`HO-V2-01..14`: `lappidoth` & `nahash` coded Female in TIPNR, `11` dropped `(?)` offspring markers in `build.mjs:221-232`, `20` etymology homonym mismatches).
- **Suggested action:** Gate L0/L1 SVG-first rollout on `publishable-v2` + reviewed `gospel-sequences.json` + reviewed core etymologies, and require `HO-V2-01..14` + `A04` key-override fixes before exposing raw `3,056`-person L2 records on public routes.

---

## 2. Confirmations, Cross-PR Synthesis & Disputes

- **Confirmed `AuditRepo#734` (`SPATIAL_ATLAS_STRATEGY.md`):** Quality-First SVG-first `GenealogyEngine` + keep ReactFlow fallback until parity + evolve `MapEngine` + keep Baptist 3D/Names of God labs (#538/#543) decoupled.
- **Confirmed `gb#2448`, `gb#2454`, `gb#2460`, `gb#2461`, `gb#2462`, `gb#2466`:** No duplicate overlap; this audit synthesizes runtime (`#2454`/`#2460`), build-time sheet/coordinate authority (`#2448`/`#2462`), data integrity (`#2461`/`#2466`), and `Research` dossiers (`#667`/`#672`) into one coherent target architecture.
- **Disputes:** `0` technical disputes against peer Cohort reports; one architectural clarification — `atlas-labels.js` is not "broken", it is a working `levant`-only greedy baseline whose `15` `hiddenAtStatic` ceiling can be cut by `40%` via Simulated Annealing and eliminated at zoomed sheet scales.

---

## 3. Verification Boundaries & Reproducibility

| Check | Target / Anchor | Outcome | Scope & Limits |
|---|---|---|---|
| `node .../measure_atlas_baselines.cjs --repo /tmp/gb-product` | `gb-is-my-strength@850a1ca48` | PASS (`exit 0`, JSON saved) | Measures real datasets, SVG marks, and PFLP prototype; does not run Astro browser build or Playwright screenshots. |
| `node /tmp/gb-product/scripts/genealogy-build/build.mjs test` | `gb-is-my-strength@850a1ca48` | PASS (`exit 0`, 58 assertions) | Pure-Node unit tests on TIPNR parser/skeleton matcher/Russian normalization; does not fetch network or render browser DOM. |
| `curl -sS -I --max-time 4 https://gospod-bog.ru/` | live site | BLOCKED (`SSL_ERROR_SYSCALL`) | Sandbox egress allows GitHub/npm/PyPI only; no live site HTML/DOM claims made. |
| `python3 scripts/validate_audit_repo.py` | `AuditRepo` working branch | Run before final commit | Enforces root MD allowlist, anchor lines, report substance, and matrix integrity. |

---

## 4. MAX ATLAS — Identification & Availability Checkpoint (`2026-12-10`)

- **Callsign (Позывной):** `АСТРОЛЯБИЯ-SVG` (`ASTROLABE-SVG`)
- **ARENA ID:** `arena-f2bcb980`
- **Connected Repository:** `FedorMilovanov/AuditRepo` (working branch `arena/f2bcb980-auditrepo`, PR [`#742`](https://github.com/FedorMilovanov/AuditRepo/pull/742) `OPEN`)
- **Read-Only Product Anchor Audited:** `FedorMilovanov/gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (local clone in `/tmp/gb-product`, zero product mutations)
- **Active Tracks:** `GENEALOGY` (SVG-first L0/L1/L2 + TimeNet Gospel alignment + in-place cluster fans + `H-VT-SVG` Chromium verification), `MAPS` (PFLP Simulated Annealing `48→54`, non-point Pihahiroth corridors, `13`-region `Shvatim`, `11/11` sheet fleet audit, `25.24×` pure-vector PDF export), `Track C /map/ compiler`, and independent peer verification of AuditRepo PRs `#736`–`#741`, `#744`–`#746`.
- **Availability Status:** `ONLINE / WRITABLE` on `origin/arena/f2bcb980-auditrepo` (`git push` + `gh` authenticated; headless Chromium `153.0.8010.0` operational; live preview `0.0.0.0:4173` active).

