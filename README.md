# AuditRepo

Central repository for **multi-agent audits, evidence, verification, root-cause analysis and verified necessary work**.

Canonical rules: [`AUDITREPO_OPERATING_MODEL.md`](AUDITREPO_OPERATING_MODEL.md).

**External overview:** [reproducible engineering case](CASE_STUDY.md) · [maintainer/contributor attribution](OWNER.md) · [security and sensitive-evidence reporting](SECURITY.md). These pages explain the project; they do **not** supersede the operating model or turn historical reports into current Product facts.

```text
many audit passes
→ evidence
→ verification / re-verification
→ deduplicate and find root causes
→ compact active project MASTER
→ implement / decide
→ verify result
→ retire solved work to legacy
```

**[Отдел разработок](references/PROTOTYPE_LAB.md)** · [Каталог прототипов](references/prototype-lab/CATALOG.md) · [Как продолжить проект](references/prototype-lab/DEVELOPMENT_DEPARTMENT.md)

## Core principle

A project MASTER is a **working verification notebook**, not a lifetime bug log.

It may contain more than defects. Verified necessary work includes:

- current bugs;
- required implementations/improvements;
- system/root-cause changes;
- required migrations/retirements;
- narrowed residuals;
- owner decisions that block real work.

Solved, stale, duplicate, absorbed, invalid or superseded rows leave the active matrix continuously. Useful retirement context can remain in project `legacy/`, and full history remains in Git/evidence.

`legacy/` is intentionally searchable if something regresses or a past decision must be examined, but it is never an active backlog.

## Evidence before work

Raw reports are not automatic Product authority. Before a current implementation:

1. inspect the current Product owner/surface;
2. re-use relevant historical evidence;
3. collect enough independent witnesses for the risk;
4. distinguish symptoms from shared root causes;
5. inspect open Product PRs/branches to avoid collisions.

Security, rights, release identity, data loss and production conclusions normally need several independent evidence angles. A normal local issue may need only one strong current witness plus a clear mechanism.

## Optional improvements

Performance ideas, refactors and polish that are useful but not yet proven necessary belong in the project `WORK_QUEUE.md`, not in the active matrix. Once verification proves an improvement is genuinely required, its current formulation may move into MASTER.

## Structure

```text
AuditRepo/
├── AUDITREPO_OPERATING_MODEL.md
├── README.md
├── CONTRIBUTING.md
├── CONCURRENT_EDIT_PROTOCOL.md
├── LOCAL_EXECUTION_RESOURCE_PROTOCOL.md
├── MULTI_WITNESS_VERIFICATION_PROTOCOL.md
├── CLEANUP_RETENTION_POLICY.md
├── PROJECT_REGISTRY.md
├── scripts/
└── projects/
    └── <project>/
        ├── README.md
        ├── DOC_MAP.md
        ├── WORK_QUEUE.md
        ├── incoming/        ← raw audit evidence
        ├── working/         ← temporary synthesis
        ├── verification/    ← package/current verification
        ├── reverify/        ← significant applicability checks
        ├── repairs/         ← owner-selected repair plans/summaries
        ├── verified/        ← active MASTER + system context
        ├── legacy/          ← retired searchable reference; not backlog
        └── archive/         ← older historical collections
```

## Verification waves

A wave may process 10, 50 or 200 old claims and reduce them to a few current work units. The goal is **not** to maximize the number of rows called verified. The goal is to identify what the project really needs now.

If 30 symptoms are one root cause, keep one current `SYS-*` row. If a finding is solved or no longer applies, remove it from MASTER in the same wave. If an improvement is only optional, move it to Work Queue.

## What AuditRepo does not do

AuditRepo does not maintain a second exact copy of Product HEAD/deploy/CI state and does not preserve all historical closures inside the active matrix. Current Product facts are checked from Product when work begins.

AuditRepo also should not create a control-plane transaction larger than the problem being investigated.

## Projects

See [`PROJECT_REGISTRY.md`](PROJECT_REGISTRY.md). For `gb-is-my-strength`, start at [`projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md`](projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md) and [`projects/gb-is-my-strength/DOC_MAP.md`](projects/gb-is-my-strength/DOC_MAP.md).

## Arena environment readiness

Reusable instructions for Arena-based work and sandbox capability setup live in `references/`:

- [Arena Core Prompt](references/ARENA_CORE_PROMPT.md) — the **only copy-ready universal prompt** for MAX, executors and reviewers; fill only MISSION ASSIGNMENT. Includes 9.0+ role-fit screening and FULL MODE.
- [Arena Collaborative Workflow (ACD)](references/ARENA_COLLABORATIVE_WORKFLOW.md) — MAX-only coordination and selection runbook; not a second prompt.
- [Arena Environment & Capability Guide](references/ARENA_AGENT_MASTER_PROMPT.md) — reference-only capability discovery, safe installation, resource-aware execution, persistence and evidence; not a prompt.
- [Arena Capability Matrix](references/CAPABILITY_MATRIX.md) — capability × status × detection × verified use × limits × evidence × recheck, with dated session-specific standing caveats.
- [Arena Host Tools, Network & TLS](references/ARENA_HOST_TOOLS_NETWORK.md) — host read surface vs sandbox egress, per-client TLS through the proxy, connector authorization pattern, background processes, persistence boundary.
- [Arena Documents, PDF & OCR](references/ARENA_DOCUMENTS_PDF_OCR.md) — text-layer limits, local-`langPath` OCR pipeline, tagged PDF checks, overlay-is-not-redaction, pandoc-wasm DOCX.
- [Arena Media, AV & Image](references/ARENA_MEDIA_AV.md) — working ffmpeg paths (wheel/npm), Playwright video, speech synthesis vs recognition, emoji/pixelmatch findings.
- [Arena Data & Search](references/ARENA_DATA_SEARCH.md) — SQLite traps (WAL backup, read-only, FK, FTS5), PGlite/pgvector, DuckDB, numpy/pandas.
- [Arena Browser Readiness](references/ARENA_BROWSER_READINESS.md) — browser-specific setup, smoke tests, egress limits and coverage claims.
- [Arena Tooling & Profiling](references/ARENA_TOOLING_PROFILING.md) — zero-install process/memory/performance diagnosis (cProfile, tracemalloc, `node --cpu-prof`), SQLite/WAL access and safe archive handling.
- [Arena Git Workflow](references/ARENA_GIT_WORKFLOW.md) — blobless clones, sparse checkout, worktrees and read-only PR inspection without checkout.
- [Arena Environment Passport](references/ARENA_ENVIRONMENT_PASSPORT.md) — dated, session-specific machine records (re-verify; never quote as current).
- [Arena W11+ Capability Expansion (2026-12-13)](verification/arena-capability-expansion-2026-12-13/CAPABILITY_REPORT.md) — versioned Runtime Manager, approved-source table, browser/media/document/native/CI receipts, and explicit `PARTIAL` / `BLOCKED` / `NOT_TESTED` limits; session-specific, not a platform guarantee.
- [Arena W12 Operational Instructions Upgrade (2026-12-13)](verification/arena-w12-integration/REPORT.md) — reconciled three-generation status vocabulary, hunk-level ownership manifest, practical task routing, W12-only patch and remaining gaps; no new testing wave. Integration details: [`manifest.json`](verification/arena-w12-integration/manifest.json).
- [Arena W13 Autonomous Capability Discovery (2026-12-13)](verification/arena-w13-capability-discovery-2026-12-13/REPORT.md) — deep browser diagnostics, portable native/data/graphics toolchains, offline dependency recovery, parallel throughput, hidden capabilities, dated receipts and a W13-only patch; no repeated W11+ research wave. Evidence: [`manifest.json`](verification/arena-w13-capability-discovery-2026-12-13/manifest.json).
- [Arena W14 Capability Exhaustion (2026-12-13)](verification/arena-w14-capability-exhaustion-2026-12-13/REPORT.md) — clean-prefix OCR/DjVu recovery, software Vulkan, .NET CoreCLR, resource/parallel limits and hidden GitHub/Drive surfaces; dated evidence, not routine acceptance. Evidence: [`manifest.json`](verification/arena-w14-capability-exhaustion-2026-12-13/manifest.json).
- [Arena W15 Capability Continuation (2026-12-14)](verification/arena-w15-capability-continuation-2026-12-14/REPORT.md) — six-language OCR, Drive metadata/download/export, WASI/cross-target objects, portable npm Chromium and package provenance; dated evidence, not routine acceptance. Evidence: [`manifest.json`](verification/arena-w15-capability-continuation-2026-12-14/manifest.json).
- [Arena W16 Tooling Accessibility (2026-12-14)](verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md) — cold-start discovery audit, canonical root-layout fix, fresh-agent restore replay, reset/connector recovery surfaces and MAIN integration readiness; dated evidence, not a second prompt. Evidence: [`manifest.json`](verification/arena-w16-tooling-accessibility-2026-12-14/manifest.json).
- [Arena W17 Cross-Project Access (2026-12-14)](verification/arena-w17-cross-project-access-2026-12-14/REPORT.md) — one minimal central-tooling pointer in every project `DOC_MAP.md`, a fresh project-entrypoint `ocr` replay, independent remote-delivery checks and 21-PR ownership recheck; dated evidence, not a second prompt. Evidence: [`manifest.json`](verification/arena-w17-cross-project-access-2026-12-14/manifest.json).
- [Arena W18 Independent-Audit Response (2026-12-15)](verification/arena-w18-audit-response-2026-12-15/REPORT.md) — all PR #762 agent comments read, 32 findings mapped, Runtime Manager/WebKit/W15/W17 scripts hardened, published-commit cold-start replay and negative controls; dated evidence, not merge approval. Evidence: [`manifest.json`](verification/arena-w18-audit-response-2026-12-15/manifest.json).
- [Arena W19 Autonomous-Turn Duration (2026-12-15)](verification/arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md) — root-cause study of long/dense autonomous turns, read-only Drive evidence, A/B stop-predicate replay and one short universal command; dated evidence, not a new regulation or prompt. Evidence: [`manifest.json`](verification/arena-w19-autonomous-turn-duration-2026-12-15/manifest.json).

**Cold start without research history:** follow [Arena Environment & Capability Guide](references/ARENA_AGENT_MASTER_PROMPT.md) §5.2 → [Capability Matrix](references/CAPABILITY_MATRIX.md) → the task's focused module → [RUNTIME_MANAGER.md](verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) only when a profile restore is needed. Dated wave reports above are evidence and navigation, not a second set of instructions.

**Autonomous-turn research:** W19 is dated research inside the existing AuditRepo mission, not a competing contour; see the W19 report above.

**Project entrypoint:** each `projects/*/DOC_MAP.md` now links back to this README before the Guide and Matrix; project files keep only project-specific constraints.

**Audit response:** W18 preserves historical receipts and records dated corrections after the independent PR #762 review; see the W18 report above.

**Source of truth:** keep reusable Arena procedures here. Project repositories should link to the relevant instructions and add only project-specific constraints; do not copy divergent full versions into every repository.

## Prototype Lab

В [каталоге](references/prototype-lab/CATALOG.md) собраны исходники, инструкции запуска и результаты проверок. В [правилах передачи](references/prototype-lab/DEVELOPMENT_DEPARTMENT.md) описано, как продолжить существующую разработку и отделить эксперимент от выпуска на сайте.

## Arena verification history

- [Arena W20 Real-Agent Command Validation (2026-12-15)](verification/arena-w20-real-agent-validation-2026-12-15/REPORT.md) — additive W19 causal correction, a minimal real-agent A/B protocol with completed work/time/commands/credits, and narrow W18 safety/false-certification fixes; `12.5×` remains policy replay only. Evidence: [`manifest.json`](verification/arena-w20-real-agent-validation-2026-12-15/manifest.json).

**W20 correction:** W19 is preliminary research, not empirical real-agent efficiency; exact-head CI is a delivery gate, not a whole-mission stop. See the W20 report above.

**W20C/W20D correction (2026-12-15):** serialized owner-directive integration and a narrow `reserve_output()` cleanup-identity fix are recorded in [W20C REPORT.md](verification/arena-w20c-serialized-integration-2026-12-15/REPORT.md) and [W20D REPORT.md](verification/arena-w20d-cleanup-identity-2026-12-15/REPORT.md). `12.5×` remains policy replay only; real-agent validation is `PENDING`; general readiness remains `PARTIAL` and independent integrator review/merge are external.

**W20E correction (2026-12-15):** one live descriptor owner, no `atexit` pathname cleanup and atomic `O_EXCL` receipt creation close the late W20D TOCTOU/fd-reuse findings; a narrow independent real external bubblewrap E2E is `VERIFIED_SESSION_SPECIFIC`, while browser/WebKit internal sandbox and full browser acceptance remain `NOT_TESTED`. See [W20E REPORT.md](verification/arena-w20e-descriptor-ownership-2026-12-15/REPORT.md). `12.5×` remains policy replay only; real-agent validation is `PENDING`; general readiness remains `PARTIAL` and independent integrator review/merge are external.
