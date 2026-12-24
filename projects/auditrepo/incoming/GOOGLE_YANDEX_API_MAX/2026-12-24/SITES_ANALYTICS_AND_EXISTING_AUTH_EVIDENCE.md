# Existing Sites Analytics and OAuth evidence — 2026-12-24 recovery pass

This addendum corrects an important distinction in the initial inventory: the workstation is offline now, but AuditRepo already contains substantial historical evidence of a working local direct-API collector. Do not downgrade that evidence to "no API" merely because GSC Wizard is currently subscription-blocked.

Source of truth inspected: projects/milovi-cake/verification/2026-12-10-sites-analytics-waves/REPORT.md (W21–W57 dated 2026-12-10). This is historical evidence and must be revalidated on a later authorized workstation session; it is not a claim of live status on 2026-12-24.

## 1. Local Sites Analytics collector — historically certified

The report records:
- Full local suite: 52/52 tests PASS across six modules.
- All five project readers passed: cake, school, poet, gb, youtube.
- daily_run.py --check exited 0; unattended SitesAnalytics-Daily task recorded a successful 09:00:01 +03:00 run on 2026-12-10.
- The same-day archive contained 131 files; all per-file SHA-256 values matched its manifest, ZIP CRC passed, and no OAuth token/client-secret file was included.
- A separate six-module suite and regression fixes are recorded; the reader status is more than a mere code-presence observation.

Interpretation: this is credible historical evidence of a working local collection system. It does not disclose credentials and does not authorize rerunning it while Windows is under heavy agent load.

## 2. Google Search Console — direct OAuth route existed and worked

The report explicitly distinguishes:
- GSC Wizard: payment_required / subscription_required, currently unavailable until subscription restoration.
- Supermetrics Search Console (GW): NOT_AUTHENTICATED.
- Existing local read-only Google OAuth Search Console API path: historically working on the authorized desktop.

Evidence recorded:
- Eight successful official URL Inspection API calls for Milovi Cake, all with indexing PASS, successful fetch, robots/indexing allowed and canonical agreement.
- Search Appearance queries were successfully executed via the existing Google OAuth API path.
- Product enhancement report #145 remains separate from Search Analytics and URL Inspection.
- Google Search Console data was present for School and GB in the local collector.

Interpretation: GSC is not globally disconnected. Two connector paths were blocked, while the local direct OAuth route had positive evidence. Reuse that route; do not build a replacement.

## 3. Google Analytics Data API — two GA4 properties only

The local collector's Google Analytics Admin API accountSummaries inventory exposed exactly two GA4 properties in the then-authorized Google account:
- Milovi Cake
- The Legendary Poet

The collector queried those two. GA4 fields for School and GB were unavailable, explicitly not zero. The report's next step was to authorize the Google account that owns those properties or confirm that no GA4 properties exist. No GA4 property was created and no access permissions were changed.

A separate W57 observation recorded a successful direct GA4 query (HTTP 200, 44/44 rows, Europe/Moscow, dimensions dateHourMinute × hostName × eventName) on the Milovi Cake property. That query was used for a bounded privacy/host-origin observation; it is not a full GA4 property inventory.

Interpretation: direct GA4 API read evidence exists for the two listed properties. Do not assume School/GB GA4 access.

## 4. Yandex Metrica — API success for one counter, but not all sites

The report records Yandex Metrica counter 92195831 (Maps) returned HTTP 200 and unsampled results in both comparison windows. An earlier HTTP 400 for that counter was resolved.

Separately, GB source inspection found legacy Metrica counter 108353327 only inside includeLegacyRuntime in src/layouts/BaseLayout.astro. The independent /karty/** document shells had no Metrica mount. Product issue #2517 reserves any coordinated counter/consent/Webvisor implementation to the canonical SYSTEM MAX/analytics owner; counter identity, consent and Webvisor policy were still owner decisions. No competing branch or Product edit was made.

Interpretation: a real Metrica API response is historically evidenced for counter 92195831. This does not prove that counter 108353327 is healthy, nor that all GB routes send analytics.

## 5. Yandex Webmaster — historical export, not proven direct OAuth API

Milovi Cake's free Yandex Webmaster export completed without resubmission. It was sparse; the report explicitly says returned query/region rows are incomplete and absent dates must not be treated as zero. Original gzip, manifest and SHA-256 were retained locally, not uploaded.

The current GSC Wizard Yandex tools are subscription-blocked along with its Google tools. An earlier W01–W16 Sites Analytics handoff (preserved in AuditRepo at projects/auditrepo/verification/SITES_ANALYTICS_2026-12-09.md) explicitly states that direct, read-only official APIs had been verified for Yandex Webmaster as well as Google Search Console, Google Analytics Admin/Data, YouTube Data/Analytics and Yandex Metrica. The later W21–W26 report records a supplementary free Yandex Webmaster export as sparse and complete, but does not state that the earlier direct API route was revoked or broken. Therefore the evidence is not contradictory: an earlier direct API read was reported, while the later supplementary export is a separate artifact. The exact Yandex Webmaster transport, OAuth scopes, token age/refresh path and last successful API response are not revalidated in this cloud-only wave.

Interpretation: classify as "direct official API historically verified; later sparse supplementary export also completed; current live auth unverified". Do not downgrade it to unknown, and do not claim it is currently live.

## 6. YouTube Analytics

The local Sites Analytics collector's youtube reader passed in the same 5/5 reader suite, and YouTube Analytics data was present in the report. Separately, VCM owns the official YouTube Data API OAuth reader and quota controls. Do not conflate the two API families:
- YouTube Data API — channel/video/playlist metadata and authorized operations.
- YouTube Analytics API — private channel analytics and reports.

The exact Sites Analytics YouTube Analytics transport, OAuth scopes and Cloud project still need source inspection on a future low-load workstation session.

## 7. Current no-load policy

Because multiple agents are active and the owner reports Windows is sluggish:
- Do not connect to Desktop Commander or start local PowerShell, Python, Playwright, browser, Task Scheduler or filesystem scans in this wave.
- Do not rerun the Sites Analytics collector, even read-only, while the workstation is busy.
- Continue cloud-only source/history/PR/documentation research.
- Preserve the local historical success evidence and avoid asking the owner to interrupt other agents.
- When the workstation becomes idle, inspect only the exact existing collector/config entrypoints first; inventory secret metadata without reading or printing secret values.

## 8. Updated integration classifications

| Surface | Evidence classification | Owner / location | Next step |
|---|---|---|---|
| Google Search Console | Direct OAuth API read historically passed; connector alternatives blocked | Sites Analytics local collector | Revalidate later on idle workstation; no replacement |
| GA4 Data API | Direct API read historically passed for Milovi Cake + TLP only | Sites Analytics local collector | Inspect scopes and confirm School/GB account ownership |
| GA4 Admin API | accountSummaries inventory historically succeeded | Sites Analytics local collector | Reuse existing inventory; don't create properties |
| Yandex Metrica | HTTP 200 unsampled report historically passed for counter 92195831 | Sites Analytics local collector | Revalidate later; keep separate GB counter 108353327 policy |
| Yandex Webmaster | Direct official API historically verified in W01–W16; later supplementary export sparse but completed | Sites Analytics local collector / export | Revalidate exact OAuth scopes and current API read when workstation is idle |
| YouTube Analytics | Data present; local reader passed | Sites Analytics local collector | Identify transport/scopes later |
| YouTube Data API | VCM-owned official OAuth reader and quota guard | video-channel-manager | Preserve single canonical client; no duplicate |
| Google Drive API | Historical direct API not proven; Drive connector was disabled/unavailable | Research / ChatGPT Drive connector | Keep separate from connector workflows; no bulk transfer |

## 9. Provenance

All observations above are transcribed from the existing AuditRepo report: projects/milovi-cake/verification/2026-12-10-sites-analytics-waves/REPORT.md, especially sections 3, 4, 8 and 11–14. The source report remains unchanged; this addendum is a navigation and classification aid, not a replacement for raw evidence.


## 10. Superseding live workstation validation — 2026-12-24

This section supersedes the earlier "workstation is offline now" and "no collection ... was run" statements above. Those accurately described the cloud-only recovery pass at the time, but the workstation later became available and bounded live checks were completed.

- Direct Sites Analytics Daily run accepted with `status=ok`, `exit_code=0`, fresh schema-2 report through 2026-12-20; `daily_run.py --check` returned `scheduled_ok=true`.
- Five read-only report consumers (Cake, School, Poet, GB, YouTube) returned PASS.
- GEO scheduler race produced `DAILY_NOT_HEALTHY` before Daily completed. Controlled recovery then completed `REFRESH_PASS` requesting exactly GSC and GA4, no failure; follow-up health check returned `HEALTH_PASS` and common end 2026-12-20.
- `test_geo_refresh.py` re-run after recovery: 17/17 PASS. The source and scheduler were not changed; bounded wait/recheck fix remains a proposed improvement only.
- Effective Google token scopes were read from metadata only: webmasters.readonly, analytics.readonly, youtube.readonly, yt-analytics.readonly. Stored access-token expiry was 2026-12-09; accepted API runs on 2026-12-24 prove refresh succeeded in memory. Refreshed credentials are not persisted. No credential values were accessed.
- GEO's Search Console Generative AI reader queried four properties (Cake, School, Poet, GB) with 20 validated response combinations; GA4 AI-referral reader queried Cake and Poet, reconciled totals with source/medium/landing detail and rejected sampling/thresholding/data-loss metadata.
- Separate GSC platform-property discovery timed out at the desktop transport and returned no result; no repeated request was sent.
- No provider write, credential change, Product repository change or token-file modification occurred.


## Google Search Console platform-property API update — 2026-12-24

Google's 2026-12-09 official announcement and current Sites API reference confirm that `sites.list` now includes verified YouTube, Instagram, TikTok and X platform properties. The response exposes `siteUrl` with `sc-creator-profile:` prefix and an optional `platformProperty` object containing platform and handle. The existing Google token's declared `webmasters.readonly` scope is sufficient for `GET https://www.googleapis.com/webmasters/v3/sites`; no new OAuth scope or credential change is required.

The earlier desktop platform-property discovery attempt timed out without a response. A subsequent narrow file-inventory request is still pending at Desktop Commander call `b9503f43-76ac-4147-94ce-5d351623226f`; no local token was opened and no API request was confirmed. Next step, once the workstation call resolves and the computer is idle: inspect only the existing `authorize_and_probe.py` helper and current `collect_google_report.py` call structure, then perform one bounded, redacted `sites.list` read through the existing helper. Never print token contents. Only query newly discovered platform properties if report coverage is absent and the owner has approved the load.

Official sources: Google Search Central announcement (2026-12-09), Sites API list/get reference (updated 2026-12-09), Search Analytics API reference, and platform properties Help Center.
