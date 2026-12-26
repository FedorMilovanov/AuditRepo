# MAPS label-priority seam (AuditRepo handoff)

## Scope

This is a small, pure ordering helper for the **existing** MapEngine label-declutter pass. It does not render SVG, measure text, place/mirror labels, resolve collisions, hide items, change a map camera, or generate coordinates. Keep `karty/_engine/map-engine.js` as the only live route renderer and retain its existing spatial solver.

The only proposed extraction is the comparator already expressed inline in the Product MapEngine (and retained in the selected W13 bundle) as:

```js
placeable.sort((a,b)=>a.isActive-b.isActive||a.rank-b.rank||b.area-a.area);
```

`compareLabelPriority` accepts those current `isActive`, `rank`, and `area` fields directly, so a Product integration can replace that comparator without an adapter. For fixtures/other callers, `labelRank` reproduces the current role mapping: focus 0, context 1, other place roles (including `overview` and `candidate`) 2, waypoint 3, annotation 4. Exact ties return zero to preserve source order under stable sort.

**This is not integrated into Product.** It is an independently tested reusable module staged in AuditRepo for the authorized Product owner to review and integrate. No GB Product files were changed.

## Relationship to the #742 PFLP optimizer

The latest owner audit in GB #2446 describes #742's simulated-annealing rank demotion as a finite penalty, not a hard invariant; its zero-overlap measure covers dynamic label rectangles rather than the complete rendered scene, and its current run is only one dataset/seed/sheet. This helper is intentionally **not** that optimizer and imports none of it. `compareLabelPriority` is a deterministic lexicographic comparator: `isActive`, then integer rank, then measured area. A very large lower-tier label cannot outrank a smaller higher-tier label because area is only a tie-break inside the same tier. The tests exercise the actual MapEngine item shape.

Likewise, the historical Avraam baseline's zero-overlap count is only the test's rendered-text/plate metric. It does not prove zero intersections against baked basemap typography, leader segments, markers, routes or uncertainty geometry. Keep that metric narrow; do not present it as whole-scene collision freedom or as visual approval. Product should not adopt or substitute an optimizer from this AuditRepo contribution.

## Pinned Product evidence

Historical source snapshot used when this helper was prepared: Product `main` at `43fc2d9af2229fcc2e4fcf87094b7977142d3179`. Its pinned inputs are retained as historical provenance only:

| Historical source | Path | Git blob |
|---|---|---|
| Existing runtime | `karty/_engine/map-engine.js` | `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19` |
| Avraam route fixture | `karty/avraam/route.json` | `87c94acfbb75a525dd1d5e9c805978df08dfb4c8` |
| Ishod route fixture | `karty/ishod/route.json` | `d0b54d28b5ccd36e6db2c3db3ba399ed17d70b03` |
| Ishod authority | `karty/ishod/pihahiroth-authority.json` | `23d659fb0769cbd0bf97da77af697536e36ad3ab` |

The source/browser baseline was originally read at Product `main` `e86fac109c7d6888d60c0e4c47925e387daf42ca`; its browser witnesses remain historical and pinned to that exact source. A read-only GitHub API call returned Product `main` SHA `1a9b1ecc492639e521ecacff04434e5443861110`; the API's commit metadata reports `2026-12-23T23:52:50Z`, which is later than this Arena session date (`2026-12-10`) and therefore a chronology conflict, not a valid observation timestamp. The six MapEngine, route, authority and harness blobs listed below matched that API-returned snapshot. Treat this as a content-addressed source identity check only, not a dated current-session certification: no browser rerun, current-rendered screenshot, live-site check or new visual acceptance is implied. The same ordering comparator remains in the shared renderer and published W13 bundle. The route inputs have moved since the earlier `43fc2d9` snapshot:

| Current main source | Path | Git blob |
|---|---|---|
| Shared MapEngine | `karty/_engine/map-engine.js` | `328ff380d622e9617250365fa817911069a5b6cc` |
| Avraam source route | `karty/avraam/route.json` | `5f1abddb90f5781188eb0bfd6d30ac260f50fc23` |
| Ishod source route | `karty/ishod/route.json` | `003dc13674dfa472fae707bad2a065f07f221f66` |
| Ishod authority | `karty/ishod/pihahiroth-authority.json` | `23d659fb0769cbd0bf97da77af697536e36ad3ab` |
| Avraam browser baseline harness | `scripts/avraam-reference-baseline.mjs` | `203299f8f5c31d75e2b074bf4f53fe3e4978c1e0` |
| Ishod browser contract harness | `scripts/ishod-basemap-browser-test.mjs` | `1ed892996df7612b9d4ba2752f8427843e3893bf` |

The browser witness records below are tied to these exact harness blobs at the pinned Product main SHA; the Product scripts themselves were not modified.

The focused fixture in `fixtures/avraam-ishod-label-priority.json` preserves historical Avraam examples while separately recording current W13 authored route facts for Salem, Beersheba, Kadesh, and Be'er-lahai-roi, including their current story roles, anchors, and coordinates. For Akeda it also pins the release payload's source role inputs (`focus_places`: Beersheba and Salem; `context_places`: Kadesh; Lahairoi is the candidate), so tests distinguish authored story membership from the browser's measured presentation. These are source-route facts, not screenshot measurements. Ishod's exact-location status remains `UNRESOLVED`; corridor captions are annotations, and corridor geometry or centroids must never become authoritative place points.

## Browser and print baseline comparison — historical snapshot only

The archived browser screenshots at `projects/gb-is-my-strength/incoming/arena-agent-visual-playwright/2026-09-23/evidence/maps/d-karty-avraam.png` and `.../d-karty-ishod.png` remain **historical only**: their report pins them to Product `d0e04a9c7ac78082f44ad70c4b1e3bbf50b5065b`, not the `43fc2d9` snapshot used below. This historical browser/print baseline was run against Product `43fc2d9af2229fcc2e4fcf87094b7977142d3179`; it is not evidence for W13. W13 has since been merged by Product PR #2570; see the exact release refs and CI browser evidence in “Latest W13 release readback” below.

### Avraam browser matrix

The archived run used `scripts/avraam-reference-baseline.mjs` against the built `43fc2d9` snapshot in Chromium 158.0.8127.0 / Playwright 1.62.1. The temporary local launcher only supplied the npm-packaged Chromium executable and raised the harness's per-action timeout from 5s to 20s for that constrained environment; no assertion, threshold, route data, or Product source was changed. The matrix completed all eight viewports with **zero verification failures**:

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

The archived `scripts/ishod-basemap-browser-test.mjs` run passed all 13 checks: ready route, mounted/inlined base geography, three corridor geometries, `UNRESOLVED` location status, and no authoritative historical point; no page or console errors. An additional 1440×900 view of that snapshot found 22 visible SVG text labels, zero overlapping pairs at the same ≥8 CSS-px² measurement used by the Avraam baseline, and zero visible text boxes outside the canvas. All three uncertainty paths were present; **the “Северный” corridor caption was hidden by the existing declutter pass** at this view, while “Баллах” and “Тимсах / Горькие” remained visible. This remains a historical observation for MAPS owner review, not automatically classified as a defect or changed here.

### Route print/PDF witness

Generated A4 PDFs in Chromium print media from the same historical dist and extracted text with PDF.js 6.5.438. The existing print contract switches from the live map to the static text projection on both routes; the map stage is `display:none`, while the projection is `display:block; position:static`:

| Route | HTTP | PDF pages | Extracted PDF text chars | Static projection DOM chars | Page errors / failed requests |
|---|---:|---:|---:|---:|---|
| Avraam | 200 | 5 | 11,531 | 11,295 | 0 / 0 |
| Ishod | 200 | 7 | 16,223 | 15,841 | 0 / 0 |

Thus print is a text-projection surface, not a print rendering of live label placements; the ordering helper does not affect that output directly. These are local build/PDF witnesses, not owner artistic approval or deployed-product acceptance.

### Build and interpretation limits

The Product snapshot was built with its pinned Node requirement 22.23.4; Astro check and static build succeeded, then `copy-legacy-to-dist` copied 1,083 files. The later cache-bust post-build step stopped because the codeload snapshot has no `.git` metadata. The browser/PDF tests used the generated dist after those steps; do not call this a completely successful production-like build. Temporary browser/PDF artifacts remain under `/tmp` and were not added to Git.

Expected visual outcome from integrating this helper is **no change** when passed the existing MapEngine item properties: it only extracts the existing comparator. The historical browser/PDF results are not an A/B of this unintegrated AuditRepo helper. Its demonstrated value is reuse/testability and explicit alignment—not a claim of improved collisions or art direction. Product files were not changed. Owner review should decide whether to change any route behavior, in particular whether the hidden Ishod corridor caption is acceptable, before integrating or altering ranks.

## Latest W13 release readback

The owner-selected Product PR #2570 is **MERGED**: exact PR head `3af87ddb60026d361c4bca0a11a2fcca09e1b616`, merge commit `7de3dfafc06a7b47a8902dd52b565997db2fbcff`. At the deployment readback, Product `main` was `e86fac109c7d6888d60c0e4c47925e387daf42ca` and contained the selected content-addressed W13 bundle; the newer source-only refresh at `1a9b1ecc492639e521ecacff04434e5443861110` confirms those six relevant source/harness blobs remain identical. Product's Pages deployment and witness jobs succeeded for the historical `e86fac1` main SHA. That proves a deployment event, not that this AuditRepo independently inspected `/karty/avraam/` on the public site; release metadata still calls for route verification separately.

| W13 release asset at current main | Path | Git blob |
|---|---|---|
| W13 MapEngine bundle | `public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js` | `09b63f4371d4ea382d364c3bbc928979f6734209` |
| W13 route payload | `public/karty/avraam/atlas-w13/route-1d0708dfd4909c48.json` | `94ff91e9b73f72c5ff4532588baaa11eafbe4389` |
| W13 integrity manifest | `public/karty/avraam/atlas-w13/integrity.json` | `ce70eb3e7e9b1fd859819b57340490b90f4dadf0` |

I extracted the exact current-main W13 bundle from the Product codeload snapshot and checked its sort expression. The shared engine at current main and W13 bundle both order measured labels by `isActive`, then authored `rank` (`focus=0`, `context=1`, other place=2, waypoint=3, annotation=4), then descending measured `area`. This matches `compareLabelPriority` directly; no adapter or renderer change is indicated. The fixture labels prior Avraam positions as **historical 43fc2d9 examples, not current rendered captures**. The integrated W13 route has distinct authored coordinates/anchors (Salem x/y 680.21/928.19, east anchor; Beersheba 647.72/980.59, west anchor; Kadesh 613.14/1039.33, east anchor). Its versioned metadata reports 38 photos; the non-versioned current-main source route reports 40, and these counts refer to different payloads.

Ishod current-main provenance is route blob `003dc13674dfa472fae707bad2a065f07f221f66` and authority blob `23d659fb0769cbd0bf97da77af697536e36ad3ab`. The authority still says `UNRESOLVED`, `renderSinglePoint: false`, and `authoritativePoints: 0`. Its legacy route x/y fields do not authorize a point; the three uncertainty corridors stay corridor geometries and captions stay annotations. No centroid is promoted to a place.

On the same exact-main local production-like build, Product's `scripts/ishod-basemap-browser-test.mjs` passed all 13 checks: ready state, both basemap assets, three corridor geometries, unresolved location, no historical point, and no page/console errors. I also inspected a 1440×900 capture after dismissing the intro: all three schematic corridors remained visible, two short corridor captions (“Баллах”, “Тимсах / Горькие”) were visually present, and no standalone “Северный” caption appeared in the visible SVG-text set in this view (the global unresolved-location heading remained). A supplementary text-box check counted 22 visible SVG text labels and zero pairwise intersections ≥8 CSS-px²; it does not cover paths, leader lines, markers, or non-text scene collisions. This caption observation is not classified as a release defect and does not authorize changing the authority or promoting any corridor to a point.

**Rendered evidence:** Product exact-head CI for PR #2570 completed 30/30 workflows successfully, including Avraam Reference Baseline capture (run `49547145491`), pixel-diff (run `49547146158`), authored route geometry in Chromium/WebKit/Firefox, public-surface browser matrix, and production-like build/audit. I additionally built Product `main` `e86fac109c7d6888d60c0e4c47925e387daf42ca` locally using pinned Node 22.23.4, `npm run astro:build` (0 errors; 7 non-blocking hints), and the production legacy-copy step (1,087 files). The exact Product `scripts/avraam-reference-baseline.mjs` then captured **8/8 viewports**, with **0 verification failures, page/console errors, or failed requests**. Overview had no offscreen labels; no viewport had controls under 44px. Story views did record a small number of offscreen labels, shown separately below and within the baseline's existing clipping limits. I used Playwright 1.62.1 and Chromium 158 via an npm-packaged executable; the only harness adaptations were the local executable path and raising the default per-action timeout from 5s to 20s. The codeload snapshot lacks Git metadata, so post-build cache-bust/hygiene steps were not run; this is a local production-like static build, not a live-site test.

| Viewport | Visible SVG labels | Overview overlaps | Maximum story overlaps | Overview offscreen labels | Maximum story offscreen labels | Controls <44px |
|---|---:|---:|---:|---:|---:|---:|
| 1920×1080 | 24 | 0 | 1 | 0 | 2 | 0 |
| 1440×900 | 23 | 0 | 1 | 0 | 0 | 0 |
| 1366×768 | 22 | 0 | 1 | 0 | 1 | 0 |
| 1024×768 | 22 | 1 | 1 | 0 | 1 | 0 |
| 430×932 | 12 | 0 | 4 | 0 | 0 | 0 |
| 390×844 | 12 | 0 | 2 | 0 | 0 | 0 |
| 360×800 | 12 | 1 | 3 | 0 | 1 | 0 |
| 360×740 | 19 | 1 | 3 | 0 | 1 | 0 |

I inspected the generated desktop overview, tablet overview, small-mobile overview, and mobile Akeda/Lot story captures. The map and active story labels remain legible in these views. The overlap metric is still diagnostic, not a whole-scene guarantee: it detects visible SVG text-box intersections ≥8 CSS-px². It reports small overview intersections for Nippur/Babylon at 1024px (12.1px²) and Uruk/Nippur at 360px (104.8px²); active-story intersections include basemap/place pairs such as Jordan/Shechem and Gerar/Beersheba, within the baseline's existing story thresholds (≤4 on mobile, ≤6 elsewhere). Story clipping counts also stay within the same harness limits, but include a couple of edge labels (e.g. Damascus and Karkemish on narrow 360px story views, Zoar in 1024px War, and two southern labels in 1920px War). These observations are recorded for owner review, not silently waived as zero or treated as a helper defect. No Product files or workflows were changed here.

The 390×844 Akeda capture gives a concrete current-runtime hierarchy fixture: Salem and Beersheba are focus (opacity 1), Kadesh is context (0.86), and Be'er-lahai-roi is candidate (0.86); the helper tiers are 0/0/1/2 and their anchors are east/west/east/west. That story has two measured label-overlap pairs but zero offscreen labels and zero harness failures. This is intentionally not reported as collision-free; the diagnostic fixture records both the priority hierarchy and the residual overlaps.

Product main `e86fac1` also has a successful Pages deployment and successful deployment-witness workflows, but those evidence artifacts were not inspected in this pass; **the public `/karty/avraam/` route was not directly probed**. The successful PR capture artifact itself was unavailable through this sandbox's restricted artifact-download host, so the manual inspection above is of the exact-head local build rather than the CI artifact or live site.

## Run tests

From the AuditRepo root, with Node's built-in test runner and no added dependencies:

```sh
node --test projects/gb-is-my-strength/maps/label-priority.test.mjs
```

The suite asserts MapEngine rank-order compatibility, direct use of the current runtime item shape, deterministic stable ties, Avraam focus/context/candidate examples, authored offsets, and Ishod's non-point corridor contract.
