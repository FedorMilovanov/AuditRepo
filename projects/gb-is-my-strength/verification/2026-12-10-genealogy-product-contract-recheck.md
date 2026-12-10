# Genealogy Product contract-suite recheck — source, publishable runtime and pure geometry

## Identity and method

- Project: `gb-is-my-strength`
- Product source anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Method: exact Product checkout, pinned Git blob checks and Product-owned non-browser contract execution
- Rerunnable checker: [`2026-12-10-genealogy-product-contract-check.cjs`](2026-12-10-genealogy-product-contract-check.cjs)
- Machine result: [`2026-12-10-genealogy-product-contract-check.json`](2026-12-10-genealogy-product-contract-check.json)
- Product dependencies were installed only in the external checkout with `npm ci --ignore-scripts --no-audit --no-fund`; no Product files were changed

## Result

All 13 selected Product genealogy source/data/runtime contracts passed:

1. genealogy build fixture self-tests;
2. runtime raw-v2 data boundary;
3. publishable runtime parity;
4. publishable projection audit;
5. L1 twelve-sons contract;
6. cluster coverage contract;
7. edge annotation contract;
8. relation-type contract;
9. canonical kinship/provenance regression;
10. pure runtime geometry contract;
11. focus/lineage contract;
12. Gospel occurrence contract;
13. raw publication-boundary audit.

## Material witnesses

### Runtime and data boundary

- Runtime data boundary: `publishable-v2`, 19 runtime files, 0 raw-v2 references and 0 legacy runtime references.
- Publishable runtime parity: 154 persons, 170 materialized parent relations, 12 reviewed children-index parent relations, 10 reciprocal spouse relations, 1 non-topological legal-parent relation and 181 runtime relation-evidence rows.
- Publishable projection audit: 154 persons and 181 relations; 75 relation-evidence rows reviewed, 106 pending; 1 legal-parent relation; 2 textual assertions without family relations.
- Relation-type contract: no unknown relation kinds, no cross-type conflicts, no role/gender mismatches; legal-parent survives as a distinct non-biological relation.

### L1 and family-unit boundary

The Product L1 contract reports:

- 12 sons;
- 6 Leah links and 2 Rachel links in the admitted current projection;
- 4 sons without a current admitted mother link: Asher, Dan, Gad and Naphtali;
- state: maternal links for the four remain absent by design, with no inferred edges.

This agrees with the separate family-unit recheck. The static L1 mother labels remain composition/reference evidence and are not silently promoted into runtime relations.

### Cluster coverage

The cluster contract passes, while recording a structural coverage limitation:

- 2,119 total cluster memberships;
- 355 reachable atlas memberships, 16.8%;
- 143 of 154 unique persons represented in the atlas projection;
- 11 atlas persons uncovered;
- 4 clusters empty in the current atlas projection: `ishmaelites`, `return-from-exile`, `lords-relatives`, `disciples-apostles`.

This is a source/projection coverage finding, not a browser or owner visual judgment.

### Pure geometry

The runtime geometry contract passes:

- 154 persons;
- 0 overlap pairs;
- 5 overview anchors.

This is a pure layout-contract witness after installing the Product dependencies. It does not establish browser rendering, responsive behavior or visual acceptance.

### Raw publication boundary

The raw publication audit intentionally remains `draft-blocked`:

- raw corpus: 3,056 persons;
- raw pipeline status: `phase1-draft`;
- Russian review queue: 2,814;
- unresolved references: 0;
- runtime guard: `ok: true`, with runtime restricted to the separately audited publishable projection.

Thus the raw corpus remains excluded from runtime authority even though the closed publishable projection passes its own audit.

## Browser boundary

The Product browser contract was not counted as a pass in this evidence set. Its direct invocation requires a built `dist/rodosloviye/index.html`; that production artifact was not present in the external checkout at the time of the run. No browser witness was produced.

## Disposition

**KEEP the current publishable runtime boundary; retain L1/family-unit findings as bounded evidence; REVERIFY browser and owner parity separately.**

The passing Product suite supports the current source/data contracts but does not authorize:

- mounting static L0/L1 artifacts into the route;
- importing the raw 3,056-person corpus;
- inferring absent mother relations;
- replacing direct runtime edges with family-unit nodes;
- claiming runtime/static visual parity or release readiness.

## Validation boundary

- **PASS:** exact Product blobs; build fixtures; publishable runtime and relation contracts; L1 current-data boundary; pure geometry; raw/publishable authority separation.
- **UNPROVEN:** built browser output, interactive/static visual parity, semantic zoom quality in a browser, keyboard/accessibility behavior, mobile/landscape behavior, performance, owner acceptance and release readiness.
- **No promotion:** no MASTER, WORK_QUEUE, Product, Research or owner-contract mutation was made.
