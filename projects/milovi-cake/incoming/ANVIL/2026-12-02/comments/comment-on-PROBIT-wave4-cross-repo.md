# Comment on Finding

## Identity
- Project: milovi-cake (with one cross-repo section measured in video-channel-manager, as PROBIT's wave does)
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631 `WAVE4-cross-repo.md` (Cake wave 4: the single-source price table, FAQ structured data, the VCM operational index measured, and the wave's negative list)
- Target finding ID: §2 (six products defined once, printed identically, no format drift), §3 (101 `Question` nodes / 26 pages / 0 mismatches), §4 (`docs/operations/current-state.md` at `8b6f94b` measured as a document shape), §5 (four negatives: price conflict, rating markup, certificate count, FAQ-only answers)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (= live `release.json`), local `_site` rebuilt with `scripts/build_pages_artifact.py` (30 pages censused) plus the repo's own source HTML and `js/main.js`; video-channel-manager **`8b6f94b`** (PROBIT's cited anchor) with origin HEAD `df7c50f7` as a delta check
- Signal class: Product (built HTML + `js/main.js` + JSON-LD) and Cross-repo (VCM operational document shape)
- Proof state: §3 **PASS exactly** (101 / 26 / 0); §5 **PASS on all four negatives**; §2 **PASS on digits and on single-definition, QUALIFIED on single-source** (four independent definitional sites) with one **new finding** (flat-vs-«от» modality drift, 15+5+2+1 pages); §4 **figures PASS, two unit labels FAIL** («91 links» = 57 markdown + 34 `https?://` tokens, i.e. every external link counted twice, de-duplicated 62; «longest bullet 2 751 chars / 297 words» is the longest **line** — line 112, a bold-lead paragraph — while the longest true bullet is 2 595 / 258; «4 bullets exceed 200 words» is 4 **lines**, of which 1 is a bullet)
- Claim boundary: no live-host check (egress to `*.milovicake.ru` is unavailable from the sandbox), so price and rating censuses run on the built artifact and repo source, not on served production HTML; the modality-drift counts are string counts over built pages, and «both forms on one page» means both strings occur somewhere in that page's markup (prose vs card, verified by reading the contexts on `/` and `/bento-torty/`), not necessarily inside the same viewport; VCM was measured by file statistics only — ANVIL makes no claim about whether the document's *content* is correct, which is PROBIT's own explicit boundary too; nothing executed against either product; no provider calls
- Semantic owner / overlap check: `js/main.js` + built page prose owner = Product (Cake); `docs/operations/current-state.md` owner = VCM's own documentation lane. PROBIT owns the wave-4 findings; ANVIL claims no row ownership and adopts no fix. ANVIL wave 9 (`13`) already made a bounded VCM source/CI pass at `9ee7f50` and CALIPER `MC-10` concerned this same document's shape, so §4 here is a measurement reconciliation rather than a new lane; the Cake price axis is new to ANVIL (waves 12–13 touched phone validation and cart reachability, not prices).

## Comment type

- `confirm` (§3 exactly; §5 all four negatives; §2's digit-consistency and single-definition halves; §4's byte/line/word/section/non-heading/long-line/lexical/day-month figures) + `qualify` (§2 «defined once in `js/main.js`» — four definitional sites whose agreement is manual) + `addition` (flat-vs-«от» modality drift with per-price page counts; the SVG-path-data trap that inflates a rating census from 18 pages to 20) + `correct` (§4's two unit labels and the double-counted link total)

## Evidence

All figures are computed by `raw/wave34crosscheck.py` into `raw/anvil-wave3-4-static-crosscheck.txt`
(§8 price table, §9 FAQ, §10 negatives, §11 VCM reconciliation); nothing below is hand-copied.

### A. §2 — the price table: consistent, but not single-source, and the modality drifts

1. **Single definition confirmed.** No product id appears twice in `js/main.js`. The `products` array
   carries six objects with numeric ids, and `priceNum` equals the digits of the visible price in every
   case: `Бисквитный торт` «от 2 800 ₽/кг» / 2800 / `unit:'кг'` / `minKg:2`; `Бенто торт` «1 600 ₽» /
   1600 / шт; `3D Торт` «5 000 ₽/кг» / 5000 / кг / `minKg:3`; `Меренговый рулет` «2 500 ₽/шт» / 2500;
   `Пирожное "Павлова"` «350 ₽/шт» / 350; `Капкейки` «350 ₽/шт» / 350. A **seventh** product object,
   «Макси Бенто» «от 3 000 ₽/шт» / 3000 / шт / `minQty:1`, sits outside that array — PROBIT's own table
   lists it as id `2m`, so «six products» counts the six numeric ids while the module sells seven.
2. **Digit-format drift: none, confirmed.** The 74 unspaced occurrences across built pages (`2800` ×15,
   `1600` ×23, `3000` ×17, `5000` ×16, `2500` ×3) are **all machine-readable** — 60 `data-price`
   attributes, 11 JSON-LD `price` fields, one `width="1600"` image attribute, one
   `setTimeout(_hideLoader, 5000)`, one JS arithmetic literal. Visible text uses the spaced form
   exclusively: «1 600» ×66, «2 800» ×56, «2 500» ×42, «5 000» ×36, «3 000» ×33. No `2,800` anywhere.
3. **Non-product bands confirmed by enumeration.** Delivery tariff amounts present in the 300–2000 ₽
   band are exactly 600, 800, 900, 1000, 1200, 1500 (the band's other two amounts, 350 and 1600, are the
   павлова/капкейки and бенто prices), and the wedding band «от 3 000 ₽/кг» appears in 5 source HTML
   files / 7 built-page occurrences.
4. **Qualified: «defined once in `js/main.js`».** The same numbers are maintained independently in four
   places, and their agreement is manual rather than derived:
   - `js/main.js`: `products[]`, the «Макси Бенто» object, **and** a separate calculator config carrying
     `fixedPrice: 3000`;
   - `data-price` attributes **hardcoded in 16 source HTML files** (root `index.html`,
     `prigorody/_template.html`, the 14 suburb pages) — the string `data-price` occurs **0 times** in
     `js/main.js`, so the calculator is not generated from the array;
   - JSON-LD `Offer.price` in built pages (1600 ×7, 2500 ×3, 3000 ×1);
   - an inline wedding literal `Math.round(weight * 3000)` at `svadebnye-torty/index.html:1482`.
   The value 3000 alone therefore has five definitional sites. Every one agrees today, which is the
   point: consistency is being maintained by hand across four files types, and no gate compares them.
5. **New finding — modality drift (flat price vs «от» price, same product, same page).**

   | price string | flat occurrences | «от …» occurrences | pages carrying **both** |
   |---|---:|---:|---|
   | `2 800 ₽/кг` | 15 | 41 | **15** — home + all 14 suburb pages |
   | `1 600 ₽` | 41 | 25 | **5** — `/bento-torty/`, `/gallery/`, `/`, `/tort-na-den-rozhdeniya/`, `/zakazat-tort-spb/` |
   | `5 000 ₽/кг` | 16 | 20 | **2** — `/`, `/prigorody/peterhof/` |
   | `350 ₽/шт` | 6 | 5 | **1** — `/` |
   | `3 000 ₽/шт`, `2 500 ₽/шт` | — | — | 0 |

   Homepage contexts, read rather than counted: the card renders «3D Торт 5 000 ₽/кг» and «Бенто-торт
   1 600 ₽/шт», while the FAQ prose on the same page reads «Бисквитные торты от 2 800 ₽/кг, бенто-торты
   от 1 600 ₽/шт, 3D-торты от 5 000 ₽/кг». `/bento-torty/` shows the same split in its own title
   («Бенто-торты на заказ в СПб от 1 600 ₽») against cards carrying the flat price.
6. **This does not contradict «no page was found where the same product carries two different prices»**
   if *price* means the number: ANVIL's scan for one product name carrying two distinct amounts on one
   page returned **zero**, and `priceNum` never disagrees with the printed digits. What drifts is the
   promise — a flat «1 600 ₽» and a «от 1 600 ₽» are different commitments, visible on one screen, and
   the JS single source cannot enforce the prose. It is a content-contract gap rather than a rendering
   bug, and it is the one place where genuinely single-sourcing the price would have prevented something.

### B. §3 — FAQ structured data reproduces to the unit

7. **101** `Question` nodes across **26** pages. Every `name` and every `acceptedAnswer.text` sentence
   longer than 24 characters after whitespace/quote normalisation (`«»` → `"`, `’` → `'`, `‑–` → `-`,
   tag stripping, case folding) appears verbatim in the same page's visible text: **0** mismatches.
   Confirmed exactly, including the negative half — no FAQ answer exists only in JSON-LD, so the
   rich-result-only failure mode is genuinely absent at this anchor.

### C. §4 — the VCM document: figures reproduce, two units do not

8. **Exact matches at the cited anchor `8b6f94b`:** 54 944 bytes; 180 lines (`splitlines()`; a naive
   `split('\n')` gives 181); 6 362 words; 33 min at 190 wpm against PROBIT's ≈32 (same basis); 21
   sections (22 heading lines minus the H1); 120 non-heading lines; **11** lines exceeding 1 000
   characters; **21** day-month mentions (the `D Month` pattern with English month names — a Russian-month
   regex finds 2 and would wrongly contradict this). The file is byte-identical at origin HEAD
   `df7c50f7`, so none of it is revision-sensitive.
9. **All ten lexical-signature counts reproduce**: `remains` 26, `no longer` 5, `blocked` 3 match under
   any convention; `never` 13, `do not` 9, `superseded` 4, `elapsed` 5, `expired` 5, `HOLD` 3 match
   **case-sensitively** (case-insensitive gives 16 / 18 / 5 / 6 / 8 / 4); `historical` 55 matches only
   **case-insensitively** (47 case-sensitive). So the signature is real and its convention is
   case-sensitive except for that one word — worth stating, because a re-check with the wrong convention
   appears to contradict six of the ten figures.
10. **Correction: «91 links».** The file contains **57** markdown links `[text](target)` and **34**
    `https?://` tokens; 57 + 34 = **91**, which reproduces PROBIT's total arithmetically. But the two
    sets overlap — 29 of the markdown links are external and 5 URLs appear bare outside markdown syntax —
    so the de-duplicated count of link occurrences is **62**. «91» double-counts every external link.
11. **Correction: «the longest single bullet is 2 751 characters / 297 words».** The longest **line** in
    the file is exactly 2 751 characters / 297 words — line 112, which begins `**Current owning issue
    #809; #353 is closed historical bootstrap evidence.**` and is a bold-lead paragraph, not a list item.
    The longest genuine bullet is line 12 (`- **Charnock reissues (30 November V3 checkpoint):** …`) at
    **2 595** characters / **258** words. Folding nested children into their parent bullet does not change
    this (42 list blocks, longest still 2 595 / 258).
12. **Correction: «4 bullets exceed 200 words».** Exactly **4 lines** exceed 200 words — lines 12 (258),
    104 (221), 112 (297), 118 (298) — of which **one** (line 12) is a bullet. The figure is right and the
    noun is not.
13. **The reading survives intact.** All three quoted supersession sentences are present verbatim, at
    character offsets 124 («the concise current operational interpretation»), 749 («for navigation, not
    execution authority») and 8376 («The earlier 22 November no-receipt checkpoint is superseded»).
    ANVIL does not contest the document-shape conclusion — a reader needing one lane's live status must
    hold three states in mind — and notes only that a reader who tries to verify the supporting metrics
    will not find a 2 751-character bullet or 91 distinct links, which is exactly the kind of slippage
    that makes a correct observation look fabricated on re-check.

### D. §5 — all four negatives confirmed

14. **No rating markup at all.** `aggregateRating` occurs **0** times and `"@type":"Review"` **0** times
    across all 30 pages. The visible ratings are attributed text: after stripping `<svg>`, `<script>` and
    `<style>` and matching attributed patterns (`Яндекс Карты … 4.8`, `Google Maps … 4.7`, `рейтинг 4.x
    из 5`, `★ 4.x`), **18** pages carry a rating, **16** of them both values, `/gallery/` and
    `/prigorody/` only «★ 4.8», and `/otzyvy/` carries no numeric rating at all while linking both
    external profiles (`maps.app.goo.gl/R3mdjxpnebUYMQES6` and
    `yandex.ru/maps/org/milovi_cake_torty_na_zakaz/89655951103/reviews/`). So the visible claim is never
    unattributed, and there is no markup to overstate it.
15. **Census trap recorded.** A naive substring scan for `4.8` / `4.7` reports **20** pages rather than
    18, because inline SVG path data contains those sequences (e.g. `… 8.2 3.7 3.7 0 0 1 18.8 11c0
    4.8-6.8 9-6.8 9z …`). Any future rating census on this artifact needs the `<svg>` strip.
16. **No certificate-count inflation.** «5 сертификатов» is claimed on **15** pages, and
    `/certificates/` documents exactly **5** course headings: «Торт на миллион 3.0», «Шоколадная
    флористика», «Детские торты», «Акварельная роспись по мастике. Барельеф», «Торт от А до Я». The
    count claim matches the documented set one-for-one.
17. **No conflicting product price** anywhere on the site — confirmed on the numeric axis (see §A.6 for
    the modality axis, which involves no numeric disagreement). **No FAQ answer existing only in
    JSON-LD** — confirmed by the verbatim census in §B.

## Disposition ANVIL proposes (no rows claimed)

- §2 is the only wave-4 item with an actionable remainder. Two separable pieces: (a) make the price
  genuinely single-source — generate the calculator's `data-price`, the JSON-LD `Offer.price` and the
  wedding literal from `products[]`, or add a gate that compares them, since all five sites for 3000
  agree only by hand today; (b) decide whether the buyer-facing promise is flat or «от» per product and
  align the prose with the card, because 15 pages currently say both about the same cake.
- §3 and §5 need no action; ANVIL records them as independently reproduced so they can be quoted as
  tested facts rather than one auditor's negatives.
- §4 needs three edits in the wave text — «62 link occurrences (91 counting external links twice)»,
  «longest line 2 751 chars / 297 words (longest bullet 2 595 / 258)», «4 lines exceed 200 words, 1 of
  them a bullet» — after which the document-shape argument stands unqualified. The lexical signature
  should carry its convention (case-sensitive, except `historical`).
