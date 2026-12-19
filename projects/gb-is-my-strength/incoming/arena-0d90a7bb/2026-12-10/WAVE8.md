# WAVE 8 — the transition, built and tested: a reversible state machine and a 1-D endpoint

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
Continues `WAVE7.md`. Artifact `artifacts/morph-state-machine.mjs`; render
`artifacts/renders/morph-keyframes.png`; evidence `evidence/16`.

Wave 7 concluded that the remaining risk is **state, not drawing**. This wave builds
the state model, tests it exhaustively, and renders the morph — then reports the one
result that changes how L1 should be framed.

---

## 1. An explicit owner instead of two refs

The shipped component grows interaction out of `focusPerson` + `lastFrame` + a resize
effect, with the camera living in ReactFlow's instance. Wave 7 measured why that is
fragile: visible content depends on canvas size, and the anchor set is decided by a
collision pass. So the prototype starts with an owner:

```
SCENES = { L0, GLYPH, PERSON }
state  = { scene, glyph, person, history[] }
openGlyph(s,g)   only from L0, g must exist
openPerson(s,p)  only from GLYPH, p must be a member of s.glyph
back(s)          pops history
```

Pure functions, no refs, no effects — the whole interaction is testable without a DOM.

## 2. Exhaustive reversibility over the real composition

| | |
|---|---|
| glyphs in the composition | 8 |
| members tested (open person, then back) | **75** |
| reversibility failures | **0** |
| `back(person)` | restores `{GLYPH, glyph, null}` exactly |
| `back(glyph)` | restores `{L0, null, null}` exactly |
| history depth after full round trip | 0 |

Illegal transitions are rejected rather than ignored:

```
openPerson from L0 ......... throws  "openPerson only from GLYPH"
openGlyph while in GLYPH ... throws  "openGlyph only from L0"
openPerson not in glyph .... throws  "person __nope__ not in glyph esau-edom"
back from L0 ............... no-op   (returns L0 unchanged)
```

The last one is a deliberate decision: at the root there is nothing to return to.
A throw would turn a *hidden back button* bug into a crash; a no-op keeps the state
model total and forces the guard into the render, where it belongs (`back` is not
rendered when `history.length === 0`). Stated here because it is a judgement call,
not a law.

## 3. The morph, under one shared normalisation

Glyph «Родословие по Матфею» (27 members, 12 shown), start = pill positions inside the
glyph, end = the same persons' dagre tree positions. Both spaces are normalised by
**one** transform, so the frames are a genuine position interpolation; a per-frame
rescale would produce a prettier picture and prove nothing.

| measure | value |
|---|---|
| travel per node | min 125 px · median **548 px** · max 751 px |
| easing | monotone, no overshoot (checked at 2 % steps) |
| straight-line path crossings | **2 of 66** pairs (3 %) |

Two crossings in 66 is defensible for a first implementation; both are between nodes
whose pills start in adjacent columns and whose tree rows are far apart. If it reads
badly in a browser the fix is a curved path, not a new engine.

## 4. The result that reframes L1: the endpoint is one-dimensional

The 12 Matthew-line members land in a bbox of **0 × 4600 — aspect 0.000.** They are all
on the same x, because a pure father→son chain has no horizontal spread. The tree
endpoint of the glyph is a **vertical string of beads**.

That is not a morph defect. It is the true shape of a lineage, and it is precisely why
reference 09 draws Matthew and Luke as narrow vertical **columns** beside the wide
family scene. Two consequences:

1. **L1 for a lineage is a column, and "fit it in the viewport" is the wrong
   operation.** Fitting a zero-width object is undefined — which is part of why the
   shipped camera lands on zooms like 0.04 with 7 px cards (wave 1) and why the
   fitted overview always resolves to level 0 (wave 7). A column should be *panned
   along*, at a legible zoom, never fitted.
2. **The L0 grid and the L1 column are compatible.** The transition is one glyph
   widening into one column — a local morph, not a global re-layout. That is the first
   formulation of the transition that does not require two cameras *or* re-layout.

## 5. Interaction model, now with the column correction

| scene | content | how it should be framed |
|---|---|---|
| **L0** | 21 composed elements, 151/154 | authored composition, fitted once |
| **L0 → L1** | one glyph's members | keyframed morph, 125–751 px of travel |
| **L1** | one lineage column (aspect → 0) | **pan along the column at a legible zoom** — never fit |
| **L2** | person card + relations | today's behaviour |

This is the concrete answer to the brief's "no dual cameras / no dual state"
requirement: one state object, one animating layer, two *framings* — a fitted
composition and a panned column — with an explicit morph between them. Nothing here is
a second engine, a second renderer or an adapter emulating the old one.

## 6. Verdicts

| item | verdict |
|---|---|
| Explicit 3-scene state owner with history | **ADOPT (proposed)** — 75/75 reversibility, illegal transitions rejected |
| `back()` as a no-op at root, guard in the render | **ADAPT** — judgement call, stated as such |
| One-layer keyframed position morph | **KEEP** — monotone, 3 % crossings, no re-layout |
| Per-frame rescale "morph" | **REJECT** — produces a picture, proves nothing |
| "Fit the lineage in the viewport" | **REJECT** — the endpoint is 0-wide; fit is undefined |
| Pan-along-column at legible zoom for L1 | **ADOPT (proposed)** — new, and it reframes §7 of wave 7 |
| Hiding "back" when history is empty | **KEEP** — the state model stays total |

## 7. What this wave does not prove

- It does not prove the morph reads well at 60 fps, that the ghost layer is legible, or
  that returning *feels* like returning. That needs a browser witness, still blocked by
  egress (wave 1, unresolved).
- It does not prove 12-of-27 is the right cap for a glyph fan.
- It is desktop geometry only; mobile is untouched.

## 8. Next best research direction

The model now says L1 is a **column to be panned**, not a canvas to be fitted. That
invalidates one of my own earlier framings (`fit-over-anchors`, wave 1) and opens the
next question: **what is the right zoom and vertical cadence for a column of 40
generations on a 390 px-wide phone?** That is a narrow-drawing question with real
prior art (arXiv:2607.06029, wave 1) and it is the first mobile-specific problem in the
package that the composition has actually set up rather than inherited.
