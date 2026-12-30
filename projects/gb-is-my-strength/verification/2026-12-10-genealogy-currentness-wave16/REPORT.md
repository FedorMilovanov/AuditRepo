# Genealogy currentness and LEGACY-path reconciliation — wave 16

## Scope and decision

Read-only re-audit of Product genealogy at the latest observed Product `main`, with exact Git-tree paths and the current Product/AuditRepo PR diffs. No Product files were changed.

**No genealogy-to-`LEGACY` move is present on Product main.** The live `/rodosloviye/` route still mounts the classic React Flow app and its 154-person / 181-relation publishable projection. Product #2536/#2614 remain unmerged, owner-rejected foundations; #2632 remains a draft laboratory isolated under `research/component-lab/rodosloviye/`. The current-main Nahor/Bethuel data defect and seven classic-route interaction rows remain open.

This is a **no-count recheck**, not a second Noah retirement or a new Product closure. Current AuditRepo main is `856c59c5f96b27435f4d71bc146fd96414f2c460`; it contains wave 15 (#934, `67 → 65`), merged cycle-26 PR #932, and the merged wave-63 final-census witness #933. That census adds no genealogy row or count change; the active arithmetic remains **41 direct + 3 improvements + 1 residual + 20 systems = 65**. The assigned branch also preserves three narrative-only historical matrix corrections against `856c59c5`: the wave-58/59 run distinction and the wave-10 paragraph's wave-59 hosted-pointer chronology. These correct stale prose without changing any active row, status, closure, or count.

## 1. Current Product tree and live route

Product `main` resolves to `1577c857191c0ca705576b20959d66cd4a7c59e0`, tree `ef894937906ff2f3949258a28f92d65f2acb1583`.

Exact current route/data paths:

- `src/pages/rodosloviye/index.astro` imports `src/components/genealogy/GenealogyTree.tsx` and `data/genealogy/v2/publishable/{persons,relations}.json`.
- `src/components/genealogy/GenealogyTree.tsx` imports `ReactFlow` from `@xyflow/react`.
- Canonical source remains `data/genealogy/genealogy.json`; current projection files are `data/genealogy/v2/publishable/persons.json`, `relations.json`, and `meta.json`.
- The tree has 4,646 recursive path entries. Case-insensitive path-substring counts are 183 containing `genealogy`, 12 containing `rodosloviye`, 195 in their union, and 23 containing `legacy` (these counts include directory entries).

The exact 23 `legacy`-matching tree paths are:

- `audit/reader-579-two-tab/legacy-compat.mjs`
- `data/legacy-reference-ledger`
- `data/legacy-reference-ledger/manifest.json`
- `data/legacy-reference-ledger/references-1.json`
- `data/legacy-reference-ledger/references-2.json`
- `data/legacy-reference-ledger/references-3.json`
- `data/legacy-reference-ledger/references-4.json`
- `docs/LEGACY-SHADOW-RETIREMENT-READINESS-2026-08-06.md`
- `docs/archive/lanes/search-legacy-lazy-init-2026-07-04.md`
- `docs/archive/legacy-audits-retired-2026-07-23.md`
- `docs/refactor-2026/LEGACY_TO_ASTRO_PAGE_MAPPING.md`
- `migration/legacy-reference-path.js`
- `scripts/bible-legacy-authority-regression-test.mjs`
- `scripts/copy-legacy-to-dist.js`
- `scripts/legacy-generators` and `scripts/legacy-generators/cache-bust-source-rewriter-v1.js`
- `scripts/legacy-reference-inventory-audit-contract-test.mjs`
- `scripts/legacy-reference-inventory-audit.mjs`
- `scripts/legacy-reference-path-contract-test.js`
- `scripts/legacy-shadow-retirement-readiness.mjs`
- `scripts/legacy-shadow-wrapper-audit.js`
- `scripts/legacy-source-authority-regression-test.js`
- `scripts/lib/legacy-source-authority.js`

None is a genealogy or `/rodosloviye/` source path. The recursive tree evidence and full exact lists are in `evidence/current-state-facts.json`.

## 2. Mainline and PR-diff check for a move

Product compare windows were checked by exact changed-path list:

| Product compare | Changed paths | Paths containing `genealogy` or `legacy` |
|---|---:|---:|
| `077097203acb57556fc18fbc50c70e0763cafb4c` → `226411435dc5343749f000c1eb2e98833df13a8f` | 142 | 0 |
| `226411435dc5343749f000c1eb2e98833df13a8f` → `1577c857191c0ca705576b20959d66cd4a7c59e0` | 11 | 0 |

Relevant Product pull-request diffs were also inspected at their current heads:

| PR | Current GitHub state | Exact diff result | Disposition |
|---|---|---|---|
| [#2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536) | OPEN, non-draft, behind; 44 paths; head `462af36f…`, base `8d88d384…` | Includes `src/pages/rodosloviye/index.astro`, genealogy components, map and contract paths; no path contains `legacy`. It is not merged into current main. | Owner rejected it as a foundation; its candidate witnesses are not resulting-main acceptance. |
| [#2614](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2614) | OPEN, draft; 25 paths; head `43fa248f…`, base `462af36f…` | Includes `data/genealogy/**`, genealogy components and contracts; no path contains `legacy`. It is based on #2536 and is not merged. | Owner rejected it as a foundation; its 155/182 projection is comparison input only. |
| [#2632](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2632) | OPEN, draft; 14 paths; head `4a0ce6f…`, base current main `1577c857…` | All 14 paths are under `research/component-lab/rodosloviye/`; no `src/`, canonical `data/genealogy/`, generator, route, or `legacy/` path changed. | The PR body says the owner rejected #2536/#2614. It calls for a separate integration step after direction selection; its draft is not an integration or release. |

The isolated #2632 candidate checks observed at head `4a0ce6f` (including `Candidate Merge Gate`, `Build and audit production-like candidate`, and `production-like-contract`) were successful. That candidate result does not change the current Product tree. AuditRepo #930’s folio inventory references an earlier #2632 revision `488b0b5`; the later Product delta to `4a0ce6f` changes `README.md`, `plates.js`, and `verify.cjs`, so #930 is not an exact-current-head runtime witness.

## 3. Current-main genealogy data and row boundary

A fresh read of the Product-main blobs confirms:

- Raw genealogy: 154 persons; publishable projection: 154 persons / 181 relations.
- `nahor_serug.children` still contains `terah` and `bethuel`; `bethuel.father` remains `nahor_serug`.
- `terah.children` still references the absent `nahor_haran`.
- The publishable relation `nahor--gen-11-22 → bethuel--gen-22-22` remains; `nahor--gen-11-26` is absent.
- A fresh count finds 59 raw `children` references whose target IDs are absent from the person set.

Thus `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` remains OPEN. Merged AuditRepo #932 adds cycle-26 evidence and supersession clauses to the matrix’s EDGE and NAHOR rows: its #2632 show-slice demonstrates a candidate navigation result, while the 154/181 control slice excludes the disputed relation by construction. This is useful candidate provenance, not a Product-main repair.

Wave 15 already retired `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` as **candidate-only**, not as a shipped Product fix. The gate run `52647769744` at `f2563e0d5d34a9c5bc4b50456d82306636b30725` passed on tree `ef894937…`, identical to current Product main. Wave 16 confirms that disposition; it does not remove another row. The seven classic-route interaction rows remain OPEN, and no new interaction acceptance is claimed here.

## 4. AuditRepo main and relevant PR status

The live AuditRepo main is `856c59c5f96b27435f4d71bc146fd96414f2c460`:

| PR | Current state | Effect relevant to this recheck |
|---|---|---|
| [#931](https://github.com/FedorMilovanov/AuditRepo/pull/931) | Merged at `dec61c0c…` | Previous wave-62 baseline was 67 after source-link closure. |
| [#934](https://github.com/FedorMilovanov/AuditRepo/pull/934) | Merged at `2cb7a73d…` | Wave 15 closed the map-engine row and retired Noah as candidate-only; matrix became 65 (41 direct + 3 + 1 + 20). |
| [#932](https://github.com/FedorMilovanov/AuditRepo/pull/932) | Merged at `fdec6122…` | Adds the cycle-26 folio evidence, two frame images, and matrix-only candidate supersession clauses; no arithmetic/status change. |
| [#933](https://github.com/FedorMilovanov/AuditRepo/pull/933) | Merged at `856c59c5…` | Final census at Product `1577c857`: 72 runs / 89 checks, zero failures. Its five-path AuditRepo update makes no genealogy-row or count change. |
| [#935](https://github.com/FedorMilovanov/AuditRepo/pull/935) | OPEN, non-draft, behind; head `ef36c8bc…` on `arena/084415e4-auditrepo` | Separate scoped cross-project revalidation, 11 AuditRepo paths and no Product source files. Its PR-body headline still says 68, while the attached report notes 65 after #934; it is not evidence of a Product path move and is not the assigned branch. |
| [#929](https://github.com/FedorMilovanov/AuditRepo/pull/929) | OPEN, dirty/conflicting; head `b61c9975…` | Forensic proposal; not a current Product integration. |
| [#930](https://github.com/FedorMilovanov/AuditRepo/pull/930) | OPEN, draft, behind; head `6500429f…` | Frame folio only; bound to an earlier Product #2632 revision as noted above. |

The assigned branch is `arena/4e10987e-auditrepo`; its remote tip before this wave was `02bf1406…`. The branch assignment says `pr_open`, but GitHub’s exact-head open-PR query returned no PR for this branch at the evidence refresh point. #933 is now merged, while #935 uses another branch; neither is treated as this assignment’s PR. The discrepancy is documented and left unresolved here: no PR was created, closed, or substituted.

## 5. Matrix and promotion guardrails

- Latest main count: **41 direct + 3 improvements + 1 residual + 20 systems = 65 active units**. Wave 16 makes no active-row, status, closure, or count change.
- The Noah candidate-only retirement and map-engine closure were already recorded in merged wave 15; do not apply them again.
- Nahor/Bethuel remains OPEN; the seven React Flow interaction rows remain OPEN. No candidate pass on #2536/#2614/#2632 is resulting-main acceptance.
- The assigned branch's three narrative-only matrix corrections retain the exact wave-58/59 distinction: `52553050977` is the single Pages deploy; `52558041663` is the separate witness-ledger run. The wave-59 paragraph records the closed promotion lane, and the wave-10 paragraph records its hosted-pointer chronology. This corrects stale wording on current main; it does not reopen the lane or alter a count.
- Product remains read-only. No new owner sign-off, live browser acceptance, physical-device verification, or screen-reader acceptance is claimed.

## Evidence file

`evidence/current-state-facts.json` records the Git tree, public-file blob SHAs, exact path inventories and compare lists, current Product/AuditRepo PR refs, checks, and the raw/publishable data counts used above.

## AuditRepo validation

- `python3 scripts/validate_audit_repo.py` — PASS.
- `python3 scripts/check_matrix_coverage.py --project projects/gb-is-my-strength --verbose` — PASS against the current 65-row tree: 0 direct-witness gaps, 0 historical-only active IDs; 2,295 evidence-only IDs are non-blocking.
- `python3 -m json.tool projects/gb-is-my-strength/verification/2026-12-10-genealogy-currentness-wave16/evidence/current-state-facts.json` — PASS.
- Wave 16 Product path/data, current-main count, historical-boundary, and PR-state assertions plus `git diff --check` — PASS.
