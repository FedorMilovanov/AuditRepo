# Sites Analytics W21–W25 — current cross-project verification

**Date:** 2026-12-10  
**Evidence class:** read-only API/source inspection plus one bounded local operational fix  
**Canonical anchors:** Milovi Cake main/live 1ad83fbc51c8553628f254e48fcbaa77247c222c; GB main 5502cfdcfd73f3bc1a2d21d02a46d8ab0a77c8f4; TLP main 94c8d4fdce61ad9954e7cff2fccc32d0faf94f5f.

## Executive disposition

- Milovi Cake #84 is closed after the fixed-window Search Console evaluation; the supplementary free Yandex export completed but was sparse.
- Milovi Cake #223 remains one active Product system-verification lane. PR #226 is open; the latest recorded head is 0d2b4f5fb208a10fcf68de6ea51f83f9d9c41474. All four exact-head workflows are queued/pending after the latest test commit; no merge or production repair is claimed.
- Milovi Cake #145 is now an owner decision backed by eight official Google URL Inspection results. All eight URLs are indexed and canonicalized correctly; six have Product rich-result errors on 14 variable/minimum-order Product nodes. Do not fabricate prices, reviews, ratings, stock, shipping or returns.
- A local Sites Analytics calendar defect was corrected and verified with seven focused tests, all five project readers and the current health check. The Yandex Maps counter 92195831 now returns HTTP 200, unsampled, in both comparison windows; the earlier HTTP 400 is no longer reproduced. These are local operational reports, not a Product repository commit.
- GB #2517 remains assigned by scope to the canonical SYSTEM MAX/analytics owner. Source revalidation found no implementation PR; no competing writer was created.
- TLP #633/#653 are not safe to merge from this analytics lane. Their source branches diverge materially from current main and their old CI evidence does not certify current main.

## 1. Milovi Cake #84 — historical SEO evaluation closed

Product issue [#84](https://github.com/FedorMilovanov/Milovi_Cake/issues/84) was closed completed after official Search Console API evidence compared the settled Oct 12–25 and Oct 27–Nov 9 windows, exact page-filtered totals, property controls, devices and matched queries.

The immediate post-edit window improved, but a short Nov 2–5 spike dominated and the later rolling window deteriorated. This does not establish a durable causal copy/ranking effect. Keep the existing page copy, visible pricing, canonical and provenance unchanged; no keyword stuffing, automatic rewrite or rollback.

The free Yandex Webmaster export also completed without resubmission. Its original gzip, manifest and SHA-256 remain local under %LOCALAPPDATA%\\SitesAnalytics\\reports. Returned query/region rows are sparse; they are not complete page totals and absent dates must not be imputed as zero. No private traffic totals are reproduced here.

## 2. Milovi Cake #223 — provider transport origin boundary

Production release.json returned 1ad83fbc51c8553628f254e48fcbaa77247c222c, equal to current main. The exact main loader did not restrict analytics transport to the canonical production origin.

Existing [Product PR #226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) adds an exact https://milovicake.ru origin guard to provider initialization, LCP completion and public goal emission; it keeps consent state and UI intact. Tests use intercepted provider requests and local source bytes served behind a canonical-origin fixture; no real visits are generated.

- Isolated predecessor candidate: 14/14 origin/consent cases passed across seven origin variants. This is not a full Product release certificate.
- The initial integrated candidate 5593346a had Repository Hygiene, Menu Visual Proof and Browser Compatibility success; Cake Sanity failed only because tests/analytics-origin.spec.js was not yet registered in DEV_TOOLING_JS.
- The 6f669c5a head added exactly one dev-tooling allowlist entry in scripts/audit.py; the production ALLOWED_JS runtime list is unchanged. The 7e655efe update added a source scan across published runtime JavaScript, a Pages-artifact scan of published JavaScript except the single consent loader, corporate private-field replay masks and a nonproduction LCP/no-provider browser case. The d5c11abe update corrected the synthetic Pages-inventory test to derive its count from the already-validated discovered suite and added a negative count-mismatch control.
- The d356be7a update attempted to extend source and Pages artifact scans to direct `gtag()`/`ym()` calls; independent review caught a missing `import re` and double-escaped regexes before acceptance. The subsequent exact-head work corrected the import and regex boundaries, added source and artifact HTML call guards, and added negative fixtures for direct calls in corporate.js/sw.js and inline HTML. At current head effd2231, the source `check()` entry point applies the direct-call guard to runtime HTML plus the published-JS inventory; the Pages artifact audit also checks runtime HTML and published JS. Bare-call and `mygtag()`/`myym()` near-match fixtures are optional hardening, not a known bypass.
- The d5c11abe/d356be7a/bce414cd runs were superseded as the branch advanced; they are not assertion failures. The 4a6210eb run's Menu Visual Proof passed, but its other jobs were superseded by the subsequent effd2231 test commit. At the current effd2231 snapshot, Menu Visual Proof, Repository Hygiene, Browser Compatibility and Cake Sanity are all queued/pending. No current-head PASS or final QA certificate.
- The effd2231 commit corrected three deterministic test-count expectations (combined YM ID + call diagnostics). The source audit's `check()` entry point **does** apply `check_runtime_analytics_tokens()` to every runtime HTML page returned by `collect_html()` as well as to the published-JS inventory; this is integrated source-path coverage, not helper-only coverage. The Pages artifact audit also applies `check_html_analytics_text()` to every runtime HTML page and scans all published JavaScript except the single consent loader. The 0d2b4f5f test-only commit adds explicit bare `gtag()`/`ym()` fixtures, `mygtag()`/`myym()` near-match negatives, and inline-HTML helper cases. The source `check()` path already passes every runtime HTML page from `collect_html()` into the direct-call guard, and the Pages artifact audit checks runtime HTML independently. Both source and artifact paths now have direct-call coverage; the remaining exact-head CI is pending.
- Adjacent PR #227 remains Draft at 43274b37 and is not included in #226. The former Firefox `fieldset#briefForm.toBeDisabled()` assertion is now a native disabled-attribute assertion, and the stale www-host comment now reflects the apex redirect. Its exact-head CI is queued. Rebase only after #226 lands, then reconcile its service-worker cache/loader revisions and add both corporate `@pages-artifact` tests to #226's fixed inventory.

**Not complete:** full exact-head npm run qa, Pages artifact audit, all browser checks, merge, deployment, exact live SHA and later natural provider receipt. Keep #223 open until those witnesses exist.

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

## 4. Sites Analytics daily report — local calendar root cause fixed

The Windows task SitesAnalytics-Daily starts at 09:00 local time and has ExecutionTimeLimit=PT10M. The prior daily_run.py --check and read_project_report.py default changed the expected report date at midnight, before the scheduled collection was due.

Installed a shared calendar selector in local %LOCALAPPDATA%\\SitesAnalytics:
- before 09:10, yesterday's scheduled report remains current unless today's run has already attempted;
- an early failed attempt is not hidden;
- at/after 09:10, today's report is required;
- collection's explicit --end and historical mode remain intact.

Full local Sites Analytics unittest discovery passed **48/48 tests across six test modules**, including the seven calendar regression cases (midnight, deadline, early attempt/failure, missing/corrupt state and year boundary). All five project readers (cake, school, poet, gb, youtube) passed; daily_run.py --check passed against the current fresh report. Original local source files are backed up under backups/schedule-calendar-20261210T034918Z. This is the complete local SitesAnalytics suite, not a full Product-repository QA run. No Product source files were changed. The same fresh combined Yandex report shows Metrika counter 92195831 (Maps) returned HTTP 200 for both current and previous windows with sampled=false; the previously observed HTTP 400 is resolved. No private counter totals are copied here. The Google Analytics Admin API accountSummaries inventory exposes only two GA4 properties in the currently authorized Google account: Milovi Cake and The Legendary Poet. The collector queries only those two. Search Console data is present for School and GB, but their GA4 fields are unavailable—not zero. To include their GA4 metrics, authorize the Google account that owns those properties or explicitly confirm that no GA4 properties exist; no property was created and no access permissions were changed. YouTube Analytics data is present.

## 5. GB — #2517 remains an unassigned owner-decision handoff

Fresh read-only revalidation at current main **5502cfdcfd73f3bc1a2d21d02a46d8ab0a77c8f4** confirms no main movement since W25 (zero ahead/behind from the recorded SHA). Issue [#2517](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2517) remains **open with no GitHub assignee**; its body explicitly reserves implementation for the existing SYSTEM MAX / canonical analytics owner. The open-PR inventory contains no analytics implementation PR. Source facts remain:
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
- **AuditRepo PR #723 vs #724:** #723 carries the cross-project Sites Analytics handoff and the single optional `WORK_QUEUE.md` update; #724 carries the Milovi Cake project report, MASTER and closure-ledger update. They are complementary, not two matrices, but both touch `WORK_QUEUE.md`; reconcile the shared file after the first merge rather than keeping divergent copies. PR #723's recorded #226/#227 statuses predate the current heads and need refresh before merge.
- **GB #2517** remains assigned to the canonical SYSTEM owner; no competing implementation branch was created. **TLP** current-main integration findings are preserved in the separate AuditRepo TLP reverify lane; this report does not duplicate its matrix.
- **AuditRepo validator feedback:** the first PR #724 Validate run found two `ORPHAN-ACTIVE-WORK` rows because the two active matrix rows lacked an explicit current evidence path. This update adds the canonical project report path to both rows; the next exact-head Validate run must confirm the fix. No validator was disabled or bypassed.


## 9. W40 cross-project refresh - 2026-12-10

### AuditRepo evidence synchronization

- Cross-project handoff PR #723 merged before this update. PR #724 was two commits behind current `main`; the existing documentation branch was synchronized without force-push by merge commit `4435b1c1e2a13241d04ce17406a6eafd7e5b5a1f` (parents: prior PR head `c642ccb4` and main `9b6e6972`). The conflict in `projects/milovi-cake/WORK_QUEUE.md` was resolved in favor of the current main version, preserving its active GSC Product, analytics-origin and recrawl follow-ups; the stale branch copy was not restored. The PR now compares 17 commits ahead / 0 behind with four Product documentation paths changed. Exact-head AuditRepo Preflight and Validate are queued. Earlier PASS results at `c642ccb4` are not transferred to the new merge head.
- GitHub's PR API reports `mergeable=true` but `mergeable_state=behind`, while the compare endpoint reports 0 commits behind. Treat the compare as ancestry evidence only; re-read merge state after exact-head checks finish. Do not merge while the current checks are queued.

### Milovi Cake - exact current heads

- Product #226 remains open, ready for review, exact HEAD `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`. Menu Visual Proof passed. Browser compatibility has one completed WebKit storage-fault interaction job PASS and five queued jobs; Repository Hygiene has its `guard` job queued; Cake Sanity has its `qa` job queued. The root cause of the earlier zero-job queue stall was the dependent audit job's `if: always()` condition after a superseded QA cancellation. The existing workflow now uses `if: !cancelled()`; it still runs after QA success or failure but skips cancelled/superseded workflows. The two stale queued audit jobs were cancelled. Current exact-head jobs are real queued jobs, so queue recovery is materially improved, but full exact-head PASS is not yet established. At the 05:43Z repo-wide Actions snapshot, 17 Cake workflow runs were queued and one full Cake Sanity QA was in progress on another branch; this confirms queue pressure but does not identify a service outage or account-level concurrency limit. No other branch's active run was cancelled.
- Product #227 remains Draft at `d1dc3ff1114cb2f06d5b001adf845ce7dba4c765`, still based on pre-#226 main. The six `--messenger-{wa,tg,max}` and `-ink` tokens that were missing in the earlier W38 snapshot are now defined in `korporativnye-torty/corporate.css`; its current test checks the three channel identities, distinct icon colors, hover animation, geometry and mobile-menu behavior. This resolves the earlier undefined-token source finding, not the full visual acceptance. Preserve the integration order: rebase #227 only after #226 is certified and merged; then reconcile the canonical consent loader and SW cache and keep both corporate artifact tests plus the two LCP/origin artifact cases (20 shared cases x 2 Chromium projects + 2 history controls = 42 expected).
- Product #145's local W26 Search Appearance report was generated at `2026-12-10T05:03:41Z` for the final Dec 1-9 window. It reports 25 Product-snippet clicks / 631 impressions; daily rows are present through Dec 7, while `dec9_rows` is empty. The absent Dec 9 row is not zero and does not prove a post-crawl effect. This is Search Appearance data, not the dedicated Product/Merchant enhancement report. GSC Wizard and Supermetrics connector paths remain unavailable; the existing read-only Google OAuth API path remains available for URL Inspection and Search Analytics.

### Sites Analytics local scheduler

- On the authorized Windows device at 08:33 local, `SitesAnalytics-Daily` was Ready, with last Task Scheduler run 06:46 and next run 09:00. `daily_run.py --check` returned `scheduled_ok: true`. `last-run.json` records a successful manual collection from 07:55 local (schema 2, expected report end 2026-12-06, exit 0); do not mislabel this manual collection as the scheduled 09:00 run. The 09:00 scheduled occurrence had not yet run at this snapshot.

### GB and The Legendary Poet boundaries

- GB Product #2517 remains an owner-policy decision. The proposed production counter/consent/Webvisor policy has not been approved in this conversation; no GB source, counter, consent setting or production asset was changed. Do not wire either counter into the independent `/karty/**` shells until the canonical owner confirms the intended policy.
- TLP Product #653 remains Draft at exact HEAD `d42ab64f793a9f765d9b1e52118a845351972487`: 13 workflow successes, 2 in progress (Pushkin offline exhibit render and Brand deep painted-pixel audit), 3 queued (Manual Browser QA, Yesenin Duncan safe publication and Merge Certification), 1 Pages deployment skipped because Draft. No release or visual acceptance is claimed.
- TLP Product #633 remains Draft at `92b23a3e92e1f8ab781f0c126010975bd7bf8f12`, 42 commits ahead / 16 behind current main. Its exact-head CI/build and five Manual Browser QA jobs failed at the production-build stage because CSS measured 300,174 bytes against a 300,000-byte budget; this is 174 bytes over, not a browser assertion failure. Merge Certification also failed downstream. Do not relax the budget or rebase #633 before the Fet-first #653 release lane completes.

No production deployment, fake analytics visit, IndexNow POST, counter change or paid-provider action occurred in W40.
