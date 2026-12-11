# Portable parity and family-routing fixture

This is a dependency-free TypeScript fixture for the G09/MapEngine owner. It is intentionally not a renderer, package, registry, CI gate, or Product implementation.

## Files

- `atlas-parity-family-routing.ts` — pure typed helpers:
  - `compareProjectionParity(interactive, print, tolerance)` compares stable feature IDs, coordinate-family labels, geometry kind, point counts, normalized viewBox geometry, and source provenance. It does not convert coordinate families or infer transforms.
  - `buildFamilyRoutingGraph(persons, relations)` lowers explicit `parent` relation sets to routing-only family units. `spouse` and `legal-parent` relations are retained as non-topological evidence and cannot create parent edges.
  - `resolveDeclaredRelation(relations, declaration)` resolves an interactive edge against the relation authority and returns `wrong-kind` instead of widening `legal-parent` or `spouse` into `parent`.
  - `renderFamilyRoutingSvg(graph, positions, viewBox)` is a small serialization probe only. The caller owns layout positions; it does not perform layout or become a second geographic renderer.
- `atlas-parity-family-routing.test.ts` — seventeen deterministic assertions covering parity, independent viewBox normalization, declared relation-kind safety, drift, missing features, exact parent sets, excluded relation kinds, and SVG receipts.

## Run

From repository root, with Node 22.22.3 or newer:

```sh
node --experimental-strip-types projects/gb-is-my-strength/incoming/arena-e550618b-auditrepo/2026-12-10/portable/atlas-parity-family-routing.test.ts
```

Expected output:

```text
atlas-parity-family-routing.test.ts: 17 assertions passed
```

No DOM, browser, Astro, D3, ELK, Dagre, package manager, or Product runtime is required. The `--experimental-strip-types` flag is a Node 22 built-in TypeScript execution facility; the fixture deliberately avoids enums, namespaces, parameter properties, and other syntax that would require a full type transform.

## API limits and handoff

- A `ProjectionFeature` must arrive already expressed in the projection's declared coordinate family and viewBox. This helper will reject a family mismatch; it will not silently reproject data.
- `compareProjectionParity` compares corresponding point arrays by index. It is not a topology matcher, path simplifier, geographic projection, raster comparator, or visual/browser test.
- `buildFamilyRoutingGraph` only treats `kind: 'parent'` as a topological routing relation. It does not decide genealogy semantics, resolve custody/adoption, infer missing parents, or claim that a routing unit is a historical person.
- `resolveDeclaredRelation` checks one declared endpoint pair and expected kind. It reports missing, wrong-kind, or ambiguous source relations; it does not choose among competing historical interpretations.
- `renderFamilyRoutingSvg` needs caller-provided positions for every person and routing unit. It serializes explicit edges with source relation IDs but does not own hit targets, labels, styling, accessibility, zoom, pan, or print pagination.
- Product integration, browser verification, visual review, accessibility review, and owner acceptance remain external responsibilities.

## Reproducibility receipt

- Repository: `FedorMilovanov/AuditRepo`
- Branch: `arena/e550618b-auditrepo`
- Fixture SHA: record with `git hash-object projects/gb-is-my-strength/incoming/arena-e550618b-auditrepo/2026-12-10/portable/atlas-parity-family-routing.ts projects/gb-is-my-strength/incoming/arena-e550618b-auditrepo/2026-12-10/portable/atlas-parity-family-routing.test.ts projects/gb-is-my-strength/incoming/arena-e550618b-auditrepo/2026-12-10/portable/README.md` after the final edit/commit.
- Test command: the command above.
- Browser witness: none; the fixture is pure Node and does not establish Product/browser behavior.
