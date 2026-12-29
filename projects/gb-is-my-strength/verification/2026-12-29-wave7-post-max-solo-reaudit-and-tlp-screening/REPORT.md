# Wave 7 — Post-MAX SOLO Re-Audit (`GB main@07709720`, `PR #2614`, `PR #2622`, `PR #2615`) & Live `TheLegendaryPoet` Screening (`PR #734–#736`)

- **Date:** `2026-12-29`
- **Callsign:** `АСТРОЛЯБИЯ-SVG` (`ASTROLABE-SVG`)
- **Upstream Targets Audited:**
  - `FedorMilovanov/gb-is-my-strength` `main@07709720` (after merging `PR #2623@af73d6b0` and `PR #2621@07709720`)
  - `FedorMilovanov/gb-is-my-strength` `PR #2622@9377cbd9` (all CI checks green), `PR #2614@48e3e8a4` (all CI checks green), `PR #2615@c6d742dd`
  - `FedorMilovanov/TheLegendaryPoet` `main@267d40f6`, `PR #734@1ebc74ce`, `PR #735@36f633b2`, `PR #736@6de8eb67`
- **Executable Harness, Patches & Evidence:**
  - `projects/gb-is-my-strength/verification/2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/audit_wave7_post_max_solo.mjs`
  - `projects/gb-is-my-strength/verification/2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/evidence/wave7-reaudit.json`
  - Updated Patch `05` (rebased on `9377cbd9`): `projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/05-pr2622-note-registry-unique-doves.patch`
  - New Patch `06` (for `PR #2615@c6d742dd`): `projects/gb-is-my-strength/prototype/spatial-atlas-lab/patches/06-pr2615-home-updates-pager-focus-and-scroll-drift.patch`

---

## 1. Executive Summary

1. **`GB main@07709720` (with `PR #2623@af73d6b0` merged):**
   - `PR #2623` was updated at `af73d6b0` to mount all `11` Atlas routes as shared-engine fixtures onto `/karty/ishod/` (acknowledging `atlas-w13` on `/karty/avraam/` and `Pihahiroth` suppression on `/karty/ishod/`), and merged into `main`.
   - Running `node scripts/atlas-gate.js <slug>` directly against live `origin/main@07709720` confirms **`5/11` PASS / `6/11` FAIL (`G2`)**: `early-church` (`3`), `maccabim` (`3`), `melachim` (`7`), `shoftim` (`4`), `shvatim` (`1`), `yeshua` (`25`) remain red on production `main` while static `G1–G5a` gates remain unwired from CI workflows.
   - Re-running `render-core.test.mjs` against `main@07709720` also caught the direct geometric side-effect of `PR #2623`'s denser Levant reconciliation (`carmel` `606,688` vs `kishon` `600,687`, `d=6.08` SVG units): without leaders, `atlas-labels.js` greedy dropped to `50/63` active labels while `SA` PFLP places `52/63` with `0` overlaps (`render-core.test.mjs` updated to assert `>= greedyPayload.labels.length` and `ALL PASS` on `07709720`).
2. **`GB PR #2622 @ 9377cbd9` (CI green):**
   - MAX SOLO resolved our Wave 5 `.fn-marker--dove` duplicate `aria-label` finding (`116/116` unique marker labels via `explanationNames` + explicit term labels in `HermenevtikaBody.astro`), **but left `buildEndnotes()` (`scripts/lib/note-registry.mjs:257`) generating identical `aria-label="Вернуться к пояснению"` on both endnote return links (`115/116` unique `.gb-note-endnotes__back` labels)**, as well as global `.hrail-home { display: none }` in `ReaderRail.astro:85`.
   - **Patch `05` was rebased onto `9377cbd9`**: `git apply --check` + live `collectAndProjectHtml()` execution on `HermenevtikaBody.astro` elevates `.gb-note-endnotes__back` uniqueness from **`115/116 → 116/116`** (`'Вернуться к пояснению переводчика к выражению «верно преподавали»'` / `'... к термину «импликация»'`).
   - Verified `PR #2622@9377cbd9` touches **0** of `ReaderSettings.astro`, `floating-cluster/`, or `GillSeriesMobileBar.astro` (`wave-36` `F1–F5` boundary remains isolated).
3. **`GB PR #2614 @ 48e3e8a4` (CI green):**
   - Commit `48e3e8a` added `readAtlasView` reload persistence and `Shift+drag` without rewriting every card, **leaving all 4 Wave 5/6 behavioral defects open**: `relativeStop()` (`spatialScene.ts:1577`) still ignores `legal-parent` and skips `L0` bridges, `DetailPanel.tsx:119` still truncates to `edge.evidence.refs[0]`, `SpatialAtlasView.tsx:1462` still captures `camera.zoom` inside `visitStop`, and `milcah--gen-11-29` count in `publishable/persons.json` remains `0`.
   - **Patch `04` still applies cleanly** against `48e3e8a4` (`git apply --check` + `git apply` verified).
4. **`GB PR #2615 @ c6d742dd` (`Home` Updates carousel):**
   - Although `main@441f5ebe` (`/updates/index.astro`) and `fdb47837` documented and fixed `GBS-UPDATES-PAGER-FOCUS` and `GBS-UPDATES-SCROLL-DRIFT`, `PR #2615@c6d742dd` (`src/components/home/HomeSections/Updates.astro`) still lacks `keepPagerFocus()`, the `animating` watchdog, and the unchanged live-region guard.
   - **New Patch `06`** cleanly ports all three guards onto `Updates.astro@c6d742dd` (`git apply --check` + `git apply` verified).
5. **`TheLegendaryPoet` (`main@267d40f6`, `PR #734`, `PR #735`, `PR #736`):**
   - `PR #735` (`36f633b2`, `community`) is green across all checks including `merge-certification` and `Manual Browser QA`, whereas **`PR #735` and `PR #736` overlap on `8` files** (`docs/merge-certification.json`, `public/discovery-manifest.json`, `qa/site-route-integrity.spec.mjs`, `src/App.tsx`, `src/components/Header.tsx`, `src/pages/RatingsPage.tsx`, `src/routes/routeModules.ts`, `src/utils/cn.ts`) and `#734` also overlaps on `docs/merge-certification.json`.
   - **`PR #736` (`6de8eb67`, `perf(shell)`) fails `browser-qa` and `verify`:**
     - `browser-qa` fails on `qa/reader-journeys.spec.mjs:1319` (`iphone-safari › immersive exit survives lost native completion without early overlay release`, `[role="dialog"][aria-labelledby="immersive-track-title"]` stays mounted past `5000 ms`).
     - `verify` fails without producing `dist/build-budget-report.json`.
     - Source inspection surfaced two concrete risks in `PR #736`: production `src/App.tsx:72` retains a `?qa-bypass-first-page-gate=1` query escape hatch, and `loadInitialRoute()` (`src/routes/routeModules.ts:207`) awaits `page.loadData(...)` inside an empty `catch {}` without marking `status: 'rejected'` before `use(...)` reads the cached promise.

---

## 2. Verification Summary Table

| Surface / Target | Head SHA | Before | After Portable Patch / Live Check |
|---|---|---:|---:|
| `GB main` `atlas-gate.js` (`11` maps) | `07709720` | `5/11` PASS, `6/11` FAIL (`G2`) | `allFixtureMountedOnMain: true` (`af73d6b0`) |
| `GB PR #2622` `.gb-note-endnotes__back` unique `aria-label`s | `9377cbd9` | `115/116` (`2× 'Вернуться к пояснению'`) | **`116/116`** via rebased Patch `05` |
| `GB PR #2614` `relativeStop` / `DetailPanel` / `visitStop` | `48e3e8a4` | `parent`-only, `refs[0]`, `camera.zoom`, `0` Milcah | **Patch `04` applies cleanly** (`L0` `10/10`, full `refs`) |
| `GB PR #2615` `Home` `Updates.astro` | `c6d742dd` | Missing `keepPagerFocus` & `animating` watchdog | **Patch `06` applies cleanly** (ported from `441f5ebe`) |
| `TLP` open PR overlap (`#734 × #735 × #736`) | `1ebc74ce / 36f633b2 / 6de8eb67` | `#735 × #736` share **`8` files** (`#734` shares `1`) | `#736` blocked on `browser-qa` + `verify` |
