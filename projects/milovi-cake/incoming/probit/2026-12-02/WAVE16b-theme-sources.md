# WAVE16b — Three theme sources that never talk to each other

**Verdict: defect (small, user-visible).** The site decides its appearance from **three independent
signals** — `localStorage`, the operating system, and the toggle button's own label — and no two of
them agree. In **3 of 4** realistic combinations the page and the browser chrome end up on opposite
sides: a cream page in a dark browser bar, or a near-black page in a gold one.

Anchor `Milovi_Cake@025b9b24`, `/tmp/mc` on `:8081`, 390×844 DPR2, Playwright `colorScheme`
emulation + `localStorage` seed. Census `theme-census.json`, screenshot
`16-dark-page-light-chrome-390.png` (saved as `16-…` to avoid colliding with wave 17's `12-call-page`).

---

## 1. The three sources

| source | where | reads `localStorage` | reads OS | reads the other one |
|---|---|---|---|---|
| `data-theme` attribute | `<head>` inline script, **32 of 34** html files | ✅ | ❌ | — |
| `<meta name="theme-color">` ×2 | every page | ❌ | ✅ | ❌ |
| toggle button `aria-label` | rendered by JS | ✅ acts on it | ❌ | ❌ (static text) |

The bootstrap is explicit about what it does when nothing is stored:

```js
var t = localStorage.getItem('mc_theme');
if (t) document.documentElement.setAttribute('data-theme', t);
else   document.documentElement.setAttribute('data-theme','light');   // hard default
```

No `matchMedia`, no `prefers-color-scheme` in that branch. Meanwhile the markup ships:

```html
<meta name="theme-color" content="#c9934a" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#3d2b1f" media="(prefers-color-scheme: dark)" />
```

A media query cannot see a product's own `data-theme`, and nothing scripted rewrites the meta tag —
so the moment the two signals diverge, so does the screen.

## 2. The matrix, measured

| OS scheme | stored `mc_theme` | page | `theme-color` | verdict |
|---|---|---|---|---|
| light | — | light `rgb(245,240,232)` | `#c9934a` | consistent |
| dark | — | light `rgb(245,240,232)` | `#3d2b1f` | **light page, dark chrome** |
| light | `dark` | dark `rgb(14,9,5)` | `#c9934a` | **dark page, light chrome** |
| dark | `light` | light `rgb(245,240,232)` | `#3d2b1f` | **light page, dark chrome** |

Three of the four cross the seam. Note the first column too: **a user whose phone is in dark mode gets
a cream page**, because the hard `else 'light'` ignores their OS entirely — a deliberate choice,
perhaps, but then the gold `theme-color` that *does* follow their OS is the wrong half of the pair.

## 3. The toggle says the wrong thing while the page is already dark

On the dark render, with `data-theme="dark"` and body `rgb(14,9,5)`, the button still reads
**«Включить тёмную тему»** — *turn on* the dark theme — and carries no `aria-pressed`. The screenshot
`16-…png` is that exact state: a near-black page and a control offering to make it dark. The label is
static markup, so it is wrong in both themes for anyone who has ever toggled, and it tells a screen
reader nothing about the current state.

## 4. Fix

One source of truth, three consumers:

```js
const stored = localStorage.getItem('mc_theme');
const theme  = stored || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.setAttribute('data-theme', theme);
// then sync the chrome from the same value, not from the OS:
document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute('content',
  theme === 'dark' ? '#3d2b1f' : '#c9934a');
// and make the button honest:
toggle.setAttribute('aria-pressed', String(theme === 'dark'));
toggle.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
```

That is four lines: honour the OS when nothing is stored, drive `theme-color` from the resolved theme
instead of a media query (drop the two media-scoped metas, keep one), and let the button reflect state
rather than only mutating it.

## 5. What I checked and am *not* reporting

- **No-JS homepage** — correctly built. The four `.skeleton-card` placeholders are hidden by
  `html.no-js` rules and a real 6-item `<ul>` catalogue renders inside `#catalogGrid`; 0 broken images
  of 13. I went in expecting to report a wall of skeletons. It is done right. (The `class="no-js"` is
  removed by an inline `<head>` script, and is also the best answer to my wave-10 no-JS FAQ finding —
  see the note there.)
- **Contrast** — **0 failures** on every element whose background could be resolved: 179 checked
  light `/`, 147 dark `/`, 236 on `/meringue-roll/`. My first pass reported 27 and 2 failures; every
  one was an element painted by a `background-image` gradient that my script mistook for the body
  colour. **90–123 elements per page remain unmeasurable** for that reason and I am not counting them
  as passes.
- **Delivery-price drift** — all 14 suburb pages match the delivery page exactly (Шушары 600 …
  Кронштадт 1 500). 0 drift, recorded as a negative.
- **Cart total excludes delivery** — the site never promises a threshold or an included delivery
  price, and the order text already says «Цена предварительная». A threshold would be a good product
  decision, but calling it a defect would be me inventing an expectation, so it is listed as a
  recommendation in the census, not a finding.
- `/dostavka-i-oplata/` printing both 10:00–20:00 and 10:00–21:00 is **wave 1's finding**; not
  re-reported here.

## 6. Boundaries

- Emulated `colorScheme`, not a physical device: iOS/Android chrome colouring has platform quirks I
  cannot see from here. The DOM/media-query mismatch is real and measurable regardless.
- I did not test the toggle's dark palette on every route — only `/`, `/o-konditere/`,
  `/meringue-roll/` and `/dostavka-i-oplata/`, where 0 resolvable contrast failures appeared.
- The two html files without the bootstrap are the search-engine verification stubs
  (`google7e02f9855e02b89a.html`, `yandex_9bde19424208d6ce.html`), which have no UI; not a gap.
