# WAVE 14 — the proposed fix, applied to product code and measured

Waves 11–13 ended with proposals. This one stops proposing and patches.

`artifacts/scene-layout/patch-experiment.mjs` copies `semanticGraph.ts` from the pinned source,
applies **two text-exact patches** to the copy, and executes pristine, P1, P2 and P1+P2 side by
side under Node's type stripping. The patch text is printed in the evidence file, so a reviewer
reads a diff rather than a description.

```
node artifacts/scene-layout/patch-experiment.mjs /tmp/gb850 .
→ evidence/22-patch-experiment.txt
```

## 1. The two patches

**P1 `BADGE-IN-WORLD`** — the L0/L1 glyph is `144/zoom × 44/zoom` **world units**: a
screen-constant badge tested in a world-space collision box. Patch: cap the world footprint at
840 u (the measured median-row width is 248 u, the world is 4866 u).

```diff
-  const width  = level === 2 ? NODE_W : 144 * scale;
-  const height = level === 2 ? NODE_H : 44 * scale;
+  const MAX_BADGE_W = 840;
+  const width  = level === 2 ? NODE_W : Math.min(144 * scale, MAX_BADGE_W);
+  const height = level === 2 ? NODE_H : Math.min(44 * scale, MAX_BADGE_W * (44 / 144));
```

**P2 `NO-STALE-FIT-CAP`** — `fitGenealogyView` clamps to `OVERVIEW_MAX_ZOOM = 0.26`, which is
**below** the 0.30 level-1 threshold, so the cap cannot do the job it looks like it does.

```diff
-export function fitGenealogyView(nodes, width, height, maxZoom = OVERVIEW_MAX_ZOOM): Viewport {
+export function fitGenealogyView(nodes, width, height, maxZoom = MAX_ZOOM): Viewport {
```

## 2. What P1 fixes — the reported symptom, exactly

At the zoom where the product actually opens (≲0.01, wave 13 §2b):

```
pristine   glyph 14400 × 4400 u   visible 3   Адам, Давид, Иисус Христос
P1         glyph   840 ×  257 u   visible 5   Адам, Ной, Авраам, Давид, Иисус Христос
```

**Noah and Abraham come back.** Under the shipped formula one badge is three times the width of
the entire 4866 u world at that zoom, so the box swallows everything and the three survivors are
whichever anchors happen to be farthest apart vertically. That is the "why do Noah and Abraham
disappear" question from the brief, reproduced from product code and fixed by a three-line edit.

At small canvases the same patch changes the first frame from 4 badges to 5 (600×400).

## 3. What P2 does not fix — and I was wrong to imply otherwise

```
canvas      pristine -> P2
1600x1000   0.0632      0.0632   unchanged
1280x800    0.0497      0.0497   unchanged
1024x700    0.0430      0.0430   unchanged
 900x600    0.0362      0.0362   unchanged
 600x400    0.0227      0.0227   unchanged
 390x844    0.0527      0.0527   unchanged
```

At every canvas size the bbox already fits **below** the 0.26 cap, so removing the cap changes
nothing observable. P2 is a correctness fix — the constant no longer contradicts the band it sits
in — not a fix for the first frame. Earlier waves treated `OVERVIEW_MAX_ZOOM` as the culprit;
the replay shows the geometry binds first and the cap is inert.

## 4. The curve — the patch changes numbers, not shape

```
zoom      pristine   P1    P2   P1+P2
0.005            3    5     3     5
0.01             3    5     3     5
0.02             4    5     4     5
0.03             5    5     5     5
0.0632           5    5     5     5
0.2999           5    5     5     5
0.30            96   96    96    96
0.70           154  154   154   154
```

P1 only matters where the badge was wider than the world (below ~0.03). Above that the two are
identical. **Neither patch moves anybody across the 0.30 cliff**, because that cliff is geometry
(height-bound fit, wave 12 §3), not policy.

## 5. The count is policy, and policy is not mine to edit

```
at the SAME camera (fit 0.0632, 1600x1000):
  product policy     5 elements     5 of 154 people represented      4 folded paths
  composition       27 elements   154 of 154 represented (100 %)     anchor 9 · run 4 · cluster 5 · person 9
```

The product's L0 filter is the hard-coded `COSMIC_ANCHORS` set — five names (`adam`, `noah`,
`abram`, `david`, `jesus`). The spine defines **nine** holy-history anchors. So L0 draws five of
nine **by design**, and that is recorded here as a policy observation, not a defect: five badges
is what the code was written to do.

Changing that policy is not a one-line edit — it changes what the renderer draws and what the
status bar counts. It is a product decision and I am not making it by editing. What the
experiment can show is the size of the gap: **5 badges versus 27 elements claiming every
certified person exactly once, at the same zoom.** That comparison is the deliverable; the
decision belongs to whoever owns the route.

## 6. Verdict table

| proposal | does it help the first frame? | evidence |
|---|---|---|
| P1 cap the badge in world units | **yes** — 3 → 5 anchors, Noah and Abraham restored | §2 |
| P2 remove the fit cap | **no** — inert at every tested canvas | §3 |
| A better layout (waves 3–10) | **no** — the fit is height-bound | wave 12 §3 |
| A better camera start | **untested** — needs the first canvas size | wave 13 §2b |
| L0 composition instead of anchors | **yes, structurally** — 5 → 27 elements, 100 % coverage | §5 |

## 7. Honest limits

- The patches are applied to a **copy**, executed headlessly. They are not a pull request and
  must not be read as one: no tests in the product, no visual verification, no review.
- P1's `840` is a measured choice, not a law: it is the widest row. A reviewer may prefer the
  world width as the cap, or a screen-space test instead of a world-space one.
- The 0.01 first-paint zoom is inferred from the status-bar count (wave 13 §2b). If the real
  first canvas is larger than 800×500, the shipped badge never exceeds the world and the
  symptom has another cause. **One console log settles it.**
- Rendering still unverified: no React, no xyflow, no visual check of the patched output.

## 8. A defect in my own documentation, found by running it

The reproduction command published in waves 11 and 13 was

```bash
node --test artifacts/scene-layout/scene-layout.test.mjs gb
```

Which does not work: `node --test <file> <dir>` **does not forward `<dir>`** to the test file —
the runner consumes `argv[2]`, so `process.argv[2]` was `undefined`, the suite fell back to a
stale default path, and it died with `ENOENT`. Every claim of "30 assertions, all passing" up to
this point was true when I ran it with the path in `argv[2]` directly, and the *published*
command was wrong.

Fixed in two places: the suite now reads `GB_SOURCE` with auto-detection of a checkout, and the
documented command is

```bash
GB_SOURCE=/tmp/gb850 node --test artifacts/scene-layout/scene-layout.test.mjs   # 30 pass
```

Run exactly as written, twice — with and without `GB_SOURCE` — both green. `WAVE11.md` carries
the correction inline. This is the second time this audit's most repeated caveat ("verify the
thing, not the description of the thing") caught me in my own output rather than in the product.
