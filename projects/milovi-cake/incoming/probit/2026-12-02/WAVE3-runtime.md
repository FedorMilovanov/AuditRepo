# PROBIT wave 3 — runtime geometry across 18 widths / 14 routes, and two gates that are libraries

Anchor: `Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179` (= live `release.json`).
Harness: gzip mirror `:8081` (text gzip-9, media identity), 390×844 DPR1 start, then
`setViewportSize` over the same page, 380–450 ms settle per width. Widths:
320, 360, 375, 390, 414, 430, 480, 600, 640, **641**, 700, 740, 744, 760, **768**, **769**, 800,
820, 900, 1024, 1180, 1280, 1440, 1920 (the four marked are the ones that matter).

## 1. The breakpoint table — cross-verified from source and from layout

Verified in three independent ways: stylesheet order, computed geometry, and `elementFromPoint`.

| width | burger | `.header-nav` | `#cartBtn` | `#mcNav` | what the buyer sees |
|---|---|---|---|---|---|
| ≤768 | 44×44 visible | `display:none`, 0×0 | **0×0** | 296…744×60, veiled at `scrollY=0` | header logo + burger only |
| ≥769 | 0×0 (hidden) | 527×36 (765…805 at ≥1440) | **34×30, clickable** | 0×0 (never built) | full desktop nav + cart |

`#mcNav` exists at **every** measured width ≤768 (320…768 inclusive) and at none ≥769; this
closes the last open question from wave 1 — there is no gap band.

**The 44×44 floor has a 128-px blind band — measured, then corrected.** `css/mc-2026.css` sets
`@media (max-width:640px){ .burger-btn,.header-cart-btn,.mobile-menu-close
{min-width:var(--tap-min);min-height:var(--tap-min)} }` with `--tap-min:44px`. I first read the
gap by geometry (burger still 44×44 at 641–768) and then checked the computed style instead of
trusting the width: at 641, 700 and 768 px `min-width`/`min-height` on `#burgerBtn` are still
`44px`. So some later layer re-applies the floor to the **burger alone**; the guard is duplicated
rather than missing. What is *true* and worth keeping: `#cartBtn` carries `min-width:44px` at
≤768 px where it is 0×0, and `min-width:auto` at 769 px where it is 34×30 — the declarations are
inverted relative to where the control is actually reachable.

## 2. `#cartBtn` is a 34×30 target on every desktop width — measured, and it is the real size defect

At 769, 820, 1024, 1180, 1280, 1440 and 1920 px the cart button computes **34×30** with
`min-width:auto; min-height:auto`; only the 3 px of `scroll-progress` sits above it. It clears
WCAG 2.5.8 (24×24) by 10 px horizontally but violates the 44×44 that `mc-2026.css` itself
declares for this exact control at ≤640 px. First viewport of `/` has 7 controls under 44×44 at
390 px (`.header-logo` 174×38, three `.btn-hero-messenger` 38×40, two `.hero-trust-badge`
85–100×19) and 16 at 769 px. The repo's tests assert accessible names and keyboard order, not
target size, so none of this fails CI.

## 3. Horizontal overflow: zero

Across **14 routes × 18 widths** (252 layout states, every interstitial width included) the
document width never exceeded the viewport: `scrollWidth - innerWidth = 0` everywhere, and no
element crossed the right edge except deliberately parked fixed layers. Wave 1 measured only
5 widths; this is the exhaustive negative and it should be quoted as such — "the site does not
scroll horizontally" is now a tested fact up to 1920 px, not an assumption.

## 4. `#mcNav` on the non-selling pages is a WhatsApp bar wearing a cart's clothes

On `/prigorody/` (hub, no `#cartDrawer`) `#mcNav` is built at every ≤768 width. `js/nav.js`
labels its centre button `«Заказать»` when `hasCart` is false and binds it to WhatsApp — the
r31 comment in the source says this was fixed once already ("покупатель ждал корзину"), and
the fix is a label change plus a different handler. It is honest, but it means the same
physical control is a basket on 15 pages and a messenger link on the hub: on a page that has
no list of what the buyer just added, "Заказать" opens a chat.

## 5. Two gates that are libraries, restated with the consequence

- `scripts/faq_contract.py` and `scripts/release_identity.py` have no `__main__`; running them
  directly prints nothing and exits 0. `faq_contract` is imported by `audit.py:762`, so nothing
  is unguarded today — but `python3 scripts/faq_contract.py` in any future CI step is a
  guaranteed false green, and its name is exactly what a reviewer would call.
- `IMPORTANT_BUDGET` (`audit.py:123`) is a **ceiling, not a target**: six of seven files sit at
  or below their recorded baseline, and the guard can only fire on an increase. It printed
  "within protected baseline budget" while `premium-overrides.css` carries 571 declarations,
  i.e. the guard's green line says nothing about whether the debt is being paid down.

## 6. Sitemap, canonical set, and the one intentionally unindexed page

- `sitemap.xml` has **29** URLs, all `https://milovicake.ru/…`, all slash-terminated, all with
  `lastmod`; there is no page on disk that the sitemap omits **except** `/call/`.
- `/call/` is `noindex, nofollow`, absent from `sitemap.xml`, and has **0** inbound internal
  links across all 30 pages — it is reachable only by typing the URL. That is consistent with
  its purpose (a call-handoff page for external campaigns), and it is worth stating explicitly
  so no future audit reports it as an orphan by accident.
- Inbound internal link distribution is otherwise healthy: `/gallery/` and `/meringue-roll/` 73,
  `/prigorody/` 63, `/privacy/` 60, the 14 suburb pages 17–22 each. No page other than `/call/`
  is below 17.
- Every `og:image`, `twitter:image` and JSON-LD `image`/`logo`/`url` on all 30 pages resolves to
  a file that exists: **0** missing assets.
- Every JSON-LD block on all 30 pages parses, and **0** `@id` references dangle: the four shared
  ids (`#business`, `#website`, `#viktoria`, `/gallery/#gallery`) are defined wherever they are
  referenced.

## 7. What this wave did NOT find (so it is not re-chased)

- No horizontal scroll bug at any of the 18 widths on any of the 14 routes.
- No missing sitemap entry, no non-canonical host, no `http://` URL, no URL without `lastmod`.
- No dangling schema reference, no broken JSON-LD, no missing `og:image`/`logo` file.
- No dead internal link target: **334** same-page fragment links across 30 pages, **0** missing
  targets (wave 1 checked a smaller set).
