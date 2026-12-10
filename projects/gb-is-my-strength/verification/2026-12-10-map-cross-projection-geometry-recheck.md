# MAPS geometry-source parity recheck — authored stage paths versus static sheet route construction

## Identity and method

- Project: `gb-is-my-strength`
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product source/data checkout, Git blob verification and projection-specific route construction census
- Rerunnable checker: [`2026-12-10-map-cross-projection-geometry-check.cjs`](2026-12-10-map-cross-projection-geometry-check.cjs)
- Machine result: [`2026-12-10-map-cross-projection-geometry-check.json`](2026-12-10-map-cross-projection-geometry-check.json)
- No Product or Research writes; no browser/live-route claim

## Result

A second MAPS projection split is now proven:

- The interactive MapEngine consumes **stage-level authored paths** and marks them `authored`; it can fall back to generated paths and marks them `generated`.
- The static sheet engine does **not** consume `stage.paths`. It constructs one sheet route from ordered place stops plus optional `route_via` control points and renders a Catmull–Rom curve.
- The static sheet projection does not emit the interactive `data-route-source` provenance marker.

Therefore even where a route has authored interactive geometry, static sheet geometry is not automatically the same geometry source.

## 1. Interactive geometry source

The exact shared engine [`karty/_engine/map-engine.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js) is pinned at blob `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19`.

Its path logic:

- `normalizeAuthoredStagePaths` validates `stage.paths` and marks valid entries `source:'authored'`;
- generated fallback is built when a stage has no accepted authored path and at least two staged places;
- rendered paths carry `data-route-source`.

This preserves an explicit interactive distinction between editorial geometry and an ordered-place fallback.

## 2. Static sheet geometry source

The exact sheet engine [`scripts/lib/sheet-engine.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/lib/sheet-engine.js) is pinned at blob `854af38e9b3f378a2b4b98b56d6885a49496e881`.

At lines 517–531 it:

1. filters `places` into `routeStops` by numeric `stage`;
2. excludes `region`, `cand`, `lot`, `noRoute` and `asRegion` places;
3. inserts `route_via` points after their associated stop;
4. builds one `routePath = catmullRom(routePts)`.

The source contains no `stage.paths` read and no `data-route-source` output in this projection.

## 3. Exact route comparison

| Route | Product places | Interactive authored paths | Authored stages | `route_via` | Static sheet stops | Regions |
|---|---:|---:|---:|---:|---:|---:|
| Avraam | 22 | 15 | 8 | 4 | 12 | 0 |
| Ishod | 11 | 0 | 0 | 0 | 11 | 0 |
| Nachalo | 9 | 0 | 0 | 0 | 5 | 0 |
| Shoftim | 12 | 0 | 0 | 0 | 10 | 0 |
| Shvatim | 18 | 0 | 0 | 0 | 0 | 13 |
| Other routes | — | 0 | 0 | 0 | ordered place stops | 0 |

### Avraam disposition

Avraam is the clearest parity fixture:

- interactive route data contains 15 authored paths across all 8 stages;
- static sheet geometry uses 12 selected stops and 4 `route_via` entries;
- the static source does not read the 15 stage paths or label its output with the interactive geometry-source marker.

This does not prove that the static Avraam image is visually wrong; it proves that its geometry authority is different and must be compared by feature/source status before parity is claimed.

### Shvatim disposition

Shvatim has 13 regions and no static sheet journey stops after the sheet-engine exclusions. Its territorial polygons are a distinct static layer, not a journey polyline. This reinforces the requirement that territorial geometry and route geometry be separate capabilities.

## Disposition

**ADAPT the cross-projection geometry contract; REVERIFY with a witness.**

The owner-directed parity contract should carry, for every projection:

- stable feature ID;
- geometry source (`authored-stage`, `generated-stage`, `route-via-sheet`, `region`, or unavailable);
- route/stage/path identity where applicable;
- archetype capability and truthful unsupported state;
- comparable geometry or an explicit documented projection transform.

Do not silently call the static Catmull–Rom sheet path equivalent to interactive authored stage geometry. Do not make `route_via` or ordered place arrays a hidden replacement for stage-level editorial paths. Do not add a second universal map engine.

## Validation boundary

- **PASS:** exact source blobs; interactive/static source pattern assertions; route construction metrics; Avraam/Ishod/Shvatim fixture checks.
- **UNPROVEN:** pixel parity, current browser output, interactive/static behavior under route navigation, mobile/landscape behavior, accessibility, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
