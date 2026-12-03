# PROBIT — independent audit report, wave 1 (2026-12-02)

**Project:** milovi-cake (primary), milovi-school + video-channel-manager (secondary, read-only)
**Agent:** PROBIT — independent auditor, not MAX, not SAFFRON
**Audited anchor:** `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b` (main)
**Live snapshot:** `https://milovicake.ru/release.json` → `c02678ae8229ccae88116e71231e2d97c0748b7b` (production == anchor)
**Second anchor:** `FedorMilovanov/Milovi_School@9a0b52e6bcfda5635694b83cf2ec88150b7901e6` (live == repo HEAD)
**AuditRepo base:** `main@5b59db0ab394023df09425eadcf8f491a62a9cb0`

---

## 0. What is new in this wave

Six checks that change the current picture, all reproduced on the production bytes:

1. **The mobile cart is not reachable at the top of any page.** `#cartBtn` computes `0×0` because it lives inside `.header-nav`, which is `display:none` below 769 px; the bottom bar (`#mcNav`) is deliberately inert for the first 50 vh of scroll and the mobile menu has no cart link. A returning visitor with a saved basket sees no basket affordance until they scroll.
2. **Product/Offer markup is asymmetric across 27 pages (25 Product nodes), and the asymmetry is deliberate — but four pages are inconsistent with it.** 14 of 25 Products carry no `offers` at all (per-kg items), which `tests/test_schema_contract.py` explicitly protects. The real inconsistency is different: five pages publish a `LocalBusiness` with the shared `@id` **and no `areaServed`**, while eight others publish it *with* `areaServed` — the same entity, described two ways, same `@id`.
3. **The gallery filters work** (previous session's click test was inconclusive). All 8 chips were driven through real clicks: `video`→16, `wedding`→2, `bento`→8, `3d`→12, `meringue`→2, `pavlova`→2, `bday`→33, `all`→44. Counters and cards agree with `js/gallery/data.js` tag counts exactly.
4. **Video playback in the lightbox works and is accessible.** A real video card opens `#lbRoot` with a `<video>` element (`video-01-knigi.mp4`, 720×1280, 10 s), muted+`playsinline`, advancing (`currentTime` 2.10 → 3.61 unpublished flag; 1.71 s without the autoplay override). One request only, HTTP 200.
5. **The gallery's only third-party dependency degrades cleanly.** All 4 `cdn.jsdelivr.net` references live on `/gallery/`; with the CDN aborted, `window.Swiper` is `false`, the lightbox still opens with the correct item (`01 / 44`), and only two `ERR_FAILED` console entries appear — no broken UI. That is honest resilience, but it is also the sole external origin on an otherwise first-party site.
6. **Milovi School's counts are internally consistent at 158 but the schema node is a hardcoded string.** `articles.ts` = 155, + 2 canon + 1 history = 158; hero/stats/cards derive from `articles.length`, the `EducationalOrganization` JSON-LD description hardcodes "158 материалов" as prose. Nothing derives the number from the data, so the next article silently desynchronises the structured data. The `100 %` "на русском" stat is also hardcoded (`StatsBar.tsx:171`).

---

## 1. Facts (verified on this anchor)

### 1.1 Cart reachability — **fact, browser-reproduced at 3 phone widths**

Measured on `http://milovicake.ru/` (production bytes served locally, `--host-resolver-rules`), viewports 390×844, 360×780, 414×896, 768×1024, 1440×900, mobile UA + touch.

| width | `.header-nav` | `#cartBtn` | `#burgerBtn` | bottom bar `#mcNav` at scrollY=0 |
|---|---|---|---|---|
| 390 | `display:none`, 0×0 | **0×0**, `elementFromPoint`→`zero-size` | 44×44 visible | `inert`, `aria-hidden=true`, `translateY(100%+)` |
| 360 | same | 0×0 | 44×44 | inert |
| 414 | same | 0×0 | 44×44 | inert |
| 768 | same | 0×0 | 44×44 | inert |
| 1440 | flex, 805×38 | 34×30, clickable | `display:none` | not rendered |

Mechanism (source): `css/style.css` `@media (max-width:768px){.header-nav{display:none}}`, and `#cartBtn` sits **inside** `<nav class="header-nav">` (`index.html:485`). `css/mc-2026.css` gives `.header-cart-btn{min-width:44px;min-height:44px;display:inline-flex}` — a rule that can never apply because the parent is `display:none`. `js/nav.js` `setVeiled()` hides the bottom bar until `max(50vh, 200)px` of scroll and sets `inert` + `aria-hidden`, correctly avoiding invisible tab stops.

Three independent paths were checked for a top-of-page cart entry:
- bottom bar `#mcNav [data-cart-badge]` — inert (by design, documented r39);
- `#mobileMenu` (17 links) — **no cart link, no `openCart()` call**;
- `#cartBtn` — 0×0.

Reproduced as a *returning* visitor: seeded `localStorage.milovicake_cart` with one bento, reloaded, at `scrollY=0`. `cartItemCount()===1`, badge text `1` exists in the DOM but every container is either `display:none` or inert. Screenshot `01-mobile-top-cart-filled-no-affordance.png`. After scrolling 700 px the bottom bar appears with a visible `1` badge — screenshot `02-mobile-scrolled-bottom-bar-with-cart-badge.png`.

This is **not** the previously refuted "calculator dead-end": the calculator → dock → drawer journey works. The gap is narrower and only at the top: a saved basket has no visible entry until scroll. It is also not a keyboard defect — tab order at 390 px skips the cart entirely (skip-link → logo → burger → hero CTA → …) and `Escape` from the drawer correctly returns focus to the bottom-bar order button.

**Scope correction:** the same markup lives in `index.html` and in all 14 `prigorody/<city>/index.html` (16 pages carry `#cartDrawer`). `meringue-roll`, the six commercial landings, `gallery`, `dostavka-i-oplata`, `o-konditere`, `otzyvy`, `certificates`, `privacy`, `call` and `prigorody/index.html` have **no cart at all** (`#cartDrawer` absent) — for those the bottom bar correctly renders "Заказать" and links to WhatsApp. So the defect is scoped to the 16 pages that do sell from a basket.

### 1.2 Product / Offer / LocalBusiness asymmetry — **fact, computed over 27 pages**

25 `Product` nodes across 11 pages. `offers` present on 11, absent on 14. `availability` present on **0 of 25**. `priceValidUntil` present on **0 of 25**.

This is deliberate and guarded: `tests/test_schema_contract.py::test_variable_and_minimum_quantity_products_have_no_fixed_total_offer` asserts that per-kg and minimum-quantity items have **no** `offers`, and `test_supported_single_item_prices_remain_without_stock_claim` asserts that the three real single-item prices carry no `availability`. The WORK_QUEUE entry `#145` records this as an owner decision ("never invent fake stock"). **No finding here** — the earlier session's "meringue-roll is missing availability" framing was incomplete; the whole site omits it on purpose.

The actual inconsistency is at the entity level:

| LocalBusiness shape (same `@id` `https://milovicake.ru/#business`) | pages |
|---|---|
| with `areaServed` `["Санкт-Петербург","Ленинградская область"]`, no `description`, no `openingHours` | bento, detskie, dostavka, otzyvy, svadebnye, tort-na-den-rozhdeniya, tort-s-dostavkoy, zakazat-tort-spb (8) |
| with `areaServed` `{"@type":"City"…}` (per-city), `description`, `openingHours` | 14 suburb pages |
| **no `areaServed`**, no `description`, `openingHours` only on 2 of 5 | `index.html`, `o-konditere`, `meringue-roll`, `prigorody/index.html`, `call` (5) |

So the site publishes one `@id` with three different property sets, and the homepage — the strongest page — is in the weakest group. `tests/test_schema_contract.py:204` pins `areaServed` only for the 14 suburb pages, so the five outliers are not covered by any test. Whether Google reconciles same-`@id` nodes by union or last-write is not something this audit can prove; the fact is that the source-of-truth entity is described three ways and the homepage is described least.

Also factual: `svadebnye-torty` publishes 3 `Product` nodes with **zero** `offers` and an `ImageGallery` of 1 image, while the page's own prose describes style visuals rather than real photographs; `meringue-roll` publishes 2 `Product.image` entries against 1 real product photo and 8 `<picture>` blocks.

### 1.3 Opening hours — **fact; the previous "20:00 vs 21:00" framing was wrong**

The earlier session reported three pages showing "до 20:00" against a site-wide 10:00–21:00. Recomputed over all 27 built pages plus `llms.txt`, `_cities.csv`, `_template.html`:

- 26 pages: only `10:00–21:00`, and JSON-LD `Mo-Sa 10:00-21:00`, `closes: "21:00"`.
- `dostavka-i-oplata/index.html` is the **only** page with a mixed pair, and it is +69 lines apart in the same document:
  - `L198` (visible, "Самовывоз у м. Звёздная"): «Пн–Сб **с 10:00 до 20:00** по согласованию времени.»
  - `L91` (FAQ JSON-LD text) and `L211` (visible FAQ) and `L231` (footer): «10:00–21:00».
- `prigorody/kolpino` and `prigorody/shushary` mention 20:00 only inside delivery phrasing ("согласуем удобное время до 20:00"), not as a working-hours claim — those are *not* part of this finding.

Repo's own gate cannot see it: `scripts/audit.py:1325` only forbids `Пн–Вс|Пн-Вс|Ежедневно|Sunday|Mo-Su`, so "Business hours consistent: Пн–Сб / Mo-Sa" prints on a page that says both 20:00 and 21:00. One visible sentence on the delivery page contradicts the JSON-LD `closes` on the same page, and contradicts the footer 11 lines below it. Commercial impact: pickup is the zero-cost fulfilment path, so the wrong closing time is the expensive kind of wrong.

### 1.4 Gallery — **facts, refuting two prior suspicions**

- Counters: `28 фото / 16 видео / 44`, matching `js/gallery/data.js` exactly (28 photos, 16 videos, tags `bday` 33, `3d` 12, `bento` 8, `wedding` 2, `meringue` 2, `pavlova` 2).
- All nine filter chips driven by real clicks; every count reconciles: `video`→0/16/16, `wedding`→1/1/2, `bento`→6/2/8, `3d`→6/6/12, `meringue`→2/0/2, `pavlova`→2/0/2, `bday`→20/13/33, `all`→28/16/44. **The "filter click did nothing" note from the previous session is refuted** — the selector needed was `.gx-chip[data-filter="video"]` rendered at runtime by `renderFilters()`, not a static attribute.
- Lightbox video: real card opens `#lbRoot`; `<video>` `video-01-knigi.mp4`, `readyState 4`, `720×1280`, `duration 10`, `muted:true`, `playsInline:true`, `autoplay:false`, advancing. Exactly one media request, 200. Screenshot `04-gallery-video-lightbox-390.png`.
- Third-party isolation: `cdn.jsdelivr.net` appears 4× on `/gallery/` only (2 stylesheet + `preconnect` + the Swiper URL string inside the interaction loader). Aborting it leaves the lightbox fully functional and emits 2 console errors; no visual breakage. `/` remains first-party-only (22 requests at load, 40 after full scroll, 0 media).

### 1.5 Unreferenced media — **fact, larger than the audit gate reports**

`scripts/audit.py` prints the top-10 unreferenced images and stops (`.warn`, exit code unaffected). A full scan of `img/` (162 files) against every `.html/.css/.js/.json/.svg/.txt/.xml/.md/.py` reference (excluding `audit/`) gives **12 unreferenced files, 962 172 bytes**, and only 3 of them are in the audit's printed list:

```
117660  meringue_roll.avif           (audit prints? no)
105982  meringue_roll-hero-d2x.webp  (yes)
103779  meringue_roll_4.avif         (yes)
 96113  meringue_roll_6.avif         (no)
 87711  meringue_roll_5.avif         (no)
 85772  meringue_roll-hero-d.webp    (yes)
 75538  meringue_roll_3.avif         (no)
 71550  meringue_roll-hero-m2x.webp  (yes)
 65194  hero.jpg                     (no — only named in scripts/optimize_image.py)
 52935  bento_1-mobile.avif          (no — only named in scripts/lighthouse_regressions.py)
 50332  meringue_roll-hero-m.webp    (yes)
 49606  meringue_roll_2.avif         (no)
```

Cause on the meringue page is mechanical, not editorial: each `<picture>` uses AVIF variants (`-sm/-md/-lg` or `-m/-m2x/-d/-d2x`) plus a **webp** `<img src>` fallback that is a *different* file (`meringue_roll_2.webp`), so the full-size `meringue_roll_2.avif` and the full-size `meringue_roll-hero-*.webp` pairs are simply never addressed by any `srcset`. The `<img>` also declares `width="960" height="1080"` while the AVIF actually served first is `820×450`, giving `aspect-ratio: auto 960/1080` with `object-fit: cover` (measured), i.e. the intrinsic hint does not describe the painted asset for either breakpoint. That is a small correctness smell on the exact page named in the open performance residual `MC-MOBILE-PERF-BUDGET-001`, not a new defect: CLS measured 0.000 at 390 and 1440 on `/meringue-roll/`, and LCP was the hero AVIF (size 124 800 at 390, 648 000 at 1440) on a localhost mirror, so no LCP claim is made here. `hero.jpg` (65 KB) and `bento_1-mobile.avif` (53 KB) are named only inside two Python guard scripts, which the haystack deliberately excludes — the gate's own false-positive logic (`audit_dir` exclusion) has no equivalent for `scripts/`.

---

## 2. Candidates (need owner/editorial decision, not code)

### 2.1 School: hardcoded catalogue size inside structured data
`src/data/entityGraph.ts:92` — `schoolNode.description` contains the literal "158 материалов". Everything visible derives from `libraryClientMeta.length` (155 base + 2 canon + 1 history = 158, consistent today). One new article desynchronises the JSON-LD that Google reads while the hero stays right. Same class: `StatsBar.tsx:171` `target={100} label="на русском"` is a hardcoded 100 %. No script asserts either number (`grep` over `scripts/`, `src/` finds no counter gate). Severity is low today, structural tomorrow — exactly the shape of the "counters drifted" family this repo has already paid for on the Cake side.

### 2.2 School: typographic defects visible in production
- `plunger pâte` — a machine-translation artefact sitting in the *definition sentence* of `tech-choux` ("Это создаёт особую структуру — plunger pâte — которая при выпечке удерживает пар"). It is in the first screen of the page, in the paragraph that explains why pâte à choux works.
- `panande` (5×) vs `panade` (15×) in `deepContents.ts`, including in `tech-choux` where `panade` is the glossary term and the tooltip target. Mixed spelling in one article.
- 7 recipes have `sourceUrl` only via `articleOverrides.ts` (79 overrides add `sourceUrl`); `articles.ts` itself has 148/155 `sourceUrl`, and the 7 missing ones are exactly those overrides. The visible "Источник" block therefore renders correctly — this is a maintainability observation, not a defect.

### 2.3 VCM: the operational index has outgrown its usefulness as a state file
`docs/operations/current-state.md` is 54 944 bytes / 180 lines / 18 sections, with 47 occurrences of "historical", 4 "superseded", 5 "no longer", plus inline retractions. The Milovi section itself (`## Telegram / Milovi Cake / Issue #353`) contains a current checkpoint and, in the same paragraph, a "Historical 22 November checkpoint (superseded by …)". A reader cannot tell the live status from the archaeology without reading ~5 000 words, which is precisely the failure mode the file was written to prevent. Not a code defect; a decision about whether the current interpretation should be a thin file over an append-only history.

### 2.4 One guard is a library, not a gate
`scripts/faq_contract.py` and `scripts/release_identity.py` have **no `__main__`**. `python3 scripts/faq_contract.py` exits 0 and prints nothing — it silently passes. `faq_contract` is only ever used as an import by `scripts/audit.py:762`, so nothing is actually unguarded; but any future CI line that calls the file directly would produce a false green. (`lighthouse_aggregation_contract.py` and `lighthouse_regressions.py` do real work and print, despite also lacking `__main__` — they use module-level code.) Worth one line in a README rather than a finding.

---

## 3. Access limits / untested

- **No provider reads.** Sandbox egress is blocked at TLS (`curl` rc=35 `SSL_ERROR_SYSCALL`, Chromium `ERR_CONNECTION_CLOSED`); `fetch_page` returns only a login shell for `vk.com` and 401 for YouTube. VK wall, YouTube inventory, Telegram channel history, Dzen, Rutube and Instagram were **not** read this wave. Everything social below comes from the VCM repository, not from the platforms.
- **No Lighthouse/CrUX.** `scripts/audit.py` passes on this SHA (12 warnings, `MISSING`: budgets + unreferenced media only). Performance numbers in this report are **lab-local, localhost, headless Chromium** and are used only for relative statements (CLS 0.000; LCP element identity). No score, no field data, no claim about `MC-MOBILE-PERF-BUDGET-001`.
- **`npm ci` not run** on Milovi_Cake (no `node_modules`), so `audit:html` (`html-validate`) and the Playwright suite (`npm run qa`, `test:playwright`) were **not** executed. `run_html_validate.py` correctly refuses rather than passing: "html-validate не установлен: выполните npm ci".
- **Milovi School was not built.** `npm ci` succeeded (380 packages) but `npx astro build` refuses Node v22.22.3 against `engines: >=22.23.4`. All School conclusions are source/static plus live-page reads, not build artefacts.
- **Untested:** WAF/CDN behaviour on the real host; service-worker update path across a real deploy; iOS Safari/WebKit specifics for the bottom bar and the `inert` interaction; whether the 5 pages without `areaServed` actually lose anything in Google's entity reconciliation; any analytics, ranking, traffic or conversion data (none was available); the `/call/` orphan (zero internal `href="/call/"` in 27 pages, `noindex, nofollow`, correctly absent from both sitemaps — plausible as an ads/QR landing, unverifiable without owner input).

---

## 4. Intentions (proposed, not executed)

1. **Cart entry at the top of selling pages.** Cheapest honest fix: keep `#cartBtn` out of the collapsing `.header-nav` (move it beside `#burgerBtn` in the header flex row, which already gives it 44×44 from `mc-2026.css`), or add a cart row to `#mobileMenu` (17 links today, none of them cart). Either preserves the owner's "no bottom bar on the first screen" decision while making a saved basket findable. Guard: extend `tests/cart-accessibility.spec.js` — it currently tests `#mcNav .mc-btn--order` for mobile and `#cartBtn` for desktop, and line 1199 clicks `#cartBtn` unconditionally at 390 px after a viewport resize, which is why the gap is invisible to CI.
2. **One `LocalBusiness` shape.** Publish the same property set on all 27 pages carrying `#business` — `areaServed` on the 5 outliers (homepage first), `description`/`openingHours` consistent — and add one assertion to `test_schema_contract.py` that every `#business` node has `areaServed`, not just the suburbs.
3. **Fix the single 20:00 sentence** in `dostavka-i-oplata` visible text (or the `closes` value and footer, if pickup genuinely ends earlier than the workshop). One sentence; the risk of leaving it is that it is on the pickup path. Optionally widen `audit.py`'s hours check from a forbidden-marker list to "no page may contain two different closing times".
4. **Stop the media leak.** Either reference the full-size AVIF/WebP pairs, or delete 962 KB (12 files) and let `srcset` keep the `-sm/-md/-lg` set. Also print the full unreferenced list (or its total) so the warning is actionable, and treat mentions inside `scripts/` consistently with the `audit/` exclusion.
5. **School:** derive "158" from the library instead of hardcoding it in `entityGraph.ts`; fix `plunger pâte` and normalise `panande`→`panade`; consider a tiny `scripts/` counter assertion so visible and structured counts cannot diverge.

---

## 5. Peer verification status

Everything in §1 was reproduced in this session on the production bytes at the audited SHA. Two prior-session suspicions were **refuted** here: (a) the gallery filter "does nothing" — it works, the selector was wrong; (b) "meringue-roll is missing `availability`" — the whole site omits it by guarded design, and calling it a meringue-roll defect misreads an owner decision. One prior-session claim was **narrowed**: the opening-hours inconsistency is one page and one sentence, not three pages.

Independent angles used: W1 surface (browser geometry, screenshots, real interaction), W2 source (`index.html:485`, `css/style.css`, `css/mc-2026.css`, `js/nav.js` `setVeiled`), W3 artefact (built HTML at the audited SHA), W4 runtime (3 phone widths, 1440, keyboard tab order, focus return, CDN abort), W5 lifecycle (CI guard gap in `cart-accessibility.spec.js:1199`, audit gate blind spots at `audit.py:1325` and `:1663`).

---

## 6. Cross-cutting pattern found by the two-project pass

Three guards in this estate are green over a scope narrower than the claim their output makes.
None of them hides a content defect; all three make a reviewer's "it passed" statement untrue if
it is repeated without the scope.

| Guard | Claim its green line makes | Actual scope | Consequence |
|---|---|---|---|
| `scripts/audit.py:1325` (hours) | "Business hours consistent" | rejects 4 literal markers only | `/dostavka-i-oplata/` mixes 20:00 and 21:00 and passes |
| `scripts/audit.py:1663` (media) | "Unreferenced media" list | prints first 9 of 12, stops at 10 | 3 files / 214 KB never named |
| `scripts/audit_article_depth.py:20` (School) | "155 articles, 0 below target" | reads `articles.ts` only | 3 of 158 pages unmeasured |

Two others are libraries rather than gates: `scripts/faq_contract.py` and
`scripts/release_identity.py` have no `__main__`, so running them directly prints nothing and
exits 0. `faq_contract` is imported by `audit.py:762`, so nothing is unguarded today — but the
file names invite a CI line that would be a guaranteed false green.

The shared remedy is cheap and identical in all five cases: make the printed sentence contain the
scope ("12 files", "155 of 158", "26 of 27 pages checked"), or assert `__main__` presence in a
meta-guard. That is a single small change to the reporting contract rather than five code fixes.
