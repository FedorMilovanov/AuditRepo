# MAX GB Reader / PR #2583 — exact-head audit and matrix disposition

## Identity

- AuditRepo branch: `arena/e550618b-auditrepo`
- Product current `main`: `c0200e456a509fc445cf3243c86ef641698e2123`
- Product PR: [#2583](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583), Draft/open
- PR head audited: `1fc27564c42e279314e523a20453742cf6a61d4d`
- PR base: `c0200e456a509fc445cf3243c86ef641698e2123`
- Saved MAX checkpoint: `checkpoint/max-gb-reader-2525-2583-20261222` at `5695c98b55e9135238b72a8b04366b366a58f5ff`
- Product owner/Writer lane: PR #2583 stacked on #2525; this AuditRepo work is verification-only and does not edit Product.

## Scope

This audit follows the owner-provided MAX Reader context without treating the local 136-frame gallery or transcript claims as independent acceptance. It checks the exact Product refs, the checkpoint-to-PR delta, the production-like build, source/static guards, and hosted-check state.

The bounded surfaces are:

1. Gill mobile Analytics / speed / Play / Search / Settings / Save composition and real target ownership;
2. W57 series rail at the 1121/1360 boundary;
3. Analytics quiz docking, upward expansion, short-viewport scrolling and final-card reachability;
4. the requested 1× and quiet dark-Play treatment, only as a visual-owner item until a browser witness is available.

## Exact ref readback

The Product API reports PR #2583 head `1fc27564…`, not the saved checkpoint. The final PR head contains the checkpoint's functional work plus a follow-up that restores the full 44px mobile rate target:

- checkpoint `5695c98b…` temporarily used `--rate-width: clamp(24px, 50vw - 184px, 44px)` at 375–460px;
- final head `1fc27564…` removes that clamp and retains `--rate-width: 44px`, with the a11y/play-size contracts requiring approximately 44px.

The exact current Product `main` source already declares a base 44px speed badge, but it still uses the older W57 threshold and older Analytics alignment/quiz composition. The saved checkpoint and final PR are therefore candidate repair evidence, not current-main acceptance.

The reproducible source probe is [`evidence/2026-12-10-reader-max-pr2583-source-probe.cjs`](./evidence/2026-12-10-reader-max-pr2583-source-probe.cjs), with output [`evidence/2026-12-10-reader-max-pr2583-source-probe.json`](./evidence/2026-12-10-reader-max-pr2583-source-probe.json).

## Independent verification performed

### Production-like build at PR head

Read-only Product checkout at `1fc27564…`:

- Node `22.23.4` wrapper used because Product requires `>=22.23.4`;
- `strangler:build:production-like`: PASS;
- Astro check: `0 errors`, `0 warnings`, `7 non-blocking hints`;
- 115 pages built;
- 1,087 legacy files copied into the production-like dist;
- Reader generator reported 74 Reader heads and 13 verified assets;
- cache-bust, relation projection, metadata projection, heading hygiene and Pastor guards completed without an error.

This proves the candidate composes and builds. It is not live-release or owner visual acceptance.

### Source/static guards at PR head

The following Product-owned checks passed in the exact read-only checkout:

- Gill canonical chrome ownership guard;
- W57 annotation/selection regression (`W57`, W39, W40 and W248 assertions);
- series-reader facade (`46 consumers`, strict fragment audit `69 pages / 1,257 targets`);
- Gill series data consistency;
- workflow policy check.

The source probe confirms that the candidate contains the intended mechanisms:

- bounded W57 desktop rail at `min-width:1121px`;
- quiz and research-card scrollport separation with a bounded upward drawer and final-card browser assertions;
- final 44px rate target plus corresponding contract minima;
- lining/tabular rate figures and dark selected-rate styling.

### Browser boundary

Local browser contracts were attempted against the exact PR-head production-like dist:

- `reader-controls-a11y-browser-contract.mjs`;
- `reader-play-size-consistency-browser-contract.cjs`;
- `reader-w127-quiz-accordion-browser-contract.mjs`.

All three stopped before execution because the Playwright Chromium executable is absent from the sandbox. No local browser result is claimed.

At the latest API readback for PR head `1fc27564…`:

- 17 checks were terminal `success`;
- 2 were intentionally `skipped`;
- 4 browser/workflow checks remained `in_progress`.

The hosted checks are supporting Product evidence and remain non-terminal at this audit snapshot. No 136-frame gallery was available in the repository or workspace for independent inspection.

## Disposition

### Accepted as evidence

- MAX's work is preserved on the named checkpoint branch and carried into PR #2583.
- The final PR head is source/build coherent and has meaningful negative assertions for the historical Analytics last-letter tap, W57 threshold, quiz final-card reachability, rate geometry and dark-Play treatment.
- The candidate must not be treated as merged, live, visually accepted or cross-browser accepted while PR #2583 is Draft/open and hosted browser checks are incomplete.

### Not promoted as separate defect rows

No new duplicate rows are created for the current Gill settings-sheet target defect already tracked by `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`. The W57/mobile/quiz findings are carried under one new matrix verification lane because the exact composed candidate and owner acceptance are the unit still awaiting final evidence; individual visual symptoms are not independently accepted here.

The requested 1× alignment and dark-Play appearance remain owner-visual acceptance items, not independently certified fixes.

### Matrix action

Admit `SYS-READER-MAX-PR2583-EXACT-HEAD-ACCEPTANCE` as a bounded verification lane. Closure requires:

1. terminal hosted checks on the exact final PR head and the resulting Product tree;
2. browser evidence at 1121, 1280, 1359, 1360, 1366 and 1440 desktop widths, including short height;
3. native mobile evidence at 375, 390, 414 and 430 in light/dark themes;
4. real tap on the last visible Analytics glyph, rate/Play/Search/Settings/Save ownership, no overflow and stable speed choices;
5. open/closed Analytics and short-height quiz evidence proving the final card remains reachable and clickable above the upward drawer;
6. owner visual acceptance of the actual final tree, followed by resulting-main and live identity checks if released.

No Product, Research, MASTER owner lane, telemetry or control PR was modified by this audit. The only AuditRepo matrix change is the verification-lane admission recorded with this report.
