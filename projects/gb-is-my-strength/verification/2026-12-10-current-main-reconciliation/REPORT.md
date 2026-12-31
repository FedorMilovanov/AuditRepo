# Product current-main reconciliation — `63c832e9`

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **Audit transaction:** 2026-12-10 (`arena/72d45781-auditrepo`)
- **Product main:** `63c832e926de6eacf8ea929f5be7c4dacd225cb5`
- **Merged change at this head:** Product PR #2616, merge parent `6bc57ac44278699898bb8bca739a5b6462beefb1`, PR head `cb366391df376472824548186a7d65146b225166`
- **Evidence class:** current-main source/build/CI reconciliation; not a live or owner-visual acceptance certificate

## Decision boundary

This package reconciles the incoming candidate closures and the current Product branches. Product was read-only. Evidence from open PR #2536 (`462af36f…`) and open PR #2622 (`9377cbd9…`) is retained as branch evidence and is not promoted to Product-main acceptance.

The current Product main source still contains the W13 `map.refreshLabels()` free-reference defect. The W13 candidate closure observed on PR #2536 therefore cannot retire the current-main row. Conversely, the G09 classic-history finding was observed only on the open #2536 candidate and is not admitted as a current-main defect: the current `63c832e9` tree uses the native `GenealogyTree` route and has no candidate `?atlas=classic` implementation. The canonical arithmetic is **42 direct + 3 improvements + 1 residual + 20 systems = 66** at current main: the three wave-11 direct admissions remain, the candidate-only G09 rows are removed from active arithmetic, and the exact current-main W13 row is admitted.

## Branch and head reconciliation

| Branch/evidence | State | Disposition |
|---|---|---|
| Product `main` `63c832e9` | Current exact head; PR #2616 merged | Governing source identity |
| Product PR #2536 `462af36f` | Open candidate; not an ancestor of current main | G09/W13 candidate evidence only; no current-main closure |
| Product PR #2622 `9377cbd9` | Open Reader candidate; diverged from current main (`main` is ahead 6 and candidate is ahead 14 in the API comparison) | Reader evidence remains candidate/hold, not current-main acceptance |
| Product PR #2616 `cb366391` | Merged into `63c832e9` | Release/SW and retained Reader-contract changes are current source, but do not close the visual/owner rows |

## Current-main build and workflow boundary

The exact Product `63c832e9` archive was built in the disposable `/tmp/product-head-63c832e9-audit` root with Node `22.23.4`, `GB_BUILD_INSTANT`, and the production-like pipeline. The build completed with exit `0`: 699 files checked, 115 pages built, 1,088 legacy files copied, and the post-build guards passed. This is a source/build witness only.

Exact-head workflow readback recorded in the audit transaction:

- Reader Controls `52553050743`: **success**
- Reader Linear `52553050938`: **success**
- Runtime Interactive `52553050890`: **success**
- Source Link Audit `52553050843`: **failure** — five HTTP 404s and two Penelope TLS leaf-certificate failures, plus the exit annotation
- Grok `52553051114`: **cancelled**
- Atlas interaction browser acceptance: **blocked** — no launchable Playwright Chromium/WebKit executable in this sandbox; no browser pass is inferred

The Atlas source gate was still run over all 11 maps: **5 pass / 6 G2 fail**. The independent marker-pile audit classified **43 intentional / 0 unintentional** piles. The six G2 reds remain a structural policy/allowlist and CI-wiring boundary, not 43 automatically user-visible defects.

Promotion run `52553050977` / job `162617063538` and deployment `8935275636` for `63c832e9` completed successfully. The independent wave-59 live `current.json` equality witness is retained in the canonical ledger and closes `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED`; this reconciliation does not use that system closure to close W13 or either candidate-only G09 row.

## W13 current-main source witness

`AvraamMap.astro` at the exact current main loads the W13 engine `66c6ad36a9d15d33-map-engine.js`. In that exact blob:

- `artwork.onchange` calls `map.refreshLabels()` at generated source line 4208;
- the `afterprint` handler calls `map.refreshLabels()` at generated source line 5347;
- there is no current-main binding for that `map` at those call sites; the similarly named `map` values elsewhere are local data objects or function parameters.

This is a current-main source defect. The candidate #2536 fix (`atlasMap?.refreshLabels()` / scope-bound `map`) is not merged into `63c832e9`. The canonical W13 row is therefore **OPEN-CURRENT**, with closure requiring a resulting-main witness for artwork switching, `afterprint`, and museum-close plus zero `map is not defined` errors.

Source identities and excerpts are in [`evidence/current-main-facts.json`](./evidence/current-main-facts.json).

## Search/source-link and live limits

The Source Link Audit failure is retained as a failed network audit, not converted into a static-contract failure: static source-link, evidence, and trigger contracts passed, while the listed external links were unavailable or certificate-invalid from the exact-head job. The successful promotion/deployment workflow is retained separately from live pointer identity. No owner visual approval, live release identity, Print acceptance, accessibility acceptance, or cross-engine browser acceptance is claimed by this reconciliation.

## Canonical changes

- `MASTER_BUG_MATRIX.md`: removed the candidate-only G09 classic-history row from active current defects; admitted the current-main W13 row; retained the independently verified wave-59 promotion-stall closure; updated active arithmetic to 66 units.
- `CLOSURE_LEDGER.md`: appended a correction that the #2536 G09 composition/classic/W13 closures are candidate-only and not current-main closures; recorded the current-main W13 source witness and kept the independently verified wave-59 live-pointer closure separate.
- `MATRIX_ID_ALIASES.json`: reclassified candidate-only composition/classic tokens as informational, removed the retired canonical W13 registry entry because W13 is active again, and retained `F-W13-1` as an alias to the active W13 canonical row.

No Product source or workflow was changed.
