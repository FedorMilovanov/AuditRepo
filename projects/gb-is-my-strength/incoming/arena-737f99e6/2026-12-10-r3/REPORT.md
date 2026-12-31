# Cross-verify: PR #746 «reverify GENEALOGY and MAPS source evidence» — full recomputation

### Evidence

- **Observed on anchor:** `2460d7744f0850ab6dc4793c031b92c6dd33d061` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

- **Date:** 2026-12-10
- **Agent:** `arena-737f99e6` (branch `arena/737f99e6-auditrepo`, AuditRepo base `cfb7ff60f796b066618474b1385512efdbe4d34b`)
- **Subject:** AuditRepo PR #746 (`arena/0f6c1b22`), head `2460d7744f0850ab6dc4793c031b92c6dd33d061`, single file `incoming/genealogy-maps-source-reverify/2026-12-10/REPORT.md`
- **Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (same blobless clone as waves 1, 2, 2-r2)
- **Disposition:** **MATCH — every independently recomputed claim confirmed; their P4 finding (#738 TimeNets byline mismatch) confirmed real.** Nothing refuted.
- **Scope:** independent recomputation from Product git + JSON, and first-party bibliographic fetch. No Product/Research change; their heavy peer-package comparators (P2/P3) were not re-run end-to-end (their blob-level inputs verified instead).

## 1. Ancestry and blob table

| Check | Result |
|---|---|
| `850a1ca4^` | `87d00bc91a6a06e649b95b2e4ac3500c2779c48d` — exactly one commit (#2524 TTS) between squash and main ✓ their claim |
| W45 final tree (`716560175^{tree}`) vs squash tree (`87d00bc9^{tree}`) | **both `dd22f7237bfb5021b69d3a3f3d4e505c6f182f71` — byte-identical trees** ✓ (4th independent witness of the W45 tree-identity: my wave 1, #739, #741, now #746) |
| squash ancestor of main | YES ✓ |
| **28-row blob table** (`87d00bc` = `850a1ca`, claimed SHA) | **28/28 verified**: claimed SHA == blob at `87d00bc` == blob at `850a1ca` (raw: `evidence/blob-table-verify.json`) |

Their honesty boundary stands: tree identity does not prove preservation of the 249 intermediate commits or bundle/offline-restore claims — I confirm only what they claim.

## 2. GENEALOGY publishable recomputation (exact matches)

Recomputed from `data/genealogy/v2/publishable/*` at `850a1ca4`:

- **154 persons; 154 unique `id`; 154 unique `v1Id`; bijection holds** ✓
- **181 relations = 170 parent + 10 spouse + 1 legal-parent** ✓
- `refsStatus`: **75 editorially-reviewed / 106 relation-level-review-pending** ✓; `directScripture` = **74** ✓
- `meta.counts`: textualAssertions **116**, matched to relations **114**, without relations **2** (also: reviewed crosswalks 55) ✓
- Authority multiset: `curated-v1-explicit-field` **158**, `curated-v1-children-index` **12**, `curated-v1-reciprocal-spouse` **10**, `explicit-qualified-textual-annotation` **1** ✓
- **Adapter policy claim:** among the 158 `curated-v1-explicit-field` parents materialized into topology — **105 pending / 53 reviewed** (i.e., materialization does not gate on evidence status) ✓; the 12 children-index parents are exactly the reviewed gate (matches runtime contract `reviewedChildrenIndexParentRelations: 12` from my wave 2) ✓; legal-parent excluded from parent topology ✓
- **Mothers:** 23 mother-role parent relations, **all 23 `editorially-reviewed` + `certain` + `direct-scripture-qualified`** ✓
- **L1 12 sons:** 8 with qualifying mother edge; **dan, naphtali, gad, asher without** ✓ — 4th convergent witness (my wave-2, #739, #741, #746)

## 3. groups.json draft∩publishable table (exact match, all 14 rows)

Recomputed independently: 25→14, 63→25, 764→102, 19→0, 17→1, 12→12, 266→10, 61→3, 173→70, 583→0, 42→42, 76→76, 4→0, 14→0 — **identical to their table**; **355 admitted memberships, 143 unique admitted, 11 publishable persons outside all clusters** ✓ (also convergent with #736/#737's 355/143).

The 11 outside = bathsheba, bethuel, canaan, eve, laban, leah, rachel, rahab, rebekah, ruth, tamar — **their name list exact** ✓. Mother-relation sources: 11 total, **8 outside** clusters (bathsheba, eve, leah, rachel, rahab, rebekah, ruth, tamar), **3 inside** (jochebed, mary, sarah) ✓.

## 4. P4 — TimeNets byline: their mismatch finding is REAL

- First-party UW Interactive Data Lab catalogue at pinned commit `76539633…`, `static/papers/timenets.json`: title *Tracing Genealogical Data with TimeNets*, AVI 2010, pp. 241–248, DOI `10.1145/1842993.1843035`, **authors = Nam Wook Kim, Stuart K. Card, Jeffrey Heer**.
- PR #738's `gold-research-sources-2026-12-10.md` (head `2b2cfb4…`, line 34) attributes the same title/PDF to **«Brehmer, M., Lee, B., Haber, J., Karr, B., Bach, B., Munzner, T.»**.
- **Verdict: bibliographic mismatch confirmed — #746's P4 is correct, #738's byline is wrong.** The PDF itself was not fetched (external host outside allowed list), so empirical claims in either package remain peer-reported; only the attribution error is settled.

## 5. Not re-run / boundaries

- #746's P2/P3 comparators against #738's scene JSONs (12/12, 24/24, fanCurves 355) were not re-executed end-to-end here; their inputs' blob identities (Product `layout-l0/l1` = `ab042205`/`8207513b`) are covered by my 28/28 table. Their own boundaries (no browser/build/perf/visual witness) apply unchanged to this cross-verify too.
- MAPS route/sheet blobs are inside the verified 28; no runtime MapEngine execution was performed by either package.

## 6. Reproduction

```bash
git -C /tmp/gb rev-parse 850a1ca4^                     # 87d00bc9
git -C /tmp/gb rev-parse 716560175^{tree} 87d00bc9^{tree}   # both dd22f723…
# per path: git rev-parse 87d00bc9:<path> 850a1ca4:<path> vs claimed table SHA (28 rows)
# JSON recomputations: publishable persons/relations/meta + groups∩ids — see evidence/verification-summary.json
gh api repos/uwdata/uwdata.github.io/contents/static/papers/timenets.json?ref=76539633…  # authors field
```
