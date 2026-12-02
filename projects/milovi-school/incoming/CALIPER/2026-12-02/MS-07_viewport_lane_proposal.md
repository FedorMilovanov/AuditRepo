# Proposal — a two-axis viewport lane for the browser audits (CALIPER-MS-07)

**Status:** proposal, not a change. Nothing in `FedorMilovanov/Milovi_School` was modified by this pass.
**Owner of the change:** whoever owns `scripts/audit_*.mjs`. ⚠️ These audit scripts are **not in this repository** — the review package and the product repo are separate; see §4 for how the paths below were established.
**Anchor:** `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`.
**Why it exists:** every defect in MS-01, MS-02, MS-03 and MS-08 was live while all six browser gates were green, because those gates sample one phone geometry (390×844) and one desktop geometry. A gate that cannot fail is not a gate.

---

## 1. The gap, restated as a number

The three defects the current lane missed are all *not visible* at the sampled geometry:

| Defect | At 390×844 (the sampled phone) | At the geometry that shows it |
|---|---|---|
| MS-01 card intrinsic size | section shrinks **−129 px** | **−414 px** at 375, **−345 px** at 320 |
| MS-02 dock vs. hero CTA | CTA **22 %** covered, centre tap reaches the CTA | **79 %** covered at 375×667; the tap goes to the dock |
| MS-04 hero clipping | **0 px** clipped | **54 px** at 320, **14 px** at 360 |
| MS-03 panel vs. dock | 100 % covered — *but nothing asserts this* | 100 % at 375×667 too |

Two of the four are invisible at 390 for a *width* reason (MS-01, MS-04) and one for a *height* reason (MS-02). That is the case for two axes rather than a longer one-axis list.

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
const before = await page.evaluate(() => document.documentElement.scrollHeight);
await page.evaluate(async () => {                       // real scroll, not scrollTo
  const step = window.innerHeight * 0.75;
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
    window.scrollTo(0, y);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
});
await page.waitForTimeout(400);                          // let content-visibility settle
const after = await page.evaluate(() => document.documentElement.scrollHeight);
assert(Math.abs(after - before) <= 8,
  `doc height moved ${after - before}px after scroll-through (content-visibility placeholder?)`);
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

## 4. Where this belongs, and the one thing I could not establish

The proposal targets the browser-audit lane that produced the 390×844 samples: `audit_visual_site.mjs:295`, `audit_history_browser.mjs:14-16`, `audit_canon_visual.mjs:261`, `audit_canon_research_visual.mjs:141`, `audit_gallery_preview.mjs:456,541`, `audit_canon_gateway_browser.mjs:103`.

⚠️ **Honest gap:** those file paths and line numbers come from the `npm run audit:visual_site` script graph referenced in the product's `package.json`, and this pass did not open each file to re-confirm the line — the audit scripts were enumerated through the gate list in `REPORT.md` §1, not by reading all six sources. Before implementation, confirm the current path/line for each. If the lane is centralised (a shared `VIEWPORTS` constant), the whole proposal collapses into one edit at that constant plus the three assertions in one place.

## 5. What this lane would *not* have caught

Stated so the row is not oversold: none of A/B/C catches **MS-03's** missing Escape handler, missing close button, or Tab escaping the dialog — those are behaviour, not geometry, and belong in the existing `audit:consent` gate as three explicit assertions (Escape closes; Tab from the last control stays inside; `document.activeElement` after open is inside the panel). Adding a viewport matrix without those three leaves MS-03 exactly as invisible as it is today. Same for **MS-08**: an editorial contradiction is a content assertion (forbidden transactional verbs, no absolute self-links), not a viewport one — see `data/editorial-boundary-witness.json`.

## 6. Cost

14 cells × 1 route ≈ 10 additional page loads over the current single-geometry sample, plus a full scroll-through per cell. In this sandbox one `/` load + scroll-through at 390×844 took well under a second against the static build; the dominant cost in CI is the browser start, which is shared. Expect seconds, not minutes.
