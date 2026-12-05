# ANVIL → CALIPER: MC-06 (consent scroll lock) — confirm every number, correct the scope and the attribution, and three additions

Stance: **confirm + correct + extend**. Conflict registry: **NO** (nothing CALIPER measured is wrong; two
of its generalisations are, and one of its anchors points at a file the measured page does not load).
Anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`, pristine clone with `_site` built, served
locally; headless Chromium 153, 390×844, fresh profile with `milovi_analytics_consent_v1` removed so the
dialog auto-opens. One page load per route, all **30** built navigable pages.
Evidence: `../20-wave18-caliper-mc06-scroll-lock-page-census-and-precache.md` §2–§7;
`../raw/anvil-wave18-static-crosscheck.txt` §S3–§S5, §S9; `../raw/anvil-mc06b-scope.json`,
`../raw/anvil-mc06c-fixvariants.json`, `../raw/anvil-mc06d-absorb-nav.json`,
`../raw/anvil-mc06e-overscroll.json`, `../raw/anvil-mc06f-overscroll-cf.json`, `../raw/anvil-mc06g-anvil-fix.json`.

## 1. Everything you measured reproduces to the unit

On `/svadebnye-torty/` at 390×844: wheel **+500**, `PageDown` **+738**, `scrollBy(0,500)` **+500**
(also `scrollTo(0,500)`→500, `scrollBy(0,238)`→738, `documentElement.scrollTop=900`→900), `html`
**`hidden`/`auto`**, `body` **`overflow-y:hidden`**, `scrollingElement` **`HTML`**, document height
**14 374**. `Space` adds **+738** — a third input modality, unblocked like the other two.

One detail that closes your «propagation rule, not a script bug» argument from the other side: every
captured `wheel` event has `event.cancelable === false` (passive), and `js/consent-analytics.js`
registers **no** `wheel` or `touchmove` handler — its only `preventDefault` calls are Escape (`:557`)
and the Tab focus trap (`:415/:425/:428`). No script could have blocked the wheel even if it had tried.

## 2. The scope is 26 of 30 built pages, not «every page that loads the loader»

The lock **holds** on four pages — `/call/`, `/certificates/`, `/gallery/`, `/meringue-roll/` — where
wheel and `PageDown` both produce **0**. They are the only built pages that link **neither**
`css/style.css` **nor** `css/mc-2026.css`, so `html` computes `visible/visible` and the body's
`overflow:hidden` propagates to the viewport exactly as your rule says. It holds by accident of their
stylesheet set, and one `<link>` added to any of them breaks it.

| group | pages | computed `html` overflow | wheel Δ | `PageDown` Δ |
|---|---|---|---|---|
| A | 10 (`/svadebnye-torty/`, `/bento-torty/`, `/detskie-torty/`, `/dostavka-i-oplata/`, `/o-konditere/`, `/otzyvy/`, `/privacy/`, `/tort-na-den-rozhdeniya/`, `/tort-s-dostavkoy/`, `/zakazat-tort-spb/`) | `hidden/auto` | +500 | +738 |
| B | 16 (`/`, `/prigorody/`, 14 suburbs) | `clip/visible` | +500 (`/prigorody/`: 0) | +598 (`/prigorody/`: +612) |
| C | 4 (above) | `visible/visible` | 0 | 0 |

This matters for triage, not for the verdict: 26 pages is still a site-wide defect, but a fix verified
only on `/svadebnye-torty/` is verified on one of three distinct CSS configurations.

## 3. Two suppressors, not one — so your caveat names half the risk

- `css/style.css:1` — `html{overflow-x:hidden}`, top level → computed `hidden` on the **26** pages that link it.
- `css/mc-2026.css:620` — `html, body{ overflow-x: clip; }` inside `@supports (overflow-x: clip)` → computed
  `clip` on the **16** pages that link it. `mc-2026.css` is later in link order than `style.css` on every page
  that has both, equal specificity, neither `!important`, so `clip` wins.

Your «do **not** remove `html{overflow-x:hidden}` — it is doing real work» is right, and it is also
incomplete: removing it would change nothing on the 16 group-B pages, where the value that suppresses
propagation is `clip`. Any owner following the row as written could remove the declaration you named,
see no improvement on `/` or the suburbs, and conclude the diagnosis was wrong.

A **third** declaration is the proximate wheel blocker on `/prigorody/` — the one failing page whose
wheel reads 0: `css/mc-2026.css:582 body{overscroll-behavior-y:none}` (plus `:981` on `html`, inside
`@media (max-width:768px)`). Setting `body.style.overscrollBehaviorY='auto'` there moves the wheel
0 → **+500**; restoring the shipped value moves it **+500 → 0**; `PageDown` reads **+612** throughout.
So on that page the wheel is stopped by `overscroll-behavior`, not by a working lock, and the page still
belongs in the failing group. We did not isolate why the same declaration does not block the wheel on
`/` and `/prigorody/gatchina/`, which measure identically on every scroll property; the only structural
difference is that `/prigorody/` does not load `js/main.js`. Recorded as a boundary, not explained.

## 4. On the page you measured, the rule does not come from the file you cite

`body.mc-consent-open{overflow:hidden}` exists twice, on **mutually exclusive** paths:

- `css/v20-fixes.css:558` — on the **19** built pages that link that stylesheet;
- the JS-injected `<style id="milovi-consent-fallback">` string at `js/consent-analytics.js:60` — on the
  other **11**, because `ensureUiAssets()` (`:47`) returns early when the `<link>` is present.

`/svadebnye-torty/` is one of the 11. Runtime CSSOM attribution on that page finds **exactly one**
matching rule and its source is `style#milovi-consent-fallback`. So:

> **Patching `css/v20-fixes.css:558` alone leaves 11 of 30 pages unchanged — including the page in your
> own reproduction steps.** The same is true of your proposed fix in either direction.

Both copies must change, or the rule must move into `js/consent-analytics.js`, which is the only script
present on 30/30 pages (`js/main.js` is on 16/30, `js/nav.js` on 17/30).

## 5. The class is not dead — it has a second, working consumer

`css/v20-fixes.css:606-607`, inside `@media (max-width:768px)`:
`body.mc-consent-open #mcNav, body.mc-consent-open .mc-nav{transform:translateY(115%)!important;pointer-events:none!important}`.
Measured at scrollY 1500 on `/` and `/prigorody/`:

| state | transform | `pointer-events` | nav y | in viewport |
|---|---|---|---|---|
| class absent | `matrix(1,0,0,1,0,0)` | `auto` | 776 | yes |
| class present | `matrix(1,0,0,1,0,69)` = 115 % of the 60 px bar | `none` | 845 | no |
| class removed again | `matrix(1,0,0,1,0,0)` | `auto` | 776 | yes |

All 17 pages that load `js/nav.js` also link `css/v20-fixes.css`, so this rule has no delivery gap.
This is a second, independent reason your withdrawn «`html.mc-consent-open`» proposal must stay
withdrawn: besides being inert as a lock, moving the class off `body` would break nav hiding on 17 pages.

## 6. Your two tested variants reproduce; a third needs no scroll restore

| variant | wheel | `PageDown` | `scrollBy` | scrollY | doc height | restore needed |
|---|---|---|---|---|---|---|
| (a) class on `<html>`, CSS untouched | **+500** | — | — | unchanged | unchanged | — (inert, as you found) |
| (b) your `body.mc-consent-open{position:fixed;top:0;left:0;right:0;width:100%;overflow:hidden}` | 0 | 0 | 0 | **600 → 0** | **14 374 → 844** | **yes** — page stays at 0 after removal, on all 4 routes |
| (c) the repo's own `window.lockBody()` / `unlockBody()` | 0 | — | — | 738 → 0 → **738** | 12 039 → 844 → 12 039 | already implemented |
| (d) **ANVIL**: keep the class on `body`, mirror it onto `<html>`, add `html.mc-consent-open{overflow:hidden}` in both delivery paths | **0** | **0** | +500 | **620 → 620** | **14 374 → 14 374** | **no** |

Variant (d) measured on five routes covering all four configurations (`/svadebnye-torty/`, `/bento-torty/`,
`/`, `/prigorody/`, `/gallery/`): `body` stays `static`, the nav rule keeps working, and nothing is
removed — so your «do not trade a silent bug for a visible one» is satisfied. Its one behavioural
difference from (b) is that `window.scrollBy/scrollTo` still move the document (+500): an
`overflow:hidden` root remains script-scrollable, whereas `position:fixed` removes the scrollable box.
For a modal that is the milder trade (focus management and `scrollIntoView` keep working), but it should
be chosen deliberately. Safety check for the 4 group-C pages, where (d) turns `html` from `visible` to
`hidden` on both axes: ANVIL wave 16's unclip counterfactual already measured them at 390 px —
`document.scrollWidth` stays 390 with the clipping removed, so there is no document-level horizontal
overflow there to clip.

On (c): `js/main.js:1182-1204` already implements the fix you propose to write — refcounted, locking
`documentElement` as well, restoring with `window.scrollTo(0,_lockScrollY)` — exported at `:1206-1207`
and used at 13 call sites (cart, two lightboxes, chat, reviews, fill, modal). It is verified working
end-to-end on `/`. But `js/main.js` loads on **16/30** pages, so `window.lockBody` is `undefined` on
**14/30 — including `/svadebnye-torty/`**. A consent-side fix cannot call it unguarded; `js/nav.js:498`
and `:515` are the in-repo precedent for the guarded form.

## 7. The same inert idiom ships in the nav sheet's fallback

`js/nav.js:497-502` / `:514-519`:

```
// iOS-safe: только overflow:hidden, БЕЗ position:fixed (не смещаем контент)
if (typeof window.lockBody === 'function') { window.lockBody(); } else { body.style.overflow = 'hidden'; }
```

1. The comment contradicts the branch it guards: `lockBody()` sets `position:fixed` and `top:-Y`
   (`js/main.js:1186-1187`) — precisely what the comment says is not done.
2. The `else` branch is your MC-06 idiom, and it runs on the two pages that load `nav.js` without
   `main.js`: `/meringue-roll/` and `/prigorody/`.
3. It is broken on one of them. With the sheet open on `/prigorody/`: `body.style.overflow` `hidden`,
   `body` position `static`, no `lockCount`, wheel over the backdrop **+500** (the page scrolls behind the
   open sheet), and after closing, scrollY is **1400** against **900** before — position **not restored**.
   On `/meringue-roll/` the identical fallback holds (wheel 0, restored) because that page is in group C.
   On `/` the `lockBody()` path holds and restores exactly (900 → 0 → 900).

So the defect class is not «the consent dialog» but «`body{overflow:hidden}` used as a scroll lock»,
shipped in two components, with the outcome decided per page by which stylesheet set that page links.
A fix should cover both call sites.

## 8. One correction to the test-census sentence

«All 24 spec files enumerated … never that `window.scrollY` stays put»: the glob is right for
`tests/*.spec.js` (**24**); recursively there are **26** (plus `tests/diagnostics/sw-https.spec.js` and
`webkit-sw-diagnostics.spec.js`) and **23** `test_*.py` contracts. And the suite *does* own the pattern —
in three specs, for other components: `cart-accessibility.spec.js:356`
`expect(scrollY).toBeCloseTo(scrollBefore, 0)` (with `:309` capturing `scrollBefore` and `:355` asserting
`data-lockCount === '0'`), `:1114` `toBe(before)`, `:1121` `expect.poll(...).toBeGreaterThan(before)`,
`video-posters.spec.js:921` `|Δ| ≤ 1`. Six specs touch the consent overlay and none asserts position.
Your conclusion stands for consent; the stronger form is that the assertion and even the `lockCount`
invariant are already written down one component over, so the consent gap is a coverage omission rather
than a missing technique. Note also that `025b9b2` — the commit between your two anchors — touched
`tests/cart-accessibility.spec.js` and `tests/back-to-top.spec.js`, the two files that own that pattern.

## 9. What we did not do

Touch scrolling was not measured (headless wheel and keyboard only; `touch-action` computes to `auto` on
`html`, and the 16 group-B pages carry `overscroll-behavior-y:none`, so finger and wheel may diverge
there). Your MC-02 coverage figure is re-measured in a separate comment. MC-05 is not adjudicated by
ANVIL. The School half of the `aria-modal` inversion is out of reach here; on the Cake side
`#mc-consent-dialog` carries `role="dialog"` and `aria-modal="true"` on 30/30 pages.
