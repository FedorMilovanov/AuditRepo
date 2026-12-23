# VCM autonomous deep diagnostic — 2026-12-23

**Status:** partial current re-verification; read-only against Product. This is an evidence checkpoint, not a claim that the entire VCM platform is certified.

## Exact anchors

| Surface | Anchor |
|---|---|
| Product `main` | `66f2d286bb7972cbc3ab9edae3abcb266d0df096` |
| Main CI | [Run 51419415975](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51419415975), 7/7 jobs successful |
| Durable state branch | `state/lordchrist-telegram@0f560437e11b62f0c95be7c85eb044080eac9ff3` |
| QUIZ S04 ledger blob | `9e4a70bb0b5b142cd679790d2b2479d01441abee` |
| QUIZ S05 ledger blob | `af288494f021e103d01de23259d98ea4607a3a64` |
| Current operational interpretation | Product `docs/operations/current-state.md`; PR #1403 is still open |

Product repository remains the authority for code, branches, CI and provider state. The protected state branch was read only. No Product code, configuration, schedules, ledgers or provider objects were changed by this audit.

## 1. QUIZ scheduler: stale-slot deadman is now verified

PR [#1401](https://github.com/FedorMilovanov/video-channel-manager/pull/1401) and [#1402](https://github.com/FedorMilovanov/video-channel-manager/pull/1402) are merged. Current MAIN is `66f2d286`; exact-main CI [51419415975](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51419415975) passed all seven jobs, including Python 3.11/3.12/3.13 and PowerShell Windows 5.1/7 plus Linux 7.

The v2 dispatch lane was corrected, and a provider-free scheduled `skip-stale` operation now routes an expired strict-next slot through the existing writer lock and exact-main CI proof before the protected ledger is advanced. First live state transition is recorded in [run 51420914920](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51420914920); repeated dispatches were idempotently successful.

Fresh protected-state read:
- S04: 8 entries = 5 `published/verified`, 3 `skipped/impossible`, 0 pending, 0 ambiguous.
- S05 v2: 10 entries = 1 `published/verified`, 1 `skipped/impossible`, 8 `pending/impossible`, 0 ambiguous.
- S05 slot 2 was not sent and is not to be replayed. It is terminally skipped.
- Next strict-next is slot 3, due **2026-12-24 15:00 MSK**, freshness deadline **18:00 UTC**.

The former AuditRepo row `VCM-SLOT-DEADMAN` is therefore closed for its stated S04/strict-next scope: the S04 ledger is terminal and the successor v2 stale-slot path is implemented and exercised. This closure does not certify every future scheduler lane.

## 2. Quote V8 scheduled publisher: verified live send and no-repeat behavior

The workflow file is named `lordchrist-quote-v6-publisher.yml`, but the successful batch run below is explicitly the V8 track (`quote-batch-v8`), not a V6 ledger write. This distinction matters when reading the historical workflow name.

- [Scheduled run 51389609979](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51389609979) sent `lordchrist-christmas-a56` exactly once at **2026-12-23 17:05:49 UTC / 20:05:49 MSK**, within the evening half-open window [20:00, 21:00) MSK.
- Provider result: `published/verified`, Telegram message ID **1669**, URL [t.me/lordchrist/1669](https://t.me/lordchrist/1669).
- Protected state contains matching `claim.json`, `dispatch.json`, `outcome.json`, and the V8 publication ledger entry with the same run ID, intent ID, queue digest, payload digest and message ID. V8 ledger blob: `f3baf1be717fe6421b04447a7a7d21f42131192c`; outcome blob: `29da2c0da96c0ab192c127ac09703f098ec26fa1`. The ledger has **5 published/verified, 1 pending, 0 ambiguous**; the remaining pending item `lordchrist-christmas-a23` is the next planned slot on **2026-12-24 10:00–11:00 MSK**.
- The accepted trigger provenance was `0 10 * * *`; the run landed about seven hours later in the intended evening window. The V8 scheduler explicitly accepts this delayed canonical trigger only when the current Moscow slot is open. The actual send was therefore in-window, not catch-up.
- Later admission runs [51407298999](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51407298999) and [51415723667](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51415723667) found “no quote planned for this date and slot”; the writer job was skipped. No second send of #1669 occurred.
- The V8 candidate file deliberately remains `provider_inert_candidate` with false write flags; the separate exact review register and activation file provide the explicit owner authorization. The current loader enforces that the candidate stays inert and binds its bytes, queue and calendar to the approved review and activation.
- A separate public GET readback was attempted but t.me was not accessible through the browser source; this audit claims the Telegram API receipt and protected-state verification, not an independent browser readback.

## 3. Charnock V4: confirmed external configuration blocker

[Run 51028829480](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51028829480), first attempt, reached the scheduled-reissue selector at **2026-12-22 10:01:30 UTC / 13:01:30 MSK**, inside the V4 live window **12:05–13:59 MSK**. The selector failed before any provider send. The send and archive steps were skipped.

The first-attempt job log shows:
- `ENABLED` was empty;
- `APPROVED_MANIFEST_SHA256` was present and matched the pinned legacy manifest;
- `APPROVED_CALENDAR_V4_SHA256` was empty;
- the loader rejected the missing exact V4 execution approvals:
  - `LORDCHRIST_CHARNOCK_RECOVERY_V4_ENABLED == "true"`;
  - `LORDCHRIST_CHARNOCK_RECOVERY_V4_SHA256 == SHA-256(exact V4 calendar)`.

This is a confirmed control-plane configuration failure, not a Telegram API failure and not a late-run failure for this attempt. Protected state still contains the original Charnock #11 publication (message ID 1601) and no `scheduled_reissue` receipt for #11 or #12. Slot #11 is missed and must not be caught up or replayed. The next owner-selected V4 slot is #12 on **2026-12-25**. The owner/operator must verify the two missing repository variables against the exact approved values before that window; this audit did not read or change repository variables. A later scheduled run [51373329233](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51373329233) on 23 Dec completed successfully as a **no-op**: no Charnock replacement was due that day, the readback branch reported no acknowledged send, and the send/archive steps were skipped. The same two variables were still empty in that run's environment. This success does not clear the #11 blocker or prove a V4 send.

Windows Task Scheduler readback found historical Charnock 10/11/12 tasks disabled and no next run; the old V3 Windows dispatcher is date-expired and must not be re-enabled or re-pinned. The active V4 scheduler is GitHub Actions. Historical S04 tasks remain Ready with no next run and last result 1; they are not current publication authority.

## 4. Dispatch, idempotency and retry

Current MAIN contains the durable Telegram dispatch-claim implementation. Its regression suite includes:
- two clean clones racing for one claim have one winner;
- a stale clone cannot consume an existing claim;
- a lost push witness does not authorize re-entry;
- skipped-send recovery and a new claim cannot both win;
- orphan/mismatched leases, altered claim paths and stale heads are rejected.

The send path consumes a durable claim before provider mutation, persists the canonical outcome before workflow handoff, and directs existing claims/outcomes to reconciliation rather than resend. Ambiguous `may_exist` outcomes are not replay permission.

`telegram_retry_policy.py` is pure admission logic: it does not call a provider or mutate a ledger. `REVIEW_DUE` means a retry may be considered under fresh authority; it is not send authorization and does not replay the previous intent. Issue [#1308](https://github.com/FedorMilovanov/video-channel-manager/issues/1308) remains an owner decision for any fresh-intent 429 executor. No automatic retry activation is recommended from this audit.

## 5. Time and publication windows

The generic Telegram state/freshness path uses `ZoneInfo`, requires timezone-aware timestamps, converts scheduling decisions to UTC, and uses bounded half-open publication windows. Regression tests cover before-slot, in-window, exact expiry, strict-next selection, stale predecessor handling and final-item expiry. This supports the tested Moscow scheduling behavior; it is not a full DST certification for every possible configured timezone.

## 6. GitHub production controls

Fresh Windows GitHub CLI readback (authenticated as the repository owner; no token value exposed):
- MAIN has nine required status contexts: Python quality 3.11/3.12/3.13; PowerShell Windows 5.1, Windows 7 and Linux 7; `milovi-gap-read`; `permanent-feed-contract`; `gitleaks`.
- strict checks and admin enforcement are enabled; force pushes and deletion are disabled; additional rulesets are empty.
- **Approval gap:** required approving review count is 0 and Code Owner review is not required. This is a governance risk to consider separately; it was not changed.
- `state/lordchrist-telegram` has admin enforcement, force-push disabled and deletion disabled; no PR-review or status-check requirement is configured on that state ref.

## 7. Open PR snapshot

- [#1403](https://github.com/FedorMilovanov/video-channel-manager/pull/1403) is documentation-only. The first CI attempt failed the live-index limit at 182 lines against 180. The follow-up head `a7d4b5f3` is 180 actual lines; replacement CI run [51426666632](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51426666632) subsequently completed **7/7 SUCCESS** (Python 3.11/3.12/3.13 and all PowerShell jobs). PR #1403 remains open and unmerged; the documentation cap issue is fixed on its current head.
- #1397, #1396, #1394, #1391 and #1311 remain open. Their checks are green on their own historical heads, but their PR base SHAs predate current MAIN `66f2d286`; they require reconciliation with current MAIN and fresh exact-head checks before merge. #1394 and #1311 are currently non-mergeable.
- S06/S07 editorial HOLD remains in force. No PR state or HOLD was changed by this audit.

## 8. Windows execution boundary

The authorized machine is `DESKTOP-O3FDOA4`. PowerShell 7.6.11 and GitHub CLI 2.91.0 are installed; GitHub CLI is authenticated to the owner account. The canonical checkout `C:\Users\Fedor\Projects\video-channel-manager` exists but is on `agent/youtube-synthetic-response-evidence`, two commits behind its remote, with many untracked artifacts. It was not fetched, switched, cleaned, reset or used for local tests. No VCM-named process/service was found; the visible Actions Runner service belongs to the separate MP3 Telegram Bot project. No local VCM publisher was started.

## 9. Workflow inventory and monitoring

Current MAIN contains three cron-driven Telegram publisher lanes: QUIZ S05 (legacy workflow filename `lordchrist-quiz-series-04-poster.yml`), Quote V8 (through the legacy-named `lordchrist-quote-v6-publisher.yml` wrapper), and Charnock V4. The daily `lordchrist-release-backlog.yml` cron is a read-only monitor, not a publisher: [run 51348236800](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51348236800) completed the report job and only sampled slot health, durable ledgers, quiz starts and pinned historical VK archives. It did not acquire a writer or call a provider.

The examined VK, Instagram, Shorts, Milovi Telegram and Svodka publisher workflows are `workflow_dispatch`-only, not cron-driven. Their manual/one-off status may be intentional, but automatic schedule coverage for those platforms is not established by this audit. Publisher concurrency groups use `cancel-in-progress: false` and `queue: max`; the read-only backlog monitor may cancel older runs safely.

## 10. Remaining scope / next checks

This checkpoint does **not** certify YouTube, VK, Instagram, every quote lane, public presentation/readback, or all provider adapters. Continue with the existing MASTER rows for outcome reconciliation, V6/V9 quote admission, executor/CI coupling and editorial acceptance. Keep `VCM-SCHEDULE-DELIVERY` active until Charnock V4 configuration is verified and the next due slot has a valid outcome. Reconcile this evidence against current MAIN again before any Product change.

**Audit side effects:** GitHub/API reads and PowerShell read-only inspection only. No Product CI was started by this audit; no provider calls, sends, replays, settings changes, Task Scheduler changes or Product writes were performed.
