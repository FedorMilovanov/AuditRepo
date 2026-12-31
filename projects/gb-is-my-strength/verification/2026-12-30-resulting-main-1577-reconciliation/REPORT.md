# Product resulting-main reconciliation — `1577c857`

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **Product main:** `1577c857191c0ca705576b20959d66cd4a7c59e0`
- **Previous AuditRepo current-main anchor:** `226411435dc5343749f000c1eb2e98833df13a8f`
- **Evidence class:** resulting-main source, ancestry, and workflow reconciliation; not an owner-visual or live-release certificate
- **Machine receipt:** `evidence/current-main-1577-facts.json`
- **Receipt generator:** `audit_current_main_1577.mjs`

## Decision boundary

This package reconciles the active AuditRepo matrix against the Product resulting main only. It does not apply the preservation stash, promote Product draft branches, or treat prototype/isolated research surfaces as Product authority. Product source was inspected read-only from the exact `1577c857` tree.

This receipt records the branch's controlled `68 → 66` Product-resulting-main transaction. While the work was in progress, AuditRepo `main` advanced through merged PR #934 / commit `2a72050d` with a separate current-main genealogy reverify. This branch incorporates that newer AuditRepo main evidence as well: `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` is retired as candidate-only/stale-invalid on the resulting Product tree, so the final active matrix in this checkout is `41 direct + 3 improvements + 1 residual + 20 systems = 65`. The `66` figure below is the intermediate state before that separately evidenced retirement, not the final active arithmetic.

Two previously admitted direct rows have resulting-main proof and are retired from the intermediate active arithmetic:

1. `GBS-MAP-ENGINE-HOLD-ZOOM-AND-PROGRESS-INTERVAL-LEAK` — Product #2627 merged at `58fc13ca`; its Map Engine correctness workflow `52646614658` passed. The map engine's tracked interval cleanup, destroy cleanup, and cancellation paths are present on the resulting Product tree, and the relevant map paths are unchanged from the #2627 merge through `1577c857`.
2. `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` — Product #2631 merged at `1577c857`; Source Link Audit run `52655323669` passed the production-like build and audit job with zero hard-error findings. The two dead source locators were replaced, while incomplete TLS-chain outcomes remain guarded warnings only after the auditor's certificate/reachability checks.

The Nahor/Bethuel genealogy row remains open because Product main still carries the defect. Product #2614, #2632, and AuditRepo #930 remain candidate-only and are not promoted by this reconciliation.

## Resulting-main facts

| Boundary | Exact evidence | Disposition |
|---|---|---|
| Product identity | `HEAD == 1577c857191c0ca705576b20959d66cd4a7c59e0` | Governing source identity |
| Map repair ancestry | #2627 merge `58fc13ca18b32515dc9c6ea8ed041bf00df4d81f`; workflow `52646614658`, job `correctness-contract`, conclusion `success`; the resulting main includes the merge | Retire `GBS-MAP-ENGINE-HOLD-ZOOM-AND-PROGRESS-INTERVAL-LEAK` |
| Map lifecycle source | `karty/_engine/map-engine.js` has a tracked `_intervals` set, routes progress and hold-to-zoom timers through `_ti`, clears intervals in `_cleanupAll`, and binds `pointercancel`, `touchcancel`, `blur`, and `pagehide` cancellation paths | Bounded resulting-main proof; no broader map visual acceptance inferred |
| Map path stability | Relevant Map Engine correctness paths and contract paths are unchanged from the #2627 resulting merge through `1577c857` | No stale post-merge source substitution |
| Source Link repair | #2631 merged at `1577c857`; workflow `52655323669`, job `source-links`, `Source link audit (production-like dist)` step, conclusion `success` | Retire `GBS-SOURCE-LINK-AUDIT-HARD-ERRORS-ON-MAIN` |
| Genealogy source/data | Raw and publishable sets remain `154` persons / `181` relations; `nahor_haran` is absent; `bethuel.father == nahor_serug`; `nahor_serug.children` still includes `bethuel`; counts remain `59` dangling child references and `13` asymmetric parent/child links | Keep `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` **OPEN-CURRENT** |
| Genealogy current surface | `/rodosloviye/` still uses the canonical `src/components/genealogy/` and `data/genealogy/v2/publishable` surface; no current-main SpatialAtlas/classic implementation or genealogy legacy move was established | Do not promote candidate composition/history evidence |
| L0 genealogy candidate row | AuditRepo wave-15 evidence on Product `1577c857` confines the Noah L0 red witness to rejected legacy #2536; `scripts/genealogy-browser-contract.mjs:1337` passes on the main-identical genealogy tree (`52647769744` @`f2563e0d`) | Retired as stale/invalid by current AuditRepo main; not a Product defect closure inferred from #2614 |
| Candidate #2614 | Product draft head `43fa248f67549b8226029ee78add5715deccb8a5`; its Nahor repair is not an ancestor of Product `1577c857` | Candidate-only |
| Candidate #2632 | Product draft head `4a0ce6f719b32fc32a2fd5aeeccc750db3fe952e`; isolated `research/component-lab/rodosloviye/`, no public route/release/data-generator mutation admitted | Candidate-only |
| AuditRepo #930 | Draft head `6500429fc04e2efd5661e614d3b350fb1323c019`; frames/inventory only | Candidate-only; no Product-main acceptance |
| W13 | Relevant W13 component/engine paths are unchanged from the prior `226411435` anchor | Keep `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` open; do not conflate it with the retired shared map lifecycle row |

## Arithmetic transaction

The preceding active matrix was `44 direct + 3 improvements + 1 residual + 20 systems = 68`. Exactly two direct rows now have resulting-main closure proof. The reconciled active matrix is:

- **42 direct defects**
- **3 verified necessary improvements**
- **1 narrowed residual**
- **20 system verification lanes**
- **66 active units total**

No Nahor/Bethuel genealogy row was closed, and no candidate-only evidence was counted as resulting-main proof. The separate wave-15 L0 retirement is based on current-main contract evidence, not on candidate #2614/#2632 behavior.

### Final active arithmetic after AuditRepo wave 15

The current merged AuditRepo main follow-up (`PR #934`, `2a72050d4b00856728d0044c11516675c69a6918`) retires the separate `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` candidate-only/stale row. Therefore the final active matrix published by this branch is **41 direct + 3 improvements + 1 residual + 20 systems = 65**. The Nahor/Bethuel row remains open.

## Evidence and limitations

- The machine receipt records exact Product-tree counts, genealogy source hashes, relevant-path diffs from `226411435`, lifecycle-source markers, workflow identities, and candidate boundaries.
- Workflow proof is GitHub Actions evidence for the named Product heads. This package does not claim a fresh local browser run, owner visual approval, or a live deployment readback.
- The historical wave-61 and wave-13 admissions remain in the ledger/matrix chronology as provenance. They are not active rows after this controlled reconciliation.
- The later AuditRepo wave-15 receipt is `../verification/2026-12-30-wave15-gb-main-1577c857-reverify-and-genealogy-reset/REPORT.md`; it is the authority for the separate L0 stale/invalid retirement and the final `65` arithmetic.
