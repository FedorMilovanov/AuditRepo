# Measurement harness — reproduction

No Product code is copied. The scripts re-implement the shipped constants from
`src/components/genealogy/layout.ts`, `semanticGraph.ts` and `theme.ts` at Product
`850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, and read only
`data/genealogy/v2/publishable/{persons,relations}.json`.

## Setup

```bash
mkdir -p /tmp/gb-data && cd /tmp/gb-data        # anywhere outside the AuditRepo tree
git clone --filter=blob:none --depth 50 https://github.com/FedorMilovanov/gb-is-my-strength.git gb
cd gb && git checkout 850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5

mkdir -p /tmp/h && cd /tmp/h
npm init -y && npm i @dagrejs/dagre@3 elkjs@0.11.0 @resvg/resvg-js@2.6.2
cp <this dir>/*.mjs .
# point P at /tmp/gb-data/gb/data/genealogy/v2/publishable/ (constant `P` in each script)
```

`render-current.mjs` and `candidate-runs.mjs` also write PNGs; `fit-over-anchors.mjs`
reproduces the shipped initial view. `capacity.mjs` uses a seeded-shape synthetic
generator (not `Math.random` for the reported structure) to probe layout cost at
500/1000/2000/3056 persons.

## Script → evidence map

| Script | Evidence file | Claim under test |
|---|---|---|
| `measure-current.mjs` | `01-baseline-geometry.txt` | bbox, rows, spouse gaps, parent gaps of the shipped layout |
| `render-current.mjs` | `01-baseline-geometry.txt` | the ribbon, as a picture |
| `sweep.mjs` | `02-engine-sweep-and-negative-control.txt` | "a different layered engine would fix it" |
| `candidate-runs.mjs` | `03-run-telescoping-experiment.txt` | telescoped runs change the geometric budget |
| `experiment-couple.mjs` | `04-couple-vertex-negative-control.txt` | "couple containers fix the composition" |
| `capacity.mjs` | `05-client-layout-capacity.txt` | client-side layout as the corpus grows |
| `fit-over-anchors.mjs` | `06-initial-view-reproduction.txt` | what the shipped initial view actually frames |

## Determinism

Dagre and ELK are deterministic for a fixed input and option set; the only
nondeterminism in the set is `capacity.mjs`'s synthetic shape, which is why it prints
three runs per size rather than one number.

## Wave 4 addition

`admission-gap.mjs` replays the shipped `publishableAdapter.mjs` materialisation rules
plus the `layout.ts` constants (rankdir TB, ranksep 88, nodesep 56, 172×112) and
**validates itself first**: on the shipped `publishable/` it must print
`persons 154, parentEdges 170, rows 75, bbox 5074x14912`. If that line drifts, the
scenario numbers below it are meaningless.

```bash
node admission-gap.mjs /path/to/product-clone                       # baseline only
node admission-gap.mjs /path/to/product-clone /path/to/scenario-publishable
```

`admission_gap.py` is the inert-data companion (no dagre, no Product code): it
tabulates the tier funnel, the five ref09 raw records with their name sources, the
name-quality trap, and cluster coverage. It reads the raw v2 corpus and nothing else.

`badge-budget.mjs` closes the last inference gap of the WITNESS-01 directive. It
executes the shipped `semanticGraph.ts` and bisects the canvas: the visible L0
count is a step function of canvas HEIGHT (5 at >= 426 px, 4 from 315 to 426,
3 below 315 or at any zoom <= 0.0169) with a **floor of three** at every zoom
down to 1e-5. Width is not a lever (zoom is 0.0430 at every width from 1920 to
360 px at height 700). It also parses the page's CSS height budget and prints the
one table that turns a single witness number into a verdict.

```
GB_SOURCE=/tmp/gb850 node artifacts/scene-layout/badge-budget.mjs
```
