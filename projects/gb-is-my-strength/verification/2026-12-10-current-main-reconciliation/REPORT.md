# Product current-main reconciliation — follow-up at `226411435`

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **Audit package:** follow-up current-head recheck after AuditRepo waves 60–61, Product PR #2626, and AuditRepo waves 13/#923
- **Previous Product anchor:** `63c832e926de6eacf8ea929f5be7c4dacd225cb5`
- **Current Product main:** `226411435dc5343749f000c1eb2e98833df13a8f`
- **Relevant merge:** Product PR #2626, merge `226411435`, head `8a788e08ce525f3e3ffe1dd2f378be0f493ab78e`
- **Evidence class:** current-main source/deployment/candidate reconciliation; not an owner-visual acceptance certificate

## Decision boundary

This follow-up refreshes the earlier reconciliation after MAX/Product advanced the Product main. Product remained read-only. Evidence from open or candidate branches is retained as branch evidence and is not promoted to Product-main acceptance.

The W13 source defect persists unchanged at the latest Product head. Product PR #2626 did land a bounded skip-link repair; the later wave-13 source/contract recheck records 74 targets with `tabindex`, 19 remaining source target gaps, and a seven-route landmark-gap baseline, so the skip-link row is narrowed, not closed. Wave 13 also admits the distinct Nahor/Bethuel genealogy data-integrity row and reconfirms the map-engine, glossary, and dependency lanes as open. Wave 61 separately admits the current-main Source Link Audit hard-error row from its recorded CI annotations; the static Source Link contract result is not conflated with that network-audit failure. The #2536/#2614 SpatialAtlas/classic and history/back witnesses remain candidate-only because the current Product tree still has no candidate `?atlas=classic` implementation. Active arithmetic remains **44 direct + 3 improvements + 1 residual + 20 systems = 68**.

## Current-head reconciliation

| Boundary | Current evidence | Disposition |
| --- | --- | --- |
| Product `main` `226411435` | 21 commits ahead of the prior `63c832e9` anchor; PR #2626 is merged | Governing source identity |
| W13 map glue | Same component blob `ea5a26dcbac574aaaefa1d5ae825c259c59e6ff6`; same engine blob `09b63f4371d4ea382d364c3bbc928979f6734209`; same SHA-256 `66c6ad36a9d15d338217880b73a085e981f66bc50d88b9984a6b795b90eb7024`; two free `map.refreshLabels()` calls remain | `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` remains **OPEN-CURRENT** |
| Skip-link repair | PR #2626 resulting-head hosted contract: 116 routes × 1440/390, 738/738 checks; form A `17 → 0`, form B `73 → 63`. Wave-13 current-main source/contract recheck records `74` targets with `tabindex`, `19` source target gaps, and `LANDMARK_GAP_BASELINE = 7` live routes | `GBS-SKIP-LINK-TARGET-FOCUS-OMITTED` remains **OPEN-CURRENT**, narrowed |
| Genealogy data | Wave-13 direct inspection of the live publishable `/rodosloviye/` projection finds Bethuel attached to `nahor_serug`, missing `nahor_haran`, `59` dangling child references, and `13` asymmetric parent links | `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` remains **OPEN-CURRENT** |
| G09 candidate | MAX child #2614 at `43fa248f67549b8226029ee78add5715deccb8a5` reports candidate classic Back/Forward and bounded keyboard/Noah evidence; AuditRepo #921 independently re-verified the candidate keyboard/history/L0 claims | Candidate-only informational provenance; no current-main closure or current-main classic-history row |
| Dependency contract | Wave-13 recheck confirms lockfile pins `parse5@7.3.0`, `svgo@4.1.0`, `css-select@6.0.0`, and `nth-check@2.1.1`; the scheduled security contract remains fail-closed with open PR #2630 | `SYS-DEPENDENCY-ADVISORY-LIFECYCLE` remains **OPEN** as a system lane |
| Source Link audit | Wave 61 current-main run `52635047477` has four recorded annotations: two corroborated HTTP 404s and two `UNABLE_TO_VERIFY_LEAF_SIGNATURE` annotations for content independently verified alive; the earlier `63c832e9` run recorded seven annotations | `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` remains **OPEN-CURRENT**; static Source Link contract success is separate and no inference exceeds the annotations |
| Promotion/live | Three consecutive promoted heads through `226411435`; wave-60 platform fetch reads live `current.json` with release/control SHA equality | `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` remains a verified retired closure |

## W13 current-main source witness

At Product `main@226411435`, `src/components/karty/avraam/AvraamMap.astro` still loads `/karty/avraam/atlas-w13/66c6ad36a9d15d33-map-engine.js`. The engine remains byte-identical to the previously audited W13 blob and still contains:

- `artwork.onchange` → `map.refreshLabels()` at generated source line 4208;
- `afterprint` → `map.refreshLabels()` at generated source line 5347;
- no current-main binding for that `map` at those call sites.

The 21-commit comparison from `63c832e9` to `226411435` contains no W13 engine/component path change. Open PR #2536 remains divergent and is not a current-main repair. The W13 row therefore remains **OPEN-CURRENT**. Closure still requires a resulting-main witness for artwork switching, `afterprint`, and museum-close with zero `map is not defined` errors, observable label refresh, and unchanged `body[data-art]` theming.

## Skip-link resulting-head boundary

Product PR #2626 merged at the current head after a hosted production-like Chromium sweep. Its report records 738/738 checks, eliminates the two directly measured forms of the original defect, and makes the remaining 63 route instances explicit and owner-attributed. Wave 13 then re-read the exact current-main source and skip-link contract: `74` target nodes carry `tabindex`, `19` source target nodes remain without it, and `LANDMARK_GAP_BASELINE = 7` live routes are routed to `landmarkGaps` instead of asserting focus landing. These are complementary boundaries, not a zero-gap closure: the remaining route owners and source targets still require repair and a contract run that asserts focus landing. This AuditRepo environment does not have a launchable browser executable, so no local browser acceptance or owner visual acceptance is claimed here.

## Wave-13 current-main defect admission

AuditRepo #923 added an exact-head Product `main@226411435` recheck at `projects/gb-is-my-strength/verification/2026-12-29-wave13-gb-main-22641143-matrix-reverify/`. Its committed facts reproduce the map-engine interval leak and glossary network-recovery failure, reconfirm the open dependency-advisory lifecycle, and admit `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` as one distinct direct current-main row. The genealogy witness is source/data and publishable-projection evidence; it is not a browser, visual, owner, or live acceptance certificate. Product PR #2614 remains an open candidate branch and is not treated as the resulting-main repair for this row.

## Wave-61 Source Link audit boundary

AuditRepo #924 admits `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` from the current Product-main `Source Link Audit` annotations. Run `52635047477` at `226411435` records four hard-error annotations: two HTTP 404s independently corroborated dead (`biblegateway` Col.1.23 and `lilys.ai` note 913688) and two `UNABLE_TO_VERIFY_LEAF_SIGNATURE` annotations for `penelope.uchicago.edu` content independently verified alive. The prior run `52553050843` at `63c832e9` recorded seven annotations; the three nature/doi failures from that earlier head were repaired in the delta. This row is a network-audit failure only: static Source Link contract success, locator presence, `_blank`/`noopener`, and live/browser acceptance remain separate boundaries, and no conclusion is drawn beyond the recorded annotations. Closure requires a resulting-main `Source Link Audit` run with zero hard-error annotations.

## G09 candidate-only boundary

AuditRepo #919 added MAX's child-candidate report for Product #2614 at `43fa248f67549b8226029ee78add5715deccb8a5`, including candidate classic Back/Forward behavior, a bounded keyboard relation interaction, and the Noah/L0 probe. AuditRepo #921 then independently re-verified those candidate claims at the same Product #2614 head: the cycle-23 receipt records the bounded keyboard census, relation-inspector focus return, URL-level history restoration, and five-anchor/L0 checks. The receipt explicitly keeps the witness on the candidate branch and reports no Product-main closure. The latest Product main tree still uses the native `GenealogyTree` surface and has no candidate SpatialAtlas/classic implementation or `?atlas=classic` toggle. The composition and classic-history/back IDs therefore remain informational aliases; neither is silently promoted to a current-main defect or closure.

## Promotion/live and workflow boundary

Wave 60 records three consecutive promoted Product heads: `63c832e92` (deployment `8935275636`), `1ff91e946` (deployment `8942602774`), and `226411435` (deployment `8945392464`). The current-head deploy run `52635047473` succeeded, the Deployment Witness Ledger run `52639944351` succeeded, and the platform live readback records:

- `releaseSha == controlPlaneSha == 226411435dc5343749f000c1eb2e98833df13a8f`;
- run `52635047473-1`;
- immutable path `/deployments/226411435dc5343749f000c1eb2e98833df13a8f/52635047473-1.json`;
- candidate digest `sha256:527419e9672de26746598eb9be81d62c2e844aee816497835c4e281cf11d1aff`.

This is independent live-pointer evidence, not merely a successful deployment status, and it sustains the existing promotion-stall closure. The sandbox's direct curl route remains HTTP 000; the platform fetch and committed wave-60 receipt are the evidence boundary. The separate `Source Link Audit` run `52635047477` failed and remains a network-audit result, not a static-contract or promotion conclusion.

## Canonical consequences

- `MASTER_BUG_MATRIX.md`: moved the current-head identity to `226411435`; narrowed the skip-link row with the wave-13 source/contract boundary; added the Nahor/Bethuel and Source Link Audit direct rows; reconfirmed map-engine, glossary, and dependency lanes; kept W13 open-current, candidate-only G09 provenance, and the wave-60 promotion closure; arithmetic is 68.
- `CLOSURE_LEDGER.md`: records the follow-up current-head recheck, wave-13 defect admission, wave-61 Source Link Audit admission, the W13/skip-link/G09 boundaries, and the wave-60 live-pointer witness.
- `MATRIX_ID_ALIASES.json`: keeps G09 composition/history as informational and retains the independently verified promotion closure; no alias is created for either new direct row.
- `evidence/current-main-facts.json`: records the latest Product head, exact W13 identities, wave-13 source/runtime/genealogy facts, wave-61 Source Link annotations, skip-link narrowing, candidate relations, workflow/deployment identifiers, live pointer identity, and arithmetic.

No Product source or workflow was changed. Historical 63c832e9 evidence remains preserved and is not overwritten as if it were a 226411435 witness.
