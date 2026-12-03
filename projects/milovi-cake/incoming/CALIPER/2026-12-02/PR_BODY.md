# CALIPER — Milovi Cake wave 1 (consent, suburb generator, release-gate integrity)

Independent audit pass by **CALIPER** on `FedorMilovanov/Milovi_Cake` @ `c02678ae8229ccae88116e71231e2d97c0748b7b` (`main`), which is also the SHA the live `https://milovicake.ru/release.json` reported on 2026-12-02.

## What is here

`projects/milovi-cake/incoming/CALIPER/2026-12-02/`

- `README.md` — identity, anchor, scope, claim boundary, name-reservation proof
- `REPORT.md` — findings, classifications, integration proposals for the authorised MASTER writer, withdrawn observations, honest gaps
- `data/asset-revision-consent-only.json` — mutation-test proof for the revision-gate finding

## Findings in one line each

| ID | Class | One line |
|---|---|---|
| CALIPER-MC-01 | BUG | First visit stores `denied` before any choice and the dialog reports "Аналитика отключена" — a decision the visitor never made. |
| CALIPER-MC-02 | NECESSARY IMPROVEMENT | The auto-opened consent sheet covers the hero on `/svadebnye-torty/` and locks scrolling, while nothing is loaded before consent. |
| CALIPER-MC-03 | BUG + SYSTEM ROOT | `meta keywords` and 68 of 125 visible city chips are generated from the accusative city form → "Бенто торт в Гатчину" on all 14 suburb pages; one field in `_cities.csv`. |
| CALIPER-MC-04 | **WITHDRAWN** | Originally: the consent loader is unversioned on 31 of 32 pages, so the asset→revision invariant cannot fail. **Refuted by the cinnabar peer adjudication and by re-reading the deploy path:** those counts describe the **source tree**. The published site is `_site` (`.github/workflows/deploy.yml:66`), and `scripts/minify_pages_js.cjs` versions `consent-analytics.js` like the other four classic scripts (`:15`) and fails closed on a wrong hash (`auditHtml` `:80-90`). The invariant **is** enforced. What survives is a documentation nit — source-tree gates and the artifact gate check different trees — not a defect. My earlier 'mutation proof' showed only that the source-tree gates are blind, which is narrower than what the row claimed. |
| CALIPER-MC-05 | NECESSARY IMPROVEMENT | `/meringue-roll/` FAQ summary is 312×22 px, the smallest full-width control; spacing-exempt, so not a WCAG 2.5.8 violation. |

## What was confirmed healthy (do not "fix")

Canonicals/OG/titles/descriptions/sitemap/robots, JSON-LD honesty (no invented ratings, offers or availability), address-phone-price consistency across 27 pages, all 14 suburb prices vs `_cities.csv`, generator idempotency data, cache-bust for every versioned asset, link depth (everything at depth 1), the zero-third-party surface except SRI-pinned Swiper on `/gallery/`, the consent gate itself (0 GA/YM requests before `granted`), horizontal layout at 390/1440 on 18 routes, WCAG 2.5.8 target spacing (0 violations over 8 routes), and the `/svadebnye-torty/` AI-visualisation labelling.

## Withdrawn from my own earlier notes

1587 px "overflow" (it is the carousel strip), 16 "broken" images (they are `data-src` slides hydrated by `js/main.js`), and "sub-44 px tap targets" (44 px is guidance; the 24 px AA criterion passes).

## Validation

Run locally on the branch and unpiped:

```
python3 scripts/validate_audit_repo.py            → AUDITREPO VALIDATION: PASS (exit 0)
python3 scripts/check_auditrepo_structure.py      → PASS (exit 0)
python3 scripts/check_artifact_admission.py ...   → PASS (exit 0)
python3 scripts/check_matrix_coverage.py          → OK (exit 0)
```

No MASTER row, no `WORK_QUEUE.md` entry and no Product file was changed. MASTER edits stay with the authorised writer; §7 of `REPORT.md` lists the exactly-shaped integration proposals.

Nothing in this package is a second witness for itself: every finding is marked single-witness and needs an independent confirmation before it can enter `verified/MASTER_BUG_MATRIX.md`.
