# Active Bug Matrix — The Legendary Poet

**Role:** current verified engineering work only.  
**Owner of current source truth:** `FedorMilovanov/TheLegendaryPoet`.  
**Historical matrix:** `../archive/superseded/MASTER_BUG_MATRIX_2026-08-05.md`.  
**Consolidation evidence:** `../verification/2026-08-07-matrix-consolidation/REPORT.md`.  
**Latest targeted Product reverify (2027-01-01)** · [Source checks on `c6cbebbf`](../verification/2027-01-01-tlp-main-c6cbebbf-reader-community/REPORT.md). No active findings remain in this engineering matrix. Deployment, editorial decisions and outstanding PRs are tracked separately.

**Previous targeted Product reverify (2027-01-01)** · [Merged dependency repair on `fa1a50e0`](../verification/2027-01-01-tlp-main-fa1a50e0-dependency-closure/REPORT.md). Both advisories have cleared. Four findings were still open at that revision.

**Previous targeted Product reverify (2026-12-30 wave-19):** [Advisories & PR CI reverify `main@267d40f6`](../verification/2026-12-30-wave19-tlp-main-267d40f6-deps-and-pr-reverify/REPORT.md) — `npm audit --audit-level=moderate` on `main@267d40f6` reports `2` vulnerabilities (`vite@7.3.7` `GHSA-p4f5-76q4-ffq7` critical + `semver@6.3.1` `GHSA-rfgr-cjwv-66j6` moderate); refreshed open fix PR statuses (`#735` green, `#734` failing `Manual Browser QA` wait + `merge-certification`, `#738` draft failing `browser-qa` iPhone Safari + `Manual Browser QA` + `merge-certification`).
**Previous targeted Product reverify (2026-12-30 wave-14):** [Exact-head current-main audit `main@267d40f6`](../verification/2026-12-30-wave14-tlp-main-267d40f6-audit/REPORT.md) — admitted `5` reproduced current-main defects (`3 P1 + 2 P2`): `TLP-COMMUNITY-TARGET-AUTHORITY-001` (`56` vs `115` poems, `59` missing), `TLP-COMMUNITY-TURNSTILE-DEAD-SCRIPT-001`, `TLP-COMMUNITY-HELPFUL-COLLAPSE-AND-OFFLINE-STALL-001` (`30 → 10` helpful collapse + no `online` target-store recovery), `TLP-AUDIO-DEFERRED-TEARDOWN-001`, and `TLP-VITE-DEV-ADVISORY-001` (`vite@7.3.7` `GHSA-p4f5-76q4-ffq7`).
**Previous targeted Product reverify (2026-12-15):** [CI build input coverage terminal closure](CLOSURE_LEDGER.md#2026-12-15--ci-build-input-coverage-terminal-closure) — Product main `e3bd698b`; exact #722 tested/resulting tree identity, hosted exact-head and resulting-main gates, native classifier replay 28/31 misses → 0/31, eight extra controls PASS. Retire only `TLP-CI-BUILD-INPUT-COVERAGE-001`. Product #343/#698/#704 remain open and are not disposed by this bounded closure. No whole-project ZERO or physical iPhone claim.
**Previous targeted Product reverify (2026-12-11):** [live picker interaction and scoped WebKit promotion witness](CLOSURE_LEDGER.md#2026-12-11--production-picker-interaction-witness-and-scoped-webkit-promotion) — Product main `3859a64a`; the missing #659 production picker interaction witness is complete (4/4 native Chrome desktop/touch-emulated contours, exact live SHA before/after). Retire only `TLP-POEM-PICKER-OVERLAP-001`. #685 remains active; #650 Reader and physical-iOS acceptance remain independent. Resulting-main strict WebKit paint passed, but its full core Browser QA has a separate flaky Reader contour. No whole-project ZERO claim.
**Previous targeted Product reverify (2026-12-10):** [current-main global integration reverify](../reverify/REVERIFY_94c8d4fd_2026-12-10_global-integration-audit.md) — Product main `94c8d4fd`; #659 is merged and post-deploy screenshots are read back, but production picker-open/return proof remains incomplete; a new release-certification input-coverage root is active under Product #685. This is a targeted reverify, not whole-project completion.  
**Latest terminal human-backed community security proof (2026-11-05):** [production signed-session adversarial PASS](../reverify/REVERIFY_39227d2_2026-11-05_community-live-human-proof-closure.md) — two distinct human-backed signed actor sessions, exact-row D1 cleanup and terminal P1 retirement; historical pre-proof currency is retained at `../reverify/REVERIFY_1a9f1b3_2026-10-29_comm-owner-currency.md`.
**Closure history:** `CLOSURE_LEDGER.md`.  
**Historical integrity audit:** `../verification/2026-09-06-ssot-matrix-integrity-audit/REPORT.md`.
**Latest targeted offline disposition:** `../reverify/REVERIFY_010d23f_2026-11-03_offline-navigation-cold-warm.md` — cache-availability controlled Chromium/Android/iPhone Safari proofs; invalid old P2 ErrorBoundary-reset diagnosis; no Product mutation.
**2026-11-04 label-in-name closure:** [Product #549 and resulting-main release witness](../reverify/REVERIFY_4ad5cf4_2026-11-04_label-in-name-closure.md); only this repaired P2 is retired.
**2026-11-04 portrait hit-test retirement:** [Product #548 and exact-main browser census](../reverify/REVERIFY_4ad5cf4_2026-11-04_floated-portrait-hittest-closure.md); legacy P2 root removed after current-main pointer verification.
**2026-11-04 document outline closure:** [Product #554 and cross-browser heading census](../reverify/REVERIFY_01d40f7_2026-11-04_document-outline-closure.md); structural P3 removed only after full resulting-main release certification.
**2026-11-05 WCAG 1.4.12 text-spacing P2 release-certified closure:** [Product #556, exact-head browser and succeeding-main QA](../reverify/REVERIFY_d090892_2026-11-05_text-spacing-closure.md); only `SYS-TLP-TEXT-SPACING-ROBUSTNESS` is retired.
**2026-11-05 semantic-theme contrast P2 release-certified closure:** [Product #557 and exact resulting-main Browser QA/Brand Deep Audit/Pages](../reverify/REVERIFY_32d7114_2026-11-05_semantic-contrast-closure.md); only `SYS-TLP-THEME-SEMANTIC-COVERAGE-RESIDUAL` is retired, leaving the separate human-backed Turnstile P1.
**2026-11-05 human-backed community security P1 terminal closure:** [production signed-session adversarial PASS](../reverify/REVERIFY_39227d2_2026-11-05_community-live-human-proof-closure.md); Product #497 and AuditRepo #437 closure evidence, two distinct normal-browser sessions, concurrency/idempotency/conflict/unknown-target checks and exact-row cleanup. Last active P1 retired.
**2026-11-04 fragment-navigation P2 release-certified closure:** [Product #555 and resulting-main exact-tree/browser/Pages witness](../reverify/REVERIFY_185c900_2026-11-04_fragment-navigation-closure.md); this single fixed root is retired.
**2026-11-04 modal-exit lifecycle closure (conditional):** [Product #551 full PR proof; resulting-main release gate](../reverify/REVERIFY_b850ef6_2026-11-04_modal-exit-lifecycle-closure.md).
**Historical broad current-main audit (2026-10-24):** `../verification/2026-10-24-current-main-audit-reopen/REPORT.md` — its eleven-P2/one-P3 snapshot was superseded by later scoped retirements and is not the current active-row count.
**Historical full-row currency baseline (2026-09-08):** `../reverify/REVERIFY_cf78d58_2026-09-08_active-row-currency.md` — the prior 18-row surface was rechecked against the exact Product source promoted by Hall #466 and then bound to resulting `main@cf78d58f0bef479e77a0265dd14111bc7d0c44db` by identical tested/resulting tree identity. `TLP-RATING-URLSTATE-001` and `TLP-AUDIO-COMPLETION-001` were retired there. The subsequent bounded Product #468 transaction changed only the reduced-motion root and closed `TLP-A11Y-MOTION-001`; Product #470 then changed only the reading-progress root and closed `TLP-READING-PROGRESS-001`; Product #472 changed only the bounded HOME-media root and closed `TLP-HOME-MEDIA-PERF-001`; Product #476 changed only the bounded secondary-data containment root and closed `TLP-SECONDARY-DATA-001`; Product #479 changed only the bounded rating-source authority root and closed `TLP-RATING-SOURCE-001`; Product #481 changed only the bounded authoring identity/registry/portrait release-contract root and closed `TLP-AUTHORING-ID-001`; Product #483 changed only the bounded audio-session persistence/convergence root and closed `TLP-AUDIO-SESSION-001`; Product #485 plus residual #487 then closed the bounded canonical Search inventory/deep-link/text-authority root `TLP-SEARCH-001`, each Product transaction with tested=resulting tree proof. Product #489 then closed the bounded reader rating-methodology/sample-size root `TLP-RATING-METHOD-001`, also with tested=resulting tree proof; Product #491 then closed the bounded legacy-route hosting contract root `TLP-ROUTE-REDIRECT-001` with tested=resulting tree proof. The prior remaining 6 roots were not reclassified by those bounded waves. A bounded 2026-09-12 external GA4 authority check added one independent P2 control-plane root; Product #501 subsequently closed only `TLP-ANALYTICS-ROUTE-001` with tested=resulting tree identity and terminal resulting-main browser/deploy proof. Product #502 then closed only `TLP-A11Y-RUNTIME-001` with the same tested=resulting tree discipline plus Chromium/Android and fresh-process iPhone Safari outcome proof. Product #504 then closed only `TLP-ANALYTICS-CONSENT-001` with cross-tab grant→deny→re-grant provider lifecycle proof in Chromium and iPhone WebKit plus terminal resulting-main browser evidence. Product #505 subsequently merged the production community live certifier and advanced `TLP-COMM-ABUSE-001` to a human-backed adversarial-proof-only boundary without closing it. Product #506 closed the remaining `TLP-AUDIT-004` false-green surface with exact comment-fidelity and real keyboard/pointer contrast outcomes. Product #494 repaired the discovery-state/IndexNow authority; the later terminal Pages mismatch was then closed by Product #507, which unified public canonical/OG/JSON-LD/sitemap/feed/legacy-alias URLs on the terminal trailing-slash authority while preserving logical SPA router paths. The same #507 merge also carried the independently reviewed light-theme focus-ring repair from superseded Product #508, and both roots have exact-head plus resulting-main browser proof. Product #510 then closed the external GA4 property/stream root after manual Admin authority proved stream `Poet` (`15336366137`) owns production `G-6NT4248RKK`, the canonical gtag queue-shape defect was repaired, and a fresh production consented visit received HTTP 204 from Google's live `/g/collect` endpoint for `page_view`.

This file is intentionally short. Closed, absorbed, stale, invalid and superseded findings do not remain here merely to preserve history.

## ✅ ЗАКРЫТО (0)

No closed row is retained in this matrix. Solved roots leave the active surface in the same wave that closes them; their durable provenance lives in `CLOSURE_LEDGER.md`, `SYSTEM_THEMES.md` and the verification packages.

Earlier retirements include `TLP-COMMAND-COMBOBOX-SEMANTICS` and `TLP-MOBILE-SECTION-CHIP-INERT` (both fixed by Product #548; current-main Chromium, axe and iPhone WebKit [reverified](../reverify/REVERIFY_ab57d75_2026-11-03_command-chip-owners.md)), `TLP-STATIC-PAGE-NESTED-MAIN-LANDMARKS` (fixed in Product #548, current-main Chromium/axe reverified 2026-11-03 [report](../reverify/REVERIFY_ab57d75_2026-11-03_nested-main-landmarks.md)), `TLP-OFFLINE-ERROR-BOUNDARY-HOME-RECOVERY` (invalid root-cause attribution: cold offline Home route assets unavailable, warm SPA route recovers; Product main `010d23f`, 2026-11-03 [reverify](../reverify/REVERIFY_010d23f_2026-11-03_offline-navigation-cold-warm.md)), `TLP-DEPENDENCY-ADVISORY-RESIDUAL` (Product #522, resulting-main verification 2026-10-24), `TLP-ANALYTICS-PROPERTY-001` (Product #510, verification 2026-09-13), `TLP-DISCOVERY-001` (Product #507, verification 2026-09-13), `TLP-A11Y-FOCUS-CONTRAST-001` (Product #507 carrying superseded #508 fix, verification 2026-09-13), `TLP-AUDIT-004` (Product #506, verification 2026-09-13), `TLP-ANALYTICS-CONSENT-001` (Product #504, verification 2026-09-12), `TLP-A11Y-RUNTIME-001` (Product #502, verification 2026-09-12), `TLP-ANALYTICS-ROUTE-001` (Product #501, verification 2026-09-12), `TLP-ROUTE-REDIRECT-001` (Product #491, verification 2026-09-11), `TLP-RATING-METHOD-001` (Product #489, verification 2026-09-10), `TLP-SEARCH-001` (Product #485 + residual #487, verification 2026-09-10), `TLP-AUDIO-SESSION-001` (Product #483, verification 2026-09-10), `TLP-AUTHORING-ID-001` (Product #481, verification 2026-09-10), `TLP-RATING-SOURCE-001` (Product #479, verification 2026-09-10), `TLP-SECONDARY-DATA-001` (Product #476, verification 2026-09-09), `TLP-HOME-MEDIA-PERF-001` (Product #472, verification 2026-09-09), `TLP-READING-PROGRESS-001` (Product #470, verification 2026-09-09), `TLP-A11Y-MOTION-001` (Product #468, verification 2026-09-08), `TLP-RATING-URLSTATE-001` (Product #438, verification 2026-09-08), `TLP-AUDIO-COMPLETION-001` (Product #439, verification 2026-09-08), `TLP-A11Y-STATUS-001` (Product #437, verification 2026-09-06), `TLP-SHELL-NOISE-001` (Product #435, verification 2026-09-06), `TLP-AUDIO-RELEASE-001` (Product #433, verification 2026-09-06), `TLP-THEME-001` and `TLP-A11Y-CONTRAST-001` (Product #426, ledger entry 2026-08-20), and `TLP-READER-TEXT-001` (Product #427, ledger entry 2026-08-24).

## 🟠 P1 — ОТКРЫТО (0)

| ID | Status | Current evidence | Required terminal outcome |
|---|---|---|---|

## 🟡 P2 — ОТКРЫТО (0)

| ID | Status | Current evidence | Required terminal outcome |
|---|---|---|---|

## 🟢 P3 — ОТКРЫТО (0)

| ID | Status | Current evidence | Required terminal outcome |
|---|---|---|---|

**2026-11-24 W113 targeted release recheck:** [exact-tree Safari release and remaining independent defects](../reverify/REVERIFY_f9b5cb3_2026-11-24_safari-release-and-residuals.md) supersedes W93's red release boundary for Product #618 only. Its resulting-main Pages, Browser QA and Brand Deep Audit passed, but later #615 on identical runtime reproduced the original exit failure; #343 remains open. At that anchor the dialog lifecycle/focus and optional-module containment roots remained active. Neither the earlier zero-row snapshot nor this bounded closure is a terminal whole-project attestation. Hall remains owner-deferred.

**2026-11-26 — optional poet module containment:** Product #638 has exact-head and resulting-main release proof; only `SYS-TLP-OPTIONAL-POET-MODULE-CONTAINMENT` is retired. See [closure ledger](CLOSURE_LEDGER.md#2026-11-26--optional-poet-module-containment-certified-and-retired). The independent dialog root remains open.

**2026-11-28 W34 — dialog lifetime/focus release-certified closure:** Product #627, tested and resulting-main tree `a8ab6449eb5ebf0508df4283054685cd5d6dfe15`, resulting main `d1952d56`. All nine resulting-main workflows succeeded, including all five Browser QA jobs and Pages. Later main `056daf7e` changes only twelve documentation paths. The last active P2 is retired; see [closure ledger](CLOSURE_LEDGER.md#2026-11-28--dialog-lifetime-and-focus-release-certified). Zero current registered engineering rows is not a claim of whole-project completion, physical iPhone certification or future absence of regressions.

## Summary

| Категория | Количество |
|---|---:|
| Закрыто (fixed) | 0 |
| **P0 открыто** | **0** |
| P1 открыто | 0 |
| P2 открыто | 0 |
| P3 открыто | 0 |
| Рефакторинг | 0 |
| AuditRepo | 0 |
| **Всего открыто (матрица)** | **0** |

Current architecture selection: **none**. Historical Hall #369 remains terminally closed. Product #465/#466 is now a separately completed bounded production-web transaction; documentary rights, human offline approval and full-museum scale-out remain outside the active engineering matrix unless a new verified software root is established.

## Explicitly outside this matrix

- Production Cloudflare Worker/D1 readiness and the legitimate two-persona Turnstile-backed adversarial proof are now directly documented in the [terminal human proof](../reverify/REVERIFY_39227d2_2026-11-05_community-live-human-proof-closure.md); no simulated tokens or challenge bypass were used. This is not a general claim that all future community abuse is prevented; reopen only on new reproducible production contrary evidence.
- Current canonical poet portrait origin is not inferred; future portrait provenance is owned by the authoring release contract while Product #270 owns longform visual provenance.
- Current sampled published essay image blocks explicitly classify `kind`; missing-kind→archive remains fail-closed authoring/audit hardening, not a current mislabel claim.
- Community form labels/help, RatingStars keyboard radiogroup semantics, shared external-link hygiene, Breadcrumb current semantics, ArticleImage dialog ownership and TrackReleaseCard interactive nesting were rechecked as correct; do not reopen them.
- No current stored-comment raw-HTML/XSS path was established in inspected rendering; React renders comment text as escaped string content.
- No current future-dated published release, current master-replacement corruption witness, or current onClick-only MagneticButton usage was established.
- Bottom essay-series navigation is present after narrative content and passed 24/24 desktop/mobile pointer/keyboard activations. Current Product has no timed circular auto-advance control; the apparent circle is the decorative hover cursor. Any countdown navigation is a new UX decision, not a current implementation defect.
- `AudioPlayerProvider` sits above lower ErrorBoundaries, but no normal current provider-level render throw witness was established; topology alone is not promoted.
- Legacy redirect hosting was terminally closed by Product #491 with initial static-host response proof; do not reopen it absent new contradictory production evidence.
- Hall documentary rights, human `offlineVisualApproval` and full-museum scale-out are owner/legal/product-roadmap boundaries and are not silently converted into engineering bugs here.

## Lifecycle rule

`VERIFY → one root cause → one owner → PR → exact-head gates → Browser QA where behavior warrants it → merge → AuditRepo closure → remove from this matrix.`

A row leaves this file when closed, absorbed, invalid, stale, parked or converted into an owner decision. Durable evidence stays in the closure ledger, system themes, verification report or archive.
