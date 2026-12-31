# 04 — Architecture analysis: spatial data vs rendering

Central question from the owner: was the third dimension a **new spatial data organisation**
or only a **rendering effect on the existing 2D graph**? The code evidence says the latter.

## A. The graph model never left z=0

`atlasProjection.ts` (commit `6b8048347758`, blob `1c6d244e9019…`) comment, verbatim in effect:
**labels and links live on the drawing plane z=0**; the projection is orthographic with
yaw ±32°, pitch (tilt) 0–35°, applied as rotate-Y then rotate-X. The graph topology
(persons = nodes, relations = edges) is the **same 2D planar graph** used by the ReactFlow
`classic` view preserved per PR #2536 body. The 3D mode is a *camera* over a flat graph.

Consequence: rotating the atlas changes the **parent card's on-screen orientation only** (per
`43fa248f` comment: "turning the atlas changes parent only, never geometry of every card"). No
new spatial relationship is encoded — depth is purely decorative relief. This matches the owner's
complaint that 3D added "back-shadows, almost the same visual" and was "useless ugly 3D."

## B. `PlateSides` → CSS profile slices (the relief, not the structure)

- `6b804834`: `PlateSides` in `SpatialAtlasView` adds SVG back/side surfaces, depth 9/15, bronze
  gradient, **preserves the front face**; CSS drop-shadow. True projected `dx = back.x*depth`,
  `dy = back.y*depth`, straight walls/corner bands.
- `43fa248f`: `PlateSides` replaced by **four nested profile slices** via CSS
  `--g09-depth`, `--slice: 1,.75,.5,.25`, `--g09-dx/dy`, `data-g09-light` warm/shade, and a
  `.g09-relief` drop-shadow applied in **card mode only** (hidden in stars/print). `readAtlasView`
  accepts integer yaw `|yaw|<=32` and tilt `5..35`, else defaults to
  `{relief:!preferFlat, yaw:0, tilt:16}`.

Both are **styling layers over the same flat graph**. The depth field is a visual variable, not a
data dimension. No spatial index, no geographic/time coordinate system, no volumetric layout was
introduced in the product path.

## C. The G09 path #2536 → #2614 → (#2616 / #2627 / #2628)

- **#2536** (open, head `462af36f`, base `main`): "G09 SVG-first Spatial Atlas" on `/rodosloviye/`
  for #2520 (`TACTILE`/`42638379`); ReactFlow `classic` preserved; atlas behind `?atlas=svg`,
  `?cluster=`, `❖ Атлас`; source of truth `data/genealogy/v2/publishable/{persons,relations,
  textual-assertions}.json` via `publishableAdapter.mjs`; verification `d1cc975…` (astro check
  702 files/0 errors, 115 pages, contracts, cross-browser matrix).
- **#2614** (open draft, head `43fa248f`, base `arena/42638379-gb-is-my-strength`): ASTRO MAX SOLO
  LANE #2479; child data branch `lane/genealogy-nahor-bethuel-20261228`; fixes Nahor/Bethuel
  (155 persons, 171 parent, 10 marriage, 1 legal); Windows Node 22.23.4/npm 10.9.9; two runs
  identical; Chromium/WebKit/Firefox 320×760 / 390×844 / 1440×1000; 23,870 directed paths;
  1,908 lines; **does not close #2479**.
- **#2616** merged: release-pipeline fix (cause of seven failed releases).
- **#2627** merged: map "Исход" fix (69 map checks on built site).
- **#2628** merged: genealogy return-to-classic graph + label fixes (5 commits into #2614;
  remote SHA reconciled; Chromium 320/390/1440 passed).

Reading: the **engineering effort is integration, data-correctness, and release stability** along a
single inherited SVG-atlas lineage. The conceptual 3D question was settled at `6b804834` and never
reopened. This is the quantitative backing for "technical refinement of the existing tree, not a
qualitative leap."

## D. TACTILE alternative engine — present in research, absent in Product

- `tactile-genealogy-engine-lab.tar.gz` (Drive `12UI6qeLsDstDlkv-…`): an alternative **WebGL2**
  engine (`EnhancedSpatialStage`, `WebGL2AtlasLayer`, render architectures) and Wave 14–16 research
  with benchmarks. 30 baseline files are **byte-identical** to GB `94665e13b…` (E11).
- Final Product `43fa248f` contains **none** of these WebGL/Tactile prototype files (E12). Only
  TACTILE 15/16-derived **label and geometry ideas** were ported into small `atlasLabels.ts` /
  `SpatialAtlasView` changes (E13). The full alternative engine stayed outside Product.

So an architecturally different candidate **existed in the research archive** but was never adopted
as the product direction — consistent with the hypothesis that the autonomous work anchored on the
inherited SVG atlas rather than evaluating a genuinely different architecture (see `07_hypotheses.md`).

## E. Spatial-data organisation check (explicit)

- **Did the data model change?** No. `publishableAdapter.mjs` remains the single source of truth;
  persons/relations/textual-assertions JSON unchanged across #2536→#2614.
- **Did rendering change?** Yes — orthographic relief camera (`6b804834`) refined to CSS profile
  slices (`43fa248f`), plus label legibility/hit-target/return fixes.
- **Net spatial value of 3D:** the third axis carries **no semantic information** (no generation,
  geography, or time dimension). It is a viewing transform. That is the architectural reason the
  owner perceived "no qualitative leap" despite "powerful 3D" being requested.

## F. 2D as a product (separate evaluation)

2D continuity was maintained (ReactFlow `classic` preserved; reversible 2D/3D). The owner's
reconstructed requirement R5 ("2D as convenient alternative") is **met as a baseline**, but the
owner's stronger expectation was a reworked, reference-beating visual — and the *available*
non-final lab frames (`prototype/spatial-atlas-lab/evidence/`) show an editorial multi-column fan
layout that is more readable than the relief cards. Final-product 2D visual quality is
`VISUAL_NOT_TESTED` (E17/E18).
