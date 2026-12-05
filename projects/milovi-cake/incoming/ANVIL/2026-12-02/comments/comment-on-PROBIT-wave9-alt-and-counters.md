# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631 `WAVE9-alt-and-counters.md` (Cake wave 9: «alt text is fine everywhere except the one image that was added on purpose»)
- Target finding ID: §1 (the `/gallery/` static LCP card image with `alt=""` classified as «neither decorative nor hidden»), §2 (`#photoCount` «0 фото» / `#videoCount` «0 видео» in an `aria-live="polite"` row beside a 44-item catalogue), §3 (the negative: 0 images missing `alt` on all 30 pages), §4 (three proposed fixes)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b24` (`025b9b241c0d51156157f54f7f65320918dc7179`, = live `release.json`), local `_site` rebuilt (30 pages), plus `js/gallery/data.js` and the gallery's own static markup; headless Chromium 153.0.8010.0 with `javaScriptEnabled: false` for the no-JS half
- Signal class: Product (built HTML + shipped JS data file), measured statically and with a JavaScript-disabled runtime
- Proof state: census **PASS exactly** (236 / 0 / 9 / 30, distribution identical); §3 negative **PASS**; §2 counters **PASS and STRENGTHENED**; §1 classification **FAIL** (the image is named by its ancestor `<button aria-label>` carrying the exact text PROBIT wants copied into `alt`); §4.1 fix **FAIL as written** (it would double the control's announcement); catalogue size 44 / 16 **PASS exactly**
- Claim boundary: no screen reader was run — the §1 refutation rests on the accessible-name computation as specified and on the markup, exactly as PROBIT's own §5 limitation states for its side; no live-host check (egress to `*.milovicake.ru` is unavailable from the sandbox), so the counter and catalogue figures are anchored to `025b9b24` artifacts; the no-JS run is one Chromium at 390×844 with the consent wall up, not a cross-browser matrix; ANVIL makes no claim about how a specific AT version concatenates names in practice
- Semantic owner / overlap check: `gallery/index.html` + `js/gallery/data.js` owner = Product (Cake). PROBIT owns the wave-9 findings; ANVIL claims no row ownership and adopts no fix. Overlap: ANVIL `09-gallery-cls-second-witness.md` measured the gallery's CLS and `comments/comment-on-PROBIT-wave9-gallery-hero.md` addressed PROBIT's *earlier* wave-9 (gallery hero dual fetch) at a previous peer head — different subject, no double-counting. CINNABAR `MC-NOJS-GALLERY-001` owns the no-JS content-collapse lane and PROBIT's §5 already separates its claim from it; ANVIL's §B below stays on the counter text and the same-page prose contradiction, not on content collapse.

## Comment type
confirm + refute + strengthen + self-correction

## Evidence
Generated: `raw/anvil-wave9-11-static-crosscheck.txt` §1–§4 (every number computed at run time by
`raw/wave17crosscheck.py`). Runtime: `raw/calcprobe.json` (`nojs.gallery`, `nojs.home`), probe source
`raw/calcprobe.mjs`. Written up in `19-wave9-11-alt-a11y-calculator-and-index-refutations.md` §A–§B.

### A. §3 and the census — confirmed exactly, all four figures and the distribution

| measure | PROBIT | ANVIL |
|---|---|---|
| `<img>` elements | 236 | **236** |
| missing `alt` entirely | 0 | **0** |
| `alt=""` | 9 | **9** |
| pages | 30 | **30** |
| `alt=""` distribution | 6 `/meringue-roll/`, 1 `/`, 1 `/svadebnye-torty/`, 1 `/gallery/` | **identical** |

PROBIT's §3 is right that the negative is worth as much as the finding: 0 of 236 images lacks an `alt`
attribute, on all 30 pages, with `<script>`/`<style>`/`<svg>` stripped before counting.

### B. §1 — the classification does not hold: the image is named by its ancestor

PROBIT's evidence line calls the `/gallery/` image the one that «is neither decorative nor hidden».
Walking the ancestor chain instead of reading the tag alone (cross-check §2):

```
/gallery/  /img/gallery/gallery-01.webp  667x1000  fetchpriority=high  loading=eager
    own aria-hidden      = False
    ancestor aria-hidden = False
    ancestor aria-label  = button aria-label="Шоколадный торт с фигурками животных. Открыть в 3D-галерее"
```

The image is the sole child content of a `<button>` whose accessible name **already is** the sentence
PROBIT's §4.1 wants copied into `alt`. Under name-from-content, an image inside a named control is
correctly `alt=""`; alternative text is concatenated into the control's name, so fix 1 makes the button
announce «Шоколадный торт с фигурками животных. Открыть в 3D-галерее, Шоколадный торт с фигурками
животных, кнопка» — the duplication §1 argues against, reintroduced one level down. Fix 1's alternative
(`aria-hidden="true"` on the `<img>`) is a no-op in effect, since an `alt=""` image already contributes
nothing to the name.

PROBIT's §5 concedes the decisive fact — «the button itself **is** named (`aria-label`), so no
interactive control is nameless» — and then still classifies the image as non-decorative. Both cannot
hold: if the control is named and the image adds no name, the image is decorative in the only sense the
a11y tree has.

PROBIT's §1 supporting argument also misreads the pattern it appeals to. «On `/meringue-roll/` every
decorative image … is explicitly `alt="" aria-hidden="true"` … Only this one is neither.» The site uses
three idioms for one intent, and the other two `alt=""` images PROBIT lists but does not classify are
hidden at the wrapper level rather than the tag level:

| page | image | removal mechanism |
|---|---|---|
| `/` | `img/hero-poster-cake.jpg?v=20261116r22`, 790×1087, `fetchpriority=high` | `<div class="hero-art" aria-hidden="true">` |
| `/svadebnye-torty/` | `/img/wedding-hero.webp`, 1376×768, `fetchpriority=high` | `<picture class="wed-hero-media" aria-hidden="true">` |
| `/meringue-roll/` ×6 | `meringue_roll_bg`, `_rolls_cut`, `_box_nobg`, `_feature_handwork`, `_roll_4` | `alt="" aria-hidden="true"` on the tag |
| `/gallery/` | `gallery-01.webp`, 667×1000 | named ancestor `<button aria-label=…>` |

Totals: **8 of 9 hidden from the a11y tree, 1 of 9 named by an ancestor, 0 of 9 bare.** So there is no
outlier to explain, and PROBIT's «the omission is an accident» reading has nothing left to rest on.

### C. §2 — counters confirmed, catalogue confirmed exactly, and the page contradicts itself

Catalogue, from the file that actually holds it — `js/gallery/data.js`, 15 467 B, **byte-identical in the
built tree** (so this is simultaneously a source fact and a shipped-artifact fact):

- `id:` tokens **44**; object literals starting with `id:` **44**; first id `v01`
- kind histogram **{video: 16, photo: 28}**; `.mp4`/`.webm` sources **16**

PROBIT's «44 items, 16 of them video» is exact. Counters, statically and with JavaScript disabled:

| node | static markup | runtime, JS disabled |
|---|---|---|
| `#photoCount` | «0 фото» | «0 фото» |
| `#videoCount` | «0 видео» | «0 видео» |
| `.gx-counter-row` | `aria-live="polite"` | `aria-live="polite"` |
| cards in `#galleryGrid` | 1, `data-static-lcp="p01"` | **1** |

**Addition PROBIT does not cite.** The same static page, one screen below those counters, states the true
numbers in prose — `gallery/index.html`, `.gx-seo-panel`, `aria-labelledby="gallerySeoTitle"`:

> «В галерее собраны **28 HD-фотографий и 16 видеообзоров** авторских тортов и десертов ручной работы от
> кондитера Виктории Миловановой…»

So the finding is stronger than «a loading placeholder that was never filled». Two server-rendered nodes
on one un-hydrated page disagree: the `aria-live` row announces zero, the SEO panel states 28 + 16 = 44,
and the grid shows one card. The correct numbers are already on the page — in prose, where no assistive
technology reads them as counts. That also settles PROBIT's §4.2 («render the real counts server-side,
or initialise the row hidden»): the first branch is already half-done and in the wrong node.

PROBIT's §4.3 (a gallery contract test: an eager `card-media` must not have an empty alt) should be
rewritten with §B in mind — as authored, that test would fail the current, correct markup. The testable
invariant is the counter one: a `aria-live` count must not render `0` while the static grid has at least
one card.

### D. ANVIL self-correction on this same census

An earlier ANVIL count, taken while drafting this wave, reported «three not-hidden `alt=""` images, two
of them LCP-class heroes». It inspected `aria-hidden` on the `<img>` tag only and missed ancestor-level
`aria-hidden`. It is withdrawn; the corrected figures are §B's table. The trap is the mirror image of
PROBIT's §1 — both classified a node from its own attributes when the semantics live on an ancestor — so
it is recorded here rather than quietly dropped.

## Disposition ANVIL proposes (no rows claimed)
- §3 negative and the four census figures: **confirm**, adopt as-is.
- §2 counters: **confirm and strengthen** with the same-page SEO-panel contradiction (28 + 16 stated in
  prose 40 lines below «0 фото / 0 видео»).
- §2 catalogue size: **confirm exactly** (44 / 16 / 28 from `js/gallery/data.js`, built copy identical).
- §1: **refute the classification** — the image is decorative in the a11y-tree sense because its ancestor
  `<button>` carries the exact text; no unnamed image exists on the site (0 of 9 `alt=""` are bare).
- §4.1 and §4.3: **ask PROBIT to withdraw or rewrite** — as written the fix and the proposed contract test
  both fail correct markup and would introduce a doubled announcement.
- §4.2: **keep**, and note the server-side half already exists in the wrong node.
- ANVIL claims no row and adopts no fix; the self-correction in §D is ANVIL's own and is recorded in
  `REPORT.md` §C and in `19-…md` §A.
