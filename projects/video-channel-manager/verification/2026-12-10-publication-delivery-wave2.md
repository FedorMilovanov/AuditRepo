# VCM publication-delivery audit — Wave 2

> Historical 10 December snapshot. [Current ASTRO verification, implementation and acceptance](2026-12-12-astro-delivery.md) · [Current MASTER](../verified/MASTER_BUG_MATRIX.md)

**Date:** 2026-12-10  
**Product repository:** [FedorMilovanov/video-channel-manager](https://github.com/FedorMilovanov/video-channel-manager)  
**Canonical evidence surface:** [Issue #997](https://github.com/FedorMilovanov/video-channel-manager/issues/997)  
**Purpose:** reconcile independent W02 reports, inspect every active workflow schedule, verify current queue/state snapshots, and separate proven defects from unverified explanations.

## 1. Exact source snapshot

| Object | Exact snapshot |
|---|---|
| Product `main` | `b95262e1098544f5315ecd69c89d19c3df9de3f6` |
| `state/lordchrist-telegram` | `8880489915c543dd9efe4a91bda8a55eb916beb2` |
| `state/milovi-cake-telegram` | `8a5bea9f44b69a44feae05f4b037fb381a2a941a` |
| `state/svodka-telegram` | `b7c060099036c2faf061209178c03d5b46c2edcf` |
| Current main CI | [Run 48398687875](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48398687875), 7/7 jobs |
| Quote-v6 protected ledger | blob `f937d4b1e0b2ea0c49dbde311dd842e77bd208ca`, 21 published / 9 pending |

The three protected state refs were read only. No protected ledger, calendar, manifest or provider state was changed in this wave.

## 2. Current publication lanes

| Lane | Current ledger / release state | Delivery evidence | Operational interpretation |
|---|---|---|---|
| Quote v6 | 21 published, 9 pending; 19 scheduled receipts plus 2 manual publications | 7/7 daily slots delivered 03–09 Dec; no unknown provider outcomes | Active scheduled lane. Current release remains unchanged. |
| Quiz S04 | 4 published, 1 skipped, 3 pending | 4/4 due slots delivered 03, 05, 07 and 09 Dec; no unknown provider outcomes | Active scheduled lane. Next due slot is 11 Dec, 13:00 MSK. |
| Charnock reissue V3 | #09 reissue verified; #06, #11, #12 and #13 expired; #07, #08 and #10 are future-dated but lack release approvals; `ENABLED=false` | No `scheduled_reissue.state=sent` receipt exists; #09 is already verified | No new send is authorized. The daily readback path is nevertheless blocked by the send-enable gate (see §4). |
| Historical editorial cycle-02 | 1 published, 8 pending; final scheduled date 03 Oct 2026; `freshness_minutes=120`; `backfill_policy=none` | Run [47990937142](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47990937142), job 147222737346, returned `prepared=false / no_historical_slot_today`; provider write false | Expired release, not an active backlog eligible for catch-up. The remaining eight entries must not be backfilled. |
| Milovi Cake Telegram feed | 3 published, 20 pending | Manual-only workflow; no active schedule | Pending count is not send authorization. |
| Shorts V1 / V2 | 0/4 and 0/4 published | Manual-only workflows | No automatic dispatch. |
| Svodka and other manual lanes | Existing ledgers retain pending, blocked, ambiguous and retired records | Their workflows are manual/recovery/quality-only; no additional cron triggers found | Do not treat these queues as active scheduled senders. |

The historical V3 Spurgeon canary is a separate manual path; it is not the expired cycle-02 schedule.

## 3. Complete workflow-schedule inventory

A read-only scan covered all **45** current `.github/workflows/*` files at the Product snapshot above. Exactly five files contained a `schedule` trigger, with **18 cron declarations**:

| Workflow | Cron declarations | Effective purpose |
|---|---:|---|
| `lordchrist-quote-v6-publisher.yml` | 7 | Seven fallback ticks/day for one morning slot; not seven separate publications |
| `lordchrist-quiz-series-04-poster.yml` | 4 | Nine effective ticks/day (one expression contains six UTC hours) for immutable quiz slots |
| `lordchrist-charnock-scheduled-reissue.yml` | 5 | Four Tue/Fri send attempts plus one daily readback |
| `lordchrist-telegram-poster.yml` | 1 | Expired historical cycle-02 schedule; [PR #1222](https://github.com/FedorMilovanov/video-channel-manager/pull/1222) removes it |
| `lordchrist-release-backlog.yml` | 1 | Daily backlog report at 06:17 UTC (09:17 MSK), before delivery cutoffs |

The remaining 40 workflow files are manual-only or push/PR quality/reconciliation workflows. After PR #1222, the inventory will have 17 cron declarations.

The quote and quiz fallback ticks compensate for delayed GitHub schedule delivery. They do not prove independent publication slots. A future external dispatcher must preserve exact publication identity, release authorization, freshness windows and single-writer semantics before fallback crons are reduced.

## 4. Confirmed findings

### VCM-HISTORICAL-CRON — expired schedule still executes

The historical workflow continued to schedule `17 16 * * 1,3,6` after cycle-02's final date, 03 Oct 2026. The release has `backfill_policy=none`; the eight pending entries are not eligible for automatic catch-up. Run 47990937142 completed provider-free preparation with `no_historical_slot_today`; intent persistence and send were skipped.

**Implementation:** [PR #1222](https://github.com/FedorMilovanov/video-channel-manager/pull/1222) removes the dead schedule, keeps `workflow_dispatch`, and narrows the historical job to the exact manual canary. CI was pending at this report snapshot.

### VCM-CHARNOCK-READBACK — send authorization blocks observation

Run [48430898187](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48430898187), job 148756918309, failed at `ENABLED=false` before evaluating `RECOVERY_READBACK_ONLY=true`. The workflow also calls `load_recovery_calendar_v3(..., require_approved=True)`, and `_reconcile_sent()` repeats that send-approval requirement. Thus readback of an existing immutable receipt cannot proceed while new sends are deliberately disabled.

Current state has no outstanding `sent` reissue receipt; #09 is already verified. The correct repair is not to enable sending. It is to let readback structurally validate the calendar and reconcile only an existing `sent` receipt with exact digest/public-readback checks, while keeping all provider-send gates intact. The four Tue/Fri send attempts should remain dormant until an approved calendar exists.

**Implementation:** follow-up PR planned; no code or state mutation yet.

### VCM-BACKLOG-TAXONOMY — distinct states collapsed in text output

The report's human-readable summary conflated `skipped` with blocked and merged `approval_missing` with `editorial_hold` under a generic HOLD label. These states have different operational meanings and must remain distinct. [PR #1221](https://github.com/FedorMilovanov/video-channel-manager/pull/1221) adds separate counters and regression coverage. Its first hosted lint run found one Ruff-format issue; that exact formatting issue was fixed in head `73b2e584`. Exact-head CI was pending at this report snapshot.

### VCM-SLOT-COVERAGE — backlog report is not a delivery dead-man

The existing daily backlog report runs at 06:17 UTC, before the quote and quiz delivery cutoffs. It reports queue counts but does not answer whether each expected slot produced a durable receipt or a public readback. PR #1221 fixes taxonomy only; it does not add slot coverage.

**Required next step:** extend the existing canonical report (do not create a second monitor) with per-slot states such as delivered, skipped-by-policy, approval-missing, expired-unpublished and ambiguous-outcome. Use the exact release calendar and durable receipts; do not infer a missed slot from a missing workflow run alone.

## 5. Scheduler and CI findings — evidence boundaries

Independent reports measured substantial GitHub `schedule` delay and useful-work runtimes of seconds. The quote and quiz fallback systems nevertheless delivered all seven and four recent due slots respectively. The exact cohorts and denominators differ across reports and must not be combined into one median.

The exact-main CI wait of up to 420 seconds inside the shared writer lock is a real source of avoidable lock occupancy. PR [#1220](https://github.com/FedorMilovanov/video-channel-manager/pull/1220) moves Quiz S04 admission/CI proof outside the writer lock and uses a no-op for late exact-slot dispatch. Its current head `6d86df42` had 10/10 checks passing, but no independent formal review was recorded. It does **not** solve GitHub cron delay and does **not** apply the same change to Quote v6; Quote v6 still has its own in-lock wait.

The statement that the account's exact 20-job concurrency cap was reached is **not proven**, but cross-repository load is now directly measured. A read-only scan of all 18 accessible repositories found 16 active jobs outside VCM: 11 in TheLegendaryPoet, 3 in GB, 1 in Milovi Cake and 1 in DeepMovieReview. Six of the 11 TheLegendaryPoet jobs were long-polling certification jobs; its wait script polls every 15–20 seconds and may occupy runners for 5,400–10,200 seconds. If the account has the 20-job Free cap cited in earlier research, 16 active jobs leaves four slots, consistent with four queued VCM runs. The actual plan/cap remains unverified. Full run/job IDs and the polling contract are preserved in [the cross-repository runner-load evidence](../incoming/max/2026-12-10/cross-repo-runner-load.md). The earlier VCM-only snapshot of five queued / zero in-progress was transient; one run subsequently started and exposed a Ruff-format failure, which was fixed. Account-wide active job intervals or explicit runner queue reasons are required.

## 6. External Windows dispatcher

A read-only Task Scheduler snapshot found:
- Charnock task #09 last ran 20 Nov 2026 at 10:35:01 UTC with result 0 and no next run;
- tasks #10–#12 were disabled and had never run;
- no Quote v6 or Quiz S04 external tasks were installed.

The previously used Desktop Commander identity was offline; an alternate connected session was online under a different profile. No task, file or credential was changed through that alternate session. Installation of Quote/Quiz external dispatch remains an owner-account decision.

## 7. PR and activation boundaries

| PR | State at snapshot | Decision |
|---|---|---|
| #1220 — Quiz S04 admission | OPEN; head `6d86df42`; 10/10 checks; no formal independent review | Keep open for targeted review of manual dispatch, exact-slot no-op, single writer and cancellation boundary |
| #1221 — backlog taxonomy | OPEN; head `73b2e584`; formatting fix pushed; exact-head CI pending | Candidate fix; do not mark closed before CI and merge |
| #1222 — retire expired historical cron | OPEN; head `3690f714`; exact-head CI pending | Candidate cleanup; preserve manual exact-canary path |
| #1216 — quote attribution spacing | OPEN; head `69903c15`; one commit behind current main; prior CI was on old base | PR body claims an owner decision and pending-only migration, but no independently verifiable owner authorization was found in the cited source. Do not merge or mutate the protected ledger until the owner confirms the exact migration. |
| #1217 — one-off illustrated quiz | OPEN; scheduled slot `2026-12-09T15:00Z`, 12-hour max lag | Slot expired by the 10 Dec checkpoint; no dispatch/state initialization. A new owner-approved slot is required if still wanted. |

## 8. Arena boundary and evidence corrections

The audit assignment was read-only. Branch `arena/715fc945-video-channel-manager` nevertheless contains product workflow/source/test changes. Those changes were not merged or cherry-picked; the issue #997 coordination comment explicitly asks that the branch stop editing product code and submit evidence only.

Corrections recorded in #997:
- Charnock has four expired entries (#06, #11, #12, #13), not three; #09 is verified and excluded from the expired count.
- An eight-hour run-to-success interval included two attempts and a retry gap; it is not eight hours of proven runner wait.
- A manual exact-slot dispatch after the 360-minute freshness window is a no-op, not next-day recovery.
- Workflow-run volume and the nominal 20-job plan limit do not prove active runner saturation.

## Raw evidence archive

Original Arena reports, measurement artifacts and tests are preserved under [the W02 incoming evidence index](../incoming/arena-w02/2026-12-10/README.md). These are raw snapshots; the corrections and accepted conclusions are in this verification report.

## 10. Safety and next work

No Telegram, YouTube, VK, Instagram or Rutube provider send was initiated. No protected state branch was mutated. No expired slot was backfilled. No ambiguous provider outcome was retried.

Next integration order:
1. Finish exact-head CI for #1221 and #1222; merge only after the required checks pass.
2. Implement the Charnock readback/send-authority separation without enabling new sends.
3. Extend the existing backlog report with slot-level receipt coverage and move its daily run after the active delivery cutoffs.
4. Apply the same read-only admission pattern to Quote v6; #1220 currently covers Quiz S04 only.
5. Install an external Quote/Quiz dispatcher only after the owner confirms the intended Windows identity and the exact slot/receipt contract is tested provider-free.

**Current conclusion:** Quote v6 and Quiz S04 are delivering their recent due slots, but the overall system is not at zero. Historical cron cleanup, Charnock readback, backlog taxonomy/coverage, Quote v6 admission and external dispatch remain open. No blanket “all queues are healthy” or terminal zero claim is justified.
