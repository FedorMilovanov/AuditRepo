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
