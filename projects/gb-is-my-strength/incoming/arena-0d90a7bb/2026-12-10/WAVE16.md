# Wave 16 — current Product-state recheck

Updated 2026-12-17 after the Product moved again. This is an applicability and
provenance refresh, not a Product change. The evidence deliberately distinguishes
the deployed classic genealogy, the still-open G09 candidate, and the separately
integrated ASTRO W13 Avraam map.

Evidence: [`evidence/24-current-main-revalidation.txt`](evidence/24-current-main-revalidation.txt).

## 1. WAVE15 still reproduces for classic/default genealogy only

Current Product `main` is `e86fac109c7d6888d60c0e4c47925e387daf42ca`. The newest
successful GitHub Pages deployment observed is deployment `8627893792` at
`b17c05666f3c4479781d4f6b7f8e73eab228b5f7` (`success`, 2026-12-17 09:42 UTC).
The later `e86fac1` main commit came from release-pipeline PR #2577 at 12:24 UTC;
there was no deployment at `e86fac1` in the deployment records checked. The
`b17c056..e86fac1` diff is limited to four release/Reader contract files and does
not touch genealogy or the W13 route. Do not label the latest deployed SHA and the
latest source `main` SHA as the same state.

Against the original source anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`,
the classic renderer, CSS, semantic projection, layout, theme, `/rodosloviye/`
wrapper, and publishable relations retain the same blobs. Only
`data/genealogy/v2/publishable/persons.json` and `meta.json` differ in that source
area; the person-data change is the editorial significance string for
`rhesa--luk-3-27`. The certified corpus remains **154 persons / 181 relations**.

On Product `main@e86fac1`, the old witnesses reproduce:

- `scene-layout.test.mjs`: **30/30 pass**;
- `badge-budget.mjs`: matches `evidence/23-badge-budget.txt` after normalizing
  only the checkout-root string;
- `projection-replay.mjs` and its curve JSON: match `evidence/21` after
  normalizing the checkout-root string and dropping the two generated-output
  footer lines.

These results preserve WAVE15's height thresholds, three-name discriminator and
floor-of-three retraction for the **classic/default ReactFlow/Dagre genealogy**.
They do not establish the browser's actual first-frame dimensions or visually
accept any alternate renderer. The 154-node / 170-drawn-parent-edge replay and
classic badge measurements must not be relabeled as G09 or Avraam-map results.

## 2. G09 Spatial Atlas remains a separate Product candidate — PR #2536

Product PR [#2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536)
remains **open and behind current `main`** at head
`8d09404dd0119806e7b0df6c3c035716f684048a`, based on
`517289d1ab1d12e783ab130841e7040060617c50`. Its current description calls this a
draft candidate pending browser screenshot verification and owner acceptance. It
proposes the distinct 10-anchor / 13-cluster G09 scene behind `?atlas=svg` / the
Atlas toggle; `SpatialAtlasView.tsx` is absent from current Product `main`.

The candidate head has **23 successful and 3 skipped check-runs** at the queried
head. That is useful technical evidence, not owner visual acceptance: the product
issue still requires the real runtime/data boundary, refs 04/06/09, and the
specified desktop/mobile/light/dark/landscape interaction journey. WAVE15's
classic badge counts and P1/P2 experiments do not describe this candidate.

AuditRepo `main@283b1e9677ed71ae7050fe2184edb198aa31d24b` now also contains a
separate standalone [`prototype/spatial-atlas-lab/`](../../../prototype/spatial-atlas-lab/).
Its Chromium 153 harness reports `ok: true` for its own genealogy/cartography lab
and includes desktop/mobile captures. The lab README identifies its own Product
anchor; it is **not** Product runtime, not PR #2536, and not production or owner
acceptance evidence. Keep those prototype screenshots useful as comparison
material, but do not substitute them for the G09 candidate's exact-head acceptance.

## 3. ASTRO W13 Avraam is a different, integrated MAPS route

The selected ASTRO W13 edition is `/karty/avraam/`, not `/rodosloviye/` and not
G09. Product PR [#2570](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2570)
was merged on 2026-12-15 (head `3af87ddb60026d361c4bca0a11a2fcca09e1b616`, merge
`7de3dfafc06a7b47a8902dd52b565997db2fbcff`); its merged head has 51 successful
and 4 skipped check-runs. The earlier source/release PR #2557 is closed unmerged.
The current edition registry selects `W13`, and the current source route imports
`AvraamMap.astro`, whose stage carries `data-atlas-edition="W13"`.

The successful Pages deployment at `b17c056` post-dates the #2570 merge and
contains the versioned W13 route and map-engine assets. The deployment is a
production deployment record; this pass did **not** open `/karty/avraam/` in a
live browser. Product `main` has since advanced to `e86fac1`, but that SHA was not
yet present in the Pages deployment records queried.

At current `main`, all **33/33** entries in W13 `integrity.json` verify. The route
SHA-256 is
`1d0708dfd4909c484d614896eaa6af0e335319ebafcc3edf3362190b6903c18e`; the map-engine
SHA-256 is
`66c6ad36a9d15d338217880b73a085e981f66bc50d88b9984a6b795b90eb7024`.
The route has 38 photo records (36 Commons URLs and 2 other external URLs). The
pinned Commons registry has 94 entries and 0 exact filename matches for those 36
route filenames; paired decoded `src`/`thumb` filenames agree. This is a registry
coverage gap, **not** proof an image is missing or unlicensed.

Three route-internal attribution contradictions remain: both Ein Qedeis expedition
records at `places[16].photos[0..1]` describe Benno Rothenberg / NLI CC BY 4.0 in
`alt`, while their `credit` fields say CC BY-SA and LOC/PD respectively; at
`places[18].photos[1]`, `alt` describes Little Savage / public domain while
`credit` says CC BY-SA / BiblePlaces. These are metadata inconsistencies, not a
finding about the canonical license. Rights/credit remediation and edition-aware
acceptance remain separate post-release work; do not edit generated assets or
claim these discrepancies resolved from hash integrity alone.

## 4. Applicability and next step

Keep every WAVE15 conclusion explicitly scoped to classic/default genealogy. If
G09 is accepted, measure its own scene and camera against its own exact head and
owner references; do not transplant the classic badge fix by analogy. Track W13
as a separate MAPS route: the selected edition is integrated and present in the
latest successful deployment, while its three route-metadata credit conflicts
remain open and the direct live-browser check was not performed here.
