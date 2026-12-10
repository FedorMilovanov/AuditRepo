# G09 layout libraries — bounded Dagre / d3-dag comparison

- **Date:** 2026-12-10
- **Agent branch:** `arena/b9a71559-auditrepo` (AuditRepo base `cfb7ff60f796b066618474b1385512efdbe4d34b`)
- **Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- **Disposition:** `EXPERIMENTAL`; no adoption recommendation.
- **Scope:** layout stage only, exact 154-person publishable projection. Product and Research were read-only. No Product change, browser acceptance, or implementation authorization is claimed.

## 1. Why this measurement is bounded

AuditRepo [PR #734](https://github.com/FedorMilovanov/AuditRepo/pull/734) is a strategic source inventory; its current report remains pinned to Product `87d00bc…`, earlier than the source read here. AuditRepo [PR #736](https://github.com/FedorMilovanov/AuditRepo/pull/736) already compares eight Dagre/ELK configurations and tests a separate generation-run model. This report adds only a current-source `d3-dag@2.0.0` comparison to that evidence; it does not repeat the model experiment or advocate its compressed candidate.

A newer adjacent [PR #742](https://github.com/FedorMilovanov/AuditRepo/pull/742), head `7c7a3c1bc06b9f298b176f71dffbc5c92bf60840`, now includes a headless-Chromium AuditRepo lab and cites external bundle measurements for **d3-dag 1.2.2**. That is a distinct prototype/version and is not a bundle-size or browser-performance measurement of the `d3-dag@2.0.0` variant benchmarked here. The lab is also not the live Product route or owner visual acceptance.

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
4. **Routes are not interchangeable visually:** Dagre returns three points per edge here (two line segments); d3-dag returns two points (one segment). Product's `GenealogyRoutedEdge` draws supplied points as an `M/L` polyline. A replacement would materially change visible routing and pointer geometry. No screenshot or browser review was performed.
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

At recheck time, [PR #742](https://github.com/FedorMilovanov/AuditRepo/pull/742) was open at `7c7a3c1bc06b9f298b176f71dffbc5c92bf60840`; its `validate` and `preflight` checks were green. I did not modify that branch or PR.

### Reproduced measurements and generated lab

I reran PR #742's [`measure_atlas_baselines.cjs`](https://github.com/FedorMilovanov/AuditRepo/blob/7c7a3c1bc06b9f298b176f71dffbc5c92bf60840/projects/gb-is-my-strength/incoming/arena-f2bcb980/2026-12-10/evidence/measure_atlas_baselines.cjs) against a sparse, read-only Product checkout at the exact audited SHA `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`. The structural counts and all non-timing PFLP outputs matched the submitted JSON exactly: greedy `49 placed / 15 hidden`; unconstrained SA `56 / 8`; rank-preserving SA `55 / 9`, with `0` estimated rectangle overlaps. The rerun medians were `9.81 ms`, `114.22 ms`, and `124.56 ms`, versus the report's `12.95 ms`, `152.18 ms`, and `141.71 ms`. Counts reproduced; timing varied materially, so those single-run timings are not a device or production performance guarantee. The complete rerun is preserved in [`evidence/pr742-peer-rerun.json`](./evidence/pr742-peer-rerun.json).

The PR's `build_lab.mjs` also regenerated `index.html`, `genealogy-atlas.html`, and `cartography-atlas.html` byte-for-byte at that Product anchor: their generated Git blob hashes matched the PR files (`6589e2b…`, `af6838e…`, and `51d95d…`). This confirms deterministic static generation, not runtime parity with Product.

### PFLP count boundary: raw baseline vs. corridor-only prototype

The `49 → 55` measurement is the existing `atlas-labels.js` point-label pipeline, which currently includes Pihahiroth: at the audited Product SHA, its place card is `type: camp`, rank `2`, has `placements.levant = (360,970)`, and `classifyPlaceExclusion()` returns `null`; the greedy payload emits a point label. The lab builder intentionally removes `pihahiroth` from the SA candidates and filters it from the rendered greedy labels while representing the site with three corridors. Consequently the interactive lab renders `48` greedy and `54` SA point labels, with the same `15 → 9` hidden count; the README explicitly distinguishes the `48` rendered non-corridor labels from the raw `49` baseline. This is a one-place scope reduction on both compared label sets, not a contradiction in the direction of the result. However, the builder's stdout summary (`greedyPlaced: 49`, `saPlaced: 54`) mixes raw and corridor-filtered counts; future consumers should use a like-for-like `48 → 54` comparison for the corridor-only prototype and keep `49 → 55` labeled as the raw `atlas-labels.js` experiment. Neither number is Product browser acceptance.

### Browser verifier limits

The submitted [`verify_lab.mjs`](https://github.com/FedorMilovanov/AuditRepo/blob/7c7a3c1bc06b9f298b176f71dffbc5c92bf60840/projects/gb-is-my-strength/prototype/spatial-atlas-lab/verify_lab.mjs) records the SVG-mark cap, desktop label-box overlaps, corridor count, dossier-open result, and paper-filter toggle. Its final `report.ok` predicate does **not** gate on all those recorded fields; it checks console/page/request errors, zero Pihahiroth point pins, three corridors, and `saCount > greedyCount`. The mobile pass resizes and captures screenshots but makes no mobile-specific overflow, keyboard, or interaction assertions. The committed JSON contains the reported values and I visually inspected the committed screenshots, but this is not equivalent to a complete mobile/a11y or Product-route acceptance run.

I attempted an independent browser rerun with npm `@sparticuz/chromium@153.0.0` and Playwright `1.65.2`; Chromium could not launch because this sandbox lacks the system library `libnspr4.so`. This is an environment limitation, not a failure attributed to the lab. The browser check therefore remains independently unverified here.

### Cited layout-size research: source boundaries

The cited [Sanoma PR #95](https://github.com/Sanoma-AI/sanoma/pull/95) reports a project graph chunk and timings from a discarded ELK spike; its surviving diff is documentation plus a routing test, not a reproducible benchmark harness. The cited [JS-modules PR #223](https://github.com/lfcfoundry/JS-modules/pull/223) changes README tables only, describes a Terser/gzip size method, and explicitly says speed/crossings were not measured there. I independently repacked the cited npm versions and reran Terser 5.51.2 plus normalized gzip: minified byte counts matched for `d3-dag@1.2.2`, `dagre@0.8.5`, and `elkjs@0.12.1`; normalized gzip outputs were each 5 bytes below the README figures (`42,110` vs `42,115`; `27,767` vs `27,772`; `439,736` vs `439,741`). Terser 5.51.2 failed on the published `d3-dag@2.0.0` IIFE (`Unicode reference out of bounds`); direct gzip of that artifact was `46,847` bytes, which is not a like-for-like re-minified or Product-bundle result. A standalone `@dagrejs/dagre@3.1.3` IIFE measured `16,298` gzip bytes under the same toolchain, also not an application bundle. Package versions and license metadata were checked. Detailed artifacts and limitations are in [`evidence/npm-layout-artifact-sizes.json`](./evidence/npm-layout-artifact-sizes.json). These package-specific measurements do not establish the Product route bundle size; do not merge them into local layout timings or treat them as an adoption decision.
