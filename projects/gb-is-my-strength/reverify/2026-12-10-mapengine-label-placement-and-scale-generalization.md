# Label placement and scale-aware generalization in the existing MapEngine — independent research

**Date:** 2026-12-10

**Scope:** Read-only architecture review of biblical-map label placement and scale behavior. No Product or Research changes, no new renderer, no visual/product acceptance, and no new defect/MASTER assertion. This note is independent research, not a Product decision or a competing MAPS plan.

**Product source anchor:** `main` at `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`. Recheck that exact source before applying observations to a later head.

## Question and bottom line

How should cartographic label-placement and generalization research inform the existing MapEngine, without treating a general-purpose tile renderer as the target or changing biblical facts to make a composition fit?

**Bottom line:** preserve the current route-data and MapEngine ownership boundary. Improve label behavior by measuring its actual browser scenes and by making scale/purpose decisions explicit and testable. The useful research transfers are: (1) a declared priority model, (2) multiple candidate placements with feature association, (3) scale-and-purpose-specific content/symbol decisions, and (4) accountable clusters/omissions. None requires a second geographic engine, an all-labels-visible rule, or a wholesale MapLibre port. Source review alone does not demonstrate a runtime performance or visual defect.

## What the exact Product source currently does

I read the following Product blobs at the source anchor above, not a stale local Product checkout:

- [`karty/_engine/map-engine.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/karty/_engine/map-engine.js) — blob `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19`, 243,915 bytes.
- [`scripts/atlas-labels.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/atlas-labels.js) — blob `0530491fadcc52403a5edab0b95ce5623328b246`.
- [`data/atlas/generated/labels-levant.json`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/data/atlas/generated/labels-levant.json) — blob `bc14e45459a1e45ed254e94ea6f56b6fc5287df1`.
- [`scripts/atlas-labels-contract-test.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/scripts/atlas-labels-contract-test.js) — blob `db6f908e3067d57e546282bf9f74e567ee043d76`.
- [`scripts/atlas-label-audit.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/scripts/atlas-label-audit.js) — blob `611c89b97da01865f843f5777ef11334b8cce58c`.
- [`scripts/avraam-reference-baseline.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5/scripts/avraam-reference-baseline.mjs) — blob `9e4965564db38141bd5ec87f1fe713a7394e1a09`.
- [`docs/ATLAS-CONTRACT-2026-07-10.md`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/ATLAS-CONTRACT-2026-07-10.md) — blob `55eee089626fce8f37c6329467f44af00964366e`.
- [`docs/MAPS-ADR-2026-06-21.md`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/MAPS-ADR-2026-06-21.md) — blob `2be71a2e58d109d2f4b34d6a4484b01a2f2983de`.

### Runtime route MapEngine

The current route renderer is an SVG/viewBox MapEngine. Its semantic-zoom bucket is computed from authored map width, with rendered CSS-pixel density resolving narrow portrait cases; buckets are `overview`, `region`, and `detail` (`map-engine.js` around lines 1379–1401). Applying a viewBox updates screen-space anchors, the scale bar, minimap view rectangle and schedules a single animation-frame label-declutter pass (around lines 2009–2040).

The runtime declutter pass (around lines 2042–2268):

- measures real rendered text/plates with SVG text metrics and browser `getBoundingClientRect`, and reserves the visible canvas edge, open dossier and visible controls;
- ranks an open dossier / active place first, then story focus, story context, other place labels, waypoints and basemap/route annotations;
- tries the authored position, then a horizontal mirror for eligible non-centred labels; if neither fits without conflict, it suppresses the lower-priority label;
- intentionally retains active-story focus and open-dossier anchors even where they still collide, to avoid losing the reader’s semantic anchor; and
- reruns after view changes and font loading.

This is more than static authored placement: it handles actual screen geometry, controls, fonts, focus and changing camera state. It is nevertheless a **greedy, two-position runtime solver**, not a global multi-candidate optimizer. The priority is mostly story role and active state, not one explicit, inspectable cartographic importance policy; the runtime’s two placements are authored plus mirrored, while the build-time Levant label pipeline below has a different candidate model. The source also uses `accepted.some(...)` for each candidate after measuring its box, so worst-case conflict comparisons grow quadratically with the number of placeable labels. That is a code-shape performance risk only: no scene-size benchmark, long-task trace or frame-time result was taken here.

The current source has a separate geometric label audit and an Avraam reference-baseline browser contract. The latter includes eight desktop/tablet/mobile viewports and checks collisions/clipping in story and overview states. These are existing verification surfaces, not evidence that all map routes, layers, candidate scenes or the current live rendering pass. Its contract allows small overlap limits in some story states and explicitly protects story focus hierarchy; tightening it without understanding that semantic exception would break the existing contract rather than improve it.

### Separate build-time Levant label pipeline

The current `scripts/atlas-labels.js` is a useful but deliberately narrower subsystem: its header says it generates the static Levant atlas/minimap labels in 1900×1430 viewBox units. It sorts by rank, cross-map reuse and stable ID; tries eight near and eight leader-line anchors; checks markers, route corridors and already placed labels; and demotes labels through `far → mid → close → detail`. It clusters only the explicitly reported Jerusalem neighborhood. Its output partitions every input ID into placed labels, cluster members, hidden-at-static, unresolved or excluded records; unresolved rank-1/rank-2 labels fail the gate. Contract tests cover input-order determinism, full ID partition, cluster membership, fail-closed cases and generated-output parity.

That generator is **not** the route MapEngine runtime solver: it uses one authored viewBox, estimated text width, static ranks and build-time generated output. Do not treat it as a ready-to-copy runtime engine, or infer that its one Jerusalem cluster defines valid clustering for every biblical map. Its narrowness is a strength: data/geometry assumptions and test oracle are explicit.

### Exact-main receipt and historical disposition

The generated file at this exact `main` anchor partitions **123** cards: 49 placed (15 far / 11 mid / 23 close), 14 Jerusalem-cluster members, 15 hidden at static scale, 0 unresolved, and 45 excluded (21 without Levant placement / 6 with a parent / 18 region records). The record is an **inventory/partition**, not evidence that all 123 entities should be painted on one map. Its counted exclusions and IDs are valuable precisely because “not on this Levant sheet” is different from “does not exist.”

Relevant history was checked against the current file, with these bounded dispositions:

| Classification | Exact history and scope | Disposition |
|---|---|---|
| **KEEP / ADAPT** | [MapEngine v0.53 label-model commit `42056960219a902ba75686b6e8ff3be1b46c4c06`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/42056960219a902ba75686b6e8ff3be1b46c4c06): additive 8-position `place.labelAnchor`, `place.leader{dx,dy}`, legacy `side` compatibility, and the label-background offset correction in `karty/_engine/map-engine.js`; related route data and audit logic in that commit. Current `map-engine.js` header is v0.60 and still names the v0.53 label model as the retained compatible mechanism. | Keep the authored anchor/leader data model and backward-compatibility; adapt its old geometry audit to actual browser text metrics and current map compositions. The commit’s historical “0 overlaps” statement is not a current all-routes or live visual receipt. Do not restore its old preview styling as the target. |
| **KEEP** | [PR #2504, merged as `6549ce69432239a2e589f4e316a4f0eae6c93542`](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2504), then included in Product `main@850a1ca…` (compare: 11 commits ahead, 0 behind). It changes `scripts/atlas-labels.js`, its contract test and generated report. | Keep the full input-ID accounting/fail-closed checks. The owner’s exact merge receipt says the drawing stayed byte-for-byte in place; this is an accounting hardening, not a new map visual. |
| **KEEP / ADAPT** | [rank-normalization commit `0fdfd96f707a166e660cdd88236cc47a7bd09439`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/0fdfd96f707a166e660cdd88236cc47a7bd09439), ancestor of current `main` (compare: 93 commits ahead, 0 behind). | Retain optional-rank normalization and deterministic ordering protections; do not treat absent rank as corrupt data or rely on unstable input order. Current contract tests encode these behaviors. |
| **REJECT as current direction** | The proposed parallel `karty/_engine/v2/` section in [MAPS-ADR-2026-06-21.md](https://github.com/FedorMilovanov/gb-is-my-strength/blob/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5/docs/MAPS-ADR-2026-06-21.md) is explicitly marked superseded by ATLAS-CONTRACT §1/R1. | Do not resurrect a second map engine from this historical plan. This does not settle how the separate sheet visual language is implemented or owner-accepted. |

**Documentation drift worth preserving, not silently repairing here:** the current runtime file header calls the renderer v0.60, while ATLAS-CONTRACT §1 still describes the additive runtime as v0.52. The strategic R1 wording (“evolve existing engine, not second engine”) is consistent; only the version snapshot is stale. This read-only note does not modify Product authority.

Separate owner direction calls for a new sheet visual language while preserving/re-authoring useful logic and data; that visual direction must not be confused with a mandate to polish the old dark map skin. This note addresses label/generalization concepts only and does not settle any Product visual or engine ownership decision.

## What the research supports

### 1. Label placement is an optimization trade-off, not a binary hide/show switch

Christensen, Marks & Shieber’s empirical study formulates point-label placement around conflicts between text, features and other labels; candidate-position preferences; and, where allowed, which features remain unlabeled. It finds the general optimization problem hard and compares practical heuristics rather than claiming one exact always-optimal solution ([ACM TOG 14(3), 1995](https://doi.org/10.1145/212332.212334); [author-hosted paper](https://merl.com/publications/docs/TR94-12.pdf)). This matches the MapEngine’s pragmatic approach, but suggests making the objective explicit: preserving key named places and their label-to-marker association may be more important than maximizing raw label count.

Mapbox’s public implementation guide describes collision filtering, ordered candidate anchors and explicit label hierarchy; it also notes that collision suppression can leave many labels hidden, motivating variable anchors ([label-placement guide](https://docs.mapbox.com/help/dive-deeper/optimize-map-label-placement/)). This is a design reference, not a reason to import its rendering stack. MapLibre’s style model additionally exposes independent label min/max zoom and sort keys ([Style Specification: layers](https://maplibre.org/maplibre-style-spec/layers/)). Those concepts map to the existing engine’s semantic buckets and explicit priority data better than its tile/vector-source implementation does.

A recent preprint reports a user study of nearly 800 participants and more than 45,500 pairwise comparisons; it found a preference for labels above point markers over traditional top-right placement, and reports 12.5% label coverage preference on blind maps ([Bobák, Čmolík & Čadík, 2024 preprint](https://arxiv.org/abs/2407.11996)). This is useful evidence that conventional anchor order is not universal. The blind-map density result is not a default density target for a biblical atlas: its task, map purpose, text, symbols and audience differ. Treat it as a candidate for focused Product user comparison, not as a numerical acceptance threshold.

### 2. Scale-dependent generalization must be purpose- and feature-aware

Cartographic generalization is not just geometry simplification. The Penn State cartography text distinguishes content operators (add/eliminate/reorder/reclassify), geometry operators (simplify/aggregate/displace), and symbol operators (adjust how features are drawn); it stresses that multi-scale web maps need an appropriate level of detail at each scale and that purpose mediates what belongs on the map ([Penn State GEOG 486: Generalization Operators](https://courses.ems.psu.edu/geog486/node/913)). Roth, Brewer & Stryker’s multiscale typology treats **label** as its own fourth operator category alongside content, geometry and symbol ([*A typology of operators for maintaining legible map designs at multiple scales*](https://doi.org/10.14714/CP68.7)).

For biblical route and event maps, this distinction protects meaning:

- **Content:** choose which labels/overlays are visible for a scale and task, but preserve the source entities and an accessible way to discover them. Hidden label is not removed fact.
- **Geometry:** line simplification may reduce route detail, but preserve the route’s order, connectivity, direction and uncertainty; never infer a route or coordinate from the label layout.
- **Symbols:** alter label size/weight/halo or collapse detail at overview scale without changing the underlying location evidence.
- **Displacement/leader:** any visual offset must remain explicitly a display placement tied to the stable place ID; it must not rewrite the canonical coordinate or imply a more precise location.
- **Cluster/aggregate:** only use a declared semantic grouping with explicit member IDs and a meaningful expansion path. Proximity alone can visually imply shared status or identity where none exists. The current Jerusalem cluster’s explicit member list is a useful precedent for auditability, not a universal grouping rule.

This is why general geographic tile-map advice (point clustering, vector tiling, simplifying layers) is conditional: the official [MapLibre large-data guide](https://maplibre.org/maplibre-gl-js/docs/guides/large-data/) is directed at large GeoJSON datasets and tiled maps. A small SVG scene with hand-authored, evidence-bearing places has different bottlenecks and semantics; adopt only measured, relevant techniques.

## Architecture implications for the existing MapEngine (research, not implementation directions)

1. **Keep the existing camera, route data and engine boundary.** A map-specific issue should first be expressed in the current `route.json` / place IDs / authored label data and the existing engine’s rendering pipeline. Do not add a second geographic engine based on label literature.
2. **Separate authored semantic rank from placement preference.** A high-priority label should not win merely because its source array happens to occur first. Keep importance/rank tied to map purpose and evidence, while anchor order is a separate visual preference. Any priority changes need explicit product review because they change which place names users see.
3. **Use a small, deterministic candidate set before a larger optimizer.** The existing authored anchor + mirror runtime is predictable; if a proven scene needs more placements, test a bounded ordered candidate set (for example the same eight-direction vocabulary already used by the build-time pipeline), ranking placements by label-feature association, map/control fit and conflict count. Stable tie-breaks and deterministic output matter. A global or stochastic optimizer is not automatically justified for a browser render.
4. **Keep LOD as rendering policy, not data deletion.** Make scale buckets and label/overlay visibility declarative per map purpose. Preserve identity, panel/search access and evidence even when a label is not painted. Use cluster semantics only where the data explicitly declares members and the UI can expand them.
5. **Measure before optimizing the solver.** On exact current Product candidates, capture count of participating labels/annotations/waypoints, font-metric/layout time, declutter duration, long tasks, interaction frame-time during pan/zoom, collision/suppression/focus-anchor exceptions, and mobile/desktop visual outcomes. Compare representative sparse, dense-city, route-corridor and disputed/uncertainty scenes at matched scales. Do not infer a material performance problem from the asymptotic code shape alone.
6. **Preserve the proper visual decision boundary.** Runtime technical PASS, clean label geometry and engine reuse do not equal owner acceptance of the sheet’s reference-led art direction. Use original/owner references and actual Product screenshots for a future visual iteration; this source-only review makes no such visual claim.

## Verification boundary

- **Source verified:** Product main SHA `850a1ca…`; current map-engine, atlas label generator, generated Levant labels, label contract tests, route-baseline checks and the cited map architecture text.
- **Literature checked:** point-label optimization, variable anchor/collision concepts, scale/purpose-aware cartographic generalization, and user-study caveats.
- **Not run:** Product scripts or builds; browser rendering; screenshot matrix; FPS/frame-time/long-task measurement; route-by-route label audit; mobile test; visual review; live/deployed comparison.
- **Conclusion status:** independent architecture research only. No confirmed Product defect, accepted improvement, owner decision, or release claim.

## References

- Christensen, J., Marks, J., & Shieber, S. (1995). “An Empirical Study of Algorithms for Point-Feature Label Placement.” *ACM Transactions on Graphics*, 14(3), 203–232. https://doi.org/10.1145/212332.212334
- Mapbox. “Optimize map label placement.” https://docs.mapbox.com/help/dive-deeper/optimize-map-label-placement/
- MapLibre. “Layers — MapLibre Style Specification.” https://maplibre.org/maplibre-style-spec/layers/
- MapLibre. “Optimising MapLibre Performance: Tips for Large GeoJSON Datasets.” https://maplibre.org/maplibre-gl-js/docs/guides/large-data/
- Bobák, P., Čmolík, L., & Čadík, M. (2024). “From Top-Right to User-Right: Perceptual Prioritization of Point-Feature Label Positions.” arXiv:2407.11996v2. https://arxiv.org/abs/2407.11996
- Penn State, GEOG 486. “Generalization Operators.” https://courses.ems.psu.edu/geog486/node/913
- Roth, R. E., Brewer, C. A., & Stryker, M. S. (2011). “A typology of operators for maintaining legible map designs at multiple scales.” *Cartographic Perspectives*, 68, 29–64. https://doi.org/10.14714/CP68.7
