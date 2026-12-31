# Global Google + Yandex API MAX — initial ecosystem inventory

**Date:** 2026-12-24  
**Status:** Initial evidence checkpoint, updated 2026-12-24 after the Milovi / Влад Desktop Commander connection was confirmed online; inventory remains deliberately incomplete.  
**Scope:** All 19 repositories visible to the authenticated GitHub connection. This is a read-only source audit; no Product repository was modified.

## 1. Repository inventory

All 19 accessible repositories were enumerated from GitHub. All report `main` as the default branch; `baptist---2` is archived.

| Repository | Initial API-related evidence |
|---|---|
| `bible-bot` | No Google/Yandex API path surfaced in the first filename scan; source audit pending. |
| `gb-is-my-strength` | Yandex Webmaster SEO contract; Metrica test fixtures; Google and Yandex site-verification files; IndexNow workflow. |
| `Milovi_Cake` | Consent-gated Google Analytics + Yandex.Metrica runtime; IndexNow workflow; Search Console work/evidence. |
| `sermon_MP3_bot` | No API-specific filename surfaced; source audit pending. |
| `FedorMilovanov.github.io` | Yandex verification file; no API client evidence surfaced. |
| `mp3telegrambot` | Yandex LiveDub through external `vot-cli-live` CLI; YouTube transcript/Po-token tooling. |
| `baptist` | Gemini service candidate; Google Fonts is not an API integration. |
| `baptist---2` (archived) | Archived; initial filename scan surfaced no API client. |
| `baptist2` | Initial filename scan surfaced no API client. |
| `Milovi_School` | Consent-gated analytics loader, Google/Yandex verification files, IndexNow. |
| `TheLegendaryPoet` | Analytics consent/runtime, IndexNow workflow and delta submitter. |
| `AuditRepo` | Existing Sites Analytics evidence and project-scoped API/SEO verification records; no global Google/Yandex API registry existed in the inspected tree. |
| `Research` | Google Drive upload-link audit tooling/workflow; further Drive API and connector audit pending. |
| `gb-vosk-tts` | Initial filename scan surfaced no Google/Yandex API client. |
| `video-channel-manager` | Official YouTube Data API OAuth reader, local account aliases, quota guard and shared-project quota runbook. |
| `DeepMovieReview` | Initial filename scan surfaced no Google/Yandex API client. |
| `FedorMilovanov` | Minimal repository; no API path surfaced. |
| `PromptRepo` | Minimal repository; no API path surfaced. |
| `arena-local-bridge` | No Google/Yandex API path surfaced; bridge-specific local integrations require workstation audit. |

A second recursive Git tree inventory was completed across all 19 listed repositories (18 trees readable; `baptist---2` returned GitHub 409 because its Git repository is empty). The tree scan surfaced no new Google/Yandex direct API-client paths beyond the already classified candidates. It is still a path-level scan, not proof that a repository contains no integration; commit history, PRs, Issues, Actions, runtime and local tools remain to be checked.

## 2. Confirmed source-level integration candidates

### 2.1 Video Channel Manager — YouTube Data API

- Direct implementation confirmed in `src/video_channel_manager/platforms/youtube/client.py` and `oauth.py`; OAuth 2.0 uses PKCE, state validation, offline refresh-token storage and a default `youtube.readonly` scope.
- `ProjectQuotaGuard` is wired into the official client. A separate guarded writer can request `youtube.force-ssl`; read-only inventory remains a distinct path.
- The documented reader paginates uploads playlists, batches `videos.list`, reads user playlists/memberships and produces versioned AuditPackages.
- Local secret locations are documented as ignored paths; their contents were not accessed or copied.
- Three YouTube OAuth aliases are documented: `fedor-milovanov`, `legendary-poet`, `milovi-cake`.
- The quota runbook records an approved shared quota of 110,000 units/day for Cloud project 1067074369047 as of 2026-11-25, and explicitly requires a fresh bounded probe/current Console evidence before assuming remaining quota.
- A separate November 13 incident record contains a historical `quotaExceeded` response. This is not current proof of quota exhaustion.

**Disposition:** reuse the VCM-owned official client; do not build a competing YouTube Data API client. Live auth and quota health are unverified in this checkpoint.

Evidence:
- `video-channel-manager/docs/youtube-oauth.md`
- `video-channel-manager/docs/operations/youtube-api-quota-and-viewer-language-2026-11-13.md`
- `video-channel-manager/docs/operations/youtube-shared-project-quota.md`
- `video-channel-manager/docs/operations/local-credential-sources.md`

### 2.2 Milovi Cake — browser analytics and IndexNow

- `js/consent-analytics.js` contains Google Analytics and Yandex.Metrica loaders.
- The runtime is guarded by explicit visitor consent and the canonical production origin.
- This is browser event collection, not evidence of Google Analytics Data API or Search Console API credentials.
- `.github/workflows/indexnow.yml` runs after successful production deployment and invokes `scripts/submit_indexnow.py`.
- The submitter targets IndexNow endpoints, including Yandex. IndexNow is a URL notification protocol, not Yandex Webmaster API.

**Disposition:** existing implementation exists; live event delivery and provider dashboards still require independent confirmation.

### 2.3 The Legendary Poet and Milovi School

- TheLegendaryPoet contains `src/components/AnalyticsConsent.tsx`, `src/utils/analytics.ts`, a consent validator and IndexNow workflow/scripts.
- Milovi School contains `public/analytics-consent.js`, an AnalyticsConsent component, verification files and an IndexNow submitter.
- Source review confirms distinct browser-side consent loaders: School reads `PUBLIC_GA_ID` / `PUBLIC_YANDEX_METRIKA_ID`; TLP reads `VITE_GA_ID` / `VITE_YANDEX_METRIKA_ID` and initializes providers only after explicit consent.
- These are separate site-level analytics/consent implementations, not GA4 Data API or Metrica Reports API OAuth clients.

**Disposition:** inspect exact configured IDs, runtime privacy guards, production behavior and duplicated code only after checking each repository's ownership rules. Do not merge implementations merely because they use the same vendors.

### 2.4 GB — Yandex Webmaster and Metrica

- `docs/refactor-2026/YANDEX_WEBMASTER_SEO_CONTRACT_2026.md` documents verification, sitemap, canonical, redirects, robots and Webmaster monitoring.
- `scripts/lib/metrika-fixture-core.mjs` and related tests are present; these remain test evidence, not proof of API OAuth in the GB Product itself.
- A separate, existing local Sites Analytics collector confirms direct Yandex Webmaster and Metrica REST readers for GB and other properties. Do not attribute that collector to the GB Product repository.
- The GB atlas engine (`karty/_engine/map-engine.js`) renders its own SVG geometry and loads route/base-geography resources via configurable URLs. The inspected IShod wrapper sets a relative `base.svg`; no Google Maps or Yandex Maps SDK was found in the inspected engine/wrapper. This is not a provider Maps API integration.

**Disposition:** reuse the canonical Sites Analytics readers for provider data; preserve GB Product's separate ownership of site runtime and analytics tags.

### 2.5 Research and Drive

- `SOURCE_LIBRARY/tools/audit_google_drive_chatgpt_upload_links.py` checks 46 official OpenAI/Google documentation and status URLs; it does not call Google Drive API.
- `scripts/audit_drive_ledger.py` is an offline deterministic comparison of a saved Drive connector snapshot against repository ledgers and local file hashes.
- Drive mirror scripts document `upload_file` connector operations; no repository-owned direct Google Drive REST/OAuth client was confirmed.
- The connected Google Drive app is a separate connector surface. Do not treat connector presence or historical connector operations as a repository-owned Drive API client.

### 2.6 mp3telegrambot

- `services/yandex_live_dub.py` invokes the third-party `vot-cli-live` CLI, which in turn communicates with Yandex LiveDub services. This remains a third-party CLI integration, not a confirmed public Yandex REST client.
- The local Sites Analytics Yandex reader reads a setting named `Yandex_APP_METRIC` from the MP3Bot working directory's `.env` and reuses it for Webmaster and Metrica requests. No `.env` contents or token values were accessed. This is a cross-project credential-location dependency; owner intent, OAuth app identity and combined scopes need confirmation before any change.
- Gemini integration work in MP3Bot is explicitly out of scope for this mission; no MP3Bot Gemini code or credentials are being developed, migrated or modified.
- YouTube transcript and Po-token tooling is not equivalent to YouTube Data API access.

### 2.7 Baptist

- Direct source review confirms `src/services/gemini.ts` calls Gemini from browser-side code using `import.meta.env.VITE_GEMINI_API_KEY`, legacy `@google/generative-ai` and `gemini-1.5-flash`.
- Vite exposes `VITE_*` variables to the client bundle. This is a conditional credential-exposure design if a key is supplied at build time; actual production key presence and abuse are not established.
- Owner handoff created as [Baptist issue #14](https://github.com/FedorMilovanov/baptist/issues/14); no Product files changed.
- Google Fonts references are not Google API integrations.

## 3. Central coordination and ownership

AuditRepo is the existing central audit/evidence repository. Its operating model requires separate branches, narrow diffs, file/fact ownership, and no direct writes to `main`.

The existing Sites Analytics reports and Milovi Cake work queue already record Search Console/Yandex export history and provider-access blockers. They remain project-specific evidence and must not be overwritten or treated as a global registry.

This checkpoint is stored under the AuditRepo project evidence intake. It does not create a new generic API platform or modify Product repositories.

## 4. Live validation status and blockers

- Desktop Commander account Milovi / Влад now reports `DESKTOP-O3FDOA4` Online (agent 0.3.9). `list_sessions` returned no active terminal sessions. A lightweight metadata check located `%LOCALAPPDATA%\\SitesAnalytics\\` and confirmed the local store and token filenames exist.
- Read-only source inspection confirmed `collect_google_report.py`, `collect_yandex_report.py`, the first 55 lines of `authorize_and_probe.py`, `api_retry.py`, `auth_health.py` and `OPERATIONS.md`. No collection, scheduled task, browser, Playwright, bulk scan or live provider request was run.
- Google OAuth scopes declared in source: `webmasters.readonly`, `analytics.readonly`, `youtube.readonly`, `yt-analytics.readonly`; current token validity was not checked. Yandex token setting is sourced from MP3Bot `.env`; its contents were not accessed and effective scopes remain unverified.
- AuditRepo PR #807 CI repair is confirmed: both `preflight` and `validate` passed at commit `a1e0eb0e5a41f46544a370644e40e1fcfd4f6b6e`; validator regression suites and matrix coverage regression passed. The PR remains Draft.
- GitHub Actions secrets, other local clients, other repositories' local worktrees and the full process inventory remain unverified.
- GSC Wizard returned `payment_required / subscription_required`; its Search Console and Yandex Webmaster read tools are unavailable until the account subscription is restored.
- No secret values, OAuth tokens, private keys or customer records were read into this report.
- No provider writes or credential changes were attempted.
- Repository source evidence must not be confused with a successful live API request.

## 5. Official documentation checkpoints

- YouTube Data API quota and methods: https://developers.google.com/youtube/data/determine_quota_cost
- YouTube Data API OAuth/API-key distinction: https://developers.google.com/youtube/data/guides/authentication
- Google Analytics Data API quotas: https://developers.google.com/analytics/devguides/reporting/data/v1/quotas
- Google Analytics Admin API: https://developers.google.com/analytics/devguides/config/admin/v1
- Google Business Profile access prerequisites: https://developers.google.com/my-business/content/prereqs
- Google Drive API quotas: https://developers.google.com/workspace/drive/api/guides/quotas
- Google Sheets API quotas: https://developers.google.com/workspace/sheets/api/limits
- Google Docs API quotas: https://developers.google.com/docs/api/limits
- Google Slides API quotas: https://developers.google.com/slides/api/limits
- Google Maps Platform pricing: https://developers.google.com/maps/billing-and-pricing/pricing
- Yandex Webmaster API: https://yandex.com/dev/webmaster/doc/en/
- Yandex Webmaster OAuth: https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth
- Yandex Metrica API and OAuth: https://yandex.com/dev/metrika/en/ and https://yandex.com/dev/metrika/en/intro/authorization
- Yandex Metrica quotas: https://yandex.com/dev/metrika/en/intro/quotas
- Yandex Direct OAuth and quota points: https://yandex.ru/dev/direct/doc/en/concepts/auth-token and https://yandex.ru/dev/direct/doc/en/concepts/units

## 6. Next execution order

1. When the workstation is sufficiently idle, continue narrow source inspection of the existing local collector and metadata-only OAuth/config inventory; do not run the collector or broad process/filesystem scans merely to prove availability.
2. Complete current main/HEAD, all PRs, Issues, workflows and commit-history review for all 19 repositories.
3. Inspect remaining candidate source in owner-controlled repositories, including GB Metrica/Webmaster fixtures and Research Drive workflow; preserve the Baptist issue #14 handoff.
4. Reconcile the existing Sites Analytics local collector, Search Console evidence, Yandex export and connected providers; do not duplicate or replace working readers.
5. Perform bounded read-only provider probes only where current credentials, authorization and quota are explicitly available.
6. Extend this register with per-API status, exact owning repository, code path, auth model/scopes, last successful probe, limits, and next owner action.
7. Only then propose the smallest necessary restoration PRs to the owning repositories. Never create competing API clients or bypass a quota refusal by switching Cloud projects/accounts.


## 6. Additional source checkpoint

**Audited anchor:** `a1e0eb0e5a41f46544a370644e40e1fcfd4f6b6e` (AuditRepo PR #807; both CI jobs PASS). Subsequent catalog refinements are being added to the same research branch. The current report distinguishes browser measurement tags, IndexNow, project-owned SVG map engines, connector actions, third-party CLI services and direct provider REST clients; these categories must not be conflated.


## 6. Superseding workstation and live-API evidence — 2026-12-24

This section supersedes any earlier statements in this file that the workstation was offline, no live request had been run, or Sites Analytics health/auth was unverified on this date. The earlier statements describe an intermediate checkpoint only.

- Milovi / Влад Desktop Commander connection was confirmed active on DESKTOP-O3FDOA4.
- SitesAnalytics-Daily completed on 2026-12-24 with `status=ok`, `exit_code=0`, no error; combined schema-2 report was fresh through 2026-12-20. `daily_run.py --check` returned `scheduled_ok=true`; Cake, School, Poet, GB and YouTube report readers returned PASS.
- GEO scheduled task raced Daily after delayed workstation availability and recorded `DAILY_NOT_HEALTHY` before Daily finished. A single controlled cache-first recovery subsequently completed `REFRESH_PASS` for exactly GSC and GA4, no failure, exit 0 in 25.92s. Follow-up `geo_refresh.py --check` returned `HEALTH_PASS`; `test_geo_refresh.py` passed 17/17 after recovery.
- The accepted Daily and GEO runs prove the existing configured direct API read/refresh path completed for the current report window. GEO uses Search Console `scope=generativeAi` for Cake, School, Poet and GB and GA4 Data API for Cake and Poet. No provider write was performed.
- Google token metadata only was inspected: four read-only scopes (webmasters.readonly, analytics.readonly, youtube.readonly, yt-analytics.readonly); stored access-token expiry is 2026-12-09, while 2026-12-24 accepted runs prove the refresh-token path worked. Refresh is in-memory and not persisted. No token/client/refresh-token values were read.
- GEO wait/recheck fix was investigated but not applied; source and scheduler unchanged. A Desktop Commander edit operation remains stuck. Do not retry the edit while its status is unknown.
- One separate read-only Search Console `sites.list` platform-property discovery timed out at the Desktop Commander transport and returned no result; no retry or provider write.
- Current GitHub PR #807 is Draft, open and mergeable. At the latest verified head `413e0cbcb65d2aedf1056cdf3c317f37fe3c19f0`, both AuditRepo `preflight` and `validate` passed. PR contains only the eight intake files; no Product repository changed.
- GitHub Actions secret endpoints are unavailable through the GitHub connector. No secret values were accessed. Vercel project listing returned zero projects.

The original cloud-only/no-load checkpoint remains valid as historical provenance, but must not be used as current status after this superseding evidence.


## Repository tree inventory extension — 2026-12-24

A complete owner repository listing returned 19 repositories: 18 non-archived repositories with populated Git trees and one archived empty repository (`baptist---2`, GitHub returned 409 `Git Repository is empty`). Recursive `main` tree inspection completed without truncation for all 18 non-empty repositories. The inventory included public and private repositories; the GitHub code-search index was unavailable for most, so the recursive tree method was used rather than treating empty code-search results as proof of absence.

API-related path findings include:
- `gb-is-my-strength`: Yandex Webmaster SEO contract, Metrica fixture contract, verification files, browser-side analytics runtime (no direct server API client inferred from these alone).
- `Milovi_Cake`, `Milovi_School`, `TheLegendaryPoet`: Google/Yandex verification files and consent-gated browser analytics. These are website tag/verification surfaces, not direct server API clients.
- `mp3telegrambot`: unofficial Yandex VOT LiveDub client (`services/yandex_live_dub.py`, `vot_helper/`, 2.x dependency contract); this is separate from the Gemini integration excluded by the owner.
- `video-channel-manager`: canonical YouTube Data API OAuth reader and quota controls.
- `baptist`: frontend Gemini client candidate already documented separately; no other API source was established by path-name scan.
- `Research`: Google Drive-related offline/connector audit helper, not evidence of direct Drive REST OAuth client.
- `FedorMilovanov.github.io`: Yandex verification file only.
- `bible-bot`, `sermon_MP3_bot`, `baptist2`, `gb-vosk-tts`, `DeepMovieReview`, `PromptRepo`, `arena-local-bridge`, `FedorMilovanov`: no API-related path matched the bounded filename scan; this is not a full source-code negative proof. `sermon_MP3_bot` has a separately known Google GenAI integration and was not investigated further here.

This is a repository-tree path inventory, not a line-by-line code audit of all 18 repositories. Source evidence and confidence must remain scoped to inspected files.


## 7. Additional focused source classification — 2026-12-24

- Milovi Cake and The Legendary Poet have consent-gated browser-side GA4 + Yandex Metrika tags. They hold measurement IDs and send browser measurement events after consent; this is not a direct provider reporting API client.
- Milovi School passes public analytics IDs into its consent loader; not a direct reporting API client.
- GB's Yandex Webmaster SEO document is an operational SEO checklist. Its Metrika fixture helper intercepts browser tag/pixel URLs and prevents test traffic reaching the real provider. Neither file establishes a direct Yandex Webmaster REST or Metrica Reporting API client.
- VCM has a separate Google OAuth desktop PKCE flow for YouTube (`youtube.readonly` by default), with refresh/revoke and local token storage. Do not treat it as a Search Console or GA4 token. The docs flag limited refresh-token lifetime while the OAuth app is in External Testing.
- This confirms that the actual existing Search Console + GA4 read/refresh path is the separate SitesAnalytics-Daily/GEO workstation pipeline recorded in the superseding workstation checkpoint, not these website tag loaders or VCM's YouTube OAuth.


## Superseding correction: local SitesAnalytics direct Yandex readers confirmed

Earlier path-only conclusions about GB source did not capture the separate local Windows collector. The local `SitesAnalytics/collect_yandex_report.py` is a direct client for Yandex Webmaster API v4 and Yandex Metrica Reports API. It reads `Yandex_APP_METRIC` from MP3Bot's local `.env` and reuses it for both APIs. The credential file and value were not opened, so current scopes/validity are unverified. Historical direct Webmaster success and HTTP 200 unsampled Metrica result for Maps counter 92195831 are documented. Do not treat the browser tags/fixtures as the only Yandex integration; do not create a replacement client or change the shared token.
