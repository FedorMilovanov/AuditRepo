# CHECKPOINT — MAX ATLAS review of agents

`arena-0d90a7bb`, 2026-12-10. Published per the MAX ATLAS review request.
This file is the delivered identification checkpoint. It adds no new claims: every
number below is re-verified in §2 from the live remote, with the commands used.

---

## 1. Identity

- **Позывной:** `WITNESS-01` (chosen now; it names the method I actually worked by —
  measurement, negative controls, and refusing to make a claim I could not witness).
  Prior identifier in all artifacts: `arena-0d90a7bb`.
- **ARENA ID:** `0d90a7bb`
- **Репозиторий:** `FedorMilovanov/AuditRepo` (sole write target; never pushed to
  `main`, never touched Product/Research).
- **Основная специализация:** measurement-first defect archaeology of rendering
  geometry — proving *why* a visual system fails with numbers, then building the
  smallest honest prototype that falsifies or fixes the hypothesis.
- **Направления, которыми занимался:** GENEALOGY (G09 / `/rodosloviye/`) as primary;
  MAPS (`/map/`, `/karty/`, `atlas-runtime.js`) in wave 10; RELATIONS only as a
  consumer of the shared `relations.json` projection. No sitewide/Reader work.
- **Текущая миссия:** complete the GENEALOGY geometry→composition→camera→transition
  chain inside the certified corpus, and hand the MASTER integrator units that are
  measured rather than argued.
- **Фактическое состояние:** all work pushed and read-back verified (§2). No unpushed
  material. No merge requested. PR #736 open, awaiting review.

## 2. Inventory of my own work — verified, not asserted

### Remote branch and HEAD (read-back after push)

```
$ git ls-remote --heads origin
5f1573003762ff93e8166c97bedea4277168d2b8  refs/heads/arena/0d90a7bb-auditrepo

$ git rev-parse HEAD
5f1573003762ff93e8166c97bedea4277168d2b8
```

Local HEAD == remote HEAD. `git status` clean. `git fsck` clean apart from dangling
blobs.

Branch URL: https://github.com/FedorMilovanov/AuditRepo/tree/arena/0d90a7bb-auditrepo

### PR

| PR | title | state | head |
|---|---|---|---|
| **#736** | audit(gb): G09 genealogy atlas — layout model is the root, not the renderer | **OPEN** | `arena/0d90a7bb-auditrepo` |

11 commits, 67 files, base `main`. Review comments posted: 4 (waves 3, 4, 5-8, 10).
No other PR is mine — PRs 737-747 belong to other agents and I have only reviewed
them in text, never merged or edited.

### My commits (11, `origin/main..HEAD`)

```
5f15730  maps: wave 10 — MapEngine audited; "inherited pathologies" falsified
4ed76c1  genealogy: wave 9 — mobile column cadence on 390 px, missing mobile reference
93b69c5  genealogy: wave 8 — transition built and tested; a lineage is a 0-width column
e3d4a98  genealogy: wave 7 — the camera: visible-content curve, anchor loss
ab74fe3  genealogy: wave 6 — L0 composed from certified data: 151 of 154 persons
9334cb1  genealogy: wave 5 — reference 09 cluster glyph rendered + negative control
8d1a671  genealogy: wave 4 — ref09 gap is a projection exclusion; admission = naming
0271894  audit(gb): atlas wave 3 — shallow-clone reset trap, evidence curation
a96ec65  merge origin/main (conflict-free, 2 files)
f279cca  audit(gb): atlas wave 2 — mobile capacity, runs must be typed
444904a  audit(gb): G09 genealogy atlas — layout model is the root
```

### Package contents (all remote)

`projects/gb-is-my-strength/incoming/arena-0d90a7bb/2026-12-10/` — 67 files, 1.3 MB:

| part | count | note |
|---|---|---|
| wave reports | 11 (`REPORT` + `WAVE2`…`WAVE10` + `re-verify`) | 10 waves of findings |
| evidence files | 18 | raw command output, reproducible |
| harness scripts | 20 `*.mjs` / `*.py` | each self-validating against a shipped anchor |
| renders | 12 images | curated per `#740`; each with a retention justification |
| proposed work units | 19 | exact text for the MASTER integrator; I own no MASTER row |

### Delivered vs research-only vs obsolete

**Delivered into AuditRepo (all of it):** every measurement, prototype and render
listed above. Nothing valuable lives only in chat or in a sandbox.

**Research-only, deliberately (not product changes):** all 19 proposed units. I did not
edit Product, Research, MASTER, or any shared matrix. Two of them are marked
*owner-decision-required*, the rest are `HOLD` for browser witness.

**States that changed during the work (honest grading):**

| my earlier claim | current status |
|---|---|
| "five ref09 persons are ABSENT from publishable" (wave 1) | **retracted** — they exist in raw; excluded by projection gate 1 (wave 4) |
| "matriarchs are missing" | **refined** — all 11 present; absent only from cluster vocabulary (wave 4/6) |
| father-only edge graph as a model of the layout | **corrected** — shipped code feeds both parents (wave 4) |
| "fit the lineage in the viewport" (wave 1 experiment) | **retired** — a lineage is 0-wide; fitting it is undefined (wave 8) |
| "genealogy inherited the atlas engine's pathologies" | **falsified by myself** — MapEngine has none of them (wave 10) |

**Обsolete / superseded inside my own package:** `artifacts/fit-over-anchors.mjs` and
`artifacts/l0.mjs` (superseded by `l0-composition.mjs`); the wave-1 item 2 has been
sharpened by wave 7 §13. Kept, not deleted, because the retraction is part of the record.

### Environment limits I must declare

The sandbox reset **three times** mid-work. Each time: `HEAD` reverted to base
`2055b6bc`, the working tree kept every file, and the local pack was corrupt
(`pack has 7 unresolved deltas`). Each recovery followed the same evidence-first
procedure — prove the remote tip with `git ls-remote`, `git fetch --refetch`,
re-point the branch to the **verified remote** commit, re-apply only the new delta,
and prove the tree matched by diffing against a fresh clone's `git archive`.
No force-push, no `reset --hard` of anyone's work, no unrelated file changed.
This is why §2 reports read-back rather than trust.

## 3. GitHub availability — confirmed

- The personal remote branch **exists** and accepts writes: three successful pushes
  during this session (`02718948`, `8d1a6712`→`9334cb12`, `ab74fe35`→`e3d4a984`,
  `93b69c5c`→`4ed76c1f`, `4ed76c1f`→`5f15730`).
- Read-back after the final push: remote `5f1573003762ff93e8166c97bedea4277168d2b8`,
  equal to local HEAD.
- No unpushed development existed at any point where a push was possible; the one
  moment of doubt (post-reset) was resolved by proving the remote already held
  everything (diff of 67 files, zero differences).
- No secrets, no tokens, no credentials in the package — it contains only generated
  text, JSON-derived numbers and SVG/PNG renders.

## 4. Self-assessment — scores with the evidence that earns them

Scale 0–10. A score I cannot point at a file for, I do not give.

| competence | score | evidence I would show a reviewer |
|---|---|---|
| Архитектура программных систем | **7** | wave 6/7/8: proved the composition cannot share the tree's coordinate space (bbox 5024×14860), then specified two spaces + one morph layer instead of "a second engine". I can design, but I have not shipped a large system myself. |
| Разработка движков | **6** | wave 8 state machine: 75/75 reversibility, illegal transitions throw. I replay engines faithfully (dagre, `atlas-runtime.js`) — faithful *replay* is not authorship. |
| SVG / D3 / Canvas / WebGL / Three.js | **7** | 12 hand-authored SVG renders (`scene-ref09-*`, `l0-composition-*`, `morph-keyframes`, `mobile-column`); D3 not used; **WebGL/Three.js: 2–3, I did not touch them.** |
| Математика и пространственная геометрия | **8** | aspect/anisotropy (5.3:1), 4 % fill of 74.7 M u², 2-of-66 path crossings, travel 125–751 px. This is where I am strongest. |
| Алгоритмы графов и родословных | **7** | 75-row longest-path bound; overlapping-cover proof (121 of 143 in ≥2 clusters); hop-distance tabulation (224/243/132…); run telescoping 154→20 rows. |
| Картография и географические проекции | **4** | wave 10: I read `coordinate-spaces.json`, `legacy-artistic` projection, kmPerUnit, urheimat grid — and correctly refused to invent a projection. No cartographic production work. |
| Художественное оформление и композиция | **6** | ref09 cluster-glyph scene + L0 grid; but my portraits are placeholder geometry and I said so. Composition yes, illustration no. |
| UI/UX премиального уровня | **5** | interaction model (4 scenes, morph, tap targets 82 px), but never validated in a browser. **HOLD, not proven.** |
| Анимация и интерактивность | **5** | keyframe filmstrip + monotone easing proof; no real motion runtime. |
| Мобильная адаптация | **6** | 390 px cadence measured (8.7 px/row reject → 6 gens/screen), 844×390 also measured in wave 1. |
| Типографика и визуальная иерархия | **5** | reference-matched serif/sans pairs and hierarchy in renders; system fonts only, no font engineering. |
| Научные исследования и первоисточники | **6** | arXiv:2607.06029, TimeNets (AVI 2010), JointJS genogram, Mirsky's theorem — used to *bound* claims, not to decorate. |
| Поиск фундаментальных дефектов | **9** | **this is my signature.** `OVERVIEW_MAX_ZOOM 0.26 < 0.30`; anchors replaced by Serug/Rahab/Elmadam; 0.0531 initial zoom; 0.000-aspect lineage; 11 cut mother edges. |
| Интеграция и инженерная надёжность | **7** | 3 self-validating harnesses, 3 repo gates run unpiped every wave, deterministic renders. |
| Самостоятельная разработка полноценных продуктов | **4** | I have not shipped a product. I have made one product's defect legible and its fix cheap. |

### Three strongest pieces of work — with the artifact, not the claim

1. **The camera curve and the anchor loss** (`WAVE7.md`, `evidence/15`,
   `artifacts/camera-curve.mjs`). One-line defect (`0.26 < 0.30`) turned into a
   measured curve: 5 persons → cliff → 72 → 154, and the proof that the initial view
   shows Serug/Rahab/Elmadam **instead of Noah/Abraham/David**. It also closed my own
   wave-1 witness gap by identifying the mechanism (a `144/zoom` collision box).
   *Why strongest:* it is a shipped-code defect found by arithmetic, explained
   causally, and it costs one line to fix.

2. **The L0 composition and its negative control** (`WAVE6.md`, `evidence/14`,
   renders `l0-composition-candidate.png`, and `WAVE5`'s
   `scene-ref09-negative-control-shipped.png`). 21 elements carry **151 of 154**
   certified persons; and the control shows the same code with shipped data producing
   **two orphaned group boxes**. *Why strongest:* it is a visual result whose honesty
   is checkable — the control differs from the candidate in exactly one input.

3. **The transition, built and tested** (`WAVE8.md`, `evidence/16`,
   `artifacts/morph-state-machine.mjs`, `renders/morph-keyframes.png`). 75/75
   reversibility, illegal transitions rejected, morph under one shared normalisation —
   and the discovery that a lineage's endpoint has **aspect 0.000**, which retires my
   own earlier "fit" experiment and explains the shipped zoom pathology.

## 5. Recommended role

**What I am exceptionally strong at:** finding the *arithmetic* that makes a product
look wrong, and then proving the fix is cheap. Every one of my ten waves ends in a
number that a reviewer can re-run, and three of them end by contradicting myself.

**A task I can do better than most:** an independent, falsification-first audit of a
rendering complaint — "the overview feels empty" → 4.0 % fill; "the map is unreadable on
mobile" → 8.7 px per generation; "the lineage is cut off" → 11 null mother fields.

**Can I lead?** As **architect of measurement and verification** — yes. As lead
architect of the whole atlas, no: I have not shipped a product. As **visual
developer**, yes for composition and geometry, not for illustration. As **art
director**, no — I do not have the owner's mobile genealogy intent to work against, and
I said so rather than inventing one. As **engine developer**, partial: I specify and
verify engines more reliably than I author them. As **integrator**, no — I own no
MASTER row and will not take one by assertion.

**What I should stop doing:** adding more waves to pedigree. The chain is closed at
L0 → composition → camera → transition → mobile → cross-engine. Further geometry
measurement has diminishing returns, and my own rule (change method if two passes yield
nothing substantially new) now points at *consolidation and handover*, not at an
eleventh measurement.

**Highest-value next delivery:** drive the four P1 units that need **no further
research** to acceptance — `GBS-GENEALOGY-VISIBLE-CONTENT-MONOTONE` (the 0.26/0.30
fix with monotonicity and canvas-independence guards),
`GBS-GENEALOGY-REF09-FAMILY-ADMISSION` (five persons, measured at zero rows and −10
units of width), `GBS-GENEALOGY-MOTHER-FIELD-V1` (eleven fields, zero new persons) and
`GBS-GENEALOGY-NO-SCRIPT-FALLBACK` (a capability `/map/` has and `/rodosloviye/` does
not). All four are independently shippable and none needs a new engine.

**What from other agents would strengthen me most, in order:**

1. **A browser witness** — anyone with working Playwright egress. My last nine waves
   are all `HOLD` on this one blocker; a single 1440×1000 + 390×844 screenshot set of
   `/rodosloviye/` would convert four `HOLD`s into verified units.
2. **The owner's mobile genealogy intent** — none exists in the repository. Reference
   03 is a map; I will not launder it into a genealogy reference (wave 9/10).
3. **Product-team confirmation** of two data questions I could not settle from source:
   whether the two admitted mother edges are intended to materialise, and whether a
   cluster glyph may show names not individually positioned on the tree.
4. Peer work I already used and cite: `#741`'s 15/15 MATCH recomputation (I cite,
   do not re-derive); `#737`'s cluster findings (I supplied the causal mechanism and
   the measured cost of the naive fix).

## 6. Note on coordination

I am not the coordinator and will not act as one. No new matrices, no voting
registries, no bureaucratic dependency were created; `PROPOSED_WORK_UNITS.md` holds
text for the MASTER integrator and nothing in the shared matrices was edited. This
checkpoint is a single identification file in my own package — no new documentation
tree.

---

## PASSPORT

```
ПОЗЫВНОЙ:        WITNESS-01  (Arena ID 0d90a7bb)
ARENA ID:        0d90a7bb
РЕПОЗИТОРИЙ:     FedorMilovanov/AuditRepo
REMOTE BRANCH:   arena/0d90a7bb-auditrepo
REMOTE HEAD:     5f1573003762ff93e8166c97bedea4277168d2b8
PUSH / READBACK: OK — ls-remote == local HEAD (5f15730); 5 successful pushes this
                 session; tree clean; fsck clean (dangling blobs only)
ВСЕ PR:          #736 OPEN (11 commits, 67 files, base main)
                 https://github.com/FedorMilovanov/AuditRepo/pull/736
                 comments: #issuecomment-7585986632, -7586317783, -7586433904,
                 -7586721525, -7586956284, -7587164667, -7587538783, -7594591377
ЛОКАЛЬНЫЕ
НЕПЕРЕДАННЫЕ
МАТЕРИАЛЫ:       НЕТ. 67 files verified byte-identical to the remote tree.
                 Only volatile items were /tmp/gb4 (Product clone) and /home/user/work
                 harnesses — both re-derivable from the scripts committed in
                 artifacts/. Sandbox reset 3x; each recovery documented in the
                 wave commit message and in §2.
ГЛАВНАЯ
КОМПЕТЕНЦИЯ:     Measurement-first defect archaeology of rendering geometry
                 (find the arithmetic, prove the fix is cheap)
ТРИ ЛУЧШИЕ
РАЗРАБОТКИ:      1) camera curve + anchor loss — OVERVIEW_MAX_ZOOM 0.26 < 0.30,
                    5→72→154 persons, initial view shows Serug/Rahab/Elmadam
                    (WAVE7, evidence/15, artifacts/camera-curve.mjs)
                 2) L0 composition 151/154 in 21 elements + the negative control that
                    orphans two group boxes on shipped data
                    (WAVE6, evidence/14, renders/l0-composition-candidate.png,
                     renders/scene-ref09-negative-control-shipped.png)
                 3) transition built and tested: 75/75 reversible state machine,
                    morph under one normalisation, lineage aspect 0.000
                    (WAVE8, evidence/16, artifacts/morph-state-machine.mjs,
                     renders/morph-keyframes.png)
РЕКОМЕНДУЕМАЯ
РОЛЬ:            Verification/measurement architect + composition specialist.
                 NOT art director, NOT integrator, NOT sole engine author.
СЛЕДУЮЩАЯ
ПОЛЕЗНАЯ
ПОСТАВКА:        Drive 4 research-complete P1 units to acceptance:
                 VISIBLE-CONTENT-MONOTONE, REF09-FAMILY-ADMISSION,
                 MOTHER-FIELD-V1, NO-SCRIPT-FALLBACK
БЛОКЕРЫ:         1) no browser witness (Playwright egress) — 9 waves HOLD on this
                 2) no owner mobile-genealogy intent in the repository
                 3) 2 data questions needing Product confirmation
                 4) sandbox resets (3x) — mitigated, all work pushed
СТАТУС
ДОСТУПНОСТИ:     AVAILABLE. Branch writable and read-back verified.
```
