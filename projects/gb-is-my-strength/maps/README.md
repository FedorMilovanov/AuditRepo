# MAPS label-priority seam (AuditRepo handoff)

## Scope

This is a small, pure ordering helper for the **existing** MapEngine label-declutter pass. It does not render SVG, measure text, place/mirror labels, resolve collisions, hide items, change a map camera, or generate coordinates. Keep `karty/_engine/map-engine.js` as the only live route renderer and retain its existing spatial solver.

The only proposed extraction is the comparator already expressed inline in the current Product snapshot as:

```js
placeable.sort((a,b)=>a.isActive-b.isActive||a.rank-b.rank||b.area-a.area);
```

`compareLabelPriority` accepts those current `isActive`, `rank`, and `area` fields directly, so a Product integration can replace that comparator without an adapter. For fixtures/other callers, `labelRank` reproduces the current role mapping: focus 0, context 1, other place roles (including `overview` and `candidate`) 2, waypoint 3, annotation 4. Exact ties return zero to preserve source order under stable sort.

**This is not integrated into Product.** It is an independently tested reusable module staged in AuditRepo for the authorized Product owner to review and integrate. No GB Product files were changed.

## Pinned Product evidence

Source snapshot: Product `main` at `43fc2d9af2229fcc2e4fcf87094b7977142d3179` (verified from GitHub during this turn).

| Source | Path | Git blob |
|---|---|---|
| Existing runtime | `karty/_engine/map-engine.js` | `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19` |
| Avraam route fixture | `karty/avraam/route.json` | `87c94acfbb75a525dd1d5e9c805978df08dfb4c8` |
| Ishod route fixture | `karty/ishod/route.json` | `d0b54d28b5ccd36e6db2c3db3ba399ed17d70b03` |
| Ishod authority | `karty/ishod/pihahiroth-authority.json` | `23d659fb0769cbd0bf97da77af697536e36ad3ab` |

The focused fixture in `fixtures/avraam-ishod-label-priority.json` records source IDs, story roles, authored label anchors/leaders, and the three Ishod uncertainty-corridor caption placements. Ishod's exact-location status remains `UNRESOLVED`; the helper treats corridor captions as annotations and never converts corridor geometry or centroids to authoritative places.

## Browser and print baseline comparison — evidence boundary

The archived, actual-browser screenshots at `projects/gb-is-my-strength/incoming/arena-agent-visual-playwright/2026-09-23/evidence/maps/d-karty-avraam.png` and `.../d-karty-ishod.png` show the historical dense Avraam/Judea label cluster and Ishod's close Pi-Hahiroth/Raamses captions alongside three uncertainty bands. Their report pins them to Product `d0e04a9c7ac78082f44ad70c4b1e3bbf50b5065b` on 2026-09-23, **not** the current 43fc snapshot. They are useful historical visual references, not a current before/after baseline. That historic report also says its live/deployed witness was unproven.

The current pinned source includes `scripts/avraam-reference-baseline.mjs`, which measures actual rendered SVG text/plate boxes across eight desktop, tablet and mobile viewports, including label overlap/clipping and story states. The checkout used for this AuditRepo-only task has no Chromium/Firefox executable, no Playwright installation in the Product snapshot, no local Product `node_modules`, and no current 43fc browser captures. Therefore, the current browser matrix could not be run in this environment. No current print/PDF witness for Avraam or Ishod is present in the inspected Product snapshot/evidence paths, and no PDF rendering was run. Do not describe browser or print verification as passed.

Expected visual outcome from integrating this helper is **no visual change** when fed the current MapEngine candidate properties: it extracts the existing comparator rather than changing the rank policy or placement solver. The helper's improvement is reuse/testability and explicit alignment—not proof of fewer overlaps or better art direction. The MAPS owner should integrate it in the existing engine, then run the exact current browser baseline and a route-specific print/PDF witness at matching states/viewports before accepting it. Existing historical screenshots cannot substitute for that evidence.

## Run tests

From the AuditRepo root, with Node's built-in test runner and no added dependencies:

```sh
node --test projects/gb-is-my-strength/maps/label-priority.test.mjs
```

The suite asserts MapEngine rank-order compatibility, direct use of the current runtime item shape, deterministic stable ties, Avraam focus/context/candidate examples, authored offsets, and Ishod's non-point corridor contract.
