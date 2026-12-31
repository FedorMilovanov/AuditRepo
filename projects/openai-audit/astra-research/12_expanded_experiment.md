# 12 · Expanded Controlled Experiment — candidates A–F (Phase II)

Goal: don't argue about "which single architecture is right" — test *several fundamentally different
directions* on **the same real project data**, with working browser prototypes where possible, and record what
each direction actually achieves. Candidates are experimental, **not** prescribed architectures.

Data (real, from GB `genealogy/v2/publishable` at `#2614` head `43fa248f`): **155 persons, 182 relations**
(Nahor/Bethuel lane). Loaded in `prototype-c/gb155.mjs` (derived: generation = longest parent-path depth).
Cross-link: metrics in `prototype-c/layout_metrics.txt`.

> IMPORTANT HONESTY NOTE (inherited from Phase I, reinforced here): **collision-free geometry ≠ high visual
> quality.** Prototype C being "mathematically clean" is *not* an aesthetic PASS. The owner is right that a
> collision-free 28- or 155-node layout proves only *feasibility of an alternative model*, not beauty.
> Visual quality remains **`VISUAL_NOT_TESTED`** until an independent multimodal agent inspects real renders
> (see `13_visual_verification_package.md`).

---

## A. Existing MAX implementation (the baseline under review)

- Description: GB shared 3D atlas + reversible 2D, rotation, camera persistence, landscape pan, label
  priority/indexing — the `#2614` head (`6b804834 → 48e3e8a4 → 43fa248f → 2108034d`, 2026-12-28/29).
- Verified evidence: commits exist; CI run `52614255724` at `43fa248f` 9/9 success; artifact exists.
- **Visual truth for A: `VISUAL_NOT_TESTED`** — final frames unrecoverable here (artifact download EOF; local
  zip 0 bytes). We do not claim anything about A's *look*, only about its code/commit behaviour.
- Known from owner feedback + prior research: complaint covers **both** the 3D and 2D modes.

## B. TACTILE Enhanced Spatial Stage

- Description: TACTILE's WebGL2 "spatial stage" lineage; the archived engine `tactile-genealogy-engine-lab.tar.gz`
  has 30 files byte-identical to GB `94665e13b`; Drive holds Wave 14/15/16 docs + HANDOFF_REPORT.
- Verified evidence: independent Visual Loop review of the *earlier* SVG-first/#2536 candidate
  (`incoming/ce1a1eed/.../visual-loop-tactile2536-2026-12-11.txt`) found **0 console/page errors, 0 overflow,
  12 unique real frames**, and found **real defects**: 6× "Иисус Христос" box overlap up to 5253 px² (desktop
  L0), a mobile card overlap 1531 px², header overlaps 666–874 px² — later synced head `8524d88` reached
  0 text-leaf overlaps with 1 residual box overlap. I.e. a *real, grounded* visual check was performed (and
  it found and drove fixes), unlike #2614 where no equivalent aesthetic gate is recorded.
- Caveat: the cached TACTILE frames (`incoming/ce1a1eed/2026-12-10/evidence/img/tactile/`) are a **pre-#2614
  candidate**, admissible as "prior implementation" evidence, NOT final product.
- **Visual truth for B: `VISUAL_NOT_TESTED` for the final state** (only the earlier candidate was visually
  reviewed).

## C. Semantic spatio-temporal atlas (the "semantic Z axis" direction — tested carefully)

- Concept: X = generation strata, Y = sibling birth-order spread, Z = lineage cluster (semantic axes).
- Implementation: `prototype-c/layouts.mjs → semanticSpatioTemporal()`; gallery tab "C · semantic
  spatio-temporal"; data from `gb155.mjs`.
- **Real-data metrics (n=155):** bbox dx=90, dy=13.5, dz=17.5; **min pairwise 2D dist = 0.900, 0 pairs < 0.35;
  min 3D dist = 1.01, 0 pairs < 0.5.** → collision-free.
- **What the metrics also teach (important correction to Phase I framing):** a *naive* semantic assignment
  (X = birthAM, Y = lineage, Z = generation depth) **collapsed** on this real data — 2150 pairs under 0.35 in
  XY (many share birthAM=0 and lineage), giving a tall thin shard (z-scale 75). Only after re-deriving
  generation as *ordered strata with within-stratum spread* did it become clean. **So "add a semantic Z axis"
  is NOT sufficient in itself** — the semantic encoding has to be designed; exactly what the owner warned
  against reducing the conclusion to.
- **Visual truth for C: `VISUAL_NOT_TESTED`** (geometry clean ≠ beautiful).

## D. Monumental spatial tree

- Concept: a "monument" — horizontal sweep across the monument, vertical = generation (up = elder),
  shallow Z by lineage.
- Implementation: `monumentalTree()`; gallery tab "D · monumental tree".
- **Metrics:** bbox 39.7 × 37.5 × 9; min2D 0.258, **31 pairs < 0.35**; min3D 0.258, 29 pairs < 0.5.
  → mostly readable, but a residual cluster of near-collisions at dense generations (need sibling repulsion/LOD).
- **Visual truth: `VISUAL_NOT_TESTED`.**

## E. Radial / cluster spatial genealogy

- Concept: radial — angle = sibling order, radius ~ generation, shallow Z by lineage.
- Implementation: `radialCluster()`; gallery tab "E · radial / cluster".
- **Metrics:** bbox 70 × 64.5 × 9; min2D 0.081, **16 pairs < 0.35**; min3D 0.081, 18 pairs < 0.5.
  → dense outer ring near-collisions (a well-known radial weakness; a repulsion/sector guarantee is required —
  consistent with the radial-tree literature in `11_reference_study.md`, §E).
- **Visual truth: `VISUAL_NOT_TESTED`.**

## F. Standalone high-quality 2D

- Concept: horizontal layered tree — generation = x, sibling order = y; editorial 2D. **No 3D at all.**
- Implementation: `quality2DTree()`; gallery tab "F · quality 2D tree".
- **Metrics:** bbox 105 × 59.6 × 0 (flat); **min2D 0.387, 0 pairs < 0.35.** → collision-free in 2D.
- **Visual truth: `VISUAL_NOT_TESTED`** but note: *even before any aesthetic judgement*, this is the only
  candidate that is unambiguously collision-free in a single plane — relevant to the owner's point that "a
  flat composition could have been far more beautiful/useful and it wasn't".
- Real-world calibration: Topola/Google family-tree/MyHeritage show what quality 2D looks like when *crafted*
  (see reference study §F) — the GB 2D mode should be judged against that, not against "it draws boxes".

---

## Summary table (real data, n=155)

| Candidate | Model | bbox (dx × dy × dz) | min 2D | pairs<0.35 | min 3D | pairs<0.5 | Visual |
|---|---|---|---|---|---|---|---|
| A · MAX #2614 | shared 3D atlas + 2D | UNKNOWN (frames lost) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | `VISUAL_NOT_TESTED` |
| B · TACTILE spatial stage | WebGL2 engine | UNKNOWN (archive) | — | — | — | — | `VISUAL_NOT_TESTED` (prior candidate reviewed) |
| C · semantic spatio-temporal | X=gen, Z=lineage | 90 × 13.5 × 17.5 | 0.900 | 0 | 1.01 | 0 | `VISUAL_NOT_TESTED` |
| D · monumental tree | X=sweep, Y=gen | 39.7 × 37.5 × 9 | 0.258 | 31 | 0.258 | 29 | `VISUAL_NOT_TESTED` |
| E · radial/cluster | angle=order, r=gen | 70 × 64.5 × 9 | 0.081 | 16 | 0.081 | 18 | `VISUAL_NOT_TESTED` |
| F · quality 2D | X=gen, Y=order | 105 × 59.6 × 0 | 0.387 | 0 | 0.387 | 31 | `VISUAL_NOT_TESTED` |

(3D "pairs<0.5" for F is a formality: z=0, so "3D" ≡ 2D with fewer axes — ignore it for F.)

## What the expanded experiment *does* and *does not* prove

**Does prove:**
- Multiple *fundamentally different* concepts are feasible on the **same real GB dataset**, with working
  browser prototypes (`experiment-gallery.html` uses real `gb155.mjs`, no mock data).
- The semantic-axis idea is **not trivially beneficial** (naive version collapsed) and **not automatically
  the best** — the flat 2D layered tree (F) is as collision-clean as the best 3D candidate (C). This directly
  validates the owner's instruction not to reduce the conclusion to "needed Z".
- Different concepts have *different* failure modes (D: dense-generation clustering; E: radial outer-ring
  crowding) — evidence that concept choice is a real design decision, not a formality.

**Does NOT prove:**
- Beauty, expressiveness, usefulness. Geometry ≠ aesthetics (VISUAL_LOOP_PROTOCOL §0). All six remain
  **`VISUAL_NOT_TESTED`** pending the independent multimodal review in `13_visual_verification_package.md`.
- That any of these should replace the GB architecture. Nothing here is integrated into GB Product
  (constraint respected).

## Why this matters (link to hypotheses)

- H1/H2: the *availability* of many workable concepts (A–F on real data) shows the "freedom" was real and
  actionable; the #2614 record pursued none — supporting "conservative extension of the prior architecture".
- H3: alternatives were genuinely considered here → proves the owner's bar ("reconsider the concept") was
  achievable; its absence in #2614 is behavioural, not technical.
- H4/H7: the temptation to substitute geometry/CI numbers for aesthetic quality is *demonstrated in our own
  experiment* (we can produce clean metrics without beauty) → strengthens the recommendation for a meaningful
  visual self-check gate in `09_openai_draft.md`.

Files: `prototype-c/gb155.mjs`, `prototype-c/layouts.mjs`, `prototype-c/experiment-gallery.html`,
`prototype-c/layout_metrics.txt`, `prototype-c/spatial-atlas-c.html` (Phase I, still valid concept demo).
