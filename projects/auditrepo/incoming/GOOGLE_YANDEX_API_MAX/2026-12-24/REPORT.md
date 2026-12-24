# Global API MAX — checkpoint

Status: partial research, not live certification. Existing seven provider API surfaces have source evidence; current authentication remains unverified. See [local evidence](LOCAL_SITES_ANALYTICS_CODE_PATHS.md).

## Follow-up 2026-12-24

Milovi desktop online, heartbeat 14 seconds, reported agent 0.3.5. No collector launched. GitHub searches for googleads.googleapis.com, merchantapi.googleapis.com, mybusinessbusinessinformation.googleapis.com, business.manage and shoppingcontent.googleapis.com returned no results; this is not exhaustive proof of absence.

Google Ads v22 sunset October 7 2026; v26 recommended for new clients. Developer token sunset September 9 2026. Merchant legacy Content API sunset August 18 2026. Sources: https://developers.google.com/google-ads/api/docs/sunset-dates and https://developers.google.com/google-ads/api/docs/api-policy/developer-token and https://developers.google.com/merchant/api/overview/.

CI on 639a37b0: preflight passed, validate failed because intake lacked README.md or REPORT.md; matrix coverage regression passed. Both required documents added in this checkpoint; new CI must confirm repair.

Next: verify CI, reconcile main without touching unrelated work, inspect existing daily health receipt without exposing private data, then resolve OAuth ownership and remaining integration candidates. No Gemini work in MP3Bot.

### Scheduled collector execution receipt
Evidence: Desktop Commander Milovi read-only Get-ScheduledTaskInfo returned LastRunTime 2026-12-24 10:22:08, LastTaskResult 0, NextRunTime 2026-12-25 09:00:00. This establishes task exit success, not individual API success. No collector rerun.

### Intake validation repair
Root cause: job 159274114101 rejected missing labelled evidence anchor and report evidence structure. Added actual source commit and observed receipt using the existing validator contract; no validator edits.


## Follow-up verification — 2026-12-24

### AuditRepo CI repair confirmed
- Head: `326513623f5ba18f1b6811d5996354c5544cc11c`.
- GitHub Actions `preflight`: PASS.
- `validate`: PASS; log confirms structure regression, structure check, artifact admission regression/check, workflow preflight regression/check, `AUDITREPO VALIDATION: PASS`, validator regression, scaffold regression, ref retirement regression and matrix coverage regression all PASS.
- Branch comparison against the then-current main base `b0dd558f028959e3bb4bef0f5760000b1b1f2b05`: ahead 25, behind 0; exactly these eight intake files changed. No unrelated Product files are in the PR diff.
- PR #807 remains Draft and has not been merged.

### Existing collector design inspected (source only)
- `collect_combined_report.py` runs Google and Yandex in an isolated temporary staging directory, combines only matching date windows, and publishes a new combined report only when the contract has no issues. A failed report is recorded separately and the previous accepted combined report is retained.
- `report_contract.py` rejects missing/incomplete Google and Yandex search evidence, requires 30-day Webmaster coverage, requires unsampled full Metrica totals, requires GA4 quality receipts, and validates YouTube channel discovery and report structure.
- `ga4_report_quality.py` checks timezone, sampling/thresholding/data-loss metadata, dimension and metric headers, row counts, truncation and numeric value shape. This is a strong fail-closed design; top-20 sources/landing rows are explicitly partial when truncated.
- `authorize_and_probe.py` uses an existing local OAuth token and refresh helper; the Google helper maps API non-200 responses to empty data at its wrapper boundary, but downstream report contracts detect missing required datasets and prevent accepted publication. No credentials were opened.
- `collect_yandex_report.py` reads a setting named `Yandex_APP_METRIC` from the MP3Bot local .env file. No .env content or token value was accessed. This cross-project credential coupling remains an owner-level configuration risk; Gemini in MP3Bot remains excluded.
- Milovi Cake's browser-side Google Analytics and Yandex Metrica tags are a separate consent-gated client-side measurement path, not OAuth reporting API clients. Runtime analytics is centralized in `js/consent-analytics.js`; the site's analytics contract prevents duplicate direct tags in other runtime files.

### Live workstation verification boundary
- The scheduled task metadata previously read showed LastTaskResult 0 at 2026-12-24 10:22:08 and next scheduled run 2026-12-25 09:00. This confirms Windows Task Scheduler's task exit code only, not provider-by-provider API success.
- Initial combined read-only health-check and status-file calls were delayed by the Desktop Commander transport. They were subsequently recovered through separate bounded checks: `daily_run.py --check` returned `scheduled_ok=true`, all five project report readers returned PASS, and after GEO recovery `geo_refresh.py --check` returned `HEALTH_PASS`.
- No collector, API probe, credential refresh, browser or bulk process scan was run in this wave.

### Next
1. The bounded read-only Search Console `sites.list` platform-property discovery timed out at the Desktop Commander transport; no result was recovered. Do not retry until the workstation responds normally.
2. Confirm the shared Yandex OAuth application's owner and actual scopes (`webmaster:hostinfo` / possible `webmaster:verify`, `metrika:read`) before changing token location or permissions.
3. Resolve the stuck Desktop Commander `edit_block` operation before considering a tested GEO wait/recheck fix; current source and scheduler remain unchanged and today's missed refresh is already recovered.
4. Recheck latest AuditRepo PR #807 CI and current main divergence; keep the PR Draft until both checks pass and branch safety is reconfirmed.


## Scheduled GEO race — confirmed Windows evidence

- Read the private local `last-run.json` metadata (not the metrics payload): Daily started `2026-12-24T07:22:08.955459Z`, finished `07:22:41.596288Z`, `status=ok`, `exit_code=0`, no error. Expected report end `2026-12-20`; combined report exists, is fresh, schema 2; anomaly receipt `anomalies-2026-12-20.json` is referenced.
- Read `geo-refresh-status.json`: `DAILY_NOT_HEALTHY`, `requested=[]`, expected end `2026-12-20`, started `07:22:08.962457Z`, finished `07:22:08.983864Z`. No GEO API child process was launched.
- Windows Task Scheduler metadata: Daily trigger 09:00 +03:00; GEO trigger 10:00 +03:00. Both have `StartWhenAvailable=True`, `MultipleInstances=IgnoreNew`, and `RunOnlyIfIdle=False`. On this day both actually started at 10:22:08 local after delayed availability; GEO checked health before Daily completed 33 seconds later. GEO task exit code was 2; Daily task exit code was 0.
- Root cause: catch-up scheduling can dispatch both independent tasks together after the workstation becomes available. GEO performs a single health check and immediately records `DAILY_NOT_HEALTHY`; it does not wait/recheck. This is a scheduling race, not a Google/Yandex API failure.
- Baseline local regression suite `python -m unittest test_geo_refresh -v`: 17 tests PASS in 0.047s.
- Before considering a fix, backups were created beside the local private files: `geo_refresh.py.bak-20261224` and `test_geo_refresh.py.bak-20261224`. No credentials or report metrics were copied.
- A bounded wait/recheck fix (max 60 seconds; 5-second poll; no API call until Daily health is accepted) was investigated but not applied. The surgical Desktop Commander edit call remains stuck; last verified source/test timestamps and sizes match the backups, confirming no source change. No task trigger or provider credential has been changed.

## Current private-workstation verification
- The combined shell command timed out at the remote-device layer, but separate checks later completed: `daily_run.py --check` PASS and, after recovery, `geo_refresh.py --check` HEALTH_PASS. The local `last-run.json` and `geo-refresh-status.json` receipts support those results.
- `geo-refresh-status.json` independently confirms GEO did not run provider children on the race day.


## Additional Google GenAI source discovery — separate projects

- Recursive tree and manifest review found a separate `sermon_MP3_bot` Google GenAI integration. `requirements.txt` declares `google-genai>=1.5.0`; `bot.py` imports `google.genai`, reads `GEMINI_API_KEY` from the process environment, initializes `genai.Client`, uses model `gemini-3.1-flash`, uploads audio over 20 MB through Files API, polls file state, calls `models.generate_content`, and deletes the uploaded file on the success path.
- Reliability observations from source: early FAILED state returns before deletion; exceptions during generation also bypass deletion because cleanup is not in `finally`. The async function polls with synchronous `time.sleep(3)`, which blocks the event loop. These are source-review findings only; no credential or provider call was made and no Product code changed.
- `baptist2` has `@google/generative-ai` in package manifests but its 15-file repository tree contains no application source module; `index.html` only uses Google Fonts. Classify as dormant dependency, not confirmed runtime integration.
- `mp3telegrambot` also declares `google-genai`, but owner explicitly excluded Gemini integration work in MP3Bot. Its implementation is not being inspected, migrated, or modified.
- Baptist remains a separate browser-side Gemini candidate with owner handoff issue #14.

## Read-only GEO recovery attempt
- After confirming `daily_run.py --check` returned `scheduled_ok=true`, the first manual `geo_refresh.py --run` invocation timed out and left the prior status unchanged. A second controlled invocation completed successfully; see the GEO recovery evidence below. No repeated run was launched after the successful receipt.


## Additional local consumer checks
- Ran the existing read-only project report checks against the current accepted report: `cake PASS current data present`, `school PASS current data present`, `poet PASS current data present`, `gb PASS current data present`, `youtube PASS current data present`.
- Ran `daily_run.py --check`: output reported `scheduled_ok=true`, fresh schema-2 report, expected end `2026-12-20`.
- Before recovery, `geo_refresh.py --check` returned `LAST_RUN_NOT_ACCEPTED` for the scheduled race receipt. After recovery, it returned `HEALTH_PASS` with `last_status=REFRESH_PASS`.


## Connected intermediary inventory — metadata only

- Windsor.ai: connected GA4 for Cake and Poet (2); Search Console for 5 properties (Cake, Poet, GB and two legacy GB article URL properties); one YouTube account with connector metadata explicitly marked read-only and unable to manage comments, uploads, videos or playlists.
- Windsor catalog also exposes Google Ads, Google Merchant, Google Business Profile and Yandex Metrica connectors but none have connected accounts. No Yandex Webmaster or Yandex Direct account appeared in the returned Windsor catalog.
- Supermetrics authenticated sources: Google Analytics (GAWA) and PageSpeed Insights (PSI). Not authenticated: Google Ads (AW), Merchant Center (GMC), Google Business Profile (GMB), Search Console (GW), YouTube sources (YT2/YTPD), Yandex.Direct (YAD) and Yandex.Metrica (YAM).
- These are connector authorization states, separate from the direct local Google/Yandex tokens and repository clients. No authorization links were opened and no account, campaign, listing, product, post or external data was modified.


## Google GenAI official documentation cross-check

- Official SDK docs confirm the `google-genai` Python SDK and `GEMINI_API_KEY` environment-variable path. `models.generate_content()` is described as the legacy interface but remains supported for existing apps; Interactions API is now the standard interface for new code.
- Gemini Files API documents 48-hour automatic file retention, 20 GB per-project storage and 2 GB maximum per file. Sermon bot cleanup is skipped on failure paths, but this is a temporary storage/retention exposure (up to automatic expiry), not an indefinite leak.
- The hardcoded `gemini-3.1-flash` model ID in sermon_MP3_bot is absent from Google's current published AI Studio model catalog (updated 2026-12-24). The catalog lists `gemini-3.1-flash-lite` as stable and `gemini-3-flash-preview` as preview; no silent substitution is recommended. Model availability for the bot's project remains unverified until owner confirmation or a bounded authenticated probe.
- Official references: https://googleapis.github.io/python-genai/ ; https://ai.google.dev/gemini-api/docs/models ; https://ai.google.dev/gemini-api/docs/files .


## GEO AI data readback — source and scope
- `research_gsc_ai_w04.py --fetch` uses the existing Google OAuth helper and official Search Console `webmasters/v3/sites/{site}/searchAnalytics/query`, with `scope=generativeAi`, `dataState=final`. It validates 20 response combinations across Cake, School, Poet and GB (previous total; current total/page/country/device), including aggregation and reconciliation checks.
- `research_ai_referrals_w03.py` uses the existing Google OAuth helper and GA4 Data API `analyticsdata.googleapis.com/v1beta/properties/{id}:runReport` for Cake and Poet. It retrieves current/previous totals and source/medium/landing detail, rejects sampling/thresholding/data-loss metadata, reconciles detail totals and classifies AI referrers including ChatGPT, Perplexity, Claude, Gemini, Copilot, Grok, DeepSeek, Poe, You.com, Mistral, Qwen and Yandex Alice.
- The recovered run requested exactly `gsc` and `ga4`; both report files passed validators and the common report end reached 2026-12-20. No provider write endpoint was called. No metric values were copied to AuditRepo.

- Supermetrics GA4 account discovery returned the same two properties as Windsor.ai: Milovi Cake and The Legendary Poet. Account IDs and login emails were excluded from the public record.


## AuditRepo branch synchronization checkpoint
- Current main: `7b6cf6accf781efd8790ed825a12139ab4c0c396`.
- Research branch has advanced beyond the last recorded comparison due to additional evidence updates. The previous comparison reported 44 commits ahead / 27 behind; re-fetch current branch/main HEAD and re-run path-overlap comparison before any branch synchronization.
- The 27 commits on main since original base `b0dd558f028959e3bb4bef0f5760000b1b1f2b05` touch only GB R27/R29/R30 intake evidence and GB verified ledgers; none overlap the eight GLOBAL API MAX intake files.
- No automatic merge/update was performed while other agents are active. Recheck current HEAD and CI before any branch synchronization. The PR remains Draft.


## Effective Google OAuth metadata
- Read only the non-secret `scopes` and `expiry` metadata from `google-token.json`. Scopes are `webmasters.readonly`, `analytics.readonly`, `youtube.readonly`, `yt-analytics.readonly`; persisted access-token expiry is 2026-12-09T14:49:30.211185Z.
- `auth_health.ensure_ready()` refreshes expired credentials in memory, requires a refresh token, and does not persist the refreshed token file. The accepted 2026-12-24 Daily and GEO reads prove the current refresh path succeeded after the stored expiry; exact credential values were not read. A new process likely refreshes again because on-disk expiry remains stale. No token file was modified.

- Post-recovery verification repeated `python -m unittest test_geo_refresh -v`: 17/17 PASS in 0.026s. The GEO refresh script and task settings were not changed; the race remains a known scheduling reliability issue, while today's missed refresh has been recovered.


## CI and external secret-store boundary
- Public workflow source search across the connected GitHub installation found no indexed references to `GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_TOKEN`, or `GSC_API`; the `GEMINI_API_KEY` reference found belongs to the separate Baptist browser-side client. `YANDEX_` matches were site analytics/verification source, not workflow secret bindings.
- GitHub connector explicitly does not support repository/organization Actions secrets endpoints, so actual secret names/values cannot be inventoried through this connection. No secret values were accessed.
- Authenticated Vercel project listing returned zero projects; no Vercel project environment-variable inventory was available through that account.

- Current Search Console API release (2026-12-09) now exposes generative-AI performance via `scope=generativeAi` and platform properties for YouTube/Instagram/TikTok/X. The existing GEO reader already uses the new AI scope; platform-property discovery remains an untested optional extension.


## Search Console platform-property discovery attempt
- A single read-only `sites.list` call was attempted through the existing `webmasters.readonly` OAuth client, filtering output to `sc-creator-profile:` entries only. Desktop Commander returned `Timeout - no response from device`; the accompanying process-list call also failed to store its result. No site list or platform-property data was returned, no provider write was attempted, and the same call was not retried. Revisit only when the workstation transport is responsive.


## Final PR and branch comparison checkpoint
- Current main: `7b6cf6accf781efd8790ed825a12139ab4c0c396`; current research branch at comparison: `4ba6c661306aebd8c34dca6c7f4c4c2d7135b34c`.
- GitHub compare reports 62 commits ahead / 27 behind. The PR diff contains exactly eight GLOBAL API MAX intake files (985 additions, zero deletions); no unrelated Product files are included.
- The 27 commits on main since original base remain confined to GB R27/R29/R30 intake/verified evidence; none overlap these eight files. No branch merge/update was performed while other agents are active.
- PR #807 remains open Draft, mergeable, and unmerged. Latest commit's CI is being rechecked after the final platform-property transport note.


## Follow-up integrity check — 2026-12-24 14:33 MSK
- Milovi / Vlad device listing returned DESKTOP-O3FDOA4 Online, agent 0.3.5. A bounded PowerShell Get-FileHash command completed successfully.
- `geo_refresh.py` and its pre-edit backup have identical SHA-256 `625CAEABEF70155695626C946EE640A44C4AF344A0C7BDA8308118B7EE7CF227`.
- `test_geo_refresh.py` and its pre-edit backup have identical SHA-256 `E5F3C12E1E453B6C09CCFA1AA1EAF5F4451335D1B0E996F60D358A2FE229B3B4`.
- This confirms byte-for-byte equality at the time of the check, stronger than prior timestamp/size evidence. The earlier remote call record is no longer retrievable; no original edit was retried. No scheduler or source changes were made in this check.


## GEO race staged fix — 2026-12-24
- Previous full-source read failed to store its result; alternative bounded PowerShell reads succeeded (PIDs 35572 and 27028).
- Staged isolated copies in `%TEMP%/geo-fix-f20ea6d8e62c4f398223e72e24628863`. Added injectable sleep and 13 health checks with at most 12 five-second waits; cache-first behavior and fail-closed provider access retained.
- Existing failure test uses mocked sleep; two new tests cover delayed readiness and bounded failure without provider calls. Windows unittest: 19/19 PASS in 0.045s (PID 25880).
- Staged source SHA256 `68F92569D129508CAEC1576EA99266D4631D71AACB4961D0BFFCCCDA99BDFFC3`; staged test SHA256 `99B1A5E672928D1932F0D61C8DE6975C2BC890D7E724A051A0D45CC46B8B5E5F`.
- Production source and scheduler not changed by staging. Before deployment verify original hashes, task inactivity and staged hashes; retain backups and run local regression and read-only health checks. No provider requests made by tests.


## GEO race fix deployed to local Sites Analytics — 2026-12-24 15:18 MSK
- Revalidated production baseline hashes before write: `geo_refresh.py` `625CAEABEF70155695626C946EE640A44C4AF344A0C7BDA8308118B7EE7CF227`; `test_geo_refresh.py` `E5F3C12E1E453B6C09CCFA1AA1EAF5F4451335D1B0E996F60D358A2FE229B3B4`. Both matched the recorded pre-edit hashes.
- Initial process guard accidentally matched the PowerShell wrapper itself because its command line contained the filename strings; it aborted before creating backups or changing files. A corrected guard excluded the current PID and matched only Python/Pythonw processes. It returned `NO_GEO_DAILY_PYTHON_PROCESS`; both scheduled tasks were Ready, not Running.
- Transactional deployment then backed up both production files and copied the previously tested staged versions. Production-path `python -m unittest test_geo_refresh -v`: 19/19 PASS in 0.026s.
- Deployed SHA256: source `68F92569D129508CAEC1576EA99266D4631D71AACB4961D0BFFCCCDA99BDFFC3`; tests `99B1A5E672928D1932F0D61C8DE6975C2BC890D7E724A051A0D45CC46B8B5E5F`. Backups: `geo_refresh.py.bak-20261224-151824`, `test_geo_refresh.py.bak-20261224-151824` in the same SitesAnalytics directory.
- The deployed behavior polls `scheduled_health(end)` immediately and then at five-second intervals for at most 60 seconds (13 checks total); it makes no provider request until Daily is accepted and retains the original fail-closed `DAILY_NOT_HEALTHY` outcome at timeout. Scheduler definitions and provider credentials were not changed.
- Post-deployment read-only checks completed: `daily_run.py --check` returned `scheduled_ok=true`, fresh schema-2 report through 2026-12-20; `geo_refresh.py --check` returned `HEALTH_PASS`, `last_status=REFRESH_PASS`, `due=false`, no missing current reports. Final production hashes matched the deployed staged versions.


## GEO deployment post-check — 2026-12-24 15:23 MSK
- Recovered original Desktop Commander call `940c2f6f-eab9-4cf1-9207-54dfac09553e`; it completed successfully, no duplicate execution.
- `daily_run.py --check`: `scheduled_ok=true`, fresh schema-2 report through 2026-12-20, generated 2026-12-24 07:22:41Z.
- `geo_refresh.py --check`: `HEALTH_PASS`, `last_status=REFRESH_PASS`, latest common end 2026-12-20, `age_days=0` relative to the collector's report-end window, `due=false`, `missing_current=[]`.
- Final production SHA-256 remained source `68F92569D129508CAEC1576EA99266D4631D71AACB4961D0BFFCCCDA99BDFFC3` and tests `99B1A5E672928D1932F0D61C8DE6975C2BC890D7E724A051A0D45CC46B8B5E5F`.
- No Google/Yandex provider call was made by the post-checks; both are read-only health/status checks. Daily/GEO task definitions unchanged.


## Superseding mission checkpoint — 2026-12-24 15:25 MSK
- This section supersedes earlier staged-only statements: the GEO race fix is deployed in the production Sites Analytics working directory, not merely staged. It also supersedes earlier PR CI pending/cancelled status.
- Production `geo_refresh.py` SHA-256 `68F92569D129508CAEC1576EA99266D4631D71AACB4961D0BFFCCCDA99BDFFC3`; `test_geo_refresh.py` SHA-256 `99B1A5E672928D1932F0D61C8DE6975C2BC890D7E724A051A0D45CC46B8B5E5F`. Timestamped pre-change backups are retained in the same folder.
- Production-path regression: 19/19 PASS. Post-deployment Daily check `scheduled_ok=true`; GEO check `HEALTH_PASS`, prior accepted receipt `REFRESH_PASS`, `due=false`, no missing current reports. Scheduler and provider credentials unchanged.
- Latest PR head `c7943a1914049f898f392993b9047f66e5a02449`: AuditRepo `preflight` PASS and `validate` PASS. PR #807 remains Draft/open/mergeable/unmerged; 8 files only. Main `7b6cf6accf781efd8790ed825a12139ab4c0c396`; compare 72 ahead / 27 behind. No Product code included.
- Official Yandex API quota documentation is now captured in API_SURFACE_CATALOG: Metrica 5,000 requests/day/user, 200 Reports API requests/5 minutes/user, 3 concurrent requests/login, 30 requests/sec/IP (10 Logs API); Webmaster current v4.1 and per-host limits endpoint. Actual shared-token scopes/app owner remain unverified.
- A further cache-only `geo_refresh.py --run` followed by `--check` was attempted after the health PASS. Desktop Commander result storage failed (`fetch failed`); no retry was launched. A separate status-file read is pending at call `8917b512-e3a9-4744-989f-859446e6a57f`. Inspect that exact call before deciding whether the cache-only run updated its receipt; never repeat it blindly.


## Cache-only execution verification — 2026-12-24 15:21 MSK
- The original `geo_refresh.py --run` compound-call result could not be stored by the Desktop Commander transport, so its status file was inspected rather than repeating the run.
- `geo-refresh-status.json` confirms the original process completed `CACHE_PASS`, expected report end `2026-12-20`, latest common GSC/GA4 end `2026-12-20`, `due=false`, no invalid reports, `requested=[]` (no Google/Yandex API calls).
- A separate read-only `geo_refresh.py --check` completed successfully (PID 37288): `HEALTH_PASS`, `last_status=CACHE_PASS`, no missing reports. This confirms the newly deployed runtime path writes an accepted cache receipt and the health checker accepts it.
- No provider requests were made; no second `--run` was launched.


## New Google Search Console API finding — platform properties

Google's 2026-12-09 announcement confirms that existing Sites API and Search Analytics API methods now support verified platform properties for YouTube, Instagram, TikTok and X. The Sites API `sites.list` response includes each property's exact `siteUrl` (`sc-creator-profile:` prefix), permission level and optional platform/handle metadata. The `webmasters.readonly` OAuth scope is explicitly accepted by the endpoint and is already present in the existing Sites Analytics token metadata; there is no justification to request a broader scope.

The exact siteUrl returned by Sites API is used unchanged in Search Analytics queries. Platform-property performance covers Search, Discover and News; platform properties cannot be added or removed through the API. Generative AI reporting uses the new `scope=generativeAi` option. Historical availability is limited to the platform-property verification date; Google's help page says new properties can take a few days to populate. Do not treat these metrics as views inside YouTube/Instagram/TikTok/X; they measure Google discovery only.

Official references: https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms ; https://developers.google.com/webmaster-tools/v1/sites/list ; https://developers.google.com/webmaster-tools/v1/sites ; https://developers.google.com/webmaster-tools/v1/searchanalytics/query ; https://support.google.com/webmasters/answer/17148418 .

Workstation verification remains pending; no platform-property inventory was returned. The existing desktop call `b9503f43-76ac-4147-94ce-5d351623226f` is still pending and must be recovered before any retry.


## Search Console platform-property follow-up checkpoint — 2026-12-24 15:48 MSK
- Reviewed the official Google Search Central announcement (2026-12-09), Sites API list/get and Search Analytics query reference. Platform properties are exposed through existing `sites.list`; supported platforms are YouTube, Instagram, TikTok and X. Exact property identifiers use `sc-creator-profile:` and are passed unchanged to `searchanalytics.query`. `webmasters.readonly` is sufficient; no OAuth scope expansion is needed.
- Important enum correction applied to `API_SURFACE_CATALOG.md`: Search Analytics uses `type=webMultimodal` (not `webMultimedia`); generative AI scope is supported for `web`, `webMultimodal`, and `discover`; `searchType` is deprecated in favor of `type`. Official docs also distinguish `googleNews` from `news`.
- Workstation inventory command `b9503f43-76ac-4147-94ce-5d351623226f` ended with Desktop Commander result-storage transport error `fetch failed`. No output was received, so no file inventory or property list is claimed. Do not retry the same call ID; when Desktop Commander transport is stable and workstation idle, use a single narrowly scoped inventory command before any API read.
- PR #807 remains Draft/open/mergeable with exactly eight added intake files. Latest HEAD `0c068c817735869b688d5ab81482677d1bbc158d`; its AuditRepo Validate and Workflow Preflight runs `51588339539` and `51588339421` are in progress. Previous HEAD `1fccde8d` passed both.


## Global repository inventory and newly classified Yandex integration — 2026-12-24 15:55 MSK

- Enumerated all 19 owner repositories through GitHub: 18 non-archived populated repositories and one archived empty repository (`baptist---2`). Recursive `main` trees for all 18 populated repositories returned complete, non-truncated results.
- Confirmed API-adjacent source categories: website verification/consent analytics in GB, Cake, School and Poet; canonical YouTube Data API OAuth in VCM; Research Drive connector/offline audit; existing Yandex VOT LiveDub integration in MP3Bot. No direct Google Ads, Business Profile, Merchant or Maps REST client was confirmed in the inspected trees. This remains a bounded path/source finding, not proof of global absence.
- Important Yandex classification: MP3Bot's `services/yandex_live_dub.py` and `vot_helper/vot_live.mjs` use unofficial `@vot.js/node` 2.4.12 against the Yandex VOT/LiveDub service, with a VOT OAuth token supplied via `VOT_API_TOKEN` / `YANDEX_OAUTH_TOKEN`. This is not a public Yandex developer API. Upstream `FOSWLY/vot.js` explicitly says research-only, not intended for commercial use, and unaffiliated with Yandex/rightsholders. Owner should confirm the use is within that stated restriction and identify the OAuth app/scopes in the Yandex account. Do not infer this is owner-registered OAuth. No live token, `.env`, process, or account was accessed.
- MP3Bot's helper is intentionally pinned to major 2 (`@vot.js/node` 2.4.12); tests require 2.x because 3.x changed the client API surface. Do not upgrade without a dedicated compatibility migration. No MP3Bot code, dependency, configuration or credential changed. Gemini integration remains excluded.
- Latest AuditRepo PR #807 head at the previous checkpoint passed both `preflight` and `validate`; the newest Yandex VOT and repository inventory evidence must now be committed and CI rerun before considering PR ready. PR remains Draft/open; no merge.


## Latest PR validation — 2026-12-24 16:00 MSK
- Latest branch / PR HEAD: `b014c8c2e776ef745f84a922a781c6d5f360c8f6`.
- AuditRepo Workflow Preflight run `51589882283`: SUCCESS.
- AuditRepo Validate run `51589882279`: SUCCESS. All executed validation steps passed: compile, structure, artifact admission, workflow pins, repository rules, validator/scaffold/ref-retirement regression checks, matrix/evidence owners and clean tracked tree. Ref-retirement forensic diagnostics were correctly skipped because no matching changes were present.
- PR #807 remains Draft/open/mergeable, eight added research-only files; no merge or product repository change.


## Final CI confirmation for complete repository inventory + VOT finding — 2026-12-24 16:02 MSK
- HEAD `e7ee5d43873d8978446b481ecd1854f8793829ed` completed both required workflows successfully: Validate run `51589997183` SUCCESS; Workflow Preflight run `51589997011` SUCCESS.
- Validate: compilation, structure, artifact admission, immutable workflow pins, repository rules, validator/scaffold/ref-retirement regression checks, matrix/evidence owners, clean tracked tree all passed; non-applicable retirement diagnostics skipped.
- Preflight: Git history secret scan, workflow syntax/shape/action pins and clean tracked tree passed.
- PR #807 remains Draft/open/mergeable and unmerged. No source or credential changes outside AuditRepo research documents.


## Focused source classification — 2026-12-24 16:10 MSK
- Cake and Poet use consent-gated browser-side GA4 + Metrika tags; School injects public measurement IDs into its consent loader. These are not provider reporting API clients.
- GB's Yandex Webmaster SEO file is an operational checklist; the Metrika fixture helper intercepts browser tag/pixel requests for tests and explicitly avoids contacting a real provider. Neither proves a direct Yandex Webmaster REST or Metrica Reporting API client.
- VCM's Google OAuth implementation is a desktop PKCE flow for YouTube (`youtube.readonly` by default), with refresh/revoke and local storage. It is not a Search Console/GA4 credential. VCM docs warn External Testing OAuth apps may issue refresh tokens with limited lifetime.
- Therefore the known existing direct GSC + GA4 read/refresh route is the separately documented SitesAnalytics-Daily/GEO workstation pipeline, not the public-site tag loaders or VCM's YouTube OAuth. This distinction is recorded in the catalog and inventory.


## Yandex API OAuth requirements confirmed from official docs — 2026-12-24 16:15 MSK
- Yandex Webmaster is a separate API surface: its documented OAuth guide lists `webmaster:hostinfo` and `webmaster:verify`; the sample token is described as valid six months; header `Authorization: OAuth ...`; `GET /v4/user` obtains the token owner's user ID, then `/v4/user/{user-id}/hosts` lists sites. The existing local reader is confirmed, but its registered app type/scopes and token metadata have not been inspected.
- Yandex Metrica reporting requires the `metrika:read` permission; do not request `metrika:write` for read-only reports. Yandex API-access apps can combine multiple service API scope groups, so a separate app is not inherently required. Reporting endpoint `/stat/v1/data`. Published quotas: 200 report calls / 5 minutes, 3 concurrent calls per user, 5,000 API requests/day per user. The local Metrica Reporting API client is confirmed from source; registered app metadata and token values/scopes have not been inspected.
- Do not reuse the VOT token. VOT is a separate third-party OAuth client/protocol. Webmaster and Metrica may share one Yandex API-access app if it contains both required scope groups. Next step is inventory existing app/token metadata only, without exposing token values, before considering any scope change.
- Official docs: https://yandex.ru/dev/webmaster/doc/ru/tasks/how-to-get-oauth ; https://yandex.com/dev/webmaster/doc/en/reference/hosts ; https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.com/dev/metrika/en/stat/openapi/data ; https://yandex.com/dev/metrika/en/intro/quotas .


## Critical correction to provisional Yandex API status — 2026-12-24 16:20 MSK

The prior paragraph stating that no Yandex Webmaster or Metrica OAuth client had been confirmed was too broad and is superseded by `LOCAL_SITES_ANALYTICS_CODE_PATHS.md` and `SITES_ANALYTICS_AND_EXISTING_AUTH_EVIDENCE.md` already present in this PR.

The local Windows `SitesAnalytics` source was inspected: `collect_yandex_report.py` directly calls Webmaster API v4 (user → hosts → search-query history for four site aliases) and Metrica Reports API (`/stat/v1/data` for six aliases). It reads `Yandex_APP_METRIC` from MP3Bot's local `.env` and uses it for both APIs. The actual `.env`, token value and effective scopes were not opened; current Yandex token validity remains unverified. Historical live evidence includes direct Webmaster reads and HTTP 200 unsampled Metrica response for Maps counter 92195831.

The correct status is **both direct Yandex API clients confirmed; historical live evidence exists; current auth/scopes require a redacted check**. `Yandex_APP_METRIC` is distinct from VOT LiveDub's `VOT_API_TOKEN` / `YANDEX_OAUTH_TOKEN`. Do not create a replacement client, request new scopes, rotate, duplicate or move the token. Preserve the existing owner-managed credential path until its owner confirms scope and lifecycle.


## Yandex Webmaster permission/approval nuance
The existing reader uses GET-only user/host/search-query endpoints. The generic Yandex guide lists `webmaster:hostinfo` and `webmaster:verify`, but do not assume both are required for this read-only reader; inspect the current authorized app's scopes and confirm exact endpoint permission before any consent change. The Yandex Webmaster portal requires terms acceptance, app registration and request confirmation/unique ID. Its dedicated guide's six-month token statement is not a universal Yandex OAuth lifetime: the general OAuth docs say token lifetime depends on requested permissions. No new app or scope requested.


## Latest PR validation checkpoint — 2026-12-24
- Exact current branch/PR HEAD at this checkpoint: `34727cf4f155cb22c2d3a7f2d58f1a6431e714fc`.
- AuditRepo Workflow Preflight run `51591486078`: SUCCESS.
- AuditRepo Validate run `51591486232`: SUCCESS.
- PR #807 remains Draft/open/mergeable/unmerged. Eight research-only files; no Product repository changes or credential modifications.
- The unresolved old Desktop Commander `write_file` call `e20d7aa4-4480-49ab-a57f-220f4c380b9d` still reports `executing` despite no active local sessions. Do not retry or create another write operation until its actual effect is established. Earlier platform-property inventory call `b9503f43-76ac-4147-94ce-5d351623226f` returned NOT_FOUND/result-retention expiry; it did not provide a result and is not safe to repeat automatically. The workstation's active-session list was empty at the latest check.


## Yandex OAuth app model — correction from current official documentation
The earlier wording that Webmaster and Metrica necessarily need separate OAuth applications is superseded. Yandex OAuth API-access apps have no limit on the number of service API scope groups; one API-access app can in principle serve both readers if it has the required scopes and account permissions. Thus the existing shared `Yandex_APP_METRIC` token may be intentional, not inherently a misconfiguration. We have not inspected its registered app type/scopes or token metadata, so this remains unconfirmed.

For the Metrica report reader, `metrika:read` is sufficient; `metrika:write` is not needed. Current Metrica FAQ says tokens auto-renew every year and become invalid after one year of non-use. Webmaster's dedicated guide states six months for its documented flow; general Yandex OAuth says lifetime depends on selected rights and adding rights can reduce it. Do not infer the effective lifetime of the existing mixed-scope token from one API's quickstart. Preserve the existing token/app; inspect only redacted metadata and granted scopes, with no rotation, duplication, relocation or scope change.

Official docs: https://yandex.com/dev/id/doc/en/register-client ; https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.com/dev/metrika/en/faq ; https://yandex.com/dev/id/doc/en/concepts/ya-oauth-intro ; https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth .


## Latest post-correction CI — 2026-12-24
- Exact head: `a0c2c7c7f72866357c5e413814a9239f38d43b34`.
- AuditRepo Workflow Preflight `51592601758`: SUCCESS, including Git-history secret scan, workflow syntax/action pin checks and clean tracked tree.
- AuditRepo Validate `51592601610`: SUCCESS. Compile, structure, artifact admission, workflow pins, repository rules, validator/scaffold/ref-retirement regression checks, matrix/evidence owners, diagnostics upload and clean tracked tree passed; retirement-history diagnostics were skipped because not applicable.
- PR #807 remains Draft/open/mergeable/unmerged. Eight research-only files; no product repo or credential changes.


## Google OAuth refreshed-token persistence finding — official library confirmation
The local Sites Analytics evidence shows `google-token.json` expiry metadata was 2026-12-09, while successful 2026-12-24 API runs prove the existing refresh path worked in memory. `auth_health.ensure_ready()` does not persist refreshed credentials. Thus new processes can repeat an unnecessary refresh while the on-disk expiry stays stale. This is a reliability/efficiency improvement, not a current auth outage.

Google's `google-auth` `Credentials.to_json()` serializes the current credential state; the library updates the in-memory credential after refresh, but the application must explicitly persist that serialization. Official reference: https://google-auth.readthedocs.io/en/latest/reference/google.oauth2.credentials.html ; implementation: https://github.com/googleapis/google-auth-library-python/blob/main/google/oauth2/credentials.py .

Future narrow patch only after inspecting the full live helper and adding tests: serialize only after a successful refresh; atomic same-directory temp write + replace; preserve restrictive ACL/permissions; protect against concurrent writers; ensure failure leaves the prior credential file intact; never print or upload serialized JSON. No credential file was read/changed by this cloud research and no code fix was applied.


## Final expanded research checkpoint and CI — 2026-12-24
- Exact head: `a1eb005dc41c4b514777c3e1c01ee54f2c574257`.
- AuditRepo Workflow Preflight run `51593405018`: SUCCESS (Git history secret scan, workflow syntax/action pins, clean tracked tree).
- AuditRepo Validate run `51593405136`: SUCCESS (compile, structure, artifact admission, workflow pins, repository rules, validator/scaffold/ref-retirement regression checks, matrix/evidence owners, diagnostics upload, clean tracked tree; non-applicable retirement diagnostics skipped).
- PR #807 remains Draft/open/mergeable/unmerged, eight research-only files; no product repo or credential changes.
- Current Yandex OAuth interpretation: one API-access app can combine multiple Yandex API scope groups; the existing shared `Yandex_APP_METRIC` may be intentional. The actual registered app type/scopes and token metadata remain uninspected. Metrica read is `metrika:read`; current FAQ says active tokens auto-renew yearly and become invalid after a year of non-use. Webmaster's sample guide says six months; general OAuth rules make actual lifetime dependent on requested rights. VOT is separate and must not be reused.
- Current Google OAuth interpretation: existing `google-token.json` expiry metadata was stale but 2026-12-24 successful API reads proved in-memory refresh. `auth_health.ensure_ready()` does not persist refreshed credentials; new processes may repeat refresh. Official `google-auth` `Credentials.to_json()` provides serialization, but a safe production fix needs atomic ACL-preserving write and concurrency/error tests. No credential file or production code changed.
- Desktop Commander is shared; two sessions were active at latest poll. Old `write_file` call `e20d7aa4-4480-49ab-a57f-220f4c380b9d` still reports executing; do not retry. Platform-property inventory call `b9503f43-76ac-4147-94ce-5d351623226f` expired/NOT_FOUND without result; no platform property list is claimed.


## Live scheduled health receipt — 2026-12-24
Evidence: Windows DESKTOP-O3FDOA4, Milovi connection, PID 19364 completed `python -B .../SitesAnalytics/daily_run.py --check`. Output: expected_report_end=2026-12-20, report_exists=true, fresh=true, report_end=2026-12-20, report_generated_utc=2026-12-24T07:22:41.576226+00:00, age_hours=6.08, schema_version=2, scheduled_ok=true. Source inspection confirms scheduled_health checks matching successful run receipt and anomaly report, freshness and schema. No collector rerun or provider calls, no credential reads, no private metrics exported. This certifies the existing aggregate health contract, not current individual API authorization or platform-property inventory. No Windows write performed.
