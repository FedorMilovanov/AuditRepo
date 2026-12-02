# Agent Audit Report — SABLE / Milovi Cake

## Meta

- Project: `milovi-cake`
- Source repo: `FedorMilovanov/Milovi_Cake`
- Agent: SABLE
- Date: 2026-12-02
- Audited branch/ref: Product `main`; VCM `main`; Milovi School `main`; AuditRepo assigned branch `arena/63143ce1-auditrepo`
- Audited anchor (SHA / artifact / live snapshot): `FedorMilovanov/Milovi_Cake@c02678ae8229ccae88116e71231e2d97c0748b7b`
- Evidence anchor: Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b`; local rendered DOM at `http://localhost:8090` serving that checkout; Product Pages deployment `8230687652`
- Source commits: Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; Milovi School `9a0b52e6`; AuditRepo `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: `js/main.js` SHA-256 `4bd8d7dba217968109afcf7119d4c3e690686dba21212ad988a1f4bf866cca93`; 15-route DOM probe SHA-256 `2e50434a9910cde4eb8c7ad99ae9569fc5d6f66e94714cf5db7993866fe8a589`; probe script SHA-256 `2019b42cab7e22f7d42defe18e85c9b91abd8c3e66009c8e199e9fda1fe93628`
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02 contains `name:'Пирожное "Павлова"'` and `alt="${p.name}"`
- Environment: Linux sandbox; read-only Product clone; local HTTP on port `8090`; isolated Playwright/Chromium outside Product dependencies
- Build mode: source / local production-like static serve / live source / control-plane
- Browser / device if used: Chromium `153.0.8010.0`, Playwright `1.64.1`, `390×844`, `isMobile + hasTouch`
- Scope: `/` + all 14 hydrated suburb catalogs; source ownership; Product PR `#200`; Product issue `#100` A/B control plane; KESTREL/ARGENT overlap; Product messenger contract; bounded VCM/VK architecture
- Explicit exclusions: Product edits; social-provider writes; credentials; full School corpus audit; GSC/CrUX/analytics; production rendered DOM; physical devices/Firefox/WebKit
- Signal class: Product (primary); control-plane and historical where explicitly labelled
- Proof state: `FAIL` for `MC-CATALOG-ATTR-ESCAPE-001`; `PASS` for the intentional Telegram contract and messenger tests; `UNPROVEN` for production rendered DOM, current standing Milovi VK scheduler, and performance closure
- Claim boundary: the DOM defect is proven on local runtime of the exact Product head; production is associated by the exact successful Pages deployment and identical served `js/main.js` source, not by direct production DOM observation. VCM/source/history evidence proves bounded capability and historical operations, not a currently deployed recurring scheduler.
- Preservation boundary: do not change visible product copy, `h3`, prices, URLs, images, Telegram behavior, analytics consent, CI thresholds, or protected UI/SEO contracts. Do not mutate Product or provider state in this audit.
- Semantic owner: Product catalog rendering in `js/main.js`; verification/admission belongs to AuditRepo; any repair must be a Product-owned change after this intake
- Overlapping active owner/PR/branch check: Product PR `#200` is open draft at `39d1a4a59a58ae17e75d34f1661b11f426117b14` and does not repair this defect; ARGENT `#621` is closed/withdrawn with zero net files; KESTREL `#622` is open evidence-only at `db1ef381559c68c640af9944c0b7ff292c2c7dff`; CALIPER `#623` is open at `3d28576a1e5a6ac3f3345f114b217c1271b3b1d1` with five independent-looking candidates and no MASTER mutation. No SABLE Product repair branch or duplicate AuditRepo matrix row exists.

## 1. New observations

### MC-CATALOG-ATTR-ESCAPE-001 — quoted Pavlova name corrupts catalog accessibility attributes

- Title: `Пирожное "Павлова"` breaks `alt` and carousel-button accessible names, and injects stray DOM attributes
- Kind: defect
- Suggested impact: medium (accessibility and DOM integrity on the primary catalog; no demonstrated script execution)
- Route(s) / owner(s): `/` and `/prigorody/{gatchina,kolpino,krasnoe-selo,kronshtadt,kudrovo,lomonosov,murino,pavlovsk,peterhof,pushkin,sestroretsk,shushary,tosno,vsevolozhsk}/`; `js/main.js` owns `renderCatalog()` and `switchBentoTab()`
- Observed on anchor: Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b`
- Expected: each Pavlova image exposes the complete product name in `alt`; the two carousel buttons expose `Предыдущее фото — Пирожное "Павлова"` and `Следующее фото — Пирожное "Павлова"`; no extra attributes are created by the product name
- Actual: all three image alts are `Пирожное `; the prev/next `aria-label` values are `Предыдущее фото — Пирожное ` / `Следующее фото — Пирожное `; three `IMG` elements and two `BUTTON` elements each acquire a stray empty attribute named `Павлова""`. The visible `h3#name-5` remains exactly `Пирожное "Павлова"`
- Reproduction or inspection steps:
  1. Serve the exact Product checkout over HTTP (the audit used local port `8090`).
  2. Open `/` or any of the 14 suburb routes in Chromium at `390×844` mobile emulation.
  3. Scroll `#catalog` into view and wait for hydration.
  4. Inspect `#card-5 img`, `#card-5 .slide-btn`, all attributes of `#card-5 *`, and compare `#name-5` text.
  5. Repeat from `evidence/pavlova_escape_probe.mjs`; the captured result is `evidence/pavlova-escape-probe.json`.
- Evidence type: verified-source / verified-browser / verified-live (served source only) / verified-lifecycle
- Evidence:
  - `evidence/product-source-excerpts.txt` — exact Product line excerpts and SHA-256
  - `evidence/pavlova-escape-probe.json` — complete 15-route result, timestamps, browser identity
  - `evidence/all-suburbs-pavlova-console.json` — independent 14-route raw console capture
  - `evidence/all-suburbs-pavlova-summary.json` — compact 14/14 counts, artifact anchors, production/deployment boundary, representative add-to-cart scan boundary
  - `evidence/ax-tree-independent-summary.json` — independent CDP accessibility-tree angle: 15/15 routes, 45 truncated image names, 30 truncated arrow names, 75 malformed DOM attributes
  - `evidence/pr200-pavlova-excerpts.txt` — exact open candidate head still has the same interpolation
- Confidence: high for local rendered DOM and source mechanism; medium for production rendered manifestation because production was not directly browsed
- Limitations of this method: local HTTP is not production edge/CDN execution; the probe checks DOM attributes and accessible-name inputs, not a full screen-reader announcement transcript. Source extraction and the live source witness compensate only for source identity, not for production DOM
- Possible mechanism: `products[4].name` contains straight double quotes; `renderCatalog()` interpolates `p.name` into double-quoted `alt` and `aria-label` strings. `switchBentoTab()` repeats the same unescaped `variant.name` interpolation in its `alt` sink. The catalog is rendered via `grid.innerHTML`, so HTML tokenization interprets the quotes as attribute delimiters
- Related existing findings: no existing MASTER row; KESTREL claimed no website defect because its visual/catalog checks did not inspect attribute values or malformed attribute names. Existing Product test `tests/landing-smoke.spec.js:1612-1631` is false-green for this defect: it checks visible text, URL, image load and page errors, not `alt`, `aria-label`, or attribute integrity
- Applicability: all 15 tested routes hydrate the same `products`/`renderCatalog()` owner; all 14 suburb pages are generated from the same catalog and were directly observed. The exact Product head was served locally; Product Pages deployment `8230687652` succeeded for that SHA at `2026-12-02T15:49:36Z`, and live `js/main.js` contains the same source constructs
- What this evidence does **not** prove: script execution/XSS (the value is static first-party data), a server-side compromise, a production outage, or that every attribute sink in the application is vulnerable. It also does not prove the open PR `#200` causes the defect; the defect predates that candidate and survives it

### Quantified per-page result

| Route set | Cards present | Truncated `alt="Пирожное "` | Truncated prev/next `aria-label` | Stray `Павлова""` attributes | Correct visible `h3` |
|---|---:|---:|---:|---:|---:|
| `/` | 1/1 | 3 | 2 | 5 (3 `IMG` + 2 `BUTTON`) | 1/1 |
| 14 suburb catalog pages | 14/14 | 3 per page (42 total) | 2 per page (28 total) | 5 per page (70 total) | 14/14 |
| Total | 15/15 | 45 | 30 | 75 | 15/15 |

The source-level exact counts are stable across the two DOM captures (`pavlova-escape-probe.json` and `all-suburbs-pavlova-console.json`). A third, independent computed-accessibility-tree capture (`evidence/ax-tree-independent-summary.json`) used CDP `Accessibility.getFullAXTree` in fresh profiles without the earlier consent pre-seed: 15/15 routes exposed the same 45 truncated image names and 30 truncated arrow names, while the DOM cross-check found the same 75 malformed attributes and 15 correct visible headings. Screenshots are not required to establish the anomaly. The visible heading is the control and must remain correct.

## 2. Confirmations and extensions

### Confirm or extend `MC-MOBILE-PERF-BUDGET-001`

- Target report/finding: narrowed `Milovi_Cake#100` residual in `verified/MASTER_BUG_MATRIX.md`
- Evidence angle added: current A/B workflow metadata/artifact inventory and bounded local diagnostic only
- My evidence anchor: workflow run `46932555667`, head `91da12c82f4e0dc9de1a1b344d8ce756c26c90d8`, artifact `15635893547` (`paired-pr200-46932555667-1`, `75,829,520` bytes)
- Result: narrower claim boundary; no performance conclusion
- What this changes: nothing in the row's status. The run completed `success`, but both artifact ZIP download attempts failed at blob storage with `EOF`; no Lighthouse result was read. The local unthrottled baseline/no-`main.js` diagnostics are non-causal and do not satisfy owner production budgets. The residual remains open and narrowed.
- Evidence: `evidence/ab100-run.json`, `evidence/ab100-artifacts.json`, `evidence/ab100-artifact-download.err`, `evidence/ab100-local-diagnostic.json`, `comments/comment-on-MC-MOBILE-PERF-BUDGET-001.md`

### Confirm Product Telegram role separation

- Target report/finding: KESTREL §1.1 (`Telegram handle duality`)
- Evidence angle added: current Product regression contract and executable tests
- My evidence anchor: Product `tests/test_messenger_contract.py` at `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Result: KESTREL's candidate defect is disproved; the split is intentional and guarded
- What this changes: do not admit Telegram duality as a defect or an owner decision. `t.me/milovi_cake` is the direct order/contact chat; `t.me/MiloviCake` is presence/subscription and `sameAs`. Five Product contract tests pass (`evidence/messenger-contract-test.txt`).

## 3. Challenges and negative findings

### Challenge KESTREL VK “no lane / no reviewed Milovi community key / manual only”

- Target report/finding: KESTREL `02-vcm-vk-gap.md`
- Reason: categorical absence claims are stale or overbroad against VCM `8b6f94b1` and historical issue evidence
- Contradictory evidence angle: current CLI/modules/runbooks plus historical accepted publication
- Evidence anchor: VCM `main@8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; VCM Issue `#792`; VCM PR `#812`, `#850`
- Recommended result: narrower scope, not a false-positive wholesale rejection
- What survives: no named Milovi VK GitHub Actions workflow was found; Telegram is the standing named workflow lane; a current recurring Milovi VK scheduler is not proven.
- What must not be imported:
  - “No VCM Milovi VK lane at all” ignores current `milovi-school-postponed-canary`, `milovi-323-status`, `milovi-323-continue`, `milovi_daily_postponed_wall.py`, and Milovi VK modules/tests.
  - “No reviewed community key” is contradicted by the Milovi key runbook and multiple source/tests references for `vk-milovi-cake-community-key` bound to community `68859909`.
  - “Manual only” is inconsistent with provider-accepted historical writes: postponed VK `#561` became public `#563`, while Telegram became `#28`. The preparation JSON’s zero attempts/null ID is not a publication ledger.
  - VCM Issue `#792` contains substantial provider/readback/duplicate/rights history and must not be reduced to the stale single preparation record.
- Evidence: `evidence/vcm-current-and-historical.txt`, `comments/comment-on-PR622-KESTREL.md`.

### Challenge ARGENT use as peer verification

- Target report/finding: KESTREL `07-visual-browser-evidence.md` section “Peer verification (ARGENT, PR #621)”
- Reason: PR `#621` is now `CLOSED`, `mergedAt: null`, and its withdrawal commit deletes both intake files; the current PR has `0` additions/deletions and no comments/reviews
- Contradictory evidence angle: GitHub PR/commit history
- Evidence anchor: head `75639026c229313037298715c0fc339c3c2ac984`; historical waves `17feaeb96011f018b2e22b30ac6c9e3e34dcf418`, `c40685b03da18343296960ddf4777b64ba5d6464`
- Recommended result: stale as “independent peer verification”; preserve only as historical collision material
- Evidence: `evidence/argent-pr621-state.json`, `evidence/argent-pr621-commits.json`, `comments/comment-on-PR621-ARGENT.md`.
- ARGENT's historical waves did not inspect the malformed Pavlova attributes, did not establish production DOM, and did not produce a causal performance result that can close `#100`.

### Challenge CALIPER candidates as outside this bounded admission

- Target report/finding: CALIPER PR `#623` (`CALIPER-MC-01..05`)
- Reason: a separate open intake appeared during this pass; its candidates must be reconciled without silently importing them or treating them as peer review of SABLE
- Contradictory evidence angle: overlap/identity check and existing consent runtime only
- Evidence anchor: CALIPER head `3d28576a1e5a6ac3f3345f114b217c1271b3b1d1`; Product `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Recommended result: keep independent and leave CALIPER's explicitly requested second-witness/owner path intact
- SABLE corroborates the *mechanism* of stored pre-choice `denied` and the consent overlay/body lock, but does not turn privacy wording or CRO blocking into a mandatory defect. SABLE did not independently test the suburb grammar candidate or the revision-gate mutation and does not claim those rows. CALIPER's low-severity FAQ target is spacing-exempt per CALIPER's own evidence. Its withdrawn overflow/lazy-image/tap-target hypotheses stay withdrawn.
- Evidence: `comments/comment-on-PR623-CALIPER.md`, `evidence/caliper-pr623-state.json`, `evidence/caliper-pr623-files.txt`, `evidence/privacy-runtime.json`.

### Negative finding: gallery CDN degradation is not admitted

- No Product defect is claimed from a third-party/lazy-gallery failure. Runtime probes were consistent with resource-loading/observer/probe methodology and do not justify a catalog/source defect. The exact Pavlova malformed-attribute result is independent of gallery images and reproduces without network-dependent assets.

### Negative finding: `/privacy/` overflow is not admitted

- The earlier overflow hypothesis did not survive controlled runtime/source review and is not part of this package's proposed work.

## 4. Root-cause clusters

### Cluster catalog-attribute-injection boundary

- Findings/symptoms included: `MC-CATALOG-ATTR-ESCAPE-001`
- Shared mechanism: unescaped first-party product/variant names used as HTML attribute values in `innerHTML`-built catalog markup
- Surface evidence: 15/15 routes, three truncated image alts and two truncated arrow names per route, five stray attributes per route
- Mechanism evidence: exact unescaped source at `js/main.js:255,285,289-290`; repeat sink at `:480`
- Lifecycle evidence: the same interpolation existed in the initial extracted `js/main.js` at `be708bb` and survived later accessibility/carousel changes, including the currently open PR `#200`; visible-text/image-load tests never checked the attribute boundary
- Why local patches may be insufficient: fixing one product string would conceal the immediate symptom while leaving the shared sink unsafe for any future quote-bearing product/variant name
- Suggested status: keep one independent local Product defect (`keep-independent`), with a class-level guard at the rendering helper/contract boundary
- Representative cases that should be tested: product id `5`; all 14 suburb pages; a synthetic quote-bearing variant name; text-content rendering (which should stay unchanged); attribute-name integrity; keyboard-visible carousel behavior; add-to-cart and order handoff unaffected
- Known exceptions: the visible `<h3>` path is text interpolation and remains correct; static first-party data means no demonstrated XSS. Pages without the hydrated catalog are outside the observed manifestation scope.

## 5. Value and cost assessment

- User/operator impact: screen-reader users receive incomplete image alternatives and carousel-button names on the main conversion catalog; malformed attributes indicate a fragile HTML-generation boundary
- Frequency or blast radius: every tested route rendering catalog item 5; 15/15 tested routes; 75 malformed attributes total in the primary probe
- Recurrence risk: high until a helper/regression guard escapes all attribute values, not just this product name
- Estimated repair size: small and local to catalog rendering (escape helper or safe DOM construction plus a regression test)
- Regression risk: low if visible text and current carousel/cart contracts are preserved; moderate only if the repair rewrites the whole renderer
- How many other findings this could absorb: one; it could also cover the latent `variant.name` sink without adding a second active row
- Recommendation: `fix-now` after normal Product-owner admission; this AuditRepo pass does not mutate Product

## 6. Suggested verification wave

- Package of findings: `MC-CATALOG-ATTR-ESCAPE-001`, plus status challenges for `MC-MOBILE-PERF-BUDGET-001`, KESTREL and ARGENT
- Questions the wave should answer:
  1. Does the exact current Product head still exhibit all three truncated alt values, two truncated arrow names and five stray attributes on `/` and all 14 suburbs?
  2. Is the source owner exactly the unescaped attribute interpolation and does open PR `#200` leave it intact?
  3. Can a bounded Product repair escape attribute values without changing visible content/cart/Telegram/image behavior?
  4. Does the regression guard reject malformed attribute names rather than merely checking visible text/naturalWidth?
- Evidence-critical owners: `js/main.js` `renderCatalog()` / `switchBentoTab()`, Product test harness, generated suburb pages (same runtime catalog owner)
- Recommended witness angles: W1 rendered accessible surface; W2 exact source mechanism; W4 independent browser rerun; W6 history/false-green test. A production-rendered witness is desirable when network allows but is not required for local source-repair admission.
- What does **not** need global revalidation: gallery CDN behavior, Telegram role split, VK historical publication, VCM credential registry, or the full School corpus
- Possible outputs: one admitted MASTER defect; Product repair lane with focused regression test; explicit preserved residual for `#100`

## 7. Suggested repair boundaries

- Local lane: introduce a small HTML-attribute escaping helper (or safe DOM APIs) for every interpolated attribute value in catalog card generation, including `alt`, `aria-label`, and any variant-dependent equivalent; add a focused browser contract that inspects full attribute values and rejects unexpected attribute names on `#card-5` across representative `/` and suburb routes
- System lane: none required now; a repo-wide HTML-sanitization rewrite would be disproportionate
- Do not mix with: `MC-MOBILE-PERF-BUDGET-001`, slider timing/performance changes, Telegram links, gallery loading, SEO content, Product PR `#200` dock work, VCM, or School
- Minimum regression witness: on `/` and all 14 suburb routes: three `alt` values equal `Пирожное "Павлова"`; prev/next labels include the full name; zero unexpected `Павлова""` attributes; visible `#name-5` remains correct; no page errors; existing cart/messenger tests remain green
- Is live evidence actually required? no for the Product-source repair itself; yes before making a *production rendered DOM repaired* claim
- Required exact-head checks: focused local Playwright test, full relevant existing catalog/suburb/messenger tests, and exact-head CI. Do not weaken existing tests or thresholds
- Is merge admission machine-enforced? yes for this AuditRepo evidence PR through structure/validator/artifact/matrix-coverage gates; Product merge enforcement remains owned by Product CI

## 8. Owner decisions

- Decision needed: none to establish the defect or the safe technical direction
- Available options: shared attribute-escape helper vs. safe DOM construction
- Trade-offs: a helper is smallest and testable; full DOM construction is more invasive and risks unrelated carousel/render behavior
- Default recommendation: shared helper plus focused regression, preserving visible copy and existing behavior
- Editorial/social decisions in KESTREL are not required for this defect and are not imported here

## 9. Summary for verifier

- Strongest new evidence: exact Product source + deterministic 15-route local Chromium DOM result + all-suburb raw capture + independent computed accessibility-tree names + successful exact-SHA Pages deployment + live `js/main.js` same-source witness
- Findings likely current when selected: `MC-CATALOG-ATTR-ESCAPE-001`
- Systemic clusters: one bounded catalog-attribute mechanism only; no claim of site-wide XSS
- Likely stale/invalid items: KESTREL Telegram duality; KESTREL categorical VK absence/no-key claims; ARGENT as current independent peer verification
- Highest-value next work: admit the single Product defect, preserve the narrowed `#100` residual, then hand off a minimal Product repair with a regression guard that checks attributes, not just visible text

## Files in this intake folder

1. `README.md` — identity, scope and package map
2. `REPORT.md` — bounded audit report
3. `comments/comment-on-MC-MOBILE-PERF-BUDGET-001.md` — narrowed residual preservation
4. `comments/comment-on-PR622-KESTREL.md` — overlap correction
5. `comments/comment-on-PR621-ARGENT.md` — withdrawn historical package boundary
6. `evidence/` — runtime/source/deployment/test/control-plane records

## Status boundary

This report uses `candidate` / `reproduced-by-agent`. Durable classification and matrix admission are made by the accompanying verification package and the canonical MASTER update. Product remains unmodified; no provider or social write was performed.