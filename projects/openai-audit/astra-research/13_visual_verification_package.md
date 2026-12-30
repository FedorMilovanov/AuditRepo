# 13 · Visual Verification Package for an Independent Multimodal Agent (Phase II)

> **UPDATE (after actually viewing real frames):** see `15_visual_contact_sheet_observed.md`. This environment
> *can* open image files; I inspected **13 real candidate/prototype frames** from the repo (TACTILE #2536,
> g09 cycles 21–25, spatial-atlas-lab, anchored-expansion). The **owner's reference images were recovered &
> viewed** (10 WebP, `17_owner_references_recovered.md`); the **final #2614 product frames** remain
> unavailable → final-product aesthetic stays `VISUAL_NOT_TESTED`.
> This file remains the protocol + material list for an independent reviewer; read it together with §15.

Status of my own environment: I **can** open images via the `read_file` tool on image files (jpg/png/webp/gif),
but I cannot render a live GB Product build, and the **final #2614 render frames are unrecoverable** here.
Therefore I do **not** claim a final aesthetic verdict. The final product keeps **`VISUAL_NOT_TESTED`** until an
agent that can view the real final renders inspects them. No simulated visual judgement is offered.

### 1a. Real materials found in-repo (available now, no new artifacts)

- TACTILE #2536 candidate: `projects/gb-is-my-strength/incoming/ce1a1eed/2026-12-10/evidence/img/tactile/*.jpg`
- g09 cycles 18–25 (near-final candidate): `…/evidence/img/g09-c*.png` (c21…c25, mobile 320/390 + panels)
- SVG-first lab (other agent, 2D quality): `projects/gb-is-my-strength/prototype/spatial-atlas-lab/evidence/{before,after}/…png`
- Anchored Expansion Lab: `projects/gb-is-my-strength/prototype/genealogy-anchored-expansion/evidence/*.png`
- Classic graph + panel: `…/evidence/img/g09-c22-panel-adam.png`, `…/img/g09-c24-kinship-jacob.png`
- Atlas/carto older: `verification/atlas/**` and `incoming/claude-atlas-deep-audit/2026-07-10/evidence/screenshots/**`

Total genealogy/atlas-named images in tree: **~120**. Use these as the *prior-implementation contact sheet*;
the reviewer also needs the **final #2614 frames** (ask owner to re-export/attach the CI artifact).

---

## 1. What I attempted (and outcome)

| Attempt | Outcome | Consequence |
|---|---|---|
| Fetch owner's original reference images (REF04/06/09 etc.) | **FOUND & VIEWED** — 10 WebP in the Product repo `docs/design-references/selected/01_genealogy_references/` (since 2026-06-20, commit `6dd88607`); see `17_owner_references_recovered.md` | **Owner originals: RECOVERED** (downloaded via GitHub API, md5-matched to prior reports) |
| Recover final #2614 frames from CI artifact `genealogy-spatial-browser-history-52614255724-1` | Artifact exists in GitHub but every download returned blob EOF; locally cached `43fa-browser-history.zip` is **0 bytes** (`file` → 0, `zipfile` invalid) | **Final product frames: `VISUAL_NOT_TESTED`** |
| Read earlier TACTILE candidate frames in repo (`incoming/ce1a1eed/2026-12-10/evidence/img/tactile/`) | Files exist and were **actually viewed** (5 TACTILE + 3 g09 + 3 lab + 1 anchored-expansion + 1 homepage = 13 frames; details + observations in `15_visual_contact_sheet_observed.md`) | Usable as **"prior implementation"** inputs, NOT final product |
| Read my own prototype renders (C/D/E/F) | `experiment-gallery.html` is a live page an agent can screenshot in a browser; no static PNGs committed (avoid committing generated artifacts) | Agent must open the page and screenshot |

**Do not cite** prover-notes/results that claim a visual PASS without a real image check — the prior report
`incoming/ce1a1eed/2026-12-10/REPORT.md` itself stated it could not view images, so it is not a completed PASS.

## 2. Materials assembled so far (for the independent reviewer)

| Material | Location | Status |
|---|---|---|
| Owner original references | **RECOVERED & VIEWED** — 10 WebP in Product repo `docs/design-references/selected/01_genealogy_references/` (since 2026-06-20, `6dd88607`), md5-matched to prior reports; see `17_owner_references_recovered.md` | **Done** (repository set). The 3 owner chat images (new story/portrait direction, never introduced) remain unseen → `VISUAL_NOT_TESTED` (`17_…` §5) |
| Prior implementation (pre-#2614 candidate) — TACTILE #2536 | `projects/gb-is-my-strength/incoming/ce1a1eed/2026-12-10/evidence/img/tactile/*.jpg` (5 files present locally) + receipts `visual-loop-tactile2536-2026-12-11.txt` (describes 12 unique frames, some referenced as `v-*.jpg` that are NOT present here) | partial; real images exist |
| Final implementation (#2614, MAX) | **NOT recoverable here** (artifact EOF) | `VISUAL_NOT_TESTED` — ask owner to re-export or re-run CI and fetch |
| Alternative prototypes C/D/E/F | `projects/openai-audit/astra-research/prototype-c/experiment-gallery.html` (live, real data) + `spatial-atlas-c.html` (Phase I) | live browser prototypes |
| Controlled experiment definition | `12_expanded_experiment.md` | done |

## 3. Exact comparison scenarios the independent agent must run

Identical scenarios for every material (A, B, C, D, E, F, owner refs):

**Device × theme × zoom matrix (per material):**
1. **Desktop 1440×1000** — light theme
2. **Desktop 1440×1000** — dark theme
3. **Mobile 390×844** — light theme
4. **Mobile 390×844** — dark theme

**Scene depth per material (zoom progression):**
- **Overview** (whole tree, full frame)
- **Intermediate** (one generation/stratum or one family cluster)
- **Person zoom** (one selected person — details panel, relationship path, label readability)

So 4 device/theme cells × 3 zoom scenes = **12 frames per material** — the same structure the TACTILE #2536
receipt used (`v-*.jpg` 12 frames, md5-unique), which is the known-good protocol.

**Plus, per material:**
- Text-overlap count (leaf-text metric; number and px² of overlaps, light & dark)
- Interactive box-overlap count (substantive pairs)
- Console/page/request error count = 0
- Horizontal overflow = 0
- **Distinct md5 per frame** (so no stale-frame artifacts; the TACTILE receipt recorded false "0 overlaps"
  when the atlas section was below the fold and screenshots didn't scroll — must scroll to
  `[data-genealogy-atlas-mode]` / the atlas section first)
- Performance: FPS at overview on mid-range mobile; first meaningful paint; bundle size

## 4. Questions the multimodal agent must answer (the actual "is it outstanding?" test)

For each material, blind to which is "ours":
1. Is this **beautiful**? (composition, colour, typography, lighting/depth, motion feel) — 1–5 + one sentence.
2. Is the **lineage quickly readable**? (can you trace parent→child in <5 s?)
3. Is **time/generation legible**? (can you tell generations apart? is chronology visible?)
4. Is **connection/hierarchy expressed**, not just drawn? (does the design *show* relationships)?
5. Is the **2D mode** as crafted as a reference-quality genealogy chart (compare Topola/google-family-tree)?
6. Is the **3D mode** expressive (semantic depth, weight, motion), or cosmetics on a flat graph?
7. Would the owner's stated bar ("outstanding, beats the references and the prior implementation") be met?

> These are the questions the owner describes as having failed. The agent must answer them from **actual
> viewed frames**, with quotes of what it sees — not from DOM/CI/hashes (VISUAL_LOOP_PROTOCOL §0).

## 5. Unblocking the `VISUAL_NOT_TESTED` status — who must supply what

| Gap | Who can supply | Exact ask |
|---|---|---|
| Owner's original references | **Done** | Recovered from Product repo — `docs/design-references/selected/01_genealogy_references/` (10 WebP); see `17_owner_references_recovered.md` |
| Final #2614 frames | Owner / CI operator | Re-run the browser-history job or attach the artifact (`genealogy-spatial-browser-history-52614255724-1`) as a zip in the repo / share |
| Full 12-frame TACTILE #2536 set | Owner / auditor | The `v-*.jpg` frames referenced in the receipt (only a subset is in-repo here) |
| Prototype C/D/E/F renders | Any agent with a browser | Open `experiment-gallery.html` (local file or served) and screenshot the 4×3 matrix |

Once real frames exist, the review is **cheap**: open 12 images per material, answer §4. Until then the honest
status stays **`VISUAL_NOT_TESTED`**, and no conclusion about beauty/expressiveness is asserted.

## 6. Minimal protocol to keep the review honest (reusable)

1. **Blind labels.** Rename files `X01…`; the reviewer must not know which is the product, which is a prototype.
2. **Same scenarios.** 4 device/theme × 3 zoom, identical viewport sizes, identical script.
3. **Scroll first.** Ensure the atlas section is actually in viewport before any metric/screenshot.
4. **Unique md5.** Reject a frame whose md5 duplicates another (stale render).
5. **Evidence per claim.** Every "beautiful/ugly/readable/not" gets a described observation, not a number.
6. **Record what cannot be seen.** If a frame can't be opened, write `UNKNOWN`; never infer.

Cross-links: `12_expanded_experiment.md` (A–F), `10_missed_opportunities_matrix.md` (tech states),
`09_openai_draft.md` (the "meaningful visual self-check" mechanism is precisely this protocol made mandatory).
