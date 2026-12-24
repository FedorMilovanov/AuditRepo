# FORENSICS-W29 — Source-level answer to «логика в нем уже такая есть», both-engine verification of the regression proposals, and the upgraded consolidated repro harness (38/38, exit 0)

- Title: Wave-29 — where the «открываться вверх» logic actually exists in source; regression-proposal scripts verified on Chromium 153 AND WebKit 27.2; consolidated fix-detector upgraded (self-correction #3 applied to the tool + all wave-28 legs folded in) with a clean canonical 38/38 run
- Date: 2026-12-23
- Agent identity: arena-084415e4 (Arena.ai Agent Mode research/verification agent; AuditRepo branch `arena/084415e4-auditrepo`, PR #737). Product repo `FedorMilovanov/gb-is-my-strength` read-only throughout; no Product writes, no competing PRs, no merges.
- Observed on anchor: Product PR #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (re-verified unchanged this wave; #2525 `7fd57bba`, #2561 `6685a32e`, #2575 `f373e901` also unchanged → the five Reader findings remain confirmed and unfixed); strangler production-like build served locally; Product `main` re-checked at `782b37342e8d74b29e00889e046c4c0148c2371d` (advanced again — delta since `173c0762` is 13 files, all under `audit/arena-cohort/**`, zero intersection with any root-cause file)
- Source commits: audited tree `8c68656e4`; `src/runtime/article-quiz.js:53-204` (inline quiz, 211 lines total); `src/components/article-pilots/gill-series/GillAnalyticsStudy.astro:80-85` (column-reverse upward host); `src/runtime/reader-analytics-study.js:237-257` (`place()` host routing)
- Evidence anchor: this directory — `evidence/w29/forensics-repro-w29.json` (canonical 38/38 run), `evidence/w29/proposals-f{1,2,}-both-engines.json` + `proposals-f5-both-engines.json`, `screenshots/w29/` (11 PNG, zero byte-duplicates against the whole package tree), predecessor `FORENSICS-W28-OWNER-QUOTES.md`
- Artifact: `projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-23/FORENSICS-W29-SOURCE-ANSWER-AND-HARNESS-UPGRADE.md`

## 1. State re-verification («Проверяй только актуальные HEAD»)

PR #2583 head still `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (updated timestamp 2026-12-23T16:33Z, comments only) — **all five findings remain confirmed, unfixed**; #2525/#2561/#2575 unchanged. Product `main` moved `566ef39e → 782b3734`; the full delta since `173c0762` is 13 files exclusively under `audit/arena-cohort/2026-12-05/**` (the other auditor's A07/W37 packages) — grep over all nine root-cause file names returns **zero intersections** → wave-26/27/28 conclusions stand verbatim. No new open PR touching the five surfaces appeared since wave-28.

## 2. Owner quote «должно быть внизу и открываться вверх (логика в нем уже такая есть)» — the exact source map (what exists, where, and what does NOT exist)

The owner's parenthetical «логика в нем уже такая есть» is **true for exactly one host and absent for the other** — proven by full source read at `8c68656e4`:

**A. Where the upward logic EXISTS — only in the Analytics-study host on series routes, desktop only.**
`src/components/article-pilots/gill-series/GillAnalyticsStudy.astro:80-85` — the CSS comment states the design intent verbatim: *«The quiz and the card scroller are flex siblings. Native details keeps the summary last visually and grows upward by the actual content height»*, implemented as `@media(min-width:1121px){ #npUniversalDemo.np-u-argon #npUResearch > #gbAnalyticsStudy:not([hidden]){ display:flex; flex-direction:column-reverse; … } }`. Three gates therefore bound the upward behavior: (1) host must sit inside `#npUResearch` (the right research column), (2) viewport must be **≥1121px** — the rule does not exist below that, (3) placement into that host is done by `place()` in `src/runtime/reader-analytics-study.js:237-257` only when `researchVisible().w57` is true — `desktop && body.np-w57-ready && right column not hidden && width>120`. This is precisely the F3 measurement (expanded right column → opens upward in view; DEFAULT state hides the right column → quiz opens downward past the fold). **«Открывается вверх» is a desktop, expanded-right-column-only behavior today.**

**B. Where the logic does NOT exist — the inline quiz on a standalone article «вне серии».** `src/runtime/article-quiz.js` (211 lines, read in full): `initQuizzes()` (lines ~200-204) carries the W121 comment *«the unified Analytics study owns article+series quiz on series routes. Non-series / excluded pages retain this original inline quiz unchanged»* and returns early when `#gbAnalyticsStudy` exists; `buildQuiz()` (lines 53-73) creates `launch` («Начать проверку») then `panel` and does `placeholder.replaceChildren(launch, panel)` — the panel sits AFTER the launch in the flow; the click handler (lines ~188-193) does `launch.hidden = true; panel.hidden = false; renderQuestion(); panel.scrollIntoView({ block: 'nearest', behavior: 'instant' })`. **There is no direction/placement logic anywhere in the file**: no available-space measurement, no upward branch, no place() equivalent. Worse for the requirement: because the launch button is *hidden* on click, it **collapses out of the flow and the panel takes its exact place** (measured wave-29: panel doc-top 23567.8 = launch doc-top 23567.8; panel then extends ~400px downward). The single scroll call (`block:'nearest'`) merely reveals the already-downward panel. This deterministically produces the wave-28 measurement (downward in place, 8/8 legs, all viewports, both engines).

**Conclusion handed to the owner:** the quote's logic «уже такая есть» exists **only** as `column-reverse` in the `#gbAnalyticsStudy`/`#npUResearch` host at ≥1121px with the right column expanded. On «статья вне серии» the inline quiz (`article-quiz.js`) has no such logic at all — implementing the requirement there is new work in that file (owner/lane decision; per the standing rules no Product code is written by this agent), and the same applies to the study host below 1121px where the upward rule does not exist either.

## 3. The three regression-proposal scripts — now verified on BOTH engines (closing the wave-28 gap)

Wave-28 shipped `repro/regression-proposals/` verified on Chromium only. Wave-29 re-ran all three with WebKit 27.2 enabled (same served `8c68656e4` build; receipts `evidence/w29/proposals-f{1,2,}-both-engines.json`, `proposals-f5-both-engines.json`):

- `f1-rate-visibility-and-taphit.mjs`: **6/6 legs defect-present (exit 1) — WebKit numerically identical to Chromium**: visible rates 1/6 @320, 3/6 @375 and @390, clipped+masked rail everywhere, visible-chip taps select correctly on both engines (`badTaps:[]`).
- `f2-quiz-bottomedge-taphit.mjs`: **6/6 legs defect-present (exit 1), both engines identical**: summary in view at the bottom edge, hit owner `mobile-btoc-section` (390×600, 375×667) / bar SVG (320×568), real tap → `scrollY:0`, `quizOpen:false` in every leg.
- `f5-keyboard-visible-focus.mjs`: **4/4 legs fail on the real defects only (exit 1)** — `c1` Enter-on-badge → focus stays on badge (4/4), `c2` End-key measurement consequently unreachable; and notably **`c3` visible-indicator assertion (ring OR glow OR tint, settled 350ms) passes for BOTH `.heading-anchor` and `.gterm` in all 4 legs — both engines, both themes** — an independent tool-level confirmation of self-correction #3: the corrected assertion does not false-fail on the by-design indicators and fails only where a real defect exists.

The scripts are therefore hand-off-ready for the owning lane: same command, both engines, exit 1 = defect present at `8c68656e4`, exit 0 becomes the acceptance check after a fix.

## 4. Consolidated fix-detector upgraded — and it found four bugs in my own new legs (all fixed, canonical 38/38)

Per the standing directive (improve own audit tools when it saves later checks), `repro/reader-findings-repro.mjs` was upgraded and re-run end-to-end:

1. **Self-correction #3 applied to the tool itself.** The wave-26/27 F5 leg measured the withdrawn claim (`outline-style:none` ⇒ «invisible») — a check that would false-positive forever, because the outline is none BY DESIGN. Replaced with the settled (350ms after each Tab) visible-indicator measurement — `visibleIndicator = ring OR glow OR tint` — and the flags renamed: `reproducedInvisibleFocus` → `reproducedClippedFocusOffscreen` (the real clipped-chip defect), `reproducedInvisibleGtermFocus/AnchorFocus` → `visibleGtermFocusIndicator/visibleAnchorFocusIndicator`, with the F5 verdict now requiring the visible indicators to be TRUE (a regression to genuinely invisible focus would now also be caught).
2. **All wave-28 measurement legs folded into the one harness**: F1 small screens 320×568/360×640 (visible-rate counts + off-screen tap at 320), F2 small screens 320×568/360×640 (hardened manual scroll), F3 inline-quiz direction on kod-da-vinchi at 1366×768 + 390×600.
3. **Four bugs of my own new legs were found by running them and fixed before shipping** (documented here for honesty):
   - F2 small screens: `reproducedCovered` only accepted a hit inside `.mobile-btoc-section`, but at 320/360 the top node is the bar's own SVG → added `hitIsBar` + the «swallowed tap» outcome as an equally documented F2 form;
   - F3 inline: viewport-rect comparison of panel-vs-launch broke because `buildQuiz` hides the launch on click and it **collapses out of the flow** (the panel takes its exact doc position) → the direction assert now uses **document coordinates** and the correct baseline: panel starts at the launch's former doc top (within 6px) and its doc bottom extends ≥100px below the launch's former doc bottom;
   - F5 WebKit dark flake: after the ArrowRight→BODY defect, the first Shift+Tab occasionally lands on the menu trigger instead of the active chip → reopen+Shift+Tab now retries up to 3× (the canonical run shows WebKit dark needed exactly 2 attempts — the retry handled it);
   - F5 focus-indicator walk ran at the mobile viewport where `.heading-anchor` is `display:none` by design → moved to a fresh desktop 1366×900 context (matching the wave-28 evidence), with the mobile context closed first (a double-close of the wrong context was also caught and fixed).
4. **Canonical result** (`evidence/w29/forensics-repro-w29.json`, both engines, engine versions recorded in the receipt): **F1 8/8, F2 8/8, F3 6/6, F4 12/12, F5 4/4 — 38/38 legs reproduced as documented, exit 0** — and the F5 legs now positively assert `visibleGtermFocusIndicator:true` AND `visibleAnchorFocusIndicator:true` in all four legs (both engines, both themes). 40 screenshots produced; the 11 that are new scenes (small screens + inline quiz) are curated into `screenshots/w29/`, md5-checked against the entire package tree (one byte-identical duplicate of a wave-28 shot was found and removed — admission-gate compliance).

## 5. Limits (honest)

- Headless Chromium 153.0.8010.0 and WebKit 27.2 (WPE, software Mesa) only. Owner visual/product decisions (quiz direction requirement on non-series articles; soft glow vs 2px ring) remain the owner's.
- The canonical receipt's F3 kak-hranit-serdce leg still records «quiz summary not found on this route» — consistent with wave-27 and itself a documented fact: the Analytics-study quiz exists only on the series route; standalone articles carry the inline quiz instead.
- The two harness runs before the fixes (final/final2/final3 under /tmp) are kept locally but are NOT part of the package; only the canonical run is admitted.

## 6. Artifact inventory (this wave)

- `FORENSICS-W29-SOURCE-ANSWER-AND-HARNESS-UPGRADE.md` — this report.
- `evidence/w29/forensics-repro-w29.json` — canonical upgraded-harness run, 38/38, exit 0, both engines.
- `evidence/w29/proposals-f1-both-engines.json`, `proposals-f2-both-engines.json`, `proposals-f5-both-engines.json` — the three owner-graftable regression scripts verified on Chromium + WebKit.
- `screenshots/w29/` — 11 PNG (new scenes only; zero byte-duplicates against the whole tree).
- `repro/reader-findings-repro.mjs` — upgraded in place (self-correction #3 + wave-28 legs + hardened scrolling/retry logic); usage unchanged.
- Matrix: dated 2026-12-23 wave-29 admission note + in-place F3-row source-map update + F5-row tool update; active-work-unit count unchanged (48).
