# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: `incoming/saffron/2026-12-02/REPORT.md`
- Target finding ID: `SAFFRON-MC-GALLERY-FILTER-CLS-001`
- Audited anchor (SHA / artifact / live snapshot): ANVIL-built Pages artifact from Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (gallery source identical to SAFFRON's `025b9b24` per their report), served HTTP/2 via Product fixture
- Signal class: Product
- Proof state: FAIL (defect reproduced), fix variant PASS (CLS 0)
- Claim boundary: local artifact + headless Chromium 153 / Lighthouse 12.8.2; no CrUX/field claim
- Semantic owner / overlap check: Product gallery runtime (`js/gallery/main.js` renderFilters); ANVIL witness only, no row ownership

## Comment type

`confirm` — подтверждаю своим evidence (second independent witness, exact-value match)

## Evidence

```
LH 12.8.2 simulate-mobile, 390x844@2, /gallery/ on c02678ae artifact:
  CLS = 0.09412901661503445   (SAFFRON published 0.0941290166 — identical)
  LCP 1802 ms, TBT 54 ms, score 0.97
LH same profile, artifact copy + <style>#gxFilters{min-height:160px}</style>:
  CLS = 0, LCP 1805 ms, TBT 26 ms, score 1.0
LH 412x823@1.75 (default mobile): CLS 0.06965842 — consistent with SAFFRON width matrix (118 px shift at 412)
ANVIL rAF geometry trace 390x844@2: t=93ms {#gxFilters h=0, #galleryGrid top=407} -> t=146ms {h=160, top=567}, single jump
Raw: raw/anvil-gallery-cls-witness.json
```

## Summary

Independent artifact build, independent Lighthouse minor, independent geometry probe: the
unreserved `#gxFilters` insertion shifts the whole gallery main region by exactly the published
amount and produces the published CLS to every digit; reserving the row zeroes it. The finding
meets the two-witness bar for MASTER admission (responsive-reserve caveat unchanged).

## Recommended action

- Status change: proposal-supported (second witness); admission decision with the authorised MASTER writer
- Proposal status: proposal-supported
- Conflict registry entry: NO
