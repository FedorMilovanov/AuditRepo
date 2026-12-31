# 05 — Suburb pages: uniqueness, overlap, and gate verification

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (suburb landing family)
- **Category:** verification result — **no defect proven**; one system observation (review rotation)
- **Source SHA:** Milovi_Cake `main@c02678ae`
- **Confidence:** high (measured, with stress test)

## Summary

The 14 suburb pages (`/prigorody/<city>/`) are generated from `prigorody/_template.html` + `prigorody/_cities.csv` by `prigorody/build.py`. I measured their content overlap, stress-tested the uniqueness gate, and re-ran every static check. **The family is in good shape:** all delivery facts are consistent, the sitemap is fresh, the build is idempotent, and the uniqueness gate is not a false-green. The one system observation is that customer reviews rotate through only **3 sets across 14 pages** — a real but minor template-level pattern, reported as a single root cause, not 14 bugs.

## 5.1 Measured overlap (whole-page 5-gram Jaccard)

Computed with the same method as `scripts/check_prigorody_uniqueness.py` (5-gram Jaccard over visible text):

| Metric | Value | Gate limit | Margin |
|---|---|---|---|
| Average pairwise Jaccard | 0.591 | 0.62 | 0.029 |
| Maximum pairwise Jaccard | 0.614 (`lomonosov`~`sestroretsk`) | 0.68 | 0.066 |
| Per-page `share_with_others` | 75.3–78.4% | (computed, **not enforced**) | — |

The family passes, but the average margin is thin (0.591 vs 0.62). The pages are ~75–78% shared text by 5-gram overlap. That is the nature of a template family; the question is whether the shared 75% is *useful boilerplate* or *meaningless repetition*. The evidence below says it is mostly the former.

## 5.2 Where the uniqueness lives

City-specific CSV text is **~34–37% of visible page words** (568–653 of ~1,690–1,774). The city-masked per-field overlap shows where the template is identical vs where the city data differentiates:

| Field | City-masked overlap | Interpretation |
|---|---|---|
| `story_p1..p3` (local story) | **0.00–0.05** | genuinely unique per city |
| `main_seo_p` | 0.52 | half-differentiated |
| `seo_p3` | 0.60 | |
| `faq_q1` | 0.62 | |
| `seo_h2` / `title` | 0.76 | city name + shared phrasing |
| `seo_p1` | 0.78 | |
| `meta_desc` | 0.80 | |
| `og_desc` | 0.87 | |
| `seo_p2` | 0.92 | near-identical |
| `hero_span`, `section_sub`, `first_geo_tags` | **1.00** | identical across all 14 |

The **local story paragraphs are the real differentiator** (near-zero overlap) and they are substantive (122–150 words each, with city-specific delivery detail). The identical fields (`hero_span`, `section_sub`, `first_geo_tags`) are short structural labels, not body content. This is a healthy template family: the unique part is unique, the shared part is boilerplate.

## 5.3 Uniqueness-gate stress test (hypothesis refuted)

**Hypothesis tested:** the gate might be a false-green that cannot detect story collapse.

**Method.** Loaded `scripts/check_prigorody_uniqueness.py` as a module and re-ran its pairwise computation with all 14 stories replaced by a single shared 112-word template.

**Result.** Average Jaccard rises to **0.694** and max to **0.719** → **FAIL** against the 0.62/0.68 limits. Even replacing only 25% of stories fails (0.680/0.707).

**Conclusion.** The gate **does** detect story collapse. It is not a false-green for that scenario. The one thing it does not enforce is per-page `share_with_others` (75–78%), which it computes but never gates on. That is a known design choice, not a defect — enforcing it would require a calibrated per-page threshold, which is a product decision.

## 5.4 System observation: only 3 review rotations for 14 pages

**Observation.** `prigorody/build.py` rotates customer reviews through only **3 sets (A/B/C)** across the 14 pages (`R1–R4`/`G1–G4`).

**Impact.** A visitor who browses multiple suburb pages will see the same review sets repeated. This is a minor authenticity/quality pattern, not a factual error (the reviews are real reviews, just reused). It is reported as **one template-level observation**, not 14 page bugs.

**Proposed direction.** Increase the review pool or rotate per-city subsets so that adjacent pages do not share identical review sets. This is a content-pool decision (needs more real reviews), not a code fix. Do not invent reviews.

**Confidence.** High that the rotation is 3 sets (read in `build.py`); the user impact is inferred, not measured.

## 5.5 All static checks clean at `c02678ae`

| Check | Result |
|---|---|
| Delivery facts: `CITY_INFO` (build.py) vs CSV `delivery_price`/`delivery_km` | **0 mismatches** (14/14) |
| Story-text km/price/minutes vs CSV | consistent (Pushkin's "15 минут" refers to cream cakes in traffic, not delivery time — not a contradiction) |
| Sitemap: 14 suburb URLs with `lastmod 2026-11-28` | present |
| Hub (`/prigorody/`) links to all 14 cities | yes |
| Each suburb page links to all 14 cities; exactly one self-link | yes |
| JSON-LD per page: WebPage, BreadcrumbList, ItemList (6), LocalBusiness (`areaServed` City), FAQPage (3 Q&A) | present |
| `check_prigorody_idempotent.py` (run in a throwaway copy) | **PASS** — 14/14, 0 errors, tree unchanged |
| `sync_prigorody_sitemap.py --check` | **PASS** — synchronized |
| Static SEO sweep (31 pages): one H1 each, canonicals, title/description lengths | clean (see 06) |

## 5.6 Hypotheses considered and not proven

- **Preposition rules** (`_pre()` selects "во" only before В/в): could mishandle non-В city names, but all 14 current cities render correctly. Not a defect.
- **CSV injection without escaping:** values are injected into HTML/JSON-LD. Current values contain no characters that would break markup. A latent robustness note, not a defect.
- **`NEARBY` geography** (e.g. `tosno`→`gatchina`, `kronshtadt`↔`sestroretsk`): the graph is hard-coded in `build.py`. The Gatchina page correctly lists Коммунар and Сиверская as nearby. Full geographic verification of all 14 graphs was not done and is not claimed.
- **Hard-coded review dates:** present in the template data. Not verified as wrong.

## Peer verification (ARGENT, PR #621)

ARGENT independently re-ran `scripts/check_prigorody_uniqueness.py` at `c02678ae` and reported: 14 pages, mean Jaccard **0.591** (limit 0.62), max **0.614** (limit 0.68), min city text **122 words** (limit 120) — identical to KESTREL's measurement in §5.1–5.2. **CONFIRMED** as an independent second measurement.

## Conclusion

The suburb family is **not** a doorway-page problem. It has a real unique core (the local stories), consistent facts, a fresh sitemap, and a uniqueness gate that works. The only actionable item is the 3-set review rotation, which is a content-pool matter. No per-page HTML fixes are proposed (and the project rules forbid hand-editing generated pages).

## Relation to existing findings

The 2026-09-12 suburb sitemap-freshness root was closed (authoritative per-suburb `lastmod` in CSV with fail-closed QA sync). This wave re-confirms that closure at `c02678ae` (sitemap check PASS, idempotency PASS). No regression.
