# Wave 17 Verification Report — `gb-is-my-strength` `main@1577c857` System Lanes & `PR #2634` Review

- **AuditRepo wave:** Wave 17 (`2026-12-30`)
- **Product repo:** `FedorMilovanov/gb-is-my-strength` (read-only)
- **Product `main` SHA:** `1577c857191c0ca705576b20959d66cd4a7c59e0` (`PR #2631`)
- **Open Product PR inspected alongside main:** `PR #2634` (`arena/b7e9221c-gb-is-my-strength` @ `19ee4ad94624de5be28bb6c483b33ea26bfa829d`)
- **Extractor & facts:** `audit_wave17_gb_facts.mjs` → `evidence/wave17-gb-facts.json`

## Summary of Exact-Source Findings at `1577c857`

This wave re-verified four systemic verification lanes in `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md` that were not touched by open `AuditRepo PR #922`:

1. **`SYS-READER-PRINT-EXCLUSION-POLICY-PARITY` (substantially narrowed at source on `1577c857`):**
   - `TeenSeriesCorrectionBoundary.astro:4` and `ApostasySeriesCorrectionBoundary.astro:4` now explicitly carry `data-reader-exclude data-pagefind-ignore data-print-policy="include"`, replacing the prior unannotated state cited from `f63aac01`.
   - `src/runtime/reader-projection.js` (`excluded.getAttribute('data-print-policy') !== 'include'`) and `src/runtime/reader-export.css` (`html body [data-print-policy="exclude"]` + `::details-content`) enforce bidirectional print inclusion/exclusion.
   - `src/runtime/reader-export.css:89-101` collapses `figure.gbs2-hero.gbs2-noimg` (`aspect-ratio: auto; height: auto; min-height: 0; border: 0; overflow: visible;` and `::before, ::after { content: none; }`), closing the source-level empty-box cause described in Wave 52.
   - `src/runtime/print-pagination-geometry.js` (`GEOMETRY_VERSION = 3`) provides paged-media box stabilisation.
   - **Remaining closure boundary:** full-route rendered desktop/mobile print/PDF verification of the `116` zero-geometry canonical nodes (`Diotrophes` quiz / `Antisovetov` FAQ / hero captions / `Lawson`) and a negative `[data-reader-exclude]` fixture without `data-print-policy="include"` on `1577c857+`.

2. **`SYS-TOOLTIP-INTERACTION-OWNER-EXCLUSIVITY` (`VERSION = 23` on `1577c857`):**
   - `src/runtime/article-tooltips.js:1` has evolved from `v20` (`1a67c65c` / `1aff6756`) to **`VERSION = 23`** (`OWNER = 'article-inline-tooltip'`, selector `.gterm, .fn-marker, .bref[data-ref]`), with `0` `_tooltipControllers` references in `js/site-utils.js`.
   - `v23` adds `setTipInert(tip, inert)` (`:262`), an opener `Tab` bridge (`:730-736`), and locked mobile sheet cycling (`:842`), while keeping `document.body.appendChild(tip)` (`:546`).
   - **Remaining closure boundary:** fresh cross-browser (`23` routes × desktop/mobile) full-route Tab traversal re-measure on `v23` (`1577c857+`), replacing the superseded `v20` (`1aff6756`) runtime baseline.

3. **`SYS-STRATEGIC-MAP-DIALOG-FOCUS-ENTRY` (`1577c857` source census):**
   - `AntisovetovBody.astro` now contains **`37`** `.map-trigger` elements (`34` unique `data-tip` values in `[1, 44]`, vs `39` at `cdf994b`).
   - `css/site.css` retains `.fn-marker` with `min-width:0!important;min-height:unset` and `.fn-marker::after { width:44px;height:44px }` (`article-strategic-map.js` = `192` lines).
   - **Remaining closure boundary:** current mobile native-Tab reach and own-box hit geometry verification on `1577c857+`.

4. **`SYS-PRINT-LINKED-CARD-ATOMICITY` (`1577c857` source parity):**
   - `css/site.css` (`40` `.gbs2-next-card` rules incl. `break-inside: avoid-page`), `src/runtime/reader-export.css`, `src/runtime/print-pagination-geometry.js` (`GEOMETRY_VERSION = 3`), and `scripts/print-reversible-card-contract.mjs` remain present on `1577c857`.
   - **Remaining closure boundary:** native Gill route PDF annotation-geometry gate (`<= 0.1 pt²` different-target URI intersections) in JS/no-JS.

5. **Open Product `PR #2634` (`19ee4ad9`, `test(karty): adversarial destroy-path battery + W13 source-of-truth handoff package`):**
   - Extends `scripts/map-engine-correctness-browser-test.mjs` (`70 → 82` scenarios: overlapping mouse holds, `pointercancel`, loading-progress `800ms` teardown, `4×` mount/destroy cycles, two-instance isolation, `flyTo`/panel teardown) and stages `audit/arena-atlas-2026-12-30/w13-handoff/02-engine-study-rebased.patch` (`19` hunks, SHA-256 `4680fa57...`) for ASTRO Option A rebuild.
   - Currently failing `metadata-ssot-closure` and `production-like-contract` on `19ee4ad9`; the frozen `/karty/avraam/` bundle `66c6ad36a9d15d33-map-engine.js` on `main@1577c857` remains un-synced (`GBS-W13-ARTWORK-GLUE-UNBOUND-MAP` matrix row itself left untouched here to avoid collision with `AuditRepo PR #922`).
