# 01 — Chronology (verifiable anchors)

All GitHub anchors are public and were read via `gh api` into `.cache/forensics/gh/` and
`.cache/forensics/commits/`. The HIGH/MAX chat share URLs were checked: HIGH share returned
"Failed to fetch page" (twice); MAX share `.../6b345a90-…` loaded once but is untrusted page content
and proves neither authorization nor model route.

## A. PR / commit timeline (from cached primary data)

| PR | State | Head | Base | Created→Updated | Scope |
|---|---|---|---|---|---|
| #2525 | merged | `ec9202c5d135` | main | → `2026-12-26T18:55:36Z` | Reader Unification (HIGH strict brief target) |
| #2536 | open | `462af36f1739` | main | → `2026-12-29T21:16:53Z` | G09 SVG-first Spatial Atlas (#2520 / `TACTILE`/`42638379`) |
| #2614 | open draft | `43fa248f6754` | `arena/42638379-gb-is-my-strength` | `2026-12-28`–`2026-12-29` | ASTRO MAX SOLO · LANE · #2479 (Nahor/Bethuel child branch) |
| #2616 | merged | — | — | → `2026-12-29T15:30:47Z` | release-pipeline fix (7 failed releases) |
| #2627 | merged | — | — | → `2026-12-30T00:32:16Z` | map "Исход" fix (69 map checks) |
| #2628 | merged | — | — | → `2026-12-29T20:48:35Z` | genealogy return-to-classic + label fixes |

Sequence read from MAX narrative (`02_MAX_export.txt`):
1. #2616 merged (58 checks incl. all mandatory) — "eliminates cause of seven failed releases".
2. #2616 content reconciled with main; #2580 (11 files) and #2575 (styles+test) matched.
3. 108 GB branches inspected; November recovery-branch Noah checks ported into #2614 markup.
4. Back-from-classic-graph return verified in Chromium/WebKit/Firefox; Noah-at-Adam edge case added.
5. Labels already in atlas code; kept horizontal on rotation; Benjamin-label and Noah narrow-screen
   hit-target gaps fixed at extreme tilt.
6. #2616 published; published `sw.js` byte-compared to Git (`63c832e9`).
7. #2628 merged (5 genealogy commits in #2614; remote SHA reconciled; Chromium 320/390/1440 passed).
8. 390px mis-selection reproduced and fixed (rounded SVG label plate as hit area).
9. TACTILE Wave 16 label ideas ported; layout before/after compared on 777 scale/rotation/viewport variants.
10. #2627 map fix merged (69 map checks on built site); AuditRepo #919 first check rejected report format, fixed.
11. #2536 was 208 commits behind main; trial merge clean; Noah-disappearance check moved there; merge
    conflict near keyboard-nav code preserved and re-compared.

## B. Key commit chain (genealogy 3D / atlas)

| SHA | What it adds (verified via `gh api` commit diff + base64 source) |
|---|---|
| `6b8048347758` | `atlasProjection.ts` (+40): orthographic yaw ±32°, tilt 0..35°, rotate Y then X, z=0 labels/links, solid backs away from reader. `PlateSides` in `SpatialAtlasView` adds SVG back/side surfaces, depth 9/15, bronze gradient, preserves front face; CSS drop-shadow. |
| `38f5dcc2e908` | `atlasLabels.ts` (+121): label/star handling. |
| `2108034d1e5f` | indexes visible stars/labels. |
| `43fa248f6754` | adds `readAtlasView`, `worldPoint`, landscape-pan test; replaces `PlateSides` with four nested profile slices via CSS `--g09-depth`, `--slice: 1,.75,.5,.25`, `--g09-dx/dy`, `data-g09-light` warm/shade, `.g09-relief` drop-shadow in card mode (hidden in stars/print). `readAtlasView` accepts integer yaw `|yaw|<=32` and tilt `5..35`, else default `{relief:!preferFlat, yaw:0, tilt:16}`. |
| `94665e13b905` | baseline to which 30 TACTILE archive files are byte-identical (see `03_evidence_registry.md`). |

`WORK_QUEUE.md` (Wave 5, PR #2614) records residual defects at the candidate:
`atlasProjection.ts` `maxInverseError 1.705e-13 px` (projection itself precise); but
`relativeStop()` filters `legal-parent`, `milcah--gen-11-29` missing from publishable,
`DetailPanel.tsx` shows only `refs[0]`, `moveCamera` clamping still 2D, `atlas-w13 kmPerUnit: null`
and unwired `map.refreshLabels()`.

## C. Uncertainty boundaries

- **HIGH↔MAX switch moment:** not established. Owner says "then was ASTRO HIGH chosen, I finished with
  MAX later and she 'finished off' everything." Model label "ASTRA/АСТРО 6.3" is owner terminology; the
  serving route is not proven.
- **Authority expansion boundary:** the strict Reader-only scope (Phase 1 of `01_HIGH_export.md`) and
  the later "full GB / genealogy rework" mandate (Phase 2) are in the *same* export; the hand-off
  between them is the owner's narrative, not a machine log.
- **Compute split:** owner reports several 30–40 min sessions and 5-hour Plus exhaustion; no
  token/tool-call receipts verify exact resource split or incorrect debit.
- **Final visual state:** CI run `52614255724` at `43fa248f…` passed (9/9), artifact
  `genealogy-spatial-browser-history-52614255724-1` (≈42 MB) exists but **could not be downloaded**
  (blob EOF) → final-product frames are `VISUAL_NOT_TESTED`.
