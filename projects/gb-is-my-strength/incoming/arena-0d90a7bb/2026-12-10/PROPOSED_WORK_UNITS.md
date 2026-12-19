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

---

## 6. `GBS-GENEALOGY-REF09-FAMILY-ADMISSION` — direct defect, suggested P1
### (supersedes the "missing data" framing of wave 1; see `WAVE4.md`, `evidence/10`, `11`)

**Current problem.** The owner's reference 09 renders the family scene around Abraham
and Jacob including **Hagar, Ishmael, Bilhah, Zilpah and Dinah**. The live
`/rodosloviye/` certified corpus does not contain them, so the scene can only ever be
reproduced at **20/25**. Verified cause: all five exist in raw v2 `persons.json`, none
carries `skeleton.v1Id`, and
`scripts/genealogy-build/lib/publishable-projection.mjs:139` admits only records that
do. The certified tier is the curated **v1 list itself** (gate 2 asserts 154/154
completeness), so this is a curation boundary, not a data-pipeline defect.

**Why it is a naming task, not a data task.** Running the real build on a scratch
clone with identity attached but names unsigned gives
`Error: Curated identity still requires Russian review: hagar`
(`evidence/11` §2). Gate 3 refuses to publish until an editor signs the Russian form.
Two of the five would otherwise ship machine transliterations at confidence **0.3**:
`Вила` (Synodal **Валла**, Bilhah) and `Зилпа` (Synodal **Зелфа**, Zilpah); Ishmael
adds `Исмаил`/`Ишмаел` against `Измаил`. Proposed signed forms:
**Агарь, Измаил, Валла, Зелфа, Дина**.

**Measured cost (validated harness `artifacts/admission-gap.mjs`, reproduces the
shipped 154/170/75 rows/5074×14912 before any scenario).**

| corpus | persons | parent edges | rows | bbox | fit zoom | card |
|---|---|---|---|---|---|---|
| shipped | 154 | 170 | 75 | 5074×14912 | 0.2657 | 45.7 px |
| +5 signed | 159 | 178 | 75 | **5064**×14912 | 0.2662 | 45.8 px |

Zero rows added, width −10 units. Pipeline cost: +11 relations, pending relation
evidence 106 → 117. Full positive control passes:
`build-publishable-projection.mjs` → 159 persons, `genealogy-v2-publishable-audit.mjs`
→ `publishable-projection-ok`.

**Proposed action.** Add five entries to the curated v1 list with Synodal names and
`father`/`mother`/`spouse`/`children` fields; attach `skeleton.v1Id` to the five raw
records idempotently in the generator (not by hand); keep gates 1-3 unchanged.
Do **not** widen the projection — `evidence/11` §5 shows why.

**Acceptance.** (1) `build-publishable-projection.mjs` and
`genealogy-v2-publishable-audit.mjs` exit 0 at 159 persons on a clean checkout.
(2) The five render with Synodal Russian names, no `translit` name reaches the UI.
(3) The ref09 scene is reproducible at 25/25 persons with the same edge semantics
(`⚭` for the three spouse pairs, children fanning from the couple). (4) Generation
rows stay at 75; no person moves off their generation band. (5) Existing 154-person
detail views, search, focus and inspector behaviour unchanged.

**Evidence.** `WAVE4.md` §§1-4, `evidence/10`, `evidence/11`.
**Owner decision required.** Editorial sign-off on the five Russian forms, and
confirmation that the two admitted mother edges (`hagar→ishmael`, `leah→dinah`) are
intended to materialise under the runtime's mother rule in `publishableAdapter.mjs`.

---

## 7. `GBS-GENEALOGY-CLUSTER-GLYPH-NOT-DAG-NODE` — direct defect, suggested P2
### (causal explanation for peer #737 F3's empty-badge finding; see `evidence/12`)

**Current problem.** Four of fourteen clusters in `data/genealogy/v2/groups.json`
have **zero** admitted members while carrying a `count` badge:
`return-from-exile` 583, `ishmaelites` 19, `disciples-apostles` 14,
`lords-relatives` 4 (three more have 1-3: `esau-edom` 1, `priests` 3, `levites` 10).
The obvious remedy — admit the members — is measurably wrong. 90 cluster members
already have `ru.review === false`; `disciples-apostles` and `lords-relatives` are
14/14 and 4/4 cleared with `source=override confidence=1` and hand-written Russian
names. But in the raw family graph only 4 of 14 apostles and 4 of 4 relatives are
reachable, and admitting the 18 through the gates alone (no relations) measures:

```
+18 edgeless: 75 rows, 6948×14912 (was 5074), aspect 0.466,
              isolated 18, fit zoom 0.1896, card 32.5 px (was 45.7)
```

**+37 % bbox, −29 % fitted card, zero placeable content.** Grouping membership is a
claim about a set; the layout needs a claim about position. Conflating them is the
defect.

**Proposed action.** Render clusters with non-topological membership as the
reference-09 **cluster glyph with a real name fan** (names listed, sized by `count`,
anchored per the static `L0_CLUSTER_PLACEMENT` table), not as DAG nodes. Keep the
badge number honest: a badge must state what is *shown*, and a cluster whose members
are not individually positionable must not claim to be a subset of the drawn tree.

**Acceptance.** (1) No cluster badge counts an unadmitted member as if it were on the
map. (2) The four zero-coverage clusters either render as glyph+fan or are absent —
never as an empty card with a large number. (3) Admitting a person never inflates the
bbox by more than the measured 5-person case (≤1 %) without a positional claim.
(4) Generation rows unchanged.

**Evidence.** `evidence/12` §§1-2, `evidence/11` §5.
**Blocked on owner confirmation** that a cluster glyph may display names that are not
individually positioned on the tree — this is a product-semantic decision, not mine.

---

## 8. `GBS-GENEALOGY-MOTHER-FIELD-V1` — cheap curation fix, suggested P1
### (unblocks reference 09's grouping key; see `WAVE5.md` §2, `evidence/13` §3)

**Current problem.** Reference 09 groups the twelve tribes by **mother**:
«Сыны Лии» 6, «Сыны Рахили» 2, «Сыны Валлы» 2, «Сыны Зелфы» 2. In raw
`data/genealogy/v2/edges.json` all twelve `role=mother` edges exist. In the curated
`data/genealogy/genealogy.json`, **11 of the 12 tribes have `mother: null`** (only
Judah carries `mother: leah`); 147 of 154 persons have `father`, 11 have `mother`.
The layout therefore groups tribes by father (Jacob) and the reference's primary
grouping key is absent from the only corpus the runtime may read.

**Why it is cheap.** Those eleven are already-certified persons. Filling their `mother`
field adds **zero new persons** and no new raw records; it carries an existing raw fact
into the curated skeleton, which then produces `curated-v1-explicit-field` parent edges
through the existing generator (`evidence/11` §3 shows the mechanism already works for
the five admitted persons).

**Proposed action.** Populate `mother` for the eleven tribes from the raw edges; do not
invent mothers for persons whose raw record has none; keep `publishableAdapter`'s
mother-materialisation rule unchanged.

**Acceptance.** (1) Generator + audit exit 0; persons unchanged at 154 (this unit adds
no persons). (2) All twelve tribes carry a resolvable mother edge; the four sibling
groups are derivable from certified data alone. (3) Generation rows do not increase
(mother edges change X-order, not rank). (4) Relation-evidence obligations for the 11
new edges are recorded as pending, not silently reviewed.

**Evidence.** `evidence/13` §3. **Owner decision:** none needed beyond editorial sign-off
on the mother attributions, which are direct scripture (Быт 29–30; 35:22–26; 46:15–25).

---

## 9. `SYS-GENEALOGY-THREE-SCENE-PRIMITIVES` — architectural, suggested P2
### (person card / telescoped run glyph / cluster glyph; see `WAVE5.md` §6, `evidence/13`)

**Current problem.** The runtime has exactly one scene primitive: the person card.
Reference 09 uses **three** on a single screen — person card, **cluster glyph with a
name fan**, and the «другие связи» dotted relation class. Wave 2 established the
telescoped run glyph for lineage runs; wave 5 renders the cluster glyph and proves it
composes at desktop width. Without the third primitive, non-genealogical sets (the
twelve tribes, the apostles, the Lord's relatives) can only be handled by widening
admission — measured in `evidence/11` §5 to cost +37 % bbox and −29 % card size for
zero placeable content.

**Proposed action.** Formalise three primitives in the scene model, each with an
explicit layout role: `person-card` (topological node), `run-glyph` (telescoped
lineage segment), `cluster-glyph` (non-topological set with a real name fan). Add a
first-class `other-relations` edge kind that renders as the reference's dotted labelled
line and is **excluded from dagre topology** (never a silent skip — `publishableAdapter`
already aborts on unclassified kinds, keep that property).

**Acceptance.** (1) A cluster glyph never claims a member is positioned on the tree.
(2) Non-topological edges never affect rank assignment; adding one changes no node's
generation row. (3) The reference-09 family scene is reproducible from certified data
via the three primitives (the wave-5 fixture is the target). (4) No person is drawn
both as a pill and as a card in the same view.

**Evidence.** `WAVE5.md` §§3–6, `evidence/13`; renders
`artifacts/renders/scene-ref09-candidate.png` and
`…-negative-control-shipped.png` (fixture-level only — HOLD for browser witness).

---

## 10. `GBS-GENEALOGY-CLUSTER-PLACEMENT-ORDER` — determinism rule, suggested P1
### (blocks any cluster-glyph L0; see `WAVE6.md` §3, `evidence/14` §3)

**Current problem.** `data/genealogy/v2/groups.json` clusters are an **overlapping
cover, not a partition**: of 143 certified persons that appear in any cluster, **121
appear in at least two, 83 in exactly three, 4 in four** (355 membership slots for 143
persons). `abraham-descendants` contains 102 of the 154 certified persons; `luke-3` 76;
`house-of-david` 70; `matthew-1` 42. Any L0 that draws cluster glyphs must therefore
decide, declaratively, **which glyph claims a person**, or the same name is drawn in
several glyphs at once — measured in `evidence/14` §6, iteration v1.

**Proposed action.** Declare a placement order in the data (not in the renderer):
clusters sorted by specificity (fewest certified members first) claim persons
exclusively; a person already claimed by an anchor, a run, or a more specific cluster
is excluded from a later glyph. Badge numbers continue to state **membership**, never
"additional visible persons". Store the resulting assignment so L0 is reproducible
byte-for-byte.

**Acceptance.** (1) No certified person appears in two L0 glyphs. (2) Two runs of the
build produce identical glyph membership. (3) Coverage is reported as
`covered / certified` with the unaccounted names listed, never rounded up. (4) Sorting
by specificity yields 143/154 covered, 9 of 14 clusters non-empty — the measured
reference point (`evidence/14` §3).

**Evidence.** `evidence/14` §§2-3, `WAVE6.md` §3.
**Owner decision:** the ordering rule itself (specificity-first is my proposal; any
declared order is acceptable, an undeclared one is not).

---

## 11. `GBS-GENEALOGY-DUAL-LINEAGE-AT-DAVID` — product/editorial defect, suggested P1
### (see `WAVE6.md` §4, `evidence/14` §5)

**Current problem.** `data/genealogy/v2/spine.json` traces David → **Nathan**
(`Nathan@2Sa.5.14`) → Mattatha — the Luke line. `Solomon@2Sa.5.14` is **not on the
spine**, yet `solomon--2sa-5-14` is certified with `lineage: messianic-matthew` and is
a member of both `house-of-david` and `matthew-1`. So the product carries both
lineages, and a build script silently resolves the contradiction in favour of Luke,
recording `confidence: disputed` where no reader can see it. Reference 09 answers this
visually with two parallel columns that visibly converge.

**Proposed action.** Do not pick a winner in a build file. Render both lines at L0
(Matthew/legal through Solomon, Luke/biological through Nathan) converging at David and
again at Jesus, with the editorial position stated in words rather than hidden in
metadata. Keep `spine.json`'s `disputed` marking and surface it in the UI.

**Acceptance.** (1) Both `Solomon@2Sa.5.14` and `Nathan@2Sa.5.14` are reachable and
visible from David at L0. (2) The UI states which line is legal and which is
biological, and that the harmonisation is an editorial position (Мф 1:16, Лк 3:23–38).
(3) No change to the certified person set — this needs **no new data**.

**Evidence.** `evidence/14` §5.
**Owner decision:** required — this is a theological/editorial presentation choice.

---

## 12. `SYS-GENEALOGY-L0-BUILD-TIME-COMPOSITION` — SYSTEM, suggested P1 (supersedes §1's scope)
### (see `WAVE6.md` §§2, 7, `evidence/14` §§2, 7)

**Current problem.** `SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` (§1 above) named the
geometry but not the remedy's shape. Wave 6 shows the L0 composition concretely:
**9 anchors + 4 run glyphs + 8 cluster glyphs = 21 logical elements carry 151 of 154
certified persons (98.1 %)** — one screen, aspect ~1.8 — where the runtime produces 75
rows, aspect 0.34, and shows 3 of 154. Separately, `GenealogyTree.tsx` lays out the
whole corpus client-side in a `useMemo` (55 ms at 154 persons, **2.38 s at 3056**).

**Proposed action.** Render L0 at build time as a stored composition (the same discipline
`scripts/genealogy-build/lib/layout-l0.mjs` already prescribes: «layout считается на
билде … в рантайме движок только позиционирует»), from **certified data only**, using
the three primitives. The runtime positions and morphs; it does not compute L0.
Keep `scripts/genealogy-runtime-data-boundary.mjs` intact — no raw-corpus access.

**Acceptance.** (1) L0 is 21±5 elements and covers ≥95 % of certified persons, with the
unaccounted list printed by the build. (2) No client-side whole-corpus layout in the
initial render path. (3) Expanding any glyph reaches the persons it claims. (4) The
existing 154-person detail views, search, focus and inspector are unchanged.
(5) A committed guard fails if L0 coverage regresses or an element claims a person
twice.

**Evidence.** `WAVE6.md` §§2, 6, 7; `evidence/14`; render
`artifacts/renders/l0-composition-candidate.png` (fixture — HOLD for browser witness).

---

## 13. `GBS-GENEALOGY-VISIBLE-CONTENT-MONOTONE` — direct defect, suggested P1
### (sharpens §2 with a measured curve; see `WAVE7.md` §§1-2, `evidence/15` §§1-3)

**Current problem.** Two independent mechanisms make visible content depend on canvas
size instead of on the data:

1. `OVERVIEW_MAX_ZOOM = 0.26` sits **below** the level-1 threshold of 0.30
   (`semanticGraph.ts:7-8`), so a fitted overview can never be level 1. Measured curve:
   **5 persons** visible for every zoom 0.05–0.29, then a cliff to **72 (46.8 %)** at
   0.30, up to 102 (66.2 %) at 0.69, then all 154 at 0.70. The band in which a reader
   sees ancestors and collapsed descendants exists in the code and cannot be entered.
2. At level 0 the collision pass uses a box of `144 / zoom` world units (≈2 713 units
   at zoom 0.053, ~16× the 172-unit card). The more the view is zoomed out, the larger
   the "collision", so anchors are discarded by geometry rather than by rank. This is
   how the live page ends up showing **Serug, Rahab and Elmadam** in place of Noah,
   Abraham and David, and how it reports «Показано 3 из 154».

**Proposed action.** Decouple "overview" from a numeric cut (wave-1 §2), and make the
level-1 band reachable: the cap must not be below the threshold it is supposed to
serve. Replace the inverse-zoom collision box at level 0 with a budget on **rank**
(the authored anchor set is 10, not "however many survive"), and let the collision pass
choose *labels*, never *anchors*.

**Acceptance.** (1) `getDetailLevel(fitZoom(realBbox))` equals the level the L0
composition was authored for — asserted on real corpus data. (2) Visible person count
is **monotone non-decreasing** in zoom; a test walks the zoom range and fails on any
decrease. (3) The set of persons visible at level 0 is the authored anchor set and is
independent of canvas size; a test renders at 1440×1000, 1300×850 and 390×700 and
asserts identical membership. (4) The «Показано N из 154» label always equals the
rendered count.

**Evidence.** `evidence/15` §§1-3, `WAVE7.md` §§1-2. This also **closes wave 1's open
witness gap**: the 3-vs-5 discrepancy is the same collision pass at different canvas
sizes, not a missing browser witness for the count itself.

---

## 14. `SYS-GENEALOGY-TWO-SPACE-MORPH-TRANSITION` — architectural, suggested P2
### (the negative result first; see `WAVE7.md` §§3-6, `evidence/15` §§4-6)

**Current problem.** Wave 6's L0 composition cannot be pinned inside the tree's
coordinate space. Measured: pinning all 21 elements at their members' centroids yields
**zero overlaps and 151/154 coverage, but bbox 5024 × 14860, aspect 0.338** — the
tree's own bbox, because a glyph that must contain its members at their tree positions
*is* the tree. And the transition between the two is anisotropic: **x 4.5×, y 23.6×,
ratio 5.3 : 1**, which no rigid camera transform can express.

Separately, the fitted tree view is **4.0 % fill** (154 cards in 74.7 M u² of bbox,
96 % empty), so no styling can make it readable.

**Proposed action.** Accept two coordinate spaces, one engine, one animating layer:
L0 authored composition (21 elements); on selection, the glyph's pills **interpolate
to their tree positions** while the rest fade to ghosts — a keyframed position morph,
not a `setViewport` scene swap. Make the level-1 band reachable (§13) so the morph has
an intermediate state, and keep a single scene-state owner instead of growing the
current `focusPerson` + `lastFrame` pair.

**Acceptance.** (1) L0 → glyph → person → back returns to the same composition and the
same focus, verified as a state transition (not a screenshot). (2) Exactly one layout
source of truth; the morph interpolates positions, it does not re-layout. (3) No new
engine and no second renderer: the same node/edge model animates in both spaces.
(4) Generation fidelity holds at the end of every transition (each person on their own
row). (5) Reduced-motion path reaches the same end state without animating.

**Evidence.** `WAVE7.md` §§3-6, `evidence/15` §§4-6; render
`artifacts/renders/l0-composition-candidate.png`. **Blocked on** §13 (the level-1 band
must exist before a two-stage morph can be designed) and on an owner decision that the
overview is an authored composition rather than a fit of the tree.

---

## 15. `SYS-GENEALOGY-SCENE-STATE-OWNER` — architectural, suggested P2
### (supersedes the state half of §14; see `WAVE8.md` §§1-2, `evidence/16` §§1-2)

**Current problem.** Interaction in `GenealogyTree.tsx` is grown from three implicit
owners: `focusPerson`, a `lastFrame` ref that decides whether to re-fit, and
ReactFlow's own instance camera. Wave 7 measured the consequence — visible content and
the anchor set depend on **canvas size**, not on data — and wave 6 measured that L0 must
be a composed scene, not a fit of the tree. Two implicit owners cannot serve three
scenes.

**Proposed action.** One explicit state owner: `{ scene ∈ {L0, GLYPH, PERSON}, glyph,
person, history[] }`, pure transitions, `openGlyph` only from L0, `openPerson` only for
a member of the open glyph, `back` popping history. Camera framing follows the scene
(composition = fitted once; lineage = panned, never fitted — §16). The current
`focusPerson`/`lastFrame` split is replaced, not wrapped: no adapter preserving the old
behaviour.

**Acceptance.** (1) Full round trip L0 → glyph → person → glyph → L0 restores the exact
prior state for **every** member of **every** glyph (75/75 measured on the current
composition). (2) Illegal transitions are rejected, not silently ignored. (3) The back
control is not rendered when `history.length === 0`; `back()` at root is a no-op, not a
crash. (4) One layout source of truth; scenes do not re-layout. (5) Reduced-motion
reaches identical states without animating.

**Evidence.** `evidence/16` §§1-2, artifact `morph-state-machine.mjs`.
**Blocked on** §13 (the level-1 band must exist) and on an owner decision that L0 is an
authored composition.

---

## 16. `GBS-GENEALOGY-LINEAGE-IS-A-COLUMN-NOT-A-CANVAS` — framing defect, suggested P1
### (explains the fitted-camera pathology; see `WAVE8.md` §4, `evidence/16` §4)

**Current problem.** A single lineage has **zero horizontal extent**. Measured: the 12
Matthew-line members occupy a bbox of **0 × 4600 (aspect 0.000)**. Every node is on the
same x because a father→son chain has no lateral spread. `fitGenealogyView` then divides
by `max(1, maxX - minX)`, so it computes a zoom from the *height* alone and applies the
`OVERVIEW_MAX_ZOOM` cap on top — which is exactly how the shipped view arrives at zooms
like 0.04–0.05 with 7–8 px cards (waves 1, 7). "Fit the lineage in the viewport" is an
undefined operation applied to a one-dimensional object.

**Proposed action.** Treat a lineage scene as a **column to be panned at a legible
zoom**, not a canvas to be fitted: choose the zoom from the card size and the column's
width, and scroll/animate along y. Reserve fitting for the composed L0, which is
genuinely two-dimensional (wave 6 aspect ~1.8). Reference 09 does exactly this — Matthew
and Luke are narrow columns beside the wide family scene.

**Acceptance.** (1) Opening a lineage column yields a zoom where a person card is
readable (≥ 40 px tall at 390 px width and at 1440 px), never a fit of a 0-wide bbox.
(2) Vertical position along the column is a stable, restorable state (returning lands on
the same generation). (3) L0 remains a fitted composition; no fitting is applied to
columns. (4) No person is ever rendered below 8 px while a lineage is open.

**Evidence.** `evidence/16` §4; `WAVE8.md` §4. This **reframes** the wave-1 experiment
`artifacts/fit-over-anchors.mjs` and the §2 fix: the correct operation for L1 is pan,
not a better fit.

---

## 17. `GBS-GENEALOGY-MOBILE-COLUMN-CADENCE` — mobile composition, suggested P1
### (measurement + honest reference gap; see `WAVE9.md`, `evidence/17`)

**Current problem.** On 390 × 844 a fitted column gives **8.7 px per generation,
~7.2 px cards, ~1.2 px text** — the same pathology wave 1 measured on the shipped site
(zoom 0.0413, 7.1 × 4.6 px cards). And the owner's reference set contains **no mobile
genealogy composition at all**: all three mobile references in
`docs/design-references/reference_manifest.csv` are maps.

**Measured alternatives** (real corpus, 75 generations):

| model | result |
|---|---|
| fit whole column | reject: 8.7 px/row |
| **pan along at legible zoom** | card 300×82 + 14 gap → 6 generations/screen, 82 px tap target, 13 screens |
| telescoped runs | 58 name-list rows → 3 glyphs → 20 rows, 4 screens |
| narrow drawing (arXiv:2607.06029) | 19–36 px chords at usable c → below tap-target width |

**Proposed action.** Mobile L1 = pan-along column at a legible zoom (never a fit), with
telescoped runs applied when a name-list run is present. Peeking next card as the
scroll affordance. Do not adopt the bucket/narrow-drawing model without an owner
decision — it is space-efficient but its elements are narrower than a tap target.

**Acceptance.** (1) At 390 × 844 a person card is ≥ 80 px tall and body text ≥ 10 px;
no element is both interactive and narrower than 44 px. (2) Vertical position along the
column is restorable (returning lands on the same generation). (3) Applying telescoped
runs reduces the screen count without changing which persons exist. (4) Landscape
844 × 390 is measured, not assumed. (5) The UI does not claim to match an owner mobile
reference, because none exists.

**Evidence.** `evidence/17`, render `artifacts/renders/mobile-column-candidate.png`.
**Owner decision required:** whether a mobile genealogy composition should follow the
desktop genealogy idiom (my proposal) or inherit the mobile *map* idiom from references
03/01 — the repository cannot answer this, only the owner can.

---

## 18. `GBS-GENEALOGY-NO-SCRIPT-FALLBACK` — accessibility gap, suggested P1
### (found by auditing MapEngine; see `WAVE10.md` §4, `evidence/18` §4)

**Current problem.** `/map/` ships a real no-script fallback
(`AtlasNoScriptFallback.astro`, 14 noscript blocks) plus a recovery surface. The
genealogy route ships **neither**: grepping `src/components/rodosloviye/` and
`src/pages/rodosloviye/` for `noscript` returns nothing. `/rodosloviye/` renders its
tree client-side, so a reader without JS — or when hydration fails — gets static hero
anchors and **no list of the 154 certified persons**, while the site promises «все
детали».

**Proposed action.** Adopt the MapEngine pattern rather than inventing one: a
server-rendered, accessible list of the certified persons (name, era, role, reference,
one relation line) inside `<noscript>`, plus an explicit recovery surface for failed
hydration. Content comes from `publishable/` only, so no raw-corpus data leaks into the
page.

**Acceptance.** (1) With JS disabled the route lists all 154 certified persons with
names and at least one navigable relation each. (2) The list is reachable by keyboard
and by screen reader, and is not `display:none`. (3) Hydration failure shows the same
content rather than an empty canvas. (4) No raw-corpus person appears. (5) The page
still passes the existing genealogy contracts.

**Evidence.** `evidence/18` §4. **Owner decision:** none needed; this is a strict
capability addition and does not change the visual direction.

---

## 19. `SYS-GENEALOGY-ADOPT-MAP-LEVEL-MECHANICS` — cross-engine, suggested P2
### (the only legitimate transfer; see `WAVE10.md` §§2-4, `evidence/18` §§1-3)

**Current problem.** Genealogy defines "overview" as the fitted initial view and gates
levels on absolute zoom cuts (`0.30` / `0.70`) under a cap (`0.26`) that makes level 1
unreachable. MapEngine does the same job with three cheap properties genealogy lacks:
a level defined as the **ratio** `profile.w / view.w` with thresholds `1.35` / `2.45`;
a zoom limit expressed as a **multiple of content width** (1.375× world); and a
per-breakpoint **topology** swap rather than fitting one world into every viewport.

**Proposed action.** Lift these three *mechanics* — not the layout. Genealogy keeps its
own scene grammar (person card / run glyph / cluster glyph, waves 5-6) and its own
dagre-based positions; only the level/zoom arithmetic is shared. Document the shared
rule once so both engines can be checked against it.

**Acceptance.** (1) Levels are defined by a scale ratio, and all three are reachable by
camera input in both directions. (2) The zoom limit is expressed relative to content,
so it survives corpus growth. (3) Mobile swaps topology, not a shared fit. (4) A guard
asserts the genealogy level function is monotone in zoom and that level 0 is reachable
only via the composition (wave 7 §13). (5) No map layout code is imported into
genealogy and no genealogy code into maps.

**Explicitly rejected alternatives** (measured, `evidence/18` §2-3): the radial layout
is rank-free and would place 9 generations equidistant; the exclusive `atlasGroup`
partition cannot express genealogy's overlapping cluster cover (121 of 143 persons in
≥2 clusters). Neither may be transplanted.

**Evidence.** `evidence/18` §§1-3, `WAVE10.md` §§2-4.

