# Wave 16 — current Product-state recheck

This is an applicability recheck after the Product advanced, not a new layout
claim and not a Product mutation. I checked the actual current `main` deployment,
reran the old witnesses against that source, and separated the two new Atlas
tracks instead of treating every “map” as the genealogy scene.

Evidence: `evidence/24-current-main-revalidation.txt`.

## 1. The Wave 15 result still reproduces on current `main`

Current Product `main` is `03a4b617443b7155a2bcfd2f10e662333e7631b2`; the latest
GitHub Pages deployment record points at the same SHA and reports `success`.
Compared with the original audited anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`,
the genealogy renderer, layout, route wrapper, and publishable relations are
byte-identical. The only publishable-person change is an editorial `significance`
string for Rhesa (Риса (Лк)); the corpus remains 154 persons / 181 relations.

I reran `badge-budget.mjs`, `projection-replay.mjs`, and all 30 scene-layout tests
against the current checkout. The badge-budget output matches evidence/23 after
normalizing only the checkout path; projection replay matches the corrected
evidence/21 the same way. Tests pass **30/30**. Thus W15's thresholds, three-name
discriminator, and retractions remain valid for the **classic/default genealogy
renderer**.

I also fixed stale narration that could revive the retracted wave-13 inference:
the `badge-budget.mjs` header and `projection-replay.mjs` now state that three is
the projection floor across reachable zooms 0.01–0.0169 / canvas heights ≤314.4
px, not a count reached only at `MIN_ZOOM`. `evidence/21-projection-replay.txt`
was regenerated with the same numeric replay plus an explicit WAVE15 retraction;
Git history retains its earlier version. The prior W13 inference is not repeated
as a current conclusion.

## 2. “The new map” refers to two different Product tracks

### Genealogy spatial-atlas candidate — Product PR #2536

This is the new work that could change the genealogy-screen analysis. PR #2536 is
still an open, behind-main candidate at `8d09404dd0119806e7b0df6c3c035716f684048a`.
Its `SpatialAtlasView` is absent from deployed `main`; the PR describes it as an
opt-in `?atlas=svg` / `❖ Атлас` view, leaving `classic` as the default. It defines
a distinct 10-anchor / 13-cluster scene. **Wave 15's badge counts and P1/P2
patch results do not describe this candidate.** It still needs its own current-head
visual/owner acceptance before it can replace the deployed default.

### ASTRO Avraam W13 map — Product PRs #2557 and #2570

This is a separate MAPS route, `/karty/avraam/`, not the `rodosloviye` scene.
The ASTRO release PR #2557 is open; its canonical integration successor #2570 is
open at `d004be6318d8cfe7d9290226d3c01f741430432c`, based on current Product
`main` `03a4b617`. W13's hashed map-engine bundle is not in deployed `main` yet.
Since the earlier `7ba33bc5` head, #2570 advanced by two commits that harden
verification rather than change the map design: the browser fallback test resolves
the exact versioned route/engine from the W13 integrity registry and requires the
intended asset request to be intercepted; the edition verifier parses the actual
inline bootstrap and checks its route URL and the static projection's photo count.

The new head is still OPEN / BLOCKED. Its CI restarted after those commits; at the
latest query the relevant guard, browser, pixel and print checks were queued, with
some other checks in progress, so the new head has no verdict yet. The failed logs
from the superseded head were not retrievable; I am not assigning a failure cause.

I opened the 1440 px and 390 px W13 release captures from AuditRepo PR #759 at
`32005e310b2079ff372100c889a41a1e9b750af2`. They are useful candidate screenshots,
not production screenshots and not evidence about the genealogy renderer.

## 3. Updated applicability / next step

Keep the old findings scoped to the deployed `classic` genealogy view. If the
classic view remains the target, the cheap next unit is still “re-fit when the
canvas grows while the camera remains at fit.” If PR #2536 becomes the selected
view, audit its own scene and camera instead; do not copy the classic badge fix
without measuring that implementation. Track ASTRO W13 separately until its
integration checks pass and a deployment is confirmed.
