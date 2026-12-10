# Self re-verification (micro / meso / macro / original)

Before publishing I attacked my own four load-bearing claims. Results:

## 1. "The corpus needs 75 rows" — VERIFIED, and it is the crux
Longest path over the 170 paternal edges = 75 generations; every engine in the sweep returns
74–75 rows. Negative control inside the sweep: `dagre/longest-path` returns 75 rows while
displacing **75 of 154 persons off their own generation**, and ELK's variants displace 10.
So "fewer rows" is only reachable by breaking generation fidelity — which a biblical genealogy
cannot do. This also means my row figures are not a Dagre artefact.

## 2. "A renderer/engine change cannot fix it" — VERIFIED, with its exact boundary
Eight configurations, height change 0 %, card size change 0 px (`elk/mrtree` +2 px).
Boundary stated honestly: this falsifies *composition* improvement from engine choice. It does
**not** argue against an own SVG-first engine — an own engine is precisely what lets us change
the *scene model* (§5). It also does not falsify renderer work for interaction, accessibility,
nested SVG or print.

## 3. "Couple containers do not fix composition" — VERIFIED
I expected this to help and it did not (75 rows → 75 rows). Recording it as a negative result
required resisting the flattering reading of my own experiment; the spouse-adjacency win is
real but is a separate, smaller claim.

## 4. "The shipped initial view is 2–3 % of the corpus" — PARTIALLY VERIFIED, gap named
My arithmetic gives 5/5 anchors visible; the live route string says «Показано 3 из 154». The
divergence is in the label-collision pass (`projectGenealogy` / `boxesOverlap`), whose exact
box/scale/gap inputs I cannot execute without the deployed bundle (no browser available — see
REPORT §8). **Both readings agree the view shows < 4 % of published persons.** No precise
count is asserted as a visual claim; a W4 browser witness is required.

## 5. Numbers re-derived from the raw evidence file
I recomputed every figure in the report directly from `evidence/*.txt` rather than from my
notes. One figure was **wrong in my first draft and is now fixed**: I had written "53 rows with
exactly 1 node / 73 near-singleton rows"; the measured distribution is 31 rows with 1 node and
**65 of 75 rows with ≤2 nodes** (2:34, 1:31, 3:6, 4:2, 16:1, 13:1). The corrected figure is
still the intended point — 87 % of rows carry at most two persons.

## 6. Historical claim checkpoint
`layout-l0.json` bbox 1 360 × 1 388 / 24 nodes (10 spine + 14 mega) was read from the committed
JSON, and `genealogy-l0-preview.svg` was rasterised and **looked at**, not inferred. The
"zero runtime consumers" claim is a `grep` over `src/` at the anchor plus the explicit runtime
boundary regex; it is a source claim, not a browser claim.

## 7. What I deliberately did **not** claim
- No visual acceptance of anything, including my own candidate.
- No MASTER arithmetic change, no matrix edit, no new matrix.
- No claim that the July corpus counts (`+764 имён`) are correct or publishable.
- No performance claim from a browser; all timings are Node 22 in this sandbox.
- No MAPS finding — I inspected `karty/_engine/map-engine.js` (4 041 lines, live viewBox camera,
  minimap, declutter) and found no comparable geometric root to report. Reporting nothing there
  is the honest result, not an omission.
