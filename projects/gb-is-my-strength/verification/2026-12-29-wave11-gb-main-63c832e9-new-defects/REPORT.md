# Wave 11 New Current-Main Defect Admissions — `gb-is-my-strength` (`main@63c832e9`)

- **Date**: 2026-12-29
- **Product anchor**: `FedorMilovanov/gb-is-my-strength` `main@63c832e926de6eacf8ea929f5be7c4dacd225cb5` (`PR #2616`)
- **Automated reproducer & witness**: `audit_wave11_gb_bugs.mjs` → `evidence/wave11-gb-new-defects.json`

## Three newly verified direct defects on `main@63c832e9`

1. **`GBS-SKIP-LINK-TARGET-FOCUS-OMITTED`**:
   - Unlike the closed `GBS-BASELAYOUT-MISSING-SKIP-LINK` (`BaseLayout.astro:191`, which has `id="main-content" tabindex="-1"`), `32` `.astro` files emit `.skip-link` links targeting `#main-content` or `#content`, while **`83` target elements (`<main>`/`<div>` with `id="main-content"`/`"content"`) omit `tabindex="-1"`** (only `10` targets carry `tabindex`), including **`src/components/home/HomeMain.astro:23`** (`<main id="main-content" data-pagefind-body>`), `AboutPageChrome.astro:231`, `SeriesReaderChrome.astro`, `HermenevtikaBody.astro`, `KodDaVinchiMainShell.astro`, all six `Gill*MainShell.astro`, `BaptistyRossii*Body.astro`, `Nagornaya*MainShell.astro`, `AntisovetovBody.astro`, and `KrajneBody.astro`, with `0` client-side JS skip-link focus handlers in `js/`.
   - Open remediation candidate: `PR #2626`.

2. **`GBS-MAP-ENGINE-HOLD-ZOOM-AND-PROGRESS-INTERVAL-LEAK`**:
   - Reproduced directly on shipped `karty/_engine/map-engine.js` (`v0.61.0` @`63c832e9`) in Node VM:
     - `progressInterval` (`:4044`) starts a `150ms` `setInterval` outside `_timers`, cleared only by an untracked `setTimeout(..., 800)` (`:4051`).
     - `startZoomRepeat(dir)` (`:1808-1812`) starts `zoomRepeatTimer = setInterval(() => zoomOnce(dir), 120)` outside `_timers`, bound only to `mousedown/mouseup/mouseleave/touchstart/touchend` (`:1816-1820`), omitting `touchcancel`, `pointercancel`, `blur`, and `visibilitychange`.
     - `instance.destroy()` (`:4165-4176`) calls `stopTour()` and `_cleanupAll()`, leaving **both `150ms` and `120ms` intervals alive after `touchcancel` and after `destroy()`** (`leakedProgressInterval150msAfterDestroy: true`, `leakedZoomRepeat120msAfterTouchCancel: true`, `leakedZoomRepeat120msAfterDestroy: true`, `zoomTickExecutedAfterDestroy: true`).
   - Open remediation candidate: `PR #2627`.

3. **`GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY`**:
   - Reproduced directly on shipped `js/glossary.js` (`@63c832e9`) in Node VM:
     - When `fetch("/data/glossary.json")` rejects on initial page load (`js/glossary.js:6,12`), `load()` clears `R.promise = null` and `.catch(function(){})` silently swallows the failure (`hasDict: false`).
     - `js/glossary.js` registers **`0` `window.online` listeners and `0` `document.visibilitychange` listeners** (only `gb:quiz-rendered` on `document`), so dispatching `online` after network recovery triggers **`autoRetriedOnOnline: false`**, leaving all article terms permanently unhydrated unless manually invoked.
   - Open remediation candidate: `PR #2619`.
