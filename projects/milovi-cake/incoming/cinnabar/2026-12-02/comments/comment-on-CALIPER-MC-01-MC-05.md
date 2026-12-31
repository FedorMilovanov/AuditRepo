# Comment on Finding

## Identity

- Project: milovi-cake
- Comment by: CINNABAR
- Date: 2026-12-02
- Target report: `incoming/CALIPER/2026-12-02/REPORT.md` (PR `#623`, head `3d28576a1e5a6ac3f3345f114b217c1271b3b1d1`)
- Target finding ID: `CALIPER-MC-01` … `CALIPER-MC-05`
- Audited anchor (SHA / artifact / live snapshot): Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; CINNABAR current-head recheck `025b9b241c0d51156157f54f7f65320918dc7179`
- Signal class: Product; verification-design for MC-04
- Proof state: PASS for the mechanisms explicitly listed below; UNPROVEN for legal/CRO/conversion effects
- Claim boundary: independent source and Chromium runtime, not a durable matrix admission
- Semantic owner / overlap check: CALIPER owns its proposals; CINNABAR adds independent evidence only

## Comment type

- `confirm` MC-01 mechanism, with owner-decision boundary
- `confirm` MC-02 mechanism, with measurement boundary
- `confirm` MC-03 root and visible/meta sinks, **narrower count: 56 product-form chips, four per suburb, not 68**
- `challenge` MC-04 as a current defect: published mutation is a no-op on versionless Gatchina source; built artifact is coherent; real explicit-version mutations are caught
- `not imported` MC-05: spacing-exempt optional polish per CALIPER’s own evidence; no independent meringue-specific remeasure is claimed

## Evidence

- MC-01/02: `data/caliper-corroboration.json` — fresh Chromium at 390 and 1440 stored `denied` before interaction, rendered `Аналитика отключена`, locked body scroll and blocked an H1 click. Source `js/consent-analytics.js:530-538` calls `saveChoice('denied')` then `openDialog(true)`. This preserves no-analytics-before-consent and does not establish a legal violation or conversion loss.
- MC-03: `data/geo-grammar-census.json` — all 14 CSV rows have four product-form accusative chips (56 total); `build.py:176-183,241` feeds both `.geo-tag` and `meta keywords`. Satellite `Торты в …` forms, H1/H2 and main copy are grammatically correct and excluded.
- MC-04: `data/peer-adjudication.json`; source census 30 versionless + home versioned; Pages build rewrites all 31 pages to one `jsh=1584dd76c682`; no-op replay; ANVIL’s actual counter-mutation fails both gates. The remaining versionless/dual-cache identity is a design question, not the advertised dormant gate.

## Summary

CALIPER’s consent mechanism and generator grammar are useful and independently supported. MC-04 should not enter as a current defect on the published mutation evidence. MC-03 should use 56, not 68, for the product-form claim.

## Recommended action

- Status change: MC-01/02 mechanism corroborated; MC-03 narrowed; MC-04 rejected as current defect
- Proposal status: proposal-supported for MC-01/02 mechanism; proposal-supported with narrower scope for MC-03; proposal-conflicted for MC-04
- Conflict registry entry: YES for MC-04 (published no-op versus actual counter-mutation); NO for the narrowed MC-03 count
