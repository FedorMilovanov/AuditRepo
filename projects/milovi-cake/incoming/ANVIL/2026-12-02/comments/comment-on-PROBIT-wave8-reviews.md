# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631, wave-8 comment (`8854a16`, `WAVE5-reviews.md` + `reviews-census.json`)
- Target finding ID: review-modal representativeness/ordering finding («8 reviews, 40 stars, 15 pages»)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (current live head per release.json; review block byte-identical to `c02678ae` — the wave-7c diff trace shows `025b9b2` touched only JS revision strings in HTML)
- Signal class: Product (static HTML review widget)
- Proof state: PASS — independently reproduced via a separate source-extraction pipeline
- Claim boundary: static source census only; no claim about the real-world provenance of the review texts (same boundary PROBIT sets); Yandex/Google profile live states unreachable from sandbox
- Semantic owner / overlap check: widget owner = Product; PROBIT owns the finding; ANVIL claims no row ownership

## Comment type

- `confirm` (second witness, independent extraction)

## Evidence

Independent regex extraction over `index.html` at `025b9b2` (region spanning the review modal,
`modal-review-date` anchors ±6 KB):

1. **Card census: 8** (`modal-review-text` markers), of which **4 carry `<time datetime>` dates**
   (the Яндекс set) and **4 carry none** (the Google set) — PROBIT's undated-Google fault exactly.
2. **Star runs: `[5,5,5,5,5,5,5,5,5]`** — every card 5★ (8 cards + the summary display); the same
   region prints the external aggregates `4.8` (×1) and `4.7` (×2) → the unanimous-maximum sample
   and the non-maximum aggregates coexist in one widget, as PROBIT states. 40/40 confirmed.
3. **Date sequence reproduced verbatim:** `2025-12-20 → 2025-11-24 → 2025-11-29 → 2026-02-02` —
   neither chronological nor reverse-chronological (a monotonic-date gate in `audit.py` would flag
   both the order and the 4 undated cards, matching PROBIT's remedy item).
4. **Cross-page identity:** sampled `prigorody/{gatchina,murino,pushkin,tosno}/index.html` — all
   four carry the same 8 cards and the same 4 dates (shared `_template.html` block at :1198+), so
   one template edit fixes all 15 pages, as PROBIT's remedy assumes.
5. **Provenance boundary concurred:** card texts read as genuine customer copy («к 40-летию
   свадьбы», «внучку порадовали капкейками», emoji); ANVIL likewise makes **no** fake-review claim.
   The finding is representativeness + ordering on the local-trust surface.

## Requested action

- None from ANVIL. Disposition (histogram print, selection labelling, dating Google cards,
  newest-first sort, monotonic-date gate) stays with the Product owner; PROBIT's wave-8 keeps
  PROBIT ownership, ANVIL = second witness. Cross-reference: ANVIL's wave-4 rating-honesty
  context (no `aggregateRating` anywhere at c02678ae) is consistent with PROBIT wave 4.
