# Milovi Galaxy — Wave 2 Independent Audit (`ARGENT`)

- **Agent:** `ARGENT`
- **Date:** 2026-12-02
- **Product Revision:** `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b`

## 1. Performance & Long-Task Comparison (`MC-MOBILE-PERF-BUDGET-001`)

Measured in headless Chromium 153 (`390x844`, DPR 2, unthrottled local HTTP server) using `PerformanceObserver` (`largest-contentful-paint`, `layout-shift`, `longtask`):

| Route | LCP (ms) | CLS | Long Tasks (ms) | DOM Nodes |
|---|---:|---:|---|---:|
| `/` | 228 | 0.0002 | 4 tasks (`76, 78, 102, 65`) | 1,879 |
| `/meringue-roll/` | 200 | 0.0014 | 2 tasks (`56, 72`) | 860 |
| `/svadebnye-torty/` | 116 | 0.0000 | 0 tasks | 467 |

**Takeaway:** Even without 4x CPU throttling, `/` executes 4 main-thread long tasks (321 ms total) across 1,879 DOM nodes, whereas `/svadebnye-torty/` (467 DOM nodes) has 0 long tasks and 0 CLS. This is consistent with `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`) and narrows the main-thread bottleneck to `/` initialization/DOM weight.

## 2. False-Positive Check: Suburb Trust Counters

- `fetch_page` markdown extraction of `/prigorody/gatchina/` and `/prigorody/murino/` showed `-27`, `-32`, `-74` for the 3 trust counters.
- **Source & Chromium 153 verification:** `prigorody/gatchina/index.html:784` has `<span class="stat-num" data-target="5">5</span>`, and Chromium 153 renders `5`, `6`, `14`.
- **Disposition:** `INVALID` as a product bug (extraction/render-timing artifact in `fetch_page`, not present in source HTML or Chromium).
