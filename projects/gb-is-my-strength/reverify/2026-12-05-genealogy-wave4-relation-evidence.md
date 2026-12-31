# Wave 4 relation-evidence current recheck — 2026-12-05

**Disposition:** current source/projection counter refresh only. This is not a full Wave 4 remeasurement, editorial certification, runtime acceptance, or publication authorization.

## Product anchor

- Product repository: [FedorMilovanov/gb-is-my-strength](https://github.com/FedorMilovanov/gb-is-my-strength)
- Product `main`: [`132dcbbeae7bf5d3182d69a8594bd897cca673f6`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/132dcbbeae7bf5d3182d69a8594bd897cca673f6)
- `data/genealogy/v2/publishable/meta.json` blob: `8909eacde5260d14bf119e706b69e2042972b061`
- `data/genealogy/v2/publishable/relations.json` blob: `879f9f99914c380e46bdf9e7b6601ae606b93ff7`
- Current meta status: `curated-subset-release-candidate`; 154 curated persons from 3,056 raw persons; `completeness: partial-by-design`.
- Raw corpus status remains `phase1-draft — НЕ подключать в рантайм до exit-критериев Phase 1`.

Sources:
- [meta.json at Product main](https://github.com/FedorMilovanov/gb-is-my-strength/blob/132dcbbeae7bf5d3182d69a8594bd897cca673f6/data/genealogy/v2/publishable/meta.json)
- [relations.json at Product main](https://github.com/FedorMilovanov/gb-is-my-strength/blob/132dcbbeae7bf5d3182d69a8594bd897cca673f6/data/genealogy/v2/publishable/relations.json)

## Current relation-evidence count

The current Product main projection contains **181 relations**:

| Relation class / authority | Reviewed | Pending |
|---|---:|---:|
| Explicit v1 parent fields | 41 | 118 |
| Curated children-index parent additions | 12 | 0 |
| Reciprocal spouse fields | 0 | 9 |
| Explicit qualified textual annotation | 1 | 0 |
| **Total** | **54** | **127** |

Cross-checks against `meta.json`:
- `relations = 181`
- `parentRelations = 171`
- `spouseRelations = 9`
- `legalParentRelations = 1`
- `relationEvidenceReviewed = 54`
- `relationEvidencePending = 127`
- `directScriptureRelations = 53`

The 54 reviewed items therefore include 53 direct-scripture relations plus one separately qualified textual/legal annotation. The 127 pending items are 118 explicit-field parent relations and all nine reciprocal spouse relations.

## Why the counter changed

[Product PR #2442](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2442) is merged. Its merge commit is [`c460e5d66d812f148372fe567c1d460443c682a2`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/c460e5d66d812f148372fe567c1d460443c682a2). The 12 reviewed children-index maternal relations are now present on current Product main. This changes the earlier relation-evidence counter from **42 reviewed / 139 pending** to **54 reviewed / 127 pending**.

## PR #2450 is branch-only, not current main

[Product PR #2450](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2450) remains OPEN / DRAFT at head `8adb88d09457ff8339687bb3c0e946b03551cb54`. Its branch-local `meta.json` reports **62 reviewed / 119 pending** after eight additional spouse annotations. It is not merged and does not change current Product main. Do not report 62/119 as the current released Product counter.

## Acceptance boundary

- The old **42/139** figure remains a valid historical snapshot for the dated 2026-09-30 / 2026-10-01 remeasurement; it is no longer the current Product main relation-evidence count.
- The current counter is **54/127** at Product main `132dcbbe`.
- The 118 pending explicit-field parent relations and nine pending spouse relations remain unresolved evidence debt. This remeasurement does not certify or authorize them for asserted runtime topology.
- G01 source-data corrections and G02 runtime evidence gating remain separate open work. No source-level correction, relation promotion, or runtime policy change is claimed here.
- The raw RU-name review queue (**2,825**) and raw-layer counts were not remeasured in this pass; retain their prior dated evidence rather than presenting them as freshly verified.
- No browser, live-site, deployment, or release witness was collected. This note makes no production/live claim.

This is a dated revalidation of one Wave 4 counter, not a second active MASTER item and not a change to the Phase-1 raw-corpus status.
