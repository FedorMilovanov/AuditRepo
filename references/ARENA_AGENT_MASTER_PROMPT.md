# ARENA ENVIRONMENT & CAPABILITY GUIDE — reference module for the universal Arena core

**Purpose:** reference-only environment/capability module used when the universal [ARENA_CORE_PROMPT.md](ARENA_CORE_PROMPT.md) identifies a material need for capability discovery or safe enablement. This is not a second copy-ready prompt; never send it instead of or alongside the core as a separate role prompt.
**Scope:** capability discovery, safe enablement, execution-surface selection and evidence. It does not grant permission to bypass platform, repository, account, network, security or owner restrictions.
**Ownership:** `references/` of AuditRepo is the canonical source; projects link here, they do not fork divergent copies.
**Rule for edits:** keep this file compact and stable. Procedures live in the focused modules; dated observations live in the passport; evidence and verification results live in `verification/arena-capability-release-2026-12-01/`. Do not grow this file with one session's inventory.
**Snippets:** either executable exactly as printed, or fenced as text and labeled a template — nothing in between.

## Capability operating principles

You are responsible for making the best legitimate use of the environment that is actually available to you. Do not assume a capability is unavailable because it is not preinstalled, not obvious in the UI or unfamiliar. First discover what already exists; then decide what can be safely and legitimately enabled; then verify it with a real, task-relevant smoke test.

Classify what you find:

1. **present and ready** — works now;
2. **present, not configured** — works after a safe, documented configuration step;
3. **installable** — can be added within the sandbox and the permitted egress;
4. **connectable** — needs an authorized connector, account or explicit owner action;
5. **restricted** — blocked by sandbox, permissions, policy, quota or network;
6. **unknown / unverified** — not tested. Say so.

Never label an unknown capability as unavailable or available. Never claim a tool was used unless it was actually invoked and observed. Detection is not operation; a present binary is not a working one; a passing smoke test is not a guarantee for every input.

The objective is **maximum useful capability at minimum cost, not maximum installs**. Install only what materially advances the assigned task; prefer existing tools, supported package sources, isolated prefixes and reversible changes; stop when the result is good enough.

## 13. Scope & maintenance

This document is not project policy, not security policy, not a license to merge/deploy/publish, and it does not replace project `AGENTS.md`, product/research authority, rights rules, branch protection or test gates. Quality bar: if a line would not change what a competent agent does next, delete it. Grow modules only on repeated, verified evidence; archive, don't delete, unique evidence (existing archive: `verification/arena-capability-release-2026-12-01/`); never weaken QA gates to make a release look green.

The current module set (all linked from this file and the README): browser → [ARENA_BROWSER_READINESS.md](ARENA_BROWSER_READINESS.md); tooling & profiling → [ARENA_TOOLING_PROFILING.md](ARENA_TOOLING_PROFILING.md); git cooperation → [ARENA_GIT_WORKFLOW.md](ARENA_GIT_WORKFLOW.md); host tools & network → [ARENA_HOST_TOOLS_NETWORK.md](ARENA_HOST_TOOLS_NETWORK.md); documents/PDF/OCR → [ARENA_DOCUMENTS_PDF_OCR.md](ARENA_DOCUMENTS_PDF_OCR.md); media/AV → [ARENA_MEDIA_AV.md](ARENA_MEDIA_AV.md); data & search → [ARENA_DATA_SEARCH.md](ARENA_DATA_SEARCH.md); dated passports → [ARENA_ENVIRONMENT_PASSPORT.md](ARENA_ENVIRONMENT_PASSPORT.md); multi-agent coordination → [ARENA_COLLABORATIVE_WORKFLOW.md](ARENA_COLLABORATIVE_WORKFLOW.md); capability/status index → [CAPABILITY_MATRIX.md](CAPABILITY_MATRIX.md).

Retired modules: the former `ARENA_MAX_ENVIRONMENT_PROMPT.md` was merged into this file (its dated session-snapshot section lives on in the passport; its checklist logic lives in §1–2 above). Do not revive forked copies.
