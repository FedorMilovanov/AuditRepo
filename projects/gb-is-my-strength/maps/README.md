# MAPS label-priority seam (AuditRepo handoff)

## Scope

This is a small, pure ordering helper for the **existing** MapEngine label-declutter pass. It does not render SVG, measure text, place/mirror labels, resolve collisions, hide items, change a map camera, or generate coordinates. Keep `karty/_engine/map-engine.js` as the only live route renderer and retain its existing spatial solver.

The only proposed extraction is the comparator already expressed inline in the current Product snapshot as:

```js
placeable.sort((a,b)=>a.isActive-b.isActive||a.rank-b.rank||b.area-a.area);
```

`compareLabelPriority` accepts those current `isActive`, `rank`, and `area` fields directly, so a Product integration can replace that comparator without an adapter. For fixtures/other callers, `labelRank` reproduces the current role mapping: focus 0, context 1, other place roles (including `overview` and `candidate`) 2, waypoint 3, annotation 4. Exact ties return zero to preserve source order under stable sort.

**This is not integrated into Product.** It is an independently tested reusable module staged in AuditRepo for the authorized Product owner to review and integrate. No GB Product files were changed.

## Relationship to the #742 PFLP optimizer

The latest owner audit in GB #2446 describes #742's simulated-annealing rank demotion as a finite penalty, not a hard invariant; its zero-overlap measure covers dynamic label rectangles rather than the complete rendered scene, and its current run is only one dataset/seed/sheet. This helper is intentionally **not** that optimizer and imports none of it. `compareLabelPriority` is a deterministic lexicographic comparator: `isActive`, then integer rank, then measured area. A very large lower-tier label cannot outrank a smaller higher-tier label because area is only a tie-break inside the same tier. The tests exercise the actual MapEngine item shape.

Likewise, the current Avraam baseline's zero-overlap count is only the test's rendered-text/plate metric. It does not prove zero intersections against baked basemap typography, leader segments, markers, routes or uncertainty geometry. Keep that metric narrow; do not present it as whole-scene collision freedom or as visual approval. Product should not adopt or substitute an optimizer from this AuditRepo contribution.

## Pinned Product evidence

Source snapshot: Product `main` at `43fc2d9af2229fcc2e4fcf87094b7977142d3179` (verified from GitHub during this turn).

| Source | Path | Git blob |
|---|---|---|
| Existing runtime | `karty/_engine/map-engine.js` | `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19` |
| Avraam route fixture | `karty/avraam/route.json` | `87c94acfbb75a525dd1d5e9c805978df08dfb4c8` |
| Ishod route fixture | `karty/ishod/route.json` | `d0b54d28b5ccd36e6db2c3db3ba399ed17d70b03` |
| Ishod authority | `karty/ishod/pihahiroth-authority.json` | `23d659fb0769cbd0bf97da77af697536e36ad3ab` |

The focused fixture in `fixtures/avraam-ishod-label-priority.json` records source IDs, story roles, authored label anchors/leaders, and the three Ishod uncertainty-corridor caption placements. Ishod's exact-location status remains `UNRESOLVED`; the helper treats corridor captions as annotations and never converts corridor geometry or centroids to authoritative places.

## Browser and print baseline comparison — current-state evidence

The archived browser screenshots at `projects/gb-is-my-strength/incoming/arena-agent-visual-playwright/2026-09-23/evidence/maps/d-karty-avraam.png` and `.../d-karty-ishod.png` remain **historical only**: their report pins them to Product `d0e04a9c7ac78082f44ad70c4b1e3bbf50b5065b`, not the current snapshot. This continuation also ran a current-state browser/print baseline from Product `43fc2d9af2229fcc2e4fcf87094b7977142d3179`.

### Avraam browser matrix

Ran the current `scripts/avraam-reference-baseline.mjs` checks against the built current snapshot in Chromium 158.0.8127.0 / Playwright 1.62.1. The temporary local launcher only supplied the npm-packaged Chromium executable and raised the harness's per-action timeout from 5s to 20s for this constrained environment; no assertion, threshold, route data, or Product source was changed. The matrix completed all eight viewports with **zero verification failures**:

| Viewport | Visible SVG labels | Offscreen labels | Overlap pairs (baseline's ≥8 CSS-px² metric) | Controls <44px |
|---|---:|---:|---:|---:|
| 1920×1080 | 20 | 0 | 0 | 0 |
| 1440×900 | 20 | 0 | 0 | 0 |
| 1366×768 | 18 | 0 | 0 | 0 |
| 1024×768 | 18 | 0 | 0 | 0 |
| 430×932 | 16 | 0 | 0 | 0 |
| 390×844 | 16 | 0 | 0 | 0 |
| 360×800 | 15 | 0 | 0 | 0 |
| 360×740 | 15 | 0 | 0 | 0 |

Each viewport logged one failed request and corresponding console resource error for the same Wikimedia Commons image (`net::ERR_CONNECTION_CLOSED`), consistent with the sandbox's restricted outbound hosts. These are not label geometry failures. This is a built-snapshot local browser witness, not a deployed/live-site witness.

### Ishod browser spot-check

The current `scripts/ishod-basemap-browser-test.mjs` passed all 13 checks: ready route, mounted/inlined base geography, three corridor geometries, `UNRESOLVED` location status, and no authoritative historical point; no page or console errors. An additional 1440×900 view of the actual map found 22 visible SVG text labels, zero overlapping pairs at the same ≥8 CSS-px² measurement used by the Avraam baseline, and zero visible text boxes outside the canvas. All three uncertainty paths were present; **the “Северный” corridor caption was hidden by the existing declutter pass** at this view, while “Баллах” and “Тимсах / Горькие” remained visible. This is a current-state observation for MAPS owner review, not automatically classified as a defect or changed here.

### Route print/PDF witness

Generated A4 PDFs in Chromium print media from the same current dist and extracted text with PDF.js 6.5.438. The existing print contract switches from the live map to the static text projection on both routes; the map stage is `display:none`, while the projection is `display:block; position:static`:

| Route | HTTP | PDF pages | Extracted PDF text chars | Static projection DOM chars | Page errors / failed requests |
|---|---:|---:|---:|---:|---|
| Avraam | 200 | 5 | 11,531 | 11,295 | 0 / 0 |
| Ishod | 200 | 7 | 16,223 | 15,841 | 0 / 0 |

Thus print is a text-projection surface, not a print rendering of live label placements; the ordering helper does not affect that output directly. These are local build/PDF witnesses, not owner artistic approval or deployed-product acceptance.

### Build and interpretation limits

The Product snapshot was built with its pinned Node requirement 22.23.4; Astro check and static build succeeded, then `copy-legacy-to-dist` copied 1,083 files. The later cache-bust post-build step stopped because the codeload snapshot has no `.git` metadata. The browser/PDF tests used the generated dist after those steps; do not call this a completely successful production-like build. Temporary browser/PDF artifacts remain under `/tmp` and were not added to Git.

Expected visual outcome from integrating this helper is **no change** when passed the current MapEngine item properties: it only extracts the existing comparator. The browser/PDF results are a baseline of current Product, not an A/B of this unintegrated AuditRepo helper. Its demonstrated value is reuse/testability and explicit alignment—not a claim of improved collisions or art direction. Product files were not changed. Owner review should decide whether to change any route behavior, in particular whether the hidden Ishod corridor caption is acceptable, before integrating or altering ranks.

## Run tests

From the AuditRepo root, with Node's built-in test runner and no added dependencies:

```sh
node --test projects/gb-is-my-strength/maps/label-priority.test.mjs
```

The suite asserts MapEngine rank-order compatibility, direct use of the current runtime item shape, deterministic stable ties, Avraam focus/context/candidate examples, authored offsets, and Ishod's non-point corridor contract.
