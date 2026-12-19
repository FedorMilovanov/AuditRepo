# WAVE 12 — the shipped layout, replayed and measured

Every wave so far measured the genealogy from data plus a **transcription** of the engine's
constants. The honest limit repeated in nine documents was "no browser, so this is a model of
the product, not the product". That limit is now gone for the layout itself.

`layout.ts` builds a plain `@dagrejs/dagre` graph and feeds it both parents per child. dagre is
a library, not a browser, and the product ships its own adapter
(`src/components/genealogy/publishableAdapter.mjs`). So the shipped layout is reproducible in
Node at the exact source revision, with the product's own father/mother resolution.

`artifacts/scene-layout/dagre-replay.mjs` does this. It imports the product adapter, reads
`NODE_W`/`NODE_H` from `theme.ts` and the graph options from the `setGraph(...)` call in
`layout.ts`, runs `dagre.layout(g)`, and reports. **Nothing is retyped.**

```
node artifacts/scene-layout/dagre-replay.mjs gb .
→ evidence/20-dagre-replay.txt, evidence/20-dagre-positions.json
→ renders/dagre-replay-full.svg, renders/dagre-replay-crop.svg
```

## 1. What the real layout is

```
constants    NODE_W 172 · NODE_H 112 (from theme.ts)
options      rankdir TB · ranksep 88 · nodesep 56 · marginx 80 · marginy 100 (from layout.ts)
nodes 154 · edges 170 (both parents per child)
dagre ranks 75 (0, 2, 4 … 148 — doubled by makeSpaceForEdgeLabels)
bbox        4866 × 14912 u · aspect 0.326
row pitch   200 u = ranksep 88 + NODE_H 112, exactly, with no gaps
fill        4.09 %
```

Three of my own earlier numbers are now checkable against the thing itself:

| claim | waves | replay | verdict |
|---|---|---|---|
| bbox width | 5074 | **4866** | my figure was 4 % high — I derived it from constants, not from dagre |
| bbox height / rows | 14912 / 75 | **14912 / 75** | correct |
| fill | 4 % | **4.09 %** | correct |
| spouse pairs on one row | 9 of 10 | **9 of 10** | correct |
| spouse horizontal distance, median | 808 u (4.7 cards) | **342 u (2.0 cards)** | **wrong — 2.4× overstated** |
| spouse max distance | 1844 u | **1720 u** | close but not measured |
| two-parent children, parents' median gap | 1250 u | **674 u** | **wrong — 1.9× overstated** |

The spouse and parent-distance numbers came from a hand-built approximation of the row layout,
not from dagre. They are retracted. The *qualitative* claim they supported survives — marriages
are still long chords, max 10 card widths — but the wave 2/3 figures should not be quoted.

## 2. My own model was wrong about four people, and dagre was right

`scene-layout.rankColumns` uses longest-path layering. dagre uses its own ranking. Comparing
them after dividing dagre's doubled ranks by 2:

```
rows: 75 vs 75                                  AGREE
per-person rank: 144/154 identical
divergent: 10
  Вирсавия  model 0  → dagre 32  (+32)
  Руфь      model 0  → dagre 29  (+29)
  Раав      model 0  → dagre 28  (+28)
  Фамарь    model 0  → dagre 22  (+22)
  Иохаведа, Ревекка, Вафуил, Лия, Рахиль, Лаван    +1 each
```

Six of the ten are a tie-break: dagre places a mother one rank below her partner. Harmless.

The other four are the ones that matter. They are **exactly the four people my `displayRank`
rule "fixed" in wave 11**. dagre already places a parentless mother beside her husband and near
her son. My longest-path layering put her at generation 0, I saw five women at the top of my own
render, and I wrote a fix for a defect that existed only in my function.

**Retraction:** the wave 11 §4.2 finding "five unrelated women read as the origin of the
dynasty" is **not a defect of the shipped product**. It was a defect of my model. The
`displayRank` rule stays in the module because the module has to be correct on its own terms,
but it must not be presented as a product bug, and `PROPOSED_WORK_UNITS` must not carry it.
`renderers` should not "fix" anything here.

## 3. The measurement the brief actually asked for

The brief asks why the overview is structurally empty. Row widths and the fit:

```
row width   min 0 · median 248 · p90 1834 · max 3420 u
rows wider than half the world: 2 of 75  → r11 (16 people, 3420 u), r22 (13 people, 2736 u)
rows narrower than 400 u: 61 of 75
the spine is a ~248 u column; two rows make the world 19.6x wider than the median row

viewport 1600x1000, shipped padding (192, 64)
  horizontal fit  1408 / 4866 = 0.2894
  vertical fit     936 / 14912 = 0.0628
  binding axis    HEIGHT by 4.6x
```

**The overview is height-bound, and the cap is not even the operative limit at this
viewport** — the fit (0.0628) is far below `OVERVIEW_MAX_ZOOM` 0.26, so the cap binds nothing
here; the geometry does. My model reproduced 0.048–0.0531 from a slightly different height;
the replay gives 0.0628. Same phenomenon, and now the phenomenon is measured rather than
inferred.

What follows, and it is uncomfortable for several of my own earlier proposals: **no amount of
column or width work raises the fitted zoom.** Compressing rows by 4× still lands in L0 at
0.2511. To reach L1 (0.30) the height must fall below 3120 u — 15.6 rows of 75. Width becomes
the binding axis only below ~3235 u of height, which is ~16 rows, by which point the problem is
already solved.

So the only interventions that change the initial view are the ones that **reduce rows**, which
is precisely the L0 glyph composition (§5 of wave 11) and the mobile pan-column. A cleverer
dagre configuration cannot do it, and neither can a wider field.

The secondary effect — and this is the "structurally empty" part — is the **scale ratio**: at
the fitted zoom the viewer has 4.6× more horizontal room than vertical, so the whole genealogy
renders as a thin thread in a wide dark field. That is now a number rather than an adjective.

## 4. The golden path wanders

```
golden path length 75
x range 1088 … 4404 u
the path descends 75 rows while wandering 3316 u horizontally
```

The messianic spine is the one thing an L0 is supposed to make legible. In the shipped layout
it crosses 68 % of the world's width on its way down. Any overview composition has to *place*
the spine, not hope the layout produced it.

## 5. What this does and does not settle

**Settles:** the layout geometry, the row count, the row pitch, the fill, the binding axis, the
scale ratio, the golden-path wander, and whether my model agrees with dagre per person.

**Does not settle:** rendering. The replay has no React, no xyflow transform, no viewport, no
`GenealogyTree` projection (`projectGenealogy`, the `144/zoom` collision box, `overviewIds`).
Those still need a browser witness, and the request to `ce1a1eed` / ASTROLABE stands. The
difference is that the *layout* half of the question is no longer in doubt, so a browser run now
only has to answer what the projection does to these coordinates.

## 6. Renders

- `renders/dagre-replay-full.svg` — 4866 × 14952, the whole world at 1:1.
- `renders/dagre-replay-crop.svg` — first 12 rows with names: Adam→Eve at the top, the Cain/Abel/
  Seth fan, the ten-generation thread, then Noah's three sons and the 12-nation fan. This is the
  first picture in this entire audit that is the shipped layout rather than a model of it.
