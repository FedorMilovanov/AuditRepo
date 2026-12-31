# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: `incoming/CALIPER/2026-12-02/REPORT.md`
- Target finding ID: `CALIPER-MC-03` (confirm) and `CALIPER-MC-04` (challenge of mutation evidence)
- Audited anchor (SHA / artifact / live snapshot): Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b`; mutations only in throwaway copies (`/tmp/mc-mut`), never in Product
- Signal class: Product (MC-03 visible copy + generator data); harness/verification-design (MC-04)
- Proof state: MC-03 PASS (reproduced); MC-04 FAIL for the mutation proof as published, PASS for the narrowed design-level gap
- Claim boundary: MC-03 verified on gatchina rendered chips + meta keywords + CSV field; other 13 suburbs inferred from shared generator (CALIPER's per-city counts not re-derived). MC-04 counter-mutation on one page; gate code read at anchor
- Semantic owner / overlap check: generator/CSV owner = Product; consent-loader revision policy owner = Product verification contracts; ANVIL claims no row ownership

## Comment type

- `confirm` for CALIPER-MC-03
- `challenge` for CALIPER-MC-04 (contradictory evidence: the published mutation is a no-op)

## Evidence

```
MC-03 (ANVIL extraction, prigorody/gatchina/index.html at c02678ae):
visible .geo-tags block: ['Торты в Гатчине','Торты в Коммунаре','Торты в Сиверской',
 'Торт на день рождения в Гатчине','Торт на свадьбу в Гатчине',
 'Детский торт в Гатчину','Меренговый рулет в Гатчину','Бенто торт в Гатчину','Павлова в Гатчину']
meta keywords carries the same four accusative strings; _cities.csv ld_city=gatchina row accusative.

MC-04 (ANVIL): pristine gatchina tag = versionless only; versioned tag exists only at index.html:1589.
=> CALIPER's sed literal 'consent-analytics.js?v=20261128r01' is absent from gatchina: their mutation was a no-op.
ANVIL counter-mutation (versionless -> ?v=20269999r98), logs raw/anvil-mutation-{audit,release}.txt:
  scripts/audit.py            rc=1  "Version mismatch: prigorody/gatchina/index.html: js/consent-analytics.js?v=20269999r98 NOT in sw.js"
  scripts/release_contract.py rc=1  "prigorody/gatchina/index.html: js/consent-analytics.js revision 20269999r98 != sw.js 20261128r01"
Baseline pristine: audit.py rc=0.
```

## Summary

MC-03 stands and is now two-witnessed: the accusative chips are buyer-visible copy and the same
strings leak into `meta keywords`; one generator field (`ld_city`) feeds both sinks across 14 URLs.
MC-04's headline ("the proof cannot fail / gate asleep") overreaches: a wrong *explicit* revision
fails both gates (ANVIL counter-mutation), and CALIPER's own mutation never touched the file they
named. What remains is a narrower, design-level truth: the versionless consent reference on 29/30
pages is intentionally exempt from per-asset revision control, the sw.js PRECACHE entry for the
versioned URL is dead for those pages, and `/` alone uses the versioned identity — a verification
design/owner decision, not a dormant gate.

## Recommended action

- Status change: MC-03 proposal-supported (second witness); MC-04 re-scoped to the narrowed design-level gap, original mutation evidence marked invalid
- Proposal status: proposal-supported (MC-03) / proposal-conflicted (MC-04 evidence)
- Conflict registry entry: YES (MC-04 mutation proof vs ANVIL counter-mutation; resolution text in `06-caliper-cross-verification.md`)
