# Wave 6 — Deep Verification of Atlas `PR #2623` (`775d5a86`) & Live Patch Verification for `PR #2614` / `PR #2622`

- **Date:** `2026-12-29`
- **Callsign:** `АСТРОЛЯБИЯ-SVG` (`ASTROLABE-SVG`)
- **Upstream Targets Audited:**
  - `FedorMilovanov/gb-is-my-strength` `PR #2623` (`arena/b7e9221c-gb-is-my-strength` @ `775d5a8620e582a58056238cc5602b55d24660d9`)
  - `FedorMilovanov/gb-is-my-strength` `PR #2614` (`6b8048347`) — Patch `04` verified via live `git apply` + behavioral check
  - `FedorMilovanov/gb-is-my-strength` `PR #2622` (`f8daa4e08`) — Patch `05` verified via live `git apply` + `note-registry.mjs` execution
- **Executable Harness & Evidence:**
  - `projects/gb-is-my-strength/verification/2026-12-29-wave6-pr2623-atlas-reliability-and-patch-verification/audit_wave6_pr2623_and_patches.mjs`
  - `projects/gb-is-my-strength/verification/2026-12-29-wave6-pr2623-atlas-reliability-and-patch-verification/evidence/wave6-pr2623-audit.json`
  - `projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/04-pr2614-relative-stop-legal-parent-and-l0-bridge.patch`
  - `projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/05-pr2622-note-registry-unique-doves.patch`

---

## 1. Executive Summary

1. **`PR #2623` («Atlas reliability package + reconcile 10 stale Levant placements») strengthens static consistency, but still fails its own `atlas-gate.js` on `6/11` maps and leaves four structural blind spots.**
   - All **11** standalone invariant/consistency/freshness/inventory checks in `PR #2623` pass (`127/127` route↔place consistency, `113` hard + `14` soft invariants, `43` marker-pile pairs, `11/11` inventory parity, `123` places / `144` occurrences).
   - However, running `node scripts/atlas-gate.js <slug>` across all 11 maps passes only **`5/11`** (`avraam`, `ishod`, `nachalo`, `pavel`, `revelation`) and **exits `1` (red `G2`) on `6/11` maps** (`early-church`, `maccabim`, `melachim`, `shoftim`, `shvatim`, `yeshua`), driven by `marker↔marker` collisions (`43` reported by `atlas-label-audit.js`, `45` pairs under `18` SVG units, `27` `dot-overlap` under `9.6` units).
   - Beyond the red `G2` gates, Wave 6 surfaced **4 concrete architectural gaps** in `#2623`:
     1) **Zero-offset unseparated pairs marked `INTENTIONAL`:** `4` close pairs (`melachim`: `shechem_kings × samaria` `d=10.63`, `megiddo_kings × jezreel` `d=15.52`; `shoftim`: `timnah × sorek` `d=8.06` dot-overlap; `yeshua`: `nazareth × nain` `d=10.30`) have no `labelAnchor`, no `leader`, and zero `labelOffset`, yet pass `atlas-marker-pile-audit.mjs --check`.
     2) **`1:1` SVG audit vs `declutterPlaceLabels()` screen-space scale:** `atlas-label-audit.js` checks `FONT=10` at `1:1` on `1900×1430` (which shrinks to **`6.29 px`** on `1280×900` and **`2.05 px`** on `390×844`). At readable `10 px` screen size on `1280×900` (`1.589×` world box), routes accumulate **`111` label overlaps** (`yeshua`: 42, `melachim`: 15, `shvatim`: 14, `shoftim`: 12), causing `map-engine.js:2182` (`declutterPlaceLabels`) to silently hide labels (`opacity = 0`), whereas `spatial-atlas-lab`'s `sa-leader-hybrid` achieves **`0` overlaps across `144/144` labels**.
     3) **CI wiring & fixture-only browser coverage:** `.github/workflows/atlas-placement-browser-contract.yml` executes only `atlas-placement-browser-contract.mjs`, while `atlas-gate.js:175–178` explicitly notes that `G1–G5a` are not wired into workflows yet. Furthermore, `atlas-placement-browser-contract.mjs` loads only `avraam` and `ishod` natively and mounts the remaining `9` routes as fixtures inside `/karty/ishod/` (`#stage`), checking SVG marker geometry without running `declutterPlaceLabels()` QA on the native Astro pages.
     4) **Dual coordinate frames (`karty/avraam/route.json` vs `public/karty/avraam/atlas-w13`):** The 10 reconciled Levant placements (`lahairoi`, `sodom`, `zoar`, etc.) match the artistic `karty/avraam/route.json` coordinate system, which diverges by **`118.71–233.22` SVG units** from the geodetically calibrated `atlas-w13` equirectangular frame (`lon = 27 + x·23/1900`, `lat = 41.2 - y·23·cos(33°)/1900` from `L4406`).
2. **Portable Patches `04` (`PR #2614`) and `05` (`PR #2622`) verified via clean `git apply` + live execution**, alongside adding `findRelativeStopIndex` to `spatial-atlas-lab/render-core/` (`render-core.test.mjs` `ALL PASS`).

---

## 2. `PR #2623` Execution Matrix (Worktree `/tmp/gb-pr2623` @ `775d5a86`)

### 2.1 Standalone Scripts (12/12 executed)

| Script | Exit | Duration | Verified Outcome |
|---|---:|---:|---|
| `node scripts/atlas-placement-consistency.js --check` | `0` | `47.3 ms` | `0` drift across `127` placements (`123` places) |
| `node scripts/atlas-placement-invariant-contract.mjs` | `0` | `448.2 ms` | `113` single-map (hard) + `14` multi-map (soft) pass |
| `node scripts/atlas-gate-g2-contract.mjs` | `0` | `96.6 ms` | Positive `issueCount=0`, negative `issueCount=1` |
| `node scripts/atlas-label-audit-model-contract.mjs` | `0` | `59.2 ms` | Matches `dot=4.8`, `MARKER_R=8`, `hit=22` |
| `node scripts/atlas-marker-pile-audit.mjs --check` | `0` | `58.4 ms` | `43` `INTENTIONAL`, `0` `UNINTENTIONAL` |
| `node scripts/atlas-marker-pile-contract.mjs` | `0` | `64.6 ms` | `43` pairs checked against `resolveTapTarget:2399` |
| `node scripts/atlas-labels-freshness-check.mjs` | `0` | `113.5 ms` | `data/atlas/generated/labels-levant.json` matches generator |
| `node scripts/atlas-labels-freshness-contract.mjs` | `0` | `465.3 ms` | Fresh pass; stale/mutated source blocked |
| `node scripts/atlas-inventory-write-guard-contract.mjs` | `0` | `565.3 ms` | Read-only guard verified (`--write` required) |
| `node scripts/atlas-inventory.js --check` | `0` | `45.4 ms` | `11/11` maps, `144` places parity |
| `node scripts/atlas-data-check.js` | `0` | `79.3 ms` | `123` places, `14` eras, `3` roads, `77` persons, `40` events, `66` books |
| `node scripts/atlas-label-audit.js` | `0` | `42.4 ms` | `0` `labels`/`label->marker`/`clipped`/`safe`; **`43` `marker↔marker` (`27` `dot-overlap`)** |

### 2.2 Per-Map `atlas-gate.js <slug>` & Screen-Space Label Geometry

| Map Slug | Places | `atlas-gate.js` | `G2` `marker↔marker` (`dot`) | Unseparated Zero-Offset Pairs | `1280×900` Font (`px`) | `390×844` Font (`px`) | Overlaps if `10px` Readable on `1280×900` |
|---|---:|---|---:|---:|---:|---:|---:|
| `avraam` | 22 | **PASS (`0`)** | `0` (`0`) | 0 | `6.29` | `2.05` | `7` |
| `ishod` | 11 | **PASS (`0`)** | `0` (`0`) | 0 | `6.29` | `2.05` | `1` |
| `nachalo` | 9 | **PASS (`0`)** | `0` (`0`) | 0 | `6.29` | `2.05` | `2` |
| `pavel` | 10 | **PASS (`0`)** | `0` (`0`) | 0 | `6.29` | `2.05` | `1` |
| `revelation` | 7 | **PASS (`0`)** | `0` (`0`) | 0 | `6.29` | `2.05` | `3` |
| `early-church` | 11 | **FAIL (`1`)** | `3` (`3`) | 0 | `6.29` | `2.05` | `7` |
| `maccabim` | 12 | **FAIL (`1`)** | `3` (`1`) | 0 | `6.29` | `2.05` | `7` |
| `melachim` | 17 | **FAIL (`1`)** | `7` (`3`) | **2** (`shechem_kings×samaria`, `megiddo_kings×jezreel`) | `6.29` | `2.05` | `15` |
| `shoftim` | 12 | **FAIL (`1`)** | `4` (`1`) | **1** (`timnah×sorek`, `d=8.06`) | `6.29` | `2.05` | `12` |
| `shvatim` | 18 | **FAIL (`1`)** | `1` (`0`) | 0 | `6.29` | `2.05` | `14` |
| `yeshua` | 15 | **FAIL (`1`)** | `25` (`19`) | **1** (`nazareth×nain`, `d=10.30`) | `6.29` | `2.05` | `42` |

---

## 3. Geodesic & Coordinate-Frame Audit (`karty/avraam/route.json` vs `atlas-w13`)

Using the exact W13 ruler projection (`66c6ad36a9d15d33-map-engine.js:4406`: `lon = 27 + x·23/1900`, `lat = 41.2 - y·23·cos(33°)/1900`), the `public/karty/avraam/atlas-w13/route-1d0708dfd4909c48.json` dataset matches real historical coordinates within `~0.002°`, while `PR #2623` reconciles `data/atlas/places/*.json` (`lahairoi`, `sodom`, `zoar`, plus `benjamin`, `carmel`, `ephraim`, `kishon`, `manasseh-n`, `naphtali`, `reuben`) to the artistic `karty/avraam/route.json` grid:

| Place ID | `PR #2623` Canonical / `avraam/route.json` | `atlas-w13` (`route-1d0708dfd4909c48.json`) | W13 Implied Lat / Lon | Delta (`SVG` units) |
|---|---|---|---|---:|
| `ur` | `(1710, 897)` | `(1578.19, 1008.42)` | `30.962°N, 46.104°E` | `172.59` |
| `harran` | `(1003, 194)` | `(994.01, 427.05)` | `36.864°N, 39.033°E` | `233.22` |
| `shechem` | `(628, 748)` | `(684.16, 885.16)` | `32.214°N, 35.282°E` | `148.21` |
| `hebron` | `(610, 829)` | `(669.57, 949.88)` | `31.557°N, 35.105°E` | `134.76` |
| `beersheba` | `(584, 864)` | `(647.72, 980.59)` | `31.245°N, 34.841°E` | `132.87` |
| `lahairoi` | `(524, 924)` | `(605.80, 1035.48)` | `30.688°N, 34.333°E` | `138.27` |
| `sodom` | `(658, 866)` | `(697.98, 984.16)` | `31.208°N, 35.449°E` | `124.74` |
| `zoar` | `(652, 893)` | `(701.15, 1001.06)` | `31.037°N, 35.488°E` | `118.71` |

**Implication:** `PR #2623`'s `atlas-placement-browser-contract.mjs` checks `/karty/avraam/` against `karty/avraam/route.json`; once `atlas-w13` (`PR #2536`/`#2614`) is merged to `/karty/avraam/`, `atlas-placement-browser-contract.mjs` and `G5a` must treat W13's projection frame separately rather than enforcing raw `(x, y)` equality against Levant legacy placements.

---

## 4. Verified Portable Remediation Patches (`04` & `05`) + `render-core`

Both Wave 6 patches were tested via `git apply --check` and `git apply` against clean detached worktrees of `PR #2614` (`6b8048347`) and `PR #2622` (`f8daa4e08`):

### 4.1 Patch `04` (`PR #2614`) — `04-pr2614-relative-stop-legal-parent-and-l0-bridge.patch`
- **`spatialScene.ts` (`relativeStop`)**: includes `r.kind === 'legal-parent'` alongside `'parent'` (never `'spouse'`) and traverses transitively via BFS along the kinship DAG to the nearest visible stop in `stops`.
  - **Live before → after on `v2/publishable/{persons,relations}.json`:**
    - `L0` navigable stops: **`6/10` → `10/10`** (including `adam`, `noah`, `joseph_nt`, `jesus`).
    - `joseph_nt` `ArrowDown` → `jesus`: **`-1` → `1`**.
    - `jesus` `ArrowUp` → `joseph_nt`: **`-1` → `0`**.
- **`DetailPanel.tsx`**: renders `edge.evidence.refs.join(' · ')` instead of `edge.evidence.refs[0]` when `refsStatus === 'editorially-reviewed'`, preserving all `2–4` reviewed verse citations on `17/41` `abram → jesus` edges.
- **`SpatialAtlasView.tsx` (`visitStop`)**: reads `cameraRef.current.zoom` instead of stale closure `camera.zoom`.
- **Promoted into `AuditRepo` `render-core/`:** `findRelativeStopIndex` added to `render-core/genealogyCamera.ts`, exported via `render-core/index.ts`, and verified in `render-core/render-core.test.mjs` (`ALL PASS`).

### 4.2 Patch `05` (`PR #2622`) — `05-pr2622-note-registry-unique-doves.patch`
- **`scripts/lib/note-registry.mjs`**: assigns an independent sequential `explanationOrdinal` (`++explanationNumber`) to `.fn-marker--dove` markers (`Пояснение переводчика 1`, `Пояснение переводчика 2`) and their generated endnote back-links (`Вернуться к пояснению 1`, `Вернуться к пояснению 2`) while keeping `visibleOrdinal: null` and printed `'Пояснение.'` unchanged.
- **`scripts/reader-controls-residual-browser-contract.mjs`**: updates `auditEditorNotes` assertion to expect `['Пояснение переводчика 1', 'Пояснение переводчика 2']`.
- **Live before → after on `HermenevtikaBody.astro` (`116` notes):**
  - Unique `.fn-marker` `aria-label`s: **`115/116` → `116/116`** (`0` duplicates).
  - Unique `.gb-note-endnotes__back` `aria-label`s: **`115/116` → `116/116`** (`0` duplicates).
  - `doveVisibleOrdinalsKeptNull`: **`true`**.

---

## 5. Recommended Next Engineering Steps for Product Repo

1. **In `PR #2623`:**
   - Either separate the `4` zero-offset close pairs (`shechem_kings×samaria`, `megiddo_kings×jezreel`, `timnah×sorek`, `nazareth×nain`) with `labelAnchor` + `leader` / `sa-leader-hybrid` (or fix the `6` red `G2` routes) before merging, or wire `atlas-gate.js` + `atlas-marker-pile-audit.mjs` + `atlas-labels-freshness-check.mjs` into CI with an explicit baseline.
   - Upgrade `atlas-label-audit.js` to evaluate screen-space label footprints at overview (`1280×900`) and mobile (`390×844`) alongside `declutterPlaceLabels()`, and run `atlas-placement-browser-contract.mjs` against native `/karty/<slug>/` routes rather than mounting `9/11` onto `/karty/ishod/`.
   - Separate W13 equirectangular coordinates (`atlas-w13`) from Levant artistic coordinates in `G5a` before merging `PR #2536`/`#2614`.
2. **In `PR #2614` & `PR #2622`:** apply portable Patches `04` and `05` (in addition to `ReaderRail.astro` `.hrail-home` / `reader_argon_first.css` `#fffdf7` alignment for `sharedFrame()`).
