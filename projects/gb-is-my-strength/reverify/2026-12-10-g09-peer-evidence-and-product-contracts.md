# Independent re-verification — G09 peer evidence and Product contracts

**Date:** 2026-12-10
**Purpose:** independently check newly surfaced G09 reports/prototypes and relevant live Product contracts after the research-package delivery. This is evidence review, not authorship of the peer work, not Product implementation, and not a new MASTER/catalog.
**Product anchor:** `FedorMilovanov/gb-is-my-strength` `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (re-read during this pass).
**Current G09 direction:** owner decision in issue [#2520, WAVE 421](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7578801410): sole UI writer is the existing `arena/a380967a-gb-is-my-strength` lane; successor slice belongs in the real ReactFlow/Dagre product, after the stated publication barrier. No parallel UI writer or second implementation is authorized.
**Product scope:** read-only. No Product or Research files, shared MASTER, or another agent’s ref were changed.

## 1. Executive result

1. **The data bridge is reproducible at the pinned Product SHA.** The five Product blobs used by the G09 lab have byte-identical copies in the prototype. Running the supplied bridge verifier against those exact inputs reproduces 154 publishable people, 181 relations, 355 admitted cluster-membership occurrences / 143 distinct people, 11 publishable people outside all current clusters, and four clusters with zero admitted membership. A second small independent pass over the raw and publishable JSON also confirms the five REF09 people are present in raw v2 but outside the published projection, and all 11 publishable matriarch records exist in the published set.
2. **The submitted prototypes are useful experiments, not a Product vertical slice or visual acceptance.** Their real-ID membership data, typed status treatment, counter scope, and deterministic camera geometry are reproducible. Their measurements do not certify the existing browser route, actual ReactFlow interactions, performance, or owner visual acceptance. A rendered REF06 candidate still visibly omits much of the reference’s product composition; the original reference and candidate specimen are not an A/B/C Product path comparison because a same-path Product “before” frame is absent.
3. **Several claims need tighter scope.** “Matriarchs absent” means eight of eleven published matriarchs are not members of the current 14 clusters, not that the women are missing from the publishable people graph. REF09’s five absent-from-publishable figures are in the 3,056-person raw corpus but fail the curated identity/name gates; this is not a missing-raw-data defect or permission to bypass admission. July L0 `count` values are raw-corpus counts and four empty clusters are placed in the static artifact; their risk is conditional on adoption without explicit scope and non-navigation behavior.
4. **Validation failures in colleague AuditRepo PRs #737–#739 have a common, reproducible documentation cause.** The changed-intake validator requires a labelled evidence-anchor field. Exact PR merge refs, run metadata, and changed-path-scoped local validation reproduce the failures; Workflow Preflight passing does not override the failed repository validation. The Actions log archive fetch itself returned EOF, so the GitHub step metadata and local reproduction—not unavailable log text—are the evidence.
5. **G09 remains open under the owner’s one-writer direction.** No basis was found to port a standalone SVG/mockup, replace the Product renderer, promote the July print-sheet engine into runtime, or claim visual progress. Keep existing distinctions among genealogy, geography, and site-relations semantics.

## 2. AuditRepo CI recheck — exact cause of #737, #738, #739 failures

Re-read PR heads and checks on 2026-12-10:

| AuditRepo PR | Exact head | Validate | Preflight | Changed intake(s) failing explicit-anchor rule |
|---|---|---:|---:|---|
| [#736](https://github.com/FedorMilovanov/AuditRepo/pull/736) | `8d1a6712b02f8143c2715484f0c92bddf8fb3ed5` | PASS | PASS | — |
| [#737](https://github.com/FedorMilovanov/AuditRepo/pull/737) | `7ce2857bc539627e6fcda4c68404a3e93a088042` | FAIL, run `48547302121` | PASS | `incoming/arena-084415e4/2026-12-10/REPORT.md` |
| [#738](https://github.com/FedorMilovanov/AuditRepo/pull/738) | `c330e5a666a9e81d2679d0c27d68cd15f1e3a5a5` | FAIL, run `48548161909` | PASS | `incoming/arena-bf3d809e/{2026-12-10,2026-12-10-r1,2026-12-10-r2}/README.md` |
| [#739](https://github.com/FedorMilovanov/AuditRepo/pull/739) | `cb9db5e593ea616d6541ce42c767a2598f3e5bf8` | FAIL, run `48547810286` | PASS | `incoming/arena-8533aa13/{2026-12-10,2026-12-10-r1,2026-12-10-r2}/README.md` |

**Reproduction:** fetched the exact GitHub PR merge refs, made disposable clones outside the working tree, captured each merge commit’s changed paths, and ran the unmodified `scripts/validate_audit_repo.py` with `AUDITREPO_CHANGED_PATHS_FILE` set. It failed on exactly the paths shown above with `intake identity file has no explicit labelled evidence anchor (SHA, artifact identity or live snapshot required)`. The relevant check annotations point to “Validate repository rules” (job exit 1); preceding structure, artifact-admission, and workflow-syntax steps passed. `gh run view … --log-failed` could not retrieve the Actions archive (EOF), so no more specific remote log message is claimed.

**Minimal correction for each owning writer:** add a concrete, explicitly labelled line such as `Audited anchor: Product main 850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` to the identity file selected by the validator (README when present, otherwise REPORT), then rerun the repo gate and verify the new exact-head checks. The reports contain the SHA in other prose, but the validator’s changed-intake contract deliberately does not accept an unlabelled `Anchor:`/Russian equivalent. No peer branch was edited.

## 3. Independently reproducible G09 data facts

### Exact source identity

At Product `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, GitHub contents metadata and local Git blob hashes agree for the primary files:

| Product path | Blob SHA | Prototype-copy SHA-256 matches Product bytes |
|---|---|---|
| `data/genealogy/v2/publishable/persons.json` | `18a746e0cec96f8f0d0f5468fc6fd23532900a65` | `573cca27f2ffce3f7f6c42561c6f6afcd68b2941a066cad4d38823753ed08022` |
| `data/genealogy/v2/publishable/relations.json` | `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9` | `544901b8afc6709ba0e872a5124b6bf8d6d9688f65e40b6cb0c91aecfaf8e8e2` |
| `data/genealogy/v2/groups.json` | `4c03c44e2ed98632874ef01190cfb542c91bbd93` | `2dd4f1dc29f01bc266d1e962e9c0963a1bd3a625bbffc517f86bfe4782af7eba` |
| `data/genealogy/v2/build/layout-l0.json` | `ab042205784cc9f732c243e65fc50501e948798e` | `6e836bb55a8973c75a7211723a30a2b55fa17961e6d1966b7080753e5fabfee8` |
| `data/genealogy/v2/build/layout-l1-tribes-12.json` | `8207513b9b24cfd62ec1be8a5e82a93758f632b8` | `76d28ed2698e52119d70673fcedfdc2c65fd24d0defba4638d343e7f36559b9a` |

### Recomputed bridge and interpretation

I ran `incoming/arena-084415e4/2026-12-10/verify-publishable-bridge.py` from PR #737 against the five source files above; it exits 0 and reports PASS. I then independently counted the raw/publishable JSON and cluster intersections rather than treating that script’s expected values as authority:

- Publishable: **154 people / 181 relations**. Of **2,119 raw cluster memberships**, **355** intersect the publishable IDs, representing **143 distinct people**. **11** publishable people have no membership in the current 14 clusters; **four** clusters have zero admitted people.
- The 11 outsiders are eight `role=matriarch, lineage=messianic` people (Eve, Leah, Rachel, Rebekah, Bathsheba, Rahab, Ruth, Tamar) plus three patriarch-role people (Laban, Bethuel, Canaan). All **11** matriarch-role people are in the publishable people array; the eight are a *cluster-vocabulary/navigation* gap, not absence from the underlying published graph. Whether a dedicated “women” view is a current Product promise and how it should coexist with existing clusters remains an owner/UI decision.
- REF09 figures absent from the publishable projection are Hagar (`Агарь`), Ishmael (`Измаил`), Bilhah (`Вила`), Zilpah (`Зилпа`), and Dinah (`Дина`). Direct raw-v2 inspection finds all five in `persons.json` (3,056 records), with no `skeleton.v1Id`. Bilhah/Zilpah are low-confidence transliterations (`0.3`, `ru.review=true`); Hagar/Ishmael are review-pending candidates; Dinah has a signed-looking override but still lacks the curated identity mapping. Product’s `publishable-projection.mjs` has separate identity-completeness and Russian-review invariants. Thus “not in publishable” is accurate; “missing data” is not. Adding them requires curation through those gates and relation evidence, not a lab-side override.
- Jacob’s twelve sons and authored refs are present. The publishable relations currently encode six reviewed maternal links to Leah and two to Rachel; four sons have no admitted mother relation. The father links are one reviewed (Jacob→Judah) and eleven pending review. Do not turn the four scriptural mother labels into graph edges merely because a reference groups siblings by mother: the candidate’s text-annotation treatment is the conservative one until relationship evidence is admitted.

### Static July L0 artifact

`layout-l0.json` contains 10 spine nodes and 14 cluster nodes; its cluster `count` field is raw TIPNR size. Examples independently confirmed from `groups.json` intersection: `abraham-descendants` **764 raw / 102 publishable**, `return-from-exile` **583 / 0**, `ishmaelites` **19 / 0**, `lords-relatives` **4 / 0**, and `disciples-apostles` **14 / 0**. The values are not inherently false if explicitly identified as corpus totals, but raw-only presentation as a navigable/published count would be misleading; placing an empty group as a content destination would be nonfunctional. The prototype’s dashed “not navigation” rendering and dual counter (`N admitted / M corpus`) address this specific condition in a candidate, not yet in Product.

## 4. Geometry, fan-out, and the limits of prototype evidence

### Current layout and run-telescoping experiment (#736)

On the exact Product anchor, I replayed the submitted `measure-current.mjs`, `candidate-runs.mjs`, and validate-first `admission-gap.mjs` in `/tmp` with their pinned Dagre dependency:

- Replayed current layout: **154 people, 170 parent edges, 75 rows, 5,074 × 14,912 bbox, aspect 0.34**. The `admission-gap.mjs` baseline assertion passes against the real Product publishable inputs.
- The paternal-only typed-run candidate finds **5 runs representing 84 people**, reduces the number of positioned layout units to **75**, and yields **20 rows / 4,455 × 5,568**. This is a meaningful falsifiable scene-grammar experiment, not a renderer benchmark: it changes the represented units (run glyphs rather than one position per person) and its run detector deliberately uses paternal edges. It therefore cannot be compared as a same-graph alternative to a Dagre/ELK engine sweep or read as proof that the full Product view may simply drop generation detail. Any use requires owner acceptance of the typed run semantics and a full user path preserving identities, refs, spouse/mother evidence, navigation, and return.
- The submitter’s own initial-view recheck is more bounded than its proposed work-unit headline: simulation at a 1300×850 canvas produces zoom `0.0531` and five visible anchors, but the page’s status text says “Показано 3 из 154”. The difference is not independently resolved here. The simulated card width (`172 × 0.0531 ≈ 9.1 px`) supports the approximate 10 px concern for the full-height layout; it does not establish exact live visibility or an owner-accepted screenshot. Separately, the 45.7 px figure in the later admission harness uses a synthetic `VIEW={w:1348,h:14800}` ratio and is not a browser-pixel measurement. Do not cite that number as the card size on the 1300×850 screen.

**Correction:** the two viewing calculations are different. The 45.7 px proxy comes from `admission-gap.mjs`’s world-like 1,348×14,800 view; the 1300×850 initial-view reconstruction gives 9.1 px card width and disagrees with the live “3 shown” label on count. The geometry output is reproducible; exact current rendered visibility remains NOT VERIFIED.

### Fan-out curves (#737, #738)

The Product-source-bound generator in #738 regenerates from its five inputs and prints `fan nodes: 355 curves: 355`, context displacement `Δ: 0`, **1,178** L0 elements and **106** L1 elements. Its immutable JSON inputs are hash-identical to Product at `850a1ca…`. This reproduces data-to-SVG geometry and the author’s deterministic model. The distinct **713** figure in #737’s fan bundle is the narrow formula `2 elements × 355 memberships + 3 static elements`, not the complete L0 scene and not a measured render-time/FPS budget.

I re-read the included fan-bundle metrics: for the fixed generated geometry, the 12-member bundled case reports 6 pairwise curve crossings and the 102-member case 432; their radial controls report zero. The paper cited is Holten, *Hierarchical Edge Bundles: Visualization of Adjacency Relations in Hierarchical Data* (TVCG 12(5), 2006, DOI `10.1109/TVCG.2006.147`). Its described operation bundles hierarchical **adjacency edges**; in this atlas experiment the curves instead encode cluster membership / fan-out. The shared-tangent mechanism is a plausible visual hypothesis, not an adopted semantics or evidence that fan curves improve comprehension. Crossings and legibility require candidate review; the measurements do not prove a mathematical impossibility of all non-crossing layouts, only the tested generator’s results. No general “10k elements means fast” claim is warranted from element counts alone.

### REF06 candidate inspection

I opened the Product REF06 image at `docs/design-references/selected/01_genealogy_references/06_genealogiya-12-kolen-izrailevyh.webp` (Product `850a1ca…`, blob `d39cacb9a738d…`) and rendered the peer’s checked-in `specimen-l1-v2.svg` from PR #738 for a visual check. The reference is a full atlas surface: top scripture/collapse band, left navigation, central illustrated Jacob medallion with twelve individually illustrated/numbered son branches, right place-settlement map and controls, side lineage panels, and a lower contextual note. The SVG specimen demonstrates the radial ordering, labels, and evidence styles, but omits that integrated shell/map/portrait composition; only four node emblems are present. Its own gap annotations acknowledge the missing portrait, unassigned emblems, denser target composition, and separate minimap. This is useful candidate feedback, not a Product “before → after” comparison. The required path-based A/B/C loop is still **NOT VERIFIED**: no same-route Product baseline screenshot, no actual Product candidate, and no owner visual acceptance were supplied in these files.

**Interaction evidence boundary:** the #738 generator is SVG/metrics evidence and explicitly disclaims a browser witness. #739’s `genealogy-anchored-expansion` runner does exercise a standalone `file://` lab in Playwright; its zero-drift and reduced-motion checks are evidence about that isolated model only. #739’s separate `/rodosloviye/` browser screenshots concern the existing chronology UI, not G09 L0→Jacob→person→return. Neither substitutes for the owner’s exact product screenshot matrix and complete journey.

## 5. Historical / architecture dispositions against current Product contracts

| Exact Product artifact at `850a1ca…` | Disposition | Context and limit |
|---|---|---|
| `data/genealogy/v2/build/layout-l0.json` (blob `ab042205784cc9f732c243e65fc50501e948798e`) and `scripts/genealogy-build/lib/layout-l0.mjs` | **KEEP / ADAPT as reference geometry and deterministic build-time method** | Static L0 has 10 anchors + 14 clusters and a near-square authored bbox, but uses raw group counts and has no current runtime consumer. Recompute/validate against the admitted data before any Product use; do not restore raw counts as live navigation. |
| `data/genealogy/v2/build/layout-l1-tribes-12.json` (blob `8207513b9b24cfd62ec1be8a5e82a93758f632b8`) | **KEEP / ADAPT as an L1 geometry candidate** | Radius/order/ref fields support a radial reference composition. Geometry does not certify maternal edges: 4 are absent; eleven father links remain pending. |
| `scripts/lib/sheet-engine.js` (blob `854af38e9b3f378a2b4b98b56d6885a49496e881`) and `audit/atlas-preview/sheet-avraam.html` (blob `39502e9b593fc5a026bbb0018d0419aa3f9d7c47`, title says “awaiting G9”) | **KEEP / REFERENCE for print-sheet work; ADAPT only through the owner’s agreed shared primitives** | The sheet renderer/artifact exists; it is not the interactive Product map runtime. It does not justify replacing or duplicating `MapEngine`. |
| `karty/avraam/avraam-app.js` (blob `7c9e65b98e0a26b26d629a7f1f57b4a827fec89f`) | **REFERENCE / RETIRE only after authorized extraction** | Historical legacy code is distinct from current `src/components/karty/avraam/AvraamMap.astro` → shared `MapEngine` bootstrap. Do not restore the old app automatically. |
| Product `karty/_engine/map-engine.js` (blob `213fe2b7d521e0b8df3ed5d3f4c8933be69b3a19`) | **KEEP / incrementally improve the existing map runtime** | Distinct cartographic semantics remain; no evidence here warrants a second geographic engine or using the genealogy graph renderer for maps. |
| PR #738 standalone `prototype/g09-vertical-slice/` and PR #739 `prototype/genealogy-anchored-expansion/` | **EXPERIMENTAL evidence only** | Retain measured hypotheses and negative controls; do not promote those HTML/SVG specimens to a parallel Product lane or visual basis contrary to WAVE 421. |

### W45: independently confirmed, no recovery action indicated

Product PR #2519 is merged (`87d00bc91a6a06e649b95b2e4ac3500c2779c48d`). GitHub API reports its tree as `dd22f7237bfb5021b69d3a3f3d4e505c6f182f71`, identical to the former head `716560175be9f51f120527c79ac2acc2f22e2eb9`; that head remains the current PR’s historical head. The exact current Product `scripts/genealogy-browser-contract.mjs` contains the single-gesture witness and negative checks (around lines 833–1023). The claim “content landed in the squash and original tree is equivalent” is confirmed; do not restore archive code or resurrect the deleted branch.

## 6. Separate current MAPS contract boundary — Product PR #2454

Product PR [#2454](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2454) remains OPEN at head `38846bdd223a48318165c688a773b6af443a5d81`; it is not current `main` and is owned by another lane. On that exact head, the normal Ishod authority-present path in `src/components/karty/ishod/IshodMap.astro` sets Pihahiroth `renderSinglePoint=false`, deletes its `x/y`, retains dossier/story access, and removes the signature payload. The source also has a conditional fail-open branch: when `uncertainty` capability is absent, `transformRoute` sets `resources.authority=null` and returns the raw route. At the pinned route data, raw Pihahiroth still has finite `x:360,y:970`, and its capability list declares both `uncertainty` and `signature`. In the conditional scenario where `uncertainty` is absent from the adapter input, the branch returns that otherwise-raw route; `afterCreate` then skips corridor rendering. Source-level consequence: the missing-capability scenario can reach the shared renderer with the historical point again. This is **a conditional branch risk, not reproduced in a browser and not a current-main/live failure**; the positive authority-present CI does not cover it. The no-point PR’s own reviewer already recorded this exact-head boundary in W72. The appropriate lane-owner test is a negative capability fixture that proves fallback before `createMap`, not an external patch here.

Also source-confirmed on the normal adapted route: the adapter deletes `route.signature` but does not remove the `signature` entry from `route.capabilities`. No present overlay failure was demonstrated; classify this as a contradictory effective-capability contract and a future-consumer risk, not a current user-visible defect. No change made to #2454.

## 7. Verification limits and next useful handoff

- Current Product `main` was rechecked at `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`; Product remained read-only.
- Peer PR files and sources were re-read at their exact heads; data scripts were run only against the pinned immutable JSON in `/tmp` or isolated AuditRepo PR snapshots.
- No Product build, local Product browser baseline, frame-time/FPS run, route/viewports screenshot matrix, live-deployment screenshot, usability study, or owner approval was performed in this pass. **Visual status and actual scene performance remain NOT VERIFIED.**
- The real next product witness belongs to the one designated G09 writer: evolve the actual existing ReactFlow/Dagre route and its legacy five-anchor assertions together; exercise L0 cluster navigation → in-space Jacob/12 sons → evidence-aware person detail → context-preserving return; include missing-Jacob/fabricated-membership/lost-anchor/false-edge negatives; compare original REF04/06/09, current Product before, and exact candidate on the owner-specified desktop/mobile/light/dark/landscape matrix. A green test or a standalone prototype is not visual acceptance.
- For PRs #737–#739, the minimal immediate repair is the missing explicit anchor labels in their own identity files. No changes to those refs were made here.
