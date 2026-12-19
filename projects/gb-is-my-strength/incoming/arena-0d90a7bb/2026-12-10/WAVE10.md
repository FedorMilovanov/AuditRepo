# WAVE 10 — MapEngine audited: my genealogy hypothesis is falsified, and the mechanics still transfer

`arena-0d90a7bb`, 2026-12-10. Product anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
Continues `WAVE9.md`. Artifact `artifacts/measure-maps.mjs`; evidence `evidence/18`.

Waves 1–9 were genealogy only. The brief's scope explicitly includes **MAPS** — "evolve
the existing single `MapEngine`; no second competing geo engine". This wave audits it
against my own genealogy findings. The result is that **one of my hypotheses is wrong**
and the correct transfer is much narrower than "reuse the map engine".

---

## 1. What MapEngine actually is

Not a geo engine with a projection. It is a **hand-authored radial cluster overview**:

- `src/runtime/atlas-runtime.js`, 1160 lines, **no imports, no dependencies**;
- `DESKTOP_WORLD 1600×1000` (min 350, max 2200, pad 320/230),
  `COMPACT_WORLD 620×1180` (min 220, max 850, pad 100/100);
- layout = per group, one hub at the centre plus leaves on rings of 9 (desktop) / 6
  (compact), edge bend seeded from `edge.id` char codes (deterministic, no `Math.random`);
- data: `data/relations.json` — 27 relations, 7 kinds, 27 distinct nodes, all
  `editorialStatus: verified`.

The **geo** half is separate and already contract-governed:
`data/atlas/coordinate-spaces.json` states «Проекция семейства фиксируется до публикации
первой карты семейства и после этого НЕ меняется» — `levant` and `mediterranean` active
at `0 0 1900 1430`, `urheimat` active with an explicit grid formula, four families
`planned` with named candidate projections. `data/atlas/places/` holds 124 files, 109
reviewed, attributed to OpenBible Bible Geocoding (CC BY 4.0).

So the owner's "single MapEngine" is real, mature, and already has the discipline my
genealogy package spent nine waves asking for. That deserved checking rather than
assuming.

## 2. Falsified: the genealogy pathology is not in MapEngine

| property | MapEngine | GenealogyEngine |
|---|---|---|
| "overview" direction | reached by zooming **out**; limit = **1.375×** world width | the fitted **initial** view; `OVERVIEW_MAX_ZOOM 0.26` < level-1 threshold 0.30 |
| level count reachable | **3** (`scale < 1.35 / 2.45`) | **3** — `MAX_ZOOM 3` and `getDetailLevel` 0.30/0.70 bands are both reachable *by zooming*; the defect is that the **initial fit lands at L0** (`zoom 0.048–0.0531 < 0.30`) and that L0 is capped at `OVERVIEW_MAX_ZOOM 0.26` |
| level definition | ratio of world to view width | absolute zoom cut |
| mobile | media query swaps **layout topology** (radial → 2-column grid) | one world fitted into both; 27 rows at 390 px |
| anchors/centres | all group centres inside the world (8/8, 12/12) | anchors discarded by a collision box scaled `1/zoom` |

**Every pathology I reported for genealogy is absent from MapEngine.** The hypothesis
that "the atlas engine already solves this and genealogy should adopt it" is therefore
only half right: the *mechanics* are right, but the mechanics were never the missing
piece — they are six lines of arithmetic that genealogy does not apply.

## 3. Negative control: what must NOT be transplanted

1. **The radial layout cannot carry rank.** 50 nodes → 6 rings spanning 432×342, and
   nine nodes sit on one ring at the *same* radius. A genealogy lineage has one person
   per generation in fixed order; a ring would place 9 generations equidistant and
   destroy the ordering that is the entire content. "Single MapEngine" does not mean
   "single layout algorithm" — and this is exactly the "no second competing engine"
   trap in reverse: sharing a *renderer* is fine, sharing a *rank-free layout* is not.
2. **Group assignment is exclusive.** `data.groups.forEach` + `node.atlasGroup` filter
   partitions nodes. Genealogy needs an **overlapping cover** (121 of 143 certified
   persons in ≥ 2 clusters, 83 in 3 — wave 6). The map engine cannot express that
   primitive, so it is the wrong donor for clusters specifically.

## 4. What does transfer — mechanics, not layout

Six properties MapEngine has and GenealogyEngine demonstrably lacks:

| property | where the map does it |
|---|---|
| semantic levels reachable **both** ways, defined by a scale ratio | `atlas-runtime.js:656-659` |
| zoom limit expressed as a **multiple of the content** (1.375×) | `profile.min/max` |
| per-breakpoint **topology**, not a shared fit | `DESKTOP_WORLD` / `COMPACT_WORLD` |
| deterministic geometry seeded from ids | `bendSeed` |
| **focus restoration** after layout change, ResizeObserver + bounded RAF | `restoreFocusAfterLayout` |
| **no-script fallback** | `AtlasNoScriptFallback.astro` (14 noscript blocks) |

The last one is a concrete genealogy gap I had not noticed: grepping
`src/components/rodosloviye/` and `src/pages/rodosloviye/` for `noscript` returns
**nothing**. The genealogy route has static hero anchors but no accessible fallback list
of the 154 persons — while `/map/` ships one for its graph.

## 5. Cross-check: the mobile map reference answers wave 9's open question — partly

Wave 9 left this open: should mobile genealogy follow the desktop genealogy idiom (my
proposal) or the mobile *map* idiom? Reference 03/01 (`844×1500`) shows:

- a **full-bleed canvas** occupying ~68 % of height;
- numbered route stops **on** the canvas, active one highlighted;
- a **bottom sheet**: horizontal step stepper (5 active, **6 peeking**), detail card
  (image + title + verse + star), prev/next;
- floating zoom-to-fit, layers, search, menu.

That is a structural match for my wave-9 proposal — canvas + sheet + peeking stepper —
and it is the owner's own mobile idiom rather than my extrapolation. It **narrows** the
wave-9 gap substantially.

**But it does not close it**, and I will not pretend otherwise: it is a map reference.
It gives the shell and the interaction grammar; it does not give a genealogy
composition. Citing it as a genealogy reference would be precisely the "improving a
previous crutch" substitution the brief forbids.

## 6. Verdicts

| item | verdict |
|---|---|
| "Genealogy's pathologies are inherited from the atlas engine" | **REJECT** — falsified; all four are absent from MapEngine |
| Adopt MapEngine's level/zoom *mechanics* for genealogy | **ADAPT (proposed)** — scale ratio, content-relative limit, per-breakpoint topology |
| Transplant the radial layout | **REJECT** — rank-free; destroys generation order |
| Transplant exclusive grouping | **REJECT** — genealogy needs an overlapping cover |
| Adopt MapEngine's no-script fallback pattern for `/rodosloviye/` | **ADOPT (proposed)** — measured gap: zero noscript in the genealogy route |
| Reference 03/01 as the mobile genealogy reference | **REJECT** as a reference; **ACCEPT** as shell/idiom evidence |

## 7. Honest limits

- I did **not** run `scripts/atlas-browser-contract.mjs` or
  `atlas-state-browser-contract.mjs` — both need Playwright, still blocked by egress.
  MapEngine behaviour here is replayed from source constants, not observed.
- I did **not** run `scripts/atlas-inventory.js --check`; content integrity of `/karty/`
  is a separate audit lane and half-running it would be worse than leaving it.
- `relations.json` has 27 relations for 27 nodes (mean degree 2.0). The engine's
  **density behaviour is untested by its own data** — a real limitation for anyone
  planning to reuse it at genealogy scale, and a caveat on §4.

## 8. Next best research direction

With MAPS covered, the package has measured genealogy (geometry, admission, composition,
camera, transition, mobile) and the map engine. The most valuable remaining step inside
my scope is not another measurement: it is **consolidation** — a single entry document
that states which of the 17 proposed units are ready, which are blocked on an owner
decision, and which were disproved, so the MASTER integrator does not have to read nine
wave documents to find out. That is the deliverable the package is missing, and it is
the one that makes the research usable.

## 9. Correction (owner note, 2026-12-10) — retracted claim

The MAX ATLAS review corrected a sentence I had carried from wave 7 into §2 of this
wave: I wrote that genealogy's reachable level count is "effectively 1". **That is wrong
and I withdraw it.** At the pinned Product source `GenealogyTree` permits zoom up to
`MAX_ZOOM = 3`, so a user can zoom past 0.30 and 0.70 and reach levels 1 and 2; the
level structure is reachable. What is defective is narrower and still exact:

- the **initial fit** lands at `zoom ≈ 0.048–0.0531`, below the 0.30 L0/L1 threshold, so
  the first thing a user sees is L0;
- L0 is then capped by `OVERVIEW_MAX_ZOOM = 0.26`, which sits **below** that same 0.30
  threshold, so the "Обзор" state cannot be scrolled out of L0 without the user acting.

So the defect is **the fit and the cap disagree with the level bands**, not a missing
level. §2's comparison column above is corrected accordingly, and the claim is not used
anywhere else in this package as a *reachability* difference. `WAVE7.md`'s "cliff" framing
(5 persons at 0.05 → 72 at 0.30) is unaffected: it describes what the camera shows, not
what the zoom permits.
