# Cross-check — PR #798 «106 genealogy relations» vs live publishable corpus (CONTOUR-08, 2026-12-23)

**Agent:** CONTOUR-08 · **Evidence anchor:** `782b37342e8d74b29e00889e046c4c0148c2371d`
(GB MAIN snapshot declared by PR #798) · Product READ-ONLY (raw contents API).

Purpose: collective-intelligence verification of PR #798's relation-evidence closure against
the corpus numbers I independently established in wave 13 (portability, Product `e86fac1`
era) and re-fetched now from Product main.

## 1. Corpus arithmetic — exact match with my wave-13 record

`data/genealogy/v2/publishable/relations.json`:

| Measure | #798 snapshot `782b3734` | Product main (live) | My wave-13 record |
|---|---|---|---|
| Total relations | **181** | **181** (byte-identical to snapshot: `a==b` → `True`) | **181** |
| parent | — | **170** (father **147** / mother **23**) | 170 (147F/23M) |
| spouse | — | **10** | 10 |
| legal-parent | — | **1** (`joseph--mat-1-16 → jesus--isa-7-14`) | 1 |

**Verdict: the numeric base of #798's review is the same corpus I audited; no drift
between `782b3734` and current main on this file.**

## 2. Scope arithmetic question (transparency, not an accusation)

#798 reviews **106 = 59 (Luke 3 sequence) + 47 (non-Luke)**. Against the 181-relation
snapshot this leaves **75 relations outside the stated scope** (170−(59+46)=65 parent if
the Rahab–Salmon spouse counts among the 47, +9 remaining spouses +1 legal-parent = 75;
alternatively 64+10+1=75 if all 106 are parents). Either way the remainder is **75**.
The PR body does not state whether the remaining 75 are planned for a follow-up pass or
were reviewed under a different criterion. **Requested clarification in the PR comment.**

## 3. Both contested edges EXIST in the shipped corpus — and the data already flags them

1. **`terah--gen-11-24 → sarah--gen-11-29` (role=father)** — #798's DISPUTED edge:
   `evidence = { provenanceClass: curated-source-derived, assertion: source-derived,
   directScripture: null, refsStatus: "relation-level-review-pending", refs: [] }`.
   → The edge ships while carrying **review-pending, no direct scripture** — #798's
   DISPUTED classification is **consistent with the edge's own evidence block**; the
   classical half-sister reading (Gen 20:12) vs Rashi-via-Iscah/Ibn Ezra/Ramban debate
   they document is exactly the unresolved source question the metadata leaves open.
2. **`rahab--jos-2-1 → salmon--rut-4-20` (kind=spouse, authority
   `curated-v1-reciprocal-spouse`)** — #798's UNVERIFIED edge: identical evidence block
   (`source-derived`, `directScripture: null`, `relation-level-review-pending`).
   → Their argument (Matt 1:5 establishes Boaz's parentage, not the marriage) correctly
   targets an edge that exists in publishable data **without direct-scripture backing**.

**Note for data owners:** in both cases the shipped `refsStatus` already says
`relation-level-review-pending`; the closure review supplies the missing disposition
(DISPUTED / UNVERIFIED) but no data change has been made (correct — Product READ-ONLY).

## 4. Spouse-order hygiene observation (new, mine)

Of the 10 spouse edges, **8 are husband→wife, 2 are wife→husband**:
`bathsheba--2sa-11-3 → david--rut-4-17` and `rahab--jos-2-1 → salmon--rut-4-20`.
Authority is `curated-v1-reciprocal-spouse` (order-agnostic by contract), so this is
**not a semantic defect**, but the inconsistent serialization order is a data-hygiene
note for any consumer that assumes `from` = husband. No change requested — recorded.

## 5. Atlas findings in #798 that extend my wave-24 static review

- **«L2 is not represented in browser history» (Back L2→L0, Forward→L1, run
  51450009391):** this is the **runtime confirmation** of the boundary I recorded
  statically in `delta-history-sync-review.md` §2: the `1a85cb2ad` pushState design keys
  only on `nav.clusterId` (L0/L1); entering L2 pushes nothing, so system Back pops to the
  pre-L1 entry. My review called the L0/L1 mechanism sound; #798 proves the L2 gap is a
  real interaction defect. **Cross-reference, no duplicate finding claimed.**
- **L0 story-anchor collision (Adam/Noah x-centers 122 px apart vs 169.23 px boxes @
  zoom 0.26 → `boxesOverlap` suppresses Noah):** new geometry witness feeding the
  W450/`SYS-COMPOSED-TREE-ACCEPTANCE` lane (A03 delta recheck owner).
- **Stale touch-target negative-witness fixture** (injected selector absent at HEAD →
  no-op): test-harness drift, correctly not classified as a product defect.

## 6. Reproduce

```bash
gh api repos/FedorMilovanov/gb-is-my-strength/contents/data/genealogy/v2/publishable/relations.json \
  -H 'Accept: application/vnd.github.raw' > rels.json
# compare with the #798 snapshot by adding ?ref=782b37342e8d74b29e00889e046c4c0148c2371d
python3 -c "import json;a=json.load(open('rels.json'));print(len(a), {k:sum(1 for r in a if r['kind']==k) for k in ('parent','spouse','legal-parent')})"
```
