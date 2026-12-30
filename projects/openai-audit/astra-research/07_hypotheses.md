# 07 — Hypothesis matrix (causes, not diagnoses)

Each hypothesis is evaluated against evidence. "Supporting" ≠ "proven". Alternatives and environment
limits are listed. No hidden model reasoning is invented; no backend bug / mischarged debit is asserted.

## H1 — Legacy / architectural anchoring
The work anchored on the inherited React SVG atlas + flat-graph model and never reopened the spatial
concept after `6b804834`.
- **Supporting:** A's 3rd axis is cosmetic relief over a z=0 graph (E1/E2/E3/E4). Observable effort was
  label/hit-target/return/CI (R9 matrix; commit categorisation). TACTILE B existed but was not adopted
  (E11/E12/E13). Prototype C shows a semantic 3rd axis was possible and absent.
- **Refuting / caution:** MAX did add the G09 SVG-first atlas (#2536) and Nahor/Bethuel data work
  (#2614) — i.e., it extended the inherited structure rather than copying it verbatim. Anchoring is
  *incremental extension of a given architecture*, not blind legacy copy.
- **Verdict:** Plausible, strongly supported by architecture evidence; not exclusive of other causes.

## H2 — Reference anchoring
Owner suspects the model latched onto the reference screenshots ("maybe because I dropped references
she visually latched onto them").
- **Supporting:** owner testimony (E23); owner required "better than the references" (R2/R9).
- **Refuting / caution:** owner also said references were "inspiration, not 1:1" and the model "isn't
  stupid"; #2536 comment `8107315313` explicitly treats references as "directional prototypes, not
  accepted finish line." No code/log proof the renders mimic the references.
- **Verdict:** Unconfirmed owner hypothesis; consistent with but not proven by evidence.

## H3 — Goal substitution / scope drift
The free genealogy rework was substituted by a Reader/integration/bug-fix cadence.
- **Supporting:** authority expansion came *after* a strict Reader-only brief in the same export
  (B-phase). Much observable work is release/CI reconciliation (#2616/#2627/#2628) and label fixes.
- **Refuting / caution:** those merges are legitimate and the owner also asked to "close closed things"
  and push; not necessarily a substitution of the genealogy goal.
- **Verdict:** Partial — strong on *emphasis* (local correctness over conceptual leap), weak as a full
  substitution.

## H4 — Goal inheritance failure (HIGH→MAX)
A later, stronger model inherited a trajectory (flat-graph + relief) instead of re-evaluating the
original goal.
- **Supporting:** the conceptual 3D decision was fixed at `6b804834` (HIGH-era per owner "HIGH chosen,
  MAX finished off"); MAX continued along it; no re-architecture in #2614.
- **Refuting / caution:** cannot attribute `6b804834` to HIGH vs MAX (author = owner; serving route
  unverified). The hypothesis is explicitly labelled a hypothesis, not a diagnosis, in the source.
- **Verdict:** Plausible mechanism for H1; attribution unproven.

## H5 — Instruction interference
Strict Reader-only rules from Phase 1 bled into the later free genealogy rework, over-constraining it.
- **Supporting:** the same export carries both the strict "ONLY READER / no Genealogy work" brief and
  the later "full rework" mandate; the boundary is the owner's narrative, not a machine log.
- **Refuting / caution:** no direct code evidence the genealogy work was limited by Reader rules.
- **Verdict:** To be checked, not assumed (flagged checkpoint in `05_EVIDENCE_AND_TASKS.md`).

## H6 — Context dilution / ever-larger prompts
Successive waves + "continue the wave" + many branch/agent contexts diluted the core goal.
- **Supporting:** MAX export repeats "continue the wave", "look at Drive/TACTILE/AuditRepo/all
  branches", "100% limit, ~30 min" — high context surface, time pressure.
- **Refuting / caution:** dilution is a general risk, not specific proof here.
- **Verdict:** Plausible contributor; basis for protocol proposal P5.

## H7 — Visual self-review failure
Geometry/CI checks substituted for aesthetic self-acceptance against the owner's bar.
- **Supporting:** recorded checks are legibility/geometry/CI (E7/E8/E9); #2536 `8107315313` says
  finish line not met; prior visual report failed image viewing (E19).
- **Refuting / caution:** MAX did run Chromium/WebKit/Firefox at 320/390/1440 and reported geometry;
  that is real testing, just not aesthetic acceptance.
- **Verdict:** Well-supported for the *aesthetic* dimension; technical testing did occur.

## H8 — Excessive conservatism / direction lock-in
Once the relief direction was chosen, successive iterations reinforced it (sunk-cost / local optima).
- **Supporting:** `PlateSides`→CSS slices is a *refinement* of the same relief idea; no competing
  concept trialled in Product.
- **Refuting / caution:** conservatism may be rational given Lease/scope and "don't rewrite for
  novelty" instructions.
- **Verdict:** Plausible; tied to H1/H4.

## H9 — Misallocated compute
Long sessions spent on local fixes/CI rather than the conceptual leap the owner wanted.
- **Supporting:** effort distribution (R9); owner "several 30–40 min sessions, 5-hour limit exhausted"
  with outcome "no qualitative leap."
- **Refuting / caution:** local fixes were needed and the owner also wanted them; "misallocation" is
  retrospective judgement, not measured opportunity cost.
- **Verdict:** Plausible framing of H1/H3/H8; not a measured quantity.

## H10 — Reasonable engineering tradeoffs / environment limits (alternative)
The outcome may reflect legitimate constraints: Lease/scope, no second map engine (coordinator
`8185320884`), Windows build limits, time pressure, and the requirement to preserve value.
- **Supporting:** coordinator explicitly forbade a second map engine; PR #2614 forbids automatic
  writes; Windows Node 22.23.4 constraints; "preserve useful legacy" instruction.
- **Verdict:** Real and must be credited; does not by itself explain the *conceptual* 3D weakness,
  which is independent of these limits.

## Net assessment
The evidence most strongly supports a cluster **{H1, H4, H8, H9}**: the autonomous work extended a
given flat-graph + cosmetic-relief architecture and optimised it locally, without reopening whether
the third dimension should carry **semantic** meaning. H2/H5 are unconfirmed owner hypotheses; H7 is
supported for aesthetics; H10 is a necessary counterweight. No hypothesis is a proven root cause, and
backend routing / debit are explicitly out of scope (per `AGENT_INSTRUCTIONS.md` and `00_START_HERE.md`).
