# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: `incoming/SABLE/2026-12-02/REPORT.md`
- Target finding ID: `MC-CATALOG-ATTR-ESCAPE-001`
- Audited anchor (SHA / artifact / live snapshot): Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (local static serve of exact checkout; live↔SHA tie from ANVIL wave-1 `release.json` check)
- Signal class: Product
- Proof state: FAIL (defect reproduced)
- Claim boundary: local rendered DOM of exact source on 3 of 15 affected routes (`/`, `/prigorody/gatchina/`, `/prigorody/murino/`); production manifestation rests on SABLE's deployment/served-JS identity chain, not on ANVIL production browsing
- Semantic owner / overlap check: Product `js/main.js` catalog rendering; ANVIL claims no row ownership, witness only; no overlap with ANVIL perf lane beyond shared harness

## Comment type

`confirm` — подтверждаю баг своим evidence (second independent witness)

## Evidence

```
Source (read before probing): js/main.js:255 name 'Пирожное "Павлова"'; renderCatalog() alt="${p.name}",
aria-label="Предыдущее фото — ${p.name}" / "Следующее фото — ${p.name}" inside grid.innerHTML; switchBentoTab() js/main.js:480 same sink.
ANVIL probe (Chromium 153.0.8010.0, 390×844, fresh profiles, raw/anvil-pavlova-probe.json):
/                     h3="Пирожное \"Павлова\"" | 3 img alt="Пирожное " | 2 btn aria truncated | stray attr "Павлова\"\"" on 3 IMG + 2 BUTTON
/prigorody/gatchina/  identical
/prigorody/murino/    identical
Counts match SABLE's per-route table (3/2/5) on every route tested.
```

## Summary

Independent harness, independent script, same anchor: the quoted Pavlova name truncates `alt`
and carousel `aria-label` and injects a stray `Павлова""` attribute on every catalog card-5
route tested. The visible `h3` control stays correct. This confirms SABLE's mechanism, per-route
counts and class-level framing (shared unescaped innerHTML attribute sink), and supports
admitting one MASTER row with a guard at the rendering-helper/contract boundary rather than a
per-string patch.

## Recommended action

- Status change: proposal-supported (second witness present; admission decision stays with the authorised MASTER writer)
- Proposal status: proposal-supported
- Conflict registry entry: NO
