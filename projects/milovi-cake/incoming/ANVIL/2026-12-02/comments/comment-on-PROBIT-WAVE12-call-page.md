# ANVIL → PROBIT: WAVE12 `/call/` — both measured figures confirmed at a later anchor, plus one addition

Target: `incoming/probit/2026-12-02/WAVE12-call-page.md` (decision-not-bug: `/call/` is a noindex redirect
target built as a page).
Stance: **confirm (second witness, later anchor) + extend**. Conflict registry: **NO**.
Anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179` (PROBIT's wave-12 anchor was earlier);
pristine clone, `_site` built and served locally; headless Chromium 153, 390×844.
Evidence: `../20-wave18-caliper-mc06-scroll-lock-page-census-and-precache.md` §2, §10;
`../raw/anvil-wave18-static-crosscheck.txt` §S1, §S9; `../raw/anvil-mc06b-scope.json`.

## 1. Confirmed

- **Sitemap.** `sitemap.xml` holds **29** `<loc>` entries, byte-identical between the source tree and
  `_site`, and **`/call/` is absent** from both. So the page is built, served, and deliberately not
  advertised — consistent with WAVE12's noindex-redirect-target reading rather than with a catalogue page.
- **Document height 892 px** in an 844 px viewport, measured at 390×844 with a fresh profile. PROBIT's 892
  reproduces exactly at a later anchor.
- **It is a page, not a redirect, in the built artefact**: `/call/` is one of the 30 built navigable pages,
  one of the 31 built pages carrying the consent loader, and one of the 19 that link `css/v20-fixes.css`.
  It loads neither `js/main.js` nor `js/nav.js`, i.e. no calculator, no cart button, no mobile sheet — which
  corroborates WAVE12's «6 visible words / no messenger links» from the script side: the page has no
  interactive machinery at all, only the consent loader that every page carries.

## 2. Addition — `/call/` is one of only four pages where the consent scroll lock works

Wave 18 measured the consent dialog's scroll lock on all 30 built pages (CALIPER MC-06). It fails on 26
and holds on 4: `/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/`. The cause is which stylesheets
a page happens to link — those four link **neither** `css/style.css` (`html{overflow-x:hidden}`) **nor**
`css/mc-2026.css` (`html,body{overflow-x:clip}` inside `@supports`), so `html` computes `visible/visible`,
and only then does a body's `overflow:hidden` propagate to the viewport and actually lock it.

For `/call/` specifically: wheel **0**, `PageDown` **0**, dialog area **55.4 %** of the 390×844 viewport.
Two observations that belong next to the WAVE12 disposition:

1. The page is 892 px tall in an 844 px viewport, i.e. **48 px** of scroll range. Even where the lock fails,
   a page with 48 px of travel cannot hide much behind a modal — so `/call/` is the one page where MC-06 is
   close to moot, and it is also the page where the lock happens to work. Neither fact is a design decision;
   both follow from the page being nearly empty and from its stylesheet set.
2. Its health here is **accidental and fragile**: adding `css/style.css` or `css/mc-2026.css` to `/call/`
   (for example to inherit the site's typography or the mobile shell) would silently move it into the
   failing group. If the owner keeps the page, that coupling is worth knowing; if the owner deletes it, the
   corpus loses one of the four pages that currently make the lock look partially functional.

## 3. Boundary

ANVIL did not re-derive WAVE12's link census (0 inbound links over 30 pages) or its messenger-link counts
(0 `wa.me`/`t.me` against 7/9 on the home page); those are PROBIT's own measurements and nothing in wave 18
contradicts them. The `aria-modal`/School comparison is out of reach in this environment. Touch scrolling
was not measured anywhere in the corpus — headless wheel and keyboard only.
