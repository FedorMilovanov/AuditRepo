# WAVE 11 — the measurements become functions: `scene-layout.mjs`

Owner assignment: *«преврати доказанные geometry findings в чистые типизированные scene-layout
функции L0/L1 … input canonical IDs/statuses, output positions/bounds/paths with no DOM or
engine dependency»*, plus the correction that initial-fit ≠ reachable zoom.

Both are done. This wave is a module, not a report; the report exists only to say what the
module proves and what it refuses to claim.

## 1. What shipped

`artifacts/scene-layout/`

| file | what it is |
|---|---|
| `scene-layout.mjs` | 620 lines, zero imports, zero dependencies. Eight exported functions. |
| `scene-layout.d.ts` | hand-kept declarations; `Person`, `Scene`, `Layout`, `Element`, `Box` |
| `scene-layout.test.mjs` | **21 assertions**, `node:test`, no install step. All pass. |
| `run-scene-layout.mjs` | runs the module on the certified corpus + five broken inputs, writes `evidence/19` |

Exported surface:

```
buildScene(persons, relations, clusters, anchors) -> Scene     validated, ranked
levelFor(zoom) -> 0|1|2                                        the three bands
fitToLevel(world, viewport, {level}) -> {zoom,x,y,level}       cap derived from the band
topologyFor(viewport) -> 'wide'|'column'                       breakpoint, not a constant
rankColumns(scene) -> positions/bounds/rows/aspect             layering
layoutLineage(scene, ids) -> compacted column                  a lineage's own frame
layoutOverview(scene) -> Layout                                 L0 composition
layoutGroup(scene, {focus,spine}) -> pos/path/bounds            L1 expansion
visibleAt / cameraCurve                                        visibility as a property
layoutToSvg(layout) -> string                                  renderer-optional output
```

No DOM, no React, no xyflow, no engine, no clock, no randomness, no file reads. Verified by a
test that greps the source for `Date.now|Math.random|performance.now` and by two builds
producing identical boxes.

## 2. Run it

```bash
git clone --filter=blob:none --depth 50 https://github.com/FedorMilovanov/gb-is-my-strength.git gb
node --test  artifacts/scene-layout/scene-layout.test.mjs   gb     # 21 pass
node         artifacts/scene-layout/run-scene-layout.mjs    gb .   # writes evidence/19 + SVG
```

## 3. What it measured on the certified corpus

Identical to waves 1–10 where it overlaps, which is the point — the numbers are now
reproducible from a function instead of from a wave document.

```
persons 154 · relations 181 (parent 170 · legal-parent 1 · spouse 10)
rows 75 · roots 6 · max rank 74 · world 840 × 6512 u · aspect 0.129
clusters 14 · navigation-eligible 10 · coverage 92.9 % (11 of 154 outside every cluster)
empty: ishmaelites, return-from-exile, lords-relatives, disciples-apostles
Matthew lineage: 42 members, bbox 0 × 3608, aspect 0.000
L0: 27 elements (anchor 9 · run 4 · cluster 5 · orphan 9), claims 154/154 exactly once
```

Cluster resolution per cluster, declared → certified:

```
antediluvian-patriarchs 25→14   nations-of-noah 63→25   abraham-descendants 764→102
ishmaelites 19→0   esau-edom 17→1   tribes-12 12→12   levites 266→10   priests 61→3
house-of-david 173→70   return-from-exile 583→0   matthew-1 42→42   luke-3 76→76
lords-relatives 4→0   disciples-apostles 14→0
```

## 4. Three defects the module found in itself (kept, not polished away)

A module that only confirms prior waves is a very expensive transcription. These three came
out of looking at its own output:

1. **The overview wasted 80 % of the canvas.** First geometry put every element on
   `x = 0…n` packed left. Legible as a document, not as a map. Fixed with a spine column and
   clusters fanned to the right; the render is now one tall spine with straight edges.
2. **Five unrelated women read as the origin of the dynasty.** Вирсавия, Ева, Раав, Руфь,
   Фамарь have no admitted parents, so longest-path rank gives them generation 0 — the same
   row as Adam. Fixed *without touching `rank`*: a separate `displayRank` lets a parentless
   spouse adopt their partner's generation, to a fixpoint. `rank` stays untouched, so the
   75-row proof cannot move, and a test asserts exactly that.

   > **Superseded by WAVE12 §2.** This was a defect of *my model*, not of the product. The
   > dagre replay shows the shipped layout already places all four at their true generations
   > (Вирсавия at 32, Руфь 29, Раав 28, Фамарь 22). The rule stays because the module must be
   > correct on its own terms; it must not be reported as a product bug and must not become a
   > work unit.
3. **A cluster door promised more than the room holds.** «12 колен Израиля» drawn with 10
   members would navigate to 12. The glyph now carries `navigationCount` and `shownCount`,
   and the label states both when they differ (`Левиты 1/10`).

## 5. One claim of mine that the module falsified

I expected the shipped collision rule (`width = 144 × 1/zoom`) to make visibility
**non-monotone**. Transcription says otherwise: the box grows as zoom falls, so a zoom-out
*removes* candidates — monotone in the same direction as the rule I wrote.

**I withdraw the "non-monotone" characterisation of the shipped projection.** What the
transcription does show is a cliff at each band edge (0.26 → 0.3: 6 → 38; 0.69 → 0.7:
75 → 154) and that at the fitted overview zoom almost nothing survives the collision box. The
defect is the **fit**, not the ordering. `WAVE10.md` §9 carries the neighbouring retraction
(reachable level count); both are the same mistake in the same direction — attributing a
symptom to the mechanism I happened to be looking at.

Model caveat, stated because it bounds §5: these counts come from a source transcription, not
from a running browser. Wave 7 measured the real curve (0.05→5, 0.26→27, 0.30→72, 0.70→154);
the shape agrees, the numbers do not, because this model has no dagre positions and no xyflow
transform. The module is a *specification of intent*, not a witness of the shipped render.

## 6. The corrected level contract

The owner's note is implemented as arithmetic rather than prose:

```js
fitToLevel(world, viewport, {level: 0}) // zoom clamped into [MIN, 0.30)
fitToLevel(world, viewport, {level: 1}) // [0.30, 0.70)
fitToLevel(world, viewport, {level: 2}) // [0.70, MAX]
// postcondition, asserted in the test suite: result.level === requested level
```

At 1600×1000 the certified world fits at **0.1437** for L0 (a genuine fit, `clamped: 'fit'`),
and the L1/L2 fits are band-clamped at exactly 0.30 / 0.70. So the cap no longer contradicts
the band: it is *derived* from it. `OVERVIEW_MAX_ZOOM = 0.26` is retained as a **parameter**
for reproducing shipped behaviour, and a test asserts the inequality `0.26 < 0.30` with the
comment *"this inequality IS the wave-7 defect; if it ever becomes false, the defect is gone"*.

## 7. What this module deliberately does not do

- **No aesthetics.** It places boxes and text; it does not claim beauty, hierarchy or polish.
  The renders show composition, not a design.
- **No browser behaviour.** No pan/zoom handlers, no gestures, no animation easing. #739
  consumes `path` and `bounds`; #742 consumes `Layout`.
- **No product writes.** Input is the pinned Product data, read-only.
- **No new registry.** One module, one test file, one evidence file. No matrix.
- **No numbers frozen as a contract.** The fixtures used are the current 154/181, the Jacob
  12/12 case, the 4 empty clusters and the 11 outside — all passed in at call time, none
  hard-coded into the module.

## 8. Handoff

- **#742 renderer** consumes `Layout` (`elements[].box`, `kind`, `ids`, `label`) and
  `layoutToSvg` as the reference raster.
- **#739 motion** consumes `layoutGroup().path` (ordered canonical ids, ranks increasing) and
  `fitToLevel` for the camera; both are pure, so a transition can be tested without a browser.
- **TACTILE #2520**: exact SHA, paths and the test command are in the PR comment on this
  commit, not "in this repo somewhere".
- **Browser witness still absent.** If `ce1a1eed` or ASTROLABE can run Playwright, the one
  thing worth measuring is whether `fitGenealogyView`'s real output matches `fitToLevel(world,
  viewport, {level:0})` — that single comparison closes the transcription caveat in §5.

## 9. Renders

- `renders/scene-layout-l0.png` / `.svg` — the 27-element composition over 154 certified persons.
- `renders/scene-layout-lineage-column.png` / `.svg` — the Matthew lineage, aspect 0.000.

Both are generated by `layoutToSvg`, rasterised with resvg at 1100 px / 300 px.

---

# Append — wave 11b: edges, mobile cadence, and the frame that was wrong

The assignment also asked for **relation-pair edges** and **per-viewport topology**. Both are
now functions, and testing them exposed a mistake in my own geometry that is bigger than the
addition itself.

## 10. `layoutEdges` — pairs, and one claim of mine retracted

Exported: `layoutEdges(scene, positions)` → one curve per relation, `byKind`, `mergedSpouseRows`,
`evidenceOnly`. Verified against the pinned source:

```
rows in 181 · edges out 181 (legal-parent 1 · parent 170 · spouse 10)
spouse rows merged 0
evidence-only 12 mother edges (children-index authority, drawn dashed)
edge length min 56 · median 104 · max 2024 u · degenerate 0
```

**Retracted:** wave 2/3 stated "10 spouse rows = 5 pairs" for this corpus. The published
`relations.json` contains **10 spouse relations over 10 distinct pairs** (and the raw
`edges.json` has 144 spouse rows, all distinct). There are no reciprocals to merge at the
pinned source. The dedupe guard stays — the raw graph *can* carry reciprocals and a doubled
stroke is invisible in an assertion — but the claim about today's data was wrong and the
docstring now says so.

Joseph → Jesus stays `legal-parent` and is never re-read as a father edge; a test asserts Jesus
has exactly one ordinary parent (Mary, explicit field) and no father.

## 11. The frame was wrong, and the render showed it

First edge render drew long chords from Вирсавия (rank 0) and Фамарь (rank 0) straight to David
(rank 32) and Фарес (rank 22). Those rows existed because of the parentless-spouse rule added in
§4.2: `displayRank` moved the *node* onto her husband's row, but the edge geometry still used
true-rank positions. The picture therefore blamed the layout for the data's distance.

Fixed with `displayPositions(scene)` — same layering, `displayRank` instead of `rank` — and a new
`rowSpans(scene, positions, {minRows})` that reports how far each relation must travel *in rows*.
After the fix:

```
relations crossing >= 1.5 display rows: 16 of 181
  parent/mother 14 · legal-parent/legal-father 1 · spouse 1
  23 rows · parent/mother (evidence-only) · Фамарь -> Фарес
  15 rows · legal-parent/legal-father · Иосиф (Обручник) -> Иисус Христос
```

Sixteen, not hundreds. And **zero long father edges** — which is the actual finding: the long
lines in a genealogy are not a layout failure, they are mothers drawn beside their husbands
whose sons belong to a later generation. `rowSpans` keeps that distinction auditable instead of
letting it be re-discovered by eye in every future wave. A test pins `parent/father` long spans
at 0.

## 12. `mobileColumn` — the phone pans, it does not scale

```
viewport 390 x 844 · rail 30 · pad 18 · header 104 · footer 54
card 324 x 82 · gap 14 · stride 96 · tap target 82 px (>= 44)
Matthew lineage: 42 generations over 6 screens, 7 per screen
gaps reported: 14 absent generations inside the span
world 390 x 4190 — one generation = 96 px on screen, zoom is not used to fit 42 rows
```

It refuses a wide viewport (`E_TOPOLOGY`) and refuses a card below the 44 px tap minimum
(`E_TAP_TARGET`), so a renderer cannot accidentally reintroduce wave 9's 8.7-px-per-generation
column. Generations missing from the visited span are **reported, not closed**: a column that
silently joins rank 3 to rank 40 misrepresents distance.

## 13. Test count

**30 assertions, all passing** (`GB_SOURCE=/tmp/gb850 node --test
artifacts/scene-layout/scene-layout.test.mjs`).

> Command corrected in wave 14: `node --test <file> <dir>` does **not** forward `<dir>` to the
> test file — the runner consumes argv[2], so `process.argv[2]` fell back to a stale default and
> the suite failed with ENOENT. The suite now reads `GB_SOURCE` and auto-detects a checkout; the
> command above was run and passes 30/30.
Twelve are new in this append: pair-shaped edges, reciprocal collapse, legal-parent isolation,
evidence-only confirmation, missing-position rejection, mobile cadence, tap target, gap
reporting, display-frame placement, row spans.

## 14. What is still not claimed

- No browser witness. The transcription caveat from §5 stands unchanged.
- The edge render is a *specification* of how relations should be drawn, not a picture of the
  shipped product. The shipped renderer is `GenealogyTree`; this module does not touch it.
- Aesthetics remain outside my competence: the crop render is legible, not designed.
