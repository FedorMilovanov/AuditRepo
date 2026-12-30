# 05 — Visual review (forensic discipline)

> **PHASE II CORRECTION (see `15_visual_contact_sheet_observed.md`).** The statement below that
> "no vision capability is available" was too broad. This environment **can** open image files; in
> Phase II, 13 real candidate/prototype frames were actually viewed (TACTILE #2536, g09 c21–c25,
> spatial-atlas-lab, anchored-expansion). **What remains `VISUAL_NOT_TESTED` is the final #2614
> product** (frames unrecoverable); the owner's reference images **were** recovered & viewed
> (10 WebP, `17_owner_references_recovered.md`) — only the 3 owner chat images remain unseen
> (`VISUAL_NOT_TESTED`, see `17_…` §5).
> Treat the "no vision" wording below as superseded; the forensic *discipline* (no PASS from
> filenames/DOM/CI) still stands.

## Hard limitation of this environment (superseded — see notice above)

Image content could **not** be independently inspected in this sandbox: the file reader returns
images but no vision capability is available to analyse pixels. Therefore **every aesthetic /
visual-acceptance judgement below is `VISUAL_NOT_TESTED`** unless it rests on the model's own
reported geometry/CI checks or explicit owner testimony. This matches the standing rule in
`00_START_HERE.md` / `05_EVIDENCE_AND_TASKS.md`: do not claim visual PASS from filenames, DOM,
hashes, green CI, or generated "screenshots."

## What frames exist, and what they are NOT

| Source | What it is | Usable as final-product evidence? |
|---|---|---|
| Attached 3 PNGs in `/tmp/*-coding-uploads` | "Generated image" concept mockups; producer/model unestablished | NO — not product, not attributed |
| `incoming/ce1a1eed/2026-12-10/evidence/img/g09-*` | Real **earlier candidate** frames (pre-#2614, Dec 10 wave) | Partial — earlier candidate only, not final #2614 |
| `prototype/spatial-atlas-lab/evidence/**` | Real **lab** frames (SVG-first lab, not Product) | NO — different, non-final candidate |
| CI artifact `genealogy-spatial-browser-history-52614255724-1` (~42 MB) | Final-product browser history at `43fa248f` | UNRECOVERABLE here (blob EOF on download) → `VISUAL_NOT_TESTED` |

Prior visual report (`incoming/ce1a1eed/2026-12-10/REPORT.md`, ~lines 62–65) **explicitly failed
image viewing**. It cannot be cited as a completed visual PASS.

## What the autonomous work itself reported (geometry, not aesthetics)

From MAX narrative and PR comments (E7/E8/E9):
- WebKit 390×844 / 61 nodes: overview min side 23px, median 27.1px, min centre distance 19.7px;
  37 nodes with neighbour <24px, 24/61 separated ≥24px; after one geometry step 0 close, 61/61
  separated; zoom-out floor 16.8/20.1/14.3px, 60 close, 1/61 separated.
- Labels kept horizontal on rotation; Benjamin-label and Noah narrow-screen hit-target gaps fixed;
  390px mis-selection fixed (rounded SVG label plate as hit area); layout verified before/after on
  777 scale/rotation/viewport variants.
- #2536 comment `8107315313`: references are "directional prototypes, not accepted finish line";
  `a3e5e988` "promising foundation, **not visually accepted**."

These are **legibility/geometry/CI** checks. They demonstrate the work passed *technical* visual
gates but **did not perform an aesthetic self-acceptance** against the owner's "better than the
references / powerful beautiful 3D" bar.

## Audit of the "visual PASS" claim

- The owner's complaint is explicitly aesthetic + conceptual ("useless ugly 3D", "almost the same
  visual", "latched onto references"). Green CI, geometry maths, and hit-target checks **do not
  address** that complaint.
- No independent visual acceptance step is recorded in the MAX export for the *final* genealogy
  visual. The recorded visual review (`8107315313`) is the owner's coordinator stating the
  reference finish line was not met — and the autonomous work appears to have treated geometry/CI as
  sufficient.
- **Conclusion:** visual self-review failure is a *supported* hypothesis (geometry verified, aesthetic
  not), but the final aesthetic verdict is `VISUAL_NOT_TESTED` here because the final frames are
  unrecoverable (Phase II retracted the "no vision" claim: candidate frames and owner references were viewed).

## 2D as a product (separate evaluation)

2D continuity was maintained (ReactFlow `classic` preserved; reversible 2D/3D). The non-final lab
frames (`prototype/spatial-atlas-lab/evidence/`) depict an editorial multi-column fan layout that, by
the lab's own description, improves readability over relief cards. Whether the **final** #2614 2D
view meets the owner's "rework, beat the references" bar is `VISUAL_NOT_TESTED`.

## Honest blocker statement

> (Phase-I statement, superseded in Phase II.) Actual pixel-level visual inspection of the **final #2614**
> product frames is not possible here (CI artifact download failed). All final-product quality conclusions are
> therefore `VISUAL_NOT_TESTED` and rest on owner testimony plus the autonomous work's own
> geometry/CI reports. A proper visual-acceptance pass requires a human or a vision-capable agent
> viewing the built `#2614 @ 43fa248f` site at 320/390/1440px in Chromium/WebKit/Firefox.
