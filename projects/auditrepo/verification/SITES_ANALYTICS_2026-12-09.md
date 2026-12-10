# Sites Analytics — cross-project evidence and recovery handoff (2026-12-09)

## Purpose and authority

Consolidated, sanitized record of the W01–W16 Sites Analytics work, for continuity when the originating chat is unavailable. The existing coordination issue is [SEO MAX #589](https://github.com/FedorMilovanov/AuditRepo/issues/589). This document is historical evidence and a recovery/navigation aid, **not** another MASTER, a live deployment registry, or permission to write in another agent's Product scope.

Owner constraints: FREE FIRST, official API before browser automation, one existing collector and one Product writer per scope. Do not copy private analytics payloads, account identities, credentials, OAuth client files, signed export URLs, cookies, or raw logs into this public repository. Private numerical findings remain in the local report store. Current provider access, source revisions, CI and Product issue dispositions must be rechecked before action.

## 1. Delivered system and operational recovery

Windows store: `%LOCALAPPDATA%/SitesAnalytics/` on the owner's authorized computer. This is the operational source for private reports, scripts, logs and OAuth credentials. No provider credentials are stored in AuditRepo.

- Direct, read-only official APIs verified: Google Search Console, Google Analytics Admin and Data, YouTube Data and Analytics, Yandex Webmaster and Metrika (including the existing Maps-associated counter). No new paid subscription. Do not mistake counter access for a verified business-profile integration.
- Four website projects plus YouTube: Milovi Cake, Milovi School, The Legendary Poet, Gospod Bog. GSC and Yandex search, GA4 where available, Metrika and YouTube are distinct sources. No GA4 property for School/GB was confirmed in the examined account.
- The collector aligns a settled 30-day window with the preceding 30 days, ending at local date minus four days by default. Exact-date reports are possible. Separate staging, validated schema-2 combined report, last-good retention on failure, retry ceilings for transient errors, Windows exclusive locks and explicit incomplete/missing data handling.
- One scheduled task: `SitesAnalytics-Daily`, 09:00 Windows local time, interactive user, StartWhenAvailable, IgnoreNew, bounded runtime. `last-run.json` is the run witness; do not infer success solely from the presence of a report.
- W06 passed 19 contract/operations tests; W07 project-specific readbacks and missing/stale handling; W12 eight anomaly tests; W13 six OAuth-health tests. These are historical test results across waves, not an assertion that all were rerun together on every later revision.
- OAuth originally used an External Testing desktop client. Owner created and authorized a Personal Mode desktop client, enabled all five Google APIs; migration verified new client identity and retained the previous token backup locally. Full scheduled collection on 9 December at 17:12 Windows time completed in ~31 seconds, exit 0, schema 2 fresh, no issues, with matching anomaly output. The seven-day Testing rule does not apply to Personal Mode, but revocation/expiry for other reasons remains possible. Do not publish or delete the previous project/tokens indiscriminately.
- Auth failures are distinguished from traffic changes: missing/invalid token, invalid grant, refresh/network failure; do not silently open an auth dialog in a scheduled collector. Reauthorization requires the owner and an explicitly authorized matching Desktop client; do not create synthetic data or grant write scopes.

### Existing local implementation

| File / component | Purpose |
|---|---|
| `authorize_and_probe.py`, `auth_health.py`, `api_retry.py` | Read-only Google auth/API, explicit auth failure classification, bounded transient retry |
| `collect_google_report.py`, `collect_yandex_report.py`, `collect_combined_report.py` | Source-specific collection and aligned validated publication |
| `report_contract.py`, `run_lock.py`, `daily_run.py` | Schema/period contract, locking, scheduler health and last-good retention |
| `read_project_report.py`, `OPERATIONS.md` | Project-scoped private readback and operational instructions |
| `detect_anomalies.py` | Integrated local detector, not a second scheduler or automatic Product writer |
| `test_report_contract.py`, `test_ops.py`, `test_anomalies.py`, `test_auth_health.py` | Regression tests |
| `migrate_personal_oauth.py` | One-time migration; do not rerun routinely or open consent unnecessarily |

Recovery on the authorized computer (PowerShell):

```powershell
$b = Join-Path $env:LOCALAPPDATA 'SitesAnalytics'
Get-ScheduledTaskInfo -TaskName 'SitesAnalytics-Daily'
Get-Content -LiteralPath (Join-Path $b 'last-run.json') -Raw
python (Join-Path $b 'daily_run.py') --check
python (Join-Path $b 'read_project_report.py') --help
```

Only inspect/report private payloads in the owner's authorized environment. The actual Windows scheduled task should be started only for a purposeful current readback, not in an infinite retry loop. The project-scoped reader is preferred over manual copies. Arena access to local storage is not independently guaranteed: test actual connector access; otherwise ask the owner for a suitably sanitized aggregate or approved private transfer.

## 2. Research index (private report names; relative to local reports/)

These names locate the existing evidence; the contents are intentionally not attached to public Git. Exact data dates, query parameters, report source and limits belong to the private payloads. Treat a missing file as missing evidence, not zero.

| Waves | Local evidence | Retained findings / use |
|---|---|---|
| W04–W07 | `combined-YYYY-MM-DD.json`, `google-YYYY-MM-DD.json`, `yandex-YYYY-MM-DD.json`; `last-run.json` in root | Aligned project baselines, production-host GA4, YouTube, Maps, validator and last-good report. Use for comparable current periods. |
| W08 | `research-2026-12-05.json` | Page/query-level GSC changes and YouTube format decomposition; separate Shorts views and long-form watch time. Do not infer demand or rank causality from one window. |
| W08 | `cake-wedding-84-settled.json` | Exact owner-requested pre/post wedding windows (12–25 Oct and 27 Oct–9 Nov), both fully settled. Positive short-window result but not causal proof. |
| W09 | `cake-loss-diagnostics-2026-12-05.json`, `school-consent-w09.json` | Cake wedding/bento declined in later search window; device/country/query diagnostics and live canonical checks. School consent loader works on examined homepage; no provider transport allowed during controlled test. |
| W10 | `cake-release-meta-w10.json`, `index-school-w10.json` | Wedding/bento had a common early-November spike; baseline sensitivity means no simple single-release attribution. Source metadata comparison is not exact deployment evidence. Google URL inspection checks passed at observed time. School counter active and genuine visits present. |
| W11 | `yandex-url-overlap-w11.json`, `aligned-canonical-w11.json`, `cake-yandex-export-w11.json` | Available Yandex URL rows and GSC page rows for 22 Nov–5 Dec; wedding/bento weak in both search engines at that point. Homepage variants outperform specialist bento landing for some queries; not proof of duplicate indexing. Existing historical Yandex export request for two paths and three settled windows accepted using verified free allowance; last known IN_PROGRESS. |
| W12 | `cake-conversions-w12.json`, `anomalies-YYYY-MM-DD.json` | GA4 Admin verifies generate_lead configured; both providers record lead handoffs. Repeated handoff events are not distinct customers or orders. |
| W14 | `measurement-integrity-w14.json`, `cake-host-guard-w14.json` | Cake test-host traffic still recorded through 8 Dec; deployed consent loader reproduced provider-load attempts on localhost and synthetic preview after consent. GB counter identity mismatch and no measured visits in examined window. |
| W15 | `school-search-coverage-w15.json`, `school-source-aligned-w15.json` | All 155 examined search URLs HTTP 200, shared loader and correct ID present in HTML; unsampled organic landing/source data, both Yandex and Google. |
| W16 | `school-path-reconciliation-w16.json`, `school-runtime-w16.json` | Path-normalized same-window Yandex click vs Yandex organic visit comparison. Coverage discrepancy differs across pages. Eight independent Chromium replay scenarios (four articles, two widths) initialize correct counter only after grant, with provider traffic blocked; no measurement receipt claim. |

Additional School evidence files inventoried in the local store (parallel work; their contents are not adjudicated by this W17 preservation pass): `school-consent-matrix-w16.json`, `school-page-consent-w15.json`, `school-path-aligned-w16.json`, `school-search-attribution-w15.json`. The complete local snapshot includes these as well as the primary W01–W16 files; inspect the original evidence before adopting any separate conclusion.

Relevant local diagnostic scripts include `research_search_video.py`, `research_conversions_w12.py`, `measurement_integrity_w14.py`, `cake_host_guard_w14.py`, `school_search_coverage_w15.py`, `school_sources_w15.py`, `school_path_reconciliation_w16.py`, `school_runtime_w16.py`. Use the saved report first, then rerun the minimum meaningful current diagnostic.

Historical export: run `python cake_yandex_export_w11.py` from the existing store **without --submit** to check the original task. Do not create a duplicate export, spend paid quota, expose signed URL or treat an unfinished task as a completed dataset. Verify official download response schema and archive safety before processing; preserve original receipt. Last status rechecked during W16: IN_PROGRESS.

## 3. Product findings and disposition

| Subject | Last verified disposition | Canonical handoff / authority |
|---|---|---|
| Cake lead configuration | GA4 Admin confirms key event; closed configuration scope. No proof of completed orders, do not add Google and Yandex counts. | [Cake #82](https://github.com/FedorMilovanov/Milovi_Cake/issues/82) |
| Cake wedding SEO | Settled window obtained, later decline independently seen. Preserve windows, baseline sensitivity, no attribution of causality to one code change. Historical export pending. | [Cake #84](https://github.com/FedorMilovanov/Milovi_Cake/issues/84), [W08](https://github.com/FedorMilovanov/Milovi_Cake/issues/84#issuecomment-7539835636), [W10](https://github.com/FedorMilovanov/Milovi_Cake/issues/84#issuecomment-7540204076) |
| Cake production analytics integrity | Confirmed live loader environment-guard gap, actual local-host records. Existing Product issue open at last check. | [Cake #223](https://github.com/FedorMilovanov/Milovi_Cake/issues/223); existing authorized Product MAX |
| GB production counter/delivery | Old GitHub Pages counter referenced on live homepage/article, correct current-domain counter confirmed by Management API, neither reporting visits in examined period. Maps route requires loader inspection; ID substitution alone is not delivery proof. Open at last check. | [GB #2517](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2517); SYSTEM MAX; separate [smoke #2484](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2484) |
| School | Mass missing instrumentation ruled out in examined URL set; selected consent/init checks PASS. Actual provider receipt, attribution and consent-rate explanation are not proven. No new code defect established by these checks. | Existing School MAX only if new reproducible defect is found; [SEO MAX #589](https://github.com/FedorMilovanov/AuditRepo/issues/589) |
| Poet and YouTube | Aligned reports and format breakdown available. No unsupported conclusion that ranking/Shorts growth equals business value. | Existing SEO/content and video-channel-manager owners |

The W14 Cake and GB issues are deliberately distinct from closed Cake technical-integration scope and the GB smoke-only issue. Do not create duplicates, new MASTER rows automatically, or parallel Product branches. Current status in source issue/PR prevails over this snapshot.

### Acceptance of unresolved product work

- Cake #223: canonical exact production-origin policy for vendor transport; localhost/preview blocked even with persisted consent, production after consent works, no transmission before consent/after denial, lead-handoff semantics intact, no artificial visits. Verify deployed source and later hostname-segmented data. Historical polluted records need not disappear.
- GB #2517: correct domain-specific counter identity, exact shared/runtime route initialization, consent behavior, deterministic fixtures without live tracking, actual deployment and natural future provider data. No claim that a smoke PASS guarantees delivery.
- School: preserve consent; do not disable it to inflate counts. Different click/visit definitions, referrer attribution, opt-in and blocking may explain part of disparity. If new evidence warrants, compare browser/route/source slices with matching windows; only create Product work for a reproducible defect.
- Pending historical export: retrieve original free task when ready, compare exact path/windows, distinguish missing data from zero; no resubmission.

## 4. Interpretation and next useful work

Anomaly detector initial thresholds: meaningful absolute volume plus 30% relative change; minimum click volume and absolute delta, minimum impressions and absolute delta, and a measurement-coverage proxy. Proxy flags are investigations, not defects or consent estimates. The detector stores source-generation identity and rejects invalid/stale input. Reports overlap across metrics; do not sum alerts as independent defects. Calibrate with accumulated evidence instead of adding arbitrary gates.

Content research should prioritize actual search intent, page/query opportunity, baseline stability and verified editorial facts. For Cake investigate wedding/bento search intent and specific commercial page usefulness; for School use mature page/query evidence before editorial change; for Poet/GB avoid manufacturing thin pages or claiming indexability from mere HTTP 200. No automatic content publishing, rank guarantees, paid export or synthetic traffic. Existing issue owners implement and certify confirmed necessary work.

Public navigation:
- [W07: official reporting and project reader](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7539521698)
- [W11: aligned search evidence](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7540255145)
- [W12: conversion and anomaly detector](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7540701374)
- [W15: School coverage](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7556116130)
- [SEO MAX coordination and FREE FIRST policy](https://github.com/FedorMilovanov/AuditRepo/issues/589)
- [Official GSC API reference](https://developers.google.com/webmaster-tools/v1/api_reference_index), [Yandex query analytics](https://yandex.ru/dev/webmaster/doc/ru/reference/host-query-analytics), [Google Analytics Data API](https://developers.google.com/analytics/devguides/reporting/data/v1), [YouTube Analytics API](https://developers.google.com/youtube/analytics), [Yandex Metrika API](https://yandex.ru/dev/metrika/).

## 5. Retention boundary

This repository preserves the methods, decisions, references, evidence filenames and recovery instructions. Raw research and operational code are held locally; this public document is not a full off-device backup. W17 local snapshot verified: `backups/research-20261209T160127Z.zip` under the same private store. It contains 24 report JSONs, 39 Python scripts, `OPERATIONS.md`, `last-run.json`, and an internal SHA-256 manifest for the 65 source files. ZIP CRC, exact entry set, individual hashes and source-file readback all passed. OAuth JSON/client files, token backups, environment files and raw logs were not selected. This is a local recovery copy, not a second off-device backup; owner-controlled private storage is still needed for protection against loss of the computer/disk. No secrets or private business analytics are to be included in this repository. Follow the [security policy](../../../SECURITY.md) and [concurrent edit protocol](../../../CONCURRENT_EDIT_PROTOCOL.md).


## 6. Continuation and superseding dispositions — 2026-12-10

Sections 1–5 preserve the original W01–W16 snapshot; this section updates the disposition, not another register. Parallel analyst wave numbering overlaps; use the actual filenames and linked evidence, not the ordinal, to identify work. Keep one active Product writer per scope.

- **Preservation:** #717 merged at `a99a83bb`, exact pre-merge and post-merge validators each 2/2 PASS. Original document independently read back from main.
- **Operational health:** the previous false-positive `--check` path was repaired in the existing collector; validates last-run status, exact report generation, anomaly schema, windows and source identity. The project reader uses that check. The anomaly tests now use synthetic fixtures instead of mutable private reports. Full 41-test regression PASS and real scheduled task successful (9 Dec). See [parallel W23](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7560411176) and [W24](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7562268930). No second scheduler or collector.
- **Cake #84 CLOSED completed:** original fixed settled GSC windows fully evaluated, with page/site/neighbor controls, returned query joins, daily and device evidence and indexing readback. Early-November spike and later decline do not establish causal copy success or failure. No automatic rewrite/revert. [Closure evidence](https://github.com/FedorMilovanov/Milovi_Cake/issues/84#issuecomment-7562320824).
- **Historical free Yandex export COMPLETE:** original accepted request returned SUCCESS, original gzip downloaded over HTTPS without forwarding OAuth. SHA-256, CSV header, duplicate/date/path constraints verified. Both paths and all three windows represented, but returned date/query/region rows sparse; recent-window row sums match W11 URL report. Missing rows are not zero, do not claim exhaustive page totals or causal SEO effects. No resubmission or paid consumption. The earlier IN_PROGRESS notes are historical. [Supplementary finding](https://github.com/FedorMilovanov/Milovi_Cake/issues/84#issuecomment-7565061438).
- **Cake #223 remains OPEN:** implementation now in existing [PR #226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226), following merge of #224. Exact canonical origin guard on transport, goal and LCP, preserve consent, positive tests use isolated canonical origin with local bytes. Prior isolated candidate 14/14 PASS. Current PR is not a deployed fix. Old CI failure on asset revision mismatch fixed by coordinating two actual versioned HTML references; subsequent Lighthouse guard failure addressed at HEAD `5593346a` with original SW epoch and next consent revision. Old WebKit run had one image readiness timeout in unchanged gallery test, 217 passed; the contact recovery cases passed. This does not exclude indirect regression. Current native CI and exact deployed readback still required, followed by natural hostname-segmented data. Do not duplicate the writer or close #223 upon merge alone.
- **GB #2517 remains OPEN, protected SYSTEM scope:** legacy runtime coupling confirmed in actual source, 13 HTTP responses and 5 intercepted browser cases; map shell bypass observed. No competing implementation or silent change to counter policy. [Runtime evidence](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2517#issuecomment-7560730295).
- **TLP #633 remains OPEN:** first-response static author content absent in checked live pages, hydrated H1 and Google indexing verified; no urgent indexing failure or causal CTR proof. Existing [PR #633](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/633#issuecomment-7558593436) already addresses static author body. Keep existing writer.
- **School and content opportunities:** prioritize Cronut definition/inventor, brigade role terminology, tuiles recipe intent; no title rewrite merely from low CTR. [W18 evidence](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7557756521).
- **YouTube:** independent watch-minute and subscriber-gain top-25 reports for two settled windows; all 74 unique video IDs resolved. Distinct Shorts reach and long-form watch time; no causal cross-format conversion claim. [VCM #795](https://github.com/FedorMilovanov/video-channel-manager/issues/795#issuecomment-7560761325).
- **Parallel Cake intent research:** no material bento internal-link coverage deficit demonstrated; same-day URL overlap not proof of harmful cannibalization. Actual bento journey opportunity is an optional consent-safe messenger/brief flow, not a proved ranking defect. [Query alignment](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7558841524), [link graph](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7559685198), [purchase journey](https://github.com/FedorMilovanov/AuditRepo/issues/589#issuecomment-7560348570). No competing Product work here.

### Local evidence extension

Relative to `%LOCALAPPDATA%/SitesAnalytics/reports/`; inspect the original file before using private figures.

| Evidence | File(s) |
|---|---|
| School/Poet low-CTR triage | `seo-content-opportunities-w18.json`, `seo-live-metadata-w18.json` |
| Fet browser/index | `poet-fet-heading-w19.json`, `poet-fet-index-w19.json` |
| GB map runtime | `gb-map-analytics-w20.json` |
| YouTube independent rankings | `youtube-value-rankings-w20.json` |
| Wedding settled controls | `cake-wedding-84-final-controls-w21.json` |
| Cake origin candidate | `cake-host-guard-w21-candidate.json`; exact patch in parent store |
| Historical Yandex | `cake-yandex-export-w22-original.bin`, `cake-yandex-export-w22-manifest.json`, `cake-yandex-export-analysis-w22.json` |
| Parallel intent research | `cake-intent-map-w20.json`, `cake-live-intent-w20.json`, `cake-bento-query-daily-w20.json`, `cake-internal-links-w21.json`; other retained reports in snapshot |

New private snapshot `backups/research-20261210T033256Z.zip` verified on authorized Windows host: 105 source files (43 report artifacts, including original compressed Yandex payload, 58 Python scripts, four operational/patch files), internal manifest and per-file SHA-256/readback/CRC PASS. All eight explicitly required continuation artifacts present. This supersedes W17 snapshot as the latest known complete local research backup, while preserving the previous archive. No OAuth JSON/client files, token backups, environment files or logs selected. Still same-device, not disaster recovery against disk loss. No private payload or signed URL added to AuditRepo.

Current remaining technical obligations are the existing Product lanes Cake #223/#226, GB #2517 and TLP #633. The W25 local collector run and five project readers were verified on 10 Dec; this does not expose GSC Product enhancement reports. GSC Wizard currently returns `payment_required` and Supermetrics Search Console (`GW`) `NOT_AUTHENTICATED`, so Cake #145 remains provider-blocked in the project work queue. The historical Yandex export is complete. For coordination use [SEO MAX #589](https://github.com/FedorMilovanov/AuditRepo/issues/589). Re-resolve current PR/CI status before writes.


## 7. W25 — operational calendar, current gates and superseding backup — 2026-12-10

This section supersedes only the local-backup pointer and current operational statuses in §6; prior evidence and decisions remain intact.

- **Scheduled health calendar corrected and exercised on the authorized Windows host.** The current report selector now distinguishes the 09:10 local due boundary from midnight: before the deadline, the previous scheduled report remains current unless a new-day attempt has already occurred; a failed early attempt remains visible; after the deadline the new report is required. An old attempt cannot extend the deadline. The actual existing `SitesAnalytics-Daily` task was manually started once at 06:46 local and completed exit 0; next scheduled run remains 09:00. Do not describe that manual run as an unattended scheduled run.
- **Regression verification:** `python -m unittest discover -v -p 'test_*.py'` → 48/48 PASS. `daily_run.py --check` → `scheduled_ok=true`, report end 2026-12-06, exact report/anomaly generation match, exit 0. `read_project_report.py {cake,school,poet,gb,youtube} --check` → 5/5 PASS. This verifies local report integrity/readers, not vendor-side future delivery.
- **Superseding local snapshot:** `backups/research-20261210T043331Z.zip`, verified on DESKTOP-O3FDOA4. 117 source files: 46 report JSONs, 65 Python files, selected operations/patches and retained W23/W24 recovery directories. Thirteen critical files explicitly required by the continuation manifest all present. ZIP CRC, exact entry set, per-file SHA-256 and source-file readback PASS. Archive SHA-256: `6b1248348952812515817d97e1f7c31f2c943fb79d2753057308e580f888afb4`. Root OAuth token files, logs, locks, caches and nested ZIP archives excluded. This supersedes `research-20261210T033256Z.zip` as latest local snapshot; still same-device only, not off-device disaster recovery.
- **Cake #226/#223:** current PR head `bce414cdbfce30f68b0f051df705dba2bb1631cc`, based on `main@1ad83fbc51c8553628f254e48fcbaa77247c222c`; still OPEN, not merged or deployed. W29/W30 add the canonical origin gate and close the review-identified guard gaps: source analytics contract derives the published-JS inventory from `scripts/audit.py::ALLOWED_JS` plus `sw.js`; only exact `js/consent-analytics.js` is exempt. Pages artifact audit scans every published `.js`. Both guards now reject provider URL/ID literals and direct `gtag(...)` / `ym(...)` calls outside the canonical loader. The static privacy contract enforces all seven corporate brief fields, the form/preview/print `ym-hide-content` masks and the generated clipboard textarea `ym-hide-content` + `ym-disable-keys`. Seven focused Python contract tests include negative corporate.js/sw.js bypass and privacy-mask fixtures. Artifact browser coverage includes a positive production bento LCP test and a negative preview-origin bento LCP/provider test; exact Pages smoke inventory is **36 cases** (17 shared tests × 2 Chromium projects + 2 history controls), with dynamic expected-count validation and mismatch rejection.
- See [origin/guard implementation](https://github.com/FedorMilovanov/Milovi_Cake/commit/7e655efe458792c12754fa11f5b36569c9e44a69), [inventory count fix](https://github.com/FedorMilovanov/Milovi_Cake/commit/d5c11abef2f0f01af13288a7911b5a61b36687b7), [direct-call guard](https://github.com/FedorMilovanov/Milovi_Cake/commit/bce414cdbfce30f68b0f051df705dba2bb1631cc), [hygiene](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48476322984), [Cake Sanity](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48476322970), [visual proof](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48476323004), [compatibility](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48476322928). Exact-head Repository hygiene, Browser compatibility and Menu visual proof are queued; Cake Sanity is pending. No PASS claim yet. Independent live fetch confirms `www.milovicake.ru` redirects to the apex; the exact apex-only allowlist is correct. The stale opposite claim in #227 `corporate.js` comments was flagged for correction. Production remains on exact live `1ad83fbc`; origin guard is not deployed.
- **Exit criteria:** exact-head source and artifact guard CI green; merge/deploy; verify exact live release SHA and production smoke; then wait for a settled GA4 `hostName` segment and confirm no new localhost/preview events after the release. Historical test-host rows must not be deleted or mistaken for new traffic. Do not close #223 on merge or mocked CI alone.
- **Cake #227 corporate UI:** current head `c1c794dddc336902c3d4d2f5f60cc43dd41ffccf`, still Draft, based on pre-analytics `main@1ad83fbc`; exact-head Repository hygiene, Cake Sanity and Browser compatibility are queued. Prior head `b278757f` Browser compatibility failed 2 Firefox desktop/mobile cases at `toBeDisabled()` on `fieldset#briefForm` despite the native `disabled` attribute (223 other cases passed). Current `c1c794` still contains that assertion at line 202, so the failure is not yet resolved; fresh exact-head CI is queued. Safely assert the fieldset native `disabled` attribute and retain `toBeDisabled()` on descendant controls; do not remove the no-submit guard. The latest #227 test asserts all seven private fields carry `ym-disable-keys`; #226 W29 now adds the matching static contract. #227 has two `@pages-artifact` tests — `corporate guest sizing stays individual outside the calculator and all messengers are in the mobile menu` and `corporate mobile menu locks the page, exposes all channels and restores focus` — neither is in the fixed `run_pages_browser_smoke.cjs` `SHARED` inventory; both must be included after rebase. The mobile-menu test is in the Firefox/WebKit compatibility grep but not yet artifact-smoke inventory. #227 also adds a 14-viewport layout matrix; this is in the new candidate but not yet exact-head validated. It still references loader `20261205r04` in corporate HTML and SW precache, so #226 must merge first, then non-force rebase #227, carry the new loader revision/cache namespace forward, and include both new artifact tests in the 36-case inventory. The corporate JS comment incorrectly says www is served without redirect; live W25 check confirmed apex redirect, so correct the comment. See [fieldset review](https://github.com/FedorMilovanov/Milovi_Cake/pull/227#issuecomment-7575332889), [artifact inventory handoff](https://github.com/FedorMilovanov/Milovi_Cake/pull/226#issuecomment-7575385964).
- **GB #2517:** still OPEN. Evidence distinguishes the legacy runtime-coupled counter on ordinary pages from the separate map shell that has no analytics mount. Correct counter identity alone is insufficient; verify consent-aware initialization across both route families, then natural provider receipt. No competing implementation.
- **TLP:** #653 exact head `ca6d2cd58989466f83da628f81853f4a623c5c1d` has 18 required workflows successful and Pages deployment skipped, but remains Draft with release-specific visual holds; no merge/deployment. #657 exact head `afed0cb08aaf4bac4d815a35708f362c4fa05923` remains Draft with Manual Browser QA and Merge Certification failed; its current work is diagnostic, not a production fix. #633 remains Draft/integration HOLD until the owner-approved #653 lane and its remaining rights-safe/static-content/indexing requirements are resolved. No production release or IndexNow POST is claimed.
- The earlier public Cake #218 handoff was sanitized in place: private traffic counts/property identifier removed, technical conclusion retained. Public issue comments must not carry raw private traffic totals.

Use existing PR/issue owners and refs above; do not create duplicate Product branches or a second analytics registry.
