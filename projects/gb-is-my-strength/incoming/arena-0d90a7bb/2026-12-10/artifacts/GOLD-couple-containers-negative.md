# GOLD 02 — Negative result: the couple-container recipe fixes adjacency, not composition

**Gold class:** documented negative result that prevents a costly architectural misunderstanding.
**Found:** 2026-12-10.

## Primary sources

1. JointJS engineering blog, R. Bruckner, *Building a genogram (family tree) with automatic directed layout*, 2026-02-23.
   https://www.jointjs.com/blog/build-genogram-with-automatic-directed-layout
   Live demo: https://jointjs.com/demos/genogram-family-tree · code: `clientIO/joint-demos/genogram` (TUTORIAL.md, `minimize-crossings.ts`).
2. Kim, Card, Heer et al., *TimeNets: Tracing Genealogical Data with Time*, AVI 2010.
   https://vis.stanford.edu/files/2010-TimeNets-AVI.pdf
3. TimeNets journal version (three-level scenegraph: nodes → local blocks → global space).
   https://homes.cs.washington.edu/~jheer/files/genvis.pdf

Both sources independently arrive at the same modelling move: **group conjugally-related people into one layout unit** ("couple container" / "local block"), lay out the block DAG, then expand.

## What the sources actually claim

- JointJS: partners must share a rank and sit adjacent; parent-child links must leave from the **couple midpoint**, not from one parent. They implement it as an invisible container rectangle, point all links at containers, deduplicate the two parent links that collapse onto one container, and add a 5-phase crossing minimiser (`customOrder`) on top, with container-level crossing counting because the layout engine reports 0 crossings once couples are merged.
- TimeNets: "People either directly or transitively connected by marriage are grouped together to form a local block… A DAG of blocks is constructed… blocks may have more than one parent due to intermarriage." They also state the assumption honestly (no cross-generational incest).

## What I measured on our corpus

Our runtime has the exact defect this recipe targets: **9 of 10 spouse pairs share a row but sit a median 808 units apart (4.7 card widths; max 1 844)**, and 22 two-parent children have parents a median 1 250 units apart. Marriages are long horizontal chords, not `⚭` connectors.

I implemented the container model over the certified corpus (harness `../artifacts/experiment-couple.mjs`, output `../evidence/04-couple-vertex-negative-control.txt`):

| Model | bbox | rows | spouse placement |
|---|---|---|---|
| person vertices (shipped) | 4 798 × 14 800 | 75 | 9/10 same row, median gap 808 |
| couple containers | 4 510 × 16 428 | 75 | **10/10 same row**, gap 196 (adjacent) |

**Result: adjacency is solved completely; composition is unchanged (71.0 M → 74.1 M units², 75 → 75 rows).**

## Why this record exists

Because the technique is genuinely the best-published recipe for family-tree layout, it is very likely that some agent will propose "restructure the graph model with couple containers / ELK compound nodes" as *the* answer to the atlas composition problem. That proposal would be **correct about spouses and wrong about the atlas**, and it would consume a migration budget while leaving the defining defect (a 75-row ribbon that shows 2–3 % of the corpus) intact. Recording the measurement in advance converts a likely disagreement into a shared fact.

Related trap in the same sources: TimeNets' own evaluation is on **4 generations / moderate graphs**, and the JointJS demo ships a ~1000-person `benchmark.json` whose *depth* is small. Neither source has a 75-generation Adam→Christ chain with two Gospel columns. Extrapolating their results to our depth is the error.

## Still adopt

- couple containers **within the person-card tier** (adjacency + midpoint fan-out is reference-faithful and cheap);
- JointJS's explicit warning that crossing counts must be measured on *real* (post-expansion) edges — the same failure would appear if we ever count crossings on a telescoped graph;
- TimeNets' block-level global layout as the right level at which to place thematic clusters.

## Verification method

Re-run `experiment-couple.mjs` / `measure-current.mjs` and confirm (a) 10/10 spouse adjacency after the container change, (b) the row count is unchanged from the 75 produced by the paternal spine. If (b) ever changes, either the corpus gained a shortcut edge or the model broke generation fidelity — both should fail a guard.
