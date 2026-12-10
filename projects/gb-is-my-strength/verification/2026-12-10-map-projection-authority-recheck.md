# MAPS projection-authority recheck — interactive MapEngine versus static sheet engine

## Identity and method

- Project: `gb-is-my-strength`
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product checkout, Git blob verification, MapEngine normalization/validation, route census and source-pattern assertions
- Rerunnable checker: [`2026-12-10-map-projection-authority-check.cjs`](2026-12-10-map-projection-authority-check.cjs)
- Machine result: [`2026-12-10-map-projection-authority-check.json`](2026-12-10-map-projection-authority-check.json)
- No Product or Research writes; no browser/live-route claim

## Result

The exact Product anchor contains two legitimate map projections with different geometry consumers:

- **Interactive projection:** `karty/_engine/map-engine.js` consumes authored stage paths and otherwise generates ordered place polylines. It does not read `route.regions`.
- **Static sheet projection:** `scripts/lib/sheet-engine.js` consumes `route.regions`, paints region paths and borders, labels them, and emits stable `data-rid` feature identifiers.

The earlier statement that regions were absent from *all* Product map projections is therefore narrowed and corrected: regions are absent from the inspected shared interactive MapEngine, but present in the static sheet projection.

This is a source/capability parity risk, not a confirmed current browser defect and not a second-engine recommendation.

## 1. Interactive MapEngine source authority

The exact interactive engine [`karty/_engine/map-engine.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js) has blob `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19`.

The source makes path provenance explicit:

- lines 2342–2354 describe authored SVG geometry as authoritative when valid and mark accepted entries `source:'authored'`;
- lines 2443–2456 group places by stage and create a generated ordered `M/L` polyline when a stage has no authored path and at least two places;
- lines 2404–2419 emit `data-route-source` so the rendered path can distinguish authored from generated geometry.

The engine source contains no `route.regions` read path. Its `regions`-related behavior is not a territorial polygon renderer.

### Exact route census

The checker normalized and validated all 11 route JSON files at this anchor:

| Route class | Count | Authored paths | Generated fallback |
|---|---:|---:|---:|
| `route` | 6 | Avraam: 15; other route files: 0 | Every non-Avraam route file has at least one fallback stage |
| `political` | 2 | 0 | Both have fallback stages |
| `overview` | 1 | 0 | 1 fallback stage |
| `thematic` | 1 | 0 | 1 fallback stage |
| `territorial` | 1 | 0 | 3 fallback stages |

More specifically:

- Avraam is `ready`, has 15 authored paths and 0 fallback stages;
- Ishod is `ready`, has 0 authored paths and 4 generated fallback stages;
- Shvatim is `territorial`, `temporary-placeholder`, has 13 regions and 3 generated fallback stages;
- all 11 route validations have zero errors; Avraam has one warning and the other routes have zero warnings.

The fallback census is a **source-level capability finding**, not proof that every withheld route is currently user-visible.

## 2. Static sheet-engine authority

The exact static sheet engine [`scripts/lib/sheet-engine.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/lib/sheet-engine.js) has blob `854af38e9b3f378a2b4b98b56d6885a49496e881`.

It explicitly consumes territorial data:

- lines 779–800 read `route.regions`, render each region path, apply tint and border styles, add labels/badges and expose `data-rid`;
- line 816 inserts the regions layer into the static SVG projection.

The exact Shvatim route [`karty/shvatim/route.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/shvatim/route.json) has blob `1004791e190085e5b998f4906368d49fece8f018` and contains 13 regions. The previously opened static Product preview [`images/atlas-export/shvatim-preview.png`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/images/atlas-export/shvatim-preview.png) blob `f90c0c2ccf9a8f9d9faffcc2a7ed2dd9422607ca` visibly shows filled territorial polygons, labels, borders and a legend.

The Avraam static preview [`images/atlas-export/avraam-preview.png`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/images/atlas-export/avraam-preview.png) blob `ab0bb5e251a198459645cd68189d0c6b47253a16` remains the map-first authored-route reference; it does not establish interactive/static parity by itself.

## 3. Schema boundary

The exact route schema [`karty/_shared/route.schema.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_shared/route.schema.json) has blob `d6b6887fe7f66aba8535cfe5e53d005c0b8fcc08`.

At this anchor:

- the top-level schema has `additionalProperties: true`;
- `regions` is not declared as a core top-level property;
- the schema can therefore admit a route carrying regions while the shared interactive engine silently ignores that extension.

This explains how Shvatim can pass the core route validation while having a geometry collection that is only consumed by the static sheet projection.

## Disposition

**KEEP the existing MapEngine and sheet-engine projections; ADAPT the parity contract; REVERIFY with an interactive witness.**

The next owner-directed map check should require, for each declared feature and projection:

1. stable feature ID;
2. route archetype and capability intent;
3. geometry source (`authored`, `generated`, `region`, or unavailable);
4. explicit support/unsupported status per projection;
5. parity comparison between interactive, static/no-JS and export outputs.

Do not create a second universal geographic renderer. Do not silently promote generated place order into authoritative journey geometry for political, thematic, territorial or overview maps. Do not treat the static Shvatim image as proof that interactive `route.regions` rendering exists.

## Validation boundary

- **PASS:** exact blob checks; 11-route census; MapEngine validation; authored/generated source-marker inspection; static region-consumer inspection; schema extension inspection.
- **UNPROVEN:** current browser rendering, interactive region behavior, cross-projection visual parity, mobile/landscape behavior, accessibility, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
