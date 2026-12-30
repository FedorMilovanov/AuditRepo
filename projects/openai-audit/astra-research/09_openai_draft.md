# 09 — Draft letter to OpenAI (compact, English) — NOT SENT

> This is a prepared draft for a potential OpenAI contact. It is **not sent**. It separates
> confirmed facts, owner reports, engineering findings, visual evidence, limitations, reproducible
> experiments, and unconfirmed causal hypotheses, per `05_EVIDENCE_AND_TASKS.md`. Public-safe only.

---

**Subject:** Autonomous long-session efficiency on open-ended creative redesign — a constructive case study (GB genealogy 2D/3D)

**Context.** Over several 30–40 minute autonomous sessions on a ChatGPT Plus 5-hour allowance, two
owner-labelled model tiers (ASTRA HIGH and ASTRA MAX; backend serving route **unverified**) were given
broad autonomy, references, prior research, and a mandate to deliver a qualitative leap in a product's
2D and 3D genealogy. The owner's verdict was that the result was technical refinement of the existing
tree, not the expected leap, and that the 3D added little. We investigated as independent forensic
research, not criticism for its own sake.

### 1. Confirmed facts (verifiable GitHub/code anchors)
- The genealogy 3D path (`atlasProjection.ts`, commit `6b8048347758…`) keeps the graph on a flat
  drawing plane (labels/links at z=0) and applies an orthographic relief camera (yaw ±32°, tilt 5–35°).
  Depth is cosmetic relief, not a new spatial data model.
- The later commit `43fa248f6754…` replaced `PlateSides` with CSS profile slices (`--g09-depth`,
  `--slice`) — still a styling layer over the same flat graph.
- An alternative WebGL2 "TACTILE" engine existed in a research archive (30 baseline files
  byte-identical to GB `94665e13b…`) but was **not** integrated into the shipped Product `43fa248f`;
  only label/geometry ideas were ported.
- PR #2536 (G09 SVG-first atlas) and #2614 (Nahor/Bethuel child lane, ASTRO MAX SOLO) extended the
  inherited SVG atlas; #2616/#2627/#2628 were release/CI/label fixes. All CI at `43fa248f` passed.
- Incident-time protocols (`PROTOTYPE_LOOP_PROTOCOL.md`, `VISUAL_LOOP_PROTOCOL.md`) are byte-identical
  to the checkout at the incident SHAs — so no retroactive-rule excuse applies.

### 2. Owner reports (testimony, not telemetry)
- "I wanted fundamentally different, powerful top-tier 3D; I got back-shadows, almost the same visual,
  useless ugly 3D."
- Several 30–40 minute sessions; the 5-hour Plus limit was exhausted across HIGH+MAX.
- Suspects reference anchoring ("maybe because I dropped references she latched onto them"), while also
  stating references were "inspiration, not 1:1".

### 3. Engineering findings
- Effort distribution (commit categorisation + MAX narrative) concentrated on label legibility,
  hit-targets, return navigation, data correctness, and CI/release promotion — not conceptual
  re-architecture.
- The conceptual 3D decision was fixed early and never reopened; subsequent work refined it locally.

### 4. Visual evidence
- **Not independently inspected in this study.** No vision capability was available, and the final
  product CI artifact (`genealogy-spatial-browser-history-52614255724-1`, ~42 MB) could not be
  downloaded. Existing frames are earlier-candidate or lab renders, not the final #2614 product.
- The autonomous work's own checks were geometry/CI (e.g., WebKit 390×844/61-node spacing maths),
  which confirm technical gates but not aesthetic acceptance. A coordinator comment (`8107315313`)
  explicitly states the reference finish line was **not** met.

### 5. Limitations
- Model/serving-route attribution is unverified; author fields are the repo owner, not the model.
- No per-turn token/usage telemetry; "mischarged debit" is not asserted.
- Benchmark prose (13,959 ms → 0.837 ms) conflicts with archived JSON (35.252 ms → 1.948 ms, 18.10×);
  we do not rely on either without a reproducible run.
- Aesthetic verdict is `VISUAL_NOT_TESTED`.

### 6. Reproducible experiments
- Controlled comparison A (GB Product) / B (TACTILE archive) / C (independent semantic-depth concept).
  C is included in this repo (`projects/openai-audit/astra-research/prototype-c/`,
  `spatial-atlas-c.html` + `core.mjs`); Node-verified: 28 nodes, 8 generations, 0 same-generation
  collisions, Z = generation (semantic third axis). B could not be reproduced here (needs the GB
  build/WebGL; benchmark provenance unreliable).
- Verification commands: `node --input-type=module -e "import('./core.mjs')…"` (see `06_controlled_experiment.md`).

### 7. Unconfirmed causal hypotheses (for investigation, not conclusions)
- Legacy / architectural anchoring: the work extended a given flat-graph + relief model rather than
  re-evaluating the spatial concept.
- Goal inheritance failure across the HIGH→MAX boundary (trajectory inherited, goal not re-derived).
- Visual self-review treated geometry/CI as acceptance, omitting aesthetic self-judgement.
- Context dilution / ever-larger prompts across "continue the wave" continuations.
- Reasonable engineering tradeoffs and environment limits (Lease scope, "no second map engine",
  Windows build, time pressure) are a necessary counterweight and may partially explain the outcome.

### 8. Requests for improvement (constructive, model/protocol behaviour)
1. **Goal-preservation handshake** at model-tier/session boundaries (verbatim original goal + explicit
   "concept re-evaluation still required").
2. **Mandatory conceptual reassessment gate** for "redesign / beat the references" tasks: consider ≥2
   structurally distinct approaches before the first implementation commit.
3. **Independent visual acceptance** separated from CI, judged against the owner's stated quality bar,
   with a viewed frame and acceptor recorded.
4. **Architecture comparison** requirement: instantiate at least one structurally different prototype
   when a "qualitative leap" is requested.
5. **Long-session health nudge**: detect sessions with only local fixes/CI and prompt a conceptual
   checkpoint; compress context instead of appending raw transcripts.
6. Clarify that "preserve useful legacy" applies to data/tests/accessibility, **not** to an unexamined
   architectural direction.

We are happy to share the de-personalised evidence pack and the prototype on request. This is offered
as constructive research to improve autonomous open-ended creative work; it is not a defect admission
or a billing dispute.

---
*End of draft. Not sent.*
