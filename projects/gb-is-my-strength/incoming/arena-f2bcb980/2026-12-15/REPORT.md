# State Alignment Report (`2026-12-15`): ASTRO W13, `GB main@03a4b61` / `#2570`, and `spatial-atlas-lab` Updates

## Summary

Since our `2026-12-10` audit baseline (`43fc2d9af` / `850a1ca48`), both **ASTRO's cartography track** and **Product (`gb-is-my-strength`)** advanced substantially across ASTRO `W13` (`GB#2557` / `AuditRepo#759`), `GB main@03a4b61` (`#2549`, `#2568`), and `GB#2570` (`7ba33bc54272821165d614f5f61c11851e9d298b`). This report documents the verified `2026-12-15` reality and the corresponding updates applied to `render-core/` and `spatial-atlas-lab/`.

## Findings

| ID | Scope | Verified State (`2026-12-15`) | Alignment Action |
|---|---|---|---|
| `SA-ALIGN-01` | ASTRO `W13` (`/karty/avraam/`) | Live Chromium `153.0.8010.0` verified `edition: "W13"`, `mapState: "ready"`, `771` marks, `25` visible decluttered labels (`0` overlaps), `8` styles `A–H` (`H · Графит`), `#compare`/`#collection` (`19` cards)/`#cross`, `0` console/page/network errors, `5`-page PDF (`166 KB`, `9` `/Image` XObjects) | Added live `Авраам W13 (ASTRO · 22 места)` switcher & `geometryPending` / `ane-core-study` metadata to `spatial-atlas-lab` (`build_lab.mjs`, `cartography-atlas.html`, `verify_lab.mjs`) |
| `SA-ALIGN-02` | `GB#2570` (`MapEngine 0.61.0`, `atlas-effective-route.js`, `coordinate-spaces.json`) | `18` contract scripts pass on `7ba33bc54`; `resolveEffectiveRoute` splits `ishod` at `breakAfter: "etham"` (`6` corridor tags); active spaces `levant 0.92`, `urheimat 0.854`, `mediterranean null` | Integrated `atlas-effective-route.js`, `coordinate-spaces.json`, and `MapEngine 0.61.0` directly into `build_lab.mjs` & `cartography-atlas.html` HUD |
| `SA-ALIGN-03` | `karty/shvatim/route.json` & non-`avraam` routes | `karty/shvatim/route.json` still has `"Наффтали"` in `regions` vs `"Неффалим"` in `places`; `10/11` routes outside `avraam` still have `0` `stages[].paths` (`8/11` `temporary-placeholder`, `1/11` `draft`) | Retained explicit normalization & status table in `REPORT.md` + `evidence/w13-and-pr2570-audit.json` |
| `SA-ALIGN-04` | `render-core` (`L0` fans & `L0 → person` overview preservation) | Removed collapsed decorative `fan-stub` lines and count-only `<circle>` dots per `MAX ATLAS #7632682495` (`l0Marks: 202`, `l0CollapsedFanStubs: 0`, `l0CollapsedDots: 0`) and verified direct L0 node selection preserves overview & minimap per `#7643626499` | Updated `render-core/sceneBuilder.ts`, `render-core.test.mjs`, `verify_lab.mjs`, and `evidence/after/l0-*.png` |

## 1. Detailed Verification Summary

Since our `2026-12-10` audit baseline (`43fc2d9af` / `850a1ca48`), both **ASTRO's cartography track** and **Product (`gb-is-my-strength`)** advanced substantially:

1. **ASTRO `W13` (`GB#2557` `488b13aea`, `AuditRepo#759` `32005e310`, integrated in `GB#2570` `7ba33bc54`):**
   - Replaces the legacy `/karty/avraam/` runtime with the `public/karty/avraam/atlas-w13/` package (`33` SHA-256-locked assets in `integrity.json`, Mapzen/USGS/NOAA relief WebP tiles, `8` artwork palettes `A · Рельеф`–`H · Графит` defaulting to `H · Графит`, `22` places = `19` route + `3` context `babylon` / `mari` / `paran-region`, `8` stages with `geometryPending: true` and empty speculative `paths: []`, `5` story chips, `38` photos, `19` museum cards, and WGS84 cross-section `#cross`).
   - Verified live in headless Chromium `153.0.8010.0` (`evidence/w13-and-pr2570-audit.json`): `edition: "W13"`, `mapState: "ready"`, `771` SVG marks (`<= 1,500`), `25` visible decluttered labels with **`0` screen overlaps**, `#compare` / `#collection` (`19` cards) / `#cross` working cleanly, `0` console/page/request errors across `1440×1010`, `390×844` (`overflowX: false`, horizontal-scroll story bar clipping `Война царей` / `Акеда` inside its scrollable strip), and `844×390` (`overflowX: false`, `stageH: 317`), plus a `166,126 B` `5`-page print PDF (`9` `/Image` XObjects).
   - Meanwhile, `AuditRepo#759` (`pr759-inspect`) continues ASTRO's `prototype/atlas-avraam/` documentation/asset progression up through `W15` (`W06`–`W13.md`, `originals.json`, `margins.js`, `words.py`, `release/gb{320..1440}.png`).

2. **`gb-is-my-strength` `main@03a4b61` & `#2570` (`7ba33bc54`):**
   - `main@03a4b61` landed `#2549` (`genealogy-g09-spatial-model-contract.mjs`, currently asserting G09 `ABSENT` on `main` until `GB#2536` lands) and `#2568` (`map-engine-version-sync-contract.mjs` + `genealogy-g01-g02-composition-contract.mjs`, verifying `154` persons / `181` relations).
   - `#2570` (`7ba33bc54`) upgraded `karty/_engine/map-engine.js` from `v0.60` to **`0.61.0`** (`6/6` consumers synced), governed `sheet-engine.js` + `atlas-effective-route.js` (**`resolveEffectiveRoute` splits `ishod` at `breakAfter: "etham"`** rather than `pihahiroth` stage pinning and renders `6` corridor tags across `3` non-point corridors), published `data/atlas/coordinate-spaces.json` (`levant: 0.92 approximate`, `urheimat: 0.854 approximate`, `mediterranean: null uncalibrated`, plus `4` planned spaces), and passed `18` map/genealogy contract scripts (`atlas-data-check` 123 places / 144 occurrences, `atlas-inventory` 8/8, `export-transaction` 31/31, `sheet-input` 19 negative / 13 region / 10 regionless, `map-engine-p0-regression-test`, `map-capabilities`, `copy-integrity`, `verse-quotes`, `primary-source-facts`, `scientific-variants`, `structure-chronology`, `reference-bounds`, `photo-integrity`, `validate-map-routes`).
   - **Note on `#2570` remote checks:** `48` checks passed and `6` were pending while `guard` failed on stale synthetic merge refs and `AvraamMap.astro` / `avraam-reference-baseline.mjs` active-file collisions.

## 2. Deltas Still Remaining in `GB#2570` (`7ba33bc54`) vs `2026-12-10` Findings

| Area | `2026-12-10` Baseline | Observed on `2026-12-15` (`#2570`) | Status |
|---|---|---|---|
| `avraam` edition & runtime | Legacy `base.svg` + `v0.60` | **ASTRO `W13`** (`H · Графит`, Mapzen/USGS/NOAA WebP, `771` marks, `0` visible overlaps, `0` JS errors) | **Resolved in `#2557` / `#2570`** |
| `MapEngine` version sync | `v0.60` unpinned | **`0.61.0`** locked across `6` consumers by `#2568` contract | **Resolved on `main` / `#2570`** |
| `sheet-engine.js` + `ishod` | Direct `renderSheet()` | Governed by **`resolveEffectiveRoute()`** (`breakAfter: "etham"`, `6` corridor tags) | **Resolved in `#2570`** |
| `coordinate-spaces.json` | Absent (`0.92` everywhere) | **Present** (`levant 0.92`, `urheimat 0.854`, `mediterranean null`); inline `karty/*/route.json` still omit `coordinateSpace` | **Partially resolved (governed externally)** |
| `karty/shvatim/route.json` | `"Наффтали"` vs `"Неффалим"` | Still `"Наффтали"` in `regions` vs `"Неффалим"` in `places` | **Open data spelling drift** |
| Non-`avraam` `route.json` paths | `0` `stages[].paths` on `10/11` maps | Still `0` `stages[].paths` outside `avraam` (`validate-map-routes` notes `8/11` `temporary-placeholder`, `1/11` `draft`) | **Open on non-`avraam` sheets** |
| `GB#2536` (`TACTILE` G09 UI) | Open (`8d09404dd`) | Still open; `main` enforces `ABSENT` state via `#2549` | **Open** |

## 3. Updates Applied to `arena-f2bcb980` Deliverables

1. **`render-core/sceneBuilder.ts` & `render-core/render-core.test.mjs`:**
   - Removed collapsed decorative `fan-stub` lines and count-only `<circle>` dots from `buildL0OverviewScene()` per `MAX ATLAS #7632682495` review (`l0Marks` dropped cleanly from `330+` to `202` with `l0CollapsedFanStubs: 0` and `l0CollapsedDots: 0`), preserving honest `[Веер · N]` progressive expansion into `personId`-backed `fan-pill` nodes.
2. **`spatial-atlas-lab/build_lab.mjs`, `cartography-atlas.html`, `index.html`, `README.md`:**
   - Added automatic ingestion of `docs/atlas/avraam-edition.json`, `public/karty/avraam/atlas-w13/route-*.json` (flat `integrity.json` lookup), `data/atlas/coordinate-spaces.json` (`active` spaces: `levant 0.92`, `urheimat 0.854`, `mediterranean null`), `karty/_engine/map-engine.js` (`0.61.0`), and `scripts/lib/atlas-effective-route.js` (`resolveEffectiveRoute` for `ishod` `breakAfter: "etham"`).
   - Added a live **`Авраам W13 (ASTRO · 22 места)`** view alongside **`Авраам LEGACY (SA PFLP)`**, rendering W13's `18` finite point markers (`16` route + `2` context `babylon`/`mari`; `4` non-point macro/region records excluded), `8` `geometryPending` stages, `38`-photo / `5`-story / `8`-palette metadata, and `ane-core-study: uncalibrated` HUD.
3. **`spatial-atlas-lab/verify_lab.mjs`:**
   - Added Chromium `153.0.8010.0` gates for `l0CollapsedFanStubs === 0`, `l0CollapsedDots === 0`, **`l0DirectPersonPreservesOverview === true`** (confirming direct L0 node selection preserves overview & minimap per `MAX ATLAS #7643626499`), and `w13Check` (`18` point markers / `2` context markers / `8` stages / `MapEngine 0.61.0`). All checks pass with `report.ok === true` and `0` console/page/request errors.
