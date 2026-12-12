# WAVE 6 — L0 composed over the certified corpus: 151 of 154 persons visible

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
Continues `WAVE5.md`. Artifact `artifacts/l0-composition.mjs`; render
`artifacts/renders/l0-composition-candidate.png`; evidence `evidence/14`.

Wave 5 proved a vocabulary. This wave uses it to answer the question the whole
package has been circling: **can L0 show the map instead of five cards?** It can,
and the number is 98.1 % — but the path to it produced three real findings, two of
which are defects in the *data model*, not in my drawing code.

---

## 1. The spine is fully certified — 76 of 76

`data/genealogy/v2/spine.json` is a 76-generation interpretive projection
Christ → Adam (`_status: phase1-draft`, `model.assertion: editorial-harmonization`,
`confidence: disputed`). Every one of its 76 members is in the certified corpus.
So the **entire Adam→Christ span is available at L0 without a single fabricated
person** — the July artwork's 10 anchors are a subset of a fully certified chain.

That is the enabling fact: an L0 built from spine anchors + compressed runs can be
honest end to end.

## 2. Composition and the coverage claim

Anchors are the spine's 10 persistent keys; between them, consecutive non-anchor
spine members collapse into **run glyphs**; clusters then claim the remainder by
specificity, **each person counted exactly once**.

| component | count | persons |
|---|---|---|
| anchors (individual cards) | 9 | 9 |
| run glyphs («33 пок. Мария → …») | 4 | 67 |
| cluster glyphs with name fans | 8 | 75 |
| **covered** | | **151 / 154 = 98.1 %** |
| unaccounted | | 3 (Ханаан, Вафуил, Лаван) |

40 logical elements carry the whole map. Compare with the shipped state: 5 anchors,
«Показано 3 из 154».

Honest caveat on the missing 3: Ханаан and Лаван are inside `abraham-descendants`
(764 raw members, 102 certified) and Вафуил inside `nations-of-noah`; both were
claimed by smaller, more specific clusters first. They are reachable, not lost — a
placement rule can absorb them, but I did not fudge the counter to hide them.

## 3. Finding 1 (data model) — the clusters are an OVERLAPPING cover

This is the substantive discovery of the wave and it invalidates any design that
treats clusters as a partition:

```
certified persons in >=1 cluster ......... 143 of 154
in >=2 clusters .......................... 121
in exactly 3 ............................. 83
in 4 (maximum) ........................... 4
distinct cluster memberships ............ 355 slots for 143 persons
```

`abraham-descendants` contains 102 of the 154 certified persons; `luke-3` 76;
`house-of-david` 70; `matthew-1` 42. These are **overlapping semantic views**
("descendants of X", "as listed in Gospel Y"), not disjoint buckets.

Consequences, stated as rules rather than preferences:

1. **An L0 glyph may claim a person exactly once.** Otherwise the same name appears
   in «Дом Давида», «Родословие по Матфею» and «Левиты» — which my first render did,
   and it looked like a data error even though every badge number was locally correct.
2. **Badge numbers must state membership, not contribution to the map.** «Родословие
   по Матфею +21» is truthful about membership and must not be read as "+21 persons
   you can see"; 19 of those 21 are already on the spine.
3. **Cluster order matters and must be declared.** Specificity-first (smallest first)
   gave a disjoint assignment of 143/154 with `matthew-1` and `house-of-david`
   claiming 40 each; any other order changes which glyph a person lands in. This is
   a product decision, not an implementation detail.

## 4. Finding 2 — spine.json contradicts the layout (a real defect)

`spine.json` traces **David → Nathan@2Sa.5.14 → Mattatha** (the Luke line, which
never passes through Solomon). But `solomon--2sa-5-14` is **certified** and both its
v1 `lineage` (`messianic-matthew`) and its cluster memberships (`house-of-david`,
`matthew-1`) say Matthew's line runs David → Solomon.

So the product ships two lineages and the spine picks one silently:

- the **Joseph/legal** line (Matthew) goes through Solomon;
- the **Mary/biological** line (Luke) goes through Nathan;
- `spine.json` mixes them at David and marks the result `confidence: disputed`.

Wave 5's reference 09 shows the honest treatment: two parallel columns («Родословие
по Матфею» / «по Луке») that visibly converge. The product has the data for both and
renders neither — a *choice* (which line is "the" spine) has been made by a build
script rather than by a person, and it is invisible at L0.

My render initially made this worse in a small way worth recording: I anchored on
`Solomon@2Sa.5.14` from the July artwork's table, which is **not on the spine at all**,
so Solomon silently fell out of the anchor set. Fixed by resolving anchors from exact
spine keys; the finding above is what the fix exposed.

## 5. Iterations and the defects that forced them

| iteration | defect, found by looking at the render | fix |
|---|---|---|
| v1 | «Авия, Ахаз, Амон» in three glyphs at once | one-claim rule, specificity ordering |
| v1 | 4 of 11 clusters silently dropped at the page edge, coverage still claimed 98.1 % | count rendered only what is placed; 8 glyphs in a 2-column grid |
| v2 | **two "Иуда" anchors** — prefix match `Judah@` hit both `Judah@Gen.29.35` and `Judah@Luk.3.30` | exact key matching |
| v2 | Abraham missing entirely — v1 id is `abram`, so id-based anchoring dropped him | resolve by spine key |
| v2 | «Патриархи» printed 4× beside 4 anchors | era band labels once per band; AM number moved onto the card |

## 6. Measurement

| metric | value |
|---|---|
| canvas | 1400 × 900 |
| scene bbox | ~1120 × 630 |
| ink coverage | 14.92 % |
| vertical fill | 77.4 % |
| dead bands | 203 px (header + lower margin) |
| logical elements | 21 (9 anchors + 4 runs + 8 glyphs) |
| persons covered | 151 / 154 = **98.1 %** |

Against wave 1's baseline (75 rows, 5074×14912 world, aspect 0.34, 10 px cards in a
fitted view, 3 of 154 shown) the composition is a different object: **aspect ~1.8 in
one screenful, 40 elements instead of 154 cards, 98 % of persons accounted for.**

**What this does not prove.** Same limits as wave 5, restated because they matter
more here: this is a concept fixture, not the runtime; no browser witness; no mobile
composition; no interaction (no expand/collapse, no zoom transition); the 3
unaccounted persons are a real gap; and "98.1 % covered" is a counting claim, not a
claim that a reader understands the map.

## 7. Architectural impact

1. **`SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` is now demonstrably solvable inside
   certified data.** No projection broadening, no fabricated persons, no engine
   change: 10 anchors + 4 runs + 8 glyphs. The 75-row vertical thread was never
   necessary; it was the only thing the current code can produce.
2. **Layout should be build-time, and now it is cheap**: the whole L0 is 21 elements
   with a 40-element ceiling, versus `GenealogyTree.tsx` laying out 154–3056 nodes in
   a `useMemo` on the main thread (wave 1: 55 ms → 2.38 s). This is the strongest
   argument yet for the wave-1 capacity unit.
3. **Cluster semantics need a declared placement order** (specificity-first is my
   proposal, uniformly applicable). Without it, L0 is order-dependent and
   non-reproducible — worse than the current state, where nothing is drawn at all.
4. **Lineage ambiguity at David should be surfaced, not resolved by a script.**
   Two parallel lines that visibly converge is reference 09's answer and it needs no
   new data — only the decision to show what is already certified.

## 8. Verdicts

| item | verdict |
|---|---|
| Spine anchors + run glyphs as L0 backbone | **KEEP** — 76/76 certified, 0 fabrication |
| Cluster glyphs with one-claim rule | **KEEP** — 8 glyphs carry 75 persons |
| Specificity-first cluster ordering | **ADAPT (proposed)** — makes L0 deterministic; product decision |
| Clusters as a partition/bucket model | **REJECT** — measured: 121 of 143 persons are in ≥2 clusters |
| Single merged spine David→Christ | **REJECT** — hides a disputed editorial choice that reference 09 solves visually |
| My own "98.1 %" as visual proof | **REJECT** — it is a counting claim only |

## 9. Next best research direction

Three concrete things remain, in order of value:

1. **The interaction, not the picture**: L0 → expand a run glyph → expand a cluster →
   person card, with camera continuity. The composition is static-proven; the
   transition is unproven and is where the "two cameras / two states" risk the brief
   warns about actually lives.
2. **Mobile at 390 px**: the same 40-element composition in one column — the narrow
   drawing literature (arXiv:2607.06029, wave 1) becomes relevant exactly here.
3. **Dark theme** for this composition: the era bands and gold spine were designed
   against paper; nothing has been checked on the dark surface.
