# W61 follow-up review — 2026-12-01

## Anchor and scope

- Product build under review: `b3b054c3126a1f15f3a4107764127584c44932c0` (local production-like `dist`).
- AuditRepo work stays on `arena/d56864b7-auditrepo`; no Product source was changed.
- Evidence is local-build/source-comparison evidence, not deployed-site verification, device testing, or visual sign-off.

## Source-to-rendered reconciliation

The 39-table / 17-route census still has its original automated matcher counts: 31 exact static matches, two dynamic candidates, and six unmatched (four MDX, G3 annual finance, and the bundled Russian Baptism app). I completed source-aware checks of all eight outstanding entries. All eight passed cell text/order, header text, and applicable cell-tag checks; together with the 31 automatic matches, **all 39 census tables are now reconciled to their source or adopted data**.

Manual checks covered:

- Four pipe-syntax MDX tables in the two Enoch articles: 7, 8, 9, and 21 body rows.
- G3 annual finance: all seven 2019–2025 rows match adopted `G3-PUB-017` values and renderer formatting.
- G3 expense waterfall: all four rendered rows match caller inputs and the finance model (`+817,283`, `+246,511`, `−1,994`, total `+1,061,800`).
- Nagornaya ch. 1 observation matrix: all four caller-provided rows match the rendered table.
- Russian Baptism `/_app/`: all five rows match `reconciled-app/src/components/Comparison.tsx`; the bundled React table was read from its hydrated DOM in Chromium.

See `table-source-output-check.json`, `table-source-output-manual-check.json`, and the reproducible `table-source-output-manual-check.mjs`. Source/output equality is not a factual or editorial review.

## Gill responsive, no-JS, print, and font-scale rerun

The corrected Gill harness passed `node --check` and ran at `2026-12-01T17:16:05.648Z` against the anchored Product SHA: 16 viewport/theme cases, seven tables and 25 headings each, eight images with alt text and no failed local images, no page errors, local HTTP failures, local request failures, or root horizontal overflow. External Yandex analytics requests were blocked by the harness.

- No-JS, 390×844: status 200; seven tables with body-row counts `[8,5,6,3,3,4,5]`; bodies match the JS run; main and summary body are visible; no root overflow.
- Chromium A4 PDF: 29 pages, 8,071,298 bytes, seven tables in print layout, and all 117 extracted header/body cell checks pass after case-folding and whitespace normalization. Extraction confirms text presence, not visual pagination quality.
- Actual settings-sheet test: five A+ clicks reach 1.25; the sheet is closed before layout measurements. Article/prose grows 16→20px at 320/390 and 18→22.5px at 1440. All seven tables' sampled body-cell sizes do not change (14px at 320; 14.43px at 390; mixed 13/14px at 1440); summary text remains 14px. Root overflow remains false. Whether Reader A+ is intended to scale these fixed-size summary/table components is an open product-policy question, not yet classified as a defect.
- The four reported 320px “outside viewport” elements in each theme are header-cell boxes in the intentionally screenreader-clipped table `<thead>` (`1px × 1px`, `clip-path: inset(50%)`). The refined probe records four geometric boxes, all four clipped, **zero visible out-of-viewport elements**, and no root overflow. The mobile stacked-table screenshot confirms the visible cards stay within the viewport.

Full run and captures: `gill-context-premium-review.json` and `screenshots/gill-whole-page/`.

## Lot visual finding

At 320×568, `screenshots/lot-i-sodom-320x568-table-1.png` shows a tofu box in **“Бен-Амми → Аммон”**. The source uses U+2192 (`→`). The local Source Sans 3 and Lora font subsets do not contain that code point; the bundled Latin font ranges include U+2191 and U+2193 but omit U+2192. This confirms the missing-glyph rendering in the current Chromium environment; supporting cmap and `unicode-range` evidence is in `lot-arrow-glyph-check.json`. A different OS fallback could behave differently; deployed/physical-device verification and a Product-side correction remain open.

## Table accessibility and contained-scroll wave

A new local axe-core 4.14.1 run covered all 39 tables / 17 routes at 390px and 1440px in light and dark (68/68 route-theme-viewport cases complete). It reported 12 unique `scrollable-region-focusable` mobile targets: nine Library table elements plus three Reader-owned Nagornaya wrappers. The corrected mapper associates wrapper findings to the table they contain. There were no local page errors, HTTP/request failures, or root overflow.

Manual Chromium 153 checks at 390×844 inserted a temporary keyboard sentinel before each target, then sent Tab and ArrowRight. All 12 axe targets and two more un-tabstopped ancestors from the census were reached and horizontally scrolled (14/14). Thus the axe finding was not reproduced as a keyboard failure in this Chromium build; Safari/browser-specific behavior is still untested and must remain open. The five overflow ancestors with no explicit `tabindex` are now individually identified; the other Nagornaya observation matrix already has a labelled `role="region"` and `tabindex="0"`.

The 30/39 unnamed tables all have a nearby section heading; the 82 unscoped header cells are in flat, single-row headers. They remain naming/scope consistency leads, not automatic failures. Two Lot tables have eight data-label cells with two distinct short-label/header mismatches. In Chromium's 390px accessibility tree, the hidden `<thead>` contributes no column-header roles, while generated `data-label` strings appear in body-cell names; cross-browser AT review remains necessary. Targeted visual samples now include Gill part 2/3/reference and heart tables at mobile, one Gill table at 1440px, light/dark Gill and Nagornaya captures, plus G3 and Lot. Screenshots are a sample, not a 39-table pass.

Full findings, affected routes, measured overflow ranges, visual notes, and limits: `table-accessibility-review.md`; reproducible runners/evidence: `table-accessibility-axe-audit.mjs/.json`, `table-accessibility-manual-probe.mjs/.json`, and `table-scroll-visual-review.mjs/.json` with `screenshots/table-scroll-review/`.

## Remaining audit work / boundaries

- Continue real assistive-technology and cross-browser review, especially Safari keyboard access and mobile screen-reader table navigation. The automated Chromium probe is not a screen-reader pass.
- Keep contained table/ancestor overflow separate from document-root overflow. At 390px, counts are 10 tables with own overflow (nine without explicit `tabindex`) and six overflowing ancestors (five without explicit `tabindex`); document-root overflow remains false. Keep Library findings separate from Reader ownership.
- 455 axe table contrast nodes remain incomplete/manual-review items, not confirmed contrast failures. A separate G3 page-level `label-content-name-mismatch` rule did not map to a table and remains outside this table wave.
- Decide whether A+ scaling should include summary and table text, then test at the supported scale and browser zoom separately.
- Resolve the Lot arrow glyph using an explicit supported glyph/fallback or copy change, then verify across target browsers/devices.
- Live deployed-page inspection remains undone; successful Pages metadata reported the same Product SHA but is not a live-content witness.
- Preserve Reader ownership for Nagornaya and News/G3. No Product changes or sign-off were made; this intake preserves AuditRepo evidence only.
