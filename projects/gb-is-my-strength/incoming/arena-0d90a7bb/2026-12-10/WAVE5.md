# WAVE 5 — the cluster glyph, rendered: ref09's idiom, and what it costs

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
Continues `WAVE4.md`. Evidence: `evidence/13`; artifacts `artifacts/scene-v2.mjs`,
`artifacts/struct.mjs`; renders `artifacts/renders/scene-ref09-{candidate,negative-control-shipped}.png`.

Wave 4 ended with a hypothesis it could not settle by tabulation: *does a cluster glyph
with a real name fan actually work, and does a minimal admission pay for it?* This wave
renders it. Both questions have answers, one of them negative.

---

## 1. Reference 09 was re-read at full resolution, and it settles the design

At 1500×844 `docs/design-references/selected/01_genealogy_references/09_genealogiya-semi-avraama.webp`
(the owner's "A") contains five structural idioms I had been treating as decoration:

1. **Sibling groups are glyphs, not nodes.** «Сыны Лии · Рувим Симеон Левий Иуда
   Иссахар Завулон», «Сыны Рахили · Иосиф Вениамин», «**Сыны Валлы** · Дан Неффалим»,
   «**Сыны Зелфы** · Гад Асир». Four groups, keyed by **mother**, one per wife.
2. **The names are pills inside the glyph** — the twelve tribes are never drawn as
   individual cards on the tree. Groups are siblings-of-a-mother, not generations.
3. **`⚭` sits on the marriage connector**, not in the card body.
4. **«Другие связи» is a dotted line** — a first-class, labelled relation class for
   links that are not lineage (Дина hangs off "Сыны Лии" with one).
5. **A right-hand rail**: «Карта путешествий» + «Быстрые ссылки» + «Изучить дальше»,
   and a bottom legend row (Мужчина · Женщина · Служанка · ⚭ Брак · — Родственная
   связь · ··· Другие связи).

Idiom 1 is the important one. It means the reference's own answer to "the twelve tribes
would be 12 more cards in a 75-row field" is **do not draw them as cards at all**.

## 2. What was actually blocking that composition: 11 cut mother edges

Ref 09's grouping key is the mother. In raw v2 `edges.json` all twelve mother links
exist:

```
Асир     <- Зилпа  (zilpah--gen-29-24)    Иссахар  <- Лия
Вениамин <- Рахиль                        Иуда     <- Лия
Дан      <- Вила   (bilhah--gen-29-29)    Левий    <- Лия
Гад      <- Зилпа                         Рувим    <- Лия
Иосиф    <- Рахиль                        Симеон   <- Лия
Неффалим <- Вила                          Завулон  <- Лия
```

In the curated v1 skeleton, **11 of the 12 `mother` fields are `null`** (only Judah has
`mother: leah`). The layout then falls back to grouping by father — Jacob — and the
twelve become indistinguishable children of one node. So the required admission is not
only Bilhah and Zilpah: it is **eleven already-curated tribes whose mother link was
never carried into v1**. That is the cheapest possible fix in this whole program — no
new persons for 11 of the 12, only a field that already exists in raw.

## 3. The prototype (`artifacts/scene-v2.mjs`, one shared column grid)

Iterations, each judged against A, not against my previous attempt:

| iteration | defect found by looking | fix |
|---|---|---|
| v1 | groups at 220 pitch with 336-wide boxes → **neighbour overdrew the box, hiding 2 of the 6 "Сыны Лии" pills** | one column grid: a mother card is centred over *her own* group |
| v1 | ~180 px dead band at the bottom | honest rows + reference's own legend row |
| v1 | Дина floated far right, dotted line **crossed two group boxes** | Дина sits under her own group, short dotted link |
| v2 | no `⚭`, no rail, no intro | added all three from A |
| v2 | rail link lists **overflowed their cards** | row pitch corrected |

Final: **1152×576 scene bbox inside 1500×844**, 4 content rows, aspect 2.0,
ink 8.71 %, vertical fill 78.4 %, 182 px of intentionally empty margin bands.

## 4. The negative control — the same scene on shipped certified data

`scene-ref09-negative-control-shipped.png` is the *same code*, same layout, same
reference idioms, fed only the 154-person certified corpus. It is the product defect
rendered instead of argued:

- Лия and Рахиль have cards and their groups hang from them;
- **«Сыны Валлы» and «Сыны Зелфы» hang from nothing** and are marked
  `мать вне корпуса` with a dashed border;
- 8 nodes instead of 10, ink 7.56 % instead of 8.71 %.

Both boxes contain the correct names (Дан, Неффалим, Гад, Асир) because those four
tribes *are* certified. So the current product can state a group by name and cannot
state who its mother was — a scene that knows the children and has lost the parent.
This is a stronger statement of the wave-4 finding than any table: the missing data is
one field on eleven certified persons plus two uncertified mothers, and its absence is
visible as two orphaned group boxes.

## 5. Measurement, and what it is worth (honest limits)

Deterministic, reproducible numbers from `artifacts/struct.mjs` (rasterises and counts
non-background pixels — structure, not beauty):

| metric | shipped (154) | candidate (159) | delta |
|---|---|---|---|
| scene bbox | 1152 × 576 | 1152 × 576 | 0 |
| content rows | 4 | 4 | 0 |
| orphaned group glyphs | **2** | **0** | −2 |
| ink coverage | 7.56 % | 8.71 % | +1.15 pp |
| vertical fill (no dead bands) | 76.3 % | 78.4 % | +2.1 pp |

**What this proves:** the reference's group-glyph idiom composes at desktop width with
certified data plus a minimal admission, and without it two group boxes detach.

**What this does NOT prove, stated plainly.** Ink coverage and dead-band count are
*structure witnesses*: they cannot tell whether the result is beautiful, and I will not
present them as such. This is a **concept render from a standalone SVG harness**
(hand-authored positions), not the shipped React/Astro runtime, not a browser witness,
not fonts-as-shipped — the visual protocol calls this a fixture, and a fixture cannot
prove hydration, transitions or real typography. The `⚭` and box-drawing glyphs
rendered in the harness font and may differ in the product stack. No light/dark
variant was produced. No mobile composition. Per `VISUAL_LOOP_PROTOCOL.md` §"Браузер
обязателен", this deliverable is **HOLD for visual acceptance** and is offered as
hypothesis evidence and as a reference for whoever implements it.

## 6. Architectural impact

1. **A third scene primitive is now justified by evidence, not taste**: person card,
   telescoped run glyph (wave 2), **cluster glyph with a name fan**. Ref 09 uses all
   three on one screen; the current runtime has only the first.
2. **Non-topological relations need a first-class class.** «Другие связи» (dotted,
   labelled) is the honest home for Дина→Лия, apostles→Jesus, and any future
   "companions of" relation. Today `publishableAdapter` has an invariant that *aborts*
   on an unclassified relation kind — the safe extension is a new explicit kind that
   materialises as a dotted annotation and is excluded from layout topology, never a
   silent skip.
3. **Admission scope grows slightly but stays cheap:** eleven `mother` fields on
   already-certified tribes (raw data exists, zero new persons), plus the two mothers
   from wave 4. This is a **curation-field change**, not a projection broadening, and
   it is what makes the reference's grouping key exist at all.

## 7. Verdicts

| item | verdict |
|---|---|
| Ref 09 group glyphs keyed by mother | **KEEP** — it is the reference's own answer to "12 tribes in a 75-row field" |
| Eleven `mother` fields into v1 | **ADOPT (proposed)** — zero new persons, raw data present, unlocks the grouping key |
| «Другие связи» as a dotted relation class | **ADAPT** — new explicit kind, non-topological, excluded from layout |
| `⚭` on connector + legend row + right rail | **REFERENCE** — idiom worth carrying, not a work unit yet |
| Wave-4 finding that the 5 ref09 persons are a projection exclusion | **STRENGTHENED** — now visible as two orphaned group boxes |
| My own ink/fill metrics as quality proof | **REJECT** — structure witnesses only |

## 8. Next best research direction

The composition now exists as a fixture. The remaining unknown is **how the three
primitives coexist on one screen at the real scale**: ref 09 is a *family scene* (25
persons); the product's L0 is 154 persons over 75 generations. The next wave should
compose the same three primitives into an L0 that carries the 10 spine anchors plus
tribe/cluster glyphs, and check whether aspect approaches 1 and whether the 5
`COSMIC_ANCHORS` → 10 spine anchors expansion survives a real fitted viewport. That is
the unit my waves 1-3 `SYS-GENEALOGY-SCENE-GEOMETRY-COLLAPSE` has been waiting for,
and it is now buildable with a proven glyph vocabulary instead of an invented one.
