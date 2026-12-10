# Genealogy / MAPS — family-unit routing and existing-engine boundary

## Meta

- **Project:** `gb-is-my-strength`
- **Source repo:** `FedorMilovanov/gb-is-my-strength`
- **AuditRepo branch:** `arena/e550618b-auditrepo`
- **Date:** 2026-12-10
- **Product anchor:** [`850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`](https://github.com/FedorMilovanov/gb-is-my-strength/tree/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5)
- **Product read mode:** GitHub Contents/tree API; no Product checkout or write
- **Research anchor read for direction:** `78f2341f7a735628c9aec0f120472407f9c6eaed`
- **AuditRepo starting anchor:** `2055b6bcf824547896bff55b2b16b699d9b92793`
- **Environment:** Node `v22.22.3`; transient `elkjs@0.12.2` (`EPL-2.0 OR GPL-3.0-or-later`, npm tarball SHA-256 `040103d531c9c2f8565c1f7476c6658040dfaa623e0462fe3dca15c254e086e2`) and `@dagrejs/dagre@3.1.3` (`MIT`, npm tarball SHA-256 `12441833c8af49e5a241d94bfd53159875965876b3f4f3214abafe1ed6a9ee4c`)
- **Build mode:** source inspection plus isolated Node layout/data probes; no Product build, browser, live route, or performance witness
- **Signal class:** Product architecture / engineering research / visual-reference recovery
- **Proof state:** bounded source and probe assertions reproduced; production visual acceptance is `UNPROVEN`
- **Semantic owners:** Product G09 genealogy owner and existing MAPS owner/integrator; this intake assigns neither
- **Overlapping owner/PR check:** Product open work and [AuditRepo PR #734](https://github.com/FedorMilovanov/AuditRepo/pull/734) were inspected at head `38d6ac32123162f86ed1524eb85e94ab9efd539c`; its sole file is the existing `incoming/g09-coordinator/2026-12-10/REPORT.md`. PR #734 is a common spatial-atlas reference, not an ownership assignment for this package.

> This is raw, anchor-specific evidence. It does not update MASTER, WORK_QUEUE, Product, Research, or the current owner plan.

## Executive result

Two bounded results are worth preserving.

1. **GENEALOGY — family-unit routing is a viable experiment, not a proven replacement.** The current publishable projection has 154 persons and 170 parent relations. Grouping exact parent sets produces 112 semantic family units; 10 units have two parents and cover 22 children. A transient Dagre comparison reduced measured polyline crossings from 48 to 3 and reduced width from 3986 to 3184 logical units, but increased height from 10762 to 18162 and added 112 non-person routing nodes. A transient ELK comparison laid out the explicit and family-unit models without node overlap. The direct native extended hyperedge fixture failed.
2. **MAPS — preserve and harden the existing MapEngine.** Current source has a useful, explicit precedence: valid authored `stage.paths` win; otherwise the renderer generates an ordered polyline from staged places. At the Product anchor, 11 route JSONs exist: only Avraam has authored paths (15); the other 10 all have at least one stage that falls back to generated geometry, including non-route archetypes. Shvatim carries 13 `regions`, but the route schema permits additional properties and the shared MapEngine has no `route.regions` consumer in the inspected source. This is a future publication risk for territorial/thematic/political maps, not a live browser defect claim.

The recommended architectural direction is therefore **ADAPT**, not wholesale replacement:

- genealogy: make a build-time `FamilyUnit` a semantic routing primitive in the specialized SVG scene model, while retaining person/relation evidence and explicit edge provenance;
- maps: keep one existing `MapEngine`, add explicit route/archetype path intent and fail closed rather than inventing journey geometry for non-route surfaces;
- do not make ELK native hyperedges or a second geographic renderer the default from this evidence.

---

## 1. Owner visual intent recovered from the original images

The following Product WebP files at the exact Product anchor were downloaded read-only and opened with the workspace image viewer. Their content was inspected visually; they are not copied into AuditRepo.

| Reference | Product blob / path | Observed composition | Engineering implication |
|---|---|---|---|
| Genealogy REF04 | `c5622d86260eb35664f404567a746309e114c737` — [`04_bibleyskiy-atlas-rodosloviy.webp`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/design-references/selected/01_genealogy_references/04_bibleyskiy-atlas-rodosloviy.webp) | Full-window parchment atlas: persistent era rail, vertical gold spine (Adam → Noah → Abraham → Jacob → David → Jesus), lateral thematic group cards with many-person previews, mini-map, search/filter/quick links, legend. | L0 is a spatial composition of anchors **and semantic groups**, not collision suppression over five cards. The group must be a real scene object with a count and expansion target. |
| Genealogy REF06 | `d39cacb9a738db908c7908889f47eac2324c9989` — [`06_genealogiya-12-kolen-izrailevyh.webp`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/design-references/selected/01_genealogy_references/06_genealogiya-12-kolen-izrailevyh.webp) | Dedicated L1 radial composition centered on Jacob, twelve numbered sons, differentiated line colors/icons, a Levite and messianic side explanation, period rail, map inset and context controls. | L1 needs a cluster-specific layout contract. A generic top-to-bottom node graph cannot be assumed to reproduce the radial family view. |
| Genealogy REF09 | `9ae4e0fdddee95d76efaaec27733d26d11df2b0a` — [`09_genealogiya-semi-avraama.webp`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/design-references/selected/01_genealogy_references/09_genealogiya-semi-avraama.webp) | Abraham-family L1: person cards, explicit spouse glyphs, parent/child branches, grouped children chips, map inset, citations, quick links and a return-oriented reading surface. | A routing connector may be visually subtle or non-person, but the scene must preserve spouse, parent, legal, disputed and evidence distinctions. Never infer a biological relation from a shared visual junction. |
| Map ref 15 | `32673efc7507edd42f6e9cace5ef5fda88ef808c` — [`15_karta-puteshestviy-avraama.webp`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/design-references/selected/02_maps_desktop_core/15_karta-puteshestviy-avraama.webp) | Map-first parchment sheet: geographic base, route, right chronology, bottom stage/place cards and layer controls. | MapEngine must preserve route-specific geometry and story/tour state while allowing a distinct visual projection. |
| Map ref 13 | `565908f90d6be4efc3f0e9d61d20d16ae71cde8f` — [`13_interaktivnaya-karta-puti-ishoda.webp`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/design-references/selected/02_maps_desktop_core/13_interaktivnaya-karta-puti-ishoda.webp) | Route map with left layer panel, central map, right study/events panel and bottom chronology. | Shared capabilities are visible, but the composition is not evidence that every archetype should receive a route polyline or identical panels. |
| Map ref 05 | `1707ccc947c85e65380cc1005a110ee4216c29bd` — [`05_carte-des-tribus-d-israel.webp`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/design-references/selected/02_maps_desktop_core/05_carte-des-tribus-d-israel.webp) | Territorial map: filled regions, tribe legend, layer/theme controls, selected-territory dossier and bottom comparison cards. | `territorial` requires region geometry and layer semantics; a staged-place route fallback is not an equivalent representation. |

These are owner-intent references, not data, geography, Scripture, rights, or visual acceptance. The current Product plan itself says to compare the original, current actual screen and candidate, and explicitly rejects an empty five-card overview: [`GENEALOGY-DEVELOPMENT.md` lines 59–68](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/GENEALOGY-DEVELOPMENT.md#L59-L68).

---

## 2. GENEALOGY: current source and data boundary

### 2.1 Current runtime remains person-centric

At the Product anchor:

- [`publishableAdapter.mjs` lines 13–19](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/publishableAdapter.mjs#L13-L19) defines separate policies for explicit parents, review-gated child-index parents, reciprocal spouses and non-topological legal parents.
- [`publishableAdapter.mjs` lines 145–192](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/publishableAdapter.mjs#L145-L192) materializes qualified `father`/`mother`, stores spouse relations separately, and excludes `legal-parent` from topology.
- [`layout.ts` lines 44–59](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/layout.ts#L44-L59) feeds both current runtime parent fields into Dagre; [`layout.ts` lines 93–129](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/layout.ts#L93-L129) emits direct parent edges and retains their route points.
- [`semanticGraph.ts` lines 67–99](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/semanticGraph.ts#L67-L99) explicitly labels a folded edge as a path through hidden people, rather than asserting a new direct parent relation. This semantic honesty should be kept.

The adapter therefore supplies an important preservation boundary: a `FamilyUnit` is a **layout/scene object**, not a new relation kind and not a new person. It must be derived only from admitted parent relations. It must not:

- infer spousehood from a common child;
- turn `legal-parent` into a biological edge;
- promote a child-index relation that remains review-gated;
- replace the individual source relation records with one opaque family edge;
- appear as a searchable or screen-reader person.

### 2.2 Exact current counts

The probe read only the Product publishable files at their recorded blobs:

- `persons.json` blob `18a746e0cec96f8f0d0f5468fc6fd23532900a65`: 154 persons;
- `relations.json` blob `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9`: 181 relations, comprising 170 `parent`, 10 `spouse`, 1 `legal-parent`;
- 148 persons have at least one parent relation; 6 have none;
- exact parent-set grouping yields 112 family units;
- 10 units have two parents and cover 22 children; the remaining 102 units have one parent.

The 10 two-parent units are grouped by the exact admitted parent IDs, not by proximity or visual similarity. For example, the current data has a six-child `Israel + Leah` unit, a three-child `Adam + Eve` unit, a three-child `Amram + Jochebed` unit, and a two-child `David + Bathsheba` unit. This grouping is a geometry aid only; it does not certify any additional relation beyond the input records.

### 2.3 Semantic-zoom contract drift to reverify

The target contract specifies L0 `<0.35`, L1 `0.35–0.8`, L2 `>0.8`, with roughly 10–12 visible major anchors and real semantic groups: [`GENEALOGY-ENGINE-CONTRACT-2026-07-11.md` lines 62–78](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/GENEALOGY-ENGINE-CONTRACT-2026-07-11.md#L62-L78).

The current source uses `zoom < 0.3` for L0, `0.3–0.7` for L1 and L2 at `>=0.7`: [`semanticGraph.ts` lines 5–8](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/semanticGraph.ts#L5-L8). Its overview anchor set is five IDs (`adam`, `noah`, `abram`, `david`, `jesus`): [`theme.ts` lines 61–72](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/genealogy/theme.ts#L61-L72).

This is a **source discrepancy**, not yet a filed visual defect. The next exact-head browser witness must determine whether the contract is intentionally ahead of implementation, whether thresholds are translated by camera scale, and whether the five-anchor projection is the actual current baseline or only one fallback. Do not “fix” thresholds or add anchors from this intake alone.

---

## 3. GENEALOGY: layout experiment and negative result

### 3.1 Models tested

All models used the same current Product parent relations and fixed person box size `120 × 54` in the isolated probe.

- **Direct-explicit:** one graph node per person and one directed edge per admitted parent relation.
- **Family-unit:** one graph node per person plus one small `18 × 12` non-person connector per exact parent set; every parent connects to the connector and the connector connects to each child.
- **Native hyperedge fixture:** six nodes and one extended edge with two sources (`father`, `mother`) and four targets (`c1`–`c4`). This deliberately tests the direct multi-source/multi-target shape, not a claim about all possible ELK models.

The probe ran each deterministic model twice. The normalized geometry fingerprints matched within each pair. Timing is deliberately not treated as a benchmark: it is included only in the raw output for provenance and varies by process warm-up.

### 3.2 Reproduced output

Full JSONL is in [`evidence/layout-probe-output.jsonl`](evidence/layout-probe-output.jsonl); source is [`evidence/layout-probe-source.cjs`](evidence/layout-probe-source.cjs).

| Engine / model | Nodes / edges | Bounds | Node overlaps | Measured polyline crossings | Stable geometry |
|---|---:|---:|---:|---:|---|
| Dagre direct-explicit | 154 / 170 | `3986 × 10762` | 0 | 48 | yes |
| Dagre family-unit | 266 / 270 | `3184 × 18162` | 0 | 3 | yes |
| ELK explicit-parent | 154 / 170 | `2983 × 7504` | 0 | not measured | yes |
| ELK family-unit | 266 / 270 | `2581.714 × 11516` | 0 | not measured | yes |
| ELK native hyperedge 2×4 | — | — | — | — | **FAIL** |

The family-unit model therefore has a concrete, bounded quality signal: in this fixture Dagre crossings fell by 45 (48 → 3), and width fell by 802 units, at the cost of 112 additional scene nodes and 7400 additional height units. This is an expected geometry tradeoff, not a user-facing quality result. It needs an actual SVG candidate and visual review against REF04/06/09.

### 3.3 ELK source evidence and limitation

The official ELK JSON contract says:

- extended edges may have multiple sources and targets and therefore be hyperedges, but “many layout algorithms don't support hyperedges” ([ELK JSON format lines 115–130](https://github.com/eclipse-elk/elk/blob/7da82fb13080b4a597967e320cb841dc3b1bfd9d/docs/content/documentation/tooldevelopers/graphdatastructure/jsonformat.md#L115-L130));
- edge sections can meet at junction points ([lines 134–156](https://github.com/eclipse-elk/elk/blob/7da82fb13080b4a597967e320cb841dc3b1bfd9d/docs/content/documentation/tooldevelopers/graphdatastructure/jsonformat.md#L134-L156));
- junction points are intended as split/merge points for rendering cues ([lines 159–173](https://github.com/eclipse-elk/elk/blob/7da82fb13080b4a597967e320cb841dc3b1bfd9d/docs/content/documentation/tooldevelopers/graphdatastructure/jsonformat.md#L159-L173)).

The same ELK commit's layered metadata lists `junctionPoints` and `hypernode` among supported options ([`Layered.melk` lines 175–188](https://github.com/eclipse-elk/elk/blob/7da82fb13080b4a597967e320cb841dc3b1bfd9d/plugins/org.eclipse.elk.alg.layered/src/org/eclipse/elk/alg/layered/Layered.melk#L175-L188)). However, its importer says “We don't support hyperedges” and calls `checkEdgeValidity` ([`ElkGraphImporter.java` lines 396–406](https://github.com/eclipse-elk/elk/blob/7da82fb13080b4a597967e320cb841dc3b1bfd9d/plugins/org.eclipse.elk.alg.layered/src/org/eclipse/elk/alg/layered/graph/transform/ElkGraphImporter.java#L396-L406)); the check throws when `edge.isHyperedge()` is true ([lines 1301–1314](https://github.com/eclipse-elk/elk/blob/7da82fb13080b4a597967e320cb841dc3b1bfd9d/plugins/org.eclipse.elk.alg.layered/src/org/eclipse/elk/alg/layered/graph/transform/ElkGraphImporter.java#L1301-L1314)).

The transient `elkjs@0.12.2` run reproduced the same boundary for the tested fixture twice:

```text
java.lang.IllegalArgumentException: Passed edge is not 'simple'.
```

This is a strong negative for treating a direct 2-source/4-target edge as the default current ELK layered input. It is **not** proof that every ELK hyperedge configuration, port arrangement or compound graph fails. ELK's open issues also retain unresolved routing/junction concerns: [#374](https://github.com/eclipse-elk/elk/issues/374), [#770](https://github.com/eclipse-elk/elk/issues/770), and [#771](https://github.com/eclipse-elk/elk/issues/771).

### 3.4 Proposed bounded mechanism

For an owner-directed experiment, represent a family unit as a semantic scene object:

```text
FamilyUnit {
  id: stable hash of sorted admitted parent IDs + scope
  parentIds: admitted parent relation endpoints
  childIds: admitted child relation endpoints
  sourceRelationIds: original evidence-bearing relation IDs
  layoutRole: routing-only, non-person
}
```

At build time, the layout adapter may lower that object to an intermediate connector node for Dagre or ELK. At render time, the specialized SVG engine should decide whether to show a subtle junction, a spouse glyph, or only the routed branches according to the view. The connector must never replace the individual edges in the semantic scene model. L0/L1 can use it for legible family branching; L2 can render direct evidence-bearing parent edges and separate spouse/legal/tradition styles.

The next check should use real fixtures for REF06 (the 12 sons) and REF09 (Abraham family), then compare:

- crossings and long-edge detours;
- connector/branch membership and parent role labels;
- anchor continuity during L0→L1;
- keyboard and screen-reader exclusion of routing-only connectors;
- return camera/context after opening a person and evidence panel.

No custom router or new dependency should be implemented before that bounded comparison is accepted by the Product owner.

---

## 4. MAPS: current MapEngine evidence

### 4.1 Existing engine is the shared runtime

At the Product anchor, both native map pages load the shared engine and boot a route through the common runtime:

- [`AvraamMap.astro` lines 131–149](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/karty/avraam/AvraamMap.astro#L131-L149) loads `../_engine/map-engine.js` and calls `GBMapRuntime.bootEngineRoute` with `route.json` and `base.svg`.
- [`IshodMap.astro` lines 107–129](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/src/components/karty/ishod/IshodMap.astro#L107-L129) does the same and applies a route capability/uncertainty authority boundary.
- [`map-engine.js` lines 4024–4036](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js#L4024-L4036) exports the shared data, state, layer and rendering API, including `createMap`, with version `0.60.0`.

This is direct evidence for **KEEP MapEngine**. A competing geographic engine would duplicate lifecycle, state, panels, route capabilities, and cleanup rather than solve the observed contract gap.

### 4.2 Authored geometry has precedence, but the fallback is broad

The current rendering source is explicit:

- [`map-engine.js` lines 2342–2355](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js#L2342-L2355) validates authored `stage.paths` and marks them `source:'authored'`;
- [`map-engine.js` lines 2443–2459](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js#L2443-L2459) otherwise builds `M…L…` geometry from the array order of all places in each stage and marks it generated.

The exact-anchor census in [`evidence/map-source-census.json`](evidence/map-source-census.json) found 11 route JSON files across five archetypes:

- Avraam: 15 authored paths, no fallback stage;
- the other 10 datasets: zero authored paths and at least one generated fallback stage;
- those 10 include route, political, overview, thematic and territorial datasets;
- Shvatim is territorial and contains 13 `regions` in its route JSON.
- The current MapEngine validator returned zero errors for all 11 route files (one Avraam warning); this is a structural route check, not proof that every declared geometry field is rendered.

The route schema requires core route fields but has `additionalProperties: true` and no `regions` property ([`route.schema.json` lines 7–8 and 101–126](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_shared/route.schema.json#L7-L8)). A source search of the exact `map-engine.js` blob found no `route.regions` read path; `region` occurrences are semantic zoom/CSS labels, not a route-region renderer. Therefore a territorial dataset can pass the core route schema while its polygon collection is not consumed by the shared interactive engine. Because Shvatim is withheld/placeholder at this anchor, this is a **future publication risk**, not a confirmed current user-visible defect.

The coordinate registry adds another preservation boundary: Levant and Mediterranean both use a nominal `1900 × 1430` viewBox, but the registry says they are different geographic families; Mediterranean has `kmPerUnit: null` and no base geometry ([`coordinate-spaces.json` lines 2–58](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/data/atlas/coordinate-spaces.json#L2-L58)). The existing contract also states that equal nominal viewBoxes are not one coordinate space ([`ATLAS-CONTRACT-2026-07-10.md` lines 72–82](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/ATLAS-CONTRACT-2026-07-10.md#L72-L82)). Shared interaction primitives may be reused, but camera state, scale claims, base geometry and geospatial meaning must remain family-qualified.

### 4.3 Bounded MAPS mechanism to test

**Keep:** `MapEngine` load/normalize/mount/cleanup, route capability projection, authored geometry precedence, URL state, story/tour/place navigation, semantic zoom, panel/fallback behavior and existing native consumers.

**Adapt:** add explicit route-level geometry intent, for example:

```text
routeGeometry:
  mode: authored-route | generated-ordered-route | no-route-geometry
  source: route.json | build registry | none
  failClosedForArchetypes: [political, territorial, thematic, overview]
```

The exact field name is an owner decision; the mechanism is the important part. A `route` map may opt into an ordered generated itinerary only when its order is editorially meaningful. A territorial or political map should render regions/polities from an explicit geometry contract, or show a truthful unavailable state; it should not inherit a journey polyline merely because places carry a `stage` integer.

The minimum independent validation fixture is four existing consumers:

1. Avraam — positive authored-path control;
2. Ishod — route consumer with current generated fallback and uncertainty authority;
3. Shvatim — 13-region territorial consumer;
4. one political or thematic withheld route — generated fallback must not be silently presented as authoritative geometry.

The acceptance must compare interactive, static/no-JS and sheet/export projections by feature ID and geometry source. It must include a browser witness before any production claim. Do not create `MapEngine v2` or a second map renderer for this work.

---

## 5. Classifications and architectural impact

| Evidence / mechanism | Classification | Meaning now |
|---|---|---|
| Publishable adapter policy, relation-level evidence, separate spouse/legal semantics | **KEEP** | Preserve as the genealogy data/semantic boundary. |
| Current folded-edge `pathIds` and non-assertive collapsed path | **KEEP** | Preserve evidence honesty when L0/L1 hides people. |
| Original REF04/06/09 and map 05/13/15 compositions | **RECOVER / REFERENCE** | Use as owner-intent A in the visual loop, never as data truth. |
| `FamilyUnit` routing-only scene primitive | **ADAPT** | Candidate build-time lowering for a specialized SVG engine; retain source edges. |
| ELK family-unit layout with explicit simple edges | **EXPERIMENTAL** | Compare against Dagre/custom layout on real fixtures; no runtime dependency decision. |
| Direct ELK 2-source/4-target hyperedge tested here | **REJECT as default / REVERIFY if modeled differently** | Bounded negative; exact tested shape fails. |
| Native ELK hyperedge/junction behavior in general | **UNPROVEN** | Official schema is broader than the tested layered runtime path; needs a deliberately modeled port/compound experiment if still desired. |
| Current MapEngine shared runtime | **KEEP** | Existing owner boundary and working consumer; improve in place. |
| Authored route geometry precedence | **KEEP / ADAPT** | Keep precedence; make generated fallback intent explicit. |
| Automatic ordered path fallback across non-route archetypes | **REJECT as implicit behavior** | Fail closed or require explicit archetype capability/geometry. |
| A second geographic engine or universal renderer | **REJECT** | Not necessary from this evidence and conflicts with the current contract. |
| Semantic zoom threshold/anchor discrepancy | **REVERIFY** | Source drift is proven; visual/runtime impact is not. |

No item above is a Product implementation or a current MASTER disposition.

---

## 6. Independent checks actually performed

### Source / artifact checks

- Product tree and Contents blobs were read at exact SHA `850a1ca...`; source blob IDs are recorded above and in the evidence output.
- The original six reference images were opened, not inferred from filenames or descriptions.
- Current Product open PR state and AuditRepo PR #734 were inspected; no ownership was assumed from historical reports.
- ELK official JSON documentation, layered declaration, importer source and open issues were read at the recorded ELK commit/state.
- The layout probe ran each deterministic model twice and compared normalized geometry fingerprints.
- The route census read all 11 `karty/*/route.json` files at the Product anchor and loaded the exact current MapEngine module for pure normalization/capability checks.

### Not performed

- No Product Astro build or dependency install from Product.
- No Playwright/browser run against `/rodosloviye/`, `/karty/avraam/`, `/karty/ishod/` or any withheld map.
- No screenshot comparison of current Product B versus candidate C.
- No owner visual acceptance, performance/FPS result, accessibility result, mobile result, reduced-motion result or live production claim.
- No independent second agent/witness has accepted the proposed family-unit mechanism.
- No claim that ELK layout quality is better than Dagre in a reader-visible scene; the measured crossing count is an isolated polyline calculation.

---

## 7. Validation wave and next research direction

### GENEALOGY bounded fixture

1. Use the exact current adapter and publishable relation records; materialize `FamilyUnit` objects without changing the Product data contract.
2. Test REF06's twelve real sons and REF09's Abraham family, including spouse, mother, father, legal and disputed classifications.
3. Compare current Dagre, ELK family-unit lowering and one deterministic custom/SVG route strategy on the same fixture.
4. Assert: no overlap, edge endpoint membership, no invented relation IDs, role/evidence preservation, anchor continuity, deterministic output and routing-only connector exclusion from person search/a11y.
5. Run the full visual loop: original owner reference A, actual current Product B and exact candidate C at desktop, mobile, short landscape, light/dark, L0→L1→L2, person→evidence→return.

### MAPS bounded fixture

1. Keep the existing MapEngine and current route owners.
2. Specify route-geometry intent in the existing route contract rather than branching the renderer.
3. Validate Avraam authored paths, Ishod generated fallback, Shvatim regions and one political/thematic map.
4. Add no new general guard until a real cross-projection failure is witnessed; then use the existing route/data/MapEngine validation lane.
5. Compare interactive, static/no-JS and sheet/export geometry/source statuses by stable feature ID. Respect coordinate-family boundaries and do not report km for uncalibrated Mediterranean space.

### Promotion boundary

If the next wave proves an active necessary defect, a verifier may deduplicate it into the existing `MASTER_BUG_MATRIX.md` under the appropriate owner; if it remains an optional architecture experiment, keep it in the existing work/research channels. This intake intentionally makes no MASTER or WORK_QUEUE change.

## 8. Summary for verifier

- **Strongest positive:** an actual current 154-person/170-parent fixture supports a routing-only family-unit experiment; two independent runs were deterministic, with 48→3 Dagre polyline crossings in the bounded comparison.
- **Strongest negative:** the tested native ELK 2-source/4-target hyperedge fails with the exact `Passed edge is not 'simple'` error; direct hyperedges must not be treated as ready architecture.
- **Strongest MAPS boundary:** current MapEngine is shared by Avraam and Ishod; authored path geometry is authoritative, but generated fallback is broad enough that archetype intent must be made explicit before returning non-route maps.
- **Current uncertainty:** no browser/current baseline/candidate comparison and no owner sign-off. The package supports a bounded next experiment, not Product release or engine adoption.
`