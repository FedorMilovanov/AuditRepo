# 03 — Evidence registry

Each item lists source, condition, and status. `UNKNOWN` / `VISUAL_NOT_TESTED` mark gaps. No raw
private exports are committed (per `AGENT_INSTRUCTIONS.md`).

## A. Code / commit evidence (verified via `gh api`, base64 source decode, `cmp -s`)

| ID | Evidence | Anchor | Status |
|---|---|---|---|
| E1 | `atlasProjection.ts` orthographic yaw ±32°, tilt 0..35°, labels/links on z=0 | commit `6b80483477586f618bf82205e78b96ae864cf17b`, blob `1c6d244e9019…` | CONFIRMED |
| E2 | `PlateSides` adds SVG back/side surfaces, depth 9/15, preserves front face | `6b804834` `SpatialAtlasView.tsx` | CONFIRMED |
| E3 | `43fa248f6754` replaces `PlateSides` with CSS `--g09-depth`, `--slice: 1,.75,.5,.25`, `--g09-dx/dy`, `data-g09-light` warm/shade; `.g09-relief` drop-shadow in card mode, hidden in stars/print | commit `43fa248f…`, `SpatialAtlasView.tsx`/`atlasLabels.ts` | CONFIRMED |
| E4 | `readAtlasView` accepts integer yaw `|yaw|<=32`, tilt `5..35`, else default `{relief:!preferFlat, yaw:0, tilt:16}` | `43fa248f…` | CONFIRMED |
| E5 | PR #2536 G09 SVG-first Spatial Atlas on `/rodosloviye/` for #2520; ReactFlow `classic` preserved; behind `?atlas=svg`, `?cluster=`, `❖ Атлас`; source of truth `publishableAdapter.mjs`; verification `d1cc975…` | PR #2536 body | CONFIRMED (owner/PR text) |
| E6 | PR #2614: ASTRO MAX SOLO · LANE · #2479; sole lane `lane/genealogy-nahor-bethuel-20261228`; **automatic writes not allowed**; fixes Nahor/Bethuel (155 persons, 171 parent, 10 marriage, 1 legal); Windows Node 22.23.4/npm 10.9.9; two runs identical; Chromium/WebKit/Firefox 320×760/390×844/1440×1000; 23,870 directed paths; 1,908 lines; does **not** close #2479 | PR #2614 body + `WORK_QUEUE.md` | CONFIRMED |
| E7 | #2614 comment `8194983931`: WebKit 390×844/61 nodes geometry — overview min side 23px, median 27.1px, min centre distance 19.7px, 37 nodes neighbour <24px, 24/61 separated ≥24px; one step 34.7/37.9/26.5px, 0 close, 61/61 separated; zoom-out floor 16.8/20.1/14.3px, 60 close, 1/61 separated | comment `8194983931` | CONFIRMED (owner/comment text) |
| E8 | #2614 comment `8199439581`: all five local commits restored at `94665e13b…`; `8199959372`: MAX SOLO 30.12 MSK head `43fa248f…` on #2536 `@ 462af36…` fixes label hit targets | comments | CONFIRMED |
| E9 | #2536 comment `8107315313`: references are "directional prototypes, not accepted finish line"; design target one coherent workspace, progressive disclosure, mobile-first, cartographic clarity; required actual visual loop; `a3e5e988` "promising foundation, not visually accepted" | comment `8107315313` | CONFIRMED |
| E10 | Coordinator comments `8185320884`/`8185980669`: keep MapEngine/Sheet/PFLP for maps and G09 SVG for genealogy; no second map engine; residual assertion layer `scripts/genealogy-semantic-projection-contract.mjs` + browser-contract assertions | comments | CONFIRMED |

## B. TACTILE archive integration

| ID | Evidence | Anchor | Status |
|---|---|---|---|
| E11 | `tactile-genealogy-engine-lab.tar.gz`: 30 baseline files **byte-identical** to GB `94665e13b9051d22e58ae18e00a7cc55c027d467` | Drive folder `12UI6qeLsDstDlkv-rSGze0lUa5273xYa`; prior researcher extraction `/tmp` | CONFIRMED (prior researcher; re-verifiable) |
| E12 | PR #2614 final `43fa248f…` contains **no** WebGL/Tactile prototype files (`EnhancedSpatialStage`, `WebGL2AtlasLayer`, etc.) | tree fetch at `43fa248f` | CONFIRMED |
| E13 | Only TACTILE 15/16-derived label/geometry work integrated via small `atlasLabels.ts` / `SpatialAtlasView` changes; full alternative engine stayed outside Product | diff `94665e13b`→`43fa248f` | CONFIRMED |

## C. Benchmark claims — methodology caveat (DO NOT reuse uncritically)

| ID | Claim | Issue | Status |
|---|---|---|---|
| E14 | Prose: examined impl `13 959 ms` vs TACTILE `0.837 ms` (40k nodes) | Conflicts with archived JSON `wave16-optimization.json`: `35.252 ms → 1.948 ms` (18.10×) for a different workload; no shared units/workload/method | UNRELIABLE — needs independent re-run |
| E15 | Drive Wave 14 table values vs archived JSON differ; metadata "Date 2026-12-05" vs modified "2026-12-29" | Inconsistent; date label likely erroneous | UNVERIFIED |

## D. Visual evidence availability

| ID | Evidence | Status |
|---|---|---|
| E16 | 3 chat-attached images (`image-1/2/3.png`, prior researcher's session): `Generated image` concept mockups — per owner clarification (2026-12-30) these are **new, never-introduced story/portrait REFERENCES** (hero portraits, narrative cards, «История Авраама» storybook), not product screenshots; producer unestablished; not in this workspace | OWNER-SUPPLIED NEW REFERENCES (`VISUAL_NOT_TESTED`, see `17_…` §5) |
| E17 | Real lab/older screenshots exist: `prototype/spatial-atlas-lab/evidence/**` and `incoming/ce1a1eed/2026-12-10/evidence/img/tactile/` — but these are **lab/older candidate**, not final #2614 product frames | VISUAL_NOT_TESTED (final product) |
| E18 | CI run `52614255724` at `43fa248f…` passed (9/9); artifact `genealogy-spatial-browser-history-52614255724-1` (~42 MB) exists; download returned blob EOF | VISUAL_NOT_TESTED (artifact unrecoverable here) |
| E19 | Prior visual report (`incoming/ce1a1eed/2026-12-10/REPORT.md` ~lines 62–65) explicitly **failed image viewing** | Cannot be cited as completed visual PASS |

## E. Protocol evidence

| ID | Evidence | Anchor | Status |
|---|---|---|---|
| E20 | Incident-time `PROTOTYPE_LOOP_PROTOCOL.md` byte-identical to checkout at `d92576891fdb`; `VISUAL_LOOP_PROTOCOL.md` at `974102afe135`; `ARENA_CORE_PROMPT.md` at `d92576891fdb` | `gh api .../contents/references/<file>?ref=<sha>` + `cmp -s` | CONFIRMED (no retroactive-rule excuse) |

## F. Owner testimony (not telemetry)

| ID | Claim | Status |
|---|---|---|
| E21 | Several 30–40 min sessions; 5-hour Plus limit exhausted across HIGH+MAX | OWNER TESTIMONY (no receipts) |
| E22 | "wanted fundamentally different powerful top-tier 3D; got back-shadows, almost same visual, useless ugly 3D" | OWNER TESTIMONY |
| E23 | Suspects reference anchoring: "maybe because I dropped references she latched onto them" | OWNER HYPOTHESIS (not proven cause) |
| E24 | Owner's reference set sits in the Product repo: `docs/design-references/selected/01_genealogy_references/` — 10 WebP since **2026-06-20** (commit `6dd88607`); downloaded & viewed in Phase II (`17_owner_references_recovered.md`) | CONFIRMED (gh api contents + md5 match) |
