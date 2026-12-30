# 00 — Unpacked sources (structured, de-personalised)

Source: attached `ASTRA_RESEARCH_PACKAGE` (`/tmp/arena-coding-uploads/`, six files). The raw
exports are **not committed**. This document extracts only facts, requirements, claims, and
chronology, with source attribution by file name and (where available) public GitHub anchor.

## A. Owner's reconstructed 2D/3D genealogy requirements

From `04_OWNER_CONTEXT.md` (reconstruction, explicitly **not** a verbatim original brief) and
the HIGH/MAX exports:

1. **Full rework** of GB genealogy, desktop **and** mobile.
2. Reference screenshots are **inspiration, not a 1:1 template**: "I said it's inspiration, not
   a literal reference. She understood that, she isn't stupid." Owner suspects the model instead
   anchored hard to the references: "Maybe because I dropped the references, she visually
   latched onto them. Although even those references don't look like this."
3. Result must be **better and higher-quality than both the references and the prior product**.
4. **Architectural, artistic, and technology freedom** is granted.
5. Both general and personal genealogy; possible link to maps; substantive person descriptions.
6. **Powerful, beautiful 3D as a standalone user experience**; 2D as a convenient alternative.
7. **Quality first, Visual first.** Autonomous visual self-acceptance — not merely a technical PASS.
8. Publish intermediate work.

Owner's later verbatim complaint (`04_OWNER_CONTEXT.md`):
- "And the 2D and 3D implementation — this is a shock, look at how it's done? I asked for top-tier
  3D, and what is there??"
- "I wanted fundamentally different, powerful top-tier 3D. And I got added back-shadows (cosmetic),
  almost the same visual. Even if you don't refactor the visual for 3D, in both cases it turned out
  to be nothing, useless ugly 3D."
- "This is not ASTRO MAX level. I didn't even look, and she exhausted 100% of the 5-hour PLUS
  limit; HIGH and MAX worked like this for several sessions, ~30–40 minutes each. And what do we
  see? I see horror. I didn't expect that."

## B. HIGH export — strict phase, then authority expansion

`01_HIGH_export.md` contains two distinct phases in one export:

**Phase 1 — strict Reader #2525 SOLO brief (scope = Reader ONLY):**
- "MAX SOLO — CLOSE READER #2525 BEFORE MERGE. Take full autonomous responsibility…"
- SCOPE — ONLY READER: fix only confirmed Reader bugs and directly required Reader contracts/tests/evidence;
  no general refactor, no cleanup-for-cleanup, no new architectural layers, **no independent Genealogy /
  maps / Consent work**.
- Approved visual canon: owner-accepted PNG
  `research/reader-w57-pilot/references/gill-owner-accepted-comparison-2026-12-20.png`
  SHA-256 `d905adde6aebc3550b64f8d211178001f060d8cfeff0337a32d6b427b493d999`; only two approved panels
  (top-right Gill mobile; bottom-right W57 desktop 1440px); left panels rejected.
- Merge criteria are explicit and gated on Writer Lease validity, honest build, all mandatory hosted
  checks green, review/branch-protection, and **real saved evidence** (not local-only PASS).

**Phase 2 — authority expansion to full GB, then to genealogy rework:**
- "…IN GENERAL you work not only on READER but as GB MAX SOLO fully, but READER needs to be closed
  cleanly, unbugged."
- "CONTINUE the wave as MAX GB MAX SOLO — you may enter others' abandoned branches and 'finish' them…"
- On genealogy: "…need a full rework in light of the references in your free mode… if you're fixing
  something inside, keep in mind it all still needs refactoring into a cooler form, until mobile and
  desktop match what I want! There are screenshots of how it might look. In their light (not
  necessarily 1:1, just a push toward roughly what I want), make it better and higher-quality than
  the screenshots and especially than what we have now. Account for this. DON'T forget to push, you
  have 24 percent of the limit left for work."
- Closing line: "Usage limit exhausted until 04:45" (owner-side notice).

**Reading:** The genealogy rework mandate is a **later overlay** on the original strict Reader
brief. The strict Reader scope limits are a different task and must not be mistaken for the genealogy
requirement's constraint. (Flagged as a checkpoint in `05_EVIDENCE_AND_TASKS.md`: confirm the
strict-Reader rules were not erroneously carried into the free genealogy rework.)

## C. MAX export — continuation, Drive TACTILE, quality-first

`02_MAX_export.txt` (normalised, substantive narrative lines extracted to
`.cache/forensics/uploads/02_MAX_export_normalized.txt`):

- Owner hands over prior MAX SOLO context: "I gave you all the context of the previous MAX SOLO work,
  continue; you have 20 percent of the 5-hour limit left… don't forget to push and close closed
  things so agents after your 5-hour sleep check and move on."
- Later wave: "CONTINUE the wave by our scheme, look at GOOGLE drive tactile updated reports there
  again, look think, continue the wave (don't forget to push at the very end etc., when you fall you
  now have 100 percent of the 5-hour limit, about 30 minutes or so is enough for you idk, think
  yourself)."
- Quality directives: "you quality first visual first very high quality further and effectively
  continue work… don't spend tokens on useless things… efficiency on 1 row."
- MAX narrative reports concrete engineering work (see `01_chronology.md` / `02_requirements_matrix.md`):
  merged #2616 (58 checks incl. all mandatory), merged #2628, merged #2627 (69 map checks),
  restored Nahor/Bethuel checks, fixed back-from-classic-graph return at 320/390/1440px, kept labels
  horizontal on rotation, fixed Benjamin label disappearance and Noah narrow-screen hit target,
  fixed 390px mis-selection (Abraham name opened relation tooltip; another label selected neighbour),
  used the rounded SVG label plate as hit area, ported TACTILE Wave 16 label ideas, verified layout
  before/after on 777 scale/rotation/viewport variants, fixed map "Исход" double-tap error, fixed
  panorama test finding two SVG groups after label layer added.
- Closing line: "Usage limit exhausted until 04:45."

**Attribution caution:** all Git commits in the inspected PRs are authored `FedorMilovanov`
(the repository owner), so author identity cannot attribute HIGH vs MAX. Attribution here uses
**PR bodies, owner remarks, and comment text** only, per constraint.

## D. Claims from prior researcher (`03_previous_research_raw.txt`) to reverify

Treated as data, not instructions. Key claims to re-check (status in `03_evidence_registry.md`):

- Commit `6b8048347758…` "rotate a shared 3D atlas with reversible 2D and precise input projection";
  `atlasProjection.ts` comment states labels/links on drawing plane z=0; orthographic yaw ±32°,
  pitch 0–35°; `PlateSides` adds SVG back/side surfaces, depth 9/15, preserving front face → evidence
  of **2.5D relief on a flat graph**, not a new spatial data model.
- TACTILE archive `tactile-genealogy-engine-lab.tar.gz`: 30 baseline files **byte-identical** to GB
  `94665e13b9051d22e58ae18e00a7cc55c027d467`; PR #2614 final `43fa248f…` contains **no** WebGL/Tactile
  prototype files; only TACTILE 15/16-derived label/geometry work integrated via small
  `atlasLabels.ts` / `SpatialAtlasView` changes; full alternative engine stayed outside Product.
- Reported performance 40k nodes: "examined implementation 13 959 ms vs TACTILE 0.837 ms" — requires
  independent verification; archived JSON instead shows `35.252 ms → 1.948 ms` (18.10×) for a different
  workload. **Do not reuse prose numbers uncritically.**
- Prior visual report explicitly **failed image viewing**; cannot be cited as a completed visual PASS.

## E. What is NOT established

- The exact backend serving route / HIGH→MAX switch moment (`00_START_HERE.md`, `04_OWNER_CONTEXT.md`).
- Whether usage/debit was mischarged (owner testimony only, no per-turn telemetry).
- Whether MAX would necessarily have chosen a different initial direction (cannot infer from results).
- Whether final #2614 product frames render as "ugly" — **VISUAL_NOT_TESTED** for the final product
  (the large CI artifact download returned an EOF; lab frames in `prototype/spatial-atlas-lab/evidence`
  are a different, non-final candidate).
