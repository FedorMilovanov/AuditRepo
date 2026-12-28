# Portable Patches for `MAX SOLO` (`Product @ 475e575d` & `PR #2536 @ 462af36f`)

Ready-to-apply reference patches kept read-only in `AuditRepo` (Product repositories are never mutated from here).

1. [`01-shared-map-engine-resize-flyto.patch`](./01-shared-map-engine-resize-flyto.patch) — Fixes `karty/_engine/map-engine.js` (`L1873–1886`): stops cancelling in-flight `flyTo` animations on mobile `ResizeObserver` height shifts (live on `/karty/ishod/` and shared by all future `MapEngine` maps).
2. [`02-pr2536-afterprint-and-w13-calibration.patch`](./02-pr2536-afterprint-and-w13-calibration.patch) — Fixes the remaining `ReferenceError: map is not defined` inside `afterprint` (`L5603` of `PR #2536` `6f8cd126bad3ca8f-map-engine.js`) and aligns `MapEngine` `kmPerUnit` (`1.131276 km/worldUnit`, `scaleStatus: 'approximate'`) with W13's verified `27°E–50°E, cos(33°N)` equirectangular projection (`L4406`).
3. [`03-genealogy-splitview-short-viewport.patch`](./03-genealogy-splitview-short-viewport.patch) — Fixes `src/components/genealogy/SplitView.css`: resets `.genealogy-split-footer { margin: 0; }` against global `site.css` `64px` footer leakage and adds `@media (max-height: 500px)` compact rules.
