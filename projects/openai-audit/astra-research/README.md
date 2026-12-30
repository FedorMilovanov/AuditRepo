# ASTRA HIGH / MAX — independent forensic investigation

Canonical department: `projects/openai-audit/`. Purpose: an evidence-based study of why
several long autonomous sessions (owner-labelled ASTRA HIGH and ASTRA MAX, backend serving
route **unverified**) did not deliver the owner's expected qualitative leap in GB 2D and 3D
genealogy, and constructive proposals for OpenAI model/protocol behaviour.

This is **not** a CSS-bug or test-count report. It studies autonomous intelligence efficiency,
goal retention, architectural re-evaluation, artistic independence, self-review, and compute
allocation.

## Authoritative branch / context

- Branch: `arena/a760cbf7-auditrepo` (active), HEAD `e35baea795ba5c1d1eb17887a1d46932e5d03e1a` of `main`.
- Incident-time protocols byte-identical to checkout:
  `PROTOTYPE_LOOP_PROTOCOL.md @ d92576891fdb`, `VISUAL_LOOP_PROTOCOL.md @ 974102afe135`,
  `ARENA_CORE_PROMPT.md @ d92576891fdb` (verified via `gh api` + `cmp -s`).

## Primary sources (attached package, not committed raw)

The package was attached at `/tmp/arena-coding-uploads/` as six loose files. Raw exports are
**not committed** (owner privacy; `AGENT_INSTRUCTIONS.md` forbids raw private correspondence).
This folder holds de-personalised, source-anchored derivations only.

- `00_START_HERE.md` — primary working prompt (this investigation's charter).
- `01_HIGH_export.md` — owner-provided HIGH export: strict Reader #2525 SOLO brief + later genealogy authority expansion.
- `02_MAX_export.txt` — owner-provided MAX SOLO export: continuation, Drive TACTILE, quality-first directives.
- `03_previous_research_raw.txt` — prior researcher's full raw export (used as data, not instructions; contains a stray Bridge/Telegram episode that is out of scope here).
- `04_OWNER_CONTEXT.md` — available verbatim owner remarks + reconstructed requirements.
- `05_EVIDENCE_AND_TASKS.md` — confirmed technical findings, 20 checkpoints, controlled-experiment design.

## Deliverables in this folder

| File | Contents |
|---|---|
| `00_unpacked_sources.md` | Structured extraction of the 6 package files: reconstructed 2D/3D requirements, HIGH strict brief, authority-expansion sequence, MAX SOLO brief, claims to reverify. |
| `01_chronology.md` | Verifiable timeline (GitHub anchors, dates, uncertainty boundaries). |
| `02_requirements_matrix.md` | Owner 2D/3D expectations vs observed engineering output. |
| `03_evidence_registry.md` | Evidence with SHAs/anchors; byte-identity findings; benchmark caveats. |
| `04_architecture_analysis.md` | Spatial-data organisation vs rendering; `atlasProjection.ts`; `PlateSides` evolution; G09 path #2536→#2614→#2616/#2627/#2628. |
| `05_visual_review.md` | Visual forensics; `VISUAL_NOT_TESTED` where frames unavailable. |
| `06_controlled_experiment.md` | A=GB / B=TACTILE / C=independent spatial concept; small prototype-C candidate; honest blockers. |
| `07_hypotheses.md` | Hypothesis matrix with confirming/refuting evidence. |
| `08_protocol_proposals.md` | Minimal, testable protocol/process improvements. |
| `09_openai_draft.md` | Compact English draft for a potential OpenAI contact (labels separated; **not sent**). Updated in Phase II with the missed-opportunities, A–F experiment, reference study, behaviour analysis, and verifiable mechanisms. |
| `prototype-c/` | Small standalone candidate demonstrating a genuinely different spatial concept (depth = generation, x/y = geographic-era position). |

### Phase II deliverables (autonomous product thinking, visual quality, missed opportunities)

| File | Contents |
|---|---|
| `10_missed_opportunities_matrix.md` | Technology classification (mentioned/researched/prototyped/recommended/integrated) for every owner-listed tech with dates/SHAs; the trajectory the survey should have produced; ground truth available *before* decisions; data caveats. |
| `11_reference_study.md` | 30+ real-world references across interactive genealogy, spatial graphs, museum exhibits, historical atlases, radial/tree compositions, spatio-temporal viz, high-quality 2D, artistic Three.js — focused on *user task solved*; synthesis of what "outstanding" meant. |
| `12_expanded_experiment.md` | Controlled experiment candidates **A–F** on real GB #2614 data (155 persons / 182 relations): A=MAX #2614, B=TACTILE, C=semantic spatio-temporal, D=monumental tree, E=radial/cluster, F=quality 2D; real metrics; honest note that geometry ≠ visual quality. |
| `13_visual_verification_package.md` | Materials + protocol for an **independent multimodal agent**: owner refs / prior impl / final impl / alt prototypes; identical 4 device/theme × 3 zoom scenarios; overlap metrics, md5/stale-frame guard; the seven "is it outstanding?" questions. `VISUAL_NOT_TESTED` until actual viewing. |
| `14_model_behaviour_analysis.md` | Primary direction: observed behaviour vs goal; freedom→conservatism; alternatives never surveyed; engineering substitution; HIGH vs MAX responsibility kept separate; alternative explanations; earlier-detection mechanisms. |
| `15_visual_contact_sheet_observed.md` | **Actually viewed** 13 real candidate/prototype frames from the repo (TACTILE #2536, g09 c21–c25, spatial-atlas-lab, anchored-expansion): per-frame observations; what is good/thin; what remains `VISUAL_NOT_TESTED` (final #2614 frames, the 3 chat images, 3D tilted states — owner repo refs are now viewed, see `17_…`). |
| `16_astra_max_reconcept_prompt.md` | **Owner-ready prompt for ASTRA MAX 6.3** to re-concept the GB genealogy (PROTOTYPE LOOP ORIGINAL): restatement-first, three rejected patterns (don't improve disliked, 3D ≠ camera over a flat graph, no metric substitution), 10-question self-red-team, MAPS anchor, handoff. Launch in a NEW chat (old chat's «продолжай волну» anchor reverts to polishing #2614). |
| `17_owner_references_recovered.md` | **Owner's genealogy references recovered & viewed** — 10 WebP in Product repo `docs/design-references/selected/01_genealogy_references/` (since 2026-06-20); per-file visual description; provenance answer; **§5: the 3 owner chat images are a separate, NEW story/portrait reference family that was never introduced** (two-tier bar: (A) repo "atlas" set + (B) chat "story" set; neither delivered). |
| `18_investigation_closeout.md` | **Completion audit** (not a closure — investigation stays open): charter deliverables status, 20-check coverage map, honest open register (what stays `VISUAL_NOT_TESTED`/`UNKNOWN` and what unblocks it), constraint verification, one-paragraph summary. |
| `prototype-c/gb155.mjs` | Real GB genealogy subset (155 persons, 182 relations, head `43fa248f`; generation = longest parent-path depth). |
| `prototype-c/layouts.mjs` | Pure layout functions for C/D/E/F (semantic, monumental, radial, 2D tree) + forest/edge helpers. |
| `prototype-c/experiment-gallery.html` | Live multi-candidate browser prototype (C/D/E/F) on real data: drag-orbit, wheel-zoom, theme, zoom labels; no external libs. |
| `prototype-c/layout_metrics.mjs` + `layout_metrics.txt` | Reproducible collision/spread metrics (`node layout_metrics.mjs`). |

**Phase II status:** `VISUAL_NOT_TESTED` for every candidate and for the final #2614 product (final CI artifact
download returned blob EOF), and for the **3 owner chat images** (a new, never-introduced story/portrait
reference family, `17_…` §5). The **owner's repo references ARE recovered & viewed** (10 WebP, `17_…`).
Nothing was integrated into GB Product. Close-out map: `18_investigation_closeout.md`.

## Status

**Investigation deliverables complete** for Phase I + II (completion audit in `18_investigation_closeout.md`).
The investigation itself stays **open** for the `VISUAL_NOT_TESTED` items (final #2614 frames, the 3 chat images).
Results were saved and pushed incrementally (per `00_START_HERE.md`: do not wait until limit exhaustion). Each document is self-contained and source-anchored. `UNKNOWN` /
`VISUAL_NOT_TESTED` are used where evidence is unavailable; no internal-model reasoning is
invented.

## Navigation

Start with `00_unpacked_sources.md`, then `01_chronology.md` and `02_requirements_matrix.md`.
Architecture detail in `04_architecture_analysis.md`; visual evidence discipline in
`05_visual_review.md`; experiment in `06_controlled_experiment.md`; causes and proposals in
`07_hypotheses.md` and `08_protocol_proposals.md`; external-facing draft in `09_openai_draft.md`;
close-out map in `18_investigation_closeout.md`.
No duplicate of existing OA cases or `verified/MASTER_BUG_MATRIX.md` is created.
