# 10 · Missed Opportunities Matrix (Phase II)

Scope: the genealogy 3D/2D atlas work that culminated in GB PR #2614 (lane `genealogy-nahor-bethuel-20261228`,
base `462af36f`, head `43fa248f`, 2026-12-28/29), plus the earlier G09 SVG-first candidate (PR #2536) and the
context of the whole available research corpus as of those periods.

Method: every technology named by the owner is classified into one of five states, with dated evidence and SHAs:

| State | Meaning |
|---|---|
| **MENTIONED** | Appears in some document/message available at the time, but no design use recorded |
| **RESEARCHED** | There is a recorded investigation/benchmark of it |
| **PROTOTYPED** | There exists a working prototype/experiment using it |
| **RECOMMENDED** | Some agent explicitly recommended adopting it for the genealogy path |
| **INTEGRATED** | It actually shipped in the product path under review |

Anti-attribution rule: research appearing **after** a decision cannot be credited as "considered" for that decision.
Where a SHA/date is unavailable, the entry is `UNKNOWN` (do not infer).

---

## 1. Technology classification

Legend: ✓ = evidenced; · = not evidenced; — = n/a.

| # | Technology | MENTIONED | RESEARCHED | PROTOTYPED | RECOMMENDED | INTEGRATED | Evidence / date / SHA |
|---|---|---|---|---|---|---|---|
| 1 | **Three.js** | ✓ | · | ✓ (archival) | · | ✗ in genealogy path | GB already had a Three.js *Baptist history* 3D map ("WebGL-остров"), `incoming/arena-agent-karty-strategy/2026-07-07/ENGINE-CONTRACT-RETHINK.md:153` ("не строит 3D... WebGL, Three.js" is the *rejected* option for the map engine). Available in-environment but never used for the genealogy atlas (G09 went SVG-first). |
| 2 | **React Three Fiber** | · | · | · | · | ✗ | 0 hits across repo + ASTRA exports. |
| 3 | **D3 Hierarchy** | ✓ | · | · | · | ✗ | `d3-hierarchy` present transitively in product deps (SVG atlas uses D3). No design record of using it as a *spatial* structure for the genealogy atlas. |
| 4 | **D3 DAG** | ✓ | ✓ (other agent) | · | · | ✗ | Other agent `arena-737f99e6/2026-12-10-r2` researched Dagre vs **d3-dag 2.0.0** on the 154-person publishable graph (2026-12-10). Never integrated into the genealogy path. |
| 5 | **D3 Force 3D** | · | · | · | · | ✗ | 0 hits in repo + ASTRA exports (grep `3d-force`=0, `force-graph`=2, both library-doc only). |
| 6 | **Cosmograph** | · | · | · | · | ✗ | 0 hits. |
| 7 | **WebGPU** | ✓ | · | · | · | ✗ | Mentioned in the TACTILE archive context (WebGL2 first). No ASTRA genealogy record. |
| 8 | **WebGL2** | ✓ | ✓ | ✓ (TACTILE archive) | · | ✗ | TACTILE WebGL2 engine, `tactile-genealogy-engine-lab.tar.gz` (30 files byte-identical to GB `94665e13b`, Drive folder `12UI6qeLsDstDlkv-rSGze0lUa5273xYa`). Not integrated into the #2614 path. |
| 9 | **deck.gl** | ✓ | ✗ (rejected) | · | ✗ rejected | ✗ | Explicitly listed "**НЕ для нашего рендера**" (not for our render) in `incoming/claude-atlas-deep-audit/2026-07-10/ATLAS_DEEP_AUDIT_AND_MASTER_PLAN.md`. A recorded *rejection*, appropriate for a map-heavy engine — but a decision, not a missing survey. |
| 10 | **MSDF / SDF** | ✓ | · | · | · | ✗ | 2 hits (library-doc mentions). No genealogy use. |
| 11 | **Troika (troika-three-text)** | · | · | · | · | ✗ | 0 hits. |
| 12 | **Slug (slang/slug text)** | · | · | · | · | ✗ | 0 hits. |
| 13 | **PBR materials** | · | · | · | · | ✗ | 0 hits in genealogy context. |
| 14 | **Procedural geometry** | · | · | · | · | ✗ | 0 hits in genealogy context. |
| 15 | **Spatial lighting** | · | · | · | · | ✗ | 0 hits in genealogy context. |
| 16 | **TACTILE Wave 1–16** | ✓ | ✓ | ✓ | ✓ (partial) | ✗ for #2614 | Wave 5 Visual Loop review (independent reviewer `ce1a1eed`, 2026-12-11, PR #2536 `d30dafa2`); Wave 14/15/16 docs + HANDOFF_REPORT in Drive; later Waves produced benchmark prose that conflicts with archived JSON (see §4). |
| 17 | **Full alternative genealogy architectures** | ✓ (handful) | ✓ (partial) | ✓ (prototype C) | · | ✗ | Prototype C (semantic Z axis) in `prototype-c/`; prior G09 SVG-first; TACTILE WebGL2. No evidence in ASTRA exports of a structured *alternatives-considered* step beyond these. |

**Headline finding:** among the owner's named technologies, **only three** are evidenced as genuinely
*researched/prototyped* (D3 DAG by another agent; WebGL2 via TACTILE archive; deck.gl as an explicit rejection),
and **none** of the advanced rendering/typography stack (R3F, Cosmograph, Troika/Slug/MSDF, PBR, procedural
geometry, spatial lighting) appears even as a *mention* in the genealogy decision record. This is the core of
the "missed opportunities" claim — not that a particular library was required, but that the record shows
**no structured alternatives survey** for a task framed as "beat the references".

---

## 2. The trajectory the survey should have produced (evidence-dated)

Timeline, all dates UTC, SHAs abbreviated:

| Date | Event | Source |
|---|---|---|
| 2026-12-10 | Other agent `arena-737f99e6` publishes d3-dag library research (Dagre vs d3-dag 2.0.0 on 154-person graph) | `incoming/arena-737f99e6/2026-12-10-r2/README.md` |
| 2026-12-11 | TACTILE G09 SVG-first candidate PR #2536 created (`462af36f` line of work) | PR #2536 |
| 2026-12-11 | Independent Visual Loop review of TACTILE #2536 `d30dafa2`: 0 errors, 0 overflow, 12 unique real frames; found **real defects** — 6× "Иисус Христос" box overlap up to 5253 px² (desktop L0), mobile card overlap 1531 px², header 666–874 px²; by the later synced head `8524d88` text-leaf overlaps 0 with 1 residual box overlap | `incoming/ce1a1eed/2026-12-10/evidence/visual-loop-tactile2536-2026-12-11.txt` |
| 2026-12-23 → 12-28 | G09 delta cycles (delta-19b752f5, 3160388, eceb7e3) continue; "tactile rig wiped" noted | `incoming/ce1a1eed/2026-12-10/evidence/g09-residuals-3160388-2026-12-17.txt:38` |
| 2026-12-28 | Owner opens lane **#2614** (`genealogy-nahor-bethuel-20261228`) from base `462af36f` | PR #2614 body |
| 2026-12-28/29 | #2614 head commits: `6b804834` (*rotate a shared 3D atlas with reversible 2D*), `48e3e8a4` (keep camera across reloads), `43fa248f` (test landscape pan) | `/tmp/arena-forensics/commits/*.json` |
| 2026-12-29 | #2614 head moves `43fa248f` → `2108034d` (*index visible atlas stars and preserve every label*) — the strip of "perf" commits that reads like metric-driven progress | commits |
| 2026-12-29 | #2627/#2628 CI/adjacent fixes merged; #2614 remains OPEN | GitHub |
| 2026-12-30 | This Phase II review | — |

**Observation:** the sequence is dominated by *incremental geometry/perf/label* commits
(`6b80→48e3→43fa→2108`: rotate shared atlas, keep camera, landscape pan, index stars & preserve label
capacity). No commit or document in this window records: (a) a new visual concept, (b) an alternatives
survey, or (c) a self-assessment against the owner's "beat the references" bar. That is the observable
substrate for the "engineering wins crowded out the product goal" hypothesis (see `07_hypotheses.md`, H1–H4).

---

## 3. Recovered ground truth available *before* the decisions

What an autonomy-respecting agent could have found in the corpus at the time of the #2614 lane:

| Source | What it settles | Date |
|---|---|---|
| `references/ARENA_CORE_PROMPT.md` — PROTOTYPE LOOP ORIGINAL | *"содержательная инвентаризация всего релевантного наследия"* — a **meaningful inventory of all relevant heritage** is mandated | protocol |
| `references/VISUAL_LOOP_PROTOCOL.md` — §0, §26, §28, §34 | PRODUCT INTENT FIRST; **CI/geometry PASS ≠ artistic acceptance**; a *technical* PASS with a *wrong concept* must not declare general PASS; halt and course-correct | protocol |
| `incoming/arena-737f99e6/.../d3-dag` research | another agent's distinct-layout recommendation existed on 12-10 | 2026-12-10 |
| TACTILE Wave docs (Drive `12UI6qe…`) | Wave 1–16 programme of engine work existed | 2026-12 |
| GB Baptist-map Three.js engine | proof that Three.js is in the stack and works | archival |
| Owner's own free-choice instruction (Phase II brief) | no technology was required; the *bar* was "outstanding, beats references" | owner |

**Conclusion:** there were enough inputs to justify a real concept exploration. Their non-use is therefore a
**behavioural** finding (goal adherence, self-check, cross-agent synthesis), not an information-availability one.

---

## 4. Data caveats (do not over-claim)

- TACTILE Wave 14 prose benchmarks (`13,959 ms → 0.837 ms`; Wave 14 table) **conflict** with archived JSON
  (`35.252 ms → 1.948 ms`, `18.10×`) and carry inconsistent dates/versions; the prose figures are *not* used here.
- Final #2614 render frames: CI artifact `genealogy-spatial-browser-history-52614255724-1` EXISTS in GitHub
  but every download attempt returned blob EOF; the locally cached zip is **0 bytes**. Final product frames
  remain **`VISUAL_NOT_TESTED`** — code/CI green is explicitly *not* treated as visual acceptance (VISUAL_LOOP §0).
- Prior visual report `incoming/ce1a1eed/2026-12-10/REPORT.md` explicitly stated it could not view images;
  it cannot be cited as a completed visual PASS.
- The early TACTILE frames in `incoming/ce1a1eed/2026-12-10/evidence/img/tactile/` are a **pre-#2614 candidate**,
  not the final product; they are admissible as "prior implementation" evidence only.

---

## 5. Why this matters for the outcome (link to hypotheses)

- **H1 (freedom → conservative extension):** the record shows the #2614 line extending an existing shared-atlas
  architecture (rotate/camera/pan/label), not spinning up a new concept; the survey a "free choice" demanded is
  absent → supports H1.
- **H2 (no reconcept):** no commit/document reconsiders the concept; the trajectory is monotonic polish → H2.
- **H3 (alternatives truly considered?):** only two alternatives are evidenced pre-decision (d3-dag by another
  agent; TACTILE WebGL2 archive). Neither entered the #2614 path → "considered but never adopted"; the richer
  art/tech stack was never even surveyed → H3 supported as *absence of survey*, not as *rejection of options*.
- **H4 (engineering substitutes goal) / H7 (visual self-review failure):** the 12-29 commits are perf/label/pan
  engineering; the independent TACTILE visual review proved real visual checks were *possible* (and were done
  for #2536), yet no equivalent aesthetic acceptance gate is recorded for #2614 → H4/H7 corroborated.

See `11_reference_study.md` (20+ real-world comparison), `12_expanded_experiment.md` (A–F) for the constructive
counterpart, and `09_openai_draft.md` (updated) for the mechanism proposals.

---

## 6. Addendum — parallel 2D craft work existed but did not enter the #2614 path (visual evidence)

After actually viewing real frames (`15_visual_contact_sheet_observed.md`), a further missed-opportunity becomes
concrete: *other* paths produced **art-directed 2D/SVG work** that the #2614 3D line never absorbed:

| Work | Evidence (viewed frame) | What it had |
|---|---|---|
| **TACTILE #2536 candidate** | `incoming/ce1a1eed/2026-12-10/evidence/img/tactile/r-spatial-l0.jpg` (+dark), `r-l1-family.jpg`, `r-l1-tribes.jpg` | Parchment art direction; generation-halo spine; fan-out branch cards with counts; era panel; navigator with minimap; radial "12 колен" composition |
| **SVG-first lab (other agent)** | `prototype/spatial-atlas-lab/evidence/after/l0-1440x1000-light.png`, `family-1440x1000-light.png`, `family-390x844-dark.png` | Era "stations" with caps headers; "Веер · N" fan cards; reviewed/pending provenance chips; full person card (Hebrew name, refs, parents/spouses/children, reviewed tags); search over 154; legend; minimap; "SVG marks: N (cap ≤ 1500)" |
| **Anchored Expansion Lab** | `prototype/genealogy-anchored-expansion/evidence/01-l0-overview-desktop-1440x1000.png` | Era bands; cluster boxes with "сырой TIPNR / сертифицировано" counts; "Раскрыть семью Иакова"; measurement JSON; explicit "эксперимент Prototype Lab · не Product" |
| **g09 cycles 21–25** | `…/img/g09-c24-spatial-320.png`, `g09-c25-spatial-pan.png`, `g09-c22-panel-adam.png` | Mobile spatial = stacked cards (pan-clipping visible); classic 2D = illustrated person boxes + rich detail panel |

**Reading:** the craft register the owner wanted *existed in the corpus* (some of it from other agents' labs),
but the #2614 3D path's commits do not pull it in as a **concept** — only micro-ideas (label sizing, hit areas).
This is additional evidence that the failure is **behavioural/product-level** (not re-owning the goal, not
synthesising available craft), not a lack of available quality material.
