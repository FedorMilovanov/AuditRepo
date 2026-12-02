# SAFFRON — Agent Audit Report, 2026-12-02 (wave 2)

## Meta

- Project: Milovi Cake (primary), Milovi School, video-channel-manager social boundary
- Source repo: `FedorMilovanov/Milovi_Cake`, `FedorMilovanov/Milovi_School`, `FedorMilovanov/video-channel-manager`
- Agent: SAFFRON
- Date: 2026-12-02
- Audited branch/ref: `main` of each repository
- Audited anchor (SHA / artifact / live snapshot): Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; current-head recheck `025b9b241c0d51156157f54f7f65320918dc7179`; School `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`; VCM `8b6f94b1`
- Environment: Debian 12, Chromium 153 + Playwright 1.64.1, Lighthouse 12.6.1, Product and School locally built artifacts; direct production/social egress blocked
- Build mode: source / build / production-like dist / live: production-like dist; source and VCM tests
- Browser / device if used: Chromium mobile emulation 390×844 DPR2 (plus DPR 1/1.75/2/3 media checks)
- Scope: Product gallery rendering/CLS and current performance residual; Product commercial/SEO/inquiry smoke; School build+audit+rendered boundary; VCM Milovi provider boundary
- Explicit exclusions: live production/CrUX, live VK/Telegram/Instagram state, provider mutations, WebKit/Firefox matrices, pixel review of full-page screenshots (no vision surface)
- Signal class: Product (F-01, F-03), School (F-04), control-plane (F-05); environment limits noted per finding
- Proof state: PASS for local artifact claims; UNPROVEN for production/social/live claims
- Claim boundary: local exact-commit artifact/browser/source evidence; no live field or provider state
- Preservation boundary: AuditRepo intake only
- Semantic owner: Product gallery runtime; existing Product #100 residual; School and VCM owners as named
- Overlapping active owner/PR/branch check: no open Milovi-specific AuditRepo PR; Product has no open PR; #100 unchanged owner for home/roll LCP

---

## 1. New observations

### Observation `SAFFRON-MC-GALLERY-FILTER-CLS-001`

- Title: `/gallery/` shifts the whole main content when JS renders the empty filter row; CLS 0.0688 at Product's CI profile and 0.0941 at 390px DPR2
- Kind: defect
- Suggested impact: medium (real geometry defect; below Product's current hard CLS gate at the CI profile, so repair priority is a Product decision rather than an automatic CI emergency)
- Route(s) / owner(s): Product `/gallery/`; `gallery/index.html:257`, `js/gallery/main.js:116-126`, `css/gallery/gallery-2026.css:62-69`
- Observed on anchor: `025b9b241c0d51156157f54f7f65320918dc7179` (gallery source unchanged from `c02678ae`)
- Expected: the parser-visible static LCP card and SEO panel keep stable geometry while the client gallery hydrates; the reserved space is replaced by real content without moving unrelated content.
- Actual: `#gxFilters` is empty in HTML (height 0). `renderFilters()` injects nine chips that wrap to five rows / 160 px at 390 px width (four rows / 118 px at 412 px; three / 76 px at 768 px). This pushes `.gx-main` and `#galleryGrid` from `y=407` to `y=567` at 390 and `y=407` to `y=525` at 412. SAFFRON's 390x844 DPR2 Lighthouse profile attributes a 0.094129 layout shift to `main.gx-main` / `div#galleryGrid` on every run, on both `c02678ae` and `025b9b24` artifacts. Product's own 412x915 DPR1.75 CI profile attributes a smaller 0.0688179 shift to the same elements in 3/3 local reproductions; this is below Product's hard `cumulative-layout-shift` threshold of 0.1 (pessimistic).
- Reproduction or inspection steps: serve the Product Pages artifact with its gzip server; run Lighthouse mobile on `/gallery/`; inspect `layout-shifts` and `cls-culprits-insight`; or capture a rAF geometry trace. `renderGrid()` sets `data-hydrating` and removes it at the end, but the shift is caused by the independent `renderFilters()` insertion, not by the `100svh` reservation.
- Evidence type: verified-source + verified-artifact + verified-browser
- Evidence:
  - `evidence/perf/product-025b9b24-gallery-lighthouse-run1.summary.json` and `evidence/perf/product-025b9b24-gallery-lhr-run1.json` (3/3 latest-head runs CLS = 0.0941290166 at 390x844 DPR2).
  - `evidence/perf/ci-profile-412x915-dpr1.75-run{1,2,3}.summary.json`: Product's own CI profile on current `025b9b24`; CLS = **0.0688179135 in 3/3 runs**, LCP 1504–1956 ms, TBT 47–124 ms, performance 0.97–0.99; shift nodes are `div#galleryGrid` / `main.gx-main`. Local reproduction, not a download of Product's CI artifact.
  - `evidence/gallery-cls-ab/geometry-widths-320-1440.log`: geometry matrix: 320/360/390 → 160 px; 412/430 → 118 px; 768/1024/1440 → 76 px, with the grid moving by exactly the filter-row height.
  - `evidence/gallery-cls-ab/geom-latest.log`: `y=407→567`, filter row `height 0→160`, header `335→495`.
  - `evidence/gallery-cls-ab/cls-probe.log`, `cls-consent.log`: raw shift entry `0.094129` on `MAIN.gx-main`; pre-consented control CLS 0.
  - `evidence/gallery-cls-ab/geom-trace.log` on `c02678ae` artifact: same geometry.
  - `evidence/perf/filters-run{1,2,3}.summary.json`: controlled A/B variant that only reserves `#gxFilters { min-height: 160px }` at 390x844 → CLS **0.0 in 3/3 runs**, LCP 1503–1648 ms, performance 0.96–1.0.
  - `evidence/perf/gallery-ab-minheight0-variant-run1.summary.json`: naive removal of the `100svh` hydration reserve **worsens** CLS to 0.511016 in 3/3 runs; do not use that patch.
  - `GALLERY_REPAIR_BOUNDARY.md` + `evidence/gallery-cls-ab/responsive-reserve-v2/`: exact 280–900px transition sweep and corrected experimental v2 reserve. The original 160px/401px/501px rule is **not** release-ready. V2 matches final geometry at every integer width in the full 280–900px sweep and reaches CLS 0 at the transition widths, in cold-delayed-font/resize checks and in 3/3 Product CI-profile runs. JS/module failure leaves a blank band; SSR leaves inert controls without JS and does not establish a net performance win.
- Confidence: high for the mechanism and local lab reproduction at two profiles; medium for real-user field impact until CrUX/live evidence is available.
- Limitations of this method: local HTTP artifact, headless Chromium, Lighthouse simulated mobile; Product CI uses HTTPS/HTTP2. Direct JS probes marked the shift `hadRecentInput=true`, so they are not an independent field-CLS witness. CrUX p75 is unknown. Product's CI gate uses the 412x915 DPR1.75 profile with hard CLS max 0.1; the local 390x844 DPR2 profile is more conservative and is not Product's gate profile. The initially tested `#gxFilters {min-height:160px}` is a proof of mechanism, not a release-ready responsive patch; the later exact sweep found transitions at 303/411/545px and a 202px row below 303px. Corrected v2 addresses those sampled widths but still fails gracefully to a blank reserved band when JS/module loading fails, so Product repair design remains open. See `GALLERY_REPAIR_BOUNDARY.md`.
- Possible mechanism: `renderFilters()` runs synchronously in `boot()` and replaces an empty flex container with wrapped chip buttons; no geometry is reserved server-side. `#galleryGrid[data-hydrating] {min-height:100svh}` reserves grid space, not header/filter space. The `gx-header` margin and grid placement make the entire main region move.
- Related existing findings: Product `docs/TBT_VERDICT_2026-10-28.md` records historical gallery CLS 0.29; Product PRs #137/#144 addressed batching and CLS reporting, not this filter insertion. Existing MASTER residual is LCP/TBT only; no current CLS row.
- Applicability: applies at all measured widths 280–1440 px where the filter row is non-empty after hydration (202 px at 280–302, 160 px at 303–410, 118 px at 411–544, 76 px at 545–1440) and to both fresh-consent and persisted-consent states. Lighthouse CLS was measured only at 390 DPR2 and Product's 412 DPR1.75 CI profile; other widths have geometry/CLS-observer evidence only. Exact transitions were measured in Chromium at DPR2, not in WebKit/Firefox.
- What this evidence does **not** prove: production CrUX CLS, real-user frequency, Safari/Firefox behavior, that the local shift currently breaks Product's CI threshold, or that a fixed `min-height` is the correct final fix.

### Observation `SAFFRON-MC-GALLERY-PHONE-SRC-002`

- Title: Lighthouse's 838 KiB gallery image-saving estimate does not apply to the tested DPR-2 phone profile because the `-card.avif` media query excludes it
- Kind: risk / improvement (verify-first)
- Suggested impact: low
- Route(s) / owner(s): `/gallery/`; `js/gallery/main.js:12,28-30,44-55,227-232`
- Observed on anchor: `025b9b24` artifact
- Expected: small phone derivatives are delivered to small phone layouts where appropriate.
- Actual: `PHONE_CARD_MEDIA = '(max-width: 430px) and (max-resolution: 1.75dppx)'`. At DPR 1 and 1.75 the five `-card.avif` files are requested and used; at DPR 2 and 3 the same 390 px layout downloads full 667×1000 AVIFs. A DPR-2 Lighthouse run reports 21 responsive-image candidates / ~838 KiB savings, but this profile cannot receive the existing small variants.
- Reproduction or inspection steps: load `/gallery/` with `deviceScaleFactor` 1, 1.75, 2, 3; compare `matchMedia`, requested URLs and `img.currentSrc`.
- Evidence type: verified-browser + verified-source
- Evidence: `evidence/gallery-cls-ab/media-matrix.log`; `evidence/perf/product-025b9b24-gallery-lhr-run1.json` (`uses-responsive-images` 21 items, 838 KiB estimate).
- Confidence: high for request selection; medium for the value of changing the breakpoint.
- Limitations of this method: deliberate DPR cap may exist to protect sharpness; no visual quality comparison performed; six `-card.avif` files exist for IDs 05/06/09/12/18/27 only, so coverage is partial.
- Possible mechanism: resolution-capped media query rather than width-only/`image-set` selection.
- Related existing findings: none in MASTER.
- Applicability: mobile DPR ≥ 2. At Product's DPR1.75 CI profile, the gallery responsive-image estimate is smaller but still present (606,047 B in the current-head CI-profile runs), so the DPR-2 838 KiB number must not be generalized to all profiles.
- What this evidence does **not** prove: that removing the DPR cap is net beneficial or visually acceptable; that the 838 KiB estimate is recoverable in full.

### Observation `SAFFRON-MC-PERF-CURRENT-003`

- Title: Current-head home/Gatchina/gallery local performance remains consistent with, and does not close, `MC-MOBILE-PERF-BUDGET-001`
- Kind: extension of existing residual
- Suggested impact: medium
- Route(s) / owner(s): `/`, `/meringue-roll/`, `/prigorody/gatchina/`, `/gallery/`; owner `Milovi_Cake#100` / `MC-MOBILE-PERF-BUDGET-001`
- Observed on anchor: `c02678ae` artifact; `025b9b24` gallery recheck
- Expected: LCP ≤2500 ms and TBT ≤300 ms across runs under the owner's strict boundary; CrUX p75 proven.
- Actual (local gzip artifact, SAFFRON 390×844 DPR2 profile, simulated throttling, medians):
  - `/`: LCP 2855 ms (range 2779–3062), TBT 151 ms, CLS 0.0001, 404,139 B.
  - `/gallery/`: LCP 1503 ms, TBT 36 ms, CLS 0.0941, 1,276,162 B; current head LCP 1509–1880 ms with same CLS. On Product's own CI profile (412×915 DPR1.75), current-head gallery LCP is 1504–1956 ms, TBT 47–124 ms and CLS 0.068818 in 3/3 runs.
  - `/meringue-roll/`: LCP 2109 ms (2107–2488), TBT 22 ms, CLS 0.0014.
  - `/prigorody/gatchina/`: LCP 2827 ms (2409–3023), TBT 104 ms.
  - `/svadebnye-torty/`: LCP 2103 ms, TBT 28 ms, CLS 0.
  - Accessibility and SEO 1.0 throughout; best-practices 1.0 except gallery 0.96 caused only by the sandbox-blocked jsDelivr Swiper CSS (`ERR_CONNECTION_CLOSED`), not a Product defect in a networked browser.
- Reproduction or inspection steps: Product's `scripts/serve_pages_artifact.py` + Lighthouse mobile profile; 15/15 runs in `/tmp/perf/results-gzip`.
- Evidence type: verified-artifact + verified-browser
- Evidence: `evidence/perf/product-025b9b24-gallery-lighthouse-run1.summary.json`; prior matrix summaries retained outside Git in `/tmp/perf/results-gzip/`; Product CI anchors recorded in `EVIDENCE_INDEX.md`.
- Confidence: high for local measured values; low for live/field inference.
- Limitations of this method: local server differs from live CDN; 390×844 DPR2 differs from Product CI 412×915 DPR1.75; no CrUX key/access; not an automatic gate verdict.
- Possible mechanism: home hero is `hero-poster-cake.webp?v=20261116r22`; LHR LCP phases show render delay 177 ms and ~44 KiB image over-sizing at 390×537. Gatchina uses `head_mobile-640.avif`. Meringue render delay ~247 ms.
- Related existing findings: `MC-MOBILE-PERF-BUDGET-001` and owner issue #100. Latest issue comment records live home median/max 2626/3122 ms and artifact 2584/2586 ms; trace #46924655083.
- Applicability: current residual remains valid.
- What this evidence does **not** prove: that current `main` is worse than the old anchor, that CrUX fails, or that the residual should be split into new rows.

### Observation `SAFFRON-MS-CURRENT-004`

- Title: Milovi School exact-current build/audit/browser pass succeeds; zero-state remains valid
- Kind: confirmation / negative finding
- Suggested impact: low
- Route(s) / owner(s): School whole site and `milovicake.ru` cross-link boundary
- Observed on anchor: `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
- Expected: deterministic Astro build, permanent audits and educational cross-link boundary.
- Actual: `npm run build` produced 169 pages (158 articles). `audit:site`, `audit:build`, `audit:content`, `audit:privacy` all PASS. Highlights: 31,030 SEO checks across 168 indexable pages; 16,317 no-JS checks; 422 JSON-LD blocks; 127 FAQ questions with 0 parity failures; 0 missing provenance. Mobile Chromium smoke on home/history/canon/sources/about and an article: no page errors, no horizontal overflow, no broken local refs; mobile menu opens and Escape closes; search dialog opens; canonical URLs are `https://french.milovicake.ru/...`; cross-links consistently label Milovi Cake and state the educational boundary ("Учебные материалы не являются меню кондитерской").
- Reproduction or inspection steps: `npm ci`; use Node ≥22.23.4 (sandbox default 22.22.3 is rejected by Astro); install Pillow+BeautifulSoup for the Python audits; `npm run build && npm run audit:site && npm run audit:build && npm run audit:content && npm run audit:privacy`; Chromium mobile smoke.
- Evidence type: verified-build + verified-browser + verified-source
- Evidence: `evidence/school/smoke-results.json`, `evidence/school/interactions-results.json`, `evidence/school/article-opera-light.png`, `evidence/school/home-light-viewport.png`; audit logs summarized in `EVIDENCE_INDEX.md`.
- Confidence: high for local build/audit; medium for production parity (deploy not fetched).
- Limitations of this method: direct `french.milovicake.ru` was blocked; no live release/headers/CrUX; Google Fonts failed in sandbox only.
- Possible mechanism: not applicable.
- Related existing findings: School MASTER is zero; no change warranted.
- Applicability: current head.
- What this evidence does **not** prove: live deployment SHA, production analytics, or external link health.

### Observation `SAFFRON-VCM-BOUNDARY-005`

- Title: VCM Milovi social lanes remain bounded; current evidence supports no AuditRepo defect and no provider mutation
- Kind: confirmation / negative finding / owner-decision context
- Suggested impact: low
- Route(s) / owner(s): VCM #809 Telegram, #792 VK/School, #790 Instagram, #662 VK quarantine
- Observed on anchor: VCM `8b6f94b1`
- Expected: provider identity isolation, single-writer topology, no blind replay, editorial boundary between Cake and School.
- Actual:
  - 79 focused Milovi contract tests passed, including Telegram #809 preview, School VK first-canary preview, crosspost handoff, Instagram transfer preview, VK quarantine, target discovery, single-writer, project identity and wave11 coverage.
  - Provider-free validation of all 27 exact Milovi feed bundles matched their intended states; one retired bundle is `retired_proven_never_send`; several video candidates remain blocked with `source_visual_rights_not_verified` / `historical_duplicate_reconciliation_pending`; no bundle self-authorizes (`release_authorized=false`, `execution_authorized=false`, `provider_mutation_allowed=false`).
  - Issue #809 says last protected index blob `92418dd2`: 23 entries, 3 provider-verified, 20 pending/impossible, zero `may_exist`; this is the current operational checkpoint, not proof of live public state.
  - #792 confirms VK community `68859909` / owner `-68859909` and School educational boundary; #790 records an absent Instagram account in the Meta app's assigned list; #662 keeps the shared VK user token quarantined. Historical #323 12/12 clips is explicitly not a fresh inventory.
- Reproduction or inspection steps: `PYTHONPATH=src pytest` on the listed Milovi tests; `validate_bundle` over `content/telegram/milovi-cake/releases`.
- Evidence type: verified-source
- Evidence: `evidence/vcm/vcm-milovi-tests.log`, `evidence/vcm/vcm-feed-validation.log`
- Confidence: high for repository contracts; no claim about live provider state.
- Limitations of this method: no provider credentials used, no live public reads, no state-branch checkout of `state/milovi-cake-telegram`.
- Possible mechanism: deliberate fail-closed gates and historical quarantines.
- Related existing findings: none in Milovi Cake/School MASTER; provider state belongs to VCM issues, not AuditRepo defects. KESTREL PR #622 contains distinct ecosystem observations; see `PEER_OVERLAP.md`. Its VK #563 "publication record discrepancy" is stale: later VCM history says the release moved to 7 Nov and was published/verified as VK #563, while the cited JSON is the pre-migration plan. Its "no VCM Milovi VK lane at all" wording is overbroad: current main has no Milovi VK workflow or Milovi VK provider invocation, but VCM contains 24 Milovi VK source modules, `milovi-school-postponed-canary` / `milovi-323-*` CLI code, and two registered Milovi VK mutation boundaries.
- Applicability: current VCM main; SAFFRON's provider-free contract and bundle boundary only.
- What this evidence does **not** prove: that Telegram/VK/Instagram queues are empty or full, that any post is live/deleted, that a VK token is valid, or that VCM has no structural/automation gap. The original broad phrase "supports no AuditRepo defect" is narrowed to the contracts/bundles actually tested; it must not be used to dismiss KESTREL's distinct ecosystem findings.

---

## 2. Confirmations and extensions

### Confirm or extend `MC-MOBILE-PERF-BUDGET-001`

- Target report/finding: `projects/milovi-cake/verified/MASTER_BUG_MATRIX.md` narrowed residual and Product issue `Milovi_Cake#100`.
- Evidence angle added: independent local gzip artifact Lighthouse matrix on newer Product `c02678ae`, plus gallery mechanism isolation on `025b9b24`.
- My evidence anchor: Product `c02678ae` / `025b9b24`.
- Result: same residual; do not close. Home LCP exceeded 2500 ms median in this local matrix; Gatchina exceeded 2500 ms median; wedding/meringue passed locally; TBT medians passed. Gallery CLS is a separate candidate, not a reason to widen the LCP/TBT residual.
- What this changes: no ledger status change; the residual remains correctly owned by #100. Recommend updating its evidence pointer only during verifier synthesis, not silently rewriting its historical anchor.

### Confirm or extend School zero-state

- Target report/finding: `projects/milovi-school/verified/MASTER_BUG_MATRIX.md` zero active units.
- Evidence angle added: exact-current build, full permanent audit suite, and mobile browser/interaction/boundary check.
- My evidence anchor: School `9a0b52e6`.
- Result: no new necessary work.
- What this changes: nothing; preserve zero-state.

---

## 3. Challenges and negative findings

### Challenge `SAFFRON-HYP-CART-MOBILE-006`

- Target report/finding: SAFFRON wave-1 hypothesis that the mobile cart may be unreachable because `#cartBtn` measured 0×0.
- Reason: the header cart is intentionally hidden on mobile; Product provides the bottom app-bar order button `#mcNav .mc-btn--order`.
- Contradictory evidence angle: real mobile flow at 390×844: scroll reveals app bar, add product updates badge to 1, app-bar button opens drawer, Escape closes and returns focus to the trigger.
- Evidence anchor: `c02678ae` artifact; `evidence/inquiry/mobile-flow-results.json`, `evidence/inquiry/mobile-cart-drawer.png`.
- Recommended result: invalid as a defect. Do not report. Product's `tests/lead-handoff.spec.js` and `tests/cart-pricing.spec.js` encode the same `revealMobileAppBar` path.

### Challenge `SAFFRON-HYP-GALLERY-100SVH-007`

- Target report/finding: SAFFRON wave-1 working hypothesis that `min-height:100svh` removal causes the measured 0.094129 shift.
- Reason: controlled A/B removed that reservation and the shift became much worse (0.511016); the actual 160 px movement coincides with filter-row insertion and is eliminated by reserving filter-row space.
- Contradictory evidence angle: geometry trace plus two independent A/B arms.
- Evidence anchor: `c02678ae` artifact; `evidence/perf/gallery-ab-minheight0-variant-run1.summary.json`, `evidence/perf/filters-run*.summary.json`.
- Recommended result: narrow the candidate to the filter-row mechanism (`SAFFRON-MC-GALLERY-FILTER-CLS-001`). Do not recommend deleting the existing hydration reserve.

### Challenge `SAFFRON-HYP-GALLERY-CONSOLE-008`

- Target report/finding: gallery Lighthouse best-practices 0.96.
- Reason: `errors-in-console` contains only the sandbox-blocked jsDelivr Swiper CSS (`ERR_CONNECTION_CLOSED`), a harness/network limitation.
- Contradictory evidence angle: extract full LHR `errors-in-console` details; fallback tests pass without page errors when the CDN is intentionally blocked.
- Evidence anchor: `c02678ae` artifact.
- Recommended result: invalid as Product defect; mark environment-limited.

### Challenge `SAFFRON-HYP-SUBURB-META-009`

- Target report/finding: wave-1 apparent suburb `meta_desc` mismatch.
- Reason: earlier comparison used visible body text. Parsed `<meta name=description>` matches `_cities.csv` exactly for sampled suburbs.
- Contradictory evidence angle: attribute-level parse.
- Evidence anchor: `c02678ae` source.
- Recommended result: invalid; do not report.

---

## 4. Root-cause clusters

### Cluster `gallery-runtime-geometry`

- Findings/symptoms included: `SAFFRON-MC-GALLERY-FILTER-CLS-001`; `SAFFRON-MC-GALLERY-PHONE-SRC-002`
- Shared mechanism: the gallery's parser-visible static root and its client-rendered media/filter enhancements are separate layout owners; CSS reserves grid space but not the JS-owned header row, and media selection is DPR-gated.
- Surface evidence: 0.094 CLS at 390x844 DPR2 and 0.0688 at Product's 412x915 DPR1.75 CI profile; full-size phone image requests at DPR2.
- Mechanism evidence: `renderFilters()` inserts wrapped chips into an empty flex container; `PHONE_CARD_MEDIA` caps resolution at 1.75dppx.
- Lifecycle evidence: Product has repeatedly patched gallery performance/CLS (PRs #137, #144, #57, #68), indicating a need for a geometry/media contract rather than another isolated tweak.
- Why local patches may be insufficient: a fixed 160 px reserve is width-dependent and leaves a blank band on JS failure; the complete sampled 280–900px sweep has 202/160/118/76px bands at 303/411/545px transitions; a width-only media query needs visual quality review.
- Suggested status: keep independent, verify-first; do not inflate into a system root without ≥3 current manifestations.
- Representative cases that should be tested: 280/302/303/390/410/411/412/544/545/768/1024/1440 widths; DPR1.75/2/3; fresh/denied/granted consent; filters clicked before/after hydration; JS/module failure; WebKit/Firefox. The exact 280–900px geometry sweep and selected transition/font/CI checks are recorded in `GALLERY_REPAIR_BOUNDARY.md`; the remaining matrix is for the repair witness.
- Known exceptions: below 303px the row is 202px; 545px and wider have a three-row 76px filter area. The tested 160px reserve is not universal, and the initial 401px/501px breakpoints were wrong.

---

## 5. Value and cost assessment

- User/operator impact: a first gallery visit can move the visible photo grid and SEO content by 76–202 px after first paint depending on viewport; at Product's CI profile the measured movement is 118 px with CLS 0.0688 (below the hard 0.1 gate but still visible), and at 390 DPR2 it is 160 px with CLS 0.0941.
- Frequency or blast radius: `/gallery/` only; filter geometry was measured across 280–900px and at 1024/1440px; Lighthouse CLS was measured at 390 DPR2 and Product's 412 DPR1.75 CI profile on current head, plus the `c02678ae` baseline.
- Recurrence risk: medium; the static HTML and JS renderer can drift independently.
- Estimated repair size: small to medium. Reserving exact geometry or rendering static filters can remove the local shift, but both need an explicit JS/module-failure design, a single source of truth for filter definitions, and cross-browser verification.
- Regression risk: medium if a fixed height is used across breakpoints or if the `100svh` reserve is removed (measured worse).
- How many other findings this could absorb: one.
- Recommendation: verify-first / fix in Product with a responsive contract and exact-head Lighthouse + geometry witness; not an AuditRepo MASTER admission by itself until the verifier accepts it. Do not label it a currently failing CI gate: the CI-profile value is below 0.1.

For `SAFFRON-MC-GALLERY-PHONE-SRC-002`: park as a bounded necessary-improvement candidate only if Product wants to pursue the Lighthouse image-delivery estimate; do not implement without visual quality review.

For `SAFFRON-MC-PERF-CURRENT-003`: keep within #100; no new row.

For School and VCM: no active work; preserve zero-state / provider HOLD.

---

## 6. Suggested verification wave

- Package of findings: `SAFFRON-MC-GALLERY-FILTER-CLS-001` only.
- Questions the wave should answer: exact filter-row heights are now mapped 280–900px plus 1024/1440px; the remaining owner decision is whether to derive responsive reserves or share/generate static filter definitions with an explicit failure mode. Production/CrUX confirmation, WebKit/Firefox behavior, and a class-level contract for future JS-owned insertions remain open.
- Evidence-critical owners: Product gallery runtime and Lighthouse CI owner.
- Recommended witness angles: W1 surface (filmstrip/trace), W2 source (renderFilters/empty container), W3 artifact (exact Pages build), W4 browser (Lighthouse CLS + geometry), W6 history (prior gallery CLS repairs).
- What does **not** need global revalidation: home/cart/inquiry/consent behavior; School; VCM contracts.
- Possible outputs: one Product fix PR, a regression contract in `scripts/lighthouse_regressions.py` / Playwright geometry test, and a closure note in AuditRepo if accepted.

---

## 7. Suggested repair boundaries

- Local lane: reserve stable filter geometry (preferably derive from final rendered filters, not hard-coded one breakpoint) or emit filters from the server template; update the existing gallery regression contract.
- System lane: not warranted from one manifestation.
- Do not mix with: home hero LCP work (#100), consent logic, lightbox/Swiper fallback, image DPR policy (`SAFFRON-MC-GALLERY-PHONE-SRC-002`).
- Minimum regression witness: Lighthouse CLS ≤0.01 on `/gallery/` in 3 runs at 390 and 412 widths; rAF geometry shows no >1 px movement of `#galleryGrid` before user input; static reserve behavior preserved.
- Is live evidence actually required? yes for closure of user-facing CLS; no for the initial Product patch if exact-artifact and browser evidence are strong. CrUX p75 remains a separate #100 question.
- Required exact-head checks: Pages artifact build/audit, Lighthouse live + artifact, existing gallery/WebKit/Firefox suites.
- Is merge admission machine-enforced? yes for Product protected checks, per Product workflows; exact requirements must be read on the repair head.

---

## 8. Owner decisions

- Decision needed: whether Product wants to repair a real sub-threshold CLS now (0.0688 at the CI profile, 0.0941 at 390 DPR2) despite unknown CrUX, and which reserve strategy to use.
- Available options: (a) shared/generated static filter markup with a deliberate no-JS/module-failure state; (b) responsive reserved `min-height` derived from actual row geometry; (c) CSS `contain`/fixed row layout with font-independent metrics; (d) accept and wait for field data. The initial hard-coded breakpoint patch is not among the viable shortcuts.
- Trade-offs: static markup can leave inert controls without JS and duplicates definitions unless shared/generated; hard-coded reserves risk drift and leave a blank band on JS failure; waiting preserves a measurable stability defect but does not currently breach the hard 0.1 gate.
- Default recommendation: (a) or a shared source-generated filter list with responsive reserve; verify exact geometry before merge.

---

## 9. Summary for verifier

- Strongest new evidence: controlled A/B isolates `/gallery/` CLS to JS filter-row insertion, while removing the `100svh` reserve makes it worse (0.511). The initial 160px reserve reached CLS 0 but was proved incomplete at exact 303/411/545px transitions and below 303px. Corrected v2 matched geometry at every integer width 280–900px and reached CLS 0 in transition, font and CI-profile probes; JS/module failure and TBT variability keep it experimental. Current-head CLS is 0.094129 at 390 DPR2 and 0.068818 at Product's CI profile; the latter is below the hard 0.1 gate.
- Findings likely current when selected: one Product gallery CLS defect (real but sub-threshold at CI profile); one optional image-delivery improvement; existing #100 residual remains.
- Systemic clusters: none admitted; gallery runtime geometry is a local lane.
- Likely stale/invalid items: mobile cart inaccessibility, 100svh root-cause hypothesis, gallery best-practices defect, suburb meta mismatch, and any claim that this candidate currently breaks Product's CLS gate.
- Highest-value next work: verifier review of the gallery CLS candidate, then a bounded Product repair with responsive geometry contract. School zero and VCM HOLD are confirmed by independent build/tests. KESTREL #622 overlap is recorded in `PEER_OVERLAP.md`; do not duplicate its Telegram/VK/price/legacy findings or repeat its stale VK #563 / no-VK-lane overstatements.

---

## Files in this intake folder

- `REPORT.md` — this report;
- `EVIDENCE_INDEX.md` — file-by-file evidence map and command outcomes;
- `PEER_OVERLAP.md` — post-hoc KESTREL #622 / ARGENT #621 collision and claim-boundary calibration;
- `evidence/` — browser, Lighthouse, A/B, School, VCM and peer-overlap outputs;
- `GALLERY_REPAIR_BOUNDARY.md` — exact responsive repair-mechanism sweep, corrected v2 A/B, SSR alternative and failure-mode calibration;
- `artifacts/` — `gallery-cls-ab-summary.json` and `gallery-responsive-reserve-v2-summary.json` (machine-readable A/B matrices).

## Status boundary

All new observations are `candidate` / `reproduced-by-agent` with explicit evidence labels. No durable classification is claimed here.