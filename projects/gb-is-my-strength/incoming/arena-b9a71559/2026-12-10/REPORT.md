# G09 layout libraries — bounded Dagre / d3-dag comparison

- **Date:** 2026-12-10
- **Agent branch:** `arena/b9a71559-auditrepo` (AuditRepo base `cfb7ff60f796b066618474b1385512efdbe4d34b`)
- **Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- **Disposition:** `EXPERIMENTAL`; no adoption recommendation.
- **Scope:** layout stage only, exact 154-person publishable projection. Product and Research were read-only. No Product change, Product-route browser acceptance, or implementation authorization is claimed; the separate PR #742 prototype recheck is recorded in §7.

## 1. Why this measurement is bounded

AuditRepo [PR #734](https://github.com/FedorMilovanov/AuditRepo/pull/734) is a strategic source inventory; its current report remains pinned to Product `87d00bc…`, earlier than the source read here. AuditRepo [PR #736](https://github.com/FedorMilovanov/AuditRepo/pull/736) already compares eight Dagre/ELK configurations and tests a separate generation-run model. This report adds only a current-source `d3-dag@2.0.0` comparison to that evidence; it does not repeat the model experiment or advocate its compressed candidate.

Adjacent [PR #742](https://github.com/FedorMilovanov/AuditRepo/pull/742) is open at the latest rechecked head `70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18`; its updated prototype, PDF/multi-zoom benchmark, and Track C/Shvatim audit were independently rechecked for this evidence refresh (§7). It cites external bundle measurements for **d3-dag 1.2.2**, a distinct prototype/version that is not a bundle-size or browser-performance measurement of the `d3-dag@2.0.0` variant benchmarked here. That lab is not the live Product route or owner visual acceptance.

The latest available owner comment on G09 [#2520](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7584903986) says to use the new reports as bounded input, not as a new writer assignment, and requires comparative/independent evidence before adopting performance or compression claims. This is one reproducible layout comparison, not visual acceptance and not a reason to create a parallel Product lane.

## 2. Current-source inputs and exactness

The harness replays the graph-construction policy of Product `src/components/genealogy/layout.ts` after calling the current `publishableAdapter.mjs`. It does **not** execute Product's React `buildLayout()` or render the page; it compares the layout libraries on the same ordered graph.

| Product input at `850a1ca…` | Git blob | SHA-256 checked by harness |
|---|---|---|
| `data/genealogy/v2/publishable/persons.json` | `18a746e0cec96f8f0d0f5468fc6fd23532900a65` | `573cca27f2ffce3f7f6c42561c6f6afcd68b2941a066cad4d38823753ed08022` |
| `data/genealogy/v2/publishable/relations.json` | `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9` | `544901b8afc6709ba0e872a5124b6bf8d6d9688f65e40b6cb0c91aecfaf8e8e2` |
| `src/components/genealogy/publishableAdapter.mjs` | `8c526e86892d7b946b3480aecca01f2d4b75ca9c` | `0d41cd7165f7e8261d7753fbd7743ab9014acbca7cbfe87ff2c1f0b070b3f93e` |
| `src/components/genealogy/layout.ts` | `0e268f6b7475adb5fa0863dfdb8e00295b035052` | `9f4b85049da779a706d70f07d6fab7a093c875ae6a64505c52f7754429f2a19d` |

Input facts: 154 curated persons; 181 total relations (170 parent, 10 spouse, 1 legal-parent); the current adapter materializes 170 parent edges for this layout. Spouse and legal-parent relations are not layout edges. Raw-only persons are not loaded. The benchmark leaves all source/evidence statuses unchanged and does not assess the truth of pending claims.

The Product lock at this anchor resolves `@dagrejs/dagre@3.1.3` (MIT; lock blob `74dee0bb6e74df3e2af171d352caa66518828ef9`). Candidate `d3-dag@2.0.0` is pinned in the adjacent npm lockfile (MIT; npm package integrity recorded there).

## 3. Method

- Same person order and parent-edge insertion order as Product `layout.ts`: primary parent first (Jesus through Mary), then other in-graph father/mother; all 154 nodes laid out before any view filtering.
- Same node dimensions (`172×112`) and graph options: `rankdir: TB`, `ranksep: 88`, `nodesep: 56`, `marginx: 80`, `marginy: 100`.
- Variants: current `@dagrejs/dagre@3.1.3`; `d3-dag@2.0.0` Dagre-compatible default (medium); d3-dag compatible `quality: fast`.
- Two independent Node processes, each four warmups and 31 measured samples per variant. Candidate order rotates round-robin. Timer surrounds only `layout()`; graph creation and browser rendering are excluded.
- Environment: Node `v22.22.3`, Linux x64. Installing d3-dag's dependency tree emits `EBADENGINE` for `quadprog@2.0.0` (`node >=24.x`) under this runtime, though installation and these measured modes completed.
- All node coordinates and edge route points were SHA-256 hashed. All three variants were deterministic across the 31 samples and both processes.

Metrics: distinct node-centre Y rows; node AABB overlaps; parent-direction violations; centre-to-centre straight-edge crossings (edge pairs sharing endpoints excluded); route-polyline crossings on returned points; route-vs-nonincident-node-box intrusions; node-content bounds and total centreline length. The crossing/intrusion measures are geometry proxies, not visual ratings.

## 4. Results

`median / p90` are milliseconds from each independent process. Bounds are the node-content AABB in world units; origins are shown where meaningful.

| Variant | Process 1 median / p90 ms | Process 2 median / p90 ms | Node-content bounds | Rows | Centre / route crossings | Edge→nonincident-node intrusions |
|---|---:|---:|---:|---:|---:|---:|
| Dagre 3.1.3 — current options | 55.38 / 74.92 | 46.29 / 63.32 | 5074×14912 at (80,100) | 75 | 33 / 25 | 19 |
| d3-dag default | 39.21 / 64.86 | 33.95 / 47.09 | 5644×14912 at (0,0) | 75 | 31 / 26 | 16 |
| d3-dag `quality: fast` | 5.14 / 8.53 | 5.63 / 8.89 | 3969.4×14912 at (0,0) | 75 | 37 / 35 | 21 |

All variants had **zero node AABB overlaps** and **zero backward-or-same-rank parent edges**. Total centreline length was 66,772.3 units for Dagre, 51,145.5 for d3-dag default, and 53,657.4 for fast. A smaller length is not, by itself, a visual-quality win.

Stable hashes of ordered node positions plus edge route points:

- Dagre 3.1.3: `bd85dcfb62992cacd5b4765156215cd99f6aee8cb723f7477ddf1f173a5783c3`
- d3-dag default: `686388efacb730cbf08d989058f5a4d7ad95d370da6c630481c600944be1d24b`
- d3-dag fast: `8151b0b1b935a2f8d77f7025e2d88ac7c62cf9ab75640c638554987d91385d24`

Raw sample arrays and source metadata are preserved in `evidence/run-01.json` and `evidence/run-02.json`.

## 5. Interpretation and limits

1. **No composition fix:** all layouts retain 75 distinct Y rows and the same vertical extent. The candidate changes placements and horizontal footprint; it does not change the long generation chain. This independently supports the model-level caution in #736 that a library swap alone does not remove the ribbon.
2. **No simple default-quality win:** d3-dag default has lower median layout time in both observed runs, slightly fewer centre-line crossings and intrusions, but one more routed crossing and an 11% wider node-content bbox. The sample p90s also vary by process. This is a narrow Node layout timing result, not an application or browser performance guarantee.
3. **Fast mode trades quality proxies for speed:** its median is about 8–9× lower in these runs, but centre/routed crossing counts and edge-node intrusions increase versus the current Dagre baseline. It remains a candidate mode, not a selected setting.
4. **Routes are not interchangeable visually:** Dagre returns three points per edge here (two line segments); d3-dag returns two points (one segment). Product's `GenealogyRoutedEdge` draws supplied points as an `M/L` polyline. A replacement would materially change visible routing and pointer geometry. No screenshot or browser comparison of these G09 layout-engine variants was performed.
5. **Margins need an adapter:** d3-dag 2.0.0's `DagreGraphConfig` declaration does not include `marginx/marginy`; those options do not shift its nodes. Its node-content origin is `(0,0)`, unlike Dagre's `(80,100)`. Bounds/extent handling must be explicitly reconciled if a future authorized experiment uses it.
6. **Runtime dependency caveat:** `quadprog@2.0.0` declares Node `>=24.x`; our Node 22 installation only warns, but target CI/runtime compatibility has not been verified. The Product's browser bundle size was not measured.

**Disposition: `EXPERIMENTAL` only.** ReactFlow/Dagre remain the current Product path; this report neither changes nor recommends changing it. Visual comparison against REF04/06/09, target-device profiling, and interaction/parity acceptance remain unperformed and belong to the authorized G09 delivery scope.

## 6. Reproduction

Use a clean local Product checkout at the exact source anchor. The script refuses inputs whose four checked SHA-256 values differ.

```bash
export PRODUCT_ROOT=/path/to/gb-is-my-strength
export BENCH_ROOT=/tmp/g09-layout-bench
mkdir -p "$BENCH_ROOT"
cp projects/gb-is-my-strength/incoming/arena-b9a71559/2026-12-10/artifacts/package.json \
   projects/gb-is-my-strength/incoming/arena-b9a71559/2026-12-10/artifacts/package-lock.json \
   "$BENCH_ROOT/"
npm ci --prefix "$BENCH_ROOT" --ignore-scripts --no-audit --no-fund

PRODUCT_ROOT="$PRODUCT_ROOT" BENCH_ROOT="$BENCH_ROOT" \
RESULT_PATH=/tmp/layout-run-01.json \
node projects/gb-is-my-strength/incoming/arena-b9a71559/2026-12-10/artifacts/layout-benchmark.mjs

# Run the command again in a new Node process with a second RESULT_PATH.
```

The npm engine warning under Node 22 is expected and described above; it is not suppressed. No package files or Product inputs are installed/modified in this AuditRepo package.

## 7. Read-only peer recheck — AuditRepo PR #742

The source-census and PFLP measurement rerun below was captured while [PR #742](https://github.com/FedorMilovanov/AuditRepo/pull/742) was open at `7c7a3c1bc06b9f298b176f71dffbc5c92bf60840`. PR #742 advanced first to `a29b9ab77e718745dd3e61b79bd216c108d28c34`, then to latest head `70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18`. The source-census measurement script was unchanged in those later commits. The latest commit changed the prototype builder, generated pages, and browser verifier; it also added the Track C/Shvatim source audit and refreshed the PDF benchmark output. I reran the latest builder, browser verifier, PDF/multi-zoom benchmark, and Track C/Shvatim audit at `70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18`, using the same read-only Product anchor. At the latest-head check, PR #742 remained open and both `validate` and `preflight` were green. I did not modify that branch or PR.

### Reproduced measurements and generated lab

I reran PR #742's [`measure_atlas_baselines.cjs`](https://github.com/FedorMilovanov/AuditRepo/blob/7c7a3c1bc06b9f298b176f71dffbc5c92bf60840/projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/measure_atlas_baselines.cjs) against a sparse, read-only Product checkout at the exact audited SHA `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`. The structural counts and all non-timing PFLP outputs matched the submitted JSON exactly: greedy `49 placed / 15 hidden`; unconstrained SA `56 / 8`; rank-preserving SA `55 / 9`, with `0` estimated rectangle overlaps. The rerun medians were `9.81 ms`, `114.22 ms`, and `124.56 ms`, versus the report's `12.95 ms`, `152.18 ms`, and `141.71 ms`. Counts reproduced; timing varied materially, so those single-run timings are not a device or production performance guarantee. The complete rerun is preserved in [`evidence/pr742-peer-rerun.json`](./evidence/pr742-peer-rerun.json).

At the earlier `7c7a3c1…` head, the PR's `build_lab.mjs` regenerated `index.html`, `genealogy-atlas.html`, and `cartography-atlas.html` byte-for-byte at that Product anchor (`6589e2b…`, `af6838e…`, and `51d95d…`). At latest head `70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18`, I repeated the deterministic build from the read-only Product checkout; all three generated Git blob IDs matched the current PR files: `6589e2b03ae4a7cacbbedace51c240cf3898ab6f`, `fd77d86af5a4620bf94c1e79e95cc536164cfd82`, and `5dc7bab63121bf5f8fefe946774a6d29d7dbe67b`, respectively. These checks establish static generation identity at the audited Product anchor, not runtime parity with Product.

### Latest-head Track C and Shvatim source audit

PR #742's latest commit adds `verify_track_c_and_shvatim.mjs` and its submitted JSON. I reran that script against the same detached, read-only Product checkout at `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`. Stable Track C fields and every Shvatim route field matched the submitted JSON; only the single observed compiler time differed (`12.69 ms` submitted vs `10.28 ms` in my rerun), which is not a repeatability or performance claim. The independent result has schema `1`, engine `1.2.0`, `61` nodes, `85` edges, `8` groups, `24` article panels, `0` orphans, and `0` errors. It reports `0` `map-of` edges, two explicit `karty` nodes (`karty` and `karty-avraam`) among `11` route directories, with `10` route slugs lacking a corresponding `karty-<slug>` node ID.

The exact `karty/shvatim/route.json` audit also matched: `66,843 B`, `publication.status: "temporary-placeholder"`, `13` regions, `18` places, `3` stages, and Manasseh split as `manasseh_w` / `manasseh_e`. The region label is `Наффтали`, while the place name is `Неффалим`. These are source-audit findings at the pinned Product anchor, not a Product change, route-ownership decision, or publication acceptance. Raw output, source-head identity, and field-by-field caveats are in [`evidence/pr742-track-c-shvatim-rerun.json`](./evidence/pr742-track-c-shvatim-rerun.json) and [`evidence/pr742-track-c-shvatim-rerun-output.json`](./evidence/pr742-track-c-shvatim-rerun-output.json); `node artifacts/assert-pr742-track-c-shvatim-rerun.mjs` checks saved evidence only.

### PFLP count boundary: raw baseline vs. corridor-only prototype

The `49 → 55` measurement is the existing `atlas-labels.js` point-label pipeline, which currently includes Pihahiroth: at the audited Product SHA, its place card is `type: camp`, rank `2`, has `placements.levant = (360,970)`, and `classifyPlaceExclusion()` returns `null`; the greedy payload emits a point label. The lab builder intentionally removes `pihahiroth` from the SA candidates and filters it from the rendered greedy labels while representing the site with three corridors. Consequently the interactive lab renders `48` greedy and `54` SA point labels, with the same `15 → 9` hidden count; the README explicitly distinguishes the `48` rendered non-corridor labels from the raw `49` baseline. This is a one-place scope reduction on both compared label sets, not a contradiction in the direction of the result. However, the builder's stdout summary (`greedyPlaced: 49`, `saPlaced: 54`) mixes raw and corridor-filtered counts; future consumers should use a like-for-like `48 → 54` comparison for the corridor-only prototype and keep `49 → 55` labeled as the raw `atlas-labels.js` experiment. Neither number is Product browser acceptance.

### Browser verifier coverage and current-head Chromium rerun

The current [`verify_lab.mjs`](https://github.com/FedorMilovanov/AuditRepo/blob/70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18/projects/gb-is-my-strength/prototype/spatial-atlas-lab/verify_lab.mjs) records SVG-mark counts, desktop screen-space label-box overlaps, corridor count, dossier-open behavior, the paper-filter toggle, new Shvatim region/cross-link behavior, and browser diagnostics. Its final `report.ok` predicate does **not** gate on every recorded field; it checks console/page/request errors, zero Pihahiroth point pins, three corridors, 13 Shvatim regions, the Shvatim cross-link, and `saCount > greedyCount`. The mobile pass resizes and captures screenshots but makes no mobile-specific overflow, keyboard, accessibility, or interaction assertions. I separately checked each field listed below; this does not convert the submitted verifier into full mobile, accessibility, or Product-route acceptance.

My earlier Playwright `1.65.2` launch attempt failed on missing `libnspr4.so` before I had followed the documented Debian 12 native-library setup. That was an incomplete attempt, not evidence that browser verification was blocked. I followed `references/ARENA_BROWSER_READINESS.md`: on Debian 12 / x86_64 I extracted the package's `al2023.tar.br` libraries under `/tmp/arena-browser/libs`, prepended `/tmp/arena-browser/libs/lib` to `LD_LIBRARY_PATH`, and created/exported a fresh job-owned `TMPDIR` before calling `Chromium.executablePath()`. I used the documented pinned fallback, `@sparticuz/chromium@153.0.0` with `playwright@1.64.1`; no system-wide libraries were installed.

The real smoke test passed with `browser.version() === "153.0.8010.0"`, title `Arena smoke`, text `Arena browser ready`, a captured screenshot, and clean browser close. I then ran the actual PR #742 verifier against files fetched from latest head `70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18`, at the read-only Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`. The latest-head builder regenerated all three HTML files with Git blob IDs matching the PR files. The raw rerun report also matches the PR's submitted `verify-report.json` blob. PR #742 remained open; `validate` and `preflight` passed.

| Area | Current-head Chromium observation |
|---|---|
| Genealogy desktop (`1440×900`) | SVG-mark counts: L0 `72`, tribes `94`, family `53`, gospels `136`, dual-tree `23`; each is below `1,500`; paired SR table has `80` rows. |
| SVG transitions | Supported; first tested transition `1` call / `1` ready / `0` skipped or errors. Jacob and Judah `<g>` anchors computed as `vt-anchor-jacob` and `vt-anchor-judah`; reduced-motion bypass observed; final probe `3 / 3 / 0`. |
| Cartography desktop (`1440×900`) | SA `54` point labels vs greedy `48`; `0` pairwise screen-space label-box intersections in the tested SA frame; `0` Pihahiroth point pins; `3` uncertainty corridors; corridor click opened the dossier; `.paper-fx` toggle hid the filter. New Shvatim check found `13` territory regions; clicking Judah exposed the expected genealogy cross-link. |
| Browser diagnostics | `0` console errors, `0` page errors, and `0` failed requests. |
| Latest PR #742 print/PDF and multi-zoom changes | Not covered by `verify_lab.mjs`; separately rechecked using the current-head benchmark and pypdf object scan described below. |
| Mobile captures (`390×844`) | Genealogy and cartography screenshots captured only; **no mobile-specific assertions** were made by the verifier. |

The raw verifier report, SHA-256-identified screenshots, setup metadata, exact current head, and separately gated assertion values are preserved in [`evidence/pr742-chromium-rerun.json`](./evidence/pr742-chromium-rerun.json) and [`evidence/pr742-chromium/`](./evidence/pr742-chromium/). `node artifacts/assert-pr742-chromium-rerun.mjs` checks the saved report, assertion values, screenshot hashes and dimensions; it does not launch a browser.

### PDF, multi-zoom and Maps benchmark rerun

I separately ran PR #742's [`bench_carto_pdf_and_multizoom.mjs`](https://github.com/FedorMilovanov/AuditRepo/blob/70a02c2c9655fef9ee9e6c2a83f9d1dbc92c7e18/projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/bench_carto_pdf_and_multizoom.mjs) from the exact latest PR head against the same read-only Product anchor, with the documented Chromium setup. All `mapsArchCheck` fields and zoom-tier counts matched the submitted JSON exactly. The 77 active non-corridor place-label candidate calculation (without Jerusalem-cluster suppression) returned `37/77` at 1×, `54/77` at 2×, and `77/77` at 4×. This is the benchmark's zoom-scaled candidate-count calculation, **not** a test of user-driven browser zoom or three actual viewport states.

| PDF mode | Submitted bytes | Peer rerun bytes | Delta | Helper `/Image` count | pypdf global `/Image` objects | pypdf `/SMask` entries |
|---|---:|---:|---:|---:|---:|---:|
| Paper-FX on | 23,467,047 | 23,467,022 | -25 | 16 | 16 | 15 |
| Vector mode, filters off | 929,655 | 929,454 | -201 | 0 | 0 | 8 |

The helper's ratio changed from `25.24×` submitted to `25.25×` in this rerun. A separate capture generated for parser inspection had byte lengths `23,466,988` and `929,472`, with the same pypdf object counts. The byte lengths vary across submitted, helper-rerun, and parser-capture PDFs; I do not treat them as deterministic, and I did not establish the cause. The independent `pypdf 7.3.1` scan resolved the current-head PDF cross-reference objects and found `16 → 0` `/Subtype /Image` objects, with zero object-read errors. Vector mode still contains `8` `/SMask` transparency-mask entries, so the supported claim is zero image objects—not zero mask resources. No pixel-level PDF-to-screen comparison was performed.

The submitted benchmark helper and raw rerun output, full submitted-vs-rerun values, pypdf observations, and PDF SHA-256 values are in [`evidence/pr742-pdf-multizoom-rerun.json`](./evidence/pr742-pdf-multizoom-rerun.json) and [`evidence/pr742-pdf-multizoom-rerun-output.json`](./evidence/pr742-pdf-multizoom-rerun-output.json). The two generated PDF binaries (about 24 MB combined) were kept under `/tmp` and not committed. `node artifacts/assert-pr742-pdf-multizoom-rerun.mjs` verifies the saved comparison and hash manifest; it does not launch Chromium or parse PDFs.

**Limits:** this is Chromium-only verification of PR #742's isolated prototype lab and benchmark helpers, not the live Product route, Product/owner visual acceptance, or the G09 Dagre/d3-dag comparison. Firefox, WebKit/Safari, physical devices, touch behavior, GPU rendering, mobile-specific layout/interaction, accessibility, interactive multi-zoom behavior, and PDF visual fidelity were not tested.

### Cited layout-size research: source boundaries

The cited [Sanoma PR #95](https://github.com/Sanoma-AI/sanoma/pull/95) reports a project graph chunk and timings from a discarded ELK spike; its surviving diff is documentation plus a routing test, not a reproducible benchmark harness. The cited [JS-modules PR #223](https://github.com/lfcfoundry/JS-modules/pull/223) changes README tables only, describes a Terser/gzip size method, and explicitly says speed/crossings were not measured there. I independently repacked the cited npm versions and reran Terser 5.51.2 plus normalized gzip: minified byte counts matched for `d3-dag@1.2.2`, `dagre@0.8.5`, and `elkjs@0.12.1`; normalized gzip outputs were each 5 bytes below the README figures (`42,110` vs `42,115`; `27,767` vs `27,772`; `439,736` vs `439,741`). Terser 5.51.2 failed on the published `d3-dag@2.0.0` IIFE (`Unicode reference out of bounds`); direct gzip of that artifact was `46,847` bytes, which is not a like-for-like re-minified or Product-bundle result. A standalone `@dagrejs/dagre@3.1.3` IIFE measured `16,298` gzip bytes under the same toolchain, also not an application bundle. Package versions and license metadata were checked. Detailed artifacts and limitations are in [`evidence/npm-layout-artifact-sizes.json`](./evidence/npm-layout-artifact-sizes.json). These package-specific measurements do not establish the Product route bundle size; do not merge them into local layout timings or treat them as an adoption decision.
