# WAVE 4 — the ref09 gap is a projection exclusion; admission is a naming task

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
(live Pages `850a1ca4`). Continues `REPORT.md`, `WAVE2.md`, `WAVE3.md`.
Evidence: `evidence/10`, `11`, `12`; harness `artifacts/admission-gap.mjs`,
`artifacts/admission_gap.py`.

This wave falsifies one of my own wave-1 claims and, in doing so, converts a vague
"data gap" into a measured, fully tested work unit with a near-zero cost.

---

## 1. What I claimed, and what is actually true

**Wave 1 (my claim).** Five persons visible in the owner's reference 09 — Hagar,
Ishmael, Bilhah, Zilpah, Dinah — are "ABSENT from publishable". Implied remedy:
admit missing data.

**Wave 4 (measured).** All five exist in raw v2 `persons.json` (3056 records). They
are absent from `/rodosloviye/` because the certified tier is defined by the *curated
v1 skeleton*, and the v1 list never included them. Nothing is missing. The data is
present; the projection is narrow.

| person | raw id | raw `ru.name` | source / conf / review | `skeleton.v1Id` | published |
|---|---|---|---|---|---|
| Hagar | `hagar--gen-16-1` | Агарь | candidate / 0.8 / true | — | no |
| Ishmael | `ishmael--gen-16-11` | Измаил | candidate / 0.667 / true | — | no |
| Bilhah | `bilhah--gen-29-29` | **Вила** | translit / 0.3 / true | — | no |
| Zilpah | `zilpah--gen-29-24` | **Зилпа** | translit / 0.3 / true | — | no |
| Dinah | `dinah--gen-30-21` | Дина | override / 1 / false | — | no |

The correction is not cosmetic: "absent from raw" would be a data-pipeline bug for
the Product team; "excluded by an intentional projection contract" is a product
decision, and it belongs to a different owner and a different work unit.

## 2. What "certified" actually is: three fail-closed gates

`scripts/genealogy-build/lib/publishable-projection.mjs:139-155`:

1. **GATE 1** — an incoming raw record enters only if it carries `skeleton.v1Id`
   (it must be a merge of a curated v1 person). This alone drops 2902 of 3056 records.
2. **GATE 2** — the v1→v2 mapping must be complete and 1:1
   (`invariant(mappedByV1.size === v1.persons.length)`, i.e. 154/154), else the build aborts.
3. **GATE 3** — the published Russian name must already be editorially cleared
   (`person.ru.review === false`), not merely generated.

Funnel: raw **3056** → gate 1 **154** → have TIPNR `names[]` 3001 → gate 3 **242** →
published **154**. `data/genealogy/v2/VALIDATION.md` states the same thing from the
editorial side: 2814 persons in the RU review queue, 982 isolated.

So the certified tier is *not* a sample of the raw corpus, it *is* the curated v1
list. Any admission is therefore an all-or-nothing transaction against three gates —
there is no partial state to test, and no way to smuggle a person in "just for layout".

## 3. I ran the contract instead of arguing about it

Scratch clone of Product at `/home/user/work/gen`; the project's own scripts are the
arbiter (`evidence/11`):

| step | action | result |
|---|---|---|
| control 1 | baseline `build-publishable-projection.mjs` | 154 / 181 rel / 170 parent — exact match to wave 1 |
| control A | add 5 to v1, leave raw untouched | **hard fail** `Curated identity mapping incomplete: 154/159` |
| control B | attach `skeleton.v1Id` to the 5 raw records | **hard fail** `Curated identity still requires Russian review: hagar` |
| positive | sign off RU names `Агарь, Измаил, Валла, Зелфа, Дина` | **PASS** 159 / 192 rel / 178 parent; audit `publishable-projection-ok` |

Control B is the decisive result. Even with identity fully attached, the build refuses
to publish until an editor signs the Russian form. **The five-person gap is a naming
task, not a data task** — and the two persons whose names would have shipped had the
gate not existed are `translit` guesses at confidence **0.3**: `Вила` for Bilhah
(Synodal **Валла**) and `Зилпа` for Zilpah (Synodal **Зелфа**). Ishmael adds three
further machine variants (`Исмаил`, `Ишмаел`) against the Synodal `Измаил`.

Admission also costs evidence work, not just names: pending relation evidence rises
**106 → 117** (eleven new edges, all generated correctly by the existing machinery,
all `relation-level-review-pending`).

## 4. The measurement that makes this a cheap win

`artifacts/admission-gap.mjs` replays the shipped adapter + `layout.ts` constants and
is **validated by reproducing 154 / 170 / 75 rows / 5074×14912** on the shipped corpus.

| corpus | persons | parent edges | rows | bbox | aspect | fit zoom | card |
|---|---|---|---|---|---|---|---|
| shipped | 154 | 170 | 75 | 5074 × 14912 | 0.34 | 0.2657 | 45.7 px |
| **+5 ref09 (signed)** | **159** | **178** | **75** | **5064 × 14912** | **0.34** | **0.2662** | **45.8 px** |

Width *shrank* by 10 units: the five insert into generation rows that already exist
and dagre re-balances. Rows are unchanged, so the generation-fidelity invariant
survives. In plain terms: **admitting the five costs nothing geometrically and takes
the owner's reference-09 scene from 20/25 to 25/25.**

That is the shape a work unit should have — measured cost near zero, measured benefit
in the owner's own reference, and a fail-closed test path already written by the
Product team.

## 5. The negative control that kills the tempting shortcut

The obvious over-generalisation is "admit everything with `ru.review === false`".
90 cluster members qualify, and `disciples-apostles` (14) and `lords-relatives` (4)
are **fully** cleared with `source=override confidence=1` — beautiful hand-written
Russian names (Андрей, Варфоломей, Иаков (Зеведеев), Иуда Искариот, Пётр, Фома,
Иаков/Иосия/Иуда/Симон братья Господни).

Admitted through gates 1-3 alone, they enter with **no usable relations**: the raw
family graph links only 4 of the 14 apostles and all 4 relatives through ancestry the
certified DAG does not carry. Measured:

```
+18 edgeless (172): 75 rows, 6948x14912, aspect 0.466, isolated 18,
                    fitZoom 0.1896, card 32.5 px
```

Rows unchanged (good), but the bounding box grows **+37 %** and the fitted card
shrinks **−29 %**, for 18 cards scattered in a vertical field. A user asking "who were
the apostles" would get floating cards, not a scene.

**Conclusion — the finding of this wave.** Three different gates are being conflated:

- `ru.review === false` is an **editorial** gate (is the name trustworthy?).
- cluster membership is a **grouping** claim (does this person belong to this set?).
- the layout needs a **positional** claim (where does this person go?).

Apostles have the first two and cannot have the third inside a patrilineal DAG. That
is precisely why reference 09 draws them as a **cluster with a name fan**, not as
DAG nodes. The empty L0 badges are not a data failure to be fixed by admission; they
are the correct signal that non-genealogical sets need a non-genealogical glyph. Peer
package #737 flagged the empty badges; this wave supplies the causal explanation and
the measured cost of the naive fix.

## 6. Consequential architectural impact

1. **The five-person ref09 gap is separable from the L0 scene redesign.** Recomputing
   L0 from certified data does not require resolving cluster admission, and vice
   versa — see `evidence/12` §3: `layout-l0.mjs` places mega-nodes from a *static*
   `L0_CLUSTER_PLACEMENT` table (all 14 clusters hand-assigned to an anchor and a
   side), so the near-square bbox is a property of that table plus the 10 spine
   anchors, not of admission success. Admission changes a badge's *number*, not the
   composition. Two work units, two owners, no dependency.
2. **No architecture change is implied by this wave.** Gates 1-3 are correct and
   should stay fail-closed; the positive control shows they are satisfiable. Nothing
   here argues for broadening the projection.
3. **A partial correction to my own wave-1/peer note on matriarchs.** All 11
   `role=matriarch` persons (Eve … Tamar, incl. Jochebed/Rahab/Ruth/Bathsheba) are
   present in the certified corpus and connected in the layout graph —
   `layout.ts:53-60` deliberately feeds both parents for exactly this reason. The real
   gap is that matriarchs are absent from the **cluster vocabulary** and the site's
   «Женские фигуры» promise has no dedicated surface. That is a product gap
   (REFERENCE), weaker than "matriarchs are missing", which I will not repeat.
4. **A self-correction on my harness.** My earlier scripts fed dagre `father` edges
   only. The shipped code feeds both parents, so father-only is not a lower bound on
   rows, it is a *different graph*. `admission-gap.mjs` now replays the adapter and
   reproduces the shipped 154/170/75/5074×14912 exactly before any scenario runs.
   Anything measured before this wave by father-only edges should be read as
   approximate; the shipped anchor itself was correct.

## 7. Verdict on the wave-1 work unit

`SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` stands (75 rows, aspect 0.34, card ≈10 px in
the live fitted view — none of that changes here). What changes is that it now has a
**cheap sibling** that can ship independently and immediately:

> **`GBS-GENEALOGY-REF09-FAMILY-ADMISSION` — curate the five, sign the five Russian
> names, keep the gates.** Measured cost: +5 persons, +11 relations, +11 pending
> evidence reviews, 0 rows, −10 world units of width. Measured benefit: the owner's
> own reference scene 20/25 → 25/25; three machine transliterations
> (`Вила`/`Зилпа`/`Исмаил` at confidence 0.3) never reach a reader; the "missing
> persons" question is closed with evidence rather than speculation.

And the second, newly identified unit:

> **`GBS-GENEALOGY-CLUSTER-GLYPH-NOT-DAG-NODE`** — the four clusters with zero
> admitted members (`return-from-exile` 583, `ishmaelites` 19,
> `disciples-apostles` 14, `lords-relatives` 4) must not be closed by widening
> admission. Measured: naive admission of the 18 best-cleared members inflates the
> bbox 37 % and shrinks the fitted card 29 % while placing nothing.
> They need the reference-09 *cluster glyph with a name fan* over a non-topological
> edge — a scene-grammar item, not a data item. Blocked on owner confirmation that a
> cluster glyph may show names that are not individually positioned on the tree.

## 8. What is proven, disproven, hypothesised

**Proven.** (a) Certified tier = curated v1 list, enforced by three fail-closed gates
that abort the build. (b) The five ref09 persons exist in raw and are excluded by
gate 1 only. (c) Admission survives the real pipeline end-to-end at 159 persons and
costs 0 rows and −10 units of width. (d) Two of the five would have shipped machine
transliterations without gate 3. (e) 90 cluster members are already editorially
cleared; 18 of them are unlinkable in the certified DAG. (f) `layout-l0` placement is
a static table, so L0 composition is independent of admission.

**Disproven.** (a) My wave-1 "missing data" framing. (b) "Cluster badges are empty
because the corpus lacks the people" — the people exist and are mostly named.
(c) "Admitting reviewed persons is free" — it is free only for connected persons;
for the 18 unlinked ones it costs 37 % bbox for zero placeable content. (d) My own
father-only edge assumption as a model of the shipped layout.

**Hypothesis, not claimed.** A cluster glyph with a real name fan, sized by `count`
and anchored as in `L0_CLUSTER_PLACEMENT`, would reproduce the reference-09 idiom and
cost no vertical space; a radial distance encoding would put apostles at hop 1-2
(inner ring) and exiles at hop 20-27 (rim), matching the references' implication.
Neither is rendered; neither should enter MASTER before a prototype.

## 9. Verification done / needed

**Done.** Real generator run (3 controls + positive), audit script green, geometry
replay validated against the shipped anchor, cluster/hop tabulation over the raw
2053-edge graph, static-placement read of `layout-l0.mjs`.

**Needed before MASTER admission of the admission unit.** (1) Editorial sign-off on
the five Russian names is an owner/editor act — I propose forms, I cannot certify
them. (2) The two admitted mother edges (`hagar→ishmael`, `leah→dinah`) must be
checked against the runtime's mother-materialisation rule in
`publishableAdapter.mjs`, which is stricter than `curated-v1-explicit-field`; my
scenario used the materialised set and got them in, but a Product-side confirmation
that this is intended is required. (3) A browser witness remains blocked
(no Playwright Chromium egress).

**Not needed.** No new engine, no layout algorithm change, no projection broadening.

## 10. Next best research direction

The GeometryCollapse unit is now the only P1 with no cheap prerequisite left. The
open question that my measurements cannot settle is **what the L0 scene should
contain once it is computed from certified data**: which groupings survive (tribes-12,
matthew-1, luke-3 are 100 % covered and therefore genuinely available as glyphs), and
whether a cluster glyph can be authored at all without inventing positions for
unlinked names. That is a scene-grammar prototype against reference 09 — the next
wave should render it rather than tabulate it.
