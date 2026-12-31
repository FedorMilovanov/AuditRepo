# Closing notes — remaining contracts on #2583 head (2026-12-22, continuation)

Continuation of `REPORT.md` and `FOLLOWUP-MAX-CHANGES.md`. Product `main` is still `c0200e45`; all results
below are against the #2583 head `b9f10dd8` (stacked on #2525 head `7fd57bba`), built locally with Node 22.23.4,
`strangler:build:production-like`, Playwright 1.64.1 with a `PLAYWRIGHT_BROWSERS_PATH` shim onto Chromium 153.

## What was checked in this continuation

| Contract | Source lane | Result |
|---|---|---|
| `reader-w57-annotations-regression-test.mjs` | #2525 (W57 annotations, selection-safety data layer) | **PASS** — W57 selection conversion (quote → marker → underline, same identity/anchor/note, idempotent), Reader W57 notes anchoring/edit/quota/rollback, W39 7/7, W40 6/6, W248. Pure Node, no browser. This is the data-layer half of the W57 selection-safety work; it does **not** prove touch-drag selection on a device (see `REPORT.md` §5). |
| `reader-w126-mobile-icon-spacing-browser-contract.mjs` | #2583 (mobile toolbar icon spacing) | **Chromium half: 143 PASS, 0 FAIL** across 13 viewports (320–1120, light/dark, reduced motion). Stops only at `webkit.launch` — no WebKit executable in this sandbox. |
| `reader-w127-quiz-accordion-browser-contract.mjs` | #2583 (quiz accordion) | **Chromium half: 114 PASS, 0 FAIL**. Same WebKit stop. |

Combined with `FOLLOWUP-MAX-CHANGES.md`: every guard/contract that this sandbox can execute on `b9f10dd8`
passes — `interactive-audit.js`, Hermenevtika regression (97/97), scripture projection, chrome-label focus,
home-CLS, Nagornaya justification (150), standalone-reader layout (184/184), reader-controls-a11y (597/597),
share-copy and print-preflight source contracts, plus the three contracts above. The only unverified surface
remains **WebKit** (and physical touch devices), which is exactly where the red `interactive-audit` check
lives. No new product defect was found in this continuation.

## Status of the audit

- Admitted defect (Gill settings sheet) and landscape finding: confirmed, unchanged on `c0200e45` and on
  #2583 head; candidate fix #2575 verified on its head. Awaiting lane-owner merge decision.
- Genealogy initial-zoom and `/articles/` «Все» chip: proposed improvements, not admitted.
- WebKit verification of #2525/#2583: outstanding, owned by the W57 lane.
- This audit is complete for the Chromium-emulated evidence available in this sandbox. Further work requires
  either a WebKit-capable runner or a physical device.
