# GB — Mobile Touch & Real Device Auditor (2026-12-22)

## Identity

| Field | Value |
|---|---|
| project | gb-is-my-strength |
| source_repo | FedorMilovanov/gb-is-my-strength |
| agent | Arena Agent — GB Mobile Touch & Real Device Auditor |
| date | 2026-12-22 |
| audited_anchor | c0200e456a509fc445cf3243c86ef641698e2123 (Product main, 2026-12-19) |

## Verdict in one paragraph

On a fresh production-like build of Product `main` `c0200e456a509fc445cf3243c86ef641698e2123` (2026-12-19), the only
**already-admitted** touch defect from the 2026-12-16 audit is still present verbatim (Gill reader-settings sheet:
A− 20.98×13, A+ 33.89×21, grabber 48×3.77), and its candidate fix in open Product PR **#2575** was verified on its
own head to restore 44×44 / 48×28 geometry with working taps and `Escape` focus return. This pass adds **one new
geometry defect on the same sheet** — in landscape 844×390 the A−/A+ row is rendered *below* the viewport
(y 408.8–421.8, viewport height 390) and is reachable only by scrolling the sheet body — plus **two smaller
improvements** (genealogy atlas initial zoom 3.1% with no zoom controls; the `/articles/` «Все» filter chip at
21.3×44). Everything else that looked like a defect in the raw census turned out to be a harness artifact or a
designed exception, and is documented below as such; Play/Pause playback state and touch-drag text selection could
not be judged in this headless environment and are honestly marked **NOT_TESTED**, not failed.

No Product file was modified. No MASTER row was added, changed or removed by this report — the new findings are
proposed for admission by the maintainer, not admitted by this agent. No duplicate of an existing MASTER finding
is filed.

---

## 1. Identity, anchor and method

| | |
|---|---|
| Product | `FedorMilovanov/gb-is-my-strength`, public site `gospod-bog.ru` |
| Product anchor | `main` = `origin/main` = **`c0200e456a509fc445cf3243c86ef641698e2123`** (`docs(editorial): уточнить проверку исторических выводов в §6.1 (#2562)`, 2026-12-19) |
| Relation to previous mobile audit | `reverify/2026-12-16-mobile-touch-target-and-speed-rail-audit.md` anchored at `7d98a58c`. Between the two anchors there are exactly 5 commits (docs, news admission, CSS cascade ceilings, SW preflight, editorial docs); **none touches `css/floating-cluster.css`, `GillReaderSettingsSheet.astro` or any reader-control owner**, so the 2026-12-16 geometry is expected to persist — and was re-measured, not assumed (see §4). |
| Build | Local clone `/tmp/gb-product`, Node `v22.23.4` (via npm `node` package), `npm run strangler:build:production-like` exit 0, `dist` 144 MB. Same build path as the 2026-12-16 audit. |
| Browser | Headless Chromium **153.0.8010.0** (`@sparticuz/chromium@153.0.0` + `playwright-core@1.64.1`), `LD_LIBRARY_PATH` pointing at the `al2023.tar.br` libs extracted from the same package (`libnspr4/libnss3` were absent on the host; apt is unreachable in this sandbox). |
| Input | Real touch only where claimed: `page.touchscreen.tap`, CDP `Input.dispatchTouchEvent` (drag / pinch / long-press), `page.keyboard` for `Tab`/`Escape`. **Mouse clicks were used in exactly one place — as a labelled control** (mouse-drag selection, §5). No mouse click is presented as a touch PASS. |
| Serving | Hermetic `http.createServer` on `127.0.0.1` serving the local `dist`; `serviceWorkers: 'block'`; all non-`127.0.0.1` requests aborted (Yandex Metrika etc.), so `networkidle` never had to wait on the network. |
| Viewports | Portrait 320×844, 360×844, 390×844, 430×844; landscape 844×390; all `isMobile: true`, `hasTouch: true`, `deviceScaleFactor: 2`. Light and dark (`html.dark`). |
| Routes | `/`, `/articles/`, Gill parts 1–2, Hermenevtika, `/nagornaya/chast-1/`, `/hard-texts/`, `/karty/`, `/rodosloviye/`. |
| Prior material read | Product `AGENTS.md` + `AGENTS-REFERENCE.md` (router only; no Product mutation was in scope); AuditRepo `verified/MASTER_BUG_MATRIX.md` (34 active units), `verified/SYSTEM_THEMES.md`, `WORK_QUEUE.md`, `DOC_MAP.md`; the 2026-12-16 touch-target audit and its receipt; the 2026-09-29/30 MobileChrome reverifies; W57 material reachable from MASTER (`SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY`, `GBS-FOOTNOTE-RICH-TOOLTIP-FOCUS-MODEL`, PR #2525/#2583 ownership noted, not re-audited). |

### Claim boundary — what this evidence does and does not prove

- **Emulation, not devices.** Chromium headless shell on Linux with `isMobile` emulation. There is no physical phone,
  no WebKit/Safari and no Firefox in this sandbox: Playwright browser downloads come from a CDN that is not on the
  sandbox allow-list, and `apt` is unreachable. Pinch, double-tap and keyboard behaviour are therefore proven only
  for Chromium's emulation layer. Every `NOT_TESTED` below is a real gap, not a shorthand for "probably fine".
- **Geometry ≠ appearance.** No screenshot is offered as evidence of visual quality; all numbers are
  `getBoundingClientRect()` / `elementFromPoint()` witnesses of the exact-SHA local build.
- **Headless TTS.** No real speech engine exists in the sandbox (see §5, Play).
- **Speech-fixture taps** on Play only prove the tap is handled by the controller, not that audio starts.

## 2. MOBILE INTERACTION MAP

`ROUTE → COMPONENT → VIEWPORT → INPUT TYPE → ACTION → EXPECTED → ACTUAL → HIT AREA → SOURCE OWNER → EVIDENCE`

| Route | Component | Viewport | Input | Action | Expected | Actual | Hit area | Source owner | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| `/articles/dzhon-gill-chast-1-chelovek/` | Gill settings sheet `#gillSettingsOverlay` | 320/390/430×844, dark | touch tap | A− / A+ font step | ≥24×24 (44 preferred) | **Works, but 20.98×13 / 33.89×21**; tap moves `#gillFontScaleValue` 100%→105%→100% | = visible box; `hitSelf=true` | `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` (MASTER, admitted 2026-12-16); candidate fix PR #2575 | probe1 `sheet-open`/`sheet-font-taps`; §4 |
| same | same, grabber `.toc-sheet__handle` | 320/390/430×844 | touch tap | close settings | ≥24×24 | **48×3.77**, hit-testable, flex-shrink artefact | = visible box | same admitted row | probe1; §4 |
| same | same sheet | **844×390 landscape** | touch drag up inside sheet | reach font row | A−/A+ visible on open | **Rendered at y 408.8–421.8, below the 390px viewport**; sheet body `scrollH 671` vs `clientH 221` (`overflow:auto`); drag moves row to y 242.8, tap then works (→105%) | A−/A+ 20.98×13 / 33.89×21 (admitted defect) | Same sheet owner as admitted row — **new finding, proposed as landscape clause of that row** | probe3 `landscape-anatomy`, `landscape-after-drag`, `landscape-font-tap` |
| same | same sheet | all above | `Escape` / outside | close + focus return | close, focus back to `#mobSettingsBtn` | **Passes** everywhere incl. landscape; body scroll locked while open | — | same | probe1 `sheet-escape`, `sheet-scrolllock` |
| `/articles/hermenevticheskaya-…/` | footnote marker `[id^="note-ref-"]` | 390×844 | touch tap centre | open tooltip | target tappable | **Opens** `tooltip.gb-floating-tip.is-open` 374×221; focus moves to marker | rect 2.69×24; `SELF` only within ±4px (x) / ±10px (y) → **effective ≈9–12 × 21–24**; no invisible expansion beyond that | `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY` | probe3 `redo-hit`, `footnote-tap-redo` |
| `/articles/dzhon-gill-chast-1-chelovek/` | footnote marker | 390×844 | touch tap centre | open tooltip | target tappable | **Opens** tooltip 374×110 | rect 2.69×**0** but `SELF` at all ±10px offsets → **effective ≥25×25** (invisible expansion present, unlike Hermenevtika) | same tooltip owner | probe3 `redo-hit`, `footnote-tap-redo` |
| Hermenevtika / Gill | endnote back link `.gb-note-endnotes__back` | 390×844 | touch tap | return to marker | (census flagged 13.4×20, `hitSelf=false`) | **Not a touch target by design**: parent `.gb-note-endnotes` is `position:absolute; 1×1; clip:rect(0,0,0,0)`, visible only on `:focus-within` | clipped container; `elementFromPoint` hits `#content`/`#article-end-block` | `src/runtime/note-registry.css`; keyboard/AT owner — **harness false positive** | §6.1 |
| `/articles/dzhon-gill-chast-1-chelovek/` | link inside closed `.tooltip` (archive.org) | 390×844 | — | — | — | census artifact: `visibility:hidden` ancestor | — | tooltip owner — **false positive** | probe4 `archive-link-anatomy` |
| `/articles/` | filter chip «Все» | 390×844 | touch tap | filter | ≥24×24 | **21.3×44** — height fine, width short by 2.7px; hit-testable | = visible box | articles library filter — **improvement candidate** | probe2 `articles-vse-chip` |
| `/rodosloviye/` | genealogy canvas `.react-flow__pane` | 390×844 | pinch / double-tap | zoom graph | nodes tappable | Initial `scale 0.031` → 154 nodes at **5.3×3.5**; **no zoom controls**; pinch → 0.122, double-tap → 0.244 (works, undiscoverable); node after one pinch still 21×13.6 | = visible box | genealogy atlas (React Flow) — **improvement candidate** | probe4 `genealogy-*` |
| `/nagornaya/chast-1/` | bottom bar `#barSectionBtn` → `#btocPanel` | 390×844 | touch tap | open TOC | panel in viewport, scroll locked, `Escape` closes | **Passes**: button 84×44; panel 390×680 at y 164, bottom = viewport bottom; body `overflow:hidden`; `Escape` removes panel from DOM | 84×44 | Nagornaya TOC (`js/nagornaya-mobile-toc.js`) | probe2 `nag-toc-*` |
| `/nagornaya/chast-1/` | `.nag-sidebar-ember` (Play) | 390×844 | touch tap | start playback | ≥24×24 | **Real ember 28×28** at y 794; first DOM match is a **0×0 duplicate** — probes that took `.first()` measured the duplicate. Playback state NOT_TESTED (see Play row) | 28×28 (real element) | floating-cluster controller | probe4 follow-up |
| Gill / Hermenevtika | `.reader-mobile-play` | 390×844 | touch tap | start playback | `data-state=playing` | Tap is handled: `aria-label` Озвучка → **Повторить озвучку**; `data-state` stays `idle` with **every** speech stub tried (incl. `onstart` + `voiceschanged`); `startTts()` resolves an engine via Promise first — no real TTS engine / Vosk wasm in the hermetic sandbox | 44×44 (Gill), 40×40 (Hermenevtika) | `js/floating-cluster-controller.js` — **NOT_TESTED**, same fixture boundary as 2026-12-16 | probe2/probe3 `play-*`, probe4 `play3-*` |
| Gill | article text | 390×844 | touch drag / long-press (CDP) | select text | selection created | **No selection** — but the identical CDP drag on a **plain `<p>` page also creates none**, while a mouse-drag control selects 22 chars. Headless-shell limitation, **not** a product verdict | `touch-action:auto`, `user-select:auto` | — **NOT_TESTED on real devices** | probe5, probe6, plain-page control |
| Gill | page | 390×844 | CDP two-touch pinch | zoom | viewport zooms | **Passes**: `visualViewport.scale` → 5 | — | — | probe2 `gesture-pinch` |
| Gill | page | 390×844 | CDP horizontal swipe | chapter navigation | — | No navigation, `scrollX 0` — same as 2026-12-16; swipe-to-next is not wired on Gill (convenience gap already recorded in `WORK_QUEUE.md` via 12-16 §7) | — | floating-cluster swipe navigator — **no duplicate filed** | probe2 `gesture-h-swipe` |
| Gill | page | 390×844 | CDP vertical touch drag | scroll | scroll | **Passes**: `scrollY` 0 → 664 | — | — | probe2 `gesture-vertical-scroll` |
| `/articles/`, `/hard-texts/` | MobileChrome hidden bar | 390×844, `scrollY 0` | `Tab` ×6 | first focus stops | no offscreen stops | **First stop is the skip-link**; no Back/Home/Search stops before it. The 2026-09-29 defect (`GBS-MOBILE-CHROME-HIDDEN-FOCUSABLE-BEFORE-SCROLL`) **no longer reproduces** on `c0200e45` (already absorbed/retired in MASTER history) | — | MobileChromePage — **already fixed, fresh confirmation** | probe2 `first-tab-stops` |
| Gill | reader chrome | 390×844, CDP height 844→480 (keyboard emulation) | — | controls stay reachable | Play remains in viewport | **Passes**: `interactive-widget=resizes-content`; Play bottom stays 51px, `overflowX` false | 44×44 | BaseLayout viewport meta | probe2 `keyboard-shrink` |
| Gill | reader chrome | 390×844, root `font-size:32px` (200% text-scaling emulation) | — | layout survives | no horizontal overflow, controls ≥24 | **Passes**: `scrollWidth == innerWidth`, Play and `#mobSettingsBtn` remain 44×44 | 44×44 | — | probe2 `text-scaling-200pct` |
| `/hard-texts/`, `/karty/` | whole page census | 390×844 | — | — | no <24 targets | **Passes**: 0 under-24 (21 and 4 unique targets respectively) | — | — | probe1 `census` |
| `/` | Hebrew flip words `.h-sacred-word` | 390×844 | touch tap | flip translation | ≥24×24 | **Pass** (≥24): 26–52×33.5, `hitSelf=true` | = visible box | home — thin but AA-compliant | probe1 `census-thin44` |
| Nagornaya | heading anchors, ember, save | 390×844 | touch tap | copy link / play / save | ≥24×24 | **Pass**: 28×28 everywhere, `hitSelf=true` | 28×28 | Nagornaya — 12-16 already measured the same | probe1 `census-thin44` |

## 3. Census methodology and its limits (read before quoting counts)

`probe1` enumerated `a[href], button, input, select, textarea, summary, [role=button], [role=link], [tabindex]:not(-1)`,
scrolled each into the centre, and hit-tested its centre. Raw counts were alarming (Hermenevtika: 236 under-24 of 467)
but **the census measures layout boxes, not paint**: it did not exclude ancestors with `visibility:hidden` or
`clip:rect(0,0,0,0)`. Two whole classes of hits are therefore artifacts (§6), and the corrected picture is:

- **Hermenevtika under-24, corrected**: 120 rows are clipped-hidden endnote back links (keyboard-only by design);
  the remainder are footnote markers (inline superscripts, working, effective hit ≈9×20) and inline text links
  (16–19px line-height — WCAG 2.5.8 inline-link exception territory). No non-inline control under 24×24 was found.
- **Gill part 1 under-24, corrected**: all five unique keys are either the clipped endnote back link, inline text
  links, a `.gterm` (123×22 rect, but `SELF` within ±12px vertically → effective ≈34px tall), or a link inside a
  closed tooltip. The sheet controls are the only real under-24 targets, and they are the admitted defect.
- **Nagornaya**: 2 unique under-24 keys — `.gterm` (65×20, inline; effective hit extends ±12px vertically) and an
  inline «Об авторе →» link. No control defect.
- **`/articles/`**: exactly one — the «Все» chip (21.3×44). **Home**: `.gterm` (55.4×20, inline) and an inline
  author link. **`/rodosloviye/`**: React Flow nodes/edges at 3.1% zoom (§4.3).

A future census must filter `offsetParent`-clipped / `visibility:hidden` ancestors and `clip` containers before
counting; otherwise it will re-file the endnote pattern forever. This is a harness defect, recorded here so the
next auditor does not repeat it.

## 4. Findings

### 4.1 ADMITTED, STILL PRESENT — Gill settings sheet target sizes (do not re-file)

Re-measured on `c0200e45` at 320 / 390 / 430 (and dark) — identical to 2026-12-16:

| Control | 320 | 390 | 430 | dark |
|---|---|---|---|---|
| `.font-step--sm` (A−) | 20.98×13 | 20.98×13 | 20.98×13 | 20.98×13 |
| `.font-step--lg` (A+) | 33.89×21 | 33.89×21 | 33.89×21 | 33.89×21 |
| `.toc-sheet__handle` (grabber) | 48×3.77 | 48×3.77 | 48×3.77 | 48×3.77 |
| `.gb-icon` close (exclusion) | 40×40 | 40×40 | 40×40 | 40×40 |

All three `hitSelf=true`; A+ tap moves `#gillFontScaleValue` 100%→105%, A− back to 100%. Sheet is full-viewport
(z 3000), locks body scroll, `Escape` closes and returns focus to `#mobSettingsBtn` — the dialog model is sound;
only the target geometry is defective (`.font-step` has font-size only, no `width/min-*/padding`; the grabber has
no `flex:0 0 28px` rule). **Disposition: existing MASTER row `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`;
no new row.**

**Candidate fix verified — PR #2575** (`lane/gill-settings-touch-targets-20261216`, head `f373e901`): built from
that head, all three widths measure font steps **44×44**, grabber **48×28**, `hitSelf=true`, taps move the value
up/down one step, `Escape` → `display:none`, focus back to `#mobSettingsBtn`. `gh pr checks` on the head: all
browser contracts pass (Chromium + WebKit + Firefox reader controls, public surfaces touch/scroll, search touch
contract, …); the single failing check is the **lane-collision guard** (a merge-queue gate, not a code failure),
and the PR is `behind` main. This report does not merge or modify it; it records that the candidate satisfies the
admitted row's closure boundary at portrait widths. The PR's diff does **not** touch sheet anchoring or landscape
scrolling, so §4.2 survives it.

### 4.2 NEW — Gill settings sheet in landscape: font row below the viewport on open

At **844×390** the sheet opens bottom-anchored (`.toc-sheet` y 117, h 273, bottom = 390) and its body
(`.toc-sheet__body`, `overflow:auto`, `scrollH 671`, `clientH 221`) starts unscrolled — so the `.font-track`
(y 395, h 40) and the A−/A+ buttons (y 408.8 / 404.8, bottom 421.8) are **painted below the 390px viewport**
(`inVp=false`, `hitSelf=null`). A CDP touch drag up inside the sheet moves the row into view (y 242.8, `hitSelf=true`)
and a subsequent tap on A+ works (100% → 105%) — so it is a **discoverability/geometry defect, not a dead
control**: the sheet's primary font controls are hidden in a modal on first open in landscape, and nothing in the
measured geometry signals that the body scrolls.

- **Expected**: primary controls of a modal sheet are reachable without discovering an internal scroll region.
- **Actual**: they require an undocumented drag inside the sheet; scroll-lock on the page makes it easy to drag
  the wrong surface.
- **Owner**: same component as §4.1 (`GillReaderSettingsSheet.astro` / `css/floating-cluster.css`).
- **Recommendation**: extend the admitted row's closure boundary with a landscape clause (sheet must present
  A−/A+ within the viewport at 844×390, or the sheet must be height-constrained and scrollable with a visible
  affordance), rather than a second ID on the same owner. PR #2575 does not address this.

### 4.3 IMPROVEMENT — Genealogy atlas starts at 3.1% zoom, no zoom controls

`/rodosloviye/` at 390×844: `.react-flow__viewport` initial transform `scale(0.0309681)`; 154 nodes, first node
**5.3×3.5** (all sampled nodes identical), pane 390×522. There are **no zoom controls** in the DOM
(`.react-flow__controls` / `[class*="zoom"]` buttons: 0). Pinch works (scale 0.031 → 0.122; node → 21×13.6, still
<24) and double-tap zooms (→ 0.244), but both gestures are undiscoverable and a single pinch still leaves nodes
sub-24. This is an improvement, not a hard defect — the gesture path exists — but on a phone the overview is
effectively untappable. Owner: genealogy atlas (React Flow). Suggested direction: mobile fit-to-viewport /
minimum readable node size, or visible +/− controls with a ≥44px target; prove with pinch + button paths at
320/390.

### 4.4 IMPROVEMENT — `/articles/` «Все» filter chip is 21.3px wide

`BUTTON` (no class), padding `8px 0`, font 14px, 21.3×44, `hitSelf=true`. Height is fine; width misses the 24px
floor by 2.7px. It is the only under-24 control on `/articles/` at 390. Owner: articles library filter. Suggested:
`min-width:24px` (or `min-height`/`padding-inline`) on the chip row; re-prove at 320/390.

### 4.5 BOUNDED NON-DEFECT — footnote markers are thin but work; hit areas differ between families

Hermenevtika markers: rect 2.69×24, `SELF` only within ±4px horizontally and ±10px vertically (effective ≈9–12 × 21–24).
Gill's first marker: rect 2.69×0, yet `SELF` at **all** ±10px offsets (effective ≥25×25 — an invisible expansion
is present). Both open their tooltips on a centre tap and move focus to the marker. The Hermenevtika marker is an
inline superscript trigger: it falls under the WCAG 2.5.8 inline-link exception, and the 2026-12-16 audit already
treats this marker family under `SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY`. **No new defect.** Improvement note
only: unify the effective hit area (the Gill expansion pattern) if the owner ever touches this family; do not
"fix" it by enlarging the glyph, which would disturb line layout.

### 4.6 ALREADY FIXED — MobileChrome hidden focus stops no longer reproduce

First six `Tab` stops on `/articles/` and `/hard-texts/` at 390×844 on `c0200e45` are skip-link → visible header
controls; `.mobile-chrome` is `is-shown=false` and no Back/Home/Search stop precedes the skip-link (the
2026-09-29 signature). The finding is not re-admitted; this is a fresh-anchor confirmation that the historical
rows stay retired. The 2026-09-30 wheel-sync-lag and `/hard-texts/` first-touch search race were **not** re-tested
in this pass (they belong to `SYS-SEARCH-LAZY-BOOTSTRAP-OWNERSHIP` / MobileChrome owners and were re-verified in
October); do not read this report as closing them.

## 5. Gestures, panels and playback — summary of what was actually proven

- **Vertical touch scroll**: works (CDP drag, `scrollY` 0 → 664).
- **Horizontal swipe**: no navigation on Gill (not wired; see map). No false "swipe works" claim.
- **Pinch zoom**: works on Gill (`visualViewport.scale` 1 → 5). `meta viewport` has no `maximum-scale` /
  `user-scalable=no` (verified in `BaseLayout.astro`), so pinch is not blocked by policy.
- **Panels**: Gill settings sheet and Nagornaya `#btocPanel` both open/close correctly by touch, lock body scroll
  and respect `Escape` with focus return (settings) / DOM removal (btoc). The Gill sheet's only panel defect is
  §4.2 (landscape first-paint).
- **Play/Pause**: taps are handled (aria-label transition) but `data-state=playing` was never observable with
  three different speech stubs, because `startTts()` resolves an engine via Promise and this sandbox has no
  speech engine and blocks the Vosk wasm host. **NOT_TESTED** — explicitly not a defect claim; the 2026-12-16
  audit reached the same fixture boundary from the other side and reported Play working with its fixtures.
  A real-device or WebKit-with-voices witness is still owed before anyone claims Play broken or fixed.
- **Text selection / long-press**: **NOT_TESTED** for a product reason. CDP `Input.dispatchTouchEvent` drag
  produced no selection on Gill, on Nagornaya, **and on a plain `<p>` page** in this headless shell, while a
  mouse-drag control selected text normally. `touch-action:auto` and `user-select:auto` are computed on the
  paragraph, so there is no CSS evidence of blocking. Only a physical touch device (or a real browser build with
  the touch-selection controller) can settle W57 selection safety; PR #2525's selection-safety work was not
  re-judged here.

## 6. False positives and harness artifacts — recorded so they are not re-filed

1. **Endnote back links (120 census rows).** `.gb-note-endnotes` is a visually-hidden block
   (`position:absolute; width/height:1px; clip:rect(0,0,0,0)`) that becomes `position:static` only on
   `:focus-within` (`src/runtime/note-registry.css:1-20`). The links are keyboard/AT-only by design; their
   layout boxes overflow the clipped container, so `elementFromPoint` correctly reports the covering content.
   Touch "failure" here is the census measuring a hidden element. **Not a defect.**
2. **Links inside closed tooltips** (e.g. the archive.org link, `visibility:hidden` on the `.tooltip` ancestor).
   Same ancestor-visibility blind spot. **Not a defect.**
3. **Nagornaya 0×0 `.nag-sidebar-ember`.** Two elements share the class; the first in DOM order is a 0×0
   duplicate. The real ember is 28×28 in the bottom bar. Probes using `.first()` measured the duplicate.
   **Not a defect** (and matches the 2026-12-16 harness warning).
4. **"Play is dead" readings.** Same family as §5: fixture/engine boundary, not evidence.
5. **Stale `boundingBox()` after `scrollIntoView`.** Several early probe runs measured elements before scrolling
   settled (e.g. a marker at y −49696). All such runs were discarded and re-done with `behavior:'instant'` +
   re-measure (probe3/probe5/probe6). The final numbers in this report come only from the re-done runs.
6. **Census `hitSelf=false` for `.gill-card__cta` / bibliography links** (thin44 rows): the centre hit lands on a
   child element of the link, which my first `hitSelf` test scored as a miss; the re-test (`el.contains(top)`)
   scores these correctly. No occlusion was found in those rows.

## 7. What is still uncovered (honest gaps)

- **WebKit/Safari and Firefox mobile**: not installed, not downloadable in this sandbox. All panel, gesture and
  focus claims are Chromium-only.
- **Physical touch devices**: no device. Pinch, double-tap, long-press, drag-selection and haptics are emulated
  or unproven as noted.
- **Live host**: not used (local production-like build only, as in the 2026-12-16 audit).
- **`/articles/` search first-touch race, MobileChrome wheel-sync lag**: October owners, not re-tested (§4.6).
- **W57 selection safety / annotations (PR #2525, #2583)**: ownership recorded; selection behaviour itself is
  NOT_TESTED in this environment (§5). Do not read this report as a W57 verdict.
- **Reduced-motion / forced-colors on touch**: not exercised this pass (the Nagornaya forced-colors row
  `GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS` remains a separate MASTER owner).
- **320px landscape, 768/820 tablet widths, dynamic viewport (100dvh) under the on-screen keyboard**: keyboard
  shrink was emulated via CDP height change (§2 map); true DVH behaviour under a real keyboard is untested.
- **Contrast**: not re-measured here (owner `GBS-TEXT-CONTRAST-RESIDUAL-BATCH`); dark-theme geometry only.

## 8. Dispositions requested from the maintainer (not applied by this agent)

1. **Extend** `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` closure boundary with the landscape clause
   (§4.2). Do not create a second row for the same sheet.
2. **Promote or park** §4.3 (genealogy initial zoom) and §4.4 («Все» chip) — both are improvements with fresh
   geometry, not hard defects; they belong in `WORK_QUEUE.md` unless the owner decides they are mandatory.
3. **Merge decision on PR #2575** remains with its lane owner; this report only supplies the missing
   resulting-head geometry witness (44×44 / 48×28 / Escape) for the admitted row.
4. **Do not admit** the endnote-back, tooltip-link or Nagornaya-ember patterns (§6) — they are harness artifacts
   with identified mechanisms.

---

## Evidence

- Receipts: `evidence/probe1.jsonl` (census + sheet, 698 lines), `evidence/probe2.jsonl` (hit-grids, gestures,
  panels, playback, keyboard-shrink, text-scaling, first-Tab), `evidence/probe3.jsonl` (redo hit-tests,
  landscape anatomy, playback, genealogy), `evidence/probe4.jsonl` (archive-link anatomy, playback, Nagornaya
  ember, genealogy pinch).
- Harnesses: `evidence/scripts/probe1.mjs` … `probe6.mjs`, `probe2575.mjs` (PR-head geometry check).
  Recipe: Node 22.23.4, `@sparticuz/chromium@153.0.0` + `playwright-core@1.64.1`, `LD_LIBRARY_PATH` at the
  extracted `al2023` libs, hermetic `127.0.0.1` server over `dist`, `isMobile`/`hasTouch`, DSF 2,
  `serviceWorkers:'block'`, external requests aborted.
- Related: `../reverify/2026-12-16-mobile-touch-target-and-speed-rail-audit.md` (admitted defect, Hermenevtika
  badge closure, rail geometry, Nagornaya swipe gap), `../reverify/2026-09-29-current-hidden-mobile-chrome-focus-stops.md`,
  `../reverify/2026-09-30-current-mobile-chrome-reverify.md`, Product `src/runtime/note-registry.css` (endnote
  hidden-until-focus mechanism), Product PRs #2575 (candidate fix, verified here), #2525 / #2583 (W57 ownership,
  not re-judged).
