# Agent Audit Report — SABLE / Milovi Cake

## Meta

- Project: `milovi-cake`
- Source repo: `FedorMilovanov/Milovi_Cake`
- Agent: SABLE
- Date: 2026-12-02
- Audited branch/ref: Product `main`; VCM `main`; Milovi School `main`; AuditRepo assigned branch `arena/63143ce1-auditrepo`
- Audited anchor (SHA / artifact / live snapshot): `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179` (`main` after merged PR `#200`), with predecessor `c02678ae8229ccae88116e71231e2d97c0748b7b` retained for exact comparison
- Evidence anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`; local rendered DOM and independent AX tree at `http://localhost:8091` serving that clean checkout; predecessor Product Pages deployment `8230687652`
- Source commits: Product `025b9b241c0d51156157f54f7f65320918dc7179`; VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; Milovi School `9a0b52e6`; AuditRepo `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Artifact identity: `js/main.js` SHA-256 `5228900af38543c87ac41cb67d5a5ffbc375aede446af38071c62a9d356414c6`; current 15-route DOM probe SHA-256 `973cde678a54454e1175e1917c5e813e3e2d444c3c22f77f62fa3e412f5a69bf`; current probe script SHA-256 `4c9a49bbaa37fcb630d2bc988ee8a3afd8bcf65a307cfbe824edd03385de2756`. Predecessor `c02678a` hashes remain in `evidence/`
- Live snapshot: `https://milovicake.ru/js/main.js` fetched 2026-12-02 contains `name:'Пирожное "Павлова"'` and `alt="${p.name}"`
- Environment: Linux sandbox; clean detached read-only Product worktree; local HTTP on port `8091` for `025b9b2` (and earlier port `8090` for `c02678a`); isolated Playwright/Chromium outside Product dependencies
- Build mode: source / local production-like static serve / live source / control-plane
- Browser / device if used: Chromium `153.0.8010.0`, Playwright `1.64.1`, `390×844`, `isMobile + hasTouch`
- Scope: `/` + all 14 hydrated suburb catalogs at exact current and predecessor heads; source ownership; merged Product PR `#200`; Product issue `#100` A/B control plane; KESTREL/ARGENT/CALIPER overlap; Product messenger contract; bounded VCM/VK architecture
- Explicit exclusions: Product edits; social-provider writes; credentials; full School corpus audit; GSC/CrUX/analytics; production rendered DOM; physical devices/Firefox/WebKit
- Signal class: Product (primary); control-plane and historical where explicitly labelled
- Proof state: `FAIL` for `MC-CATALOG-ATTR-ESCAPE-001`; `PASS` for the intentional Telegram contract and messenger tests; `UNPROVEN` for production rendered DOM, current standing Milovi VK scheduler, and performance closure
- Claim boundary: the DOM defect is proven on local runtime of the exact current Product head. Current-head Pages deployment `8234699753` and CI live-release/transport-smoke succeeded for exact `025b9b2`; SABLE's direct production fetch failed and production rendered DOM remains unobserved. Predecessor deployment `8230687652` supplies the earlier same-mechanism source association. VCM/source/history evidence proves bounded capability and historical operations, not a currently deployed recurring scheduler.
- Preservation boundary: do not change visible product copy, `h3`, prices, URLs, images, Telegram behavior, analytics consent, CI thresholds, or protected UI/SEO contracts. Do not mutate Product or provider state in this audit.
- Semantic owner: Product catalog rendering in `js/main.js`; verification/admission belongs to AuditRepo; any repair must be a Product-owned change after this intake
- Overlapping active owner/PR/branch check: Product PR `#200` is merged as `025b9b241c0d51156157f54f7f65320918dc7179`; its exact head and merged `main` have byte-identical `js/main.js`, and it did not repair this defect. ARGENT `#621` is closed/withdrawn with zero net files; KESTREL `#622` is open at latest snapshot `acbfb294ca88f581d8c0cbb61bb4995214c59cb2` (earlier comparison `db1ef381`); CALIPER `#623` is open at `3d28576a1e5a6ac3f3345f114b217c1271b3b1d1` with five independent-looking candidates and no MASTER mutation. No SABLE Product repair branch or duplicate AuditRepo matrix row exists.

## 1. New observations

### MC-CATALOG-ATTR-ESCAPE-001 — quoted Pavlova name corrupts catalog accessibility attributes

- Title: `Пирожное "Павлова"` breaks `alt` and carousel-button accessible names, and injects stray DOM attributes
- Kind: defect
- Suggested impact: medium (accessibility and DOM integrity on the primary catalog; no demonstrated script execution)
- Route(s) / owner(s): `/` and `/prigorody/{gatchina,kolpino,krasnoe-selo,kronshtadt,kudrovo,lomonosov,murino,pavlovsk,peterhof,pushkin,sestroretsk,shushary,tosno,vsevolozhsk}/`; `js/main.js` owns `renderCatalog()` and `switchBentoTab()`
- Observed on anchor: Product `main@025b9b241c0d51156157f54f7f65320918dc7179`; independently preserved on predecessor `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Expected: each Pavlova image exposes the complete product name in `alt`; the two carousel buttons expose `Предыдущее фото — Пирожное "Павлова"` and `Следующее фото — Пирожное "Павлова"`; no extra attributes are created by the product name
- Actual: all three image alts are `Пирожное `; the prev/next `aria-label` values are `Предыдущее фото — Пирожное ` / `Следующее фото — Пирожное `; three `IMG` elements and two `BUTTON` elements each acquire a stray empty attribute named `Павлова""`. The visible `h3#name-5` remains exactly `Пирожное "Павлова"`
- Reproduction or inspection steps:
  1. Serve the exact Product checkout over HTTP (current head: clean detached worktree on local port `8091`; predecessor: port `8090`).
  2. Open `/` or any of the 14 suburb routes in Chromium at `390×844` mobile emulation.
  3. Scroll `#catalog` into view and wait for hydration.
  4. Inspect `#card-5 img`, `#card-5 .slide-btn`, all attributes of `#card-5 *`, and compare `#name-5` text.
  5. Repeat from `evidence/current-025b9b2/pavlova_escape_probe.mjs`; the captured current result is `evidence/current-025b9b2/pavlova-escape-probe.json`.
- Evidence type: verified-source / verified-browser / verified-live (served source only) / verified-lifecycle
- Evidence:
  - `evidence/current-025b9b2/product-source-excerpts.txt` — current exact Product line excerpts and SHA-256
  - `evidence/current-025b9b2/pavlova-escape-probe.json` — current complete 15-route result, timestamps, browser identity
  - `evidence/current-025b9b2/ax-tree-summary.json` — current independent CDP accessibility-tree angle: 15/15 routes, 45 truncated image names, 30 truncated arrow names, 75 malformed DOM attributes, 15 correct headings
  - `evidence/current-025b9b2/current-head-summary.json` — compact hashes and current runtime/control-plane boundary
  - `evidence/current-025b9b2/malformed-cart-probe.json` — current representative post-`addToCart` document scan
  - `evidence/current-025b9b2/messenger-contract-test.txt` — current Product messenger tests, 5/5 PASS
  - `evidence/current-025b9b2/pr200-state.json` — PR `#200` merged state and merge commit
  - predecessor records `evidence/product-source-excerpts.txt`, `pavlova-escape-probe.json`, `all-suburbs-pavlova-console.json`, `all-suburbs-pavlova-summary.json`, `ax-tree-independent-summary.json`, and `pr200-pavlova-excerpts.txt` preserve the earlier exact-head and candidate-boundary witnesses
- Confidence: high for local rendered DOM and source mechanism; medium for production rendered manifestation because production was not directly browsed
- Limitations of this method: local HTTP is not production edge/CDN execution; the probe checks DOM attributes and computed AX names, not a full screen-reader announcement transcript. Source extraction and predecessor live source/deployment witnesses compensate only for source identity, not for current production DOM
- Possible mechanism: `products[4].name` contains straight double quotes; `renderCatalog()` interpolates `p.name` into double-quoted `alt` and `aria-label` strings. `switchBentoTab()` repeats the same unescaped `variant.name` interpolation in its `alt` sink. The catalog is rendered via `grid.innerHTML`, so HTML tokenization interprets the quotes as attribute delimiters
- Related existing findings: no existing MASTER row; KESTREL claimed no website defect because its visual/catalog checks did not inspect attribute values or malformed attribute names. Existing Product test `tests/landing-smoke.spec.js:1612-1631` is false-green for this defect: it checks visible text, URL, image load and page errors, not `alt`, `aria-label`, or attribute integrity
- Applicability: all 15 tested routes hydrate the same `products`/`renderCatalog()` owner; all 14 suburb pages are generated from the same catalog and were directly observed at exact current head `025b9b2`. Product Pages deployment `8234699753` then reached `success` for that exact SHA at `2026-12-02T18:41:28Z`, and the deploy workflow's live-release/transport-smoke job succeeded at `18:42:23Z`. SABLE's direct production fetch still failed, so this is exact deployment/CI evidence, not a direct production-DOM witness.
- What this evidence does **not** prove: script execution/XSS (the value is static first-party data), a server-side compromise, a production outage, or that every attribute sink in the application is vulnerable. It also does not prove merged PR `#200` caused the defect; the defect predates that PR and survives its merge

### Quantified per-page result

| Route set | Cards present | Truncated `alt="Пирожное "` | Truncated prev/next `aria-label` | Stray `Павлова""` attributes | Correct visible `h3` |
|---|---:|---:|---:|---:|---:|
| `/` | 1/1 | 3 | 2 | 5 (3 `IMG` + 2 `BUTTON`) | 1/1 |
| 14 suburb catalog pages | 14/14 | 3 per page (42 total) | 2 per page (28 total) | 5 per page (70 total) | 14/14 |
| Total | 15/15 | 45 | 30 | 75 | 15/15 |

At exact current head `025b9b2`, the DOM probe (`evidence/current-025b9b2/pavlova-escape-probe.json`) and an independent computed-accessibility-tree capture (`evidence/current-025b9b2/ax-tree-summary.json`) each found 45 truncated image alts/names, 30 truncated arrow names, 75 malformed attributes and 15 correct visible headings. The AX capture used CDP `Accessibility.getFullAXTree` in fresh profiles without consent pre-seed. The earlier `c02678a` DOM and AX captures (`pavlova-escape-probe.json`, `all-suburbs-pavlova-console.json`, and `ax-tree-independent-summary.json`) show the same counts, so the PR `#200` merge did not change this boundary. Screenshots are not required to establish the anomaly. The visible heading is the control and must remain correct.

## 2. Confirmations and extensions

### Confirm or extend `MC-MOBILE-PERF-BUDGET-001`

- Target report/finding: narrowed `Milovi_Cake#100` residual in `verified/MASTER_BUG_MATRIX.md`
- Evidence angle added: current A/B workflow metadata/artifact inventory and bounded local diagnostic only
- My evidence anchor: workflow run `46932555667`, head `91da12c82f4e0dc9de1a1b344d8ce756c26c90d8`, artifact `15635893547` (`paired-pr200-46932555667-1`, `75,829,520` bytes)
- Result: narrower claim boundary; no independent performance conclusion
- What this changes: nothing in the row's status. The run completed `success`, but all three artifact ZIP download attempts failed at blob storage with `EOF`; no raw Lighthouse result was read. The owner's latest comment reports 8/8 TBT pair improvements and explicitly disclaims field p75 and stable simulated LCP acceptance. Its call for a new canonical deployment/live witness was subsequently answered at the control-plane level by exact deployment `8234699753` and CI live-release/transport-smoke success; SABLE direct production rendering remains unobserved. The local unthrottled baseline/no-`main.js` diagnostics are non-causal and do not satisfy owner production budgets. The residual remains open and narrowed.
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
- Lifecycle evidence: the same interpolation existed in the initial extracted `js/main.js` at `be708bb` and survived later accessibility/carousel changes, including PR `#200` and its merge into current `main@025b9b2`; visible-text/image-load tests never checked the attribute boundary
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
  2. Is the source owner exactly the unescaped attribute interpolation and did merged PR `#200` leave it intact?
  3. Can a bounded Product repair escape attribute values without changing visible content/cart/Telegram/image behavior?
  4. Does the regression guard reject malformed attribute names rather than merely checking visible text/naturalWidth?
- Evidence-critical owners: `js/main.js` `renderCatalog()` / `switchBentoTab()`, Product test harness, generated suburb pages (same runtime catalog owner)
- Recommended witness angles: W1 rendered accessible surface; W2 exact source mechanism; W4 independent browser rerun; W6 history/false-green test. A production-rendered witness is desirable when network allows but is not required for local source-repair admission.
- What does **not** need global revalidation: gallery CDN behavior, Telegram role split, VK historical publication, VCM credential registry, or the full School corpus
- Possible outputs: one admitted MASTER defect; Product repair lane with focused regression test; explicit preserved residual for `#100`

## 7. Suggested repair boundaries

- Local lane: introduce a small HTML-attribute escaping helper (or safe DOM APIs) for every interpolated attribute value in catalog card generation, including `alt`, `aria-label`, and any variant-dependent equivalent; add a focused browser contract that inspects full attribute values and rejects unexpected attribute names on `#card-5` across representative `/` and suburb routes
- System lane: none required now; a repo-wide HTML-sanitization rewrite would be disproportionate
- Do not mix with: `MC-MOBILE-PERF-BUDGET-001`, slider timing/performance changes, Telegram links, gallery loading, SEO content, the already-merged Product PR `#200` dock work, VCM, or School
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

- Strongest new evidence: exact current merged Product source + deterministic 15-route local Chromium DOM result + independent computed accessibility-tree names at the same exact head + predecessor all-suburb raw capture, successful exact-SHA Pages deployment and live `js/main.js` same-mechanism witness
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
6. `evidence/` — runtime/source/deployment/test/control-plane records; `evidence/current-025b9b2/` is the latest exact-current-head recheck and the direct files under `evidence/` preserve the predecessor/candidate boundary

## Status boundary

This report uses `candidate` / `reproduced-by-agent`. Durable classification and matrix admission are made by the accompanying verification package and the canonical MASTER update. Product remains unmodified; no provider or social write was performed.
