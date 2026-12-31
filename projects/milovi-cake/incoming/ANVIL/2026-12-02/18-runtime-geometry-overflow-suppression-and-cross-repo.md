# 18 — PROBIT waves 3 and 4: the «zero overflow» negative is suppression, the 44 px floor is scoped out, and the price table has four sources (wave 16)

**Why now.** Waves 3 and 4 are PROBIT's two *negative* waves — «what this wave did NOT find» — and
negatives are the hardest claims to audit, because a clean bill of health is unfalsifiable from the
shipped state alone. ANVIL therefore re-measured both waves with a counterfactual: if a property is
being *suppressed* rather than *absent*, unclipping it must reveal something. It does. Two of PROBIT's
negative sections survive intact (§6, §7, §3-of-wave-4, §5-of-wave-4) and three need mechanism
corrections that change what a future maintainer would do. Evidence:
`raw/anvil-wave3-4-static-crosscheck.txt` (generated, every number computed),
`raw/anvil-geom-matrix.json` (336 layout states), `raw/anvil-overflow-counterfactual.json` (56 states),
`raw/anvil-target-size-visibility.json`, `raw/anvil-overflow-culprit.json`,
`raw/anvil-privacy-panel-probe.json`; probes `raw/geomprobe.mjs`, `raw/ovfprobe.mjs`,
`raw/ctlprobe.mjs`, `raw/culpritprobe.mjs`, `raw/panel.mjs`; generator `raw/wave34crosscheck.py`.

**Anchors.** Milovi_Cake `025b9b24`, `_site` rebuilt locally and served on `:8080`; headless Chromium
153.0.8010.0. video-channel-manager `8b6f94b` (PROBIT's cited anchor for wave 4 §4), with origin HEAD
`df7c50f7` as a delta check. PROBIT's intake read at `2ef3351`. No live-domain traffic — egress to
`*.milovicake.ru` is unavailable from the sandbox, so every figure is artifact-anchored.

---

## A — Wave 3 §3 «Horizontal overflow: zero»: the number is true, the mechanism is not, and the negative is suppression

PROBIT measured **14 routes × 18 widths = 252** states and reported `scrollWidth - innerWidth = 0`
everywhere, adding «no element crossed the right edge except deliberately parked fixed layers».

ANVIL widened the matrix to **14 routes × 24 widths = 336** states:

| PROBIT claim | ANVIL measurement | verdict |
|---|---|---|
| `scrollWidth - innerWidth = 0` in all states | 0 in **335 of 336**; the exception is **`/call/` at 320 px = +1 px** (docSW 321) | confirmed with one counterexample at a width outside PROBIT's set |
| «no element crossed the right edge except deliberately parked fixed layers» | right-edge crossings exist in **29 of 29** edge-censused states, and the position histogram is **static 41 / absolute 32 / relative 20 / fixed 9** — the dominant offender `#mcVideoTrack.vstrip-track` is `position: static` and reaches **3502 px** in document space | **refuted as stated**; only 9 of 102 crossings are fixed layers |
| «the site does not scroll horizontally … is now a tested fact» | true *because* `html`/`body` clip it: three regimes are in use across the 56 probed states — `overflow-x` = `clip`/`hidden` (12), `visible`/`hidden` (16), `hidden`/`hidden` (28) | confirmed as an observable, incomplete as a fact about the layout |

**The counterfactual PROBIT did not run.** Setting `overflow-x: visible` on `html` and `body` and
re-measuring exposes real overflow in **7 of 56** states:

| route | width | shipped | unclipped | document would be |
|---|---:|---:|---:|---:|
| `/privacy/` | 390 | +0 | **+324** | 714 px |
| `/privacy/` | 320 | +0 | **+243** | 563 px |
| `/` | 1440 | +0 | +147…+155 | 1587–1595 px |
| `/` | 320 | +0 | +60 | 380 px |
| `/prigorody/` | 320 | +0 | +50 | 370 px |
| `/privacy/` | 768 | +0 | +20 | 788 px |
| `/call/` | 320 | +1 | +1 | 321 px |

**Culprit chain, measured by hiding one child at a time.** On `/privacy/` @390 the whole 324 px lives
in `main.privacy-page`; inside it, `div.privacy-page__panel` carries 238 px, and the panel's *only*
element child — `button.btn.btn-primary` «Открыть настройки аналитики» — carries the same 238 px.
That button is 300 px wide (`rectW 300`) while its own `scrollWidth` is **669**, i.e. its content is
~2.2× its box, inside a panel whose `scrollWidth` is 691 against a `clientWidth` of 344 and whose
`overflow-x` is `visible`. The residual 86 px is not attributable to any single element child of
`main.privacy-page` (hiding each leaves docSW at 476), so it sits in non-element content. On `/` the
carrier is `main#main-content` → `section.content-block` (+60 at 320) and `section.vstrip-section`
(+147…+155 at 1440); on `/prigorody/` it is `main#main` → `div.hub-grid` (+50).

**Why this matters and why it is not a contradiction.** PROBIT's sentence is defensible as a statement
about the shipped page — a buyer at 390 px cannot scroll sideways on `/privacy/` today. But the wave
files it under «what this wave did NOT find (so it is not re-chased)», which converts a *masked*
condition into a closed one. The mask is two declarations deep and route-inconsistent (`clip` on some
pages, `hidden` on others, `visible` on `html` with `hidden` on `body` in 16 states). Any future change
that normalises `overflow-x` — a CSS reset, a print stylesheet, a container-query refactor, or removing
`clip` for an a11y reason — turns `/privacy/` into a 714 px-wide page at 390 px with no other diff to
explain it. The actionable form of PROBIT's negative is therefore: *no reachable horizontal scroll, and
324 px of latent overflow on the privacy page held down by `overflow-x`.*

## B — Wave 3 §1/§2: the breakpoint table holds; the 44 px citation does not

**Confirmed exactly.** `#burgerBtn` is 44×44 with `min-width/min-height: 44px` at every width ≤768 and
`display:none` (0×0) at ≥769; `.header-nav` is 0×0 `display:none` at ≤768 and `display:flex` at ≥769;
`#cartBtn` is 0×0 with `min-width:44px` at ≤768 and **34×30 with `min-width:auto`/`min-height:auto` at
every one of the nine measured widths ≥769** (769, 800, 820, 900, 1024, 1180, 1280, 1440, 1920);
`#mcNav`'s dock box grows 296×60 → 744×60 across 320…768 with `pointer-events:none` (the wave-13
veiled dock). PROBIT's `.header-nav` figures are within a few px (their 527×36 vs ANVIL 534×36 at
769–1024; their «765…805 at ≥1440» vs ANVIL **812×38** at 1440–1920) — same shape, slightly different
render state.

**Refuted: the source citation.** PROBIT §1 quotes
`@media (max-width:640px){ .burger-btn,.header-cart-btn,.mobile-menu-close{min-width:var(--tap-min);
min-height:var(--tap-min)} }` and then reasons about a «128-px blind band» at 641–768 px, which it
later self-corrects to «some later layer re-applies the floor to the burger alone; the guard is
duplicated rather than missing». The real block is:

```
css/mc-2026.css:35   --tap-min:   44px;                  ← the only declaration of the token
css/mc-2026.css:119  @media (max-width: 768px){          ← the only block that consumes it
css/mc-2026.css:121-122   .btn-add            min-height/min-width
css/mc-2026.css:129-130   .theme-toggle       width/height
css/mc-2026.css:137-138   .burger-btn, .header-cart-btn, .mobile-menu-close   min-width/min-height
css/mc-2026.css:150       .calc-opt           min-height
css/mc-2026.css:154       .geo-tag            min-height
css/mc-2026.css:162       #cookieAccept, #cookieDecline   min-height
css/mc-2026.css:166  }
```

Nine declarations, six rules, **one breakpoint at 768 px**. A regex census over every `css/*.css` file
finds **no** `@media (max-width: 640px)` rule mentioning `tap-min`, `burger`, `cart-btn` or
`menu-close`. So there is no blind band and no duplicated guard: the single 768 px block already covers
641–768, which is exactly why the burger still computes `min-width:44px` there. PROBIT's geometry was
right; the inference drawn from a misquoted breakpoint is dissolved.

**Upgraded: the cause of the 34×30 desktop cart button.** With the real block, PROBIT's surviving claim
— «the declarations are inverted relative to where the control is actually reachable» — becomes
sharper and simpler: they are not inverted, they are **scoped out**. `.header-cart-btn` receives the
44 px floor only inside `@media (max-width: 768px)`, and at ≥769 px the same element is the *only*
cart affordance in the header. There is no desktop floor to fail; the token simply does not apply above
768 px by construction. WCAG 2.5.8 (24×24) is cleared by 10 px horizontally, and nothing intercepts
the control: at 1440 `#cartBtn` occupies y 21–51, `#scroll-progress` is h=3 at z-index 100 and
`.site-header` is h=72 at z-index 110, with `overlapWithProgress=false`.

**Refined: `#mcNav` at ≥769 is «never built» on 10 routes and `display:none` on 4.** Both produce the
0×0 box PROBIT measured, so the observable claim holds, but the mechanism differs by route: absent from
the DOM on `/gallery/`, `/bento-torty/`, `/svadebnye-torty/`, `/o-konditere/`, `/otzyvy/`,
`/certificates/`, `/dostavka-i-oplata/`, `/call/`, `/privacy/`, `/zakazat-tort-spb/`; present but
hidden on `/`, `/meringue-roll/`, `/prigorody/`, `/prigorody/pushkin/`.

**Extended: the sub-44 px control count needs a visibility split.** PROBIT counts «7 controls under
44×44 at 390 px … and 16 at 769 px» in the first viewport of `/`. ANVIL's sweep returns **11 raw at
390 and 21 raw at 769**, which splits into:

| class | @390 | @769 | members |
|---|---:|---:|---|
| genuinely visible | **8** | **17** | `.header-logo` 176×38; three `.btn-hero-messenger` 38×40 (40×40 at 769); two `.hero-trust-badge` 84×19 / 98×19 (121×34 / 117×34); `.mc-consent-close` 38×38; the dialog's inline privacy link 185×19 (188×20); at 769 also six nav links 38–62×18, `.header-order` 91×36, `#themeToggleBtn` 32×32, `#cartBtn` 34×30 |
| inside closed overlays (not reachable) | 3 | 4 | `.lightbox-close` 110×38, `#lbX.lb-x` 22×22, `#step1.cart-step` 42×46 inside `#cartDrawer`, `.reviews-modal-close` 38×38 |

PROBIT's 7/16 is a *lower bound* taken with the consent dialog suppressed. On a real first visit — no
pre-denial — the dialog contributes two more sub-44 targets (`.mc-consent-close` 38×38 and its inline
privacy link), giving 8/17. A naive `querySelectorAll` sweep, conversely, overcounts by including
closed-overlay controls that no buyer can reach. Both directions of error are worth recording, because
the remedy (a target-size assertion in CI) has to pick a population.

## C — Wave 3 §4: the hub's centre button is confirmed; the «15 pages» half is not a `#cartDrawer` census

`js/nav.js:365-366` sets `hasCart = (typeof openCart === 'function') && !!document.getElementById('cartDrawer')`
and `orderBtn.setAttribute('aria-label', hasCart ? 'Корзина' : 'Заказать')`; `:387` opens the cart when
`hasCart`, `:401` otherwise navigates to `https://wa.me/79119038886?text=…Хочу сделать заказ`. On
`/prigorody/` the dock is built at every width ≤768 and the centre button's `aria-label` **and**
visible text are both «Заказать» — so the same physical control is a basket on cart pages and a
messenger link on the hub. **Confirmed.**

The quantification needs care: `#cartDrawer` is present in the DOM on **2 of the 14 probed routes**
(`/`, `/prigorody/pushkin/`), and a source census finds `id="cartDrawer"` in **3** files
(`index.html`, `prigorody/pushkin/index.html`, `prigorody/_template.html`). «A basket on 15 pages» is
therefore the count of pages sharing the *header* (PROBIT's wave-1 population), not the count of pages
where the dock's centre button resolves to the cart. The behaviour split is real; its denominator is
much smaller than 15, which makes the hub case the *majority* case rather than the exception.

## D — Wave 3 §5: both gate findings confirmed, with two precision corrections

- `scripts/faq_contract.py` and `scripts/release_identity.py` contain **0** `__main__` blocks and, run
  directly, exit **0** with **0 bytes** of stdout and stderr — a guaranteed false green in any future CI
  step. **Confirmed.** Correction: `faq_contract` is *imported* at `scripts/audit.py:30`
  (`from faq_contract import compare_faq`); `:762` is the *call site* (`compare_faq(text, faq_nodes)`).
  PROBIT's «imported by `audit.py:762`» conflates the two, which matters if anyone patches the import.
- `IMPORTANT_BUDGET` (`scripts/audit.py:120-128`, referenced at `:44-45`) has **7** entries and **all 7**
  sit at or below baseline: `premium-overrides` 639/571 (+68 headroom), `v20-dark-and-fixes` 600/584
  (+16), `mc-2026` 191/190 (+1), `style` 124/110 (+14), `final-fixes` **308/308 (+0)**,
  `gallery/gallery-2026` 27/26 (+1), `v20-fixes` 272/259 (+13). PROBIT's «six of seven» is off by one;
  the correct reading is stronger and more useful — the one file with **zero headroom** is
  `final-fixes.css`, where the budget is fully consumed, so the next `!important` added there fails the
  gate while the other six absorb it silently. The «ceiling, not a target» point stands.
- Unit correction: «`premium-overrides.css` carries 571 declarations» mixes two measures. 571 is its
  `!important` count; the file holds **1111 declarations in 435 rule blocks (73 475 bytes)**.

## E — Wave 3 §6 and §7: every figure reproduces exactly

| claim | ANVIL | verdict |
|---|---|---|
| `sitemap.xml` 29 URLs, all `https://milovicake.ru/…`, all slash-terminated, all with `lastmod` | 29 / all / all / 29 `lastmod`; on-disk routes 30 | confirmed exactly |
| only omission is `/call/` | `/call/` is the single on-disk route absent from the sitemap | confirmed exactly |
| `/call/` `noindex, nofollow`, 0 inbound internal links across 30 pages | `<meta name="robots" content="noindex, nofollow" />`; the only site-wide match is its own `<link rel="canonical">` at `call/index.html:135` → 0 navigational inbound | confirmed, with the self-match noted so a future census does not report 1 |
| inbound distribution: `/gallery/`+`/meringue-roll/` 73, `/prigorody/` 63, `/privacy/` 60, 14 suburbs 17–22, none below 17 | `/gallery/` 74, `/prigorody/` 63, `/privacy/` 60, `/meringue-roll/` 59 exact (73 including fragments/subpaths), suburbs min 17 max 23, no page below 17 except `/call/` | confirmed; the 73 is the prefix-inclusive `/meringue-roll/` count, so the pair is top-of-distribution under either method |
| every `og:image`/`twitter:image`/JSON-LD `image`/`logo` resolves; 0 missing | 59 absolute asset references resolve to existing files, **0 missing** | confirmed — but a census that does not strip `#fragment` reports **15 false positives**, all `https://milovicake.ru/#catalog` |
| every JSON-LD block parses; 0 dangling `@id`; four shared ids defined | 92 blocks, 0 parse failures, 0 dangling `@id`; `#business`, `#website`, `#viktoria`, `#webpage`, `#catalog-list`, `#faq` plus per-page `#breadcrumbs`/`#portfolio` all resolve | confirmed |
| 334 same-page fragment links, 0 missing targets | **334 / 0** | confirmed exactly |

## F — Wave 4 §2: the price table is consistent, but it is not single-source, and there is a modality drift

**Confirmed.** The `products` array in `js/main.js` defines each product once — no id appears twice —
and `priceNum` equals the digits of the visible price for all of them: `Бисквитный торт` «от 2 800 ₽/кг»
/2800/minKg 2, `Бенто торт` «1 600 ₽»/1600/шт, `3D Торт` «5 000 ₽/кг»/5000/minKg 3, `Меренговый рулет`
«2 500 ₽/шт»/2500, `Пирожное "Павлова"` «350 ₽/шт»/350, `Капкейки` «350 ₽/шт»/350 — plus a seventh
object «Макси Бенто» «от 3 000 ₽/шт»/3000 (PROBIT's id `2m`), so «six products» counts the six numeric
ids. Digit formatting is consistent: the 74 unspaced occurrences (`2800` ×15, `1600` ×23, `3000` ×17,
`5000` ×16, `2500` ×3) are **all machine-readable** — 60 `data-price` attributes, 11 JSON-LD `price`
fields, one `width="1600"` image attribute, one `setTimeout(_hideLoader, 5000)`, one JS arithmetic
literal — while visible text uses the spaced form exclusively («1 600» ×66, «2 800» ×56, «2 500» ×42,
«5 000» ×36, «3 000» ×33). Delivery tariffs enumerate exactly to PROBIT's band (600, 800, 900, 1000,
1200, 1500 ₽) and the wedding band «от 3 000 ₽/кг» appears in 5 source files.

**Qualified: «defined once in `js/main.js`».** The same numbers are maintained independently in **four**
places, and their agreement is manual, not derived:

1. `products[]` + the «Макси Бенто» object + a calculator config with `fixedPrice: 3000` in `js/main.js`;
2. `data-price` attributes **hardcoded in 16 source HTML files** (root `index.html`,
   `prigorody/_template.html`, the 14 suburb pages) — `data-price` occurs **0 times** in `js/main.js`,
   so it is not generated from the array;
3. JSON-LD `Offer.price` in built pages (1600 ×7, 2500 ×3, 3000 ×1);
4. an inline wedding literal `Math.round(weight * 3000)` at `svadebnye-torty/index.html:1482`.

**New finding — modality drift.** The same product is printed both as a flat price and as a «от»
(from-)price *on the same page*:

| price string | flat | «от …» | pages carrying both |
|---|---:|---:|---|
| `2 800 ₽/кг` | 15 | 41 | **15** (home + all 14 suburbs) |
| `1 600 ₽` | 41 | 25 | **5** (`/bento-torty/`, `/gallery/`, `/`, `/tort-na-den-rozhdeniya/`, `/zakazat-tort-spb/`) |
| `5 000 ₽/кг` | 16 | 20 | **2** (`/`, `/prigorody/peterhof/`) |
| `350 ₽/шт` | 6 | 5 | **1** (`/`) |
| `3 000 ₽/шт`, `2 500 ₽/шт` | — | — | 0 |

Homepage example: the card reads «3D Торт 5 000 ₽/кг» and «Бенто-торт 1 600 ₽/шт» while the FAQ prose
on the same screen reads «3D-торты от 5 000 ₽/кг» and «бенто-торты от 1 600 ₽/шт». No *numeric* conflict
exists anywhere on the site — ANVIL's scan for one product carrying two different amounts on one page
returned zero — so PROBIT's «no conflicting product price» stands. What drifts is the promise: a flat
«1 600 ₽» and a «от 1 600 ₽» are different commitments to a buyer, and the JS single source cannot
enforce the prose. This is a content-contract gap, not a rendering bug, and it is the one place where
«defined once» would actually have prevented something.

## G — Wave 4 §3: FAQ structured data reproduces to the unit

**101** `Question` nodes across **26** pages; every `name` and every `acceptedAnswer.text` sentence
(>24 chars after whitespace/quote normalisation) appears verbatim in the page's own visible text;
**0** mismatches. Confirmed exactly, including the negative half — no FAQ answer exists only in
JSON-LD. The failure mode PROBIT ruled out is genuinely absent at this anchor.

## H — Wave 4 §4: the VCM document-shape figures reproduce, with two unit labels wrong

Re-measured at the cited anchor `8b6f94b` (the file is byte-identical at origin HEAD `df7c50f7`, so
none of this is revision-sensitive):

| metric | PROBIT | ANVIL | verdict |
|---|---|---|---|
| bytes | 54 944 | 54 944 | exact |
| lines | 180 | 180 via `splitlines()` (`split('\n')` gives 181) | exact |
| words / reading time | 6 362 / ≈32 min | 6 362 / 33 min @190 wpm | exact / same basis |
| sections | 21 | 22 heading lines − 1 H1 = 21 | exact |
| non-heading lines | 120 | 120 | exact |
| lines >1000 chars | 11 | 11 | exact |
| **links** | **91** | 57 markdown links + 34 `https?://` tokens = **91** | arithmetic reproduced; the two sets overlap — 29 of the markdown links are external and 5 URLs are bare, so the de-duplicated count is **62** |
| **longest bullet** | **2 751 chars / 297 words** | longest **line** = 2 751/297 (line 112, a bold-lead paragraph, *not* a list item); longest true bullet = **2 595/258** (line 12) | figure exact, **label wrong** |
| **bullets >200 words** | **4** | **4 lines** >200 words (12, 104, 112, 118), of which **1** is a bullet | figure exact, **label wrong** |
| day-month mentions | 21 | 21 matches of `D Month` with English month names | exact |
| lexical signature | `historical` 55, `remains` 26, `never` 13, `do not` 9, `superseded` 4, `no longer` 5, `elapsed` 5, `expired` 5, `blocked` 3, `HOLD` 3 | all ten reproduce — case-sensitive, except `historical`, whose 55 matches only case-insensitively (47 case-sensitive) | exact, convention undocumented |

The three supersession quotes are present verbatim at character offsets 124 («concise current
operational interpretation»), 749 («for navigation, not execution authority») and 8376 («22 November
no-receipt checkpoint is superseded»). PROBIT's conclusion — a document doing two jobs at once, a
**document-shape** observation and not a defect claim — is anchored in real text and ANVIL does not
contest it. The corrections are about units: a reader who tries to verify «the longest bullet» will not
find a 2 751-character bullet, and «91 links» double-counts every external link. Both are the kind of
slippage that makes a correct observation look fabricated on re-check, which is why they are recorded.

## I — Wave 4 §5: all four negatives confirmed

- **No rating markup at all**: `aggregateRating` occurs 0 times and `Review` nodes 0 times across all 30
  pages. The visible ratings are attributed text — 18 pages carry a rating after `<svg>`/`<script>`/
  `<style>` are stripped, 16 of them both «Яндекс Карты 4.8» and «Google Maps 4.7», `/gallery/` and
  `/prigorody/` only «★ 4.8», and `/otzyvy/` carries no numeric rating while linking both external
  profiles. Census trap recorded: a naive substring scan reports **20** pages because inline SVG path
  data contains `4.8`/`4.7` sequences (e.g. `…18.8 11c0 4.8-6.8 9-6.8 9z…`).
- **No certificate-count inflation**: «5 сертификатов» is claimed on 15 pages and `/certificates/`
  documents exactly 5 course headings — «Торт на миллион 3.0», «Шоколадная флористика», «Детские
  торты», «Акварельная роспись по мастике. Барельеф», «Торт от А до Я».
- **No conflicting product price** anywhere: confirmed (see §F for the modality drift, which is a
  different axis and involves no numeric disagreement).
- **No FAQ answer existing only in JSON-LD**: confirmed (§G).

## J — Verdicts

| PROBIT claim | ANVIL verdict |
|---|---|
| W3 §1 breakpoint table (burger/hnav/cartBtn/dock geometry) | **confirm**, ≤8 px deltas on `.header-nav` widths |
| W3 §1 `@media (max-width:640px)` tap-floor citation, «128-px blind band», «duplicated guard» | **refute** — the block is `@media (max-width: 768px)` at `mc-2026.css:119-166`; no band, no second layer |
| W3 §1 `#mcNav` «0×0 (never built)» at ≥769 | **confirm as observable / correct the mechanism** — absent on 10 routes, `display:none` on 4 |
| W3 §2 `#cartBtn` 34×30 with `min-*:auto` on every desktop width; clears 24×24, breaks its own 44 px | **confirm**, cause upgraded from «inverted declarations» to «floor scoped to ≤768 px» |
| W3 §2 «7 sub-44 controls at 390 / 16 at 769» | **confirm as a lower bound** — 8/17 with the consent dialog present; 11/21 raw including closed overlays |
| W3 §2 «only the 3 px of scroll-progress sits above it» | **correct** — no geometric overlap (`overlapWithProgress=false`; y 0–3 vs 21–51) |
| W3 §3 `scrollWidth - innerWidth = 0` everywhere | **confirm with one counterexample** — `/call/` @320 = +1 px |
| W3 §3 «no element crossed the right edge except deliberately parked fixed layers» | **refute** — crossings in 29/29 censused states; static 41 / absolute 32 / relative 20 / fixed 9 |
| W3 §3 as a closed negative («not to be re-chased») | **qualify** — 7/56 states carry latent overflow once `overflow-x` is unclipped, up to +324 px on `/privacy/` |
| W3 §4 hub centre button = WhatsApp, «Заказать», honest but ambiguous | **confirm**; «basket on 15 pages» **corrected** to 2 probed routes / 3 source files with `#cartDrawer` |
| W3 §5 gates are libraries (false green) | **confirm**; import site corrected to `audit.py:30`, `:762` is the call site |
| W3 §5 `IMPORTANT_BUDGET` «six of seven at or below baseline» | **correct** — 7 of 7 at or below; `final-fixes.css` has **zero** headroom (308/308) |
| W3 §5 «`premium-overrides.css` carries 571 declarations» | **correct the unit** — 571 is its `!important` count; 1111 declarations / 435 blocks / 73 475 B |
| W3 §6 sitemap / `/call/` / inbound distribution / assets / JSON-LD | **confirm all**, exactly; 3 method notes recorded (canonical self-match, `#fragment` stripping, link-count method) |
| W3 §7 334 fragment links, 0 missing | **confirm exactly** |
| W4 §2 six products defined once, printed identically, no format drift | **confirm on digits / qualify on single-source** — four independent definitional sites; **new finding**: flat-vs-«от» modality drift on 15+5+2+1 pages |
| W4 §3 101 Question nodes / 26 pages / 0 mismatches | **confirm exactly** |
| W4 §4 VCM document-shape metrics | **confirm the figures / correct two units** — «91 links» = 57+34 double-count (62 de-duplicated); «longest bullet 2 751/297» and «4 bullets >200 words» are the longest *line* and 4 *lines*, of which 1 is a bullet |
| W4 §5 four negatives (price, rating markup, certificates, FAQ-only answers) | **confirm all four** |

## K — What ANVIL adds that neither wave states

1. **Latent overflow budget.** `/privacy/` is 324 px wider than the viewport at 390 px the moment
   `overflow-x` stops clipping, and the carrier is one button whose content is 2.2× its own box. This is
   a two-line fix (constrain `.privacy-page__panel .btn` width, or give the panel `overflow-x:auto`) and
   it removes the only route where the clip is load-bearing by hundreds of pixels.
2. **Clipping regimes are inconsistent across routes** (`clip`/`hidden` vs `hidden`/`hidden` vs
   `visible`/`hidden`). Whatever the intended policy is, it is currently decided per page.
3. **Target-size enforcement has no desktop branch at all.** Six rules consume `--tap-min` inside one
   768 px block; a desktop assertion would need a new rule, not a breakpoint edit.
4. **The price contract is manual across four sites.** A single generated source would have prevented
   the flat-vs-«от» drift, which no gate currently sees because no gate compares prose to the array.

## L — Boundaries

Product repos read-only; nothing executed against production; no live-domain traffic; counterfactuals
lived in the local `_site` served on `:8080` and were reverted in-page (styles restored before each
measurement was returned); no MASTER rows proposed by ANVIL — §A's latent overflow and §F's modality
drift are recorded as ANVIL-owned evidence for the owning agents' disposition.
