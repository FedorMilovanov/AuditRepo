# REPORT — G09 genealogy atlas: the layout model is the root, not the renderer

- Agent: `arena-0d90a7bb`
- Date: 2026-12-10
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (live Pages deployment `850a1ca4`)
- Research basis: independent measurement first, then external gold research, then cross-check against the owner's own July 2026 build-time artwork and against the live route.
- Status of this document: **research + reproducible measurement**. It proposes work units; it does not implement them and does not claim visual acceptance.

---

## 0. Why this report exists

Three program documents currently treat the genealogy problem as primarily a **renderer / interaction / composition** problem:

- `docs/GENEALOGY-DEVELOPMENT.md` §4.1 (owner direction 2026-12-09) asks for a spatial L0/L1/L2 atlas, reference-driven, with `#2520` as the G09 delivery unit.
- `AuditRepo PR #734` (G09 COORDINATOR strategy) evaluates `React Flow 12/13`, `ELK.js`, `Dagre`, `G6`, `yFiles`, `PixiJS`, `WebGPU` and recommends an "own TypeScript SVG scene + D3 zoom".
- `#2520` itself specifies the vertical slice (`L0 → Jacob expansion → person → back`).

None of these three contains a measurement of **what geometry the current engine actually produces**, or of **whether a better library can produce acceptable geometry at all**. That gap is this report's subject. It is the one question that must be answered before any renderer investment, because a beautiful renderer over unusable geometry reproduces exactly the failure mode §9 of the mission assignment warns about: a sequence of technical improvements that never approaches the original intent.

**Headline: the current atlas geometry is a 4.8-world-units-wide by 14.8-thousand-units-tall ribbon with 75 generation rows. At the viewport the route actually ships, that is 5 visible persons out of 154 published, drawn as a vertical dotted thread on an empty field. No renderer, zoom curve, animation, or SVG craft can rescue that geometry. Changing the layout library cannot either — measured, §3. The fix is a layout *model* change, and it is small.**

---

## 1. The current geometry, measured

Method: replicate the shipped `src/components/genealogy/layout.ts` constants and call (Dagre `TB`, `ranksep:88`, `nodesep:56`, `NODE_W:172`, `NODE_H:112`) over the **certified publishable projection** `data/genealogy/v2/publishable/{persons,relations}.json` at the anchor. Harness: `artifacts/measure-current.mjs`, `artifacts/render-current.mjs`. Output: `evidence/01-baseline-geometry.txt`.

Published corpus at anchor: **154 persons, 181 relations** (170 `parent`, 10 `spouse`, 1 `legal-parent`). 170 parent edges enter the layout graph (`layout.ts` `resolveParents`), plus maternal links.

| Measure | Value | Consequence |
|---|---|---|
| Layout bounding box | **4 798 × 14 800 world units** (aspect 0.32) | ~3.1× taller than wide |
| Generation rows | **75** | 75 `nodesep`-separated bands |
| Widest row | 16 nodes (row 11); second 13 (row 22) | two fans, 73 near-singleton rows |
| Row occupancy | **31 rows with 1 node; 65 of 75 rows with ≤2 nodes; only 4 rows with >4** | the drawing is a chain with two fans |
| Edges spanning >1 rank | 2 of 170 | Dagre produces a *proper* layered drawing — so long-edge routing is not the problem |
| Fitted zoom for a 1300×850 canvas | **0.053** | a 172-unit card renders **9–10 px wide** |

Reproduce: `node artifacts/measure-current.mjs` → identical numbers.

Two consequences follow directly and are worth stating separately, because they are routinely conflated:

**(1a) The initial view is structurally a near-empty chain.** `fitGenealogyView()` is called on `overviewIds(laidNodes)` — which returns the five `COSMIC_ANCHORS` (`adam, noah, abram, david, jesus`) — then clamped by `OVERVIEW_MAX_ZOOM = 0.26`. The corpus is 75 generations deep, so the height-fit is `714/14800 = 0.048`, far below the 0.26 cap and far below the `getDetailLevel` L0/L1 threshold of `0.30`. Therefore **the shipped initial view is always semantic L0, always shows only the five cosmology anchors, and always frames them as a ~1 350-unit-wide column inside a 26 000-unit-wide viewport.** The live route states this itself: its status bar renders «Обзор · Показано 3 из 154» and its hint «Пунктир — путь через скрытые персоны. Нажмите имя, чтобы раскрыть ветвь» (`src/components/genealogy/GenealogyTree.tsx:664`, `:532`). See `evidence/06-initial-view-reproduction.txt`.

**(1b) The word "Обзор" is a misnomer the code cannot escape.** Because `getDetailLevel` returns L0 for any zoom below 0.30 and the fit cap is 0.26, *zooming out to see more* drops you into a level that shows *less*. The user's mental model ("Обзор = overview of everything") and the implementation ("L0 = five anchors") are opposite. This is a semantic-zoom contract inversion, not a styling problem.

> Cross-check note: my independent derivation gives 5/5 anchors visible, while the live string says 3. The residual is small and I do not hide it: the divergence is in the label-collision pass (`projectGenealogy`/`boxesOverlap`), whose exact box/scale/gap inputs I cannot pin without executing the deployed bundle. **Both numbers agree on the thing that matters: the initial view draws between 2 % and 3 % of the published corpus on an empty field.** A browser witness (W4) is required before any precise visible-count claim — see §8 limitations.

---

## 2. The historical artwork proves the gap is real and was foreseen

The July 2026 build pipeline `scripts/genealogy-build/` still generates, and the outputs are **committed**:

| Artifact | Geometry | Status |
|---|---|---|
| `data/genealogy/v2/build/layout-l0.json` | bbox **1 360 × 1 388** (aspect **0.98**), 24 nodes = 10 spine + 14 mega-clusters | committed, **zero runtime consumers** |
| `genealogy-l0-preview.svg` | renders the whole atlas overview in a near-square field | committed artwork |
| `genealogy-l1-tribes-12.svg`, `genealogy-l1-matthew-luke.svg`, `genealogy-l1-nations.svg` | three L1 archetypes (radial, columnar, listed) | committed artwork |
| `genealogy-app-shell.svg` | the full interface tuning-fork, incl. a minimap built from the real L0 layout | committed artwork |

`layout-l0.mjs` explicitly documents the reasoning that is now missing from the runtime:

> «L0 = мессианский хребет (крупные якоря) на центральной оси … + мега-узлы кластеров по бокам у своей эпохи. Ровно тот визуальный язык, что на референсах владельца…»
> «AM — атрибут карточки, НЕ управляет Y (AM-ось — отдельный слой)»

That is a **deliberate, hand-authored semantic scene**: 10 anchors, 14 real thematic clusters with `+N имён` fans, ~square composition, era rail on the left, minimap. I rendered both artefacts at the anchor and compared them with the owner's references 04/06/09 (opened as images, not read from descriptions).

**Classification: `RECOVER` — with a hard caveat.** The geometry and the intent are exactly what §4.1 of `GENEALOGY-DEVELOPMENT.md` now re-asks for, eight months later. But the artwork is built on the **raw v2 corpus** (`build.mjs` reads TIPNR-derived `persons`/`clusters`, cluster counts like `+764 имён`, `+583 имён`), and the runtime data boundary **forbids** the runtime from reading anything outside `publishable/`:

```
scripts/genealogy-runtime-data-boundary.mjs
  RUNTIME_OWNERS = src/pages/rodosloviye, src/components/rodosloviye, src/components/genealogy
  RAW_V2_PATH = /data\/genealogy\/v2\/(?!publishable(\/|['"`]))/gu   -> fail()
grep -rn "genealogy/v2/build|layout-l0" src/  =>  0 matches
```

So the July atlas is **correct geometry over uncertified data**, and today's runtime is **certified data over broken geometry**. Neither is the product. The path forward is not "restore the SVG" and not "keep the Dagre tree" — it is to bring the July *composition model* onto the certified 154-person projection. This distinction is the single most important architectural statement in this report.

`layout-l0.json` and the SVG artwork are **not currently covered by any guard** — nothing in `src/` or in the runtime contract reads them, and no test asserts their geometry. They can silently rot. That is a real, cheap risk.

---

## 3. Negative control: "the library is the problem" is false

The most expensive plausible mistake available to the program right now is to fund a renderer/engine migration expecting the composition to improve. I tested it.

Harness `artifacts/sweep.mjs`. Eight configurations, all on the same 154-person corpus: Dagre with all three rankers, and ELK `layered` with default, node promotion, post-compaction, `thoroughness=10`, and ELK `mrtree`. Output `evidence/02-engine-sweep-and-negative-control.txt`.

| Config | Size (w×h) | Rows | Fitted zoom | Card at fit |
|---|---|---|---|---|
| dagre/network-simplex (shipped) | 4 970 × 14 912 | 75 | 0.057 | 10 px |
| dagre/tight-tree | 4 970 × 14 912 | 75 | 0.057 | 10 px |
| dagre/longest-path | 8 200 × 14 912 | 75 | 0.057 | 10 px |
| elk/layered default | 3 697 × 14 944 | 75 | 0.057 | 10 px |
| elk/layered + nodePromotion | 3 697 × 14 944 | 75 | 0.057 | 10 px |
| elk/layered + postCompaction | 3 697 × 14 944 | 75 | 0.057 | 10 px |
| elk/layered thoroughness=10 | 3 592 × 14 914 | 75 | 0.057 | 10 px |
| elk/mrtree | 3 649 × 12 376 | 74 | 0.069 | 12 px |

**Result: ELK changes the width by ~25 %, the height by 0 %, and the on-screen card size by 0 px. `elk/mrtree` buys 12 px.**

This is not an ELK defect. It is arithmetic. The corpus DAG has a **longest path of 75 generations** (Adam → … → Christ, with the Luke 3 and Matthew 1 columns). Any layering that respects "a child is one row below its parent" needs ≥ 75 rows. 75 rows × (112 + 88) ≈ 15 000 units. Every engine in the sweep returns 74–75 rows, which is what "correct" looks like.

The only way a ranker goes below 75 rows is to **move people off their own generation** — the sweep makes this visible: `dagre/longest-path` returns 75 rows while placing **75 of 154 persons off their generation**, and ELK's variants each displace 10. That trade is not available to a biblical genealogy: generation is the semantic content, not an aesthetic variable.

> **Conclusion (proven, not hypothesised): a renderer or layered-layout-engine migration cannot fix the atlas composition. The model must give the layout something other than 154 individual generation-slots to stack.** This falsifies the implicit premise of the technology comparison in `PR #734` §4 and in `GENEALOGY-DEVELOPMENT` §4.1's engine framing. It does **not** falsify the SVG-first engine direction — it sharpens it: the engine's value is the scene model, not the SVG.

---

## 4. Negative control: couple-vertex modelling does not help here

The strongest published recipe for family-tree layout (JointJS genogram tutorial, 2026-02; also TimeNets' "local blocks") is to collapse each marriage into one container vertex so partners share a rank and parent-child links leave from the couple midpoint. Our runtime has exactly the defect that recipe targets: **9 of 10 spouse pairs sit on the same row but with a median gap of 808 units (4.7 card widths), max 1 844** — marriages are drawn as long horizontal chords across the field, and 22 two-parent children have parents a median **1 250 units** apart.

So I implemented it. Harness `artifacts/experiment-couple.mjs`, result `evidence/04-couple-vertex-negative-control.txt`:

| Model | Size | Rows | Spouse placement |
|---|---|---|---|
| person vertices (shipped) | 4 798 × 14 800 | 75 | 9/10 same row, median gap 808 |
| couple containers | 4 510 × 16 428 | 75 | **10/10 same row**, gap 196 px (adjacent) |

**Verdict: the couple-container technique fixes spouse adjacency perfectly and does not change the composition at all** (area 71.0 M → 74.1 M units², rows 75 → 75). It should still be adopted — adjacent spouses with mid-point fan-out is a real, cheap quality win, and it is exactly what the owner's reference 09 draws. But it must be filed as a **local correctness/aesthetics** improvement, *not* as the answer to the composition problem. Recording this prevents the program from buying a "we restructured the graph model" story that leaves the ribbon intact.

Corollary for the AI-generated references: reference 09's spouses sit adjacent with a `⚭` connector and children fanning from the couple midpoint — that specific mechanic is worth keeping; its 4-generation depth is not representative of a 75-generation corpus and should not be copied as a whole-canvas composition.

---

## 5. The candidate fix, measured: telescoped generation runs

If the composition problem is "75 rows of mostly one node", the printed-atlas answer — and the answer in the owner's own reference 04 — is that a **long unbranched generational chain is one telescoped list glyph, not N separate cards**.

Define a *run* on the paternal spine: a maximal path where every internal node has exactly one paternal child and at most one paternal parent. On the certified corpus: **5 runs covering 84 of 154 persons**, lengths **40, 25, 8, 6, 5**. (17 branch points, 37 leaves — the real structure is one deep chain plus a handful of fans.)

Lay out the **reduced** graph, then expand each run as a stacked list inside one glyph. Harness `artifacts/candidate-runs.mjs`, result `evidence/03-run-telescoping-experiment.txt`:

| | Shipped (dagre, person vertices) | Candidate (runs telescoped) | Delta |
|---|---|---|---|
| Layout units | 4 970 × 14 912 | **4 455 × 5 568** | height −63 % |
| Rows | 75 | **20** | −73 % |
| Aspect | 0.33 | **0.80** | near-page |
| Fitted zoom (1300×850) | 0.057 | **0.153** | ×2.7 |
| Card width at fit | 10 px | **26 px** | legible |
| Reduced units / edges | 154 / 170 | 75 / 79 | — |

Rendered side by side, the difference is categorical, not incremental: the shipped geometry is a vertical dotted thread; the candidate is a page-shaped atlas in which the deep chain reads as a *list you can scan*, and the two fans (the twelve tribes, the Davidic house) read as *fans*. That is precisely the composition of owner reference 04 — whose whole point is that the golden spine is a **connected column of telescoped runs** with `множество имён` fans hanging off the sides.

Two important honesties about this prototype:

1. **It is a measurement, not a design.** It proves the *geometric budget* changes by an order of magnitude. It has not solved label collision inside a run, run-expansion interaction, or the mobile composition — see §7.
2. **It does not yet exploit the strongest available trick.** Runs are currently collapsed on the paternal spine only, and the two Gospel columns (Matthew 1 / Luke 3) are still drawn as deep chains. A production engine should treat *lineage sequences* — including the two Gospel genealogies, which are **textual sequences, not biological trees** — as their own run type with their own glyph, which is exactly what `docs/GENEALOGY-INTERFACE-SPEC-2026-07-11.md` §4 calls the «колоночный архетип» and what `layout-l1-lineages.mjs` already implemented in July.

**Classification: `ADAPT`.** The idea is present in the project's own July pipeline (`layout-l1.mjs` radial archetype, `layout-l1-lineages.mjs` column archetype, `layout-l1-nations.mjs` list archetype), in `GENEALOGY-INTERFACE-SPEC` §4, and in printed biblical atlases. It is absent from every line of the shipped runtime. It needs a new implementation over certified data, not a restoration.

---

## 6. Capacity: the client-side layout is a cliff, not a slope

`GenealogyTree.tsx` computes the whole layout in a `useMemo` on `[persons, showGolden, showLineage]`, i.e. client-side, in the main thread, over the entire corpus. Measured on Node 22 / this sandbox (`artifacts/capacity.mjs`, `evidence/05-client-layout-capacity.txt`):

| Corpus | Dagre layout time |
|---|---|
| 154 (certified today) | **55 ms** |
| 500 | ~180 ms |
| 1 000 | ~390 ms |
| 2 000 | ~1 030 ms |
| 3 056 (the raw corpus the owner's vision wants visible) | **~2 380 ms** |

Dagre layout is roughly O(n²)-ish in practice here: a 20× corpus costs a 43× layout. On a mid-range phone multiply by 3–6×. So **the same memory that currently ships in a few dozen milliseconds freezes the main thread for 7–14 seconds the moment the certified corpus reaches the scale the owner's references depict.** And because layout runs in a `useMemo` keyed on `showGolden`/`showLineage`, each filter toggle re-lays out the whole corpus.

Two consequences:

- **Layout must move to build time** (this is what `layout-l0.mjs` already says: «layout считается на билде … в рантайме движок только позиционирует по готовым координатам»), or into a worker with the result cached per (corpus, filter) — not recomputed in the render path.
- Any "the engine will handle 3 000 persons" claim must be backed by a measured layout budget at 3 000, not by a renderer benchmark. `PR #734` §6 correctly asks for `154 real / 3056 synthetic` measurements; this table is the first half of that ask.

**Classification: `KEEP` the ReactFlow renderer for now, `MOVE` layout ownership out of the render memo.**

---

## 7. What this means for the architecture and the plan

The mission's own §9 test applies: compare (A) original intent, (B) actual state, (C) candidate.

- **(A) Owner intent** (2026-07-11 spec, 2026-12-09 direction, refs 04/06/09): a large, explorable, near-page-shaped atlas where the golden spine is a legible column, real thematic clusters sit beside it with `множество имён` fans, and semantic zoom opens a cluster into a real family. The July `layout-l0.json` (aspect 0.98, 10 anchors + 14 clusters) *is* that intent, expressed numerically.
- **(B) Actual state**: a 75-row ribbon that ships a 3–5-node view. Aspect 0.32. Card 10 px at fit.
- **(C) Candidate**: run telescoping → aspect 0.80, 20 rows, 26 px cards, same data, same renderer.

By that test C is a genuine move toward A — unlike a renderer swap (§3) or a couple-vertex refactor (§4), which are both "better than yesterday's workaround" while leaving B's defining failure intact.

### Recommended sequencing (this is a proposal, not a decision)

1. **Do not fund a renderer/library migration as the fix.** It is measured not to change the composition. Keep ReactFlow; it is not the bottleneck.
2. **Move layout to build time** and make the scene a first-class artifact over `publishable/` only, preserving the runtime data boundary. This is also the only way to reach the owner's corpus scale (§6).
3. **Introduce a scene grammar with three glyph classes** — *telescoped lineage run*, *thematic cluster with name-fan*, *person card* — and author L0 as the July composition recomputed from certified data: 10 anchors, the real non-empty thematic groupings, near-square bbox.
4. **Adopt couple containers inside the person-card tier** (§4) — cheap, correct, reference-faithful.
5. **Fix the semantic-zoom contract inversion** (§1b): the fitted overview must not be a zoom level that hides content; `OVERVIEW_MAX_ZOOM` and the `getDetailLevel` L0 threshold must be reconciled with the actual bbox, or L0 must be defined by scene semantics rather than by a numeric zoom cut.
6. **Guard the July artwork** so `layout-l0.json` / the L1 SVGs cannot rot silently (they have no consumers and no tests).

### Clean-transition notes (mission §8)

- **Keep**: `publishableAdapter` and its evidence/authority policy (`materializedParentAuthorities`, `reviewGatedParentAuthorities`, `nonTopologicalKinds`), the publication projection boundary and its validator, Dagre itself (as a *precomputed* build-time step), the `folded edge` semantics ("a folded edge is a path, never a newly asserted direct parent relation"), `collapseEdges`' correctness stance, the ReactFlow camera/interaction layer, search/focus/inspector, both themes.
- **Adapt**: `layout.ts` → build-time scene builder; `semanticGraph.projectGenealogy` visibility rule → glyph-aware projection; `overviewIds` → explicit authored anchors (as `layout-l0.mjs` did) rather than a 5-element hardcoded set + fallback.
- **Recover**: the July scene composition and the three L1 archetypes (`layout-l1.mjs`, `layout-l1-lineages.mjs`, `layout-l1-nations.mjs`) — **recomputed over `publishable/`, never imported from `v2/build`.**
- **Reject**: any plan whose success criterion is "ELK/D3/WebGPU renders it"; any restoration that lifts raw-corpus cluster counts (`+764 имён`) into the product; the current "L0 = 5 anchors" overview.
- **Retire** (only after replacement is accepted): the client-side `useMemo` layout; `COSMIC_ANCHORS` as the definition of the overview.

---

## 8. Limitations and independent verification required

- **No browser witness.** Playwright/Chromium download is blocked by this sandbox's egress allowlist (`npx playwright install chromium` → `Download failure`). All geometry above is computed from source + certified data, not screenshotted from the live route. The live route text («Показано 3 из 154», the hidden-person hint) was read from the deployed HTML via a page fetch; **a W4 browser witness on `850a1ca4` at 1440×1000 and 390×844, both themes, is required before any row is admitted as a visual claim.** My count (5) and the live count (3) differ by 2 for a mechanism I can name but not execute — that is exactly the kind of gap a browser witness closes.
- **`resolveParents` faithfulness.** The publishable relation list carries no parent-sex field; I treated `authority: curated-v1-children-index` as the maternal signal, which is the G02 materialization rule. If the adapter distinguishes parents differently, edge counts shift by ≤12 and none of the row/size conclusions change (the 75-row depth is produced by the paternal spine alone).
- **The candidate prototype is not production code** and must not be merged as-is. It exists to make the geometric claim falsifiable.
- **Cross-agent check.** `PR #734` (G09 COORDINATOR) is a careful, source-grounded inventory and I did not find factual errors in its Product-anchor statements. But its §4 technology table and its §6 quality targets both inherit the **unexamined premise** that composition follows from engine choice; §3 here falsifies that premise for the packed-ribbon defect specifically. Its §5 `RECOVER` instinct for the July artwork is corroborated and sharpened: recover the *composition*, over *certified data*, with the runtime boundary respected. `PR #734`'s warning "no numerical superiority claim" is right and this report adds the missing numbers it declined to assert.

## 9. Proposed work units (for the integrator — not written into MASTER by me)

I do not own MASTER rows. Exact proposed formulations, with evidence, acceptance criteria and owner boundary, are in `PROPOSED_WORK_UNITS.md`. Summary:

| Proposed ID | One-line |
|---|---|
| `SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` | The atlas ships a 75-row, 14 800-unit ribbon rendering 2–3 % of the corpus in its initial view; root cause is a person-per-generation layout model, and no layered-engine or renderer choice changes it. |
| `GBS-GENEALOGY-OVERVIEW-CONTRACT-INVERSION` | Fitted "Обзор" is always semantic L0 (5 anchors) because the fit cap 0.26 < the L0 threshold 0.30, so zooming out shows less. |
| `GBS-GENEALOGY-SPOUSE-ADJACENCY` | 9/10 spouse pairs are 4.7 card-widths apart; couple-container modelling brings all 10 adjacent and fans children from the couple midpoint, at zero composition cost. |
| `SYS-GENEALOGY-LAYOUT-CAPACITY` | Client-side whole-corpus layout in a render memo: 55 ms at 154 persons, ~2.4 s at 3 056; must move to build time before corpus growth. |
| `GBS-GENEALOGY-JULY-ARTWORK-UNGUARDED` (WORK_QUEUE) | `layout-l0.json` + L1 SVG artwork have zero runtime consumers and zero tests; risk of silent rot. Optional/cheap. |

## 10. Next research direction (highest value, not yet done)

The run-telescoping prototype reveals where the real design work is, and it is **not** in renderers:

1. **Glyph grammar for a telescoped run.** How many generations per glyph before it becomes unreadable? How does a 40-generation run degrade at 390 px? What is the label/entropy budget? (Compare printed biblical atlases and ref 04/09 measurements.)
2. **The two Gospel columns are sequences, not trees.** Matthew 1 and Luke 3 need a *sequence* glyph with omission markers (3×14, Jeconiah, Kainan), independent of the biological spine — `layout-l1-lineages.mjs` and `GENEALOGY-DEVELOPMENT` G03 describe the requirement; no runtime glyph exists.
3. **`GOLD` migration:** the *Chunky Chains* bucket-arrangement framework (arXiv:2607.06029, 2026-07) and the "narrow drawing for vertical-scroll screens" line of research are direct prior art for the mobile composition that §4.1 requires independently of desktop. See `artifacts/GOLD-narrow-graph-drawings.md`.
