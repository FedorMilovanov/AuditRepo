# Cleanup / Retention Policy

AuditRepo must preserve useful evidence **without keeping solved work in the active matrix**.

## Principle

```text
Keep raw evidence.
Verify what is genuinely needed.
Keep only current necessary work in MASTER.
Retire solved/stale/superseded work immediately.
Keep legacy searchable, but never treat it as backlog.
```

## Folder roles

### `incoming/`

Raw reports/artifacts and anchor-specific provenance. Do not silently rewrite another agent's intake.

### `working/`

Temporary clustering, triage and wave drafts. Remove or retire when superseded.

### `verification/`

Package/current verification, conflicts, system decisions and other evidence worth keeping as a distinct engineering record.

### `reverify/`

Significant current applicability checks. Use when a historical claim needs to be proven again before work/disposition; do not mirror every Product commit.

### `repairs/`

Owner-selected implementation plans and repair summaries for selected repair lanes. Implementation code lives in the Product repository; curated evidence stays in `incoming/`, while bulk originals follow the evidence-storage rule below.

### `verified/`

Contains the **single active MASTER**, system context and other current guidance. It must not accumulate giant closed sections.

### `legacy/`

Retirement/reference area for solved, stale, duplicate, absorbed, invalid, accepted/not-planned and superseded material.

Legacy is intentionally retained. If a regression or dispute appears, agents can inspect it. But legacy is **never an active queue**, and any revived item must be re-verified against current Product before returning to MASTER.

### `archive/`

Older historical collections/packages that are not current guidance.

## MASTER cleanup rule

At the end of every verification/repair wave:

1. remove `fixed`, `absorbed`, `duplicate`, `stale`, `invalid`, `accepted`, `not-worth-fixing` and superseded rows from MASTER;
2. collapse multiple historical symptoms into one current `SYS-*` row when they share a root;
3. move useful but non-mandatory performance/refactor/polish ideas to `WORK_QUEUE.md`;
4. preserve only useful retirement mapping/context in `legacy/`;
5. rely on Git/evidence for full-fidelity history rather than copying all old rows forward.

MASTER is successful when it answers: **what verified work does the project actually need now?**

## Necessary improvements

Active work is not limited to bugs. A verified improvement/implementation may remain in MASTER when evidence shows it is genuinely needed to:

- complete a required capability;
- eliminate a current class of risk;
- replace an unsafe/fragmented owner;
- complete a migration/retirement;
- satisfy an explicit Product requirement.

Speculative refactoring, unmeasured performance ideas and taste-only polish do not belong in MASTER until verification proves necessity.

## Evidence retention

Raw evidence is retained even when the conclusion is later rejected. Retention does not require committing the raw bytes to Git. High-value verification/reverify material is retained. Retirement notes should be compact but should give enough information to recover why a row left MASTER.

Do not delete old legacy merely to make the repository visually smaller. The size target applies to the **active working surface**, not to the ability to investigate history.

### Evidence storage — minimum necessary in Git

This rule applies to all agents and project repositories participating in AuditRepo work. Keep bulk primary evidence (ZIP archives, API exports, dumps, full transcripts, raw logs, repeated captures and execution journals) in the authorized canonical local or private evidence store by default, not in GitHub. Do not copy entire datasets merely to prove that an audit occurred. In Git retain the compact finding, relevant exact anchors, necessary redacted excerpts, verification outcome, and a recoverable evidence reference with integrity information when material. Keep the original in its authorized retention location.

Commit a selected primary artifact only when it is materially necessary for independent reproduction, comparison, or a required engineering/visual witness and a compact representation or authorized existing reference is inadequate. The existing artifact admission contract still applies. A sidecar, small byte size, or passing CI is not evidence that publication is necessary or permitted. Review confidentiality, rights and intended audience before admission; sensitive material must stay in authorized non-public storage, and public evidence must meet [SECURITY.md](SECURITY.md). Do not upload secrets, personal datasets or unnecessary operator metadata to public Git. Required visual/source evidence is not waived; store or share it on an appropriate authorized surface.

No new registry, per-file approval ritual, or blanket cleanup of historical evidence is required. Preserve unique originals and existing ownership. Moving a tracked artifact out of the current tree requires a verified retained copy and an accurate evidence reference. Removing a file from current Git does not erase historical exposure; rewriting shared history or deleting other agents' evidence requires separate coordinated authorization.

### Artifact admission

Historical binary evidence is not retroactively rejected merely because a newer storage rule exists. New or modified artifacts must satisfy the changed-path admission gate:

- do not add a byte-identical copy of an already tracked binary/archive artifact; link the existing owner instead;
- artifact paths must not contain whitespace;
- every archive (`zip`, `tar`, `tgz`, `gz`, `7z`) and every artifact larger than 2 MiB needs an adjacent `<filename>.artifact.json` sidecar;
- the sidecar binds schema version, repository-relative path, SHA-256, byte size, purpose, provenance and retention reason;
- generated build output, dependencies, transient logs and browser downloads remain outside Git unless they are deliberately selected evidence and pass this contract.

The gate is prospective. Historical deduplication requires proof that every removed container/file is byte-identically represented by a retained owner; never replace evidence with a vague summary.

## Event-driven re-verification

Recheck when there is a material reason:

- selected work is about to be implemented;
- an evidence-critical owner changed;
- a newer browser/build/source witness contradicts the old claim;
- a system fix may have absorbed it;
- a high-risk security/rights/release/data decision is being made.

Global Product HEAD movement, time passing, or unrelated branches changing are not enough by themselves.

## Branch retention

Periodically inspect AuditRepo branches/closed PRs:

- integrate unique useful material into main/evidence when appropriate;
- delete proven-obsolete working refs;
- retain intentional `archive/*` refs only when they preserve real forensic authority not safely reducible to normal files/history;
- do not optimize branch count at the cost of losing important evidence.

## Never do this

- never keep thousands of solved rows in MASTER for historical completeness;
- never silently delete raw evidence;
- never treat legacy as a current task list;
- never revive a legacy row without a current applicability check;
- never maintain two competing active matrices;
- never duplicate one volatile fact across several current-authority files;
- never create a documentation/control-plane transaction larger than the problem itself.
