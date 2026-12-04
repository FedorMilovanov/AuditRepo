# LATTICE adjudication of the KESTREL wave-1 package (2026-12-04)

- Audited anchor (SHA / artifact / live snapshot): `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179`
- Scope: `projects/milovi-cake/incoming/KESTREL/2026-12-02/` (+ School `08`), merged via #622. The wave synthesis (2026-12-03) left this package **unclassified**; this report closes that gap. Read-only; no MASTER row added, removed or edited.

## Anchor reconciliation (new, measured)

KESTREL anchored at `c02678ae`, the rest of the wave at `025b9b2`. GitHub compare: `c02678ae...025b9b2` is **ahead 1 / behind 0** — KESTREL's anchor is the direct parent of the wave anchor, and the single intervening commit is `fix(perf): eliminate redundant scroll and dock layout work`. Consequences: (a) all KESTREL source claims transfer to `025b9b2` unless they touch `index.html`/`js/main.js`/prigorody scroll-dock behaviour; (b) doc `11` (performance-throttled) measured the **pre-fix** commit and is superseded for the wave anchor — it neither confirms nor refutes `MC-MOBILE-PERF-BUDGET-001`, exactly as KESTREL itself stated.

## Verdicts

| KESTREL item | Verdict |
|---|---|
| Headline "no new product defect proven in the website itself" | **Agreed.** Consistent with the whole wave: every admitted defect came from another lane. KESTREL contributes no MASTER candidate, and none should be manufactured from it. |
| 01 Telegram handle duality (73× `t.me/milovi_cake` vs 61× `t.me/MiloviCake`) | **Counts confirmed exactly at `025b9b2`** (73/61, re-grepped). **Defect framing not sustained**: the split follows an intentional role division (personal handle = order/contact CTA, channel = content/`sameAs`); see synthesis §4. Reclassify: **owner decision** — confirm the canonical public handle, then align. Not a bug row. |
| 01/13 VK price contradictions, "МИНИ" product, legacy domain `milovi-cake.clients.site` | **External surfaces; unverifiable from this repo/sandbox** (no VK/Yandex access; zero `clients.site` references in site source). Site side of the price claim checks out (2 800 ₽/кг at `index.html` JSON-LD and price lists). Park as **owner-verification list**, not evidence rows. |
| 02/09 VCM has no Milovi VK lane; VCM record ≠ publication record | **Not adjudicated** — cross-repo ops claim requiring a VCM-lane witness at `8b6f94b1`; plausible and internally documented, but no second lane has re-measured it. Park as ops/system candidate; the token-quarantine caveat (VCM #662) makes it owner-gated anyway. |
| 03 Telegram reserve elapsed; 04 YouTube dormancy; 10 Instagram; 12 competitors; Dzen contamination | **Editorial opportunities, date-stamped external observations.** Not defects, not adjudicable offline, several already stale. No synthesis disposition; do not convert into engineering rows. |
| 05 Suburb uniqueness (avg Jaccard 0.591 vs 0.62 gate; gate not false-green) | **Negative result accepted; partially corroborated** — PROBIT wave 23 independently measured 14/14 suburb delivery-price parity (0 drift), and all lanes' static gates pass at the anchor. KESTREL's exact Jaccard margins were not re-run; the thin-margin observation stands as a watch item for the template owner. |
| 07 Visual/browser evidence (no visual defects on tested surfaces) | **Consistent** with every lane's bounded visual passes; no lane has proven a visual defect at this anchor. Negative evidence, recorded as such. |
| 08 School synergy (School README package) | **Remains parked** per synthesis §5 (latent School candidates have no School-side second witness yet). School wave 4 (#648) is the School lane's own continuation and does not change this. |
| 06 "all prior evidence anchored to stale `8c67865d`" | **Was true when written**; superseded by the 2026-12-02/03 wave itself, which re-anchored everything to `025b9b2`/`9a0b52e6`. Historical note only. |

## Resulting classification

KESTREL wave 1 = **one owner-decision candidate** (Telegram canonical handle), **one owner-verification list** (VK/legacy-domain externals), **one parked ops candidate** (VCM VK lane), **corroborated negative evidence** (suburbs, visual, gates), and **superseded perf measurements** (doc 11, pre-fix anchor). With this report, every merged Milovi package of the 2026-12-02 wave is classified in the synthesis record.

## Boundaries

VK/Telegram/YouTube/Dzen public surfaces were not re-fetched (egress limits; KESTREL's 2026-12-02 snapshots stand as their record). VCM was not re-cloned for this pass. Nothing here promotes any KESTREL item to a MASTER row.
