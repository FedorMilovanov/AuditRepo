# WAVE22 — The matrix's one open defect, re-verified at the head that no longer matches its anchor

**Verdict: `MC-CATALOG-ATTR-ESCAPE-001` CONFIRMED at `209ca4b7`, with one clause of its scope statement
refuted.** The row was written against `025b9b2`; two commits have landed since, and neither touches the
sink. All four of its counts reproduce exactly — 45 truncated alts, 30 truncated arrow names, 75
malformed attributes, 15 correct headings. But it names *two* functions and only one of them currently
misbehaves.

Anchor `Milovi_Cake@025b9b24`, measured at `209ca4b7`. Census `catalog-attr-census.json`, screenshot
`24-catalog-attr-truncation-1440.png`.

---

## 0. Why this wave exists

The registry holds exactly two active units: `MC-CATALOG-ATTR-ESCAPE-001` (a defect) and
`MC-MOBILE-PERF-BUDGET-001` (a narrowed residual, owner issue `#100`). Wave 21 touched the perf
neighbourhood and found nothing that changes that residual. This wave went at the other one, because a
matrix row is a claim like any other and its anchor is now three commits old.

## 1. It reproduces, exactly

`products[4].name` is `'Пирожное "Павлова"'` (`js/main.js:255`) — with straight ASCII double quotes.
`renderCatalog()` (`js/main.js:272`) interpolates it raw into a template:

```js
<img ... alt="${p.name}" ... />                                    // line 285
<button ... aria-label="Предыдущее фото — ${p.name}">‹</button>    // line 289
<button ... aria-label="Следующее фото — ${p.name}">›</button>     // line 290
```

The quote closes the attribute early. Everything after it becomes a junk attribute. Measured on all 15
catalog routes (`/` plus the 14 suburbs), after scrolling the catalog into view:

| per route | value |
|---|---|
| catalog images | 22 |
| truncated `alt` («Пирожное» + trailing space) | 3 |
| stray `Павлова""` attributes | 5 (3 `IMG`, 2 `BUTTON`) |
| truncated arrow names | 2 |
| correct `h3` | 1 |

**Totals: 45 truncated alts, 30 truncated arrow names, 75 malformed attributes, 15 correct headings.**
The matrix claims 45 / 30 / 75 / 15. Identical, at a head its anchor never saw.

`js/main.js` is byte-identical across `025b9b2..209ca4b7`, so this is not drift — the sink simply was
never on the two commits' path.

## 2. What a customer actually hears

DOM attributes prove intent; the accessibility tree proves experience. Via
`Accessibility.getFullAXTree` on `/prigorody/gatchina/`:

| role | name |
|---|---|
| `image` | **«Пирожное »** |
| `image` | **«Пирожное »** |
| `image` | **«Пирожное »** |
| `button` | **«Предыдущее фото — Пирожное »** |
| `button` | **«Следующее фото — Пирожное »** |

The trailing space is where the closing quote should be. The name is cut at the **first quote**, and the
cut lands precisely on the word that distinguishes this product: every image announces "Pastry" and
then stops. The visible `h3` says «Пирожное "Павлова"» correctly, which is why a screenshot cannot show
this — see `24-catalog-attr-truncation-1440.png`: a flawless card whose accessible layer is broken one
level down.

**Severity, stated honestly:** `products[]` is static first-party data, so this is DOM and assistive-
technology integrity, not an injection vector. The matrix already says so and it is right.

## 3. The clause I refute

The matrix names the sink as **`renderCatalog()` / `switchBentoTab()`**. The second one does share the
pattern — `switchBentoTab` at `js/main.js:445` builds `alt="${variant.name}"` at its line 480 — but it
**cannot manifest today**. The only variant in the data is:

```js
maxiVariant: { name: 'Макси Бенто', ... }   // js/main.js:248
```

No quote. Proven by click, not by reading: switching to Макси on `/prigorody/gatchina/` yields an `alt`
of exactly **«Макси Бенто»**, and the stray-attribute count stays at 5 (the pre-existing ones).

So the accurate statement is: *one live sink, one latent sink sharing the same pattern.* The latent one
is still worth fixing in the same PR — it is the same one-character mistake waiting for someone to add
a variant called «Макси "Бенто"» — but it should not be counted as a currently observable defect.

## 4. Why this hid on the page that matters

The homepage catalog **does not render on load**. At both 1440 and 390, `#catalogGrid` still holds five
`.skeleton-card` children after `networkidle`; the real cards appear only once the section is scrolled
into view (`IntersectionObserver`). My own first probe read the DOM without scrolling and reported
`imgCount: 0` on `/` — concluding the homepage had no catalog at all.

That is the mechanism by which a defect present on fifteen pages can look absent on the most important
one, and it is the reason I scrolled every route before counting. It is recorded as a measurement
hazard for whoever automates this next.

## 5. Fix, and what to guard

A correct escaper already exists in this file and is simply not used here:

```js
function escapeCartHtml(value) {                    // js/main.js:714
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
```

Apply it (or an attribute-specific twin) to `p.name` at 285/289/290 and to `variant.name` at 480. The
visible `h3` needs no change — it already renders the raw name correctly as text.

The guard should assert attribute integrity rather than content: every attribute name in `#catalogGrid`
is a real attribute, and no `alt` ends in an unexpected space. A test that only checks the `h3` text
would pass today and pass after the bug returns.

## 6. Boundaries

- Chromium only; accessible names read via CDP `Accessibility.getFullAXTree`.
- The `switchBentoTab` latent-risk call is confirmed by click against the only variant that exists; it is
  not an exhaustive survey of data that might be added later.
- No source file modified. The product was observed as shipped at `209ca4b7`.
- Counts are DOM attributes, not pixels. The visible card is correct everywhere.
- No live re-read of `milovicake.ru`; measurements come from the gzip mirror.
