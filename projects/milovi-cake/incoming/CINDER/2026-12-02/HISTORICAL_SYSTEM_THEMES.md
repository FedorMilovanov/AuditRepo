# System Themes — Milovi Cake

No separate AuditRepo-owned systemic root is admitted as of `2026-11-21` (`main@8c67865d37e79f2772558f90c231f3aa2d604fc5`):
- Generated-page/sitemap drift remains owned by a fail-closed Product contract (`prigorody/_cities.csv` + QA sync).
- WebKit cart/gallery resilience (`MC-WEBKIT-RESILIENCE-001`) was closed in Product PRs `#107`, `#181`, and `#182`.
- Remaining cold mobile LCP/TBT tail work is tracked as a single bounded Product residual `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`) in `MASTER_BUG_MATRIX.md`.

## Runtime-injected controls with a label that excludes their visible text

**Class:** WCAG 2.1 SC 2.5.3 Label in Name (Level A), same class as the Milovi School theme but a **different failure mechanism**: there the gate is unwired; here the gate runs (`scripts/a11y_static.py` inside `npm run qa`) but parses static HTML only, and the offending controls are created at runtime by `js/mc-2026.js`.

**Scope at `025b9b24`:**

| Site | Visible text | `aria-label` | Branch |
|---|---|---|---|
| `js/mc-2026.js:1102-1109` homepage strip chip | «Вся галерея» | «Открыть галерею работ» | always |
| `js/mc-2026.js:818` video viewer | «Вся галерея» | «Открыть всю галерею» | <769 px |
| `js/mc-2026.js:463` video viewer | «Вся галерея работ» | «Перейти во всю галерею работ» | ≥769 px |

**Why it survived a green pipeline:** `npm run qa` passes every stage, `npm audit --audit-level=high` reports 0 vulnerabilities, and all Playwright projects pass (desktop 389 / mobile 412 / layout-matrix 80). `tests/protected-interactions.spec.js:1082` exercises exactly the mobile viewer gallery link — focus, `href`, Enter — and passes, because it never compares the name with the visible text. The static guard's `aria-label` rules are a per-class allowlist (`map-badge-yandex`, `mr-city-tag`, …) with no generic name-vs-visible-text rule.

**Population check:** a full sweep of 15 routes found only these text-level instances (the other 63 guard triggers are symbol-only controls — `‹`, `›`, `−`, `+`, cart badge `0` — that are correctly named). The finding is complete, not under-counted.

**Status:** `systemic-root`, diagnosis only. **Not admitted to MASTER and no work unit opened.** Evidence: `incoming/CINDER/2026-12-02/cross-check-2026-12-02-wave2.md`, `cake-ecosystem-axe-sweep.json`, `cake-galchip-label.json`, `cake-vview-gallery-label.json`, `cake-qa-full-chain.json`, `cake-class-guard-census.json`.
