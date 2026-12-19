# WAVE 13 — the projection layer, executed

Wave 12 removed the "it's only a model" caveat from the **layout**. This wave removes it from
the **projection** — the layer that decides how many people you actually see.

`semanticGraph.ts` holds `fitGenealogyView` (camera), `overviewIds` (L0 candidates),
`projectGenealogy` (the `144/zoom` collision box) and `collapseEdges` (folded paths). It is pure
TypeScript with exactly one runtime import (`theme.ts`) and no React. So it runs.

## 1. Method — copy, do not retype

`artifacts/scene-layout/projection-replay.mjs` copies `semanticGraph.ts` and `theme.ts` from the
pinned product source into a scratch directory **with their `.ts` extensions**, adds a one-line
`.d.ts` stand-in for the type-only `./types` import, and lets Node's built-in type stripping
execute them. Every node position comes from the dagre replay of wave 12, so the projection is
fed the product's own coordinates.

```
node artifacts/scene-layout/projection-replay.mjs /tmp/gb850 .
→ evidence/21-projection-replay.txt, evidence/21-projection-curve.json
```

Verified against both `/tmp/gb850` (the pinned audit anchor, `850a1ca`) and `/tmp/gb4` (HEAD,
`05c111b`): `md5sum` of `semanticGraph.ts` is **identical at both revisions**, and the output is
identical. The projection has not moved since the anchor.

## 2. The camera, as the code computes it

```
overviewIds()            -> 5 ids: Адам, Ной, Авраам, Давид, Иисус Христос
fit(anchors) 1600x1000   -> zoom 0.0632  -> L0
fit(all 154) 1600x1000   -> zoom 0.0632  -> L0     (identical: height-bound, wave 12 §3)
fit(anchors) 1440x900    -> zoom 0.0565  -> L0
fit(anchors) 390x844     -> zoom 0.0527  -> L0
```

## 3. The first frame is more zoomed out than the fit — new finding

The live route's status bar reports «Показано 3 из 154», and that counter is
`projection.visibleIds.size` (`GenealogyTree.tsx:228, 530, 664`) — so it is a direct readout of
the function replayed here. Applying that function to the anchored candidate set:

```
zoom 0.0050  visible 3  Адам, Давид, Иисус
zoom 0.0100  visible 3  Адам, Давид, Иисус
zoom 0.0150  visible 3  Адам, Авраам, Иисус
zoom 0.0200  visible 4  Адам, Авраам, Давид, Иисус
zoom 0.0244  visible 4  Адам, Авраам, Давид, Иисус
zoom 0.0300  visible 5  all five
zoom 0.0632  visible 5  all five   <- the steady-state desktop fit
```

**"3 из 154" pins the shipped first-paint zoom to ≲0.01, well below the fit's 0.0632.** No
earlier wave established that; they assumed the first frame *was* the fit. The first frame is
more zoomed out than the fit by a factor of ~6.

Mechanism, from the camera effect at `GenealogyTree.tsx:193-212`: a fit runs only when the canvas
is first measured, when the lineage filter changes, or on resize **while the current level is
0**; a resize at any other level recentres and keeps zoom. So a fit against a canvas that has not
settled yet produces a small zoom, and once in L0 every resize re-fits rather than allowing a
pan. That explains both halves of the reported symptom: the empty overview *and* why scrolling
out of it feels stuck.

What still needs a browser: the actual first canvas size and the zoom React Flow reports. **One
console log.** That is a far smaller ask than "explain the empty overview", which is now done.

## 4. The mechanism of emptiness, stated exactly

At the L0 band the glyph is `144/zoom × 44/zoom` **world units** — a screen-constant 144×44 px
badge. At the fit:

```
zoom 0.26    glyph 554 x 169 u     5 candidates   5 survive
zoom 0.0632  glyph 2293 x 701 u    5 candidates   5 survive
zoom 0.01    glyph 14400 x 4400 u  — wider than the 4866 u world
```

At zoom 0.01 a single badge is three times the width of the entire genealogy. The collision box
then swallows the anchors: 3 survive, and which three depends on vertical proximity, not
importance — at 0.01 the survivors are Адам, Давид, Иисус, and **Ной and Авраам are dropped**.

That is the defect in one sentence: *the overview badge is defined in screen space and tested in
world space, so the further out the camera is, the less of the graph fits inside one badge.*
The candidate set never changes below 0.30 — only the box does.

## 5. The cliff, measured on the projection

```
zoom      level  glyph w×h        edges  visible  share
0.01         0   14400×4400          3      3      1.9 %
0.2999       0   480×147             4      5      3.2 %
0.30         1   480×147           101     96     62.3 %
0.50         1   288×88            109    102     66.2 %
0.69         1   209×64            155    141     91.6 %
0.70         2   172×112           170    154    100.0 %
```

Monotone in zoom: **yes, no drops**. So the projection's ordering is sound — the failure is
entirely that the user starts at the far-left end of this table. The step at 0.30 is
62 percentage points; the step at 0.70 is the last 8 %. One threshold does almost all the work.

This also closes the loop on wave 11's retraction: the collision rule is monotone, and now that
is measured on the real function rather than inferred from a transcription.

## 6. collapseEdges — what the dashed lines mean

```
zoom 0.0628  4 edges drawn, all 4 folded, hiding 70 intermediate people
zoom 0.26    4 edges drawn, all 4 folded, hiding 70 intermediate people
zoom 0.70  170 edges drawn, 0 folded
```

At any L0 zoom the entire visible graph is **four dashed paths through 70 hidden people** — five
badges and four folds. That is the "structurally empty overview" in exact terms: not a sparse
populated graph, but a five-node summary of a 154-node one.

## 7. Mobile, confirmed in the code path

The projection takes a zoom and a node list. It has **no viewport parameter**. A phone and a
desktop at the same zoom therefore draw identical glyphs; only the fit differs (0.0527 vs
0.0632). This confirms wave 10's mechanical contrast with MapEngine from the code rather than
from a constant: the atlas decides by `scale = world/view`, genealogy decides by absolute zoom.

## 8. Verdict

| question from the brief | status |
|---|---|
| Why does the overview look structurally empty? | **answered**: 5 badges + 4 folded paths, because the badge is screen-space and the box is world-space |
| Why do Noah and Abraham disappear? | **answered**: at zoom ≲0.024 the 44/zoom box is 1800 u tall and the anchors are 1800 u apart |
| Why is the first frame worse than the fit? | **narrowed**: the fit runs before the canvas settles; needs one console log to confirm |
| Is the visible count monotone? | **answered**: yes — the ordering is not the defect |
| Can a better layout fix it? | **no** (wave 12 §3): the fit is height-bound; only fewer rows help |

## 9. Renders

`renders/dagre-replay-crop.png` (wave 12) is the reference picture for these numbers: the first
12 rows at 1:1, where Adam→Eve, the Cain/Abel/Seth fan and Noah's three sons are all visible and
the ten-generation thread between them is a single column.
