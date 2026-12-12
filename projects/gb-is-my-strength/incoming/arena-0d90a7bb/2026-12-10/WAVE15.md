# Wave 15 — «3 из 154» is the canvas floor, not the layout

Wave 14 closed the patch experiment (P1 restores five badges at the clamp, P2 is
inert at every canvas) and left one honest gap: the first-paint zoom was
**inferred from the status-bar count** rather than measured. This wave closed that
gap — and the inference I had drawn from the count was wrong in two ways. Both
retractions are below, stated as retractions.

Everything here is measured by executing the shipped `semanticGraph.ts`
(`artifacts/scene-layout/badge-budget.mjs`, egress-free). Evidence:
`evidence/23-badge-budget.txt`.

## 1. The count is a step function of canvas HEIGHT, and it has a floor

Bisection on the real projection at 1600 px wide:

| badges | canvas height |
|---|---|
| 5 | ≥ **425.8** px |
| 4 | 314.5 … 425.7 px |
| 3 | ≤ **314.4** px, **or any zoom ≤ 0.0169** |
| fewer | **never** — at every zoom down to 1e-5 |

Width is not the lever: at a 700 px height the zoom is **0.0430 at every width
from 1920 down to 360 px**. The anchors span 3108 u horizontally against 14800 u
vertically, and the 192 px label reserve is subtracted from the smaller span, so
the width term stays huge. Height decides; width does not.

## 2. Retraction — "the first canvas is small (600×400), so zoom ≪ fit"

Wave 13 wrote that a 600×400 first canvas explains the count. It does not:
**600×400 yields FOUR badges**. The cited case never produced the observation it
was cited for.

## 3. Retraction — the count as evidence for the zoom

Wave 13 called «3 из 154» a measurement pinning the first-paint zoom "well below
the fit of 0.0632". That over-reads it severely: 3 is the **floor** of the
projection. Every zoom in (0.01 … 0.0169] prints exactly 3, and nothing smaller
is reachable at any zoom. The count tells you *that* you are below 0.0169, and
nothing else. It should not be cited as evidence for the zoom in any proposed
unit.

## 4. What the count DOES pin: the page, not the graph

`GenealogyTree.css` gives the canvas `min-height: 280px`; the Astro wrapper that
should resolve `height: 100%` is `height: 100dvh; min-height: 760px`. If the
percentage fails to resolve, the canvas collapses to its own floor — and that
floor produces **exactly three badges**:

```
canvas 280 px -> fit zoom 0.0146 -> 3: Адам, Авраам, Иисус Христос
canvas 300 px -> fit zoom 0.0159 -> 3: Адам, Авраам, Иисус Христос
canvas 314 px -> fit zoom 0.0169 -> 3: Адам, Авраам, Иисус Христос
```

At a *resolved* 100dvh the canvas is ~542 px even at the 760 px wrapper minimum,
which predicts **five** badges. So the shipped first frame should show five, and
a completed fit never shows fewer than four on any legal canvas. «3 из 154» is
therefore a statement about **timing/height**, not about the genealogy.

## 5. The three names discriminate the two remaining cases

Different three-badge bands keep different anchors:

```
zoom 0.010 -> Адам, Давид, Иисус        zoom 0.017 -> Адам, Авраам, Давид, Иисус
zoom 0.012 -> Адам, Авраам, Иисус       zoom 0.020 -> Адам, Авраам, Давид, Иисус
zoom 0.016 -> Адам, Авраам, Иисус       zoom 0.030 -> all five
```

- **Адам, Давид, Иисус** ⇒ zoom ≤ 0.0119 ⇒ canvas ≤ 240 px (the `MIN_ZOOM` clamp).
- **Адам, Авраам, Иисус** ⇒ zoom 0.012 … 0.0169 ⇒ canvas 241 … 314 px — exactly
  where a canvas collapsed to its `min-height: 280px` lands.

So the shipped screenshot discriminates the two cases **by reading the three
names**, with no instrumentation. That is a strictly cheaper witness than the
console log I asked for in wave 13.

## 6. What is still not settled

Which of the two it is. I have the mechanism and a one-glance discriminator, not
the frame. The two candidates:

1. **First-measure timing** — `fitOverview()` runs in the effect the moment
   `canvasSize` becomes non-zero. If the first `ResizeObserver` entry arrives
   before the flex layout resolves, the fit is computed against 280 px and the
   camera stays there: the effect only re-fits on `!before.width`, a filter
   change, or a resize *while the current level is 0*. Nothing re-fits when the
   canvas later grows, because the level is already 0 and `before.width` is set.
2. **Collapsed ancestor** — `height: 100%` does not resolve and 280 px is the
   permanent height.

Both produce the same 3 badges; only the names, or one logged number, separate
them. Candidate 1 is the more likely and is *also* the more actionable: it makes
the first frame sticky, which explains why the overview looks dead until the user
touches zoom.

## 7. Consequence for the proposed units

- P1 (cap the badge's world footprint) is **unchanged and still correct**: it is
  the only change that helps when zoom is clamped, because at the clamp one badge
  is 14400 u wide against a 4866 u tree.
- A new unit is warranted and cheap: **re-fit when the canvas grows while the
  camera is still at the fit** (track the fit's own signature, not the detail
  level). That treats cause 1 directly; it does nothing for cause 2, which is a
  CSS height chain, not a camera bug.
- The wave-14 note that P2 (raise `maxZoom`) is inert stands.

## 8. Method note

`node --test <file> <dir>` does not forward `<dir>` — corrected in wave 14 §8.
`badge-budget.mjs` reads its product root from `argv[2]`, `GB_SOURCE`, or
`/tmp/gb850`, and executes the shipped `.ts`; no constant in it is re-derived.
The first run of it was itself buggy (§1 bisected for 3 badges and returned the
whole interval, because 3 is a floor rather than a threshold); §2 now measures
the floor directly instead of pretending it is a boundary.

## 9. Harness portability

The scripts resolved dagre from a hard-coded `/home/user/work/`, a scratch path
that a sandbox reset deletes. `product-dagre.mjs` now reads `GB_DEPS` and falls
back to the two scratch locations earlier waves used, with an error that prints
the install recipe; verified by removing the dependency directory and watching it
fail with that message rather than a stack trace. Dependencies stay **outside**
AuditRepo — an `npm` root breaks the validator and a `node_modules` dir here
would be admitted as artifact noise.

Verified this wave: `badge-budget.mjs` and `projection-replay.mjs` both run from
`GB_SOURCE=/tmp/gb850`, and `scene-layout.test.mjs` passes **30/30**.
