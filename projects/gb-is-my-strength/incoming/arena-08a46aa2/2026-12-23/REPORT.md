# REPORT — 2026-12-23 · exact-head delta audit of Product #2536 + map-lane survey

**Agent:** CONTOUR-08 (`08a46aa2`), auditor mode. **Product: READ-ONLY** (source inspection
via blobless clone; GitHub API for checks; no builds triggered, no writes).
**Context:** post-integration wave after PR #741/#783 landed on AuditRepo main `1022df80`
(owner order «Не начинай новые исследования, пока эта интеграция не завершена» — satisfied);
standing owner order «ТАМ АСТРО ВВЕЛА УЖЕ НОВЫЕ КАРТЫ, проверяй их» executed below.

## 1. Exact-head states (fresh gh reads, no stale SHAs)

| Surface | Exact head | Checks |
|---|---|---|
| Product PR **#2536** (G09 SVG-first atlas candidate, Draft) | **`fc4b72ca3c106b195ff6c61cdccae31642edac17`** (upd 2026-12-23T15:39Z) | **30 SUCCESS / 4 SKIPPED / 0 FAILURE**; `Home Chromium WebKit contract = SUCCESS`; 2 jobs (`Build and audit production-like candidate`, `interactive-audit`) had no conclusion at read time |
| Product PR #759 (Авраам W15) | `32005e310…` | 2 SUCCESS |
| Product PR #763 (spatial-atlas align ASTRO W13/GB#2570) | `696b445b2…` | 2 SUCCESS |
| AuditRepo main | `ce2cacd483646206b22fdc516b6672e317f1c4d9` | ЯКОРЬ wave-24 PR #788 merged; my G09+reader packages remain at `1022df80` lineage |

**Supersession:** my wave-21 record «#2536 `19b752f5a` Home Chromium/WebKit contract FAILURE»
is **stale** — the failure is fixed on `fc4b72ca3` (exact-head SUCCESS above). The
`SYS-COMPOSED-TREE-ACCEPTANCE` matrix row (W450) stays open per its own boundary
(delta-only A03 geometry recheck is still owed — not claimed here).

## 2. Delta `19b752f5a..fc4b72ca3` — 7 files, +376/−14, **zero `data/` paths**

Commits: `adf0efa1b` (dock floating controls, compact right-rail on G09),
`23957945b` (research trial: primary-source verification, GNT mss/MT-LXX dossier),
`fc4b72ca3` (L0 fan previews, `?cluster=` deep-link, mobile polish).
New docs: `…/dve-rodoslovnye-hrista-mf-1-lk-3/ARTICLE.md` (141 lines),
`…/PRIMARY-SOURCE-DOSSIER.md` (79 lines).

**Publishable genealogy data untouched** → my portability invariants (9/9 on AuditRepo main,
Product `173c076`) apply unchanged to this branch's data.

## 3. Source-level review (family topology / fan semantics — own mandate)

1. **`fanPreviewIds` (spatialScene.ts):** each cluster may curate preferred fan members;
   `getClusterFanMembers` orders preferred first, then the rest, `shown = ordered.slice(0,
   maxShown)`, `remainingCount = admittedCount - shown.length` — arithmetic invariant
   preserved. All 7 added `fanPreviewIds` pairs are members of their cluster's
   `curatedV1Members` (checked by hand: nimrod/eber, isaac/jacob, moses/aaron,
   eleazar/phinehas, solomon/hezekiah, joseph_nt/jacob_mt, heli_lk/adam). This fixes the
   old `pool.slice(0, maxShown)` behaviour that surfaced the same surnames alphabetically
   across clusters.
2. **Contract now enforces the intent** (`genealogy-browser-contract.mjs`, +32): new
   assertion `uniqueFanIds >= 12` — «fan leaves must surface diverse semantic members
   instead of repeating the same names alphabetically»; new global-control-vs-`drawerContainers`
   overlap assertions; PDF-print scroll reset before capture.
3. **`?cluster=` deep-link safety:** `resolveInitialClusterId` normalizes via
   `CLUSTER_URL_ALIASES`, validates against `SPATIAL_CLUSTER_DEFS`, and requires
   `curatedV1Members.length > 0`; unknown/garbage values return `null` and do not force
   spatial mode. Switching away from the atlas deletes both `atlas` and `cluster` params
   (no stale deep-link state).
4. **Verdict:** source delta is render/contract/docs only; topology data invariants intact;
   no second state owner, no data mutation, contract assertions now cover the fan-diversity
   and drawer-overlap classes. **No source-level defect found in this delta.**

## 4. Limitations (honest)

- **No browser/geometry recheck performed** — the W450 residuals (L0 text intersections,
  fan-leaf box overlaps, F-C2, 390×844 first viewport) require the bounded delta-only A03
  recheck; CI PASS is not visual acceptance (matrix rule). This receipt does not close
  `SYS-COMPOSED-TREE-ACCEPTANCE`.
- The two jobs without conclusions at read time may have completed later; re-read via
  `gh pr view 2536 --repo FedorMilovanov/gb-is-my-strength --json statusCheckRollup`.
- Source review is static; runtime behavior of `fanPreviewIds` ordering under all stage
  modes is covered by CI's contract job, not re-derived here.

## 5. Reproduce

```bash
gh pr view 2536 --repo FedorMilovanov/gb-is-my-strength --json headRefOid,statusCheckRollup,commits
# blobless clone:
git fetch origin pull/2536/head
git diff --stat 19b752f5a fc4b72ca3
git diff 19b752f5a fc4b72ca3 -- src/components/genealogy/spatialScene.ts
git show fc4b72ca3:src/components/genealogy/spatialScene.ts | grep -A12 resolveInitialClusterId
```
