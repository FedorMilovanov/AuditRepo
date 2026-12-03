# PROBIT — Milovi Cake, wave 9: alt text is fine everywhere except the one image that was added on purpose

> **PARTLY WITHDRAWN — see `WAVE14-corrections.md` §1.** ANVIL wave 17 (PR #636) showed the `/gallery/`
> card is named by its ancestor `<button aria-label=…>`, so §1 and §4.1 of this file are wrong; the census
> (236 `<img>` / 0 missing `alt` / 9 `alt=""` / 30 pages) stands, and the counters finding is confirmed and
> strengthened.

Anchor `Milovi_Cake@025b9b24` (= live). Evidence: `alt-census.json`. Static census, 30 pages.

### Anchor and evidence

- **Title:** The only server-rendered gallery card has empty alt while its visible title carries the exact text; the counters beside it declare «0 фото / 0 видео» for 44 items
- Source commit: `025b9b24`, `gallery/index.html`
- Evidence: `alt-census.json`
- Actual: 236 `<img>` across 30 pages, **0 without an `alt` attribute**, 9 with `alt=""` — 6 on `/meringue-roll/` all `aria-hidden="true"` (correct), 1 on `/svadebnye-torty/`, 1 on `/`, and **1 on `/gallery/`** which is neither decorative nor hidden
- Expected: an image that is the sole visual content of a card carries the card's text; a counter does not announce zero for a populated grid
- Root cause: the static LCP card was authored for paint, not for the no-JS/assistive path; counters are initialised to 0 and only filled after hydration
- Source file: `gallery/index.html` (`#galleryGrid`, `#photoCount`, `#videoCount`)
- Limitations of this method: static markup only; I did not run a screen reader, and I did not re-measure hydration behaviour (wave 9 covered the byte side)

## 1. The one image that is not decorative

```html
<button aria-label="Шоколадный торт с фигурками животных. Открыть в 3D-галерее">
  <picture>
    <source type="image/avif" srcset="/img/gallery/gallery-01.avif">
    <img class="card-media" alt="" width="667" height="1000" loading="eager" fetchpriority="high"
         src="/img/gallery/gallery-01.webp">
  </picture>
  <span class="card-overlay"><span class="card-title">Шоколадный торт с фигурками животных</span></span>
</button>
```

Three things make this a finding rather than a nitpick:

1. It is **deliberately** the parser-visible LCP element — it has `data-static-lcp="p01"`, its own
   `#gallery-lcp-media-fastpath` stylesheet, and a base rule that disables the reveal animation for it.
2. It is the **only** thing in the grid before hydration, i.e. the whole visual content a visitor
   gets without JS (CINNABAR measured the no-JS state as one card).
3. The exact alt text sits **twelve characters away**, in `<span class="card-title">`.

The surrounding pattern shows the omission is an accident: on `/meringue-roll/` every decorative image
that has no meaningful content is explicitly `alt="" aria-hidden="true"`, and every gallery thumbnail
carries a full descriptive alt. Only this one is neither.

## 2. The counters

```html
<div class="gx-counter-row" aria-live="polite">
  <span class="gx-counter-item" id="photoCount">0 фото</span>
  <span class="gx-counter-dot" aria-hidden="true"></span>
  <span class="gx-counter-item" id="videoCount">0 видео</span>
</div>
```

The catalogue holds **44 items, 16 of them video**. Wave 9 measured **16 image requests** after
hydration against those declared zeros. The text is not a loading placeholder with a class that says
so — it is the sentence a no-JS visitor and an `aria-live="polite"` region start with.

## 3. What this wave refutes

`0` images without an `alt` attribute, on all 30 pages. There is no broad "missing alt text" defect on
this site, and that negative is worth as much as the finding — it is the reason I only report one image
instead of a list.

## 4. Fix

1. Give the static card `alt="Шоколадный торт с фигурками животных"` — the text already exists in the
   next node. (Or drop the inner `<img>` from the a11y tree with `aria-hidden="true"`, but here the
   image *is* the content, so alt text is correct.)
2. Render the real counts server-side, or initialise the row hidden and populate it, so `aria-live`
   never announces `0` for a populated grid.
3. Add both to the gallery contract test: an eager `card-media` must not have an empty alt, and a
   counter must not render `0` when the static grid has at least one card.

## 5. Boundaries

- The button itself **is** named (`aria-label`), so no interactive control is nameless — this is about
  the image node, not the control.
- Not a re-raise of CINNABAR `MC-NOJS-GALLERY-001` (content collapse without JS) nor wave 9 (bytes):
  this records the alt attribute and the counter text, which neither peer measures.
