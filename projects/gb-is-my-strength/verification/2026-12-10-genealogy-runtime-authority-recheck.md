# Genealogy runtime/build authority recheck — L0 static artifacts versus `/rodosloviye/`

## Identity and method

- Project: `gb-is-my-strength`
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product source/data checkout, Git blob verification, source-pattern assertions, and count comparison
- Rerunnable checker: [`2026-12-10-genealogy-runtime-authority-check.py`](2026-12-10-genealogy-runtime-authority-check.py)
- Machine result: [`2026-12-10-genealogy-runtime-authority-check.json`](2026-12-10-genealogy-runtime-authority-check.json)
- No Product or Research writes; no browser or live-route claim

## Result

The current Product has **two separate genealogy authorities**:

1. **The current `/rodosloviye/` route** mounts a ReactFlow island and passes the certified publishable projection.
2. **The static genealogy build** emits L0/L1/L2 SVG/HTML artifacts from the broader raw build pipeline, but the current route source does not mount those artifacts.

This is a verified source/integration boundary, not by itself a production defect or a reason to admit a MASTER row.

## 1. Current route authority: publishable projection plus ReactFlow

The exact route source [`src/pages/rodosloviye/index.astro`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/pages/rodosloviye/index.astro) blob `f62a2af15cab271be514b715fd557596b6414a4b`:

- imports `GenealogyTree` at line 12;
- imports publishable persons, relations and textual assertions at lines 19–21;
- adapts the publishable inputs at lines 25–33;
- mounts `<GenealogyTree client:only="react">` at line 66.

The exact runtime component [`GenealogyTree.tsx`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/GenealogyTree.tsx) blob `11917bcdc4ef62d1ef6cef5e95f163a84b1ce84f` imports `buildLayout` from the local runtime layout module at line 12, calls it from the `useMemo` at lines 126–129, and renders `<ReactFlow>` at lines 627–642.

The exact publishable snapshot contains:

- 154 persons;
- 181 relations;
- 170 parent relations;
- 10 spouse relations;
- 1 legal-parent relation.

The adapter remains the runtime data boundary; legal-parent relations are not silently converted into biological topology. This matches the earlier independent L1 fixture check.

## 2. Current runtime layout authority: client-side Dagre over adapted persons

The exact runtime layout source [`layout.ts`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/layout.ts) blob `0e268f6b7475adb5fa0863dfdb8e00295b035052`:

- imports `@dagrejs/dagre` at line 7;
- builds the graph in `buildLayout` at line 39;
- creates a node for every runtime person at line 50;
- feeds both resolved parents into the graph at lines 52–58;
- executes `dagre.layout(g)` at line 61;
- returns person nodes and explicit parent edges at lines 63–132.

Therefore the current live-source layout path is **person-centric and Dagre-computed in the React runtime**. It is not currently a consumer of `data/genealogy/v2/build/layout-l0.json`.

The exact semantic projection source [`semanticGraph.ts`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/semanticGraph.ts) blob `e43ef415ea536c95a667e6d34710e37ca056b1cd` still controls overview anchors, semantic zoom and collision filtering. Its five-anchor source finding remains valid, but it should not be conflated with the separate static L0 scene.

## 3. Static build authority: broader raw corpus and compact scene

The exact raw build metadata [`data/genealogy/v2/meta.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/meta.json) blob `cde4e0ca3b5fef70db11e5eb14d4c5d1358035ca` records:

- 3,056 raw persons;
- 2,053 raw edges;
- 1,908 parent edges;
- 144 spouse edges;
- `skeletonMerged: 154`;
- status `phase1-draft`;
- `ruReviewQueue: 2814`.

The exact publishable metadata [`data/genealogy/v2/publishable/meta.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/genealogy/v2/publishable/meta.json) blob `21e354f8a7d34254640f543a665c706edd1f285e` records the closed 154-person/181-relation runtime subset.

The build orchestrator [`scripts/genealogy-build/build.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/genealogy-build/build.mjs) blob `2351a2e73d320d9c60d78304cc9814b21c4f73f4` parses the broader TIPNR corpus and constructs `outPersons`; at lines 316–344 it passes that build-time collection to `buildLayoutL0(outPersons, clusters, erasV1)`, then at lines 491–513 writes the static L0/L1/L2 outputs.

The exact build-time layout module [`lib/layout-l0.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/scripts/genealogy-build/lib/layout-l0.mjs) blob `ad05c212f1c4c53bb7246182c080e23016f9cd7a` explicitly describes a target architecture in lines 4–6: layout is calculated at build time and runtime should position/morph from ready coordinates rather than recalculate thousands of nodes.

The committed static artifact [`layout-l0.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/data/genealogy/v2/build/layout-l0.json) blob `ab042205784cc9f732c243e65fc50501e948798e` contains:

- 24 nodes;
- 10 spine nodes;
- 14 mega/cluster nodes;
- 23 edges;
- 6 era bands;
- bbox `x=-550, y=-40, w=1360, h=1388`.

This is a compact raw-build scene, not a 154-person runtime layout and not a drop-in replacement for the current ReactFlow `Person` model.

## 4. Confirmed integration mismatch and safe disposition

The source evidence establishes a narrow mismatch:

- the build-time module documents ready-coordinate runtime consumption;
- the current `/rodosloviye/` runtime independently computes Dagre coordinates from the publishable person projection;
- the static artifact is generated from the broader raw build pipeline, whose metadata is explicitly `phase1-draft` and still carries a 2,814-item Russian review queue;
- the current route source contains no reference to `data/genealogy/v2/build`, `layout-l0.json` or `genealogy-l0-preview.svg`.

### Disposition

**REVERIFY / ADAPT — do not wire the static artifact directly into production.**

The next owner-directed G09 integration check should choose and document one canonical projection strategy:

1. retain the current publishable ReactFlow/Dagre runtime and adapt its scene model toward the recovered L0/L1 intent; or
2. deliberately promote a build-time projection, after proving that it consumes only an approved publishable input and preserves runtime interaction, evidence, accessibility and route parity.

Do not treat the static SVG as live acceptance, do not import the raw 3,056-person corpus into the route, and do not invent a second genealogy data authority.

## Validation boundary

- **PASS:** exact Product blob checks; route/runtime source assertions; raw-versus-publishable count comparison; static L0 node/category/count parsing; absence of static artifact references in the current genealogy route scope.
- **UNPROVEN:** browser rendering, live `/rodosloviye/` behavior, runtime/static visual parity, mobile/landscape behavior, accessibility, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
