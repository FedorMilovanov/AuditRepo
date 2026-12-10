# Genealogy L0/L1 composition and family-unit authority recheck

## Identity and method

- Project: `gb-is-my-strength`
- Product source anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product checkout, Git blob verification, static artifact parsing, current publishable relation lowering and source-pattern assertions
- Rerunnable checker: [`2026-12-10-genealogy-l0-l1-composition-check.py`](2026-12-10-genealogy-l0-l1-composition-check.py)
- Machine result: [`2026-12-10-genealogy-l0-l1-composition-check.json`](2026-12-10-genealogy-l0-l1-composition-check.json)
- No Product or Research writes; no browser/live-route claim

## Result

The source and artifact check passed and narrows the genealogy architecture boundary:

1. Static L0/L1 scenes are build-time, `phase1-draft` artifacts produced from the raw TIPNR/v1-merged `outPersons` collection.
2. The current `/rodosloviye/` route uses the closed publishable projection, adapts it to v1 IDs and lays person nodes out with client-side Dagre.
3. The current runtime has no `FamilyUnit` nodes or family-unit lowering; it draws direct parent-to-person edges.
4. The L1 tribes artifact contains canonical mother labels for all twelve sons, but four of those labels are not present as mother relations in the current admitted publishable projection. This is a projection/input difference, not evidence that those historical identities or relations should be fabricated into the runtime.

## 1. Static L0 authority and composition

The exact build orchestrator [`scripts/genealogy-build/build.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/genealogy-build/build.mjs) is pinned at blob `2351a2e73d320d9c60d78304cc9814b21c4f73f4`.

It calls `buildLayoutL0(outPersons, clusters, erasV1)` and emits `layout-l0.json`. The same build pass emits three L1 layout artifacts. The exact L0 builder is blob `ad05c212f3c4c53bb7246182c080e23016f9cd7a`; its placement is deterministic and has no executable `Math.random()` call.

The exact committed L0 artifact is blob `ab042205784cc9f732c243e65fc50501e948798e`:

- status: `phase1-draft`;
- 24 nodes: 10 `spine` and 14 `mega` cluster nodes;
- 23 edges: 9 `golden` spine links and 14 `cluster-link` edges;
- 6 era bands;
- bbox `x=-550, y=-40, w=1360, h=1388`.

This is a compact overview composition, not the current 154-person ReactFlow layout.

## 2. Static L1 composition

### 2.1 Twelve tribes

The exact tribes builder blob is `5997701143d362b25ad2db66c936d17530fef0ce`. It receives `persons`, but the composition is authored by a fixed `TRIBE_ORDER` and fixed `mother` labels; it does not accept the publishable relation set or lower family units.

The exact artifact `layout-l1-tribes-12.json` is blob `8207513b9b24cfd62ec1be8a5e82a93758f632b8`:

- center: `Israel@Gen.25.26`;
- 12 sons in explicit birth order;
- mother-label grouping: Leah 6, Bilhah 2, Zilpah 2, Rachel 2;
- one messianic emphasis (Judah);
- one priestly emphasis (Levi);
- status: `phase1-draft`.

The static L1 scene is therefore a useful composition/reference fixture, but it is not proof that the current runtime has these four mother relations or that it should infer them.

### 2.2 Matthew/Luke sequence fixture

The exact lineages builder blob is `96ea4efc0916c127f067a2cb1f4d68560c759c92`; its artifact is blob `87b866246d4f9b59ec49d6bcc963b6d54df83a41`.

It emits 19 representative nodes and four explanatory notes. The repeated names `Салафиил` and `Зоровавель` remain separate Matthew/Luke occurrences. The source explicitly describes this as a representative text sequence, not automatic parent-graph harmonization.

### 2.3 Table of Nations fixture

The exact nations builder blob is `46967c2594b8121c84992202ddd5480005f5a444`; its artifact is blob `a0811d7b520b341238905519e07b136eef74e76e`.

It emits three branches in order `japheth`, `ham`, `shem`, 71 rendered rows including the derived Philistines node, and metadata for 70 proper nations. This is a data-driven table-of-nations scene, not the publishable person-family graph.

## 3. Current runtime authority

The exact route source [`src/pages/rodosloviye/index.astro`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5) is blob `f62a2af15cab271be514b715fd557596b6414a4b`.

It imports only the publishable persons, relations and textual assertions, adapts them through `publishableAdapter.mjs`, and mounts `GenealogyTree` as a React island. The exact current runtime layout [`layout.ts`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/layout.ts) is blob `0e268f6b7475adb5fa0863dfdb8e00295b035052`.

The runtime layout:

- creates one Dagre node for every adapted person;
- feeds father and mother IDs into the graph;
- emits direct parent-to-person edges with Dagre route points;
- contains no static L0/L1 artifact mount and no `FamilyUnit` node/lowering.

The adapter blob `8c526e86892d7b946b3480aecca01f2d4b75ca9c` preserves the legal-parent boundary as non-topological and maps runtime identities to curated v1 IDs. This is the current runtime authority, not the raw build output.

## 4. Family-unit routing evidence

The checker independently lowers current publishable `parent` relations by exact parent set into routing-only units:

- 148 parent-bearing children;
- 112 exact parent-set units;
- 10 two-parent units.

The admitted Jacob fixture is:

| Parent IDs | Children |
|---|---|
| `jacob` | Asher, Dan, Gad, Naphtali |
| `jacob` + `leah` | Issachar, Judah, Levi, Reuben, Simeon, Zebulun |
| `jacob` + `rachel` | Benjamin, Joseph |

The static tribes scene labels Dan/Naphtali with Bilhah and Gad/Asher with Zilpah, but those four mother relations are not in the current admitted relation projection. The checker records this as a **static/current source boundary**:

- `dan`, `naphtali`, `gad`, `asher`: current admitted mother set is empty;
- no biological, legal or historical relation is inferred from that absence;
- no missing identity is fabricated;
- routing units remain implementation evidence only, not Product entities.

For a future bounded family-unit experiment, REF06/Jacob remains the safest real fixture. It must preserve exact current parent-set evidence and treat static mother labels as reference/build evidence until relation-level admission exists.

## Disposition

**KEEP the current publishable runtime authority; ADAPT only through an explicit family-unit routing experiment; do not mount raw static L0/L1 artifacts directly.**

A future implementation experiment may compare:

- current direct parent edges;
- routing-only family-unit nodes derived from admitted relation sets;
- static L1 composition as a visual/reference fixture.

It must not silently convert static L1 mother labels into current biological/legal relations, import the raw 3,056-person corpus into runtime, or introduce a second genealogy data authority.

## Validation boundary

- **PASS:** exact source/artifact blobs; L0/L1 composition counts; raw-versus-publishable authority split; current runtime Dagre/person-edge source; routing-only family-unit counts; Jacob fixture and static/current mother boundary.
- **UNPROVEN:** browser rendering, current `/rodosloviye/` live behavior, runtime/static visual parity, semantic zoom quality, keyboard/accessibility behavior, mobile/landscape behavior, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
