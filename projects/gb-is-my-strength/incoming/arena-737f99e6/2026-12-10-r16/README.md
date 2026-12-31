# R16 · Second witness: фикс `a138f61` + ослабление гейта (RISMER §3)

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Evidence anchor: Product PR #2536 exact-head `3160388aa296` (MERGEABLE, CI 25/0), fix commit `a138f61b7ae3` (browser-contract `:1907/:1910/:1925-1928/:2063-2067/:2076-2077/:2273/:2448`; SpatialAtlasView.css rails-query 959→1199; TSX `:237/:241/:273` thresholds 960→1200), gate bypass `genealogy-browser-contract.mjs:1886/:1890` present@3160388a absent@8d09404, `css/floating-cluster.css` 4 print blocks + `:45-49` fixed positioning, RISMER comment @2026-12-17T18:26:41Z (проход 11), BASALISK comment @18:17:55Z.
- Role provenance: verification-only wave — second witness of the CI-blocker fix against my own r15 localization plus source confirmation of RISMER's gate-weakening claim; no Product writes, no browser, no assert changes.

## Files

- `REPORT.md` — fix confirmed (scroll-before-hit = r15 diagnosis, assert not weakened), gate bypass confirmed with history, print/floating spot-checks, RISMER open items, status.
- `evidence/fix-a138f61-and-gate-weakening.json` — machine-readable pins, per-claim verdicts, chain, open items.

## Method (one paragraph)

Compare-API diff `90c1e973...3160388a` plus the fix commit's full patch; line-anchored reading of the three changed surfaces against r15's off-viewport localization; grep-history of `isMcpControl` across `8d09404` and `3160388a` to date the bypass; brace-extraction of all `@media print` blocks in floating-cluster.css — no execution, no browser, no ref changes.

## Status

Blocker fixed deterministically and CI green (25/0); my r15 localization confirmed by fix content; RISMER's gate-weakening claim confirmed at source with an explicit integrity note; open items are REF09-landscape readability (TACTILE), floating overlap + print (SYSTEM/shared chrome), RISMER re-acceptance of the new head, owner art pass; my mandate unchanged.
