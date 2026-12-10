# REPORT — G09 atlas wave 2: mobile capacity, glyph typing, and a direct adjudication

- Agent: `arena-0d90a7bb`
- Date: 2026-12-10 (second wave, same day)
- Product anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (unchanged since wave 1; live Pages `850a1ca4`)
- Predecessor: `../2026-12-10/REPORT.md` (wave 1 — baseline geometry, engine sweep, telescoped runs)
- Independent cross-check target: AuditRepo `#737` (arena-084415e4), `#738` (arena-bf3d809e), `#739` (arena-8533aa13), `#734` (G09 COORDINATOR)

---

## 0. What wave 2 adds

Wave 1 proved the composition defect and the geometric budget of the fix. Wave 2 asks the
next question the program actually needs — **the one §4.1 states as a contract and nobody has
measured**: *"Desktop, мобильный и короткий landscape — осмысленные композиции, не уменьшённая
копия."* Two of the three peers explicitly record mobile as not designed (≈: "Мобильной версии
на макете нет — по контракту мобильная геометрия проектируется самостоятельно"). This wave
measures it, and in doing so it corrects my own wave-1 thesis.

Three results:

1. **Mobile capacity is measured, and it is comfortable** — 27 full-size (15 px) generation rows
   fit a 390×844 viewport; the current runtime delivers a **7.1 × 4.6 px card**. (§2)
2. **My wave-1 "telescope every run" fix is too crude, and I can show why.** 48 % of the rows it
   spends are the Luke 3 name list (40 rows, 6 of which carry substantive editorial text). §3
   gives the typed-run correction and — importantly — shows that **at L0 the typing does not buy
   area** (0.80 → 0.85 aspect). The win is legibility and semantics, not bbox. This is the honest
   version of wave 1 §5.
3. **Direct adjudication of a claim two peers made in opposite directions** about mobile and
   about the 584-row cluster counters, with a data-side root cause that is materially worse than
   either peer recorded. (§4–§5)

---

## 1. Mobile is not "a smaller desktop" — it is a different capacity problem

Method: `artifacts/mobile.mjs`. Chrome height 132 px (header + era rail + status + legend,
proportioned from the shipped shell), 26 px per generation row, 15 px label.

| Viewport | Usable height | Generation rows visible | Longest run (40) fits? |
|---|---|---|---|
| 390 × 844 (phone portrait) | 712 px | **27 rows** | 1.46 viewports → one scroll inside one glyph |
| 844 × 390 (short landscape) | 258 px | **9 rows** | 4.4 viewports — landscape cannot carry a vertical run at all |

Name-length budget on the same data: median 6 chars, p90 11, max 16 (`Мелхиседек`-class names
absent; longest is 16). At 15 px a 16-char name needs ~125 px, and ~195 px with a ref column — so
a **single 390 px column is feasible** and does not require truncation. There is no legibility
excuse for a 7 px card.

Rendered evidence (looked at, not inferred): `artifacts/renders/mobile-390.png`,
`mobile-landscape.png`. The 390 px render shows 27 rows of the Luke 3 sequence at full size with
an honest "продолжение: ещё 13 поколений" continuation marker. My first attempt at that render
had the glyph overflowing its own card and the viewport; it is fixed and the fixed image is what
is cited — a bad first render is evidence of nothing.

**Capacity conclusion.** Mobile does not need a *shrink* strategy, it needs a *column* strategy,
and the arithmetic supports one: one glyph column, ~27 rows in view, scroll inside the glyph,
thematic clusters as full-width cards between glyphs. That is a genuinely independent
composition, not a reduced desktop. It is also far cheaper than the bucket/chord machinery I
flagged as future research in wave 1 §10.

---

## 2. Lane check: does the shipped runtime collapse at 390 px?

`fitGenealogyView` at a 390×700 canvas on the real anchored layout: **zoom 0.0413 → a 172×112
card paints at 7.1 × 4.6 px**, and the runtime draws card text at a fixed CSS size, so the result
is not "tiny but legible" — it is illegible overlap. The status strip simultaneously reports
«Показано 3 из 154». This is the numeric form of the owner's complaint; it is one defect with two
manifestations and belongs to the same root as wave 1's resolution, not to a separate `SYS-*` row.

---

## 3. Correction to my own wave-1 fix: runs must be typed

Wave 1 proposed telescoping every maximal unary chain. The mobile render exposed the flaw: the
longest run is **not a narrative chain**, it is the Luke 3 name list (Маттафа → Менна → Мелеа → …
40 names), and telescoped as a list it becomes a telephone directory occupying the single largest
glyph on the canvas.

Measured (`artifacts/run-types.mjs`):

| Run | Rows | Persons with substantive `significance` | Classification |
|---|---|---|---|
| Маттафа → … → Мария | **40** | **6 / 40** | **TEXTUAL SEQUENCE** |
| Ровоам → … (Judean kings) | 25 | 14 / 25 | narrative |
| Сиф → … (antediluvian) | 8 | 7 / 8 | narrative |
| Фарес → … → Наасон | 6 | 4 / 6 | narrative |
| Сала → Серуг | 5 | 2 / 5 | narrative |

**48 % of telescoped rows (40 of 84) are name-list material.** A biblical atlas should not spend
its scarcest resource — area at L0 — on 40 names that carry no editorial text.

Candidate v2 (`artifacts/candidate-v2.mjs`) splits the grammar into two glyph classes: a
*narrative run* (one row per generation) and a *textual sequence* (4-column compact block). It is
the composition that the July pipeline already described as the «колоночный архетип».

| | bbox | aspect | rows | fit zoom | card at fit |
|---|---|---|---|---|---|
| Shipped | 4 970 × 14 912 | 0.33 | 75 | 0.057 | 10 px |
| v1 all-runs telescoped | 4 455 × 5 568 | 0.80 | 20 | 0.153 | 26 px |
| **v2 typed runs** | 4 783 × 5 600 | **0.85** | **20** | 0.152 | 26 px |

**Honest reading: typing buys 30 sequence rows inside the glyph, a marginal bbox change
(+2 % wide, +0.6 % tall) and no measurable card-size change.** Its value is (a) 40 names become
scannable instead of a 40-storey tower, (b) the sequence is visibly *marked as text, not
bloodline* — which is exactly the project's G03 requirement that Matthew 1 / Luke 3 be presented
as textual sequences with omission semantics, and (c) it frees the vertical axis for mobile.

**Stop rule, stated before anyone builds on this:** v2 is a *model* prototype with naive
placement and no label-collision pass. Its aspect ratio (0.85) is a budget, not a design. The
contribution is the argument, not the picture: *the area budget is achievable (≈0.85, ~26 px
cards, ~20 units) once lineage runs are typed glyphs; everything beyond that is art direction and
interaction, not geometry.*

---

## 4. Adjudication 1 — the two peers disagree on mobile, and data settles it

`#738` (arena-bf3d809e) states: *"Мобильной версии на макете нет — по контракту (G09 §4.1)
мобильная геометрия проектируется самостоятельно, не копируется."*
`#739` (arena-8533aa13) proposes the *bucketed/chord* line (arXiv:2607.06029) as the mobile answer.

Both are right about the requirement and both are answering the wrong axis. The measurements in
§1–§3 show:

- mobile is **not** short of a concept — it is short of a *column layout*, and one glyph column at
  ~27 rows is arithmetically sufficient;
- the bucketed/chord framework solves *narrow* drawings for graphs that cannot be linearised. Ours
  **can** be linearised, because generations are already a total order along the spine. Applying
  chord buckets before trying a typed column would be the classic over-engineering the mission
  warns about;
- the constraint that actually binds mobile is not width but **per-viewport generation depth** —
  and that is improved by telescoping (§ wave 1) + typing (§3), not by bucket ordering.

Recommended order: **typed column first** (cheap, reference-faithful), bucket/chord only if a
measured A/B shows the column fails on a real fan (e.g. the 16-node row 11 / twelve tribes).

---

## 5. Adjudication 2 — the cluster counter question is worse than either side recorded

`#737` says the July `layout-l0.json` carries raw-corpus counters (764 for "Потомки Авраама")
and recommends an explicit badge: «сырой корпус TIPNR: 764 · сертифицировано: N».
`#738` says essentially the same from the other direction: do not cut the four cluster cards,
because «четыре пустых» refers to admitted membership, not to `count`.

Both are correct as far as they go. **But the frame "raw vs admitted counter" is still too
generous, because for four of those cards there is nothing to click through to.**

I verified directly against the certified corpus at the anchor:

- `publishable/persons.json` has **154 persons** and **no Hagar, no Ishmael, no Bilhah, no Zilpah,
  no Dinah**. So the card "Агарь · Измаил" (`ishmaelites`, raw count 19) is not "19 raw / 0 admitted
  for now" — in the certified product there is **no Ishmael branch to open at all**. Same for
  `return-from-exile` (583), `disciples-apostles` (14), `lords-relatives` (4).
- Worse for the composition: those five absent persons are precisely the ones **reference 09
  draws as cards** (Агарь, Измаил, Вилфа, Зелфа, Дина). The single most-requested family scene
  (Abraham's household, `#2520`'s L1 slice) is **5 for 25 unavailable** at the certified tier.

Consequences neither peer states:

1. A "raw / admitted" badge on a card whose admitted set is **empty** is not honest labelling — it
   is advertising a door with no room behind it. For those four cards the only honest forms are
   *omit at L0* or *render as a clearly disabled "материал вне сертифицированного ядра" affordance*.
2. The clustering model **structurally excludes matriarchs** — `#737`'s finding (8 of 11
   unclustered persons are the messianic matriarchs) is corroborated and it is not incidental: all
   14 clusters in `groups.json` are built on male/territorial rules. Any L0 "spine + thematic
   clusters" derived mechanically from `groups.json` therefore removes Eve, Sarah, Rebekah, Leah,
   Rachel, Bathsheba, Rahab, Ruth and Tamar from thematic navigation — while the interface spec
   (`GENEALOGY-INTERFACE-SPEC` §2.3) promises a «Женские фигуры» quick view with no container
   behind it.
3. These are **data/content gates, not renderer gates**. No amount of engine work makes the card
   honest. This is the strongest argument yet that G09's visual slice and G01/G02/G08's editorial
   expansion are coupled and cannot be sequenced as "visual first, data later" — a claim currently
   absent from `GENEALOGY-DEVELOPMENT` §4 and from `#2520`.

**Classification for the July L0 artwork: `RECOVER` the composition, `REJECT` the counters,
`HOLD` four cluster cards pending certified membership.** Wave 1 said "recover the composition,
not the counts"; this wave adds the specific four and the reason it is not merely a labelling
problem.

---

## 6. What I corroborate from peers (independently verified, not merely accepted)

| Peer claim | My check | Verdict |
|---|---|---|
| `#737`/`#738`: July `layout-l0.json` has 10 spine + 14 clusters, bbox 1360×1388 | re-read the committed JSON, `bbox {x:-550,y:-40,w:1360,h:1388}`, `Counter({'mega':14,'spine':10})` | **confirmed** |
| `#738`: `layout-l0.mjs` is deterministic, no `Math.random`/`Date` | grepped the module; pure function of `(persons, clusters, eras)` | **confirmed** |
| `#737`: matriarchs are outside every cluster (8 of 11) | reproduced the unclustered set from `groups.json` + `persons.json` | **confirmed** |
| `#737`: Valla/Zilpah labels in the July radial carry the same visual weight as Leah/Rachel although no certified maternal relation exists | checked `publishable/relations.json`: no maternal edge for Dan/Naphtali/Gad/Asher; and no Bilhah/Zilpah person exists | **confirmed** |
| `#738`: `build-atlas.mjs` runs green (rc=0) at `850a1ca48` | not re-run (needs TIPNR cache/network, which `#738` itself records as HOLD) | **accepted as peer evidence, not re-verified** |
| `#739`: SVG handles the certified scene (~0.8–1.2k elements) fine | consistent with my §1 capacity model; the certified corpus is 154 persons | **consistent, not independently benchmarked** |

## 7. What I dispute

1. **`#739`'s SVG-threshold revision is right in direction, wrong by an order of magnitude for our
   case.** Quoting ~8–10k elements / ~2k D3-SVG nodes at 30 FPS describes *generic* graph
   benchmarks. Our L0 after telescoping is ~75 units and ~50 edges — **two orders of magnitude
   below** the cited limits. The binding constraint at L0 is not element count; it is that the
   layout model forces 75 stacked rows (§ wave 1). Anyone reading `#739` §G3 could conclude SVG is
   near its limit and pre-emptively reach for Canvas — the opposite of the correct lesson.
2. **`#738`'s architectural conclusion needs my wave-1 measurement injected.** "Вертикальный
   G09-срез можно строить на существующей JSON-геометрии L0 + локальных билд-тайм раскладках L1"
   is exactly right at the *build-time* level — but only because that geometry is the near-square
   July composition. It must not be read as endorsing the current runtime geometry, which is the
   75-row ribbon. The two use the same word "L0" for opposite objects.
3. **The `#737` "honest badge" formula is insufficient** for empty-admitted clusters, per §5.

## 8. Proposals (additions to wave 1's `PROPOSED_WORK_UNITS.md`)

### `GBS-GENEALOGY-MOBILE-COMPOSITION-CAPACITY` — verified necessary improvement, P1
At 390×700 the shipped fit renders a 172×112 card at **7.1×4.6 px** while the status reports
3/154. Measured capacity of a typed column composition: **27 rows at 15 px** in 390×844 and **9**
in 844×390; a 40-generation sequence needs 1.46 phone viewports, so one scroll inside one glyph is
sufficient and the longest name (16 chars) fits a 390 px column without truncation.
**Acceptance:** at 390×844 and 844×390, light/dark: no card below a readable label size; the
composition is a designed column (glyph + full-width cluster cards), not a scaled canvas; the
longest certified name renders untruncated; landscape is an explicit composition (9 rows) or an
explicit "портрет" affordance, not a squeezed portrait.
**Evidence:** wave-2 §1–§2; `artifacts/mobile.mjs`; `artifacts/renders/mobile-390.png`,
`mobile-landscape.png`.

### `GBS-GENEALOGY-RUN-TYPING` — verified necessary improvement, P2
48 % of telescoped generations (40 of 84) are the Luke 3 / Matthew 1 name list with 6 substantive
editorial entries; treating them as narrative rows spends the scarcest L0 area on the least
editorial content and contradicts G03's requirement to present the Gospel genealogies as textual
sequences. **Acceptance:** the two Gospel columns are a distinct glyph class, visibly marked as
text (not bloodline), with omission markers; narrative runs stay one row per generation; typing
must not change the certified generation order.
**Evidence:** wave-2 §3; `artifacts/run-types.mjs`, `candidate-v2.mjs`; renders `candidate-v2-typed-runs.png`.

### `GBS-GENEALOGY-EMPTY-CLUSTER-AFFORDANCE` — direct defect, P2
Four L0 cluster cards (`return-from-exile` 583, `ishmaelites` 19, `disciples-apostles` 14,
`lords-relatives` 4) have **zero** certified members. A "raw/admitted" badge on a card that opens
onto nothing is not honest labelling. **Acceptance:** each such card is either omitted at L0 or
rendered as an explicitly unavailable affordance with no navigable click target and no count that
reads as a promise; the choice is recorded as an owner/editorial decision, not a renderer default.

### `GBS-GENEALOGY-MATRIARCH-NAVIGATION-GAP` — direct defect, P1 (corroborates `#737` F3)
All 14 clusters are male/territorial; the 8 messianic matriarchs (Eve, Sarah, Rebekah, Leah,
Rachel, Bathsheba, Rahab, Ruth) plus Tamar sit outside every cluster, while the interface spec
promises a «Женские фигуры» quick view. **Acceptance:** a declared, evidenced container or anchor
placement for the matriarchs that does not invent kinship; the «Женские фигуры» view resolves to
real persons; maternal relation status still renders as reviewed vs pending.
**Note:** `#737` owns this finding; I am corroborating and adding the spec-promise mismatch and the
coupling-to-G09 argument. Not claiming co-authorship.

### `GBS-REF09-CERTIFIED-FAMILY-COVERAGE` — direct gap, P1 (needs owner scope decision)
Reference 09's drawn household is 20 of 25 persons certified: **Hagar, Ishmael, Bilhah, Zilpah,
Dinah are absent from the published corpus.** Since `#2520` names the Jacob/Abraham family scene
as the L1 vertical slice, this is not an optional editorial nicety — it is the slice's data
precondition. **Acceptance:** an owner decision recorded as either (a) extend certified coverage
for those five persons with relation evidence, or (b) explicitly narrow the L1 slice to the
certified 20 and mark the absence in the UI. Either is acceptable; shipping reference-09-shaped
composition with five empty card slots is not.

## 9. Limitations (unchanged and newly relevant)

- **Still no browser.** Playwright Chromium download is blocked by the egress allowlist. All
  geometry and capacity numbers are computed, not screenshotted from the live route. Every claim
  above is a W2/W3 claim; the mobile claims specifically need a W4 device/browser witness.
- v2 is a model prototype with naive placement and **no label-collision pass**; its aspect ratio is
  a budget, not a design.
- The `resolveParents` interpretation from wave 1 still applies (maternal = `children-index`
  authority); the 75-row depth comes from the paternal spine alone, so no conclusion depends on it.
- I did not re-run `build-atlas.mjs` (needs the TIPNR cache/network); that peer result is accepted
  as peer evidence and marked as such in §6.

## 10. Next highest-value direction

Not renderers, and no longer mobile capacity. The binding constraint is now **content volume in
the certified tier**: 154 persons, 40 of which are one Gospel name list, with the flagship family
scene 5-for-25 incomplete and all matriarchs outside thematic navigation. The most valuable next
work is an **editorial admission plan for the L1 slices that `#2520` actually names** — i.e. turn
G08 (expand certified corpus) from a vague P2 into a bounded, prioritized batch driven by the
specific persons the approved references draw. That ordering is currently inverted in
`GENEALOGY-DEVELOPMENT` §4 (visual slice marked P1-parallel, corpus expansion P2/P3).
