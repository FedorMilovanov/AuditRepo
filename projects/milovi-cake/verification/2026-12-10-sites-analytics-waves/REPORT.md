# Sites Analytics W21–W26 — current cross-project verification

**Date:** 2026-12-10  
**Evidence class:** read-only API/source inspection plus one bounded local operational fix  
**Canonical anchors:** Milovi Cake main/live 1ad83fbc51c8553628f254e48fcbaa77247c222c; GB main 5502cfdcfd73f3bc1a2d21d02a46d8ab0a77c8f4; TLP main 94c8d4fdce61ad9954e7cff2fccc32d0faf94f5f.

## Executive disposition

- Milovi Cake #84 is closed after the fixed-window Search Console evaluation; the supplementary free Yandex export completed but was sparse.
- Milovi Cake #223 remains one active Product system-verification lane. PR #226 is open at `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`; Menu Visual Proof passed, while Repository Hygiene, Browser Compatibility and Cake Sanity remain queued without runner assignment. W39 fixed the superseded-run audit lifecycle; no full certificate, merge or production repair is claimed.
- Milovi Cake #145 is now an owner decision backed by eight official Google URL Inspection results. All eight URLs are indexed and canonicalized correctly; six have Product rich-result errors on 14 variable/minimum-order Product nodes. Do not fabricate prices, reviews, ratings, stock, shipping or returns.
- The local Sites Analytics calendar and daily detector are verified: W26 full suite 52/52 PASS across six modules, five project readers PASS, and current health check `scheduled_ok=true`. The Yandex Maps counter 92195831 returns HTTP 200, unsampled, in both comparison windows. These are local operational reports, not a Product repository commit.
- GB #2517 remains assigned by scope to the canonical SYSTEM MAX/analytics owner. Source revalidation found no implementation PR; no competing writer was created.
- TLP #653 remains Draft at `d42ab64f`; current exact-head snapshot is 13 success, 2 in progress and 3 queued, with one Pages deployment skipped. #633 remains Draft/HOLD at `92b23a3e`, 42 ahead / 16 behind current main; its CSS budget fails at 300,174 bytes against 300,000. Neither is safe to merge from this analytics lane.

## 1. Milovi Cake #84 — historical SEO evaluation closed

Product issue [#84](https://github.com/FedorMilovanov/Milovi_Cake/issues/84) was closed completed after official Search Console API evidence compared the settled Oct 12–25 and Oct 27–Nov 9 windows, exact page-filtered totals, property controls, devices and matched queries.

The immediate post-edit window improved, but a short Nov 2–5 spike dominated and the later rolling window deteriorated. This does not establish a durable causal copy/ranking effect. Keep the existing page copy, visible pricing, canonical and provenance unchanged; no keyword stuffing, automatic rewrite or rollback.

The free Yandex Webmaster export also completed without resubmission. Its original gzip, manifest and SHA-256 remain local under %LOCALAPPDATA%\\SitesAnalytics\\reports. Returned query/region rows are sparse; they are not complete page totals and absent dates must not be imputed as zero. No private traffic totals are reproduced here.

## 2. Milovi Cake #223 — provider transport origin boundary

At the original W39 baseline, production release.json returned `1ad83fbc51c8553628f254e48fcbaa77247c222c`, equal to then-current main; that loader did not restrict analytics transport to the canonical production origin. This is a historical baseline: W48 verifies the later deployed main release `80e847de1f4d393f0ee5dae42512e369f14c5144`, while the analytics-origin guard remains in unmerged PR #226.

Existing [Product PR #226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) adds an exact https://milovicake.ru origin guard to provider initialization, LCP completion and public goal emission; it keeps consent state and UI intact. Tests use intercepted provider requests and local source bytes served behind a canonical-origin fixture; no real visits are generated.

- Isolated predecessor candidate: 14/14 origin/consent cases passed across seven origin variants. This is not a full Product release certificate.
- The initial integrated candidate 5593346a had Repository Hygiene, Menu Visual Proof and Browser Compatibility success; Cake Sanity failed only because tests/analytics-origin.spec.js was not yet registered in DEV_TOOLING_JS.
- The 6f669c5a head added exactly one dev-tooling allowlist entry in scripts/audit.py; the production ALLOWED_JS runtime list is unchanged. The 7e655efe update added a source scan across published runtime JavaScript, a Pages-artifact scan of published JavaScript except the single consent loader, corporate private-field replay masks and a nonproduction LCP/no-provider browser case. The d5c11abe update corrected the synthetic Pages-inventory test to derive its count from the already-validated discovered suite and added a negative count-mismatch control.
- The d356be7a update attempted to extend source and Pages artifact scans to direct `gtag()`/`ym()` calls; independent review caught a missing `import re` and double-escaped regexes before acceptance. The subsequent exact-head work corrected the import and regex boundaries, added source and artifact HTML call guards, and added negative fixtures for direct calls in corporate.js/sw.js and inline HTML. At current head effd2231, the source `check()` entry point applies the direct-call guard to runtime HTML plus the published-JS inventory; the Pages artifact audit also checks runtime HTML and published JS. Bare-call and `mygtag()`/`myym()` near-match fixtures are optional hardening, not a known bypass.
- The d5c11abe/d356be7a/bce414cd runs were superseded as the branch advanced; they are not assertion failures. The 4a6210eb run's Menu Visual Proof passed, but its other jobs were superseded by the subsequent effd2231 test commit. At the current effd2231 snapshot, Menu Visual Proof, Repository Hygiene, Browser Compatibility and Cake Sanity are all queued/pending. No current-head PASS or final QA certificate.
- The effd2231 commit corrected three deterministic test-count expectations (combined YM ID + call diagnostics). The source audit's `check()` entry point **does** apply `check_runtime_analytics_tokens()` to every runtime HTML page returned by `collect_html()` as well as to the published-JS inventory; this is integrated source-path coverage, not helper-only coverage. The Pages artifact audit also applies `check_html_analytics_text()` to every runtime HTML page and scans all published JavaScript except the single consent loader. The 0d2b4f5f test-only commit adds explicit bare `gtag()`/`ym()` fixtures, `mygtag()`/`myym()` near-match negatives, and inline-HTML helper cases. The source `check()` path already passes every runtime HTML page from `collect_html()` into the direct-call guard, and the Pages artifact audit checks runtime HTML independently. Both source and artifact paths now have direct-call coverage; the remaining exact-head CI is pending.
- Adjacent PR #227 remains Draft at 43274b37 and is not included in #226. The former Firefox `fieldset#briefForm.toBeDisabled()` assertion is now a native disabled-attribute assertion, and the stale www-host comment now reflects the apex redirect. Its exact-head CI is queued. Rebase only after #226 lands, then reconcile its service-worker cache/loader revisions and add both corporate `@pages-artifact` tests to #226's fixed inventory.

**Not complete:** full exact-head npm run qa, Pages artifact audit, all browser checks, merge, deployment, exact live SHA and later natural provider receipt. Keep #223 open until those witnesses exist.

### W39–W42 — historical exact-head queue root cause and candidate snapshots

- Current PR #226 HEAD is `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`. The earlier Cake Sanity queue root was the dependent source/browser/Pages audit job using `if: always()`: when newer QA was superseded and cancelled, the dependent audit remained queued in the same per-ref concurrency group. W39 changed only this condition to `if: !cancelled()`; it still runs after QA success/failure and skips only when the workflow is cancelled/superseded. The stale audit jobs from #226 were cleared. Fresh exact-head run set: [Menu Visual Proof](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48479330314) **SUCCESS**; [Repository Hygiene](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48479330350) guard queued; [Browser Compatibility](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48479330384) has one WebKit job **SUCCESS**, one Firefox job **IN PROGRESS** and four jobs queued; [Cake Sanity](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48479330361) QA job `148922816071` is **IN PROGRESS**. Setup, exact checkout, pinned Node, dependency install and Playwright Chromium install all passed; full source/browser QA is running, followed by sanitized Pages build, exact artifact audit and critical browser contracts. No full exact-head QA certificate, merge or deployment yet.
- Corporate PR #227 is Draft at current HEAD `cdeb13f8cc6420a0aab5ad0d20b48672425f5cb3`. W11 defines the six brand tokens; W13 computed contrast passes WCAG AA in both themes; W14 added `.brief-messenger` to the per-element text-boundary matrix; W18 lowers dark-theme sheen opacity to 0.16 and asserts worst-case contrast at the brightest sheen stop. Independent static ratios remain above 4.5:1 for all six theme/channel states. W12 still lacks a keyboard-focus animation assertion. The current head includes the W39 `if: !cancelled()` fix, but superseded run [48478794709](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48478794709) still has QA job `148922821248` cancelled and dependent audit job `148932235556` queued. New-head Cake Sanity run `48483285071` is pending with zero jobs. The old run must be cancelled in Actions UI before the new run can start; no concurrency bypass or branch duplication.
- After #226 merges, rebase #227, reconcile loader `20261205r04` to #226's `20261209r01`, preserve one monotonic SW cache revision, and combine 16 existing + 2 LCP/analytics + 2 corporate shared tests = 20 shared tests / 42 Pages-artifact cases. Keep Product #223 open until full exact-head QA, merge/deploy, exact live `release.json` SHA, production smoke and a later natural GA4 `hostName` observation establish the post-deploy boundary.
## 3. Milovi Cake #145 — official Google indexed rich-results evidence

The Google OAuth token is valid with the existing read-only Search Console scope. Eight one-shot URL Inspection API calls succeeded for the current domain property. Production release identity was independently checked against release.json.

| URL | Index verdict | Page fetch | Rich-results verdict |
|---|---|---|---|
| / | PASS | SUCCESSFUL | FAIL |
| /bento-torty/ | PASS | SUCCESSFUL | PASS |
| /meringue-roll/ | PASS | SUCCESSFUL | PASS |
| /svadebnye-torty/ | PASS | SUCCESSFUL | FAIL |
| /tort-na-den-rozhdeniya/ | PASS | SUCCESSFUL | FAIL |
| /zakazat-tort-spb/ | PASS | SUCCESSFUL | FAIL |
| /detskie-torty/ | PASS | SUCCESSFUL | FAIL |
| /tort-s-dostavkoy/ | PASS | SUCCESSFUL | FAIL |

All eight had robots allowed, indexing allowed and Google canonical equal to the declared canonical. Last indexed crawls ranged from 2026-11-15 to 2026-12-09.

The complete JSON-LD script blocks on all eight pages are byte-for-byte unchanged between previous main 1f885befe465603755ac9c5a827a2ace046234c9 and current/deployed main 1ad83fbc51c8553628f254e48fcbaa77247c222c. The latest #225 merge changed navigation/copy and the loader revision, not Product JSON-LD. These are pre-existing schema/page-intent findings, not a regression from #225 or analytics PR #226.

The 14 Product objects without offers, review or aggregateRating produce Google rich-results ERRORs: home 4, wedding 3, birthday 2, order-spb 2, children 2, delivery 1. These are variable-price or minimum-order custom items. The 11 Offer nodes are not 11 distinct products: they represent four unique priced products/variants (three bento variants on /bento-torty/ and one meringue roll on /meringue-roll/), duplicated across mixed landing pages. Seven Offer nodes on home/birthday/order/children/delivery pages point back to those same dedicated purchase pages. The four unique dedicated offers remain with optional warnings for missing availability, shipping details and return policy; some also lack review/rating.

**Safe next decision:** do not remove mixed-page Product markup immediately. The official Search Analytics `PRODUCT_SNIPPETS` final query through 2026-12-09 leaves the 90-day aggregate unchanged at 25 clicks / 631 impressions / 3.96% CTR / average position 10.89. Page totals through Dec 8 remain: Meringue 21/482; Wedding 3/73; Bento 0/44; Children 0/7; Birthday 0/8; Delivery 0/1; Order-SPB 0/15; Krasnoe Selo 1/1. The Krasnoe Selo page currently has no Product node and URL Inspection detects only Breadcrumbs, so that row is historical appearance data, not evidence of current Product markup. The new daily final query (Dec 1–9) returned nine rows dated Dec 1–7; Meringue impressions continued through Dec 7, while the Dec 9-only query returned no rows. The latest indexed URL Inspection crawl for Wedding is Dec 9, but no post-crawl Search Appearance row is yet available; absence of rows is not interpreted as zero. Wait for a later finalized post-crawl window before deciding whether to remove Product nodes from mixed pages. Preserve the dedicated Meringue/Bento surfaces (both currently rich-results PASS). Do not add per-kilogram/per-piece rates as fixed total prices, fabricate ratings/reviews, claim InStock, or invent shipping/return policy. The four unique dedicated offers retain optional merchant-field warnings; add those fields only when documented. This is a rich-results eligibility issue, not an indexing failure.
Google's Product snippet guidelines require at least one of offers, review or aggregateRating, and limit Product rich results to single-product pages or variants of the same product. Merchant listing availability, shipping and return details are recommended fields, not facts to guess: https://developers.google.com/search/docs/appearance/structured-data/product-snippet and https://developers.google.com/search/docs/appearance/structured-data/merchant-listing.

Google documents that URL Inspection exposes richResultsResult and item-level issues, and that the API reports the indexed version rather than testing a live URL:
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/UrlInspectionResult

The compact private response is stored locally as cake-gsc-rich-results-w25.json; Search Appearance page/date breakdowns are cake-gsc-product-snippets-w25.json (through Dec 8) and cake-gsc-product-snippets-w26.json (through Dec 9). Neither raw account response is uploaded to AuditRepo.

### W41 local collector, regression and archive verification

- Independently reran `python -m unittest discover -q -p 'test_*.py'` on DESKTOP-O3FDOA4: **52 tests, PASS**. `daily_run.py --check` exited 0; all five project readers (`cake`, `school`, `poet`, `gb`, `youtube`) passed.
- The existing Windows task `SitesAnalytics-Daily` last recorded run was 06:46:41 local, result 0; that invocation was manual. W42 now proves the unattended schedule: Task Scheduler recorded **09:00:01 +03:00** on 2026-12-10, result 0, next run 2026-12-11 09:00 +03:00. The contemporaneous `last-run.json` shows `status=ok`, `exit_code=0`, report fresh, schema v2 and the anomaly report present.
- Independently verified `backups/research-20261210T045619Z.zip`: SHA-256 matches `435c1890b6f1f1dfd2318b9fc8a1d5a7d0ad281d1f74fb0ca4bfba2c01e13988`; ZIP CRC reports no corrupt entry. Root `MANIFEST.json` declares 131 files (49 report JSON, 74 Python); all 131 paths exist and all 131 per-file SHA-256 values match. The ZIP contains 132 entries including the root manifest. No OAuth token or client-secret file is present; the migration helper is source code only. Same-device only; not off-device disaster recovery.


## 4. Sites Analytics daily report — local calendar root cause fixed

The Windows task SitesAnalytics-Daily starts at 09:00 local time and has ExecutionTimeLimit=PT10M. The prior daily_run.py --check and read_project_report.py default changed the expected report date at midnight, before the scheduled collection was due.

Installed a shared calendar selector in local %LOCALAPPDATA%\\SitesAnalytics:
- before 09:10, yesterday's scheduled report remains current unless today's run has already attempted;
- an early failed attempt is not hidden;
- at/after 09:10, today's report is required;
- collection's explicit --end and historical mode remain intact.

Full local Sites Analytics unittest discovery passed **48/48 tests across six test modules**, including the seven calendar regression cases (midnight, deadline, early attempt/failure, missing/corrupt state and year boundary). All five project readers (cake, school, poet, gb, youtube) passed; daily_run.py --check passed against the current fresh report. Original local source files are backed up under backups/schedule-calendar-20261210T034918Z. This is the complete local SitesAnalytics suite, not a full Product-repository QA run. No Product source files were changed. The same fresh combined Yandex report shows Metrika counter 92195831 (Maps) returned HTTP 200 for both current and previous windows with sampled=false; the previously observed HTTP 400 is resolved. No private counter totals are copied here. The Google Analytics Admin API accountSummaries inventory exposes only two GA4 properties in the currently authorized Google account: Milovi Cake and The Legendary Poet. The collector queries only those two. Search Console data is present for School and GB, but their GA4 fields are unavailable—not zero. To include their GA4 metrics, authorize the Google account that owns those properties or explicitly confirm that no GA4 properties exist; no property was created and no access permissions were changed. YouTube Analytics data is present.

## 5. GB — #2517 remains an unassigned owner-decision handoff

Fresh read-only revalidation at current main **3e1aac613b1e79e2c17aeeddbda2cf19b3197193** shows one intervening 27-path Print/PDF/Reader change set since W25; it does not introduce an analytics implementation PR. Issue [#2517](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2517) remains **open with no GitHub assignee**; its body explicitly reserves implementation for the existing SYSTEM MAX / canonical analytics owner. The open-PR inventory contains no analytics implementation PR. Source facts remain:
- src/layouts/BaseLayout.astro still contains legacy Metrika 108353327 inside includeLegacyRuntime, including its noscript image;
- src/components/karty/_shared/MapPageShell.astro remains a standalone shell with no analytics mount;
- /karty/index.astro and /karty/avraam/index.astro are independent native documents without a Metrika mount.

This confirms the known route/layout gap in source. It does not settle the intended counter policy or prove a fresh production beacon/receipt. #2484 remains a separate transport-only smoke issue and explicitly prohibits product analytics edits. No competing branch or Product source change was created. The canonical owner still needs to confirm counter identity, consent/Webvisor policy and then own one coordinated implementation plus exact route-matrix and natural receipt proof.

## 6. The Legendary Poet — Fet-first integration still held, but the visual root-cause candidate has materially improved

Current TLP main remains **94c8d4fdce61ad9954e7cff2fccc32d0faf94f5f**.

**PR #653 — current Fet release candidate**
- Current exact HEAD: **d42ab64f793a9f765d9b1e52118a845351972487**, based on current main (86 commits ahead / 0 behind; GitHub mergeable=true), but the PR remains **Draft**.
- This head removes the persistent full-screen `.noise-bg` element from the static `index.html`, removes its CSS rules and deletes `public/shell-grain.png`. The updated `qa/shell-noise-singleton.spec.mjs` asserts that no noise overlay exists before boot, after hydration or after SPA navigation.
- The new iPhone-WebKit music paint gate keeps original cold-load and after-scroll/reload screenshots and checks: zero nonopaque pixels across the screenshot, no uniform historical overlay rectangle, historical tile grayStd below 10, and actual painted ink in both the prefix and suffix of the “Музыкальные публикации” heading. It also checks that the noise DOM node is absent. This is a materially stronger root-cause intervention than the prior raster substitution.
- Exact-head workflow snapshot: **10 success, 7 queued, 1 skipped** (Pages deployment skipped because Draft). Successful: CI, Hall web runtime proof, Hall greybox tooling, Site Route Integrity, Secret Scanning, Content Model Contract, Articles Catalog Acceptance, Simonov publication source gate and Yesenin Part II safe-publication validation. Manual Browser QA (including the new iPhone-WebKit cold/reload paint gate), Brand Deep Audit, Brand Raster QA, remaining Yesenin gates, Merge Certification remains queued; Project Contracts has now passed. No visual acceptance or production release is claimed.
- The latest 12-commit delta from the prior ca6d2cd5 candidate also adds extensive WebKit/poet-status evidence and removes the shell-grain asset. The previous ca6d2cd5 visual HOLD is not automatically transferred as a failure, but neither is it closed until the new exact-head screenshots and gates pass.

**PR #633 — canonical SEO / author static-body lane**
- Current HEAD **92b23a3e92e1f8ab781f0c126010975bd7bf8f12**, base still points to stale main SHA **9dae181af435900dfae770ddecf5edc67282364e**. Against current main it is **42 commits ahead / 16 behind**, 46 changed paths, and GitHub reports mergeable=false. It remains Draft.
- The author first-response implementation is already present in this PR branch: `scripts/prerender-og.mjs` calls `renderAuthorStaticBody`; `scripts/lib/poet-static-document.tsx` emits the rights-safe author body; `scripts/validate-seo-output.mjs` asserts static H1, biography, poem-title index and original memory-photo assets, while prohibiting unapproved full poem bodies. This is not yet integrated into main.
- The PR description is stale/contradictory: it still describes metadata-only author bodies and lists an obsolete #653 head/main snapshot. Reconcile that description after the Fet release lane settles; do not treat its old candidate `d8247bcb` as the current HEAD.
- Exact #633 HEAD checks: CI failed the CSS budget at **300,174 bytes vs 300,000** (174 bytes over); all five Manual Browser QA jobs failed at their production-build step for the same budget, not at their browser assertions. Merge certification consequently failed on the browser and Hall offline waiters; the Hall offline job was cancelled. Other source/content/route/brand gates passed. No timeout or budget relaxation is justified.
- Current changed-path overlap between #633 and #653 is **five files**: `index.html`, `package.json`, `public/discovery-manifest.json`, `public/sitemap.xml`, and `src/pages/PoetDetailPage.tsx`. Recompute after #653 merges; preserve the W10 115-ID registry and Fet release artifacts. The #633 body’s previous four-path overlap list is stale.

No rebase, merge, production deployment or IndexNow POST was attempted in this analytics lane. Preserve the owner-selected Fet-first order: complete #653 exact-head visual/CI acceptance and its authorized release sequence first; then reconcile the existing #633 branch onto the resulting main, regenerate sitemap/manifest/feed through native generators, refresh the IndexNow seed from the verified post-deploy checkpoint, and rerun full exact-head certification.

## 7. Cost, privacy and limits

- Google and Yandex checks used existing owner-authorized read-only APIs; no paid services or quota top-ups.
- No fake provider visits were generated; test transports were intercepted.
- No private traffic totals, queries, credentials or OAuth token files are included.
- Current main, PR heads, CI and production release remain owned by their source repositories; this report is an evidence summary, not a mirror of their volatile state.


## 8. W26 cross-project handoff — 2026-12-10

- **GSC access boundary:** GSC Wizard returns `payment_required` and Supermetrics Search Console (`GW`) returns `NOT_AUTHENTICATED`; these connector paths are unavailable. The existing read-only Google OAuth Search Console API path on the authorized desktop is working for URL Inspection and Search Analytics. Eight indexed URL inspections and the Search Appearance queries in §3 were executed through that path. Do not label all GSC access blocked.
- **AuditRepo PR #723 / #724:** #723 is merged at `9b6e6972d47ff796fa3087996daa9c44f5da350d`; PR #728 is merged at `9e7ba3f6d4cfc849f8d97654d59cc0ba7e2b1256`. W41 advances #724 onto current main; an exact raw compare against `main` reports **zero commits behind** and four changed project-document paths (README, report, closure ledger, MASTER). The optional `WORK_QUEUE.md` remains the non-defect follow-up list; do not create a second bug matrix. #724 is still OPEN and must pass fresh AuditRepo Preflight and Validate before merge.
- **GB #2517** remains assigned to the canonical SYSTEM owner; no competing implementation branch was created. **TLP** current-main integration findings are preserved in the separate AuditRepo TLP reverify lane; this report does not duplicate its matrix.
- **AuditRepo validator feedback:** the initial PR #724 Validate run found two `ORPHAN-ACTIVE-WORK` rows because the two active matrix rows lacked explicit current evidence paths. Both paths were added and the prior pre-merge head passed AuditRepo Preflight and Validate. W41 updates the matrix/report with current evidence; fresh exact-head checks must pass. No validator was disabled or bypassed.


## 9. W40 cross-project refresh - 2026-12-10

### AuditRepo evidence synchronization

- Cross-project handoff PR #723 merged before this update. PR #724 was two commits behind current `main`; the existing documentation branch was synchronized without force-push by merge commit `4435b1c1e2a13241d04ce17406a6eafd7e5b5a1f` (parents: prior PR head `c642ccb4` and main `9b6e6972`). The conflict in `projects/milovi-cake/WORK_QUEUE.md` was resolved in favor of the current main version, preserving its active GSC Product, analytics-origin and recrawl follow-ups; the stale branch copy was not restored. The PR now compares 17 commits ahead / 0 behind with four Product documentation paths changed. Exact-head AuditRepo Preflight and Validate are queued. Earlier PASS results at `c642ccb4` are not transferred to the new merge head.
- GitHub's PR API reports `mergeable=true` but `mergeable_state=behind`, while the compare endpoint reports 0 commits behind. Treat the compare as ancestry evidence only; re-read merge state after exact-head checks finish. Do not merge while the current checks are queued.

### Milovi Cake - exact current heads

- Product #226 remains open, ready for review, exact HEAD `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`. Menu Visual Proof passed. Browser compatibility has one completed WebKit storage-fault interaction job PASS and five queued jobs; Repository Hygiene has its `guard` job queued; Cake Sanity has its `qa` job queued. The root cause of the earlier zero-job queue stall was the dependent audit job's `if: always()` condition after a superseded QA cancellation. The existing workflow now uses `if: !cancelled()`; it still runs after QA success or failure but skips cancelled/superseded workflows. The two stale queued audit jobs were cancelled. Current exact-head jobs are real queued jobs, so queue recovery is materially improved, but full exact-head PASS is not yet established. At the 05:43Z repo-wide Actions snapshot, 17 Cake workflow runs were queued and one full Cake Sanity QA was in progress on another branch; this confirms queue pressure but does not identify a service outage or account-level concurrency limit. No other branch's active run was cancelled.
- Product #227 remains Draft at `d1dc3ff1114cb2f06d5b001adf845ce7dba4c765`, still based on pre-#226 main. The six `--messenger-{wa,tg,max}` and `-ink` tokens that were missing in the earlier W38 snapshot are now defined in `korporativnye-torty/corporate.css`; its current test checks the three channel identities, distinct icon colors, hover animation, geometry and mobile-menu behavior. This resolves the earlier undefined-token source finding, not the full visual acceptance. Preserve the integration order: rebase #227 only after #226 is certified and merged; then reconcile the canonical consent loader and SW cache and keep both corporate artifact tests plus the two LCP/origin artifact cases (20 shared cases x 2 Chromium projects + 2 history controls = 42 expected).
- Product #145's local W26 Search Appearance report was generated at `2026-12-10T05:03:41Z` for the final Dec 1-9 window. It reports 25 Product-snippet clicks / 631 impressions; daily rows are present through Dec 7, while `dec9_rows` is empty. The absent Dec 9 row is not zero and does not prove a post-crawl effect. This is Search Appearance data, not the dedicated Product/Merchant enhancement report. GSC Wizard and Supermetrics connector paths remain unavailable; the existing read-only Google OAuth API path remains available for URL Inspection and Search Analytics.

### Sites Analytics local scheduler

- This was a pre-09:00 snapshot: on the authorized Windows device at 08:33 local, `SitesAnalytics-Daily` was Ready, with last Task Scheduler run 06:46 and next run 09:00. `daily_run.py --check` returned `scheduled_ok: true`. `last-run.json` recorded a successful manual collection from 07:55 local (schema 2, expected report end 2026-12-06, exit 0); it was not the scheduled 09:00 run. The actual unattended 09:00 success is recorded separately in W41/W42 evidence above.

### GB and The Legendary Poet boundaries

- GB Product #2517 remains an owner-policy decision. The proposed production counter/consent/Webvisor policy has not been approved in this conversation; no GB source, counter, consent setting or production asset was changed. Do not wire either counter into the independent `/karty/**` shells until the canonical owner confirms the intended policy.
- TLP Product #653 remains Draft at exact HEAD `d42ab64f793a9f765d9b1e52118a845351972487`: 13 workflow successes, 2 in progress (Pushkin offline exhibit render and Brand deep painted-pixel audit), 3 queued (Manual Browser QA, Yesenin Duncan safe publication and Merge Certification), 1 Pages deployment skipped because Draft. No release or visual acceptance is claimed.
- TLP Product #633 remains Draft at `92b23a3e92e1f8ab781f0c126010975bd7bf8f12`, 42 commits ahead / 16 behind current main. Its exact-head CI/build and five Manual Browser QA jobs failed at the production-build stage because CSS measured 300,174 bytes against a 300,000-byte budget; this is 174 bytes over, not a browser assertion failure. Merge Certification also failed downstream. Do not relax the budget or rebase #633 before the Fet-first #653 release lane completes.

No production deployment, fake analytics visit, IndexNow POST, counter change or paid-provider action occurred in W40.


## 10. W47–W48 current-state refresh — 2026-12-10

### Milovi Cake — production release and current PR heads

- Main is now `80e847de1f4d393f0ee5dae42512e369f14c5144` after PR #228. Actions Deploy run [48490388342](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48490388342) completed successfully: exact Pages artifact audit passed, the live `release.json` matched the expected SHA, production smoke passed **48 required/informational checks with 0 warnings**, and the final release smoke confirmed privacy HTTP 200 and a true 404. This deployed main does not include the analytics-origin guard from #226.
- Product PR #226 is now at exact HEAD `1267e2b096c487a5e59373d81a4a6a50e71c8522`. W47 synchronized the branch with current main/#228 using a non-force two-parent merge (main as first parent, previous PR head `9a4b701b245ecb6a93b7566a32d237c932a8d570` as second parent); compare reports **16 ahead / 0 behind**. Fresh exact-head Repository Hygiene and Menu Visual Proof are **PASS**; Browser Compatibility run `48496922488` and Cake Sanity run `48496922492` remain **IN PROGRESS**. No merge or deployment of #226 is claimed. Keep #223 open until the exact-head gates, merge/deploy, exact live SHA and later natural GA4 `hostName` receipt are established.
- Product PR #227 remains **Draft**, exact HEAD `ebf7a67772362ab043eb98f7c135637a963277b1`, **18 ahead / 2 behind** current main. Repository Hygiene passes; Cake Sanity and Browser Compatibility remain in progress. The W45 test-state-leak fix is test-only; the recorded local Playwright run was 4/4 PASS. The current Browser Compatibility run has a Firefox resilient-interactions test-step failure; its exact-source diagnostic step is still running, so do not mark the run green or merge. Preserve W47 integration order: merge #226 only after its exact-head checks pass, then reconcile #227's consent loader to `20261209r01`, keep corporate assets `corporate.css?v=20261210r03` / `corporate.js?v=20261210r01`, advance SW cache once to `r214`, and retain 20 shared tests / 42 Pages-artifact cases.
- Product #145 remains an owner decision. Search Appearance is 25 Product-snippet clicks / 631 impressions over 90 days (21/482 Meringue; 3/73 Wedding). The Dec 1–9 local W26 query has daily rows through Dec 7 and an empty Dec 9 row; that absence is not zero traffic and this is not the dedicated Product/Merchant enhancement report. Keep markup unchanged until a finalized post-crawl window; do not invent stock, shipping, returns, reviews or ratings.

### The Legendary Poet — PR #653 exact-head follow-up

- PR #653 remains Draft at exact HEAD `e07bb7c9b34cf20e992b21cf681cbaebf6efb8be`. Current workflow snapshot: **12 success, 2 in progress, 4 queued, 1 skipped** (Pages deployment skipped because Draft). Manual Browser QA and Merge Certification are still queued; no visual acceptance, merge or production release is claimed.
- The old exact-head `d42ab64f` Browser QA failure is now better classified. The Safari `fragment-navigation` trace showed the page loaded with a `<base href>` containing malformed `#source-%E0%A4%A`; clicking a different valid citation completed but did not change the URL. `SourceLibrary` compared URL-resolved `link.hash` with `window.location.hash`, allowing WebKit's stale base fragment to misclassify a new citation as a repeated activation. W48 changes this to compare the authored raw `href` attribute. The existing malformed-fragment regression test covers the sequence; exact-head Safari validation is pending.
- The other old Safari contour failure is distinct: `reader-journeys` detected the native entrance animation, but the next assertion timed out because focus did not enter the visible dialog. This is a focus-entry failure; the test stopped before Escape/exit assertions. Root cause remains open.
- The old WebKit `music-cold-paint-gate` failure is a reproducible paint/compositing issue, not an ordinary missing DOM node: screenshots show a transparent/blank **180×99 CSS px** region at viewport origin `(0,81)`; the right crop is opaque, the region disappears after scrolling and returns at scrollY=0. The native-window capture also shows the same missing area. Default, Skia and TextureMapper diagnostic variants reproduce it; DOM hit testing still finds the label, and page/console/network errors are empty. The page has a fixed `.ambient-backdrop` with `contain: strict` / `isolation: isolate` and transformed radial-gradient children, a fixed masked `PoetryBackdrop`, and a backdrop-filter header; these are candidate compositor layers, not yet isolated causes. Do not weaken the paint gate or hide the area with CSS. A one-layer-at-a-time paint-isolation experiment is the next useful diagnostic.

### Local collection boundary

- The unattended `SitesAnalytics-Daily` 09:00 +03:00 run and 131-file archive verification are already recorded in W41/W42 evidence above. The currently available OldPoet Desktop Commander link lists its only device offline, so the detailed local combined JSON and private counter totals were not re-read in this refresh. No missing value is treated as zero and no private traffic totals are inferred.

No #226 merge, #227 merge, TLP release, GB counter change, fake provider visit or IndexNow POST occurred in this refresh.
