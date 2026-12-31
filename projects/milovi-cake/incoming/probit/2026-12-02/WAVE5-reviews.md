# PROBIT — Milovi Cake, wave 5: eight reviews, forty stars, fifteen pages

Anchor `Milovi_Cake@025b9b24` (= live `release.json`). Read-only; no build, no browser needed.

### Anchor and evidence

- **Title:** The review module shows 8 unanimous 5-star reviews on 15 pages while the same cards name profiles rated 4.8 and 4.7
- Source commit: `Milovi_Cake@025b9b24`, `index.html` and `prigorody/<city>/index.html` × 14
- Evidence: `reviews-census.json` in this folder
- Actual: **40 stars from 40** across 8 cards (4 Яндекс + 4 Google), identical on all 15 pages; **4 of 8 cards carry no date at all** (all four Google cards); Яндекс dates appear as `20 декабря 2025 → 24 ноября 2025 → 29 ноября 2025 → 2 февраля 2026`, i.e. neither chronological nor reverse-chronological; the tab headers themselves display `4.8` and `4.7`
- Expected: a review widget whose sample is consistent with the rating it prints next to it, and whose ordering has a rule
- Root cause: the cards are hand-placed markup in a shared template; nothing checks card count, star distribution, date presence or date order
- Source file: `index.html` + `prigorody/_template.html` (`#reviewsYandex`, `#reviewsGoogle`)
- Limitations of this method: I did not click through to the profiles. **I am not claiming the reviews are fake** — the names, the specificity («40-летию свадьбы», «внучку порадовали капкейками») and the emoji read as genuine customer text.

## 1. The census

| page | Яндекс cards | dated | Google cards | dated | stars |
|---|---:|---:|---:|---:|---:|
| `/` | 4 | 4 | 4 | **0** | 40 |
| each of 14 `/prigorody/*/` | 4 | 4 | 4 | **0** | 40 |

Every card is `★★★★★`. There is no 4-star card, no 3-star card, nowhere — on any page. The same
widget prints `Яндекс · 4.8` and `Google · 4.7` in its own tab headers, so the page states both that
the business is rated 4.8/4.7 **and** that every single one of its displayed reviews is a 5.

## 2. Why that is a finding and not a nitpick

- The honesty work on this site is otherwise careful: `/otzyvy/` says plainly that it shows "часть
  отзывов" and points at the external profiles, and there is no `aggregateRating` markup anywhere
  (wave 4). This module is the one place where the sample is presented as if it were representative
  and is not — 8 of 8 at the maximum, on the strongest commercial pages (14 city landing pages whose
  whole job is local trust).
- The four undated Google cards remove the reader's only way to sanity-check recency, while the four
  Яндекс cards are dated *inconsistently* — `20 декабря 2025`, `24 ноября 2025`, `29 ноября 2025`,
  `2 февраля 2026`. Whatever sort was intended, this is not it, and on a page whose latest review is
  February 2026 the ordering looks like an accident rather than a choice.
- It is duplicated 15×, so any fix is a one-template fix.

## 3. The cheapest honest fixes

1. Print the star histogram inside the widget (`5★ 8`) so the sample stops implying a distribution.
2. Show a 4-star card from the profiles on at least one tab, or label the set as "избранные отзывы"
   — the markup already says «Нам пишут — мы очень стараемся», and the modal is explicitly a
   *selection*.
3. Give the Google cards dates, and sort both tabs newest-first.
4. Add a tiny check to `scripts/audit.py`: if a review module exists, every card must have a date and
   the dates must be monotonic in document order; flags today = 2 (4 undated, 4 out of order).

## 4. What I checked and am *not* reporting

- Suburb `story` sections are **not** boilerplate: 14 pages, 14 distinct ~163-word texts, city-specific
  geography and delivery timing. A raw 6-gram Jaccard of 0.56–0.58 between suburb pages is explained
  by delivery/filling/contact blocks and the review module above, not by templated storytelling —
  measured per-section to avoid a false positive.
- The star glyphs are decorative markup (`modal-review-stars`), not `aria-label`-less controls; the
  accessibility surface of this widget was covered by other waves and is not re-reported here.
