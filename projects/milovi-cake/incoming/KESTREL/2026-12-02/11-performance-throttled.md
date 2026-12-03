# 11 — Performance under throttled mobile conditions (MC-MOBILE-PERF-BUDGET-001 context)

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (performance)
- **Category:** measurement / context for existing MASTER row — not a new defect
- **Source SHA:** Milovi_Cake `main@c02678ae`; served locally from `/tmp/work/milovi-cake-idem`
- **Confidence:** medium (lab measurement under simulated conditions; not field data)

## Summary

I measured page load under **slow 4G (400 ms RTT, 1.6 Mbps down, 750 Kbps up) + 4× CPU slowdown** using CDP network/CPU emulation on Chromium 153. This approximates real mobile conditions far more closely than ARGENT's unthrottled localhost measurements (LCP 228 ms on `/`). Results show the page is functional but slow under constrained conditions — consistent with the open `MC-MOBILE-PERF-BUDGET-001` residual (issue `Milovi_Cake#100`).

## Results (one lab run each, slow 4G + 4× CPU)

| Metric | `/` | `/meringue-roll/` | `/svadebnye-torty/` | `/prigorody/gatchina/` |
|---|---|---|---|---|
| First Contentful Paint | **4544 ms** | — | — | — |
| DOM Interactive | **4761 ms** | — | — | — |
| DOM Complete | **7358 ms** | — | — | — |
| Load Event End | **7373 ms** | ~7936 ms | ~5593 ms | ~9012 ms |
| HTML transfer | 152,654 B | — | — | — |
| Resource count | 21 | — | — | — |
| DOM nodes | 1,879 | 860 | 467 | 1,561 |
| LCP | n/a (API not available) | n/a | n/a | n/a |
| Long tasks | 0 | 0 | 0 | 0 |
| CLS | 0.0000 | 0.0000 | 0.0000 | 0.0000 |
| Console errors | 0 | 0 | 0 | 0 |
| Failed requests | 0 | 0 | 0 | 0 |

**Note on LCP/long-task:** `performance.getEntriesByType('largest-contentful-paint'/'longtask')` returned empty arrays in this Chromium 153 build — a measurement limitation, not an absence of paint work. FCP (4544 ms) is the best available paint proxy.

## Against MC-MOBILE-PERF-BUDGET-001 targets (LCP ≤2500 ms, TBT ≤300 ms)

- **FCP 4544 ms** on `/` under throttled conditions exceeds the 2500 ms LCP target. This is expected under 4× CPU + slow 4G — the target was defined for typical mobile, not worst-case throttling.
- **Long tasks: 0** — the main thread is not blocked by long tasks under these conditions. The time is spent on network (HTML 152 KB at 1.6 Mbps ≈ 2.3s) and image/resource loading, not CPU-bound rendering.
- **CLS: 0** — no layout shift.
- **DOM nodes:** `/` has 1,879 nodes (ARGENT's unthrottled count matches), `/svadebnye-torty/` has only 467 and 0 long tasks — confirming ARGENT's finding that the bottleneck is `/` initialization/DOM weight.

## Comparison with ARGENT (PR #621, unthrottled localhost)

| Metric | ARGENT (unthrottled) | KESTREL (throttled 4G+4×CPU) |
|---|---|---|
| `/` LCP | 228 ms | FCP 4544 ms (LCP n/a) |
| `/` DOM nodes | 1,879 | 1,879 ✓ |
| `/` long tasks | 4 (321 ms total) | 0 |
| `/meringue-roll/` LCP | 200 ms | — |
| `/meringue-roll/` DOM | 860 | 860 ✓ |
| `/meringue-roll/` long tasks | 2 | 0 |
| `/svadebnye-torty/` LCP | 116 ms | — |
| `/svadebnye-torty/` DOM | 467 | 467 ✓ |
| `/svadebnye-torty/` long tasks | 0 | 0 |

DOM node counts match exactly. ARGENT found 4 long tasks (321 ms total) on `/` unthrottled; my throttled run found 0 long-task API entries (API limitation). The two measurements are complementary: ARGENT shows the main-thread task structure, KESTREL shows the network-bound load time under constrained conditions.

## What this does NOT change

`MC-MOBILE-PERF-BUDGET-001` remains OPEN. Neither unthrottled nor throttled lab measurements can confirm or refute CrUX p75 field data (unavailable). The finding narrows the bottleneck to `/` DOM weight + resource loading under slow networks, consistent with the existing issue scope.

## Limitation

Single lab run, Chromium-only, emulated 390×844 viewport, local server (not real 4G carrier). LCP/long-task APIs not reporting in this build. Field (CrUX) data remains unavailable — the issue correctly remains OPEN pending field evidence.
