# Matrix intake receipt — G09 cycles 6–8 + W13 interaction audit (2026-12-22)

Agent: ШТУРМАН (Arena `arena/ce1a1eed-auditrepo`). Mode: auditor, verify-only; Product untouched.
Scope: write the completed `ce1a1eed` research into `verified/MASTER_BUG_MATRIX.md` per AuditRepo rules
(single active matrix, dedupe, evidence anchors, arithmetic, aliases), plus currency sweep of the
GB PR queue in light of the MAX GB Reader lane that hit its weekly limit.

## 1. Canonical IDs in this transaction

| ID | Action | Section |
|---|---|---|
| `GBS-GENEALOGY-CLASSIC-FAMILY-STALE-COMPOSITION` | **admitted (new, P3)** | CURRENT DEFECTS (this intake +2; combined 9→11) |
| `GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` | **admitted (new, P3)**; alias `F-W13-1` registered in `MATRIX_ID_ALIASES.json` | CURRENT DEFECTS (above) |
| `SYS-COMPOSED-TREE-ACCEPTANCE` | **narrowed/updated** with the awaited delta-only A03 recheck; stays open | SYSTEM VERIFICATION LANES |

Arithmetic: this intake adds **+2 direct**. On merge with main (which meanwhile admitted `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` on 2026-12-16, direct 9 / active 34) the combined result is direct **9→11**, active **34→36** (checker: `36 active ids, 0 closed rows, 36 open rows`).

Dedupe decisions:
- tribes edge-knob/card corner grazes (4×73 px²) folded into `SYS-COMPOSED-TREE-ACCEPTANCE`
  (existing spacing/control-clearance owner) — no tiny new row;
- REF04 polish items (fit 62→64% vs 65–75 target, rail 242→218 px, fan-leaf medallions absent)
  → `WORK_QUEUE.md` (optional polish, not MASTER);
- L0→L2 fix, edge-band 33-pair closure, REF06/09 art deltas → evidence on the existing
  composition row, not new rows (they are results, not open work);
- W27 (#2557 closed) and #763 reproduction → no row existed; closures without a canonical row
  are not manufactured into the matrix.

## 2. Research anchors (exact heads)

- `3160388aa2968dfa5eb05b6f6d980019f69a17c6` — build PASS, L0→L2 FIXED (49/49 hits, 110 texts,
  drawer 9, 0 errors; original blank witness md5 `7fb54c949ea2`), stage-first confirmed, family
  edge-band 33-pair NOT reproducible (0 overlaps default/zoom/hover/⚭), classic-view inconsistency
  found. Receipts: `g09-reverify-3160388-2026-12-17.txt`, `g09-residuals-3160388-2026-12-17.txt`.
- `eceb7e30997c78b7a39d277576dde03c7594b989` — delta build PASS; L0→L2 still fixed; REF06
  substantially addressed (note banners «Бытие 35:22–26»/«48:5–6», Jacob portrait medallion,
  numbered medallions, tribe icons, rich callouts); REF09 further polished («Род обетования»
  callout, group headers, 12/12 sons); REF04 crown ornament added (fit 64%, rail 218 px);
  family knob overlaps 0; tribes 4×73 px² grazes. Receipt: `g09-delta-eceb7e3-2026-12-17.txt`.
- W13 interaction audit @ production build of `3160388a` + engine `66c6ad36…-map-engine.js`
  (v0.61.0): `map is not defined` on every artwork switch (onchange tail+1446, afterprint
  tail+1032418; map bound only at attach tail+58320), museum-close 1-of-2; severity-qualified
  (console noise + skipped `refreshLabels()`, no observed visual impact; theming via
  `body[data-art]` CSS correct — АНАТОЛИЯ `rgb(81,64,45)`). Receipt: `w13-interaction-audit-2026-12-17.txt`
  + severity addendum; delivery comments AuditRepo #734 `7817351622`, `7818307872`.
- Chips exact repro (peer `clippedChips=["Война царей","Акеда"]` = mine) and W27 confirmation →
  already delivered (#734 `7805764922`); no open row.

## 3. GB queue currency (read-only sweep, 2026-12-22)

| PR | head | state | checks |
|---|---|---|---|
| #2525 W57 annotations unify | `7fd57bba8` | open, draft | 60 pass / 3 skip |
| #2536 G09 spatial atlas | `19b752f5a` (2026-12-20, «keep Atlas theme action clear of mobile search») | open, draft | 31 pass / **1 fail** / 5 skip (check-runs: 24 success / 1 failure / 5 skipped) |
| #2561 Metrika consent gate | `6685a32e7` | open, draft | 59 pass / **2 fail** / 3 skip |
| #2583 Gill controls vs W57 | `1fc27564c` on `lane/system-reader-selection-safety-20261210` | open, draft | 10 pass / 10 pending / 2 skip (just updated) |

MAX GB Reader work is preserved on `checkpoint/max-gb-reader-2525-2583-20261222`
(commits `68af81950`, `4afe564ee`, `5695c98b`, writer-lease `max-gb-solo-reader-20261219@4`);
PR #2583 remains a separate stacked lane. AuditRepo #774 (W01–W27 evidence register) and #609
(environment handoff) open; neither changes this intake.

## 4. Honest limits

- My verifications stand at `3160388a`/`eceb7e3`; **`19b752f5` is NOT re-verified** (newer head,
  1 failing check) — matrix rows state the exact anchors.
- Mobile-first-view 390×844 REF09 not re-measured → `SYS-COMPOSED-TREE-ACCEPTANCE` stays open.
- Classic-view ambiguity (deliberate certified slice vs stale) needs an owner decision — recorded
  as such, not asserted.
- 1 run/state per cell; no Product mutation; no release claims.
