# Local execution and remote resource protocol

Status: mandatory shared workstation operating policy after integration into each repository's authority. Applies to all agents, repositories and tool accounts on the owner's Windows workstation. It governs execution transport and resource use, not evidence quality, provider writes, release approval or source ownership. Stricter repository-specific constraints remain binding.

## 1. QUALITY FIRST, RESOURCE SMART — choose the best execution surface

Optimize total cost to obtain a correct, complete result: quality and safety are non-negotiable; compare elapsed time, ChatGPT tokens, RDC credits, CI queue time, local load, rework risk and evidence fidelity. No rigid tool order, per-call approval, proof that every alternative failed, or fixed RDC call cap. A useful RDC call is welcome whenever it materially improves speed, quality, reliability or overall cost, including bulk repository operations and short edit/test loops in an existing authorized worktree. For a simple remote read or PR status, the connector usually wins; do not use RDC merely out of habit. Avoid replacing one efficient call with dozens of inferior ones.

- GitHub connector/API normally suits bounded source reads, diffs, issues, PRs and CI; use exact refs and existing ownership/write gates. An efficient local batch is equally legitimate when it offers a net advantage.
- Hosted sandbox/CI normally suits heavy builds, full browser matrices and reproducible tests. Use existing valid evidence and artifacts, and account for actual queue time. Do not treat a different device, synthetic merge or stale head as the required witness.
- Official provider API/connector and existing provider-write authority remain binding. Transport optimization is not permission to publish, bypass quotas or use a different account.
- Preserve owner privacy, isolation and desktop noninterference. Fresh scoped consent for foreground UI remains mandatory; never export private local files merely to save calls.
- For a requested delivery to the owner's device, check that the available transport supports the actual file format and destination before promising delivery. Verify the original file identity and requested destination after transfer; an accessible archive elsewhere is partial completion, not delivery. Respect explicit API-only/no-paid-intermediary requirements and never reroute a safety denial.

### 1.1 API-first, UI when the UI is the evidence

Use **API-first, not API-only**. Choose the smallest authorized surface that can produce evidence strong enough for the actual question. This is a decision rule, not a mandatory tool sequence: do not spend time testing every possible alternative, and do not avoid a browser when the user-visible interface is itself what must be inspected or operated.

**Prefer a supported API, connector, CLI or SDK for structured state and ordinary operations** when it exposes the needed information or action with adequate authority and fidelity. Typical examples include repository files and diffs, branches and commits, issues and PRs, CI/check-run state, workflow jobs and logs, artifact metadata, provider records, and supported writes. For these tasks, do not open a browser merely because it is available, familiar, or convenient. If one authoritative API response answers the question, a second browser pass that only repeats the same fact adds cost, not confidence.

**Browser automation is appropriate when it supplies evidence that the API cannot supply adequately**, including:
- The task is explicitly about the real UI: visual appearance, responsive layout, accessibility as experienced in a browser, focus/scroll behavior, animation, interaction timing, or a complete user journey.
- The relevant state or action exists only in a browser session, client-side JavaScript, an authenticated UI, or a provider workflow for which no supported API/connector is available.
- A real end-to-end UI witness is a required acceptance gate. API checks may establish the underlying record or deployment state, but they do not replace the browser witness for rendered behavior.
- An API result is materially ambiguous, stale, incomplete, or conflicts with a concrete user-visible observation, and a narrow UI check can resolve that uncertainty.
- The user specifically requests browser-based operation or asks what a person would actually see/do in the interface.

**Use API and browser as complementary witnesses when their evidence answers different questions.** An API can establish canonical backend/source state; a browser can establish what a real user sees and how the interface behaves. Neither should be presented as proving the other's domain. For a material production or release claim, use both only when both dimensions matter—not as a ritual duplicate check.

**Before opening a browser, identify the evidence gap in one sentence:** what must be seen or done in the UI that the available API/connector cannot establish. This is an internal decision aid, not a per-call approval or reporting ceremony. If no concrete gap can be named, stay with the API/connector/CLI path.

**Keep justified UI work narrow and proportionate:** use the relevant site and smallest useful path; reuse an authorized session where safe; avoid broad exploratory browsing, duplicate screenshots, repeated logins, and rapid polling; stop when the required witness is obtained. Reopen or retry only for new evidence, a changed state, or a diagnosed failure. Do not incur browser/agent credits to fetch data already available through an API.

For writes, prefer the supported authorized API when it is reliable; use the UI when it is the only supported route or the requested action itself is UI-specific. Verify a material write through the authoritative source where available. Never use browser automation to bypass authentication, consent, CAPTCHA, rate limits, human approval, provider policy, or repository protections.

This policy does **not** prohibit TinyFish/Fish, remote browsers, Computer Use, or manual browser inspection. It prevents their casual use when a cheaper authoritative surface already answers the question. It also does not authorize replacing required browser, visual, physical-device, or accessibility acceptance with API-only checks. Quality, security, rights, privacy, and release gates take precedence over tool cost.

## 2. Proportionate execution and useful calls

Classify the actual workload, not the executable name. Examples are illustrative, not hard quotas.

| Class | Examples | Admission |
|---|---|---|
| LIGHT | Targeted file reads, metadata/hash queries, short git/CLI calls, small scripts and bounded source edits | Use autonomously; no resource inventory, shared slot or separate justification per call. |
| MEDIUM | Small incremental builds, bounded file transforms, short isolated screenshots/probes | Use autonomously within existing authority; check resource risk proportionately, clean owned children and bound duration. If it can create sustained pressure, persistent browser/server processes or uncertain peak usage, classify HEAVY. |
| HEAVY | Full builds/browser matrices, long-running browser/server trees, ASR, encoding, large PDF/image/media batches, unknown significant demand | Mandatory shared admission, fresh counters, deadline and cleanup under §3. Do not split work into nominally LIGHT/MEDIUM calls to evade admission. |

For LIGHT no special reporting ceremony. For MEDIUM record meaningful evidence and cleanup as needed. For HEAVY record scope, input identity, admission, expected outputs, deadline and cancellation path once per job or meaningful phase, not per tool call. A short Chromium probe can be MEDIUM only if bounded, isolated, nonpersistent and demonstrably low-demand; WebKit/CUDA exceptions never inherit that freedom. Existing project-specific quality and write gates remain in force.

Batch operations that naturally belong together, retain process/call IDs, and prefer compact structured results. Reuse existing suitable worktrees, dependencies and verified media instead of repeatedly copying or downloading large files. At task completion remove only owned disposable intermediates; preserve unique sources, active work, pending publications and the owner's creative archives (including The Legendary Poet). Remove unnecessary local video copies only after confirming the corresponding publication and no remaining need. A spare copy or two is acceptable: do not introduce new registries, blanket hashing, per-file reporting or extra approval rituals just to eliminate trivial duplication. Do not merge unrelated operations just to reduce call count. Poll when useful (including a meaningful short verification), not continuously; reconcile uncertain outcomes before replaying mutations or heavy launches. Extra calls are justified by real new evidence, diagnosis or quality improvement. Do not switch accounts to evade limits. No quota target may cause skipped tests, fake success or inferior evidence.

## 3. Shared machine admission and timeouts

- Before any HEAVY owner-PC task (as classified in §2), check system commit bytes/limit, free physical memory and disk on the actual target, plus existing owned heavy jobs. A wording-only GitHub change requires no desktop inventory.
- Until a cross-process admission controller is installed and verified, **at most one heavy job across the whole workstation**, with positive coordination evidence; if ownership/admission cannot be established, use CI/sandbox or HOLD. After verified controller deployment, use its actual enforced slot count (initially one; maximum two only after measured acceptance), with WebKit, CUDA and large media jobs requiring stricter explicit admission. No parallel browser engines inside a slot.
- Warn at 75% Commit; deny new heavy jobs at 80%; at 90% stop adding work and diagnose/coordinate cleanup. Also deny when available RAM < 6 GiB or target disk free < 15 GiB; large outputs require a calculated larger disk reserve. Fail closed on missing counters or lock; never use a stale measurement as admission.
- Windows local WebKit is **disabled by default**: use hosted WebKit CI. Incident 2026-11-24: two long-running test WebKit GPU processes each showed about 25 GiB shared commit; terminating their verified test trees reduced actual system commit by about 55 GiB. This is a workstation incident, not a claim about all WebKit versions. A necessary Windows-specific exception requires explicit owner approval, dedicated isolation, one slot, memory supervision and a short bounded reproduction. CUDA disabled by default on this machine; no silent fallback to a different transcription model.
- Default browser probe deadline 10 min, heavy local build/QA 20 min. These are defaults, not an instruction to abort useful longer work when a bounded safe deadline is warranted. A genuinely long media task may use a separately approved bounded deadline with progress, estimated disk/memory, cancel path and no duplicate runs. Never represent a timed-out test as PASS. Mandatory final checks still run in suitable hosted environments.
- Every HEAVY job has a job ID, repo/lane, exact head or local input identity, root PID plus creation time, start/deadline, owned children, and artifact/log path. Close browser/context/server in finally; external watchdog must cover a hung process. On timeout terminate only the verified job tree, after identifying PID reuse and protecting owner/other jobs. Retain outputs, dirty changes and partial evidence; no blanket taskkill by process name.

## 4. Enforcement and reporting

A policy document is not a running scheduler. A common workstation controller must provide atomic cross-process admission, live counters, bounded timeout, job-tree containment, cleanup, crash recovery and logs without secrets. Install only after isolated tests and explicit workstation rollout; until then section 3's conservative admission applies. HEAVY jobs must not bypass the controller once adopted. LIGHT and genuinely bounded MEDIUM operations do not require a heavy slot; admission failures must not be bypassed by relabeling a workload. Repository instructions must link this policy and carry essential fail-closed rules so link unavailability does not authorize unsafe execution.

Report substantive phase outcomes, actual RDC call count where meaningful (not guessed credits), local job outcome/cleanup, exact evidence and remaining HOLD. Do not measure agent performance by low call count alone. Do not weaken browser matrices, visual/manual acceptance, source verification, editorial or release gates to save resources; move the same required checks to the appropriate execution surface. Do not call an incident closed until measured verification confirms it.
