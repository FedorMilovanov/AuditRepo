# W61 table accessibility and contained-scroll review — 2026-12-01

## Anchor and status

- Product build: `b3b054c3126a1f15f3a4107764127584c44932c0` (`/tmp/gb-is-my-strength/dist`).
- Source/output baseline: 39 tables on 17 routes; all 39 reconciled to source/adopted data in `table-source-output-check.json` and `table-source-output-manual-check.json`.
- AuditRepo branch: `arena/d56864b7-auditrepo`. This package is evidence-only: no Product source was edited or signed off.
- This is local build evidence. Live deployment, Safari, physical devices, and assistive-technology testing remain open.

## Automated run

`table-accessibility-axe-audit.mjs` ran axe-core 4.14.1 over the main content on all 17 routes at 390×844 and 1440×900, in light and dark (68/68 cases complete), using Playwright 1.64.1 / Chromium 153.0.8010.0. External requests were blocked. There were no local page errors, HTTP errors, request failures, or document-root horizontal overflow.

Axe reported the serious `scrollable-region-focusable` rule on 12 unique mobile targets (24 observations across the two 390px themes): nine horizontally overflowing table elements and three reader-owned scroll wrappers. The rule is tagged for WCAG keyboard access; axe's own description specifically calls out browser behavior in Safari. The raw rule hits are recorded in `table-accessibility-axe-audit.json`.

### Browser-specific keyboard follow-up

`table-accessibility-manual-probe.mjs` then isolated the twelve axe targets and the two additional un-tabstopped ancestor scroll regions found by the census. It put a temporary, transparent focus sentinel immediately before each target, sent an actual Tab, then three ArrowRight keypresses, and restored the original scroll offsets. At 390×844 in Chromium 153:

- **14/14** scroll regions received sequential keyboard focus.
- **14/14** moved horizontally with ArrowRight.
- All had no explicit `tabindex` attribute and no focusable descendants; Chromium's native scroll-container tab behavior supplied the focus stop in this run.
- The two extra census-only regions were Nagornaya ch. 1 table 3 and Nagornaya ch. 3 table 0. Axe did not target them, but their ancestor wrappers also scroll and have no explicit tab stop.

This means the axe result was **not reproduced as a keyboard failure in the tested Chromium build**. It is not enough to waive the finding: browser behavior may differ, particularly in Safari. Keep it as a browser-compatibility review item until a Safari/macOS keyboard pass (and an iOS/VoiceOver check if in the supported matrix) is available. The detailed interaction results are in `table-accessibility-manual-probe.json`.

#### Affected routes and measured horizontal ranges

**Library-owned table elements flagged by axe** (indices are zero-based within each route):

| Route | Table | Header row | Horizontal overflow at 390px |
|---|---:|---|---:|
| `/articles/dzhon-gill-chast-2-uchenyi/` | 0 | Источник · Содержание · Использование Гиллом | 157px |
| `/articles/dzhon-gill-chast-2-uchenyi/` | 2 | Книга · Содержание · Страниц (прибл.) | 75px |
| `/articles/dzhon-gill-chast-3-nasledie/` | 0 | Исследователь · Позиция · Суть аргумента | 176px |
| `/articles/dzhon-gill-spravochnik/` | 0 | Дата · Событие · Почему важно | 104px |
| `/articles/dzhon-gill-spravochnik/` | 1 | Год · Труд · Значение | 129px |
| `/articles/dzhon-gill-spravochnik/` | 2 | Часть · Книги · Карта содержания | 32px |
| `/articles/dzhon-gill-spravochnik/` | 3 | Имя · Связь с Гиллом · Почему важно | 127px |
| `/articles/dzhon-gill-spravochnik/` | 4 | Тема · Опасность упрощения · Как читать точнее | 192px |
| `/articles/myslennaya-zhizn-serdca/` | 0 | Признак · Здоровая медитация · Нездоровое самокопание | 30px |

**Reader-owned contained-scroll wrappers flagged by axe:** `/nagornaya/chast-1/` tables 0 and 2 (26px each), and `/nagornaya/chast-4/` table 0 (78px). Two more Reader-owned ancestors without explicit tab stops were manually checked but not flagged by axe: `/nagornaya/chast-1/` table 3 (26px) and `/nagornaya/chast-3/` table 0 (26px). Keep these Reader items separate from the Library-owned Gill/heart tables. The remaining overflowing Nagornaya ch. 1 matrix wrapper already has `role="region"`, an accessible label, and `tabindex="0"`.

Census counts at 390×844: 10 tables with their own horizontal overflow (nine without explicit `tabindex`); six overflowing table ancestors (five without explicit `tabindex`). These are contained-scroll measurements, not root overflow.

## Names and header scope — review leads, not confirmed failures

- **30/39** tables have no `<caption>`, `aria-label`, or `aria-labelledby`. The census recorded a nearby preceding section heading for every one of these 30. A nearby heading provides useful visual/document context but does not formally name the table. No failure was inferred from absence alone; consider a concise caption only where a table needs independent identification and it would not merely duplicate the heading.
- **82 `<th>` cells across 30 tables** have no explicit `scope`. All 82 are in a single, flat `<thead>` header row; the reviewed tables have no multi-row header groups or `rowspan`/`colspan` structure. The two G3 finance tables use body row headers and explicit scope. Axe reported no table-header association violation in this run. For these simple tables, missing explicit `scope` is an authoring-consistency/robustness lead, not a confirmed conformance failure; explicit `scope="col"` remains a reasonable consistency improvement.
- The two Lot tables have explicit names and scoped column headers. The 39/39 source reconciliation establishes table content equality only; it is not editorial/factual sign-off.

## Lot data-label mismatches and mobile accessibility tree

The 390px census records eight affected body cells across two Lot comparison tables, arising from two label/header pairs:

1. `Втор 2 / 23` versus `Второзаконие 2 и 23` — an abbreviated but recognizable citation.
2. `Можно` / `Нельзя` versus `Что можно утверждать` / `Чего нельзя утверждать автоматически` — polarity is retained, but the short labels omit the longer qualifiers.

In the 390px Chromium DOM, `.compare-table thead` is `display:none`; the body is stacked and the visible labels are generated from `data-label`. The Chromium accessibility tree exposes **zero `columnheader` roles** for these two tables, while the generated label strings appear in each affected cell's accessible name (for example, “МОЖНО …” and “ВТОР 2 / 23 …”). That is useful evidence about this Chromium build, not proof of equivalent behavior in every screen reader/browser. Preserve the mobile header-association question for manual AT review; the shortened Lot labels are an editorial clarity check, not an automatic failure.

Probe details: `table-accessibility-manual-probe.json`.

## Sampled visual review

Reviewed saved local screenshots (not a full 39-table visual pass):

- Gill context cards at 320px/390px remain readable in light and dark; the 1440px table is a readable three-column layout. Captures: `screenshots/gill-context-320x568-table-2.png`, `screenshots/gill-context-390x844-table-2.png`, `screenshots/gill-context-1440x900-table-2.png`, and `screenshots-dark/gill-context-dark-390x844-table-2.png`.
- Gill part 2/3 and Gill reference tables are visibly wider than a 390px content column; the first mobile frame shows two columns or a sliver of the next, with the rest available by horizontal pan. The same Gill part 2 table fits all three columns at 1440px. Light/dark samples are in `screenshots/table-scroll-review/` (eight case metadata records are in `table-scroll-visual-review.json`).
- The heart table's 30px 390px overflow clips a small portion of the last column at the initial scroll position; it remains a contained scroller. No root overflow was observed.
- Nagornaya ch. 1 and ch. 4 captures show the third column cut at the right edge inside their horizontal wrappers; this is contained scrolling, not document-root overflow. Ch. 1 was also sampled in both themes in `screenshots/nagornaya-chast-1-390x844-table-1.png` and `screenshots-dark/nagornaya-chast-1-dark-390x844-table-1.png`. Targeted ch. 1/ch. 4 wrapper captures are in `screenshots/table-scroll-review/`.
- G3 annual finance at 390px is presented as labeled cards with values visible in the sampled frame: `screenshots/journal-g3-390x844-table-1.png`.
- Lot at 320px still displays a tofu box for `Бен-Амми → Аммон`: `screenshots/lot-i-sodom-320x568-table-1.png`. The prior cmap/CSS evidence remains in `lot-arrow-glyph-check.json`.

These captures do not assess all rows, every table/viewport/theme, full-page visual behavior, zoom, physical-device rendering, print pagination quality, or the deployed site.

## Existing AuditRepo ownership and deduplication

This W61 package does not create a new table-scroll work ID or change MASTER status/arithmetic.

- The keyboard/focus contract for genuinely wide tables is already owned by `SYS-READING-TABLE-KEYBOARD-SCROLL` (`projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md`; admitted from older Product anchors and still `ACTIVE-NARROWED`). This run adds a **current-anchor (`b3b054c3126a1f15f3a4107764127584c44932c0`) corroborating recheck**, not closure: axe logged 12 unique mobile targets (nine Library tables and three Reader-owned Nagornaya wrappers; 24 light/dark observations). The 14-target follow-up used a temporary sentinel immediately before each region; it proves those targets accepted Tab and ArrowRight in that Chromium context, but not natural page-start Tab/Shift+Tab reachability, visible focus/name, conditional stops, Home/End, WebKit/Safari, or assistive-technology behavior. It therefore neither contradicts nor satisfies the existing owner’s closure contract.
- The current screenshots of Gill Historical Context (stacked prose cards at 390px and a three-column table at 1440px) are limited, local-build evidence relevant to the separate `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION` / [AuditRepo #577](https://github.com/FedorMilovanov/AuditRepo/issues/577) lane. They do not establish whole-page/sitewide completion or owner sign-off, and this presentation claim is not the keyboard-scroll claim above.
- Keep the Nagornaya wrappers with their Reader owner; do not reassign them to the Library table lane. The separate `/journal/dossiers/g3/` page-level `label-content-name-mismatch` is outside these table findings and remains in its News/G3 lane.

## Other axe output and remaining work

- Axe marked 455 table-related color-contrast nodes as **incomplete/manual-review-needed**, not violations. No manual contrast measurement was part of this wave.
- The only other page-level violation rule was `label-content-name-mismatch` on `/journal/dossiers/g3/`; its targets did not map to or wrap a table in this audit and are left outside the W61 table findings.
- The static local build is not the live site. Live verification and Safari/real screen-reader testing remain undone.
- Retain the earlier open W61 items: Reader A+ scaling policy for summary/table text, Lot arrow glyph correction/verification, and visual/print/assistive-technology review. No Product changes or sign-off occurred.
