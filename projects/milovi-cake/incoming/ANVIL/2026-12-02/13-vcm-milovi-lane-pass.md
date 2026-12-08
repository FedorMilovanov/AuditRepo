# 13 — VCM milovi-lane bounded source pass (wave 9)

**Why now.** KESTREL's retirement left the VCM lane thinly covered: KESTREL claimed «no VK lane
at all», SABLE narrowed it («modules/runbooks exist; recurring scheduler unproven»), PROBIT wave 4
measured the shape of `docs/operations/current-state.md` at `8b6f94b`. The Drive masters artifact
(wave 7) proved a media pipeline exists in practice. Nobody had inspected the milovi-scoped
**source and CI topology** — this pass does, bounded, at origin head `9ee7f50` (2026-12-02;
3 commits past PROBIT's anchor). Multi-project repo; only milovi-scoped files touched. Read-only;
nothing executed; no provider calls. Evidence: `raw/anvil-vcm-milovi-lane.txt`.

## V1 — The milovi VK lane exists as production-grade code

`cli/milovi.py`, `cli/vk.py`, four `milovi_telegram_*` modules (feed, due dispatch, video
artifacts, video proof), `milovi_crosspost_handoff.py`, and a VK platform family including
`milovi_daily_postponed_wall.py` (daily wall schedule schema `video-manager.milovi-issue-323-
daily-wall-schedule`, default **19:00 Europe/Moscow**, source allowlist == rollout-ID set guarded
at import time), `milovi_final_review_queue.py`, wall writer + wall safety surface, single-writer
locks. KESTREL's «no VK lane at all» is **false at the code level** — the lane is built, tested
and documented; what it deliberately lacks is autonomy (V2).

## V2 — Recurring autonomous publishing is structurally excluded, and CI-enforced

Eight milovi workflows exist; **none has `schedule:`/`cron:`** — and that absence is *asserted by
a meta-gate*: `milovi-telegram-feed-quality.yml` (runs on every push/PR) verifies the whole
publisher topology: retired workflow names must not reappear; **exactly one** `*milovi*.yml` may
contain the `send-once` mutation marker; that canonical publisher must carry the
`milovi-cake-telegram-publisher` concurrency group with `cancel-in-progress: false` +
`queue: max`, the `require-execution-authorized` gate, `prepare` before `send-once`, the step
order send → archive exact provider outcome → apply state, SHA-pinned `upload-artifact` (≥7.0.1),
exact artifact naming, `if-no-files-found: error`, and **`assert "schedule:" not in text` /
`assert "cron:" not in text`**. The recovery workflow is dispatch-only. Repo-wide, scheduled
workflows exist only for lordchrist-* and the weekly gitleaks secret scan.

**Disposition of the peer debate:** SABLE's narrowing is confirmed and sharpened — the recurring
milovi scheduler is not merely «unproven», it is *excluded by design with a CI tripwire*. Any
future autonomous-publishing claim about milovi should cite this meta-gate, not the absence of
evidence.

## V3 — Security minimums verified at anchor

- VK client: **read-only** VK API 5.199, locally stored user token via `VkTokenStore`;
  expiry check with actionable message; `VkCredentialFloodControl`; log redaction
  (`secrets=(token.access_token,)`).
- Token storage: atomic JSON write + **`chmod 0o600`** on temp and final secret files.
- Hardcoded-token sweep: `vk1.a.` pattern across `src/`, `data/`, `docs/` — **zero hits**.
- `secret-scan.yml`: gitleaks on push/PR diffs **plus weekly full-history cron** (covers the
  add-then-remove smuggling path), `permissions: contents: read`, actions SHA-pinned.
- README invariants (read-only by default; AI never receives tokens; no guessed IDs; single
  writer per remote target; locked re-preflight; postcondition re-read instead of trusting
  HTTP 200) match the inspected code shapes (lock.py, wall_safety.py, client.py).

## V4 — Recent milovi hardening observed

`e60bc2a` (#1183): editorial clearance gates extended to **future** muted-video IDs (previously
only the frozen muted15 list), with a test proving checks apply outside the frozen list;
predecessor #1182 added the muted15 gate + executor digest refresh. The milovi media lane is
actively hardened, not dormant.

## Boundaries

Shallow clone (depth 30) — full-history secret audit not performed by ANVIL (secret-scan CI
covers history; its run conclusions unread — no CI-log access from sandbox). VK/Telegram live
state unreachable; no claim about provider-side content or posting history. Media pipeline
internals (QC, fingerprints, Drive→archive flow) not inspected beyond header constants. This is a
source/CI-config-level pass at the exact anchor, labelled VCM-secondary-scope throughout.
