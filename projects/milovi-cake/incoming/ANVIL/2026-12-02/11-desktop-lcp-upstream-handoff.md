# 11 — Handoff note: Chromium paint-timing investigation recipe for the desktop-LCP phenomenon (`03`)

Class: **handoff / research recipe** (no new evidence; consolidates `03` batteries for an
upstream-or-owner lane). Anchor: Product `main@c02678ae…`, Chromium 153.0.8010.0. Re-pinned at the
new live head `025b9b2` (perf commit reworking scroll/dock JS; release.json moved 2026-12-02
evening): the phenomenon reproduces unchanged — desktop hero IMG painted but never an LCP
candidate (`raw/anvil-lcp-repin-025b9b2.json`), so the handoff below targets the current
production head as well.

## Phenomenon in one paragraph

On `/` at desktop widths the hero `<img>` (`img/head_desktop.avif` via `<picture>`, 1440×900,
opacity 1, painted, in viewport, screenshot-verified) is **never reported as an LCP candidate**
by a buffered `largest-contentful-paint` PerformanceObserver, in both consent states; LCP settles
on the consent dialog text (fresh profile) or `h1.hero-title` (stored choice). Mobile is unaffected
(the eager poster is the LCP element). Impact: desktop LCP telemetry is blind to the heaviest
desktop paint; no user-facing defect demonstrated.

## What audit-level bisection already excluded (evidence in `03` + raw batteries)

element/file health (transplants T1/T4/T5), position independence (T2/T3/T5/T6), `loading` attr
(A/B), `<picture>`/`<source>` chain (plain-img copy), site JS (route-blocked), consent overlay,
opacity/transform/animation/will-change/contain/`::after`/z-index/overflow/isolation (14 overrides
+ 5 combos), `.hero` property set (7-variant wrap matrix), page context (4 removals), single-sheet
removals (confounded, demoted), exotic author rules (CDP matched-styles dump).

## Recipe for the next investigator (upstream Blink / owner tooling)

1. Reproduce minimal: serve Product source statically; headless Chromium ≥153; 1440×900; seed
   `localStorage['milovi_analytics_consent_v1']='denied'`; register buffered LCP observer before
   load; observe HEADER→H1 only. Control: same observer on `/meringue-roll/` shows the AVIF hero
   as candidate (pipeline healthy).
2. Trace paint timing: run with
   `--enable-logging=stderr --vmodule="paint_timing*=2,largest_contentful_paint*=2"` and/or
   a DevTools trace with `disabled-by-default-blink.debug.paint` + `loading` categories; look for
   the hero image's first paint record and whether `LargestContentfulPaintProbe` receives it
   (`NotifyImagePaint` path) or drops it at the visibility/occlusion check.
3. Suspect paths in Blink (as of 153): `largest_contentful_paint_probe.cc` image-paint handling
   (visibility rect vs. clipped/contained ancestors), `paint_timing.cc` first-meaningful-paint
   interaction with composited layers, and `content-visibility`/`contain` intersection logic —
   the hero container carries `contain: layout style` while the section carries
   `overflow:hidden; z-index:1; transition:opacity`, a combination the minimal matrices show is
   *necessary in full* but not sufficient piecewise.
4. Cross-check builds: Chrome stable/beta/canary headless + headed; if the candidate appears in
   any build, bisect Chromium versions (crbug search: "LCP image candidate missing contain
   overflow"); if in none, file a crbug with this package's raw batteries attached.
5. Product-side guardrail meanwhile: any desktop LCP SLO must state that Chromium desktop LCP
   measures text/H1 on `/`, or use element-timing (`element` PerformanceObserver with
   `elementtiming` attribute on the hero img) as the desktop hero metric instead.

## Second reproduction of the family (different codebase, same browser build)

Wave 8 (`12` S5, `raw/anvil-school-lab-probes.json`) found a sibling symptom in Milovi School
(Astro/React/Tailwind — completely unrelated stack): on `/canon/` mobile, the hero title span
(`.luxury-color-text`, enter-up CSS animation, composited) is pixel-proven visibly painted by
700–1200 ms, yet Chromium 153 emits its LCP entry **only** at the 3000 ms fail-safe repaint
(constant 3048–3132 ms across CPU×1/×4 and font states). Non-animated text (article H1, 244 ms)
and image paints (desktop hero SECTION, 344 ms) register normally. So in this browser build:
animated/composited content can paint without emitting LCP candidates until a later main-thread
repaint — the same registration-gap family as the Cake hero IMG (which never emits at all).
Two independent apps, two element types (IMG vs animated text SPAN), one browser build: this
materially strengthens a crbug filing (item 4 above) and suggests the probe path to instrument
first is the paint-record → `LargestContentfulPaintProbe` hand-off for composited/animated
content, not only the image visibility/occlusion check.

**Armed-emulation control (probe 8):** with the School failsafe disarmed via init-script
(`__miloviRevealArmed=true`, product untouched), the animated title's LCP entry never appears at
all over 7 s — identical signature to the Cake hero IMG (never-emitted), while the unanimated
control elements on both sites register normally. The minimal cross-project repro set is now:
(1) Cake `/` desktop hero IMG in `contain`/`overflow` context — never emitted; (2) School
`/canon/` mobile animated gradient SPAN — emitted only upon a later main-thread repaint
(here triggered by the 3 s `html.js` strip); (3) both sites' unanimated text/images — emitted
on time. Same Chromium 153.0.8010.0 headless-shell build throughout.

## Boundary

No product change proposed; no MASTER/WORK_QUEUE edit by ANVIL; this note exists so the phenomenon
does not stall in audit-lane limbo and can be picked up with zero re-discovery cost.
