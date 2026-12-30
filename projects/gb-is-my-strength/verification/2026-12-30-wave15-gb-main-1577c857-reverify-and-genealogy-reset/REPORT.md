# Wave 15 — `gb-is-my-strength` `main@1577c857` Reverify & Genealogy Legacy Reset (`67 → 65`)

- **Date:** 2026-12-30 (UTC)
- **Product repository:** `FedorMilovanov/gb-is-my-strength`
- **Product `main` HEAD:** `1577c857191c0ca705576b20959d66cd4a7c59e0` (after merges `PR #2627` `58fc13ca` and `PR #2631` `1577c857`)
- **AuditRepo baseline:** `origin/main@dec61c0` (`PR #931`, `67` active units after closing `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN`)
- **Audit script & evidence:** `audit_wave15_gb_facts.mjs` → `evidence/wave15-gb-facts.json`
- **Cross-repo `main` check:** `TheLegendaryPoet@267d40f6`, `mp3telegrambot@ff6c731b`, `video-channel-manager@ee3090bd`, `DeepMovieReview@3fe10a77` (all unchanged since Wave 14)

## 1. Closed, Retired & Corroborated Matrix Rows (`-2 direct`, `67 → 65`)

| Matrix ID | Disposition | Exact `main@1577c857` Proof |
|---|---|---|
| `GBS-MAP-ENGINE-HOLD-ZOOM-AND-PROGRESS-INTERVAL-LEAK` | **CLOSED (`VERIFIED_CLOSED`, `-1 direct`)** | `PR #2627` (`58fc13ca`, ancestral to `1577c857`) replaced raw `setInterval`s in `karty/_engine/map-engine.js` with tracked `_intervals` / `_ti` / `_stopInterval`, clears `zoomRepeatTimer` on `touchcancel`, `pointercancel`, `window.blur`, `window.pagehide`, and `destroy()`, and adds `.github/workflows/map-engine-correctness.yml` + `scripts/map-engine-correctness-browser-test.mjs`. Direct Node VM re-execution on shipped `1577c857` proves `intervalsBeforeInteraction: [150]`, `intervalsDuringHold: [150, 120]`, `intervalsAfterTouchCancel: [150]`, `intervalsAfterWindowBlur: [150]`, `intervalsAfterDestroy: []`, `leakedProgressInterval150msAfterDestroy: false`, `leakedZoomRepeat120msAfterTouchCancel: false`, `leakedZoomRepeat120msAfterWindowBlur: false`, `leakedZoomRepeat120msAfterDestroy: false`, and `zoomTickExecutedAfterDestroy: false`. Hosted CI: `Map Engine Correctness` `52646614658` (`58fc13ca`, `success`), `Deploy to GitHub Pages` `52655323707` (`1577c857`, `success`), and `Runtime Interactive Audit` `52655323754` (`1577c857`, `success`). |
| `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` | **RETIRED (`-1 direct`, candidate-only on rejected legacy `#2536`)** | All red witnesses (`efd98e64d`, `cb2250b48`, `056f3d5feb`) existed solely on open/divergent `PR #2536` (`462af36f`, `diverged` from `main@1577c857`: `ahead_by: 241, behind_by: 98`), which the owner rejected as a foundation alongside `#2614` (`43fa248f`, `ahead_by: 241, behind_by: 113`). On `main@1577c857`, `scripts/genealogy-browser-contract.mjs:1337` (`['adam', 'noah', 'abram', 'david', 'jesus']`, `"Initial L0 must show every story anchor"`) passes full release gates against the identical genealogy tree (`52647769744` @`f2563e0d`, tree `ef894937...` == `main@1577c857`, plus `52641569420`, `52621757643`, `52615249883`). |
| `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` | **CORROBORATED (`VERIFIED_CLOSED` in `PR #931`, no double-count)** | Independent local check on `main@1577c857` (`PR #2631`) confirms both dead 404 URLs replaced (`otstuplenie-ot-very-iuda-evreyam-6.mdx:327` → Wayback 2024-03-15 archive; `lawson/sourceRegistry.ts:190` `LAW-19` → SermonAudio `1211172035597`), `scripts/source-link-audit.js` implements identity-gated `INCOMPLETE_CHAIN_CODES` re-probing, `node --test scripts/source-link-audit-contract-test.cjs scripts/source-link-audit-main-trigger-contract.cjs` passes (`2/2` suites, `pass=2 fail=0`), and `Source Link Audit` `52655323669` on `1577c857` succeeded. |

## 2. Genealogy Legacy Reset & Live `main@1577c857` State

1. **Legacy direction retired (`#2536` / `#2614`), new isolated lab active (`PR #2632`):**
   - `PR #2536` (`462af36f`) and `PR #2614` (`43fa248f`) remain unmerged legacy branches and are no longer fix paths for `AuditRepo` active rows (only `#2614`'s `155/182` data slice is referenced as a data-check input).
   - Draft `PR #2632` (`lane/rodosloviye-folio-20261230` @ `4a0ce6f7`, 14 files strictly inside `research/component-lab/rodosloviye/`) implements a standalone 2D+3D folio lab («Книга родов» + «Древо поколений» + 13 print sheets) without mutating live `/rodosloviye/`, and passed CI run `52712903837` (`Classify candidate applicability`, `Build and audit production-like candidate`, `Candidate Merge Gate` all `success`). In `research/component-lab/rodosloviye/model.js:100,221`, when `nahor_haran` is absent (`154/181` control slice), the `nahor_serug -> bethuel` edge is explicitly tagged `'Требуется исправление'` and excluded from `bethuel`'s ancestry text.
2. **Live `main@1577c857` `/rodosloviye/` & W13 defects remain `OPEN`:**
   - Live `src/pages/rodosloviye/index.astro` still imports `data/genealogy/v2/publishable/{persons,relations}.json` (`154` persons / `181` relations, `v1_nahor_haran_present: false`, `v1_bethuel_father: "nahor_serug"`, `v1_dangling_children_refs: 59`, `v2_nahor_haran_present: false`, `v2_bethuel_parent_edges: ["nahor--gen-11-22"]`). Therefore `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` and the seven classic `/rodosloviye/` interaction rows stay **OPEN** with `#2536`/`#2614` marked historical legacy provenance.
   - `src/components/karty/avraam/AvraamMap.astro` still loads `public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js` with `2` unbound `map.refreshLabels()` calls, so `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` stays **OPEN-CURRENT** (`#2536` is not a fix path).
3. **Other sampled `main@1577c857` rows still `OPEN`:**
   - `GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY`: `autoRetriedOnOnline: false`, `onlineListenersCount: 0`, `visibilityListenersCount: 0`.
   - `GBS-SKIP-LINK-TARGET-FOCUS-OMITTED`: `LANDMARK_GAP_BASELINE = 7`.
   - `SYS-DEPENDENCY-ADVISORY-LIFECYCLE`: `package-lock.json` still pins `parse5@7.3.0` and `svgo@4.1.0`.

## 3. Matrix Arithmetic

- Previous (`AuditRepo/main@dec61c0`, after `PR #931`): **43 direct + 3 improvements + 1 residual + 20 systems = 67 active units**.
- Wave 15 delta: **`-2 direct`** (`GBS-MAP-ENGINE-HOLD-ZOOM-AND-PROGRESS-INTERVAL-LEAK`, `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED`), plus independent `PR #2631` contract corroboration.
- New active matrix: **41 direct + 3 improvements + 1 residual + 20 systems = 65 active units**.
