# WAVE21 — A 38 KB poster fetched on every desktop load to paint nothing

**Verdict: one small new defect, three refutations, and one process correction.** The product shipped
a new AVIF hero poster while this audit was running. I went after that commit expecting it to be the
finding. It survived — it is a genuine improvement — but measuring it exposed a waste that was already
there and that the same commit halved without removing: **above 768 px the homepage downloads a
38 041-byte image that CSS hides and that can never be painted.**

Anchor at the start of the wave `025b9b24`; measured at `209ca4b7`, the Product tip at the time of
writing. Census `poster-waste-census.json`, screenshot `23-desktop-no-poster-1440.png`.

---

## 0. What the product changed while I was auditing

`025b9b24` → `209ca4b7` is two commits touching 8 files. The relevant one, `perf(home): prefer tested
AVIF mobile LCP poster (#205)`, adds a single line to `index.html:643`:

```html
<source type="image/avif" srcset="img/hero-poster-cake.avif" />
```

The AVIF is **37 741 B** against the WebP's **58 894 B**. On mobile the poster *is* the LCP element, so
this is a real win: the LCP image dropped ~21 KB for every phone visitor.

## 1. The commit is sound — three refutations

**1.1 It does not double-fetch.** My immediate suspicion was wave 6's gallery hero, which fetched the
same image twice through an AVIF preload plus a WebP paint. Here: exactly **one** request,
`currentSrc = /img/hero-poster-cake.avif`, no WebP or JPEG fetched at all. The `<picture>` resolves
cleanly.

**1.2 It does not regress LCP.** Median of 3 at 390×844 DPR2, Slow-4G (150 ms RTT / 1.6 Mbps, CPU ×4),
gzip mirror:

| page | LCP | LCP element |
|---|---|---|
| `/` | **1492 ms** | `IMG` hero-poster-cake.avif, 209 430 px² |
| `/meringue-roll/` | **1396 ms** | — |
| `/prigorody/gatchina/` | **1452 ms** | — |

All inside the 2500 ms budget with margin, and better than the 1640 ms I recorded for `/` earlier in
the audit (different CPU/network flags, so I compare to the budget, not to the old number).

**1.3 The gate genuinely bites.** `scripts/lighthouse_regressions.py` gained 24 lines that pin the
source order (AVIF before WebP), the AVIF size ceiling (≤ 40 000 B) and that the AVIF is smaller than
the WebP. It also *forbids* a preload outright: `'homepage re-added a mobile poster preload instead of
the tested parser discovery'`. So the obvious "just preload it" advice is already ruled out by the
product's own contract, and correctly — the surrounding comment says a preload measurably delayed the
LCP. I did not have to talk myself out of that recommendation; they had already tested it.

## 2. The defect the same commit reveals

`css/final-fixes.css:1671` — `.hero-art { display: none; }`, revealed only inside a
`@media (max-width: 768px)` block at line 1683. The comment above it is explicit: *«Только мобильный
постер»*.

But the `<img>` carries `fetchpriority="high"` and no `media` qualifier on either `<source>`. Chromium
fetches `<picture>` sources inside a `display:none` subtree. Measured at every desktop width:

| viewport | `.hero-art` display | rendered box | bytes transferred |
|---|---|---|---|
| 769 | none | 0×0 | 38 041 |
| 800 | none | 0×0 | 38 041 |
| 900 | none | 0×0 | 38 041 |
| 1200 | none | 0×0 | 38 041 |
| 1440 | none | 0×0 | 38 041 |
| 1920 | none | 0×0 | 38 041 |

At 1440 the element reports `complete: true` and `naturalWidth: 790` — it was fetched *and decoded* —
while its box is 0×0. Screenshot `23-desktop-no-poster-1440.png`.

### Why this is not just "one image, who cares"

The site is otherwise disciplined about exactly this. The homepage has **53 `<img>` elements and makes
only 3 image requests** at 1440: the 8 hidden review thumbnails and the mobile hero background are all
lazily deferred and cost **0 bytes**. The poster is the single hidden image fetched eagerly — and it
carries `fetchpriority="high"`, so it competes for bandwidth with the font the desktop `H1` needs to
paint. That is the difference between waste and self-harm.

### What it actually costs — stated carefully

Ablating an asset that cannot paint, median of 3, Slow-4G and again on cable:

| profile | viewport | with poster | without | Δ | LCP element |
|---|---|---|---|---|---|
| Slow-4G | 1440 | 2164 | 2052 | **−112** | H1 |
| Slow-4G | 1024 | 3220 | 3092 | −128 | P |
| cable | 1440 | 656 | 488 | **−168** | H1 |
| cable | 1024 | 628 | 628 | 0 | P |

7 of 8 comparisons improve and none regress — but I am not going to dress this up as a 112 ms win. The
1024 Slow-4G runs spread 2976–3236, roughly ±44 ms standard error, so that Δ is inside the noise. The
**robust** claims are: (a) **38 041 bytes**, fixed and deterministic; (b) an unpaintable asset sits on
the high-priority path; (c) the 1440 cable ablation (−168 ms) is well outside the spread.

### Fix

Put `media="(max-width: 768px)"` on both `<source>` elements, or move the `<picture>` behind the same
template conditional the mobile hero background already uses. Do **not** add a preload — see §1.3.

**Why their gate misses it:** the new `require(...)` block checks source order, the size ceiling and
the absence of a preload. It never checks that the asset is only *requested* where `.hero-art` is
visible. The gate pins the asset's shape, not its delivery condition.

## 3. Process correction: my mirror was one commit behind

`/tmp/mc` was left at **`c02678a`**, which is the *parent* of the audited anchor `025b9b2`, and `:8081`
serves `/tmp/mc` directly. So last wave's date-field measurements ran on a tree one commit behind the
anchor.

**It does not change that finding**: `025b9b2` touches `js/main.js`, `sw.js`, 15 suburb pages and two
test files — it does not touch the cart form, `#cdate`, or any cart-form code. The date-field
observation stands.

Earlier waves were not exposed: wave 1's `README.md` records a byte-level comparison performed *at*
`025b9b2`, so those were measured against the right tree. The clone is now reset to `origin/main`
(`209ca4b7`) and all of this wave's numbers come from there.

I am recording this rather than quietly re-pulling, because a mirror that silently trails the anchor is
the kind of thing that invalidates a whole catalogue, and the reader deserves to know which waves were
exposed to it. One was; it survived the check.

## 4. Boundaries

- Chromium only. WebKit and Gecko historically defer `<picture>` sources inside `display:none`, so the
  affected population is Chrome/Edge/Android-Chrome at desktop widths. I did not run Firefox or Safari
  and make no claim about them.
- The millisecond deltas at 1024 are near the noise floor; only the byte figure is claimed as robust.
- No source file was modified. The poster was observed exactly as shipped at `209ca4b7`.
- Mobile is the opposite case: at 390 the poster *is* the LCP and is not waste. This finding is
  desktop-and-tablet only.
- No live re-read of `milovicake.ru`; the sandbox reaches the gzip mirror only.
