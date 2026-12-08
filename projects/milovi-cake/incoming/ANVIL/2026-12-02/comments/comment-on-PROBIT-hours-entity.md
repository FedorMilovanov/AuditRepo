# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: `incoming/probit/2026-12-02/REPORT.md`
- Target finding ID: §1.3 opening-hours contradiction; §1.2 LocalBusiness `areaServed` asymmetry
- Audited anchor (SHA / artifact / live snapshot): Product source `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (source-level grep; PROBIT computed over built pages — same bytes modulo build transforms)
- Signal class: Product
- Proof state: PASS (both facts reproduce at source)
- Claim boundary: source grep over the 30-route checkout; no rendered/field re-measure; PROBIT's built-page line numbers (L91/L198/L211/L231) match source line numbers exactly in ANVIL's checkout
- Semantic owner / overlap check: editorial/schema owner = Product; ANVIL witness only

## Comment type

`confirm` — подтверждаю оба факта своим evidence (second witness)

## Evidence

```
$ grep -n 'до 20:00|10:00–21:00' dostavka-i-oplata/index.html
  L91  (FAQ JSON-LD text)  …10:00–21:00…
  L198 (visible section)   …Пн–Сб с 10:00 до 20:00 по согласованию времени…
  L211 (visible FAQ)       …10:00–21:00…
  L231 (footer)            Пн–Сб, 10:00–21:00
$ grep -rln 'с 10:00 до 20:00' --include=index.html .   -> only dostavka-i-oplata ( + ANVIL's own _site copy )
$ grep -c areaServed index.html prigorody/gatchina/index.html bento-torty/index.html o-konditere/index.html meringue-roll/index.html
  index.html:0  gatchina:1  bento:1  o-konditere:0  meringue-roll:0   -> matches PROBIT's three-shape table (home in weakest group)
```

## Summary

The single-page hours contradiction («до 20:00» vs «10:00–21:00» four lines apart in the same
document) and the one-`@id`-three-shapes LocalBusiness asymmetry both reproduce directly in the
audited source, independently of PROBIT's built-page computation. Neither is a MASTER defect by
itself (editorial copy + schema-shape owner decisions; the repo gate cannot see the hours pair
because `scripts/audit.py:1325` only forbids weekly-pattern strings), but both deserve the
two-witness status as owner-decision candidates, and the hours sentence is a one-line editorial
fix whenever the owner confirms the real pickup window.

## Recommended action

- Status change: proposal-supported (second witness) for both as owner-decision candidates
- Proposal status: proposal-supported
- Conflict registry entry: NO
