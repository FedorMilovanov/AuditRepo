# Product static-artifact authority recheck — genealogy L0 and MAPS projections

## Identity

- Project: `gb-is-my-strength`
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product artifact retrieval, XML/data parsing, source comparison, and visual opening of two static map previews
- No Product or Research writes; no live/browser claim
- Metrics: [`2026-12-10-product-artifact-metrics.json`](2026-12-10-product-artifact-metrics.json)

## Result 1 — genealogy has a build artifact that is richer than the current runtime source

Exact Product build artifact [`layout-l0.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/build/layout-l0.json) blob `ab042205784cc9f732c243e65fc50501e948798e` contains:

- 24 nodes;
- 10 `spine` nodes: Adam, Noah, Shem, Abraham, Isaac, Jacob, Judah, David, Solomon, Jesus;
- 14 `mega` nodes: thematic clusters including the 12 tribes, Levites, David's house, Matthew and Luke;
- 23 edges;
- 6 era bands;
- bbox `x=-550, y=-40, w=1360, h=1388`.

The corresponding static SVG [`genealogy-l0-preview.svg`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/build/genealogy-l0-preview.svg) blob `3e7e5676e4385d459294d50b5b418249aa232b9c` contains the same 10-spine/14-cluster vocabulary and honest current counters such as `+25`, `+63`, `+764`, `+12`, `+266`, `+173`, `+42` and `+76`.

The current ReactFlow semantic source still declares only five cosmic anchors in [`theme.ts` lines 61–72](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/theme.ts#L61-L72), and its semantic projection selects/collision-filters person nodes in [`semanticGraph.ts` lines 29–64](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/semanticGraph.ts#L29-L64).

### Disposition

This proves a **source/artifact authority split**, not a production defect by itself:

- the static build artifact is strong evidence of the intended L0 composition and current build-time data shape;
- it is not evidence that the current live ReactFlow runtime mounts that artifact;
- the next G09 integration check must identify the one canonical runtime projection and prevent a static-only design from being mistaken for live acceptance;
- do not discard the static geometry or invent new counters; recover/adapt it only through the existing canonical generator and owner lane.

Classification: **RECOVER / REVERIFY**, not MASTER admission.

## Result 2 — MAPS has two real projections with different geometry consumers

The exact shared interactive MapEngine blob is `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19`. The source comparison already recorded no `route.regions` consumer in that runtime path.

The exact static sheet engine [`scripts/lib/sheet-engine.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/lib/sheet-engine.js) blob `854af38e9b3f378a2b4b98b56d6885a49496e881` explicitly consumes `route.regions`:

- lines 779–781 create the regions layer;
- lines 781–800 map each region's `d`, tint, border, label position and `data-rid`;
- line 816 inserts the regions SVG layer under the rest of the sheet.

The current Shvatim route blob `1004791e190085e5b998f4906368d49fe8f018` contains 13 regions. The static Product preview [`shvatim-preview.png`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/images/atlas-export/shvatim-preview.png) blob `f90c0c2ccf9a8f9d9faffcc2a7ed2dd9422607ca` was opened read-only; it visibly contains filled territorial polygons, labels, borders and a map legend. The Avraam static preview [`avraam-preview.png`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/images/atlas-export/avraam-preview.png) blob `ab0bb5e251a198459645cd68189d0c6b47253a16` was also opened and is a map-first parchment sheet with place labels, base geography and legend.

### Disposition

This narrows the previous MAPS finding:

- `route.regions` is not absent from all Product projections; the static sheet engine does consume it;
- the static preview is not proof of interactive MapEngine parity;
- the correct repair question is cross-projection authority and capability parity, not “create a regions engine”;
- keep the existing MapEngine and sheet-engine projections, but require stable feature IDs, geometry-source status, route archetype intent and truthful unsupported states across interactive, static and export projections.

Classification: **KEEP projections / ADAPT parity contract / REVERIFY interactive witness**. Do not create a competing geographic engine.

## Validation boundary

- **PASS:** exact Product blob retrieval; layout node/category/count parsing; source search; static sheet-engine region-consumer inspection; visual opening of the two static map previews.
- **UNPROVEN:** current live route rendering, interactive/static parity, Product browser behavior, mobile/landscape states, accessibility, owner visual acceptance and release readiness.
- **No promotion:** this record does not modify MASTER, WORK_QUEUE, Product, Research or owner contracts.
