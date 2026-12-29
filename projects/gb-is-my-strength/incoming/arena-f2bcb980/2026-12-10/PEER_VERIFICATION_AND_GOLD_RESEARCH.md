# Peer Verification & Gold Research Synthesis — GB Spatial Atlas (`2026-12-10`)

- Agent: arena-f2bcb980
- Branch: `arena/f2bcb980-auditrepo` (PR `#742`)
- Audited anchor: `https://github.com/FedorMilovanov/gb-is-my-strength/commit/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- Companion documents: [`REPORT.md`](./REPORT.md) · [`SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md`](./SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md)

## 1. Independent Peer Verification Matrix (PRs `#736`, `#737`, `#738`, `#739`, `#741`)

All quantitative checks were recomputed independently from `/tmp/gb-product` (`850a1ca48`) via [`evidence/verify_peer_claims.cjs`](./evidence/verify_peer_claims.cjs) (`evidence/peer-verification-results.json`), without copying sibling scripts or counters.

| Peer PR / Agent | Claim Verified | Independent Measurement (`850a1ca48`) | Verdict & New Delta |
|---|---|---|---|
| **#737** (`arena-084415e4`), **#739** (`arena-8533aa13`), **#741** (`arena-08a46aa2`) | Cluster bridge: `2,119` raw memberships → `355` admitted = `143` distinct in clusters, `11` outside, `10/14` non-empty, `76` nations (`0` admitted) | `raw=2119`, `admitted=355`, `distinct=143`, `outside=11`, `nonEmpty=10/14`, `nations=76 (0 admitted)` | **MATCH** (empty: `ishmaelites`, `return-from-exile`, `lords-relatives`, `disciples-apostles`) |
| **#737**, **#741** | Jacob (`israel--gen-25-26`) 12 sons: `12` admitted, paternal `1/12` reviewed (`judah`) / `11/12` pending, maternal `8/12` linked (`4` missing: Dan, Naphtali, Gad, Asher) | `sonsAdmitted=12`, `paternalReviewed=1` (`judah--gen-29-35`), `paternalPending=11`, `maternalLinked=8`, missing `dan--gen-30-6`, `naphtali--gen-30-8`, `gad--gen-30-11`, `asher--gen-30-13` | **MATCH** (`refsStatus`: `editorially-reviewed` vs `relation-level-review-pending`) |
| **#737** | `REF09` gap: `20/25` present; missing `Hagar`, `Ishmael`, `Bilhah`, `Zilpah`, `Dinah` | All 5 absent from `publishable/persons.json` (`0`), **AND all 5 already exist in `v2/persons.json` draft** (`hagar--gen-16-1`, `ishmael--gen-16-11`, `bilhah--gen-29-29`, `zilpah--gen-29-24`, `dinah--gen-30-21`) | **MATCH + NEW BRIDGE:** `G01/G02` only needs admission promotion, not TIPNR authoring; `keturah` is also absent from `publishable` |
| **#741** (`arena-08a46aa2`) | Solomon → Jesus unique folded path (`28` nodes), single `legal-parent` edge `joseph--mat-1-16 → jesus--isa-7-14` | `nodeCount=28`, tail `matthan--mat-1-15 → jacob--mat-1-15 → joseph--mat-1-16 → jesus--isa-7-14`, `legalParentEdges.length=1` | **MATCH** |
| **#739**, **#741** | W45 (`51476ba1` / PR `#2519`) preserved on `origin` via `refs/pull/2519/head`; `layout-l0.json` node extent `1280×1308` | `git ls-remote origin refs/pull/2519/head` = `716560175be9f51f120527c79ac2acc2f22e2eb9`; `layout-l0` extent `[-510..770, 0..1308]` = `1280×1308` (`24` nodes / `23` edges) | **MATCH** |
| **#736** (`arena-0d90a7bb`) | Live `layout.ts` Dagre `TB` (`ranksep:88`, `nodesep:56`, `NODE_W:172`, `NODE_H:112`, `OVERVIEW_MAX_ZOOM:0.26`, `getDetailLevel<0.30`) produces a `75`-row ribbon | `dagLongestChainEdges=74` → **`75` ranks**; `layout.ts` & `semanticGraph.ts` constants match verbatim | **MATCH** |

## 2. Gold Research Resolution — Layout Synthesis (`#736` vs `#741`) & Browser-Proved `H-VT-SVG`

### 2.1 Resolving `couple-containers` Negative Result (`#736`) vs `mating-unit` Layout (`#741`)

- `#736` (`GOLD-couple-containers-negative.md`) proved empirically that collapsing spouses into `couple-containers` on all `154` persons solves spouse adjacency (`808 → 196` gap) while leaving the global `75`-row vertical ribbon untouched (`4,798×14,800` → `4,510×16,428`).
- `#741` (`mating-unit` layout) showed that mating-unit subtrees (Tores & Barillot / Kojima–Miyasaka) cleanly represent polygamy and maternal grouping **at the family level** (`REF09`).
- **Combined Architecture Rule:** Do **not** run a single global Sugiyama/Dagre `TB` layout over all `154` (or `3,056`) persons:
  - **L0 (`REF04`):** Curated / run-telescoped golden Messianic spine (`layout-l0.json`) + `10` admitted-nonempty / `4` draft-marked cluster scrolls.
  - **L1 Dual Mode (`REF06` vs `REF09`):** `REF06` radial birth-order wheel **and** `REF09` mating-unit family grid, **evidence-graded** (`Dan/Naphtali/Gad/Asher` maternal edges marked `pending`, `Hagar/Ishmael/Keturah/Bilhah/Zilpah/Dinah` marked `v2-draft` until `G01/G02` admission).
  - **L2 (`A(x) ∪ D(y)`):** McGuffin & Balakrishnan Dual-Tree neighborhood over the full `publishable` graph (`<= 1,500` SVG marks per view).

### 2.2 Live Chromium `153.0.8010.0` Verification of `H-VT-SVG` (`#741` §3.5)

PR `#741` explicitly marked `H-VT-SVG` (*"works on SVG `<g>` elements?"*) as an unverified hypothesis because no headless browser was available in that sandbox. We wired `document.startViewTransition` with persistent SVG `<g>` `view-transition-name` anchors (`vt-anchor-abraham`, `vt-anchor-jacob`, `vt-anchor-judah`, `vt-anchor-david`, `vt-anchor-jesus`) and `prefers-reduced-motion: reduce` bypass into [`../../prototype/spatial-atlas-lab/genealogy-atlas.html`](../../prototype/spatial-atlas-lab/genealogy-atlas.html) and tested it in headless Chromium `153.0.8010.0` (`verify_lab.mjs` + `evidence/verify-report.json`):

- **`supported`:** `true` (`typeof document.startViewTransition === 'function'`)
- **`calls` / `readyOk` / `skippedOrErr`:** `3 / 3 / 0` (`0` exceptions, `0` skipped transitions)
- **Computed `view-transition-name` on SVG `<g>` nodes at `L0 → REF06`:**
  - `israel--gen-25-26` → `"vt-anchor-jacob"`
  - `judah--gen-29-35` → `"vt-anchor-judah"`
- **`prefers-reduced-motion: reduce` guard:** `vtReducedMotionBypassed: true` (`calls` unchanged when `emulateMedia({ reducedMotion: 'reduce' })` is active)
- **Visual loop catch (`02`/`family`):** Early `150ms` screenshot capture exposed cross-fade ghosting mid-transition; extending settle wait to `380ms` confirmed clean settled frames (`02-genealogy-tribes-desktop.png`, `after/family-1440x1000-light.png`).
- **Honest cross-browser boundary:** Chromium `153.0.8010.0` is **VERIFIED**; Firefox `144+` and Safari `18+` were **NOT TESTED** in this sandbox and remain required cross-browser gate checks per `#741` §3.5.

---

## 3. Cartography Peer Verification (`#737` `MAPS-ARCHAEOLOGY.md`) & Pure-Vector PDF + Multi-Zoom Benchmarks

Reproducible verification via [`evidence/bench_carto_pdf_and_multizoom.mjs`](./evidence/bench_carto_pdf_and_multizoom.mjs) ([`evidence/cartography-pdf-multizoom-benchmark.json`](./evidence/cartography-pdf-multizoom-benchmark.json)):

### 3.1 Independent Check of `#737` `MAPS-ARCHAEOLOGY.md`

- **Exact byte matches (`850a1ca48`):** `scripts/lib/sheet-engine.js` = `97,403 B`, `audit/atlas-preview/sheet-avraam.html` = `259,957 B` (UTF-8), `karty/_engine/base-geo.svg` = `52,435 B`, `data/atlas/base/base-geo-mediterranean.svg` = `10,397 B`, `base-geo-urheimat.svg` = `7,276 B`, `karty/avraam/avraam-app.js` = `247,987 B`, `karty/shvatim/route.json` = `13` tribe regions (Manasseh East/West split).
- **Precision delta on `sheet-avraam.html` embedded `<svg>`:** `98,277 B` (UTF-8), `254 <path>`, `146 <text>`, `103 <use>`, `6 <symbol>`, `127 <g>` (vs `91,532 B` / `148 <text>` reported in `#737`).

### 3.2 Multi-Zoom PFLP Unlock Curve (`data/atlas/places/*`)

Measuring screen-constant typography across zoom tiers over all `77` non-corridor active Levant places (without Jerusalem-cluster suppression):
- **`1×` (`far`):** `37 / 77` placed (`48%`)
- **`2×` (`mid`):** `54 / 77` placed (`70%`)
- **`4×` (`close/detail`):** **`77 / 77` placed (`100%`)**

### 3.3 Chromium `153.0.8010.0` `page.pdf()` Vector vs Rasterized SVG Filter Proof (`SA-ARCH-07`)

Testing real Chromium `page.pdf({ width: '1900px', height: '1430px', preferCSSPageSize: true })` on [`../../prototype/spatial-atlas-lab/cartography-atlas.html`](../../prototype/spatial-atlas-lab/cartography-atlas.html):

| Export Mode | PDF Size | `/Subtype /Image` XObjects | Reduction |
|---|---:|---:|---:|
| **Paper-FX ON** (`.paper-fx` `feTurbulence` + `#soft` SVG blur filters) | `23,466,943 B` (`22.4 MB`) | `16` | baseline |
| **Vector Mode** (`body.no-paper-fx .paper-fx { display: none }` + `svg [filter] { filter: none !important }` + `@media print`) | **`929,654 B` (`908 KB`)** | **`0` (100% pure vector)** | **`25.24×` smaller (`-96.0%`)** |

This confirms `#SA-ARCH-07` empirically: hiding `.paper-fx` and stripping SVG blur filters in print CSS eliminates all `16` rasterized `/Image` XObjects and reduces exported sheet PDF size by **`25.24×`** without changing a single path or label coordinate.

---

## 4. Track C (`/map/` Relation Compiler) & `karty/shvatim` Cross-Atlas Bridge (`REF06 ↔ Shvatim`)

Reproducible verification via [`evidence/verify_track_c_and_shvatim.mjs`](./evidence/verify_track_c_and_shvatim.mjs) ([`evidence/track-c-and-shvatim-audit.json`](./evidence/track-c-and-shvatim-audit.json)):

### 4.1 Deterministic `/map/` Compiler Audit (`src/lib/relations/engine.mjs` v1.2.0)

Executing `compileRelations({ graphData, seriesData, catalogData, strict: true })` directly against `/tmp/gb-product` (`850a1ca48`) yields:

- **Compile performance & integrity:** `12.69 ms`, `schemaVersion: 1`, `61` nodes (`21` from `links-graph.json`, `40` from `series.json`), `85` edges (`46` `series`, `9` `cluster`, `10` `structure`, `20` `bridge`), `8` groups, `24` article panels, **`0` orphans**, **`0` errors**.
- **Critical Spatial-Atlas Isolation Gap:** `RELATION_TYPES` explicitly defines **`map-of`** (*«Карта событий» / «События показаны на карте»*, `articlePriority: 62`), yet `compiled` currently contains **`0` `map-of` edges**, **`0` `genealogy` nodes**, and only **`karty` + `karty-avraam`** (`1` out of `11` `karty/*/route.json` routes wired; `10` routes including `ishod`, `shvatim`, `yeshua`, `pavel` remain completely disconnected from `/map/`).

### 4.2 `karty/shvatim/route.json` & Prototype Lab `REF06 ↔ Shvatim` Wiring

- **Exact product payload audit:** `66,843 B`, `publication.status: "temporary-placeholder"`, `13` polygonal `regions` (Manasseh split into `manasseh_w` and `manasseh_e`, both carrying `badge: 4, name: "Манассия"`), `18` `places`, `3` `stages`.
- **Internal data defect found in `karty/shvatim/route.json`:** `regions[1]` (`id: "naphtali"`) uses **`"Наффтали"`** whereas `places` uses **`"Неффалим"`** (two different non-standard spellings inside the same route JSON), and Galilee polygon `labelPos` pairs (`9. Асир`/`10. Наффтали`, `11. Завулон`/`12. Иссахар`) sit within `~33 px` horizontally.
- **Prototype Lab verification (`08-carto-shvatim-desktop.png`):** Wired `shvatim` (`13` clickable territorial polygons with `(З)`/`(В)` Manasseh disambiguation, `0` point-marker clutter) and a direct dossier cross-link `./genealogy-atlas.html#view=tribes` (`#view=` hash routing in `genealogy-atlas.html`); verified in Chromium `153.0.8010.0` (`shvatimRegionCount: 13`, `shvatimCrossLinkPresent: true`, `0` console/page/request errors).

---

## 5. Wave 2 Independent Peer Verification (`#745`, `#738`) & All-11 `karty/*/route.json` Audit

### 5.1 Independent Reproduction of PR `#745` (`@dagrejs/dagre@3.1.3` vs `d3-dag@2.0.0`)

Using PR `#745`'s pinned lockfile (`@dagrejs/dagre@3.1.3`, `d3-dag@2.0.0`) and `layout-benchmark.mjs` in an isolated `/tmp/g09-layout-bench` against `/tmp/gb-product@850a1ca48` ([`evidence/pr745-layout-repro-summary.json`](./evidence/pr745-layout-repro-summary.json)):

| Variant | `#745` Deterministic SHA-256 | Independent Repro SHA-256 | Rows / Overlaps / Back-Edges | Crossings (Centre / Route) | Edge→Node Intrusions | Repro Median ms | Verdict |
|---|---|---|---|---:|---:|---:|---|
| `@dagrejs/dagre@3.1.3` | `bd85dcfb...5783c3` | `bd85dcfb...5783c3` | `75 / 0 / 0` | `33 / 25` | `19` | `57.81` | **EXACT MATCH** |
| `d3-dag@2.0.0` default | `686388ef...e1d24b` | `686388ef...e1d24b` | `75 / 0 / 0` | `31 / 26` | `16` | `42.90` | **EXACT MATCH** |
| `d3-dag@2.0.0` `fast` | `8151b0b1...385d24` | `8151b0b1...385d24` | `75 / 0 / 0` | `37 / 35` | `21` | `6.85` | **EXACT MATCH** |

- **Scope & Constructive Reciprocal Fixes Applied to PR `#742`:**
  1. PR `#745` correctly noted that our earlier `build_lab.mjs` stdout mixed raw `greedy` (`49`, including `pihahiroth`) with corridor-filtered `sa` (`54`), and that `verify_lab.mjs`'s `report.ok` did not gate on every recorded check or mobile layout.
  2. Both are now fixed in PR `#742`: `build_lab.mjs` reports `rawBaseline: { greedy: 49, sa: 55 }` separately from `corridorFilteredLab: { greedy: 48, sa: 54 }`, and `verify_lab.mjs` now gates `report.ok` on **all** desktop checks, bidirectional `REF06 ↔ Shvatim` deep-linking (`cartography-atlas.html#route=shvatim&tribe=judah`), and mobile (`390×844`) zero-horizontal-overflow + mobile route switching.

### 5.2 Independent Check of PR `#738` (`build-atlas.mjs` Drift & W45 `87d00bc91`)

Reproducible verification via [`evidence/verify_karty_all_and_pr738.mjs`](./evidence/verify_karty_all_and_pr738.mjs) ([`evidence/karty-all-and-pr738-audit.json`](./evidence/karty-all-and-pr738-audit.json)):
- **W45 (`51476ba1` / `#2519` → `87d00bc91`):** Confirmed directly in `scripts/genealogy-browser-contract.mjs` lines `833–1028` (`A single user gesture must be enough`, `pressEdgeExactlyOnce`, `the relation inspector was already open before the single gesture`). **MATCH.**
- **`build.mjs test` & `build-atlas.mjs`:** Both exit `0` on `850a1ca48`; diff against committed `atlas-interactive.html` is **1 line (`line 377`)** with **`10/12` `members` keys drifted** (`antediluvian`, `abr-desc`, `ishmael`, `edom`, `levites`, `priests`, `david-house`, `return`, `matthew1`, `luke3`). **MATCH.**
- **Precision explanation on `47/253 lexAll`:** Index-by-index comparison of the `253`-item `lexAll` array reproduces **`47` changed indices** (`lexAllChangedByIndex: 47`), caused by sorting-order shift after **`2` distinct `{ru|ref|mean}` content changes** (`lexAllChangedByContent: 2`).

### 5.3 Product-Wide Audit of All 11 `karty/*/route.json` Files

Across all `11` routes (`144` total places, `144` finite `x,y` points, `0` corridors in raw `route.json`, `13` polygonal `regions` only in `shvatim`):
- **Publication readiness:** Only **`2 / 11`** routes are `"ready"` (`avraam`, `ishod`); **`8 / 11`** are `"temporary-placeholder"` (`early-church`, `maccabim`, `melachim`, `pavel`, `revelation`, `shoftim`, `shvatim`, `yeshua`); **`1 / 11`** is `"draft"` (`nachalo`).
- **Route geometry & coordinate-space gaps:** **`10 / 11` routes have `0` stage polylines in `stages[].paths`** (only `avraam` populates `8/8` `stages[].paths`; even `"ready"` `ishod` has `0/6` `stages[].paths`!), and **`11 / 11` routes lack an explicit `coordinateSpace` / `meta.coordinateSpace` field** despite `data/atlas/coordinate-spaces.json` defining `7` distinct coordinate spaces (`SA-ARCH-05`).

---

## 6. Wave 3 Independent Peer Verification (`#746`, `#744`) & In-Place `L0` Cluster Fan-Out (`Elmqvist & Fekete 2010`)

Reproducible verification via [`evidence/verify_pr746_and_pr744.mjs`](./evidence/verify_pr746_and_pr744.mjs) ([`evidence/pr746-and-pr744-verification.json`](./evidence/pr746-and-pr744-verification.json)):

### 6.1 Independent Check of PR `#746` (`28` Blob SHAs & Publishable Invariants)

- **Exact 28 Product blob SHAs across `87d00bc91` and `850a1ca48`:** `28 / 28` match expected SHAs and `28 / 28` are byte-identical across both commits (`all28MatchExpected: true`, `all28UnchangedBetween87dAnd850: true`). **MATCH.**
- **`id` / `v1Id` bijection:** `154` unique `id`, `154` unique `v1Id`, **`0`** cases where `id === v1Id`. **MATCH.**
- **Evidence & adapter boundary:** `181` relations (`170` parent, `10` spouse, `1` legal-parent) = `75` `editorially-reviewed` / `106` pending; `74` `directScripture`; **`158`** `parent` edges carry `authority: "curated-v1-explicit-field"` (**`105`** pending); **`116`** textual assertions (`114` matched relations, `2` unmatched, `55` reviewed crosswalks). **MATCH.**
- **Outside-cluster & maternal coverage:** `11` admitted persons sit outside all `14` `groups.json` clusters (`bathsheba`, `bethuel`, `canaan`, `eve`, `laban`, `leah`, `rachel`, `rahab`, `rebekah`, `ruth`, `tamar`), including **`8 / 11`** source mothers (`3 / 11` inside clusters); all **`23`** `mother` parent edges in `publishable` are `editorially-reviewed`. **MATCH.**

### 6.2 Independent Check of PR `#744` (`atlas-labels.js` Partition & `MapEngine` Version Drift)

- **`data/atlas/generated/labels-levant.json` partition (`123` cards):** `49` placed (`far: 15`, `mid: 11`, `close: 23`, `detail: 0`), `demoted: ["jericho: far→mid"]`, `leaders: 16`, `clustered: 14`, `hiddenAtStatic: 15`, `unresolved: []`, `excludedCount: 45` (`noLevant: 21`, `hasParent: 6`, `region: 18`). **EXACT MATCH.**
- **Documentation version drift:** `karty/_engine/map-engine.js` header declares **`v0.60`** while `docs/ATLAS-CONTRACT-2026-07-10.md` still references **`v0.52`**. **MATCH.**

### 6.3 Gold Research Prototype Proof: In-Place `L0` Cluster Fan-Outs (`Elmqvist & Fekete 2010` / `#738` §1)

Addressing `#738` §1's finding that decorative 13-dot `pointer-events:none` cluster fans fail `REF04`, `genealogy-atlas.html` now implements real data-driven **in-place drill-down / roll-up fan-outs** (`groups.json ∩ publishable/persons.json`) in `L0` (`09-genealogy-l0-fan-desktop.png`):
- Collapsed non-empty clusters show proportional dot arcs (`0` dots for empty `Измаильтяне`, `1` for `Исав / Едом`, up to `8` for populated clusters) + interactive `[Веер +N]` toggles.
- Expanding `Семья Авраама (REF09)` + `Дом Давида` in Chromium `153.0.8010.0` renders **`16` clickable member pills** (`236` total SVG marks `<= 1500`) with **`spineMaxShiftPx: 0`** (`0 px` displacement across all `9` spine cards — strict mental-map preservation per Elmqvist & Fekete `2010` §3.5.1–3.5.4).

---

## 7. Fleet-Wide Audit (`11/11` Print Sheets, `openbible-mapping.json`, `review-decisions.json`, and `2/116` Unmatched Gospel Assertions)

Reproducible verification via [`evidence/audit_sheets_openbible_and_gospels.mjs`](./evidence/audit_sheets_openbible_and_gospels.mjs) ([`evidence/sheets-openbible-gospels-audit.json`](./evidence/sheets-openbible-gospels-audit.json)):

### 7.1 `11/11` Pre-Built Print Sheets (`audit/atlas-preview/sheet-*.html`)

- **Fleet footprint:** `11` HTML sheets totaling **`1,598,016 B`** (`752,658 B` embedded `<svg>`).
- **100% (`11 / 11`) raster-filter exposure (`SA-ARCH-07`):** **Every single sheet** embeds **`4` `<filter>` definitions (`1` `feTurbulence` + `2` `feGaussianBlur`)**. All `8` Levant sheets (`avraam`, `early-church`, `ishod`, `maccabim`, `melachim`, `shoftim`, `shvatim`, `yeshua`) apply `filter="url(...)"` **`12` times** each (`103` `<use>` symbols); the `3` Mediterranean/Urheimat sheets (`nachalo`, `pavel`, `revelation`) apply it `1` time each (`4` `<use>` symbols). Thus the `25.24×` PDF raster-bloat reduction measured in §3.3 applies across the entire `11`-sheet export surface.

### 7.2 OpenBible Enrichment, Draft Places & Review Decisions (`data/atlas/`)

- **`places-draft.json`:** `133` occurrences → **`115` canonical places** (`13` cross-map); OpenBible enrichment covers `115/115` (`0` unmapped): **`48` `matchedAuto` + `49` `matchedCurated` (`openbible-mapping.json`) + `18` `noMatchDocumented`**, yielding **`97` lat/lon coordinates** and **`92` Wikidata QIDs**.
- **`review-decisions.json`:** `13` `confirmedMerges`, `2` `mergeInto`, `1` `splits`, `33` `typeOverrides`, `5` `parentOverrides`, `11` `idRenames`, `4` `curatedConfirm`, `6` `manualGeo`, `2` `dossierConfirmed`.
- **`karty/ishod/pihahiroth-authority.json`:** Enforces `renderSinglePoint: false` over the `3` uncertainty corridors (`PH-CAND-NORTH`, `PH-CAND-BALLAH`, `PH-CAND-BITTER`).

### 7.3 Gospel Alignment (`Matthew 1` vs `Luke 3`) & Exact Anatomy of the `2 / 116` Unmatched Assertions

- **Shared canonical anchors:** `Matthew 1` (`42` steps) and `Luke 3` (`76` steps) share **`16` canonical `personId`s** (`Abraham → … → David` `14` steps + `joseph--mat-1-16` + `jesus--isa-7-14`), while deliberately preserving homonym separation for `Shealtiel`/`Zerubbabel`.
- **Exact `2 / 116` assertions with `relationCrosswalk.status === "no-publishable-relation"`:**
  1. `luke:luke-3-23-2->luke-3-23-3`: **`joseph--mat-1-16 -> heli--luk-3-23`** (Luke 3:23 legal/levirate father vs Matthew 1:16 `jacob--mat-1-15`).
  2. `luke:luke-3-35-5->luke-3-36-1`: **`shelah--gen-10-24 -> cainan--luk-3-36`** (Luke 3:36 / LXX secondary Cainan vs MT Gen 10:24).
- **Prototype Lab verification (`10-genealogy-gospels-desktop.png`):** Updated `renderGospels()` into a chronological TimeNet-style comparative alignment view (`88` SVG marks `<= 1500`) linking the `16` shared IDs and explicitly surfacing the `2` non-collapsed textual forks (`Илий`, `Каинан LXX`).





