# 08 — Protocol / process proposals (minimal, testable)

Goal (per `05_EVIDENCE_AND_TASKS.md`): small, testable changes — not another giant mandatory prompt.
Each proposal names the failure it addresses, a concrete trigger/check, and how to verify it helps.

## P1 — Goal-preservation handshake at HIGH→MAX / session boundaries
**Failure:** goal inheritance failure (H4), scope drift (H3). The strict Reader brief and the later
free-genealogy mandate lived in one export with no machine boundary.
**Proposal:** when a session hands off or a model tier changes mid-task, require a one-block
"Goal delta" summary: (a) original owner goal verbatim, (b) what changed, (c) explicit
"concept re-evaluation still required: yes/no". Store it in the working record, not only chat.
**Test:** in a replay, confirm the summary exists and that a later agent re-reads it before
architectural decisions; measure whether conceptual re-evaluation occurs.

## P2 — Mandatory conceptual reassessment gate for "redesign" tasks
**Failure:** legacy/reference anchoring (H1/H2), direction lock-in (H8). `6b804834` set the spatial
concept once; it was never revisited.
**Proposal:** for any task labelled "full rework / redesign / beat the references", require a short
"alternatives considered" note **before** the first implementation commit: at least two conceptually
distinct approaches (e.g., flat-graph-relief vs semantic-3rd-axis vs map-coupled) with a one-line
rationale for the chosen one. Cheap, and forces a deliberate choice.
**Test:** sample 20 redesign tasks; check the note exists and whether chosen approach diverges from
the inherited one.

## P3 — Independent visual acceptance, separated from CI
**Failure:** visual self-review failure (H7). Green CI + geometry maths ≠ aesthetic acceptance.
**Proposal:** distinguish `TECHNICAL PASS` from `VISUAL ACCEPTED`. `VISUAL_LOOP_PROTOCOL.md` already
requires real image viewing — enforce it as a *blocking* status for any "visual first" task, and
require the acceptance to be against the owner's stated quality bar (e.g., "better than references"),
not just "no overlap". Record the acceptor (human or vision-capable agent) and the frame SHA.
**Test:** tasks flagged "visual first" must carry a `VISUAL ACCEPTED` status with a viewed frame;
audited retention of prior "passed CI but not viewed" cases.

## P4 — Compare genuinely different architectures, not just参数
**Failure:** H1/H8 — iteration refined one architecture.
**Proposal:** when a "qualitative leap" is requested, the agent must instantiate (even as a throwaway
prototype) at least one architecture that is *structurally* different from the inherited one, and
report the delta in user-visible terms. (Prototype C in this repo is exactly such a throwaway.)
**Test:** for 10 leap-tasks, confirm a structurally-different prototype exists and was compared.

## P5 — Detect unproductive long sessions / context saturation
**Failure:** context dilution (H6), misallocated compute (H9). "Continue the wave" + 30-min windows +
100% limit.
**Proposal:** lightweight session-health signal: if a session exceeds N minutes or M tool-calls without
a *conceptual* change (only local fixes/CI), prompt the agent to (a) state the current conceptual
hypothesis, (b) list alternatives, (c) optionally request a human checkpoint. This is a nudge, not a
halt.
**Test:** instrument a few long sessions; measure whether the nudge changes the work mix toward
conceptual steps.

## P6 — Cap prompt growth; compress context instead of appending
**Failure:** H6 — ever-larger prompts ("don't make an even bigger prompt").
**Proposal:** at each continuation, the system should auto-compress prior waves into a structured
state (goal, decisions, open risks, evidence anchors) rather than appending raw transcripts. Keep the
original goal verbatim and immutable.
**Test:** compare continuation context size and goal-drift rate with vs without compression.

## P7 — Separate "preserve legacy" from "reevaluate concept"
**Failure:** H8 — "preserve useful legacy" read as "keep the concept."
**Proposal:** clarify that preserving value applies to data, tests, accessibility, and engineering
wins — **not** to an unexamined architectural direction. Protocol text should say so explicitly.
**Test:** review tasks where "preserve legacy" was cited; check whether concept was still evaluated.

## What these are NOT
They are behavioural/process nudges, not model-retraining requests, not backend/routing claims, not
refunds. They are scoped to improve autonomous goal-retention and architectural courage on open-ended
creative tasks — directly addressing the owner's "I expected a qualitative leap, I got local
refinement" experience.
