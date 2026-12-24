# VCM autonomous deep diagnostic — 2026-12-23

**Status:** partial current re-verification; read-only against Product. This is an evidence checkpoint, not a claim that the entire VCM platform is certified.

## Exact anchors

| Surface | Anchor |
|---|---|
| Product `main` | `acf85313674413addc714d0d9d3b5bfeedfd529d` |
| Latest MAIN code-bearing base | `66f2d286bb7972cbc3ab9edae3abcb266d0df096`; PR #1403 is documentation-only |
| Latest MAIN integration CI | [PR #1403 head `a7d4b5f3`](https://github.com/FedorMilovanov/video-channel-manager/commit/a7d4b5f3f259fabd0f8901e1b37b6aa13c00bf40): 4/4 workflows success (CI `51426666632`, Pillow `51426666659`, gitleaks `51426666578`, feed contract `51426666580`) |
| Code-bearing MAIN CI | [Run 51419415975](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51419415975), 7/7 jobs successful on `66f2d286` |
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

## 11. Phase 2 — revalidation at 2026-12-23 23:34 MSK

This section supersedes earlier snapshots where newer source evidence exists. All Product reads remained read-only.

### 11.1 Current Product MAIN and PR/Issue status

- Product MAIN is now `acf85313674413addc714d0d9d3b5bfeedfd529d`, merged from PR #1403 at 20:17:46 UTC. The merge is documentation-only; the previous code-bearing MAIN remains the parent.
- PR [#1403](https://github.com/FedorMilovanov/video-channel-manager/pull/1403) is **MERGED**. Its final head was `a7d4b5f3f259fabd0f8901e1b37b6aa13c00bf40`; exact-head CI completed **7/7 SUCCESS** (Python 3.11/3.12/3.13, PowerShell Windows 5.1/7, PowerShell Linux 7, early lint/scope). Current `docs/operations/current-state.md` is exactly **180 logical lines** under `splitlines()`; the trailing newline is not an extra content line. The contract test is therefore satisfied on current MAIN.
- PR [#1401](https://github.com/FedorMilovanov/video-channel-manager/pull/1401) is merged as `73492c6c4d2ec0d08d99696723218191fd533613`; PR [#1402](https://github.com/FedorMilovanov/video-channel-manager/pull/1402) is merged as `66f2d286bb7972cbc3ab9edae3abcb266d0df096`. Both are ancestors of current MAIN.
- Issue [#997](https://github.com/FedorMilovanov/video-channel-manager/issues/997) remains open; latest owner evidence is 22 Dec. Issue [#1308](https://github.com/FedorMilovanov/video-channel-manager/issues/1308) remains open; no fresh-intent 429 executor has been approved.
- AuditRepo PR [#797](https://github.com/FedorMilovanov/AuditRepo/pull/797) remains **open Draft**, mergeable, five changed files, 15 commits ahead of AuditRepo MAIN and zero behind, with no comments or submitted reviews. Previous head `d20fd008` had both `validate` and `preflight` success. Current Phase 2 head is `cc3704fa15802d64becfebd07bef83f04fe00efb`; both `validate` and `preflight` are in progress at this snapshot (no current-head conclusion yet). It has not been merged.
- Related Product PRs remain open and are based on old commits: #1397 (`7fa44bae`, base `5800fa0c`), #1396 (`be71e316`, base `c042d41a`), #1394 (`a548f104`, base `c042d41a`), and #1391 (`96a19d57`, base `c042d41a`). Reconcile/rebase and rerun exact-head checks against current MAIN before treating any as merge-ready. #1397 is only the V9 single-attempt primitive; V9 selector, initializer and activation are still absent.

### 11.2 Charnock V4 — exact configuration root cause

The three-gate contract is unchanged. Current source workflow maps:
- `ENABLED` from repository variable `LORDCHRIST_CHARNOCK_RECOVERY_V4_ENABLED`;
- `APPROVED_MANIFEST_SHA256` from `LORDCHRIST_CHARNOCK_RECOVERY_MANIFEST_SHA256`;
- `APPROVED_CALENDAR_V4_SHA256` from `LORDCHRIST_CHARNOCK_RECOVERY_V4_SHA256`.

A read-only owner-authenticated Windows GitHub CLI inventory of repository Actions variables returned 12 names. It showed:
- legacy `LORDCHRIST_CHARNOCK_RECOVERY_ENABLED` exists (old V3 name; it is **not** the V4 gate);
- `LORDCHRIST_CHARNOCK_RECOVERY_MANIFEST_SHA256` exists;
- direct GET for `LORDCHRIST_CHARNOCK_RECOVERY_V4_ENABLED` returned **404 Not Found**;
- direct GET for `LORDCHRIST_CHARNOCK_RECOVERY_V4_SHA256` returned **404 Not Found**.

The 22 Dec owner handoff and source tests bind the expected exact digests:
- legacy manifest: `13f3716d5dffc32291ac3c9ee12f82591389bcb5154e7ecf0a534741c6b960fd`;
- six-slot V4 calendar: `812b0510b1ef67fbe914a9062bde00374923aa5cc5c3a3a101d87fe67cf79189`.

The scheduled run [51373329233](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51373329233) logged the manifest approval value as the exact expected digest, while `ENABLED` and `APPROVED_CALENDAR_V4_SHA256` were blank. Its job was a successful **readback/no-due no-op**; it did not enter the send branch. The earlier in-window attempt [51028829480](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51028829480) failed at the V4 selector before the send/archive steps. Thus the current root cause is now narrowed to the two missing V4-specific repository variables; the common manifest digest variable is present. The old V3 enable flag does not satisfy the V4 name.

**Why the workflow fails closed:** `load_recovery_calendar_v4(..., require_approved=True)` requires all three gates to match. The owner-only manual fallback passes through the same gate; it is not a bypass. Workflow code does not consume a Secret with the same name: it reads the GitHub `vars` context. If approval is granted, the owner/operator must add the two V4-specific **Repository Variables** (not Secrets) with the exact values above. This audit did not set, edit or remove variables.

Protected Charnock ledger blob `6939e93f5cd905feee70f7f38014180056e5158f` still has the original #11 receipt (message 1601) and original #12 receipt (message 1602), but neither entry has a `scheduled_reissue` receipt. #11 was not reissued; #12 remains the next owner-selected V4 slot on **25 Dec**. The successful 23 Dec no-op is not evidence of a reissue.

Windows adds a separate stale-helper finding: `Lordchrist-Charnock-Reissue-09` is still Enabled/Ready but has no NextRun; its one-shot trigger started 20 Nov, last ran 20 Nov 13:35 MSK, and its repeat duration ended after 1h35m. Its script pins old workflow blob `3cd700040228cd6b6ba2227ad22cd87e7d7e9c32`, while current workflow blob is `abeab044c8d6e95eede1c4df852a8e3672e779ed`; its date map ends at 1 Dec and does not include 25 Dec. Tasks 10/11/12 are Disabled, with no NextRun. The old helper is not a valid V4 fallback and must not be re-enabled or used. No task was changed.

### 11.3 Subsequent scheduled checkpoints

Current local time at the end of this read-only check was **23 Dec 23:34 MSK**. The next two checkpoints are future-dated; no manual dispatch was made.

| Lane | Current protected state | Latest scheduled evidence | Next due slot |
|---|---|---|---|
| Quote V8 | 5/6 `published/verified`, 1 `pending/impossible`; next item A23 | Run [51415723667](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51415723667): admission success, writer skipped; no send | A23 / `lordchrist-christmas-a23`, **24 Dec 10:00–11:00 MSK** |
| QUIZ S05 v2 | 1 `published/verified` (#1666), 1 `skipped/impossible`, 8 pending; state branch `0f560437e11b62f0c95be7c85eb044080eac9ff3`, ledger blob `af288494f021e103d01de23259d98ea4607a3a64` | Run [51428346968](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51428346968): `publication_not_due`, `requires_writer=false`, shared writer lock not acquired | `lordchrist-quiz-s05-hosea11-exodus-typology`, **24 Dec 15:00–21:00 MSK** |
| Charnock V4 | Original #11/#12 receipts only; no `scheduled_reissue` receipts | Run [51373329233](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51373329233): no replacement due that day; no provider effect | #12, **25 Dec**, blocked until the two V4 Repository Variables exist with exact values |

V8 A23 comes from the current planning inventory `a01-a65-schedule-plan-20261221.json`; its `provider_writes_authorized=false` is planning-only, while the separate V8 activation/review and protected ledger govern the existing active release. The prior #1669 send remains exactly once with its matching protected claim/dispatch/outcome. No A23 attempt or QUIZ #3 send is recorded yet.

### 11.4 Publisher-adapter inventory

| Platform/lane | Writer and trigger | State / outcome evidence | Current reliability boundary |
|---|---|---|---|
| LordChrist Telegram — QUIZ S05, Quote V8, Charnock V4 | Three cron-driven GitHub Actions workflows; owner-only manual fallback exists for Charnock | Shared `state/lordchrist-telegram`, per-release ledgers, claim/dispatch/outcome receipts; shared concurrency group | The three scheduled lanes are active, but Charnock is blocked by V4 variables. Generic poster, Telegraph poster and outcome reconciliation workflows are manual-only. |
| LordChrist Shorts → Telegram | Separate eight-item, two-wave publisher is `workflow_dispatch` only; no cron | Protected V1/V2 ledgers each contain four pending entries (8 total); state is shared with LordChrist | This is not YouTube upload automation. Separate new 282-item Shorts discovery still has 0 proven / 282 candidate-unconfirmed and `release_authorized=false` (Issue #810). |
| Milovi Cake Telegram | Existing publisher is `workflow_dispatch` only; no cron | `state/milovi-cake-telegram@8a5bea9f44b69a44feae05f4b037fb381a2a941a`; feed index blob `92418dd28d97ad4870802da28862a4f8a1147c52`: 23 entries, 3 verified (#27/#28/#30), 20 pending | The 15-item 23 Dec–6 Jan calendar is provider-inert: release/execution/provider mutation flags false and historical duplicates not reconciled. Slot #1 (`v04-muted`) was proposed for 23 Dec 19:00–21:00 MSK; that window elapsed without an authorized send, so it is not a missed authorized publication and must not be caught up. Slot #2 is 24 Dec 19:00–21:00 MSK but remains inert. |
| Svodka Telegram | Canary, legacy recovery, and outcome reconciliation are `workflow_dispatch` only; no cron | `state/svodka-telegram@b7c060099036c2faf061209178c03d5b46c2edcf`; legacy ledger 14/14 skipped; rich production ledger has 2 `may_exist` outcomes and 12 pending; separate successor V2/V4 ledgers have verified outcomes | Ambiguous legacy rich sends must not be replayed. V4 verified message #29 is a distinct release; manual archived-outcome reconciliation is available. |
| VK (Lord God / Milovi / Legendary Poet) | Prepare/apply and exact canary workflows are manual-only; no cron | Two-phase VK wave handoff artifact; apply journal, per-operation receipts and provider flood-state are uploaded as run artifacts. Separate Issue #323 promotion journal is exact source/field-bound. | Issue #662 remains open: VK API code 9 persists. No fresh provider probe or write is authorized; unknown operations require Wave reconcile, never replay. |
| Instagram (Lord God / Legendary Poet / Milovi Cake) | Generic CLI and local operator wrappers exist; examined cloud workflows are manual dispatch/preflight or date-scoped, no current cron. Windows tasks for current daily writers are disabled or stale. | SQLite `instagram_publications` compare-and-set ledger; separate resumable-upload child ledger; explicit `container_unknown`, `publish_unknown`, `published_unresolved` states; exact Meta media readback | Milovi app 989716813600695's system user was not assigned the intended account 17841407843933779 in the last confirmed diagnostic (Issue #790). Legendary Poet DB binding was repaired in the installed wrapper (Issue #789), but no fresh end-to-end release is verified. |
| YouTube | Generic YouTube release CLI/provider exists; no GitHub Actions YouTube upload publisher or cron was found | Local stable-key JSON journal and mutation lock; exact plan/approval per child; pessimistic `may_exist` before mutation; provider GET reconciliation | No live YouTube release execution was run in this audit. #795 remains an owner-controlled read-only inventory/metadata task; do not treat Shorts-to-Telegram as YouTube publishing. |
| RUTUBE | No RUTUBE module or publisher workflow found in this repository; manual Studio recovery only | No VCM-owned automated state/receipt path found | Issue #1305 requires exact manual target reconciliation and owner decision before any replacement upload. |
| Legendary Poet Telegram | Illustrated quiz workflow is manual-only; no protected state branch commit exists | Existing target binding/profile and source proof exist; `state/legendary-poet-telegram` is registered but unresolved/uninitialized | Issue #1036 still requires human audition, rights/editorial proof, duplicate check and exact release authority. No send. |

Absence of cron is recorded as a scheduling fact, not automatically a defect. The owner must decide which manual lanes should remain manual and which require an explicitly approved automatic cadence.

### 11.5 Dispatch/idempotency and uncovered operational risks

- Telegram claim regression suite currently covers clean-clone races, stale-clone rejection, lost-push witness, dirty checkout/base drift, exact claim/lease witness, orphan/mismatched leases, dead-holder diagnosis and no re-entry. Freshness tests cover strict-next, half-open expiry and missed-slot behavior. Retry-policy tests cover no-effect evidence, Retry-After, expiry and bounded attempts. These are local/synthetic tests; they do not simulate the live Telegram service or GitHub scheduler latency.
- `REVIEW_DUE` in `telegram_retry_policy.py` is admission evidence only, never a send command. There is no automatic fresh-intent 429 executor; Issue #1308 remains owner decision. PR #1397 does not activate V9.
- VK apply journal is per-run artifact-backed rather than the Telegram protected ledger. Artifact retention and explicit Wave reconcile are part of recovery; an unknown operation is a permanent replay barrier.
- Instagram CAS protects the local DB state, but it does not prove that the configured Meta system user has the intended asset assignment. DB identity, Meta principal/asset identity and current publish quota must be reconciled as separate facts.
- YouTube stable-key locking is local to the configured data directory; it is not a distributed lock across independent machines. The current repository has no cloud-scheduled YouTube writer, so do not imply cross-runner coordination.
- Svodka's older rich outcomes contain HTTP 200 responses with incomplete exact RichMessage structure and `provider_effect=may_exist`; these remain ambiguous even though a later V4 successor was verified. Do not reconcile one release's receipt into another release's ledger.
- MAIN branch still has nine required status contexts but zero mandatory approving reviews/Code Owner review. The protected Telegram state branch prevents force-push/deletion, but has no required status checks or PR-review gate. This is a governance risk, not evidence of a current duplicate send.

### 11.6 Windows Phase 2 read-only verification

- PowerShell 7.6.11 and GitHub CLI 2.91.0 are installed; `gh auth status` confirms the owner account is active with `repo` and `workflow` scopes. No token value was retained.
- Pester installed locally is **3.4.0**; the VCM CI matrix is the authoritative current test evidence. No local pytest/Pester suite was run because the only checkout is a different working branch.
- Canonical checkout `C:\Users\Fedor\Projects\video-channel-manager` remains on `agent/youtube-synthetic-response-evidence`, two commits behind its upstream, with **313 untracked files** and no tracked modifications. It was not fetched, checked out, cleaned, reset or otherwise changed.
- No VCM service/process was found. The only running Windows Actions Runner service is `actions.runner.FedorMilovanov-mp3telegrambot.Fedor-TTS-01`, a different project.
- Instagram daily queue/live/prepare tasks are Disabled (some retain future NextRun metadata but cannot execute while disabled). Older LordGod daily/readback tasks are Ready/Enabled but have no NextRun and are historical. Quiz S04 tasks are Ready/Enabled but have no NextRun and last result 1.
- Charnock Windows task 09 is an expired one-shot helper (Enabled/Ready, no NextRun, old workflow blob pin); tasks 10–12 are Disabled. No Windows task is a valid current V4 scheduler.

### 11.7 Exact owner actions and next checkpoint

1. If V4 publication is still approved, add only the two missing Repository Variables `LORDCHRIST_CHARNOCK_RECOVERY_V4_ENABLED=true` and `LORDCHRIST_CHARNOCK_RECOVERY_V4_SHA256=812b0510b1ef67fbe914a9062bde00374923aa5cc5c3a3a101d87fe67cf79189`. Leave the already-correct manifest SHA variable and old V3 flag unchanged. Then verify the next scheduled run's three gate values before relying on it; do not rerun #11 or use the stale Windows helper.
2. Observe V8 A23 on 24 Dec 10:00–11:00 MSK and QUIZ S05 slot #3 on 24 Dec 15:00–21:00 MSK. Only after each due window, inspect run/job logs and the protected ledger/claim/outcome. No manual dispatch while not due.
3. Reconcile/rebase open #1397/#1396/#1394/#1391 against current MAIN before treating their CI as current. V9 remains inactive.
4. For Milovi Telegram, complete the exact rights/duplicate checks and obtain release/execution authority before any new slot; the current calendar is inert. For Instagram, owner-side Meta Business Settings must restore the exact system-user asset assignment before a new live preflight. For VK, keep provider probes blocked by code 9 until a separate owner decision. For Svodka, reconcile old `may_exist` records without replay. For RUTUBE/YouTube, use their existing owner-controlled manual evidence paths; no new writer or schedule was created.

**Phase 2 side effects:** GitHub/API reads, owner-authenticated read-only repository-variable inspection, and PowerShell read-only inspection only. No Product code, secret/variable, schedule, task, ledger, provider object, publication or production database was changed. No provider API call, publication, replay, Product CI dispatch or local test run was performed.

## 12. Phase 3 — operational checkpoint and first Product fix (2026-12-24 00:27 MSK)

### 12.1 State restoration

- Product MAIN remains `acf85313674413addc714d0d9d3b5bfeedfd529d`.
- Product PR #1401, #1402 and #1403 remain merged. PR #1403's documentation-only merge is the current MAIN tip; no Product MAIN change was made in Phase 3.
- AuditRepo PR [#797](https://github.com/FedorMilovanov/AuditRepo/pull/797) remains open Draft at `ca42df5acde33934f8885950e62fa1fe1b50b431`, five files, mergeable, no comments/reviews; both `validate` and `preflight` are success. No second AuditRepo PR was created.

### 12.2 Quote V8 / A23 — not yet due

- At 00:27 MSK on 24 Dec, the A23 window (10:00–11:00 MSK) is still future. No 24 Dec A23 scheduled run exists in the current Actions run inventory.
- The latest prior admission run [51415723667](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51415723667) was a scheduled run at 19:11:56Z on 23 Dec, head `73492c6c4d2ec0d08d99696723218191fd533613`. Its admission log reported the batch lane `closed` / `no quote planned for this date and slot`; `requires_writer=false`. The quote writer job was skipped.
- There is no claim, dispatch or outcome artifact under run `51415723667`; no Telegram write was attempted by that run.
- Protected state ref is `state/lordchrist-telegram@0f560437e11b62f0c95be7c85eb044080eac9ff3`. V8 ledger blob `f3baf1be717fe6421b04447a7a7d21f42131192c`, release `lordchrist-quote-v8-christmas-2026`: 5 `published/verified`, A23 `pending/impossible` with no message/run ID. Prior A56 remains exactly once: run `51389609979`, claim and immutable intent match, outcome `published/verified`, Telegram message #1669. No A23 claim/dispatch/outcome path exists in the protected state tree. This receipt is not evidence that A23 has been sent.
- Next evidence gate: after 10:00–11:00 MSK, inspect the scheduled A23 run's exact head, strict-next/admission, claim, intent, outcome and public receipt; do not dispatch manually or infer publication from a green workflow.

### 12.3 QUIZ S05 / slot #3 — not yet due

- Protected S05 v2 ledger blob `af288494f021e103d01de23259d98ea4607a3a64` on the same state ref is still 1 `published/verified` (#1666), slot #2 `skipped/impossible`, and slot #3 pending (8 other items remain pending). The exact slot-3 publication ID is `lordchrist-quiz-s05-hosea11-exodus-typology`, scheduled 24 Dec 15:00–21:00 MSK.
- Latest scheduled run [51428346968](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/51428346968), 23 Dec 20:15:15Z, used head `66f2d286bb7972cbc3ab9edae3abcb266d0df096`. Its admission job succeeded but returned `publication_not_due`, `requires_writer=false`; the serialized writer job was skipped. No claim/dispatch/outcome was created for slot #3 by this run.
- Owner's latest Issue #1009 comment documents a manual `workflow_dispatch` recovery plan with `recover_stale_predecessors=true`. The workflow source explicitly rejects that flag outside an exact manual `publish-exact-slot` event (lines 276–277); the schedule cannot acquire this opt-in. Subsequent owner `skip-stale` runs have already made slot #2 terminal `skipped/impossible` in the protected ledger. This audit did not execute the manual writer or any recovery dispatch.
- Observe the штатный schedule during the slot-3 window. If it does not select slot #3, preserve the no-send result and ask the owner to decide whether to use the documented manual recovery path; do not substitute a manual publish.

### 12.4 Charnock V4 — still blocked

- A fresh owner-authenticated Windows GitHub CLI read-only check from Phase 2 found the V4 enable and calendar SHA Repository Variables absent (404); the common manifest SHA variable was present and matched the pinned digest. No later owner comment or new Charnock V4 run was found at this checkpoint.
- Protected Charnock ledger blob `6939e93f5cd905feee70f7f38014180056e5158f` on `state/lordchrist-telegram@0f560437e11b62f0c95be7c85eb044080eac9ff3` confirms the **original** #11 and #12 articles are already `published/verified` with Telegram message IDs 1601 and 1602. Neither record contains a `scheduled_reissue` receipt. The V4 slots concern separate reissues; they are not first-time publications. No new reissue receipt exists.
- Expected V4 calendar SHA remains `812b0510b1ef67fbe914a9062bde00374923aa5cc5c3a3a101d87fe67cf79189`. No variables, secrets, workflow, schedule or Windows task were changed. No recovery/publication was launched.
- The next #12 reissue slot remains 25 Dec; owner approval/configuration is still required.

### 12.5 Newly reproduced Product defect: immutable YouTube evidence writer

**Root cause:** `src/video_channel_manager/youtube_stable_state.py:22-26` used `Path.exists()` followed by `Path.write_text()`. The existence check and write are not atomic. Two concurrent writers can both observe an absent path and both report success, with the later writer silently overwriting the first immutable evidence file. This helper is used for YouTube plan and operation result artifacts.

**Reproduction:** a deterministic two-thread Windows regression test synchronized both writers after the existence check. Before the fix, the test failed with both writers returning `written` instead of exactly one `written` and one rejected. This is a reproduced defect, not an inferred risk.

**Fix in draft Product PR [#1404](https://github.com/FedorMilovanov/video-channel-manager/pull/1404):**
- write serialized JSON to a unique same-directory temporary file;
- flush and `fsync` it;
- atomically publish with `os.link(temp, destination)`, which fails if the immutable destination already exists (no `os.replace` overwrite);
- map existing destination to the existing `UploadPlanError` contract and fail closed if atomic hard-link publication is unsupported;
- remove the temporary file in `finally`;
- add concurrent-writer and pre-existing-file preservation regression tests.

Branch `agent/vcm-atomic-immutable-json`, Product head `af205871d0dea3b953430401d1e72d1e4d32aa00`, based directly on current MAIN. PR #1404 is **Draft**, two files changed. At this snapshot CI checks were queued; it is not merged and not yet certified.

**Local Windows evidence:** isolated sparse checkout `C:\Users\Fedor\VCM-Phase3-shallow-20261224`, branch `agent/vcm-atomic-immutable-json`; the existing canonical checkout `C:\Users\Fedor\Projects\video-channel-manager` was not touched. On Windows 11 / Python 3.11.9:
- pre-fix deterministic regression: **FAIL**, both writers overwrote successfully;
- post-fix new tests: **2 PASS**;
- targeted adoption / plan preparation / release initialization tests plus new regression: **10 PASS**;
- Ruff: **PASS** (existing config warning about RUF036 preview selection);
- Python compileall: **PASS**;
- `git diff --check`: **PASS**.
A broader `test_youtube_release_operations.py` run was started but the remote process interface did not return a conclusive result; it is deliberately not reported as passing. PR CI is the next independent check.

### 12.6 Other residual engineering risks

- YouTube's stable-key mutation lock is still a local `.lock` file derived from `data_dir`. Two independent computers using different data directories do not share that lock/journal; this remains a cross-computer coordination limitation and was not changed by PR #1404.
- The same lock is a create-exclusive sentinel removed in `finally`; abrupt process termination can leave a stale sentinel requiring human inspection. No automatic stale-lock deletion should be added without an owner/process identity proof.
- Instagram Meta principal-to-asset assignment, VK persistent code 9, Svodka legacy `may_exist` outcomes, and the inactive RUTUBE path remain unresolved; no provider probes or writes were performed.
- No local Playwright browser launch, provider API call, upload, publication, replay, production state mutation, secret/variable change, schedule change or MAIN change occurred.

### 12.7 Next checkpoints

1. **24 Dec 10:00–11:00 MSK:** Quote V8 A23 scheduled run and all evidence layers.
2. **24 Dec 15:00–21:00 MSK:** QUIZ S05 slot #3 scheduled admission/dispatch result; no manual writer from this audit.
3. **25 Dec:** Charnock V4 #12 only if the owner has provided and independently verified all three approval gates.
4. **PR #1404:** wait for exact-head CI; fix any CI findings on the same branch and keep it Draft until independently reviewed.

**Phase 3 side effects:** one isolated local Product branch/commit and Draft Product PR #1404 for the reproduced immutable-output race; existing AuditRepo PR #797 remains the sole audit PR. Product MAIN, protected ledgers, variables, schedules, tasks, provider objects and publications were not changed.

### 12.8 CI and Windows access refresh — 00:30 MSK

- Product PR #1404 remains Draft and mergeable. On exact head `af205871d0dea3b953430401d1e72d1e4d32aa00`, completed checks: Early lint/scope, gitleaks, permanent-feed-contract, milovi-gap-read, Pillow runtime compatibility, PowerShell Linux 7 and PowerShell Windows 7 — all **success**. Python quality 3.11/3.12/3.13 and PowerShell Windows 5.1 remain **in progress**; no failed check is present at this snapshot.
- AuditRepo PR #797 remains the sole audit PR, Draft, head `9d5ee3725525e454c14ffa97224ffc6dccaea7d4`; its updated `validate` and `preflight` checks are queued after the latest documentation commit.
- Desktop Commander reported its monthly usage quota exhausted at this checkpoint. No further remote Windows calls were attempted. The isolated Windows regression, targeted tests and lint already completed; the original VCM checkout remained untouched.

## 13. Phase 4 — YouTube State integrity, concurrency and crash recovery

Checkpoint anchored to Product PR #1405 HEAD `0ef246e2eac8adcf6bba9ba04a88e40fc5943e64` (GitHub 2026-12-23 22:02:47Z / 24 Dec 01:02:47 MSK).

### 13.1 Restored baseline and PR separation

- Product MAIN remains `acf85313674413addc714d0d9d3b5bfeedfd529d`.
- PR [#1404](https://github.com/FedorMilovanov/video-channel-manager/pull/1404) remains OPEN / DRAFT at `af205871d0dea3b953430401d1e72d1e4d32aa00`; exact-head CI is now **10/10 success** (Python 3.11/3.12/3.13, Windows PowerShell 5.1/7, Linux PowerShell 7, early lint/scope, gitleaks, permanent-feed-contract, milovi-gap-read). It was not changed or merged.
- New Product [PR #1405](https://github.com/FedorMilovanov/video-channel-manager/pull/1405) is OPEN / DRAFT, base MAIN `acf85313`, latest head `0ef246e2eac8adcf6bba9ba04a88e40fc5943e64`, five files changed. Exact-head Actions runs: CI `51450032237` queued; Secret scanning `51450032216` completed success; Pillow compatibility `51450032218` queued; Milovi feed quality `51450032171` pending. Gitleaks also completed success; Early lint and scope remains queued. No full exact-head CI result is claimed yet.
- Existing AuditRepo PR #797 remains the sole audit PR, OPEN / DRAFT. No new audit PR or competing registry was created.

### 13.2 Full call-site and contract inspection

Inspected `youtube_stable_state.py`, `youtube_release_operations.py`, `youtube_release_execution.py`, `youtube_release_plan.py`, `platforms/youtube/write_lock.py`, and the related tests.

- `read_json()` is used for stable journals, intents, and evidence. It now rejects duplicate object keys and invalid UTF-8.
- `load_json_object()` is used for release plans and execution approvals. It now rejects duplicate object keys and invalid UTF-8 too; this closes the same parser ambiguity at the approval boundary.
- Mutable journal writes through `write_json_atomic()` occur in adoption, initialization, manual evidence, and execution/reconciliation paths. The execution entrypoints `execute_next()` and `reconcile()` hold the stable-key lock around the sequence of journal reads, provider actions and `persist_release()` calls. Read-only status reads rely on atomic replace and do not mutate the journal.
- Immutable plan/result artifacts use `write_new_json()`; its separate check-then-create race remains isolated in PR #1404 and was not duplicated in #1405.
- Adoption and initialization write the durable journal before their immutable result receipt; both operations can be retried idempotently if the process dies before the receipt is created.

### 13.3 Confirmed pre-fix defects and reproductions

On the isolated Windows worktree, Python 3.11.9 reproduced four failing scenarios against the pre-change implementation:

1. **Lock ownership:** the old `finally: lock_path.unlink()` removed a replacement lock because it did not verify owner identity.
2. **Crash recovery:** a child process acquired the stable-key lock and exited with `os._exit(37)`. Its sentinel remained and a subsequent process could not acquire the key, even though the owner was dead.
3. **Ambiguous JSON:** `read_json()` silently accepted duplicate keys such as `{"state":"planned","state":"verified"}`, keeping only the last value. The same issue existed in release plan/approval loading.
4. **Interrupted replacement cleanup:** when `Path.replace()` failed, the old journal stayed intact but the fixed `.tmp` file was left behind. The fixed temporary name also made recovery and cleanup ambiguous.

The pre-fix second-process exclusion test passed. The findings above are reproduced defects; the absence of a distributed lock service is documented as a guarantee limit, not mislabelled as a defect.

### 13.4 Product changes in Draft PR #1405

- Stable-key mutations now delegate to the existing YouTube OS-guarded lock helper, reusing its companion advisory guard, owner nonce, guarded stale-lock inspection and ownership-aware release.
- A valid same-host lock is reclaimed only after the guard is acquired and the existing helper proves its recorded PID is no longer running.
- Legacy text-only or incomplete lock files fail closed and remain untouched: older releases do not hold the companion guard, so age alone cannot prove their owner has stopped.
- A lock from another hostname is never auto-reclaimed. PID reuse may conservatively leave a dead lock blocked; it must not evict a live owner.
- After exclusive lock acquisition, only abandoned temporary files matching that journal's unique temporary-name prefix are removed.
- `write_json_atomic()` now writes a unique same-directory temp, flushes and fsyncs the file, atomically replaces the journal, fsyncs the parent directory on POSIX, and removes the temp on ordinary error paths.
- Both journal/evidence and plan/approval JSON readers reject duplicate keys and invalid UTF-8.
- The lock wrapper preserves the existing `UploadPlanError` contention contract and does not convert an exception raised by the protected operation itself.
- Added 15 state-integrity tests for lock ownership, process/thread exclusion, crash recovery, legacy/remote lock preservation, strict parsing, atomic write failure and recovery. Added a process-level execution test that crashes after a fake upload-session response but before the result journal write; the durable `may_exist` state blocks a second dispatch.
- Two existing write-lock tests were made platform-aware: Windows cannot unlink the open lock file while its OS guard is held; POSIX replacement remains explicitly tested.

### 13.5 Concurrency and distribution guarantees

- Same journal path on the same filesystem: process and thread exclusion are exercised by the regression suite.
- Separate `data_dir` values: separate lock paths; they do **not** coordinate.
- Different computers sharing storage: coordination depends on the filesystem's cross-host advisory-lock and atomic-create semantics. This is not a distributed lock service, and arbitrary NFS/SMB mounts are not certified by this change.
- A remote-host stale lock remains blocking for manual review. A legacy lock remains blocking for manual review. No automatic stale removal is permitted without positive proof.

### 13.6 Test evidence and remaining certification

- Windows 11 / Python 3.11.9: the initial 12-test state-integrity suite passed, and the six-file targeted YouTube suite exited 0 before the final strict-metadata validation, plan/approval duplicate-key test and process-crash integration test were added.
- The exact latest HEAD therefore still requires hosted CI. Python 3.12/3.13, Windows PowerShell 7 and Linux PowerShell 7 local runs were not completed: the Remote Desktop bridge was occupied by pre-existing local processes. Windows PowerShell 7.6.11 availability was independently confirmed. No pre-existing process was terminated. Two early-lint failures were corrected on the same branch; the latest head's early lint is awaiting its queued rerun.
- PR #1405 exact-head CI is queued; do not call it certified until all required checks complete successfully.
- PR #1404's exact-head CI is independently complete: 10/10 success. It remains a separate Draft candidate.

### 13.7 Safety and next checkpoint

- No YouTube API/provider calls, uploads, media reads, publication, production recovery, secret/variable changes, schedule changes, or MAIN changes were performed.
- Canonical checkout `C:\Users\Fedor\Projects\video-channel-manager` was not modified; local tests used a temporary worktree at `C:\Users\Fedor\AppData\Local\Temp\vcm-youtube-state-phase4-20261224`. After preserving test evidence in GitHub and AuditRepo, the temporary worktree and the prior assistant-created clean Phase 3 shallow clone were removed. The canonical checkout's existing branch, HEAD, and untracked files remained unchanged.
- Next: wait for exact-head PR #1405 CI, fetch failing job logs if any, correct only this branch, rerun exact-head checks, and keep the PR Draft pending independent review.


## 14. Phase 5 — Windows lock-creation crash window and cleanup isolation

**Status:** local engineering verification complete for the targeted Windows scope; Product implementation remains in Draft PR #1405 pending exact-head hosted CI and review.

### 14.1 Exact anchors and execution environment

- Product MAIN: `acf85313674413addc714d0d9d3b5bfeedfd529d`.
- Product PR #1405: `agent/youtube-state-integrity-phase4`, exact tested head `bb07e688bae84c6ad2db35e8f8532771e8d4bf63`, base MAIN `acf85313`; PR remains OPEN / DRAFT.
- Product PR #1404: exact head `af205871d0dea3b953430401d1e72d1e4d32aa00`; 10/10 required checks PASS; remains separate OPEN / DRAFT.
- Current Windows transport was independently rechecked through Desktop Commander account **Milovi — Влад**. `VCM_PROBE_OK`, `hostname=DESKTOP-O3FDOA4`; the short probe succeeded. The canonical checkout remains on its pre-existing `agent/youtube-synthetic-response-evidence` branch with 313 untracked entries and no tracked modifications. It was not switched, reset, cleaned or used for the tests.
- Tests ran in the isolated temporary worktree `C:\\Users\\Fedor\\AppData\\Local\\Temp\\vcm-youtube-state-phase5-20261224`, at the exact PR branch head. No provider credentials or browser sessions were used.

### 14.2 Additional failure modes found and fixed in the PR branch

- **Incomplete lock sentinel:** the original lock creator opened the final `.lock` path before writing its PID/nonce JSON. A hard process exit during that interval could leave a malformed final file. The stable-key wrapper correctly refused to auto-delete malformed/legacy locks, so the new lock protocol could deadlock that stable key indefinitely. The PR now writes complete metadata to a same-directory temporary file, flushes/fsyncs it, and publishes the final lock name via atomic no-overwrite hard link. A crash before publication leaves only an orphan temp, not a blocking sentinel.
- **Crash after link but before temp cleanup:** the final lock is complete and PID-bound; the next same-host writer can prove the old PID is dead, reclaim the lock under the OS guard, and clean the orphan temporary link.
- **Cleanup namespace overlap:** lock and journal temp filenames now use path-hash namespaces. Cleaning one lock/journal cannot match a different path merely because one filename is a prefix of another.
- **PID reuse:** a PID reported live remains blocking. The implementation does not infer a dead owner from age alone; remote-host, legacy and incomplete lock metadata remain manual-review blockers.
- **Compatibility contract:** the existing CLI test expected the established `already locked` diagnostic for a legacy text lock. The message was corrected to retain that phrase while also identifying legacy/incomplete metadata; no safety guard was weakened.

### 14.3 Local Windows verification

- Focused suite: `test_youtube_write_lock.py`, `test_youtube_stable_state_integrity.py`, `test_youtube_upload_plan_cli.py` — **39 tests passed** on Windows 11 / Python 3.11.9.
- Broader eight-file YouTube regression suite: write-lock, stable-state-integrity, upload-plan CLI, release execution, release operations, release provider, release plan, and release-state v2 — process exit code **0**.
- Ruff check, Ruff format check, compileall and `git diff --check` passed for the touched code/tests.
- A local full-source mypy run reported seven diagnostics in unchanged `local_media/artifact.py`; no full-source mypy pass is claimed from that local environment. Exact-head hosted CI remains authoritative.

### 14.4 Exact-head hosted CI and limits

At the last read of PR #1405 head `bb07e688`: Early lint/scope, gitleaks, milovi-gap-read, permanent-feed-contract and PowerShell Linux 7 were PASS; PowerShell Windows 5.1/7 were in progress; Python 3.11/3.12/3.13 were queued. Do not mark the PR certified until every required exact-head check is complete and successful.

The lock remains filesystem-local, not a distributed lock service. Separate per-host data directories do not coordinate; shared-storage behavior depends on the filesystem's cross-host advisory-lock and atomic-create semantics. The implementation deliberately refuses automatic reclamation of remote-host and legacy locks.

**Side effects:** only the existing Product Draft PR #1405 branch was updated. No MAIN changes, YouTube API/provider calls, uploads, media reads, publication, production recovery, secret/variable changes, schedules or protected state mutations occurred. PR #1404 was not modified or merged.

### 14.5 Follow-up after crash-window and cleanup-isolation regressions — 24 Dec 01:45 MSK

- Added two real subprocess crash tests around atomic lock publication (crash before final link; crash after final link but before temporary-name removal), a PID-reuse test that confirms a reused live PID keeps the lock blocking, and lock/journal temp-prefix overlap tests using path-hashed namespaces.
- Final local rerun on Windows 11 / Python 3.11.9: focused three-file suite **39 PASS**; broader eight-file YouTube regression suite exit code **0**; Ruff check and format, compileall and `git diff --check` PASS.
- Product PR #1405 latest tested head remains `bb07e688bae84c6ad2db35e8f8532771e8d4bf63`. Hosted checks at this read: early lint, gitleaks, milovi-gap-read, permanent-feed-contract, PowerShell Linux 7, Windows PowerShell 5.1 and Windows PowerShell 7 all PASS; Python quality 3.11/3.12/3.13 still in progress. Do not claim exact-head CI complete until all three finish.
- The PR description was updated with the additional crash-window, PID-reuse and cleanup-isolation evidence. It remains Draft and unmerged.


## 15. Phase 5 — Telegram dispatch claims, no-replay and retry-policy audit

**Status:** source/test re-verification of the existing Telegram writer; no Product mutation or provider call.

### 15.1 Exact anchors

- Product MAIN: `acf85313674413addc714d0d9d3b5bfeedfd529d`; post-merge MAIN CI after docs-only PR #1403: `51428851256` successful.
- Durable Telegram state read in the prior checkpoint: `state/lordchrist-telegram@0f560437e11b62f0c95be7c85eb044080eac9ff3`.
- Reviewed source: `telegram_dispatch_claim.py` blob `3a29fd40d0d94d26347727790266359844dfdc7e`; `telegram_multichannel_state.py` blob `811ef9360e9cbb6be31a972573e62978f1a05c46`; `telegram_multichannel_outcome.py` blob `e1042f5b001a4f9ac4bf2cf0f18b02105cd3af16`; `telegram_retry_policy.py` blob `03d0fda44809feb8d4011eff31d127bfa02ade8b`; generic CLI blob `deba1e4d9ebf6d18032c175e88ce6e6413639e69`.
- Existing regressions: `tests/test_telegram_dispatch_claim.py` blob `6753758dab5b430d6136c933beec4fcaf189c00d`; `tests/test_telegram_multichannel_outcome.py` blob `67b9e3fcf70fffdec59adc5c77380c42c94d1b24`; `tests/test_telegram_retry_policy.py` blob `a0db95f0497ad8dfe887c936bb9aff1b99d173e8`.

### 15.2 Claim-before-provider transaction

The generic non-audio send path verifies the exact committed ledger and dispatch envelope on the canonical protected state ref, then calls `consume_dispatch_claim()` before entering `_send_exact_payload()`. Claim consumption requires:
- exact clean checkout HEAD equal to the expected base and current remote branch tip;
- no prior outcome, claim or lease for this attempt;
- an immutable claim envelope plus lease metadata bound to the exact envelope SHA-256;
- a commit whose only changed paths are that claim and lease, with exact parent, contents and recorded lease;
- non-forced push followed by exact remote HEAD readback.

A lost push response or failed witness is a reconciliation stop, not permission to re-enter. `verify_committed_dispatch_claim()` is a read-only witness check; `describe_claim()` always reports `resend_permitted=false`, including a proven-dead local claimant. The V6 quote path also consumes its protected claim before its one provider request.

### 15.3 Regression coverage and conclusion

Existing tests exercise two clean clones racing for one claim (one winner), stale-clone rejection, lost-push witness, dirty checkout, changed base, claim-vs-skip race, outcome without claim, live/dead claimant diagnosis, exact claim/lease witness, tampered envelope/lease, orphan lease, missing remote ref and path redirection. Generic outcome tests distinguish verified receipt, proven no-effect and `may_exist`; old outcomes cannot resolve a different intent.

**No new defect was confirmed in the inspected claim transaction.** This is source/test evidence, not a new live provider canary or a claim that every external filesystem behaves like GitHub's protected ref.

### 15.4 Retry policy is deliberately non-executing

- `GenericProviderOutcome` can carry retryability, an exact integer `Retry-After` and an observation timestamp only for a bound no-effect outcome. `may_exist` is never retryable.
- Applying a retryable proven-no-effect outcome stores a `RetryAttempt` bound to intent, run/attempt, release digest, payload digest, dispatch mode and timestamps. The ledger row returns to `pending`, but `pending_blocker()` rejects any non-pristine pending row; strict-next and expiry cannot silently select it again.
- `plan_recorded_retry()` is a pure evaluator returning `WAIT`, `RECONCILE_REQUIRED` or `REVIEW_DUE`. Its docstring and contract explicitly state that even `REVIEW_DUE` is not send authority. The V6 `review_failed_retry()` path is diagnostic; it does not dispatch. No automatic retry writer was found in the inspected workflow/source path.
- Issue [#1308](https://github.com/FedorMilovanov/video-channel-manager/issues/1308) remains OPEN and explicitly reserves the decision to the owner. Its required future design is a **fresh intent**, not replay: exact release/payload/target binding, proven no effect, distinct run provenance, valid delay, bounded attempts/window, daily budget and a new consumed claim. Do not infer activation from stored retry evidence or a `REVIEW_DUE` result.
- PR [#1397](https://github.com/FedorMilovanov/video-channel-manager/pull/1397) remains OPEN on stale base `5800fa0c`. It adds only a low-level V9 single-attempt primitive with synthetic Git/fake-provider tests; selector, initializer, scheduler routing and V9 activation are absent. It is not a live retry executor and must be reconciled to current MAIN before any future merge.

### 15.5 Safety disposition

No Telegram API calls, sends, replays, protected-state writes or retry activation were performed in this audit. Preserve the existing single-writer group, claims, leases, receipts and no-replay behavior. Keep the retry work as an owner decision under #1308; continue independent source/test work without opening a competing Telegram writer.


### 15.6 Follow-up regression proof and current PR state — 24 Dec

- Product PR #1405 exposed one additional compatibility failure on its earlier head: the existing `test_youtube_write_lock_windows_pid_stale_quarantine_and_write_error` monkeypatches `os.write` to return zero and expects the lock creator to raise `OSError`. The new atomic lock publisher initially used `fdopen().write()` and did not exercise/check this no-progress contract.
- Corrected on the same PR #1405 branch in commit `1fc5baa30ad5f7e47bb105cbf11a831471657287`: lock metadata is now written through an explicit low-level `os.write` loop, every write must make positive progress, and the temp file is fsynced/closed before the atomic hard-link publication. PR description records the compatibility correction. Exact-head CI for `1fc5baa` is pending; no passing result is claimed yet.
- Added separate test-only Product PR [#1406](https://github.com/FedorMilovanov/video-channel-manager/pull/1406), head `880f37a0200c87d36719db9f60dea8d0e143c832`: a retryable `confirmed_absent` generic Telegram outcome must persist its bound `RetryAttempt` evidence but remain a non-pristine pending blocker. The test asserts strict-next does not select it and freshness expiry does not silently skip it. PR #1406 is Draft with exact-head checks queued; no retry executor or authorization was added.
- The current `#1308` owner decision remains the boundary: no automatic retry; any future retry requires a fresh intent and explicit separate authorization. Claim/lease transaction itself remains source/test-verified; no defect was confirmed in that path.
- No Telegram provider calls, messages, state writes, retries or protected-ledger mutations were performed by this follow-up.


### 15.7 Latest exact-head CI refresh — 24 Dec 02:40 MSK

- Product PR #1405 is Draft at head `1fc5baa30ad5f7e47bb105cbf11a831471657287`. The no-progress `os.write` compatibility correction is present. Exact-head completed checks at this read: Python 3.13 PASS, PowerShell Linux 7 PASS, PowerShell Windows 5.1 PASS, PowerShell Windows 7 PASS, Early lint/scope PASS, gitleaks PASS and permanent-feed-contract PASS. Python 3.11/3.12 and milovi-gap-read remain queued/in progress; full certification is still pending.
- Windows local exact-head focused suite is recorded as **251/251 PASS** in the existing MASTER evidence row; Ruff lint/format and compileall PASS. No provider calls or publication were part of those tests.
- Product PR #1406 is a separate Draft test-only PR for the generic Telegram retryable-no-effect pending barrier. Its exact-head CI is queued; do not claim it passed yet.
- AuditRepo PR #797 remains the sole Draft audit PR. Phase 5 evidence is recorded in this report and the existing MASTER/CLOSURE_LEDGER; no duplicate registry or second audit PR was created.


### 15.8 Latest CI status after the no-progress compatibility fix — 24 Dec

- Product PR #1405 remains Draft at exact head `1fc5baa30ad5f7e47bb105cbf11a831471657287`. Completed exact-head checks: Python 3.13, PowerShell Linux 7, PowerShell Windows 5.1 and Windows 7, Early lint/scope, gitleaks and permanent-feed-contract — all PASS. Python 3.11/3.12 and milovi-gap-read remain queued; full certification is still pending.
- Product PR #1406 remains Draft at head `880f37a0200c87d36719db9f60dea8d0e143c832`. Early lint/scope, gitleaks, milovi-gap-read and permanent-feed-contract passed; the Python matrix and PowerShell jobs remain queued. The retryable-no-effect regression is not yet independently CI-certified.
- No Product MAIN or protected state change occurred. Do not mark either PR complete until all required exact-head checks pass and review is resolved.


### 15.9 Stable-lock precheck release race — 24 Dec

- A further liveness edge was found in the PR #1405 legacy-lock precheck: a compliant owner can release the lock after `Path.exists()` returns true but before `read_json()` opens it. The old code treated that disappearing file as malformed/legacy and refused, despite no remaining lock.
- Fixed on the same PR #1405 branch in commit `b641bc4ce1377933a53c8ff5f6c3ee90f8ff8d72`: after metadata-read failure, the wrapper rechecks the lock path. If it still exists, legacy/incomplete metadata remains a manual-review blocker; if it vanished, the wrapper proceeds to the OS-guarded acquisition, which still arbitrates any newly arriving writer. Added `test_stable_key_lock_tolerates_lock_release_during_metadata_precheck`.
- Latest PR #1405 head is `b641bc4ce1377933a53c8ff5f6c3ee90f8ff8d72`; exact-head CI is pending. No test PASS claim is made for this latest addition yet.


### 15.10 Latest PR #1405 CI disposition — 24 Dec

- PR #1405 latest head is `b641bc4ce1377933a53c8ff5f6c3ee90f8ff8d72` and remains Draft. This head includes the follow-up for a lock disappearing between the precheck's `exists()` and metadata read; if the path vanished, guarded acquisition now arbitrates again, while a still-present malformed/legacy lock remains blocking.
- The GitHub CI rerun attempt for this head (`51468559272`, attempt 2) was cancelled before full validation; `gitleaks` and `permanent-feed-contract` were queued separately. This is **not** a pass. Latest exact-head CI must be re-triggered/observed before merge or certification.
- The Windows process call started to move the isolated Phase 5 worktree to `b641bc4` and run the new targeted regression, but Desktop Commander did not return a final result; no local pass is claimed for that latest test. The earlier 251/251 local focused run applies to the prior tested head only.


### 15.11 CI evidence after the compatibility fix — 24 Dec

- Product PR #1405 head `1fc5baa30ad5f7e47bb105cbf11a831471657287`: exact-head Python 3.13 completed **8,239 passed / 5 skipped / 27 subtests**, with pip-audit, mypy and tests successful. PowerShell Linux 7, Windows 5.1 and Windows 7 also passed. Python 3.12 was cancelled and Python 3.11 remained queued at the last read. This validates the low-level no-progress `os.write` correction on Python 3.13, not the later precheck-race change.
- Product PR #1405 then advanced to head `b641bc4ce1377933a53c8ff5f6c3ee90f8ff8d72` with the precheck-race regression. Its CI attempt 2 (`51468559272`) was cancelled before full validation; no exact-head pass is claimed for that new change.
- Product PR #1406: Windows PowerShell 5.1/7, early lint, gitleaks, permanent-feed-contract and milovi-gap-read passed; Python 3.11/3.12/3.13 and Linux PowerShell 7 were still queued. No full exact-head certification is claimed.


### 15.12 Windows test portability follow-up — 24 Dec

- A focused Windows run on PR #1405 head `b641bc4c` exposed an existing test portability issue in `test_youtube_write_lock_windows_pid_stale_quarantine_and_write_error`: its final `os.kill` permission/lookup assertions exercised the POSIX branch only when the test itself ran on Linux. On Windows, `_pid_is_running()` correctly takes the Win32 branch, so the POSIX monkeypatch was not used and the test failed.
- Fixed in the same PR #1405 branch by explicitly selecting the POSIX branch for that test subsection (`yt_lock.os.name = "posix"` via pytest monkeypatch), while retaining the separate Win32 kernel32 tests. Production behavior is unchanged by this test-only correction.
- Latest PR #1405 head is `15098b980047e96f78f036329b942661bf6e192f`; exact-head CI runs `51469622703` (CI), `51469622469` (Pillow), `51469622434` (Milovi quality) and `51469622520` (secret scan) are queued/pending. No exact-head pass is claimed yet.
- A separate local Windows run of the earlier targeted state-integrity suite passed, but the latest combined command's result was not returned by Desktop Commander; no PASS claim is made for the latest head's two new regression cases.


### 15.13 Latest isolated Windows regression result — 24 Dec 00:10 MSK

- Updated the Phase 5 temporary worktree to exact Product PR #1405 head `8e05065a46908403bf739612b8fd6684fce07e46`; verified its Python import path points to that isolated worktree's `src`, not the canonical checkout.
- Two focused regressions passed on Windows 11 / Python 3.11.9: the pre-existing POSIX PID-probe test now explicitly uses a proxy OS object and restores the native OS module before filesystem operations; the stable-lock precheck-release race test also passed (**2 passed**).
- Seven-file targeted YouTube suite exited **0**; Ruff check, Ruff format check and `git diff --check` exited **0**. No exact test count was captured for the seven-file suite.
- Exact-head GitHub Actions for `8e05065` had only started/queued the four top-level PR checks at the last read. Full Python matrix and platform CI are still pending; no merge or certification claim.


### 15.14 Process-crash no-replay regression — 24 Dec

- Extended Draft Product PR #1406 with a subprocess-level test for the generic Telegram writer. The child process uses the exact repository `src` via `PYTHONPATH`, crosses the fake provider boundary, and exits abruptly. A fresh clone of the local bare protected-state remote must see the exact claim and lease; a second attempt must be rejected before the sender is called.
- The first local test attempt exposed a fixture issue (`_child_env` was not defined), not a product failure. The test now builds its child environment directly from the test checkout's `src` path. Latest PR #1406 head is `8cc976381612c6e7c842d03242522ee4655e6278`; local rerun did not return a final result from the Remote Desktop bridge, and exact-head GitHub checks remain queued. Do not claim this new process-crash test passed yet.
- PR #1406 remains test-only: no retry executor, no provider mutation, no ledger or schedule changes. The owner decision in #1308 remains unchanged.


### 15.15 Wave 2 — refreshed exact PR heads, lock fail-closed review and Telegram 429 correction — 24 Dec

#### Current repository and PR metadata

- Product MAIN was re-read from GitHub: `acf85313674413addc714d0d9d3b5bfeedfd529d`.
- PR #1404: open/Draft, branch `agent/vcm-atomic-immutable-json`, exact head `af205871d0dea3b953430401d1e72d1e4d32aa00`, base MAIN, 2 files. Its four workflows remain successful.
- PR #1405: open/Draft, branch `agent/youtube-state-integrity-phase4`, exact head `f0c48d5eb755bbd37c35356bd1f2d478a5b478c4`, base MAIN, 7 files.
- PR #1406: open/Draft, branch `agent/telegram-no-replay-retry-evidence-test`, exact head `2736d36eab41945ec26f1d78da46cb4ed3a2eeb9`, base MAIN, 4 files.
- AuditRepo PR #797: open/Draft, branch `audit/vcm-deep-diagnostic-2026-12-23`; this wave updated its existing MASTER and CLOSURE ledger documents, rather than creating a parallel registry.

#### YouTube Stable Lock — newly found fail-closed gaps

Reviewing #1405 exact previous head `8e05065a46908403bf739612b8fd6684fce07e46` identified:
1. Old empty/incomplete locks could be considered stale by age.
2. Missing/malformed PID metadata could also fall back to age-based reclamation.
3. Unexpected POSIX `OSError` from the process probe was treated as process absence.
4. Duplicate JSON keys were accepted by the lock metadata parser.

Published corrections in #1405:
- `c2ffaf644f63cf5dff9792f13baabd2712481c42` — only complete same-host positive PID identity is eligible for stale recovery; unknown process-probe errors fail closed.
- `cffa3358ee02461c7350a8c1a197642f04610364` — regressions for incomplete locks, malformed PID, unknown OS errors, and a module-local OS proxy.
- `f73894d732708ec5d85ad3160e40e04e6c475f25` — reject duplicate JSON keys.
- `ec52a20afd047b2eeeb0c600cd15ae26c9d20cdf` — duplicate-key lock preservation regression.
- `80e083b030853449d2cb93b1c8729491dcca3481`, `f0c48d5eb755bbd37c35356bd1f2d478a5b478c4` — import/test cleanup.

Safety semantics: a complete same-host positive PID that is demonstrably dead may be reclaimed under the OS guard. Incomplete, malformed, duplicate-key, remote-host, or unqueryable owner identity remains blocked for manual inspection. This is intentionally conservative and does not claim distributed-lock semantics.

Latest exact-head CI remains pending/queued: CI `51474133882`, Pillow `51474133934`, gitleaks `51474133803`, feed contract `51474133819`. No local test result for exact head `f0c48d5e` is confirmed. Older local Windows and hosted Python results are not transferred to this SHA.

#### Telegram — provider-boundary crash test and 429 evidence

The #1406 subprocess crash regression now replaces only the fake `send_photo_once` provider adapter while retaining the real dispatch/claim path. The adapter writes an invocation marker then exits with `os._exit(47)`; a fresh clone must find the remote claim/lease and `dispatching/may_exist`, and the next attempt must be blocked before a second adapter call. Exact head `2736d36e`; no local PASS is claimed.

A separate transport review found that mutation HTTP 429 handling computed `unambiguous` but did not use it to gate retryability or persisted `retry_after`. The branch now requires exactly one valid body `retry_after` and no conflicting HTTP `Retry-After` header; extra provider parameters and conflicting headers fail closed. Added two fake-response regressions. Commits `ad6e7ac21cce6b6807d78167927c90034e31646a` and `2736d36eab41945ec26f1d78da46cb4ed3a2eeb9`.

Existing protected-claim tests cover two clean clones racing (one winner), lost push response (no re-entry), stale clones, lease/digest/path validation, and recovery-vs-claim races. This establishes at-most-once claim consumption, not exactly-once provider delivery. No generic retry executor was added; issue #1308 remains the owner decision.

Latest exact-head workflows: CI `51474833496` queued; Pillow `51474833437` queued; gitleaks `51474833508` queued; feed contract `51474833462` queued. Slot alert acceptance `51474833419` succeeded. Remaining provider-inert/review workflows are queued/pending. No local exact-head test result is confirmed. No real Telegram calls or publications were made.

#### #1404/#1405 compatibility and Windows

GitHub compare reports #1404 and #1405 as diverged: #1405 is 45 commits ahead and 2 behind #1404, with current MAIN as merge base. The prior 89-test combined result was on historical #1405 `1fc5baa3`; it is not certification of the latest `f0c48d5e` head. A new detached combined worktree and exact-head compatibility run remain required.

The Windows canonical checkout remains dirty on `agent/youtube-synthetic-response-evidence`, HEAD `f376b99d6c83b1a1746448bf610718d66370fae3`; it was not touched. Isolated #1405 worktree was confirmed clean at historical `cffa3358`, but the later fetch/checkout to `f0c48d5e` did not return a final result. Historical combined worktrees with staged changes remain preserved.

Desktop Commander currently reports pending/executing calls, including the original history call `f7a47c08-ce47-4e03-948f-7a215fee0679`, start-process `557e30a2-da1c-4011-8973-502f5e05ded4`, read-process-output `17625613-e4ca-4690-8691-adbf8922d516`, and write-file `bf1e1a7e-a405-4a03-8535-5620343aee35`. Do not retry these or issue further Windows commands until their state is established. Bridge failures include timeout and `TypeError: fetch failed`.

#### Remaining actions

1. Resolve exact outstanding Desktop Commander call IDs without replay; verify worktree state.
2. Run local tests on exact #1405/#1406 heads with explicit isolated `PYTHONPATH`.
3. Rebuild #1404/#1405 combined detached worktree and run current compatibility tests.
4. Poll exact-head CI, inspect failing logs and steps, and repair only demonstrated defects.
5. Update the existing AuditRepo MASTER/CLOSURE documents with final evidence. Phase 5 remains open; no merge or production/provider mutation occurred.


### 15.16 Exact-head Windows certification and formatting-only correction — 24 Dec

A fresh independent Windows review of #1405 fetched exact HEAD `f0c48d5eb755bbd37c35356bd1f2d478a5b478c4` into the isolated worktree and confirmed its SHA matched the remote branch. It found a single Ruff-format defect at `tests/test_youtube_write_lock.py:118`; lint was clean, and pytest was not run by that reviewer after the format check failed.

A subsequent serialized local run on exact `f0c48d5e` produced:
- Windows 11 / Python 3.11.9 focused YouTube suite: **257 passed in 13.19s, exit 0**.
- Windows 11 / Python 3.12.16 focused YouTube suite: **257 passed in 10.86s, exit 0**.
- Combined #1404 + #1405 targeted suite, fresh detached worktree, zero merge conflicts: **91 passed in 8.09s, exit 0** on Python 3.11.9; **91 passed in 6.84s, exit 0** on Python 3.12.16.
- Combined compileall: PASS; Ruff lint on seven affected files: PASS.
- Ruff format remained FAIL only for the duplicate-key test expression.

I applied the precise formatting-only correction and published latest #1405 commit `32400a36529e391a57cb3e922e9289fcb65f8e88`. This is a one-file test formatting change only. The 257/91 tests and lint/compile results above are evidence for `f0c48d5e`, not for `32400a36`. Exact-head Ruff format, local post-format test confirmation and hosted CI are still open. Fresh exact-head workflows for `32400a36` were subsequently created: CI `51475958439`, gitleaks `51475958604`, feed contract `51475958521`, Pillow `51475958559`; all remained queued at last read. Earlier runs on `f0c48d5e` are superseded and do not certify `32400a36`.

No changes were made to dirty historical combined worktrees. No provider, production, schedule, MAIN, merge, or secret mutation occurred.


### 15.17 Latest CI queue refresh — 24 Dec 00:46 UTC

- #1405 latest exact PR HEAD is now `32400a36529e391a57cb3e922e9289fcb65f8e88`, after the formatting-only correction to `tests/test_youtube_write_lock.py:118`. New exact-head checks were created: CI `51475958439`, gitleaks `51475958604`, feed contract `51475958521`, Pillow `51475958559`; all were still queued at the last poll. Earlier local test results remain tied to `f0c48d5e`, not the new formatting-only head.
- #1406 latest exact PR HEAD remains `2736d36eab41945ec26f1d78da46cb4ed3a2eeb9`. CI `51474833496`, Pillow `51474833437`, gitleaks `51474833508`, feed contract `51474833462`, and Svodka/harvest review workflows were still queued at the last poll. Two auxiliary workflows have now completed successfully: Slot alert acceptance `51474833419` and provider-inert quality `51474833421`. The latter's exact-head steps all completed successfully, including focused regressions and provider-inert policy assertions.
- Desktop Commander still has concurrent pending/executing calls from other sessions, including process starts and reads. No new Windows command was issued; do not retry outstanding calls.
- The AuditRepo PR #797 documents were updated again to reflect the new #1405 HEAD, the Windows dual-Python/combined compatibility results on its previous code-equivalent head, and the #1406 provider-inert workflow PASS. Phase 5 remains open.


### 15.18 #1406 auxiliary workflow completion — 24 Dec 00:47 UTC

On exact #1406 HEAD `2736d36eab41945ec26f1d78da46cb4ed3a2eeb9`, these workflows are now confirmed completed:
- `51474833419` Slot alert acceptance — success.
- `51474833421` Provider-inert quality — success; all job steps completed, including focused regressions and provider-inert policy assertions.
- `51474833437` Pillow runtime compatibility — success; exact hash-locked Milovi photo publisher runtime and perceptual-hash path passed.
- `51474833462` Permanent feed contract — success; every exact Milovi feed bundle and permanent workflow topology passed.
- `51474833417` Custom emoji harvest — success for public historical exemplar harvesting and proof upload. Read-only Bot API verification and downstream checkpoint steps were skipped on pull_request, as expected.

Still queued: core CI `51474833496` and gitleaks `51474833508`; Svodka rollout candidate `51474833439` also remained queued. The auxiliary passes do not certify the full PR or the provider-boundary crash test. No real Bot API call or Telegram publication was made.


### 15.19 Telegram mutation timeout classification — additional regression candidate — 24 Dec 00:48 UTC

PR #1406 advanced to exact HEAD `72ac0d8f58da4c6f18f284b26941b3c19d82e96b`. Added offline fake-transport cases:
- `ConnectTimeout` and `PoolTimeout` must produce `not_dispatched` with retryable evidence.
- `WriteTimeout` and `RemoteProtocolError` must produce `may_exist`, non-retryable.
- Each case asserts exactly one request attempt; ambiguous effects have no retry delay.

This supplements existing read-timeout tests and explicit HTTP 503/5xx mutation-response coverage, plus the 429 conflicting/extra-parameter delay tests. No real Telegram API call occurred. No local or hosted result is available yet for exact head `72ac0d8f`; previous #1406 auxiliary workflow successes apply to `2736d36e`, not this new head. The new head had no workflow runs attached at last read.


### 15.20 #1406 latest-head CI registration — 24 Dec 00:49 UTC

For exact head `72ac0d8f58da4c6f18f284b26941b3c19d82e96b`, fresh workflows were created:
- CI `51476422462`
- Secret scanning `51476422447`
- Pillow runtime `51476422439`
- Permanent feed contract `51476422471`
- Custom emoji harvest `51476422513`
- Provider-inert quality `51476422547`
- Slot alert acceptance `51476422466`
- Svodka rollout candidate `51476422496`

All eight were queued at last read. Prior #1406 auxiliary workflow successes on `2736d36e` do not certify the new commit. No exact-head local or hosted result is claimed yet.


### 15.21 Wave 3 — exact CI blocker identified and corrected in Telegram crash test — 24 Dec 01:10 UTC

#### #1406 failure evidence

The exact #1406 head 72ac0d8f58da4c6f18f284b26941b3c19d82e96b core CI run 51476422462, job 159078106709, failed at **Early lint and scope**. The precise Ruff diagnostic was:

```
tests/test_telegram_multichannel_cli.py:1249:5: F821 Undefined name _state_git
Found 1 error.
```

The subprocess crash test locally imports _send_persisted_once and imports the CLI module as cli, but the fresh-clone recovery line called _state_git(...) as an unbound name. This is a test-only name-resolution defect, not a production dispatch defect. The failed early gate cancelled downstream Python and PowerShell matrix jobs.

#### Correction and current state

Changed only that call to cli._state_git(tmp_path, "clone", ...), using the module alias already imported by the test. Published new exact #1406 HEAD 11799a0df663db77da412d6ad45140ec137ef02f. No production code was changed.

Fresh exact-head workflows:
- CI 51479870032 — pending.
- Secret scanning 51479870019 — pending.
- Feed contract 51479869984 — pending.
- Pillow 51479869995 — queued.
- Custom emoji harvest 51479870024 — queued.
- Provider-inert quality 51479870022 — queued.
- Slot alert acceptance 51479869992 — queued.
- Svodka rollout candidate 51479870054 — queued.

No exact-head test or CI PASS is claimed yet. Prior #1406 auxiliary workflow successes apply to 2736d36e and 72ac0d8f only, not the corrected 11799a0d.

#### #1405 current certification

On exact #1405 HEAD 32400a36529e391a57cb3e922e9289fcb65f8e88, hosted checks now confirmed:
- Early lint/scope PASS.
- PowerShell Windows 5.1 PASS.
- PowerShell Windows 7 PASS.
- PowerShell Linux 7 PASS.
- Python 3.12 quality PASS: **8,241 passed, 5 skipped, 27 subtests passed**, coverage total 91%.
- Gitleaks PASS.
- Permanent feed contract PASS.
- Pillow runtime compatibility PASS.

Python 3.11 and 3.13 quality jobs remain queued at last poll. #1405 is not fully certified until those finish. No merge or MAIN change occurred.


### 15.22 Scope correction to Telegram crash-test fix — 24 Dec 01:11 UTC

A further parent/child scope review caught that the first correction (`cli._state_git`) was still invalid: the `cli` alias was imported only inside the subprocess script, not in the parent pytest function. Replaced the call with a local import of `_state_git` from `video_channel_manager.telegram_multichannel_cli` in the test function, then used the imported helper for the fresh clone. Latest #1406 HEAD: `30593fe9d1208755c59d283a8570a5312ea609d0`. The `11799a0d` head is superseded and no result is transferred to `30593fe9`. Test-only change; production code unchanged. Exact-head workflows and execution remain unconfirmed.


### 15.23 Current exact-head queue after scope-correct test import — 24 Dec 01:12 UTC

Latest #1406 PR head confirmed: `30593fe9d1208755c59d283a8570a5312ea609d0`. Current exact-head workflows:
- CI `51480020543`
- Secret scanning `51480020574`
- Feed contract `51480020563`
- Pillow `51480020645`
- Custom emoji harvest `51480020619`
- Provider-inert quality `51480020572`
- Slot alert acceptance `51480020623`
- Svodka rollout candidate `51480020555`

All remained queued/pending at the latest poll. The fix is test-only and correctly imports `_state_git` in the parent test function. No current-head CI or local test result is claimed.

For #1405 HEAD `32400a36`, early lint, PowerShell Windows 5.1/7, PowerShell Linux 7, Python 3.12 (8,241 passed, 5 skipped, 27 subtests; 91% coverage), gitleaks, feed contract and Pillow all pass. Python 3.11 and 3.13 quality jobs remain queued.


### 15.24 Wave 6 — Telegram mutation-429 regression and fixture correction — 24 Dec

Exact #1406 HEAD `ff537e48` had Early lint and PowerShell PASS but Python 3.11/3.12/3.13 each reported two test failures:
1. `test_resolver_rejects_transient_or_unclassified_response[429-extras0]`: a bare provider-confirmed HTTP 429 with no `parameters` object was marked non-retryable because code required `throttle` (which requires a valid body Retry-After). This contradicted the existing policy test and prevented policy-level backoff.
2. `test_conflicting_http_header_requires_reconciliation`: the fixture expected a retry timestamp even though conflicting HTTP/body delay evidence correctly disables retry evidence.

Published `b571a5d3` changing retryability to the already-computed `unambiguous` predicate: a bare 429 with no competing delay metadata is classified as retryable/no-effect at the transport boundary but carries no delay; the pure retry planner still returns `RECONCILE_REQUIRED` for `confirmed_absent` without valid Retry-After evidence, so no automatic retry is authorized. Malformed/extra parameters or conflicting HTTP Retry-After remain non-retryable. Published `1179530d` to expect no timestamp for conflicting delay evidence. Windows Python 3.12 focused run on `1179530d` exposed one additional fixture mismatch: the V6 publisher also withholds `payload_sha256` when non-retryable. Updated the fixture to assert exact `{"code": null, "retryable": false, "retry_after_seconds": null}` for conflict; normal bare 429 still asserts timestamp and payload digest. Latest exact #1406 head: `3189f6b2c7f1b38befd8597699eb125ab88ca806`.

At latest poll, exact-head core CI `51540555221`:
- Early lint/scope PASS.
- Python 3.12: 8,226 passed, 5 skipped, 27 subtests; 91% coverage — PASS.
- PowerShell Windows 5.1, Windows 7, Linux 7 — PASS.
- Python 3.11 and 3.13 still running.
Auxiliary gitleaks, feed contract, emoji harvest, provider-inert, Svodka rollout, slot alert and gap-read completed successfully. Full core CI remains open until both Python versions finish. No real Telegram API call or publication.

### 15.25 Wave 6 — #1404/#1405 exact-head integration and #1407 review — 24 Dec

For YouTube, a new independent clone was created at `C:\Users\Fedor\AppData\Local\Temp\vcm-pr1404-pr1405-wave6-exact-20261224`; existing dirty historical combined worktrees were not modified. Checked out exact #1405 `32400a36` and merged #1404 `af205871` with `--no-commit --no-ff`. Git automatic merge succeeded with zero conflicts/unmerged paths. The combined 91-test suite passed exit 0 on Windows 11/Python 3.11.9 and 3.12.16. Combined-tree Ruff check and format across all eight changed files PASS; compileall PASS. Four supplementary Wave 11 cross-platform coverage tests all displayed PASS on both runtimes, but their isolated pytest invocations returned nonzero after reporting all four passed, so they are not counted as clean command-level passes. No merge commit or push was created.

PR #1407 exact head `ac4d89175aa1b7b1271daabf49bc13d6b515bb4d` was independently re-read. Its two-file scope adds host-bound lease schema v2 and gates PID resolution on exact claim content, complete lease schema/digest, and same-host identity. Legacy v1 and remote-host leases remain unresolved; all verdicts preserve `resend_permitted=false`. Regression coverage includes mismatched digest, remote host, legacy lease, tampered claim, live/dead same-host holder, committed witness and path redirection. Exact-head hosted CI: core 7/7 PASS (Python 3.11/3.12/3.13 each 8,222 passed, 5 skipped, 27 subtests, 91% coverage; PowerShell Windows 5.1/7 and Linux 7); seven auxiliary workflows PASS, total 8/8. PR remains Draft/open; no replay or provider action.


### 15.26 #1406 exact-head full CI closure — 24 Dec

Exact current #1406 head `3189f6b2c7f1b38befd8597699eb125ab88ca806` completed all hosted checks:
- Core CI `51540555221`: Early lint/scope, PowerShell Windows 5.1, Windows 7, Linux 7, Python 3.11, 3.12 and 3.13 — 7/7 PASS.
- Python 3.11/3.12/3.13 each: 8,226 passed, 5 skipped, 27 subtests; 91% coverage.
- Gitleaks `51540555152`, feed contract `51540555155`, emoji harvest `51540555168`, Pillow `51540555122`, provider-inert `51540555118`, Svodka rollout `51540555170`, slot alert `51540555179` — 7/7 PASS.
- All exact-head workflows: 8/8 PASS.

This certifies the test-only crash-recovery regression, the new transport timeout classes, and the 429/conflicting-header behavior on the current exact PR head. PR #1406 remains Draft/open. The broader generic retry writer is still absent by design: `plan_recorded_retry()` is a pure planner, `REVIEW_DUE` is not authorization, and non-pristine pending entries remain blocked. No actual Telegram request was made by this audit.
