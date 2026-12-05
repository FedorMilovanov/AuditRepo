# Proposal — a two-axis viewport lane for the browser audits (CALIPER-MS-07)

**Status:** proposal, not a change. Nothing in `FedorMilovanov/Milovi_School` was modified by this pass.
**Owner of the change:** whoever owns `scripts/audit_*.mjs`. ⚠️ These audit scripts are **not in this repository** — the review package and the product repo are separate; see §4 for how the paths below were established.
**Anchor:** `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`.
**Why it exists:** every defect in MS-01, MS-02, MS-03 and MS-08 was live while all six browser gates were green, because those gates sample one phone geometry (390×844) and one desktop geometry. A gate that cannot fail is not a gate.

---

## 0. These assertions were executed — results first

This stopped being a paper proposal: all three assertions were implemented and run against the live local build in six phone cells (`/tmp/lane_dryrun.mjs`, then `/tmp/lane_verify2.mjs`, `/tmp/lane_verify3.mjs`). Raw data: `data/collapse-witness.json`. Two of the three needed changing as a result, and one of my published numbers was wrong.

| Assertion | Executed result | Verdict |
|---|---|---|
| **A** document height stable after scroll-through | fails at **all 6** cells (320×568 −690, 360×640 −443, 375×667 −414, 390×844 −129, 414×896 −114, 430×932 −104; each cell is `width × height`) | **detects it, but not portable** — see below |
| **B** centre-point collision boolean | 1 collision at 360×640 and 375×667, **0 at 320×568** | **misses a real obstruction**; use a cover fraction instead |
| **C** anchor lands in `[headerBottom, +120]` | passes at **every** cell (offset −1 px) | **the anchor is correct on a cold load** — my MS-01 Consequence A was measuring a different scenario |

**Read every number above together with its viewport height.** The collapse is `n × (342 − realCardHeight)`, and `n` — the count of still-unrendered cards — depends on viewport *height*. So 320×568 and 320×800 are different cells with different answers (−690 vs −345) and neither is wrong. A re-measurement that changes the height is not a correction; it is a new cell. I made exactly this mistake in this pass and had to withdraw the resulting "correction" (see `data/collapse-witness.json → corrections_to_published_figures`).

Three lessons, each of which changes the code below:

1. **A is not portable.** It returns five different numbers for one defect because the scroll-through also renders the archive section, and at 375 px the page clamps so the archive's collapse is absorbed. Assert on `#categories` height, not on `document.scrollHeight` — same defect, one stable number per cell. The 8 px tolerance survives: the smallest real shift is 104 px and the largest legitimate movement is +5 px.
2. **B must be a fraction, not a boolean.** At 320×568 the dock covers only the CTA's lower 37 px of 51, and the boolean's centre test disagrees with the fraction in opposite directions at that cell. The fraction reports 95 / 80 / 25 % at 360 / 375 / 390 and catches all three obstructed cells. Sample with `i/(samples-1)` so the outermost pixel rows are included.
3. **C passes — and that is a finding about my own report, not about the lane.** The anchor lands 1 px above the header bottom on a cold load, because the archive is below the fold when navigation runs and the section above it then shrinks, pulling the target *up*. Keep the assertion (it is cheap and it guards the good state), but do not cite it as evidence of a defect.

## 1. The gap, restated as a number

Two corrections to the framing this proposal started with, both established by reading the audit scripts at `9a0b52e` rather than inferring from the gate list:

- **Width is already swept.** `audit_ui_interactions.mjs:52` loops `[320, 360, 390, 420, 768, 1024, 1280]`, and `:470` loops `[320, 360, 390]` over four trust pages. A naive "add widths" proposal would duplicate existing coverage.
- **Those sweeps never touch `/`.** They run on `/articles/recipe-kouglof/`, `/articles/recipe-macarons-herme/` and the policy pages. `audit_visual_site.mjs:295` is the only audit that loads `/` on a phone, and it does so once, at `390×844`.

So the real gap is a **cross product that does not exist**: the home page × more than one geometry × the height axis. Every browser-audit viewport height in the repo is one of `{400, 800, 844, 860, 900, 1000, 1024}`; none is 568, 640, 667 or 740.

The three defects the current lane missed, against the geometry it actually samples:

| Defect | At 390×844 (the only phone sample on `/`) | At the geometry that shows it | Which gap |
|---|---|---|---|
| MS-01 card intrinsic size | section shrinks **−129 px** | **−414 px** at 375, **−345 px** at 320 | B (route) |
| MS-02 dock vs. hero CTA | CTA **22 %** covered, centre tap reaches the CTA | **79 %** covered at 375×667; the tap goes to the dock | A (height) |
| MS-04 hero clipping | **0 px** clipped | **54 px** at 320, **14 px** at 360 | B (route) |
| MS-03 panel vs. dock | 100 % covered — *but nothing asserts this* | 100 % at 375×667 too | neither — behaviour, see §5 |

## 2. The matrix

Widths × heights, not widths alone. `×` marks the cells worth running; the rest are redundant.

| | 568 (SE1) | 640 (short) | 667 (SE2/3) | 740 (S8/S9) | 844 (12/13/14) | 932 (14 Pro Max) |
|---|---|---|---|---|---|---|
| **320** (SE1) | ✔ critical | ✔ | ✔ | | | |
| **360** (many Androids) | | ✔ | ✔ | ✔ critical | | |
| **375** (SE2/3, 8) | | | ✔ critical | ✔ | ✔ | |
| **390** (12/13/14) | | | ✔ | | ✔ baseline | |
| **414** (XR/11) | | | | | ✔ | ✔ |
| **430** (14 Pro Max) | | | | | | ✔ |

14 cells. Run them against **`/`** only for the layout lane (the hero, the card grid and the dock all live there); the remaining routes keep their single 390×844 sample. This keeps the added runtime at roughly 10 extra page loads per CI run, not 14 × the suite.

Suggested precedence for a failure: `320×568` and `375×667` first — those two cells alone would have caught MS-02 (79 % covered) and MS-04 (54 px / 0 px clipped).

## 3. The three assertions (each one maps to a defect found in this pass)

These are the *only* new assertions proposed. They are deliberately mechanical — no screenshots, no pixel diffing, no baselines to maintain.

### A. Document height is stable after a full scroll-through → catches MS-01

```js
// /, every cell in §2
// SECTION, not document — document.scrollHeight reads 5 different values for one
// defect because the scroll-through also renders the archive below it.
const before = await page.evaluate(() => document.querySelector('#categories').getBoundingClientRect().height);
await page.evaluate(async () => {                       // real scroll, not scrollTo
  const step = window.innerHeight * 0.75;
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
});
await page.waitForTimeout(400);                          // let content-visibility settle
const after = await page.evaluate(() => document.querySelector('#categories').getBoundingClientRect().height);
assert(before - after <= 8,
  `#categories shrank ${Math.round(before - after)}px after render (content-visibility placeholder?); ` +
  `expected n x (342 - realCardHeight). Shrinkage only: growth (+5px at 600px) is not a defect.`);
```

`8 px` is the tolerance, not the target: the real shift is 129–414 px, so any tolerance between 10 and 100 px catches it. Fail on **shrinkage**, warn on growth — shrinkage is what a too-large `contain-intrinsic-size` produces.

### B. No interactive element's centre resolves to a different element → catches MS-02, MS-03

```js
// / , every cell in §2
const collisions = await page.evaluate(() => {
  const out = [];
  const targets = [...document.querySelectorAll('a[href], button, [role="button"], input, select, textarea')]
    .filter(el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      // effective visibility, not el.offsetParent — a fixed ancestor defeats that check
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'
             && Number(cs.opacity) > 0.01 && !el.closest('[inert]') && !el.closest('[aria-hidden="true"]');
    });
  for (const el of targets) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;            // offscreen, not our business
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const hit = document.elementFromPoint(cx, cy);
    if (!hit) continue;
    if (el === hit || el.contains(hit) || hit.contains(el)) continue;
    out.push({
      target: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60),
      href: el.getAttribute('href'),
      hit: (hit.getAttribute('aria-label') || hit.textContent || '').trim().slice(0, 60),
      pct: Math.round(100 * (r.bottom - Math.max(r.top, hit.getBoundingClientRect().top)) / r.height),
    });
  }
  return out;
});
```

Two traps this deliberately avoids, both of which produced false results earlier in this pass:

- **`el.offsetParent === null` is not a visibility test** for fixed-position elements or elements under `overflow: hidden`. Use the computed-style + rect test above (the `effVisible` pattern).
- **One sample point is ambiguous at an element's bottom edge.** The centre point is the only single point that is defensible; if a *partial* overlap is what you want to report (MS-02's 22 % and 10 % cases), sample five points on the vertical centre line and report the fraction obscured instead of asserting a boolean.

**Executed result — prefer the fraction.** As written the boolean found 2 of 3 obstructed cells and missed 320×568, where the dock covers only the lower 37 px of a 51 px button. Replace the single centre sample with the fraction below and assert `coverFraction > 0.2`:

```js
const samples = 20
let covered = 0
for (let i = 0; i < samples; i++) {
  const y = r.top + (r.height * i) / (samples - 1)   // i/(n-1): include the outer pixel rows
  const hit = document.elementFromPoint(r.left + r.width / 2, y)
  if (hit && !(el === hit || el.contains(hit) || hit.contains(el))) covered++
}
const coverFraction = covered / samples   // measured: 95% @360x640, 80% @375x667, 25% @390x844
```

Report the value even when it passes — 25 % at 390×844 is not a failure under this threshold, but it is the number that explains why MS-02 looked like a non-issue at the geometry CI samples.

Silence it for the *intentional* case: an element covered by `[data-allowed-overlay]` (the consent panel's own ancestors) or by an element with a higher `z-index` that is a declared overlay, otherwise the consent panel's two buttons legitimately cover the dock's five and the lane goes red on correct behaviour.

### C. An in-page anchor lands inside `[headerBottom, headerBottom + 120]` → catches MS-01's anchor arm and the `scroll-padding-top` offset

```js
// every cell in §2, on / , for each in-page anchor
await page.click(`a[href^="#"]`);
await page.waitForTimeout(350);
const r = await page.evaluate(sel => {
  const t = document.querySelector(sel);
  const header = document.querySelector('header');
  return { top: t.getBoundingClientRect().top,
           headerBottom: header ? header.getBoundingClientRect().bottom : 0 };
}, hash);
assert(r.top >= r.headerBottom - 1 && r.top <= r.headerBottom + 120, ...);
```

Use **120 px** as the ceiling because the site's `scroll-padding-top` is `var(--header-height)` = 85 px (`global.css:144`), so a correct landing sits 0–85 px below the header; 120 px leaves headroom for a sticky sub-bar without allowing a 200–400 px miss. Note that the *existing* constant −84 px offset seen in this pass is this scroll-padding working as intended — the assertion must not treat it as a defect.

## 4. Where this belongs (paths and lines verified at `9a0b52e`)

Unlike the first draft of this proposal, the following were read in source, not inferred from the gate list:

| File | Line | What it pins |
|---|---|---|
| `scripts/audit_visual_site.mjs` | `295` | `390×844`, `isMobile`, `hasTouch` — the only `/` phone load |
| `scripts/audit_visual_site.mjs` | `404` | `768×1024` (tablet) |
| `scripts/audit_visual_site.mjs` | `90` | `1440×1000` (desktop) |
| `scripts/audit_ui_interactions.mjs` | `52` | the existing width sweep `[320,360,390,420,768,1024,1280]` |
| `scripts/audit_ui_interactions.mjs` | `64` | **an existing `elementFromPoint`-at-centre assertion** — the exact technique assertion B needs |
| `scripts/audit_ui_interactions.mjs` | `121` | `320×400`, the repo's shortest viewport (empty-state dialog only) |
| `scripts/audit_ui_interactions.mjs` | `21` | default `390×844` for every other check in the file |
| `scripts/audit_history_browser.mjs` | `14-16` | `1440×1000` / `768×1024` / `390×844` |
| `scripts/audit_canon_visual.mjs` | `98, 238, 261, 315` | `1440×1000` / `1680×1000` / `390×844` / `1024×900` |
| `scripts/audit_canon_gateway_browser.mjs` | `102-103` | `1600×1000` / `390×844` |
| `scripts/audit_gallery_preview.mjs` | `24, 62` | `1440×1000` |

**There is no shared `VIEWPORTS` constant** — each script inlines its own context. So the change is additive and low-risk: extend `audit_visual_site.mjs`'s mobile block with the matrix for `/`, and lift assertion B's body (already at `audit_ui_interactions.mjs:64`) into a reusable helper. Nothing needs re-architecting, and no existing assertion is invalidated — the new cells are strictly additional.

## 5. What this lane would *not* have caught

Stated so the row is not oversold.

**MS-03 is not a geometry bug — the existing consent gate has a precise hole.** `scripts/audit_consent_browser.mjs:44` and `:110` call `browser.newContext()` **with no `viewport` option**, so Playwright's default `1280×720` applies. Consequences, both verified in source:

1. The consent panel is never rendered on a phone by the gate that owns it. At 1280 width the dock is `md:hidden`, so the 100 % dock coverage in MS-03 is structurally invisible to `audit:consent` — not missed by an assertion, but never in the viewport.
2. The gate asserts focus **restoration** correctly (`:85` — `closing consent did not restore focus to its opener`), but asserts nothing about `Escape`, a close control, `inert`, or Tab containment while the panel is open. So the panel can lack all four and stay green.

Three assertions fix it, all one-liners against the existing harness:
- press `Escape` → panel must be gone (it currently stays open);
- `Tab` from the last control inside the panel → `document.activeElement` must still be inside `.prs-consent`;
- after `open()`, `document.activeElement` must be inside the panel (already true via autofocus — worth locking in).

**MS-08 is a content assertion, not a viewport one** — forbidden transactional verbs in an article body, and no absolute self-links. See `data/editorial-boundary-witness.json`. It belongs in `audit_content.py` / `audit_editorial_quality.py`, not here.

## 6. Cost

14 cells × 1 route ≈ 10 additional page loads over the current single-geometry sample, plus a full scroll-through per cell. In this sandbox one `/` load + scroll-through at 390×844 took well under a second against the static build; the dominant cost in CI is the browser start, which is shared. Expect seconds, not minutes.
