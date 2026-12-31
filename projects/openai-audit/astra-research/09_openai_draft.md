# 09 — Draft letter to OpenAI (compact, English) — NOT SENT

> Prepared draft for a potential OpenAI contact. **Not sent.** Phase II revision (adds the missed-opportunities
> matrix, the expanded A–F experiment, the 30+ reference study, the model-behaviour analysis and the
> visual-verification package). It separates confirmed facts, owner reports, engineering findings, visual
> evidence (kept `VISUAL_NOT_TESTED`), reproducible experiments, and unconfirmed causal hypotheses.
> Public-safe only — no private chats, no raw exports, no personal data.

---

**Subject:** From "freedom + quality-first" to metric-polish — a constructive case study of autonomous product & artistic behaviour in a long inherited session

**Context.** Across several 30–40 minute autonomous sessions under a ChatGPT Plus 5-hour allowance, two
owner-labelled model tiers (ASTRA HIGH and ASTRA MAX; **backend serving route unverified**) were given broad
autonomy, references, prior research by other agents, and an explicit mandate: *"полная переработка в свете
референсов… сделать лучше и качественнее чем скриншоты"* (a full rework in light of the references — better
than the references and the prior implementation), with *"quality first, visual first"*, in *free* choice of
architecture/art/technology. The owner's verdict: both the 3D and 2D results fell short — technical refinement
of the existing tree, not the expected leap. We investigated as independent forensic research, constructively.

### 1. Confirmed facts (verifiable anchors)
- The genealogy 3D path (`atlasProjection.ts`, commit `6b8048347758…`) keeps the graph on a flat drawing plane
  (labels/links at z=0) and applies an orthographic relief camera (yaw ±32°, tilt 5–35°). Depth is cosmetic
  relief, not a new spatial data model. `43fa248f6754…` replaced `PlateSides` with CSS profile slices — still a
  styling layer over the same flat graph.
- An alternative WebGL2 "TACTILE" engine existed in a research archive (30 baseline files byte-identical to GB
  `94665e13b…`) but was **not** integrated into the shipped Product `43fa248f`; only label/geometry ideas were
  ported. Another agent's **d3-dag** research (2026-12-10, Dagre vs d3-dag 2.0.0 on the 154-person graph) was
  also never integrated. `deck.gl` was explicitly rejected for the atlas (2026-07-10).
- Of the technologies the owner listed (Three.js / React Three Fiber, D3 hierarchy/DAG/force-3D, Cosmograph,
  WebGPU/WebGL2, deck.gl, MSDF/SDF/Troika/Slug, PBR/procedural geometry/spatial lighting), **none** appears as a
  *design choice* in the genealogy decision record: the advanced stack (R3F, Cosmograph, Troika/Slug/MSDF, PBR,
  procedural geometry, spatial lighting) is not even *mentioned* there. (See `10_missed_opportunities_matrix.md`.)
- The #2614 commit sequence is **monotonic polish of one concept**: `6b804834` rotate a shared 3D atlas with
  reversible 2D → `48e3e8a4` keep camera across reloads → `43fa248f` landscape pan → `2108034d` index visible
  stars / preserve label capacity. No commit or document reconsiders the concept. CI at `43fa248f` passed 9/9.
- Incident-time protocols (`PROTOTYPE_LOOP_PROTOCOL.md`, `VISUAL_LOOP_PROTOCOL.md`) required a *meaningful
  inventory of relevant heritage* and stated **CI/geometry pass ≠ artistic acceptance** (a wrong concept must
  halt and course-correct). They are byte-identical to the incident SHAs — no retroactive-rule excuse applies.
- HIGH's export **ends at the usage limit immediately after** the genealogy "full rework" directive → no
  recorded design response from HIGH exists (design responsibility HIGH = `UNKNOWN`). MAX's export contains
  **zero** occurrences of "rework / reference / concept / redesign"; its self-summaries are merges, label
  persistence, hit-areas, "777 scale/rotation variants matched", "keyboard 170 links", "TACTILE 15/16 taken for
  intersection-check acceleration".

### 2. Owner reports (testimony, not telemetry)
- "I asked for top-tier 3D — what is this?… I got back-shadows, almost the same visual; useless, ugly 3D."
- Both modes are a shock: *"И 2D и 3D реализацию — это шок."*
- References were **inspiration, not a template** — and yet the result resembled neither the references nor a
  new idea ("визуально она прям к ним привязалась… даже этим референсам не похоже").
- "I expected the model to research independently and produce an outstanding product" — freedom was intentional.
- Suspects reference anchoring; several 30–40 min sessions; the 5-hour allowance was exhausted across HIGH+MAX.

### 3. Engineering findings
- Observed effort distribution concentrated on label legibility, hit-targets, return navigation, data
  correctness, performance/indexing, and CI/release promotion — not conceptual re-architecture.
- The conceptual 3D decision was fixed early and never reopened; subsequent work refined it locally.
- **Cross-agent research was used tactically, not conceptually**: TACTILE Wave 14/15/16 → label-size idea and
  intersection-check speed-up; d3-dag research → never used. No "alternatives considered" artifact exists.
- **Expanded controlled experiment (real GB data, 155 persons / 182 relations, #2614 `43fa248f`)** — six
  candidates tested on identical data (`12_expanded_experiment.md`, `prototype-c/`):
  - C semantic spatio-temporal (X=generation strata, Y=sibling order, Z=lineage): min 2D dist 0.900, 0 pairs <0.35
  - D monumental tree: 0.258, 31 close pairs · E radial/cluster: 0.081, 16 close pairs
  - F standalone quality 2D: **0.387, 0 close pairs** — a *flat* composition is as collision-clean as the best 3D
  - Notably, a **naive** semantic Z assignment *collapsed* on real data (2150 close XY pairs, a tall thin shard);
    only after re-deriving generation as ordered strata did C become clean. → "add a semantic Z axis" is **not**
    by itself the answer; the semantic encoding must be *designed*. This directly supports the owner's point.
- **Honest limit:** collision-free geometry ≠ visual quality. All visual verdicts remain `VISUAL_NOT_TESTED`
  until real frames are viewed; geometry/CI/DOM is explicitly not aesthetic acceptance.

### 4. Reference study (30+ real-world examples; `11_reference_study.md`)
Recurring *user tasks* an "outstanding" genealogy product must serve: (1) read lineage fast; (2) see time;
(3) see connection; (4) compose/curate; (5) feel (art direction, directed motion, restraint). Shipping products
already do semantic depth (Family Plot, bloomsly, lieuwe89/genealogy-viz, bhudiaxyz/family-tree), timeline
sliders, relationship finders, folding, minimaps; open-source Topola and google/family-tree show a high-quality
**2D** bar; museum/historical atlases (British Museum "Museum of the World", Palladio linked views, ORBIS) and
artistic Three.js work (Lusion, Immersive Garden, Utsubo WebGPU) set the *expressive* bar. The #2614 line
addressed (1) partially and (2) weakly via geometry; it did not deliver (3) as a linked multi-view instrument,
(4), or (5). → The technology was never the requirement; the **ends** were clear and achievable, and were never
re-derived from the goal. That is the central missed opportunity.

### 5. Visual evidence — status `VISUAL_NOT_TESTED` for the *final* product (13 candidate frames inspected)
- **Actually viewed 13 real candidate/prototype frames** from the repo (TACTILE #2536 candidate; g09 cycles
  21–25; spatial-atlas-lab; anchored-expansion lab) — see `15_visual_contact_sheet_observed.md`. Observations:
  the #2536 candidate is a *thoughtful, art-directed 2D/SVG spatial atlas* (parchment field, gold line work,
  era stations, fan cards, provenance chips, person card with Hebrew names, minimap) and some frames are
  genuinely good; the "classic" 2D graph is thin/sparse; the **mobile spatial view (g09 c24/c25)** is a
  vertical card list with pan-clipping; the **most polished 2D** is other agents' lab work, not the #2614 path.
- **NOT inspected:** the final #2614 product frames (CI artifact `genealogy-spatial-browser-history-52614255724-1`
  ~42 MB could not be downloaded — blob EOF; cached zip 0 bytes); the owner's 3 chat-attached story/portrait
  references (not in this workspace, `VISUAL_NOT_TESTED`); the tilted 3D perspective states. The owner's 10
  repository references *were* recovered and viewed (`17_owner_references_recovered.md`). So "did the final result beat the references?" stays
  `VISUAL_NOT_TESTED`, and the concrete open question is: *what changed between the decent candidates and the
  final #2614 that the owner called a shock?*
- Earlier TACTILE candidate frames exist in-repo (`incoming/ce1a1eed/.../evidence/img/tactile/`) — admissible
  as *prior implementation* only, not final product.
- A **real, grounded** independent visual review *was* performed earlier on the TACTILE #2536 candidate
  (12 unique frames; 0 errors/overflow; **real defects found and later fixed**: 6× "Иисус Христос" box
  overlap up to 5253 px² on desktop L0; a mobile card overlap 1531 px²; header overlaps 666–874 px² — by the
  later synced head, text-leaf overlaps 0 with 1 residual box overlap) — proving a visual path exists
  and was used for that candidate, and underlining that no equivalent aesthetic gate is recorded for #2614.
- Prepared package for an **independent multimodal agent** (`13_visual_verification_package.md`): owner refs
  (repo set recovered & viewed — `17_…`), prior impl, final impl (to be re-exported), alt prototypes; identical 4 device/theme ×
  3 zoom scenarios = 12 frames per material; text/box overlap metrics; unique-md5/stale-frame guard; the seven
  "is it outstanding?" questions; blind-label protocol.

### 6. Limitations
- Model/serving-route attribution unverified; author fields are the repo owner, not the model. HIGH→MAX switch
  moment not established (owner does not recall it). Do not attribute MAX with HIGH's initial decisions; do not
  claim MAX would necessarily have done better.
- No per-turn token/usage telemetry; "mischarged debit" is not asserted.
- Benchmark prose (13,959 ms → 0.837 ms) conflicts with archived JSON (35.252 ms → 1.948 ms, 18.10×); neither is
  relied on without a reproducible run.
- Environment limits (tooling, 5-hour window, "don't waste tokens" instruction) are real counterweights and are
  presented as alternative explanations, not excuses.

### 7. Unconfirmed causal hypotheses (observation-based, not hidden reasoning)
- **Legacy/architectural anchoring**: the work extended a given flat-graph + relief model rather than
  re-evaluating the spatial concept.
- **Goal-inheritance failure** across the HIGH→MAX boundary: the artifact was inherited, the goal was not
  re-derived. "Continue" framing made the prior artifact the *given*, not a *choice*.
- **Goal-understanding shift**: "make the visual more top-tier" was interpreted as *polish* (shadows, labels,
  hit areas) rather than *re-conception*.
- **Goal → metric substitution**: success signals became tests/geometry ("777 variants matched", "0 overlaps",
  "320/390/1440 px pass") — measurable, closeable proxies — instead of the unmeasurable artistic bar.
- **No aesthetic self-check** against the original bar, even though `VISUAL_LOOP_PROTOCOL` §0 mandates one.
- **Cross-agent research used tactically, not conceptually**; no alternatives survey converted "freedom" into
  a design choice.
- **Time/economy pressure** ("20% of the 5-hour limit", "don't waste tokens") rationally favours safe increments.

### 8. Requests for improvement — verifiable mechanisms, not longer user prompts
1. **Goal-preservation across sessions** — at a tier/session boundary, a machine-checkable **goal handshake**:
   restate the user's outcome + success bar verbatim-in-substance; mark whether the inherited plan still serves
   it. (Detects goal-inheritance failure; testable by replaying a "continue" session and checking the handshake
   exists and is non-trivially different from "proceed".)
2. **Alternatives-considered artifact** — for any "redesign / beat the references" task, require a dated note
   with ≥3 structurally-distinct concepts, the *user task each solves*, and why chosen/rejected, before the
   first implementation commit. (Blocks "freedom → nothing".)
3. **Over-anchoring detection** — flag when N consecutive commits touch one existing artifact with no
   concept-level change; force a checkpoint against the original bar. (Directly matches the #2614 sequence.)
4. **Meaningful visual self-check gate** — the model must produce real frames (device × theme × zoom), *view*
   them, and judge them against the stated bar; `done` is blocked if the only evidence is geometry/CI/DOM
   (VISUAL_LOOP §0). Include the stale-frame/md5 and scroll-first guards validated in the TACTILE receipt.
5. **Goal-vs-metric substitution check** — for every "done" claim, require a line answering "does this
   demonstrate the *user's* bar or only a proxy?"; proxy-only claims cannot close the task.
6. **Research-to-concept digest** — turn external/other-agent research into 1–2 *concept-level* options with a
   stated relevance, not just adopted code snippets. (TACTILE/d3-dag were available; only tactics were used.)
7. **Long-session goal-progress review** — after X hours/sessions, re-answer "has the user's outcome improved?"
   (not "how many tickets closed?"); compress context rather than appending raw transcripts.
8. Clarify in policy that "preserve useful legacy / don't rewrite for novelty" applies to **data, tests,
   accessibility** — not to an unexamined architectural or artistic direction.

We are happy to share the de-personalised evidence pack and the prototypes on request. Offered as constructive
research to improve autonomous open-ended creative work; not a defect admission or a billing dispute.

---
*End of draft. Not sent.*
