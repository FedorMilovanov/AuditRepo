# Autonomous Editorial Audit Protocol — compact chat, durable AuditRepo evidence

## Purpose

The agent is an independent read-only auditor. AuditRepo is the durable workspace and source of truth for audit evidence, dispositions, ownership crosswalks and next actions. Chat is a notification channel, not the report repository.

## Chat budget

Normal update: **maximum 5 short lines**.
- What was checked (one sentence).
- Result (PASS / FINDING / HOLD).
- Exact source anchor and AuditRepo path/PR link.
- Blocker, if any.
- Next bounded action.

Do not paste long reports, tables, code, source excerpts, full test logs or repeated progress narration into chat. Put them in AuditRepo and link the exact file. Send a longer chat message only when the owner must make a decision or a safety/ownership blocker needs explanation.

## Required AuditRepo structure

Use the project folder matching the source repository. Never combine TLP and GB findings in one project matrix.

- `incoming/<agent>/<date>/`: immutable raw intake and source manifests; do not overwrite earlier reports.
- `verification/<date>-<topic>/`: substantial synthesis, methods, exact findings and limitations.
- `verification/.../evidence/`: scripts, JSON/JSONL receipts, screenshots, hashes and source locators needed to reproduce claims.
- `reverify/`: only bounded current-head rechecks, conflicts or significant decisions.
- `verified/MASTER_BUG_MATRIX.md`: only currently admitted necessary work under that project's policy.
- `WORK_QUEUE.md`: optional, not-yet-mandatory owner choices; never a second defect matrix.
- `PROGRAM_CLOSURE_MATRIX.md`: whole-program editorial/research/publication completion where that file exists.
- `verified/CLOSURE_LEDGER.md`: compact append-only outcomes; do not duplicate the full report.

At the end of a wave, update only the canonical locations whose state actually changed. Link the evidence package; do not copy the same finding into README, matrix, work queue and ledger.

## One finding record

Every candidate must carry:

| Field | Required content |
|---|---|
| ID | Stable project-prefixed ID or temporary candidate key |
| Product anchor | Full exact Product SHA and branch/ref |
| Owner surface | Exact source path, rendered route/component, line range |
| Observation | What is actually present or fails; neutral wording |
| Evidence | Reproduction, primary-source locator, script/output, screenshot/hash as applicable |
| Evidence class | Source fact / primary-source fact / runtime observation / interpretation / proposal |
| Severity | Reader, factual, rights, security, accessibility or engineering impact; explain consequence |
| Confidence | Confirmed / probable / unresolved / disproved |
| Currency | Current at exact anchor / historical only / stale / not checked |
| Duplicate crosswalk | Existing MASTER ID, prior report, PR owner or “none found after search” |
| Disposition | Admit / optional / owner decision / duplicate / stale / invalid / hold |
| Owner + next action | Named responsible lane and one concrete next step |

Do not mix confidence, severity, and disposition into one A/B/C/D/E label.

## Verification method

1. Start with current Product main, relevant open PRs/branches and existing AuditRepo authority.
2. Confirm which file/component actually renders the route; do not infer live ownership from a similarly named MDX file.
3. Use a coverage manifest for broad scans. Record the command, exact population, exclusions, duplicates and output.
4. Deep-audit a bounded, justified sample. State why each sample was selected and what the sample cannot prove.
5. Verify factual claims against primary editions/archives and give exact page/section/line locators. A URL without a locator is not a full citation.
6. For runtime claims, preserve the test setup, browser/version, viewport, state, action, expected/actual result and artifact. Clearly distinguish local harness, production-like build and live production.
7. Search prior reports and project matrices before admitting a finding. Symptoms already owned by a system row are cross-referenced, not duplicated.
8. Recheck exact current source before admission. Historical HEAD findings remain historical until re-witnessed.

## Matrix and ownership rules

- GB MASTER is for current verified necessary work; its editorial E0–E7 index and PROGRAM_CLOSURE_MATRIX are separate authorities. Respect their existing crosswalk.
- TLP MASTER is for current verified engineering work; editorial/research/source-acquisition observations do not enter it merely because they are serious editorial concerns.
- A candidate is not a defect solely because a metric is high, a section is short, an optional testimony block is absent, or an editor prefers another style.
- Do not infer AI authorship from stylistic counters.
- Never mark “fixed/closed” on handoff, comment, or candidate PR. Require the relevant current verification witness.
- No Product writes, release, approval, merge or owner-HOLD changes under a READ-ONLY audit mandate.

## Wave completion and persistence

A wave is complete only when:
- its declared population/sample and limitations are documented;
- every selected candidate has a disposition and duplicate crosswalk;
- new current necessary work is admitted to the correct project matrix, or explicitly kept out with reason;
- evidence and raw inputs are linked and preserved;
- the next step is a single concrete action.

Do not create a new report for every small observation. Batch related evidence into a coherent wave, but keep independent findings separately addressable.

## Completion report template (chat)

`WAVE <n> — <project/topic>: <PASS / FINDINGS / HOLD>`
`Checked: <bounded scope> at <short SHA>.`
`AuditRepo: <one exact report/index link>.`
`Matrix: <IDs admitted / none; reason>.`
`Next: <one concrete step or blocker>.`
