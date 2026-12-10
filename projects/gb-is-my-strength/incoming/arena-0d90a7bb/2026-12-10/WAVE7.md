# WAVE 7 — the camera, not the picture: L0↔L1 interaction measured

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
Continues `WAVE6.md`. Artifacts `artifacts/camera-curve.mjs`,
`artifacts/shared-space.mjs`; evidence `evidence/15`.

Waves 1–6 established that the geometry is the root cause and produced an L0 that
carries 151 of 154 persons. This wave attacks the part that decides whether any of it
can ship: **the transition.** It produced four measurable results, three of them
negative, and one of them a one-line bug that costs the product half its map.

---

## 1. The one-line bug: `OVERVIEW_MAX_ZOOM` (0.26) < level-1 threshold (0.30)

`src/components/genealogy/semanticGraph.ts:7-8`:

```js
export const OVERVIEW_MAX_ZOOM = 0.26;
export const getDetailLevel = (zoom) => zoom < 0.3 ? 0 : zoom < 0.7 ? 1 : 2;
```

Wave 1 (item 2) reported this as an "overview contract inversion". Measured here as a
**curve**, the consequence is sharper than the words:

| zoom | level | visible persons | share of 154 |
|---|---|---|---|
| 0.05 … **0.29** | 0 | **5** | 3.2 % |
| 0.30 | 1 | 72 | 46.8 % |
| 0.40 | 1 | 77 | 50.0 % |
| 0.69 | 1 | 102 | 66.2 % |
| 0.70 | 2 | 154 | 100 % |

**Five persons, then a cliff to 72.** The level-1 band is 0.30–0.70 and it is
unreachable: the fitted overview is capped at 0.26, and the corpus's own fit zoom is
0.0527–0.0628, far below both. So the only camera positions the product has are
"5 people" and "everyone, unreadably small" (`zoom 0.05` → a 172-unit card renders at
**8.6 px**). The 47–66 % band where a reader could actually orient — ancestors visible,
descendants collapsed — exists in the code and cannot be entered.

## 2. The initial view does not show the anchors it claims

`COSMIC_ANCHORS = {adam, noah, abram, david, jesus}` — all five are present in the
certified corpus (the v1 id is `abram`). But the *rendered* initial view shows:

```
adam--gen-2-19, serug--gen-11-20, rahab--jos-2-1, elmadam--luk-3-28, jesus--isa-7-14
```

**Serug, Rahab and Elmadam instead of Noah, Abraham and David.** Cause, replayed
faithfully from `overviewIds` + `projectGenealogy`:

- `overviewIds` returns the 5 anchors if *any* anchor is present;
- at level 0 the candidate filter is `anchors.has(id)` — so the candidates are exactly
  the 5 anchors;
- a collision pass then drops anchors whose boxes overlap, using a box sized
  `144 / zoom` world units (≈2 713 units at zoom 0.053, i.e. ~16× the 172-unit card);
- the survivors get priority-sorted and the collision pass keeps whichever comes first
  in `y` order.

The overlap threshold is scaled by the *inverse* camera zoom, so the more zoomed out
the view, the larger the "collision" and the more anchors are discarded. The five
"cosmic" anchors are therefore not guaranteed to be the five shown — and the label
«Показано 3 из 154» that the live site reports (wave 1) is this same collision pass
producing 3 instead of 5.

**This closes wave 1's open witness gap** (`PROPOSED_WORK_UNITS.md` item 2, "my
reproduction yields 5/5, the live string says 3"). Both numbers are the same
mechanism at different canvas sizes; neither is an anchor set.

## 3. Negative result: the composition cannot live inside the tree's coordinate space

The cleanest way to avoid "two cameras" is one world, with each glyph pinned at the
centroid of its members. Measured (`evidence/15` §3):

| property | result |
|---|---|
| elements | 21 (same as wave 6) |
| covered | 151 / 154 |
| bbox | **5024 × 14860**, aspect 0.338 |
| overlaps at centroids | **0** |

Zero overlaps and identical coverage — but the bbox is **the tree's own bbox**. Pinning
to centroids reproduces the tree's shape, because the centroids sit where the tree sits.
The element spreads are the proof: the matriarch glyph's members span **4714 × 6400**
world units, `nations-of-noah` 3192 × 1600. A glyph that must contain its members at
their tree positions *is* the tree.

So the composition of wave 6 and the tree cannot be the same space. **Two spaces are
required** — and the brief's warning against "two cameras, dual state" is therefore not
avoidable by cleverness; it must be answered by making the second space a *subordinate
view* rather than a second engine. Verdict: **REJECT** the shared-space hypothesis,
recorded as a negative result because it was the obvious design and it does not work.

## 4. The failure is fill, not style

| measure | value |
|---|---|
| tree world bbox | 74.7 M u² |
| area of 154 cards | 2.97 M u² |
| **fill** | **4.0 %** |
| empty world | **96 %** |

A fitted view of this world shows 96 % emptiness. No typography, colour or camera
curve can make a 4 %-dense field readable; only a different composition can. This is
the quantitative form of the wave-1 finding, and it is the single number that should
decide any future argument about styling the overview.

## 5. The transition is a position animation, not a camera move

| | L0 composition | L1 tree |
|---|---|---|
| bbox | 1120 × 630 | 5024 × 14860 |
| aspect | 1.78 | 0.34 |
| stretch needed | — | x **4.5×**, y **23.6×** |

The anisotropy is **5.3 : 1**. A rigid camera transform (translate + uniform scale)
cannot map one to the other; the node positions themselves must animate. That is a
concrete engineering conclusion: the transition is *not* `setViewport` on a second
scene, it is a keyframed interpolation of every visible node's position between two
layouts — which is also the only version that preserves the "camera continuity"
requirement without a scene swap.

## 6. The interaction model this implies

Four states, one engine, two spaces, one animating layer:

1. **L0 (composed)** — wave 6's 21 elements. Not a fit of the tree; an authored
   composition with its own coordinates.
2. **L0 → focus** — selecting a glyph morphs *its* members outward from the glyph's
   pill positions to their tree positions and simultaneously fades the rest to ghosts.
   The morph, not a camera move, is the transition (§5).
3. **L1 (band)** — the 47–66 % view the code already models but cannot reach. Requires
   only that `fitGenealogyView` stop capping below the level-1 threshold, plus an
   anchor policy that does not discard anchors (§2).
4. **L2 (detail)** — unchanged today's behaviour at zoom ≥ 0.7; all 154 visible.

Invariant to assert mechanically: **visible content is monotone non-decreasing in
zoom**, and `getDetailLevel(fitZoom(bbox))` equals the level the composition was
authored for. Both are cheap guards on real corpus data; both currently fail.

## 7. Verdicts

| item | verdict |
|---|---|
| `OVERVIEW_MAX_ZOOM` below the level-1 threshold | **REJECT as shipped** — one-line defect, cuts the 47–66 % band |
| Pinning glyphs at member centroids (one space) | **REJECT** — reproduces the tree bbox, 5024×14860, aspect 0.338 |
| Two spaces, one engine, morph transition | **ADAPT (proposed)** — the only model consistent with §3/§5 |
| Collision pass scaled by `1/zoom` deciding visible anchors | **REJECT** — makes the anchor set canvas-size-dependent and unverifiable |
| 4 % fill as the diagnostic for "the overview looks empty" | **KEEP** — falsifiable, and independent of taste |
| `collapseEdges` folded-path label «через N скрытых персон» | **KEEP** — honest, and exactly what L0 needs for run glyphs |

## 8. Next best research direction

The measured model says the remaining risk is not visual but **state**. The next wave
should prototype the morph itself — a single animating layer where a glyph's pills
travel to their tree positions — and test the one property that no drawing can prove:
that a reader can go L0 → glyph → person → back and land in the same place. That is a
state-machine question, and the existing `focusPerson`/`lastFrame` logic in
`GenealogyTree.tsx` is the wrong place to grow it (two refs, one camera, resize
branching); it needs an explicit scene-state owner.
