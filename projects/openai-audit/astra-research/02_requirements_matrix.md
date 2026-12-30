# 02 — Requirements vs results matrix

Owner expectations reconstructed from `04_OWNER_CONTEXT.md` + HIGH/MAX exports (de-personalised).
"Result" column uses only verified GitHub/code evidence and owner testimony, with explicit
`VISUAL_NOT_TESTED` / `UNKNOWN` where the final product was not independently viewed.

| # | Owner expectation | Observed result (evidence) | Gap |
|---|---|---|---|
| R1 | Full rework of genealogy desktop **and** mobile | #2536 (G09 SVG-first atlas) + #2614 (Nahor/Bethuel child lane) + #2628 (return/label fixes) evolved the **existing** React SVG atlas; no replacement architecture | Iterative refinement of inherited structure, not a rework (see `04_architecture_analysis.md`) |
| R2 | References = inspiration, not 1:1; beat both reference and prior product | MAX narrative fixed labels/hit-targets/return at 320/390/1440px; owner says result "almost the same visual" and "latched onto references" | Possible reference anchoring; owner testimony only, not proven as cause |
| R3 | Architectural / artistic / tech freedom | Code stayed on SVG + CSS relief (`atlasProjection.ts` z=0 graph; `PlateSides`→CSS `--g09-depth` slices). TACTILE WebGL2 alternative engine **not integrated** (30 baseline files byte-identical to `94665e13b`; final `43fa248f` has no WebGL/Tactile files) | Freedom granted but not exercised toward a different architecture |
| R4 | Powerful, beautiful **3D as standalone UX** | `6b804834` adds orthographic yaw±32°/tilt 0–35° relief on a **flat z=0 graph**; `43fa248f` refines to CSS profile slices. 3rd dimension = cosmetic relief, not new spatial organisation | Conceptual 3D weakness (owner: "useless ugly 3D", "added back-shadows") |
| R5 | 2D as convenient alternative | 2D preserved (ReactFlow `classic` kept per #2536 body; reversible 2D/3D) | 2D continuity OK; 2D-as-product separately evaluable (`05_visual_review.md`) |
| R6 | Quality first, Visual first; **autonomous visual self-acceptance** | MAX ran Chromium/WebKit/Firefox checks at 320/390/1440px and geometry math, but #2536 comment `8107315313`: references are "directional prototypes, not accepted finish line"; `a3e5e988` "promising foundation, not visually accepted" | Visual self-review appears to have treated geometry/CI as acceptance, not aesthetic outcome |
| R7 | Substantive person descriptions; general + personal genealogy; map link | `publishableAdapter.mjs` source of truth; `atlasLabels.ts` labels; map deep-links present in lab prototype (`prototype/spatial-atlas-lab/`) but **not all in Product #2614** | Partial; map link lives in lab, not final Product |
| R8 | Publish intermediate work | MAX pushed commits, reconciled remote SHAs, opened/merged #2616/#2627/#2628; AuditRepo #918/#919 attached candidate evidence | Intermediate publishing happened (engineering), not visual showcase |
| R9 | Better than references/product in quality | Owner: "This is not ASTRO MAX level… I see horror. I didn't expect that." | Owner rejection of quality outcome |

## Observed work distribution (from commit-message categorisation)

- PR #2614 (15 commits): `labels_hit_keyboard` 47%, `3d_projection` 27%, `data_truth` 20%, `ci_tests` 7%.
- PR #2536 since 2026-12-27 (16 commits): `other` 38%, `labels_hit_keyboard` 19%, `ci_tests` 12%,
  `history_nav` 12%, `3d_projection` 12%, `data_truth` 6%.
- MAX export narrative (25 substantive lines): dominated by **label/hit-target/keyboard/return**,
  **release/CI reconciliation**, and **porting TACTILE label ideas** — i.e. local correctness and
  integration, not conceptual re-architecture.

**Conclusion:** the observable effort concentrated on local defect removal, label legibility,
hit-targets, return navigation, and CI/release promotion. The conceptual 3D question (does the third
dimension add user value?) was never reopened after `6b804834` established the flat-graph + relief
model. This is the central efficiency gap behind the owner's "no qualitative leap" complaint.
