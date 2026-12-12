# AuditRepo Intake — `arena-f2bcb980` (`2026-12-10`)

## Meta
- Project: `gb-is-my-strength`
- Agent: `arena-f2bcb980`
- Branch: `arena/f2bcb980-auditrepo`
- Date: `2026-12-10`
Audited anchor: `gb-is-my-strength` `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
AuditRepo base: `2055b6bcf824547896bff55b2b16b699d9b92793` (`main`)
- Mode: Read-only independent deep technical audit, visual/historical archaeology, external Gold Research synthesis, empirical baseline measurement, and Quality-First spatial atlas architecture design.
- No product mutations: `gb-is-my-strength`, `Research`, and canonical `AuditRepo` verified files (`MASTER_BUG_MATRIX.md`, root docs) were not modified.

## Contents

1. [`REPORT.md`](./REPORT.md) — Intake contract report with audited anchors, structured findings (`SA-ARCH-01`..`SA-ARCH-07`), cross-references to open PRs/issues (`gb#2445`, `gb#2448`, `gb#2454`, `gb#2460`, `gb#2461`, `gb#2462`, `gb#2466`, `gb#2520`, `AuditRepo#734`), and strict verification boundaries.
2. [`SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md`](./SPATIAL_ATLAS_ARCHITECTURE_AND_BENCHMARKS.md) — Deep architectural blueprint & Gold Research synthesis covering:
   - Visual reference canon (`REF04`, `REF06`, `REF09`, desktop/tablet cartography `01`/`02`/`13`/`15`, site map `01`),
   - Track A: `GenealogyEngine` SVG-first L0/L1/L2 architecture vs current `@xyflow/react` + Dagre runtime and July 2026 `scripts/genealogy-build/` prototypes,
   - Track B: `MapEngine` v0.60 vs `sheet-engine.js` + `atlas-labels.js` convergence, coordinate-family honesty, PFLP Simulated Annealing upgrade, uncertainty fields, and vector-safe PDF export,
   - Track C: Deterministic `/map/` relation compiler (`src/lib/relations/engine.mjs`) boundary.
3. [`evidence/measure_atlas_baselines.cjs`](./evidence/measure_atlas_baselines.cjs) — Reproducible read-only Node.js script measuring `gb-is-my-strength` genealogy topology, SVG/HTML footprints, all 11 map routes, and greedy vs Simulated Annealing PFLP label placement.
4. [`evidence/atlas-baseline-measurements.json`](./evidence/atlas-baseline-measurements.json) — Exact JSON output measured against `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (`Node v22.22.3`).
5. [`PEER_VERIFICATION_AND_GOLD_RESEARCH.md`](./PEER_VERIFICATION_AND_GOLD_RESEARCH.md) — Independent quantitative cross-verification of sibling AuditRepo PRs (`#736`, `#737`, `#738`, `#739`, `#741`), synthesis of `#736` vs `#741` layout models, and live Chromium `153.0.8010.0` proof of `H-VT-SVG` (`startViewTransition` on SVG `<g>` anchors).
6. [`evidence/verify_peer_claims.cjs`](./evidence/verify_peer_claims.cjs) & [`evidence/peer-verification-results.json`](./evidence/peer-verification-results.json) — Reproducible peer-claim audit script and exact JSON output.
7. [`evidence/bench_carto_pdf_and_multizoom.mjs`](./evidence/bench_carto_pdf_and_multizoom.mjs) & [`evidence/cartography-pdf-multizoom-benchmark.json`](./evidence/cartography-pdf-multizoom-benchmark.json) — Chromium `153` pure-vector PDF (`25.24×` size reduction, `0` `/Image` XObjects) + multi-zoom PFLP unlock curve + `#737` `MAPS-ARCHAEOLOGY` audit.
8. [`evidence/verify_track_c_and_shvatim.mjs`](./evidence/verify_track_c_and_shvatim.mjs) & [`evidence/track-c-and-shvatim-audit.json`](./evidence/track-c-and-shvatim-audit.json) — Deterministic `/map/` `compileRelations` (`v1.2.0`) audit (`61` nodes, `85` edges, `1/11` `karty` wired, `0` `map-of` edges) and `karty/shvatim/route.json` (`13` regions, `"Наффтали"`/`"Неффалим"` mismatch).
9. [`evidence/verify_karty_all_and_pr738.mjs`](./evidence/verify_karty_all_and_pr738.mjs) & [`evidence/karty-all-and-pr738-audit.json`](./evidence/karty-all-and-pr738-audit.json) — All-11 `karty/*/route.json` audit (`2/11` `ready`, `10/11` empty `stages[].paths`, `11/11` missing `coordinateSpace`) + independent PR `#738` W45/`atlas-interactive.html` drift check.
10. [`evidence/pr745-layout-repro-summary.json`](./evidence/pr745-layout-repro-summary.json) — Independent SHA-256-matched reproduction of PR `#745`'s `@dagrejs/dagre@3.1.3` vs `d3-dag@2.0.0` benchmark (`bd85dcfb...`, `686388ef...`, `8151b0b1...`).
11. [`evidence/verify_pr746_and_pr744.mjs`](./evidence/verify_pr746_and_pr744.mjs) & [`evidence/pr746-and-pr744-verification.json`](./evidence/pr746-and-pr744-verification.json) — Independent check of PR `#746` (`28/28` blob SHAs, `154` `id/v1Id` bijection, `158/105` `curated-v1-explicit-field`, `11` outside-cluster persons / `8` mothers) & PR `#744` (`123` `labels-levant.json` partition `15/11/23/14/15/45` + `v0.60`/`v0.52` drift).
12. [`evidence/audit_sheets_openbible_and_gospels.mjs`](./evidence/audit_sheets_openbible_and_gospels.mjs) & [`evidence/sheets-openbible-gospels-audit.json`](./evidence/sheets-openbible-gospels-audit.json) — `11/11` `sheet-*.html` raster-filter fleet audit (`1.60 MB` HTML / `753 KB` SVG, `11/11` `feTurbulence` + `feGaussianBlur`), `openbible-mapping.json` / `places-draft.json` (`115` places, `0` unmapped), and exact `2/116` unmatched Gospel assertions (`heli--luk-3-23`, `cainan--luk-3-36`).
13. [`../../prototype/spatial-atlas-lab/`](../../prototype/spatial-atlas-lab/README.md) — Browser-verified interactive SVG-first Genealogy & Parchment Cartography Prototype Lab (PR `#742`).
