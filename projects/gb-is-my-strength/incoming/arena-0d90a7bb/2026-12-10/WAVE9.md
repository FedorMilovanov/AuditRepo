# WAVE 9 — a lineage column on a 390 px phone, and the reference gap nobody named

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
Continues `WAVE8.md`. Artifact `artifacts/mobile-column.mjs`; render
`artifacts/renders/mobile-column-candidate.png`; evidence `evidence/17`.

Wave 8 established that a lineage is a zero-width column, so "fit it" is undefined and
L1 must be panned. This wave asks the mobile version of that question. It answers it,
and it also surfaces something that should have been checked in wave 1.

---

## 1. The owner has no mobile genealogy reference

`docs/design-references/reference_manifest.csv` lists **10 genealogy references** and
**3 mobile references** — and all three mobile references are **maps**
(`carte-des-voyages-d-abraham`, `bibleyskiy-atlas-na-planshete`,
`marshruty-ishoda-na-karte`).

There is therefore **no mobile genealogy composition in the reference set at all.**

That matters for method, not just for honesty. Every previous visual judgement in this
package could be made against A (the owner's intent) because A existed for desktop
genealogy: reference 09 gave the idiom, reference 01 gave the map/rail shell, and
`WAVE6` was measurable against them. For mobile genealogy, A **does not exist in the
repository**. Anything produced here is an extrapolation from desktop references plus
generic mobile convention, and it must be labelled a **proposal requiring an owner
decision** — not a reconstruction.

This is stated first because it bounds everything below.

## 2. The binding constraint is the tap target, not the pixel budget

On a 390 × 844 phone a fitted column gives **8.7 px per generation, ~7.2 px cards,
~1.2 px text** — the same pathology wave 1 measured on the shipped site (7.1 × 4.6 px
cards, zoom 0.0413). Four models were measured:

| model | result |
|---|---|
| **A. fit the whole column** | 75 rows in 656 px → 8.7 px/row. Unreadable. |
| **B. pan along at legible zoom** | card 300 × 82 + 14 gap → **6 whole generations** + 1 peeking per screen; 13 screens for the corpus; text 10.5–16 px; tap target **82 px** |
| **C. telescoped runs** | 58 Luke name-list rows → 3 glyph rows → **20 rows, 4 screens** |
| **D. narrow drawing** (arXiv:2607.06029) | c=4: 19 chords of 18.8 px, card 131 px · c=6: 13 chords of 27.5 px, card 87 px · c=8: 10 chords of 35.8 px, card 66 px |

**B is recommended, and the reason is measurable.** D fits the whole shape on one
screen but at c ≥ 6 the chord is **27 px wide — narrower than a tap target**, so its
buckets stop being interactive; at c = 4 the chords are 18.8 px, hopeless. B costs
13 screens of scroll and keeps every generation on its own row at a readable size with
an 82 px hit area. On a phone, **scroll is the affordable cost and the tap target is
the binding constraint** — the opposite priority from desktop, where area was the
constraint.

C is not an alternative to B; it is a multiplier on it (13 → 4 screens) and should be
combined with it when the Luke list is present.

## 3. What the mobile render actually contains

`mobile-column-candidate.png` (390 × 844, real render):

- header «Родословие · линия Авраама · 75 поколений в линии» — the count is derived
  from the layout constant, not typed;
- a generation rail with one number per row, aligned to row centre;
- person cards 300 × 82 with a gold lineage spine, name at 16 px, role at 10.5 px,
  reference at 9.5 px, chevron affordance;
- a **peeking next card** with «ещё 67 ↓» — the scroll affordance and the dead-band
  fix in one move;
- a scroll thumb showing position within 75 generations;
- a footer «листайте вниз · 75 поколений · 13 экранов».

## 4. Iterations — four defects found by looking at the render

| i | defect visible in the image | fix |
|---|---|---|
| 1 | header claimed «8 из 75 поколений на экране» while the code could show 6 | count derived from the layout constant |
| 2 | ruler numbers **clipped by the left canvas edge** | own rail gutter column |
| 3 | ~70 px dead band under the last card, scroll cue floating in it | next card peeks past the fold with «ещё N ↓» |
| 4 | generation index printed **over the reference line** inside the card | moved to the rail |

None of these would have been found by a test; all four are the kind of defect the
visual loop exists for.

## 5. Verdicts

| item | verdict |
|---|---|
| Pan-along column at legible zoom for mobile L1 | **ADOPT (proposed)** — 6 generations/screen, 82 px targets |
| Telescoped runs applied to the column | **KEEP** — 13 → 4 screens, already proven on desktop |
| Narrow drawing (bucketed chords) on 390 px | **EXPERIMENTAL** — elements 19–36 px wide at usable c; loses generation fidelity; needs an owner decision it cannot have without a mobile reference |
| Fitting the whole column | **REJECT** — 8.7 px/row, identical to the shipped defect |
| Claiming this matches the owner's mobile intent | **REJECT** — no such intent exists in the repo |

## 6. What this wave does not prove

Scroll physics and momentum; whether 13 screens is acceptable in practice; whether the
peeking card is discoverable without a visible scrollbar; landscape 844 × 390 (wave 1
measured 9 rows there, not re-rendered); dark theme. All of it needs a browser witness,
still blocked by egress — and the missing mobile reference means even a perfect browser
witness would not establish *intent*.

## 7. Next best research direction

The package has now covered geometry, composition, camera, transition and mobile
cadence, each with measurements. The one thread left untouched inside my scope is
**MAPS** — the brief explicitly includes the existing single `MapEngine`, and my work so
far has been genealogy only. Two findings transfer directly and should be checked
rather than assumed: whether map scenes suffer the same fit/anchor pathology, and
whether reference 03 (mobile maps, the only mobile references that exist) gives a
mobile idiom that genealogy could legitimately inherit instead of inventing one.
