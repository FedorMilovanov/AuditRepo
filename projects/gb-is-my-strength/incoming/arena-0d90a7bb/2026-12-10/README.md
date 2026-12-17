# Intake — gb-is-my-strength — arena-0d90a7bb — 2026-12-10

- Project: gb-is-my-strength
- Agent: `arena-0d90a7bb` (Arena session, branch `arena/0d90a7bb-auditrepo`)
- Date: 2026-12-10
- Role claimed: independent researcher/engineer on the **GB Biblical Atlas** mission (GENEALOGY + MAPS)
- Source repo (read-only for this agent): `FedorMilovanov/gb-is-my-strength`
- Source commit: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product `main`, committed 2026-12-10T13:45:05+03:00; = live GitHub Pages deployment `850a1ca4`, created 2026-12-10T11:24:47Z)
- AuditRepo anchor at intake start: `2055b6bcf824547896bff55b2b16b699d9b92793` (= `main` HEAD, 2026-12-10)
- Mode: independent first-pass research, then targeted re-verification. No Product mutation. No competing prototype directory.
- Scope deliberately narrow: **the geometric/layout root of the genealogy atlas**, plus one scope-relevant MAPS check. Not a sitewide audit.

## What this package contains

| File | Purpose |
|---|---|
| `REPORT.md` | Findings, evidence, dispositions, proposed work units, next directions |
| `evidence/01-baseline-geometry.txt` | Current runtime layout measured on the real publishable corpus |
| `evidence/02-engine-sweep-and-negative-control.txt` | 8 engine/config variants: the "just change the library" hypothesis, falsified |
| `evidence/03-run-telescoping-experiment.txt` | The candidate structural fix, measured |
| `evidence/04-couple-vertex-negative-control.txt` | A popular but here-ineffective restructuring, measured |
| `evidence/05-client-layout-capacity.txt` | Client-side layout cost as the certified corpus grows |
| `evidence/06-initial-view-reproduction.txt` | Reproduction of the shipped initial view geometry |
| `artifacts/*.mjs` | Reproducible measurement harness (Node + dagre + elkjs; no Product code copied) |
| `artifacts/GOLD-*.md` | Gold-research records (external primary sources, applicability, verification method) |
| `artifacts/renders/*.{jpg,png}` | Visual evidence, curated per `#740`: the July artwork raster, current geometry, my two candidates, the reproduced initial view, two mobile renders. Owner references 04/06/09 were opened and inspected but are **not copied here** — Product `docs/design-references/` owns them; see `artifacts/renders/README.md`. |
| `PROPOSED_WORK_UNITS.md` | Exact formulations offered to the MASTER integrator (I do not own a MASTER row) |
| `WAVE2.md` | Second wave: mobile capacity, run typing, and direct adjudication of peer PRs #734/#737/#738/#739 |
| `re-verify.md` | Self re-verification, including two of my own prototype renders that were wrong and were fixed |
| `WAVE3.md` | Cross-cutting: the shallow-clone branch-reset trap (near-miss false data-loss report), evidence curation under `#740`, and two self-corrections |
| `evidence/07..09` | Wave-2 measurements (mobile capacity, run typing, candidate v2) |
| `WAVE4.md` | Fourth wave: the ref09 "missing persons" gap is a projection exclusion, not missing data; admission is a naming task, and it is free |
| `evidence/10` | Admission funnel, the three fail-closed gates, and the correction to my own wave-1 claim |
| `evidence/11` | End-to-end admission test on the real generator: 2 negative controls, 1 positive control, measured geometry |
| `evidence/12` | Cluster coverage per cluster, empty-badge causality, and why the July L0 artwork does not depend on admission |
| `WAVE5.md` | Fifth wave: reference 09's cluster-glyph idiom rendered, plus the negative control that shows two group boxes orphaned on shipped data |
| `evidence/13` | The 11 cut mother edges, ref09's five idioms, iteration defects, and the witness status of the render (fixture, not browser) |
| `WAVE6.md` | Sixth wave: L0 composed over certified data only — 21 elements carry 151 of 154 persons; clusters proved to be an overlapping cover; spine silently picks one of two lineages |
| `evidence/14` | Coverage accounting, cluster-overlap histogram, the spine/Solomon contradiction, and the five iteration defects |
| `WAVE7.md` | Seventh wave: the camera and the transition — visible-content curve, why the initial view drops Noah/Abraham/David, why one shared coordinate space fails, and the 5.3:1 anisotropy |
| `evidence/15` | The zoom/visibility curve, the anchor-loss mechanism, the shared-space negative result, and the 4 % fill measurement |
| `WAVE8.md` | Eighth wave: the transition built and tested — 75/75 reversibility, morph keyframes, and the discovery that a lineage is a 0-wide column, not a canvas |
| `evidence/16` | Exhaustive state-machine test, morph travel/crossing measurements, and the aspect-0.000 endpoint |
| `WAVE9.md` | Ninth wave: mobile cadence for a lineage column on 390 px — four models measured, and the discovery that the owner has no mobile genealogy reference |
| `evidence/17` | Per-generation pixel budget, tap-target constraint, narrow-drawing numbers, and four render-iteration defects |
| `CHECKPOINT-MAX-ATLAS.md` | Identification + full inventory checkpoint for the MAX ATLAS review: remote read-back, PR list, honest grading of retracted/refined claims, self-assessment with evidence, recommended role |
| `WAVE10.md` | Tenth wave: MapEngine audited — my "genealogy inherited these pathologies" hypothesis is falsified; the legitimate transfer is mechanics only; genealogy ships no no-script fallback |
| `evidence/18` | MapEngine constants, level/zoom comparison table, rank-free and exclusive-grouping negative controls, and the mobile map reference cross-check |
| `WAVE11.md` | Eleventh wave: the measurements become a module — `scene-layout.mjs`, 21 passing assertions, the corrected level algebra, and one of my own claims falsified by its own negative control |
| `artifacts/scene-layout/` | Pure, typed, dependency-free layout functions (L0/L1, camera, SVG). No DOM, no engine, deterministic |
| `evidence/19` | Full run of that module over the certified corpus plus five deliberately broken inputs |
| `WAVE12.md` | Twelfth wave: the shipped dagre layout replayed outside the browser — bbox, rows, binding axis, and three of my own numbers retracted |
| `evidence/20-dagre-replay.txt` | Real dagre coordinates, row widths, which axis binds the fit, and per-person agreement with my pure model |
| `WAVE13.md` | Thirteenth wave: projection replay; its inference that "3 из 154" pins first-paint zoom was retracted in WAVE15 |
| `evidence/21-projection-replay.txt` | `semanticGraph.ts` run directly: camera fit, canvas/zoom sweep, folded-edge counts; the WAVE15 retraction is attached to the replay |
| `WAVE14.md` | Fourteenth wave: two patches applied to the product source and measured — the badge-in-world fix restores Noah and Abraham; the fit-cap removal is inert |
| `WAVE15.md` | Fifteenth wave: visible count is a step function of canvas HEIGHT with a floor of three — retracts the wave-13 reading that «3 из 154» pins the zoom, and shows the three badge NAMES discriminate the remaining cases |
| `evidence/22-patch-experiment.txt` | The patches verbatim, pristine/P1/P2/P1+P2 across canvases and zooms, and the 5-vs-27 composition gap |
| `evidence/23-badge-budget.txt` | Executed projection: height thresholds, the floor at three, width sweep, CSS budget, and the name-based discriminator |
| `WAVE16.md` | Current-state revalidation; same-SHA Product main/Pages deployment, separate G09 PR #2536 CI snapshot, integrated W13, and AuditRepo-only lab |
| `evidence/24-current-main-revalidation.txt` | Current-main reruns, exact deployment and candidate-head provenance, W13 integrity/license limits, legacy-only contract coverage, and caption sinks |

Reproduction is deterministic: the harness reads only `data/genealogy/v2/publishable/{persons,relations}.json` at the anchor above and re-implements the shipped `layout.ts` parameters. See `artifacts/README.md`.

## Evidence-anchor note (validator contract)

Audited intake anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
Intake live snapshot (historical): GitHub Pages deployment `850a1ca4` (`2026-12-10T11:24:47Z`), route `https://gospod-bog.ru/rodosloviye/`
Current-main revalidation: see WAVE16 / `evidence/24-current-main-revalidation.txt` (`e86fac1`; latest successful Pages deployment #8632390485 is on that same SHA; G09 PR #2536 remains draft at `eceb7e3` with 29 queued / 1 success / 4 skipped checks, while A03/A09 reports and downloadable-artifact metadata refer to historical head `3160388aa`; artifact downloads were blocked and screenshots were not inspected, so no visual/owner acceptance is claimed; W13 is integrated. GitHub timestamp chronology is flagged in evidence24).
Artifact identity: `evidence/01..06` generated 2026-12-10 from the intake anchor; `artifacts/` scripts are the generators.
