# Wave 15 — `gb-is-my-strength` genealogy direction reset: #2536/#2614 rejected, candidate-only Noah L0 row retired, matrix reconciled

> Historical proposal at the cited revision. [Merged wave 15](https://github.com/FedorMilovanov/AuditRepo/pull/934) already retired the Noah candidate-only row and resolved a separate map finding. Use the [current table](../../verified/MASTER_BUG_MATRIX.md#current-state) and [ledger](../../verified/CLOSURE_LEDGER.md) for subsequent counts. The arithmetic and proposed edits below describe the independent investigation only.

- **Date:** 2026-12-30 (UTC)
- **Product repository:** `FedorMilovanov/gb-is-my-strength`
- **Product `main` HEAD:** `1577c857191c0ca705576b20959d66cd4a7c59e0` (merge of PR #2631, `2026-12-30T01:32:14Z`; PR head `f2563e0d5d34a9c5bc4b50456d82306636b30725`, tree `ef894937906ff2f3949258a28f92d65f2acb1583` == main tree)
- **Nature:** AuditRepo matrix reconciliation only. No Product mutation, no Product comment, no CI re-run.

## 1. Owner decision recorded (2026-12-30)

The owner **rejected Product #2536** (OPEN `462af36f17395d738391245877bba01a5eea9e38`, `arena/42638379-gb-is-my-strength`, base `main`) and **#2614** (draft `43fa248f67549b8226029ee78add5715deccb8a5`, `lane/genealogy-nahor-bethuel-20261228`, base `arena/42638379-gb-is-my-strength`) **as a foundation**. Their concept/composition is not inherited and must not be continued or improved. From #2614 only the `155/182` data projection is admissible, as a data-check input.

The new mission for `/rodosloviye/` is **PROTOTYPE LOOP ORIGINAL**: an author-owned, independent **2D + 3D** genealogy concept on the real publishable slice (`154` persons / `181` relations), desktop+mobile, light/dark, several truly different concepts, working browser prototypes on real data, real frames and a canonical candidate.

Product **#2632** (draft, `lane/rodosloviye-folio-20261230`, head `fac234643c9abde49dce3a8e5f907d4cc869ada9`, scoped to `research/component-lab/rodosloviye/`) is a **draft direction reference only** — not a candidate, not merge authority. Independent review with 18 live WebP frames: `projects/_gb-rodosloviye-original/review-astra-2632/REVIEW.md` + `frames/`.

## 2. Matrix disposition

| Row | Before | After | Reason |
|---|---|---|---|
| `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` | PARTIAL/NARROWED, direct | **RETIRED (candidate-only)** — removed from MASTER, registered `retired` in `MATRIX_ID_ALIASES.json` | Every red witness (`efd98e64d` … `056f3d5feb`) lived on the rejected #2536 branch; on current main the assertion passes full browser gates against the exact main tree (see §3) |
| `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` | OPEN | **OPEN** (updated) | Re-verified on `main@1577c857`: `154` persons / `181` relations, `bethuel`'s sole parent edge is `nahor--gen-11-22`, `nahor--gen-11-26` absent. #2614 is no longer a fix path |
| `GBS-GENEALOGY-SEARCH-TOUCH-SCROLL-SELECTS` | OPEN | **OPEN** | Live classic `/rodosloviye/` tree byte-identical on main (`1577c857 == 22641143 == 07709720 == 7d98a58c`); #2536 clause marked historical provenance |
| `GBS-GENEALOGY-SEARCH-KEYBOARD-ACTIVE-HIDDEN` | OPEN | **OPEN** | Same live tree; row text unchanged (it did not cite #2536/#2614 as a fix path) |
| `GBS-GENEALOGY-EDGE-KEYBOARD-TRAVERSAL` | OPEN | **OPEN** | Same live tree; «Candidate Product #2536 overlaps the graph owner» marked historical provenance |
| `GBS-GENEALOGY-PANEL-OFFSCREEN-FOCUS` | OPEN | **OPEN** | Same live tree |
| `GBS-GENEALOGY-TOUR-UNREACHABLE-AND-CONTROL-OCCLUSION` | OPEN | **OPEN** | Same live tree; «#2536 candidate interaction» marked historical provenance |
| `GBS-GENEALOGY-SPLIT-SHORT-VIEWPORT-CLIPPING` | OPEN | **OPEN** | Same live tree |
| `GBS-RODOSLOVIYE-MOBILE-CHROME-FLOAT-OVERLAP` | OPEN | **OPEN** | Same live tree |
| `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` | OPEN-CURRENT (maps) | **OPEN-CURRENT** (updated closure wording) | Not genealogy: `public/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js` blob `09b63f4371d4ea382d364c3bbc928979f6734209` unchanged on `63c832e9`, `22641143` and `1577c857`; the rejected #2536 repair is not a repair path |

Arithmetic: **43 direct + 3 improvements + 1 residual + 20 systems = 67 active units** (was 44 + 3 + 1 + 20 = 68). Summary table, `## CURRENT DEFECTS — 43` header, top `## Current state` block, `CLOSURE_LEDGER.md` entry and `MATRIX_ID_ALIASES.json` updated together.

## 3. Why the Noah row is retired (current-main evidence)

Red witnesses were branch-only: `efd98e64d`, `cb2250b48`, `056f3d5feb` are all ancestors of #2536 head `462af36f` (`compare/efd98e64d...462af36f` → ahead 226/0; `cb2250b48` ahead 221/0; `056f3d5feb` ahead 222/0), and #2536 itself is **not** an ancestor of main (`compare/462af36f...1577c857` → diverged, ahead 241 / behind 98).

On current main the browser-contract assertion `scripts/genealogy-browser-contract.mjs:1337` («Initial L0 must show every story anchor») passes in full releases against the exact main tree:

| Run | Head | Event | Result | Note |
|---|---|---|---|---|
| `52647769744` | `f2563e0d5d` | pull_request | success | Tree `ef894937906ff2f3949258a28f92d65f2acb1583` == `main@1577c857` tree (merged as #2631) |
| `52641569420` | `053a59d5bc` | pull_request | success | ahead of main, 0 behind |
| `52621757643` | `8a788e08ce` | pull_request | success | ahead of main, 0 behind |
| `52615249883` | `303c1733b9` | pull_request | success | ahead of main, 0 behind |
| `49114232637` | `7d629dae` | workflow_dispatch | success | Genealogy trees identical to main |

All five ran `Genealogy source and data contracts`, `Genealogy full browser release gate` (`GENEALOGY_BROWSERS=chromium,webkit,firefox`, `GENEALOGY_VIEWPORTS=320x760,360x800,390x844,430x932,768x1024,1024x768,1440x1000,1920x1080`), `Preserve genealogy full-matrix evidence` and `Genealogy reduced-motion release gate` as success. `scripts/genealogy-browser-contract.mjs` blob `bffbca61af51b6dfa58964752692dcd27d7dcb16` and the four genealogy data/source trees (`src/components/genealogy`, `src/components/rodosloviye`, `src/pages/rodosloviye`, `data/genealogy`) are identical across `7d98a58c`, `07709720`, `22641143`, `7d629dae`, the four PR heads above and `1577c857`.

`scripts/genealogy-release-scope.sh` treats `scripts/`, `js/`, `css/`, `src/runtime/`, `src/layouts/`, `src/styles/` and more as genealogy-impacting, so any PR touching those paths runs the whole gate; the five green runs above are direct evidence on the main tree.

## 4. Preserved main defects (not closed, not weakened)

On `main@1577c857` the live `/rodosloviye/` remains the landing page + classic React Flow app (no spatial atlas). Genealogy trees are byte-identical to `07709720`/`7d98a58c`, so the earlier classic-atlas interaction witnesses still stand on main and their rows stay **OPEN**: search touch-scroll select, search keyboard active hidden, edge keyboard traversal, panel offscreen focus, tour unreachable/occlusion, split short-viewport clipping, mobile chrome float overlap. `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` stays OPEN with its closure boundary intact.

## 5. Answers to the two questions this wave settles

- **Will agents learn about the new direction from PR #2632 alone?** No — #2632 is a **draft, unmerged** PR on a lane branch, so an agent that reads only main/MASTER would not see it. The durable channel is this matrix block (`## Current state`, top of `MASTER_BUG_MATRIX.md`) plus `CLOSURE_LEDGER.md`, `MATRIX_ID_ALIASES.json`, and the review pointer `projects/_gb-rodosloviye-original/review-astra-2632/REVIEW.md`; `NEXT_AGENT_PROMPT.md` read order starts at `MASTER_BUG_MATRIX.md`.
- **What happens to old genealogy bugs?** They were disposed **per row**, not bulk-deleted: candidate-only ones (red only on the rejected #2536 branch) are retired; real defects of the live current-main classic tree stay OPEN with their closure boundaries intact; the W13 maps row stays OPEN-CURRENT and is explicitly marked not-genealogy.

## Evidence

- `evidence/wave15-gb-facts.json` — machine-readable facts for this report.
- Review: `projects/_gb-rodosloviye-original/review-astra-2632/REVIEW.md` + `frames/` (18 WebP).
