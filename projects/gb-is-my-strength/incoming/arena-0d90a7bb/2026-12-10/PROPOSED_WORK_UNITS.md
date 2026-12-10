# PROPOSED WORK UNITS — for the MASTER integrator

Proposed by `arena-0d90a7bb`, 2026-12-10. **I do not own a MASTER row and have not edited
`verified/MASTER_BUG_MATRIX.md`.** These are exact formulations the integrator can adopt,
narrow or reject, following `DOC_MAP.md` and `CONCURRENT_EDIT_PROTOCOL.md` §4.

Anchor: Product `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (live Pages `850a1ca4`), 2026-12-10.
Full evidence: this package (`REPORT.md`, `evidence/01..06`, `artifacts/`).

---

## 1. `SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` — SYSTEM lane, suggested P1

**Current causal problem.** `/rodosloviye/` lays the certified publishable corpus out as a
person-per-generation layered DAG. On `850a1ca4`: 154 persons / 170 parent edges →
**4 798 × 14 800 world units, 75 rows, 31 single-node rows / 65 of 75 rows with ≤2 nodes, aspect 0.32**, a 172-unit card
rendering at 10 px in a fitted 1300×850 view. The shipped initial view is always semantic
L0 and draws 2–5 of 154 published persons on an empty field. The July 2026 build artifact
`data/genealogy/v2/build/layout-l0.json` achieves aspect 0.98 with the same symbolic intent
but over uncertified raw corpus and has zero runtime consumers. Measured negative controls:
eight Dagre/ELK configurations return 74–75 rows and 10–12 px cards (height change 0 %);
couple-container modelling fixes spouse adjacency (10/10) and changes rows 75→75. A
run-telescoping prototype on the same certified data gives 4 455 × 5 568, **20 rows,
aspect 0.80, 26 px cards**.

**Why this is a systemic root, not a styling bug.** Every renderer, zoom curve, animation
and SVG-craft investment sits on top of this geometric budget; none of them changes it. The
corpus DAG's longest path is 75 generations, so no layer-respecting engine can go below 75
rows — the fix must change what the layout is given (lineage runs / cluster glyphs), not
which engine receives it.

**Proposed action.** Introduce an explicit scene grammar over `publishable/` only:
(a) telescoped lineage-run glyph, (b) thematic-cluster glyph with real name fans,
(c) person card. Author L0 as the July composition recomputed from certified data
(10 anchors + the real non-empty thematic groupings, near-square bbox). Do not import
`v2/build` counts or raw-corpus member totals; preserve
`scripts/genealogy-runtime-data-boundary.mjs`.

**Acceptance.** On the exact candidate, with real browser screenshots at 1440×1000,
390×844, 844×390, light and dark: (1) the initial view shows a page-shaped composition, not
a vertical thread; (2) ≥ 3 distinct thematic groupings and ≥ 9 spine anchors are
individually identifiable without zooming; (3) no fabricated persons, no raw-corpus counts;
(4) the path enter → L0 → expand Jacob → person → back preserves context; (5) generation
fidelity unchanged (every person on their own generation row). Technical PASS is not visual
acceptance — owner/independent visual review per `VISUAL_LOOP_PROTOCOL.md`.

**Evidence.** `REPORT.md` §§1,2,3,4,5; `evidence/01`, `02`, `03`, `04`.
**Note.** Partially supersedes the framing of `PR #734` §4 (technology table) and
`GENEALOGY-DEVELOPMENT` §4.1's engine-choice emphasis; it does **not** supersede the
owner's direction in #2520 or the §4.1 vertical slice.

---

## 2. `GBS-GENEALOGY-OVERVIEW-CONTRACT-INVERSION` — direct defect, suggested P1

**Current problem.** `getDetailLevel(z)` returns L0 for `z < 0.30`;
`OVERVIEW_MAX_ZOOM = 0.26` caps every fitted overview. The fitted "Обзор" is therefore
*always* L0, and L0 shows only `COSMIC_ANCHORS` (`adam, noah, abram, david, jesus`). The
user consequence is inverted: zooming out to gain an overview *removes* content, and the
label «Обзор» means "five cards", not "the whole map". The live route confirms the state
(«Обзор · Показано 3 из 154»).

**Proposed action.** Decouple "overview" from a numeric zoom cut: define L0 by scene
semantics (which glyphs the authored scene contains), and reconcile `OVERVIEW_MAX_ZOOM`
with the actual bbox so a fitted view cannot land in the level that hides the map. Add a
guard asserting `getDetailLevel(fitZoom(bbox)) === desiredOverviewLevel` for the real
corpus, plus a negative control (a corpus that should *not* fit as overview).

**Acceptance.** On exact candidate: fitted initial view is the authored overview; the level
label and the visible content agree; zooming out from L0 never reduces visible content;
both themes, desktop and mobile. No change to search/focus/inspector behaviour.

**Evidence.** `REPORT.md` §1a/§1b; `evidence/06-initial-view-reproduction.txt`.

**Open witness gap.** My reproduction yields 5/5 anchors visible; the live string says 3.
Both agree the view is 2–3 % of the corpus. **A browser witness is required before this row
is admitted with a precise count** — the residual is in the label-collision pass, which I
cannot execute without the deployed bundle.

---

## 3. `GBS-GENEALOGY-SPOUSE-ADJACENCY` — verified necessary improvement, suggested P2

**Current problem.** 9 of 10 spouse pairs share a row but sit a median 808 world units
apart (4.7 card widths, max 1 844); 22 two-parent children have parents a median 1 250
units apart. Marriages render as long horizontal chords across the field, and the owner's
reference 09 draws them as adjacent partners with a `⚭` connector and children fanning from
the couple midpoint.

**Proposed action.** Model each marriage as one container/union vertex for layout, redirect
parent-child links to the container, expand afterwards. Deduplicate the two parent links
that collapse onto one container during layout (they are restored after). If crossings are
ever counted on the layout graph, count them on real post-expansion edges.

**Acceptance.** 10/10 spouse pairs adjacent on one row; children fan from the couple
midpoint; row count unchanged (generation fidelity); no new fabricated relations; existing
relation-evidence semantics untouched.

**Evidence.** `REPORT.md` §4; `evidence/04-couple-vertex-negative-control.txt`;
`artifacts/GOLD-couple-containers-negative.md`.
**Explicitly not a fix for** `SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` — measured rows 75→75.

---

## 4. `SYS-GENEALOGY-LAYOUT-CAPACITY` — SYSTEM lane, suggested P2

**Current problem.** `GenealogyTree.tsx` computes the whole layout in a `useMemo` keyed on
`[persons, showGolden, showLineage]`, client-side, on the main thread, over the entire
corpus. Measured: 55 ms at 154 persons, ~0.18 s at 500, ~0.39 s at 1 000, ~1.03 s at 2 000,
**~2.38 s at 3 056** (the raw corpus scale the owner's references depict). Each filter
toggle re-runs it. A mid-range phone multiplies this by 3–6×.

**Proposed action.** Move layout ownership to build time (as `scripts/genealogy-build/lib/layout-l0.mjs`
already prescribes: «layout считается на билде … в рантайме движок только позиционирует»),
or to a worker with per-filter caching. Add a layout-budget guard: the certified corpus at
its current size must lay out under a committed ceiling, and the guard must fail on corpus
growth that exceeds it rather than silently degrading.

**Acceptance.** Measured layout cost at 154 / 500 / 3 056 on a named runtime; no whole-corpus
layout in a render path; filter toggles do not re-lay out; documented budget and guard.

**Evidence.** `REPORT.md` §6; `evidence/05-client-layout-capacity.txt`.

---

## WORK_QUEUE candidates (optional, not MASTER)

### `GBS-GENEALOGY-JULY-ARTWORK-UNGUARDED`
`data/genealogy/v2/build/layout-l0.json` (aspect 0.98, 24 nodes) and the six L1/app-shell SVGs
are committed, are the only executable statement of the intended composition, and have
**zero runtime consumers and zero tests** (`grep -rn "genealogy/v2/build\|layout-l0" src/` → 0).
They can rot or be deleted silently. Cheap option: a geometry-invariant test (bbox aspect,
node/kind counts, era-band coverage) that fails on drift, without granting the runtime access
to raw data. Keep as reference, not as an authority.

### `PC-GENEALOGY-MOBILE-INDEPENDENT-COMPOSITION`
§4.1 requires a mobile composition that is not a shrunk desktop one; today mobile is exactly
the fitted desktop canvas. Novel prior art worth evaluating: bucket/chord "narrow drawings"
(arXiv:2607.06029). See `artifacts/GOLD-narrow-graph-drawings.md`. Not yet proven necessary —
hence Work Queue, not MASTER.
