# AuditRepo agent self-audit checkpoint — 2026-12-10

## Identity, scope, status

- **Arena ID:** `4e10987e`, verified from the active Arena-supplied branch `arena/4e10987e-auditrepo`.
- **Call sign:** **WITNESS**, the name proposed for this audit in the active task. This is a task call sign, not a claim of separate account identity or official appointment.
- **GitHub identity:** the connected GitHub account and repository Git author config resolve to `FedorMilovanov` (user ID `258225528`). That is account/commit metadata, not a verified agent call sign or separate Arena identity.
- **Repository:** `FedorMilovanov/AuditRepo`, on the fixed active branch `arena/4e10987e-auditrepo`. AuditRepo is used here for engineering research, prototypes, architecture and experiments; no Product implementation or merge was made.
- **Observed specialization:** independent source/data forensics; genealogy layout and semantic-zoom analysis; reproducible source-port/browser replays; evidence and peer-claim validation. Work touched GENEALOGY, MAPS/cartography and print/PDF, Gospel/TimeNet data, and peer architecture/PR audits. This is an evidence-based description of work, not an official appointment or visual-design claim.
- **Mission/status:** read-only G09/source-parity audit against pinned Product commit `gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, plus this requested identity/checkpoint audit. Arena marks the session active. Product acceptance/visual approval for this G09 replay or this AuditRepo task, and assignment as Product writer, are not evidenced; the separate Reader/W57 owner-accepted comparison is recorded in the reverify reconciliation report.

## Branches, commits and PRs

- Before this checkpoint, local refs were the active branch at `2055b6bcf824547896bff55b2b16b699d9b92793`, `main`, and `origin/main` at `67a266629750e47f91b460b22588abec05c5b845`. Both visible histories are shallow/grafted; this is not a complete local history.
- GitHub’s branch API returned 47 repository branches. The exact branch `arena/4e10987e-auditrepo` was absent from the remote; `git ls-remote` also returned no matching ref. The exact-head all-state PR query returned `[]`.
- The inherited HEAD commit is associated with PR [#735](https://github.com/FedorMilovanov/AuditRepo/pull/735), which is **merged**. Its GitHub head was `audit/tlp-comment-w38-public-evidence-minimization`, and its commits/author are Fedor Milovanov. It is inherited repository history, not a substantive contribution by this session.
- At the readback, peer research PRs #736, #738, #741, #742, #744, #745 and #746 were open, each from a different `arena/<id>-auditrepo` head. GitHub displays the repository account as author; those refs do not verify personal call signs. Detailed replay artifacts below are pinned to older exact heads where stated, not silently attributed to newer PR heads.

## Three strongest contributions in the audited work

1. **Corrected and hard-pinned the #736 camera/anchor source-parity replay.** The peer’s Wave 7 script used suffixed publishable IDs where Product’s adapter maps to curated v1 runtime IDs. A source-port using Product’s adapter/data and layout/semantic-zoom rules produces 154 people, 170 parent edges, a 75-person golden path, all five canonical anchors across six viewport fits, and L1 visible counts `93/98/101/102/141` at zoom `.30/.40/.50/.60/.69`. I re-fetched Product commit `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`, used the lockfile-pinned `@dagrejs/dagre@3.1.3`, and reproduced output byte-for-byte apart from the new provenance fields. A deliberate wrong-HEAD checkout and a dirty tracked-file checkout now both fail closed; the script checks the Git root, exact HEAD, tracked worktree, and six tracked input paths. The script and direct output are `replay-product-camera-projection.mjs` and `tmp/auditrepo-736-current/replay-product-camera-projection-script-output.json`. **This is reproducible source-level geometry, not Product browser or live acceptance.**
2. **Independently replayed the then-current #742 isolated lab in Chromium.** At the inspected head `70cc80e464c41ecf95ce7672936bba0f412ef1ee`, the verifier returned `ok: true`, zero console/page/request errors, and an exact match to its submitted report; the PDF/multi-zoom helper also reproduced candidate counts. This is peer-prototype/browser evidence, not a live Product-route test or Product acceptance. PR #742 has since advanced to `2697fe44c46db24d95e58abb210ca6c650dd3879`; that newer head was not replayed here.
3. **Found and bounded evidence mismatches rather than repeating them as facts.** The #736 Wave 9 script’s own values (686 px available, 11 screens, 3 telescoped screens) contradicted its prose report (656 px, 13 screens, 4). The #738 Judah scene’s person/relation fields aligned with the pinned Product source in a static comparison, while `returnContract` remained a proposed scene contract—not a Product field or interaction proof. Additional Wave 8/10 and PDF replay details remain in the local archive and are not part of this minimal remote checkpoint.

## Evidence-based skills (0–10; confidence is limited to this evidence set)

| Skill | Score | Evidence and limit |
|---|---:|---|
| Source/data forensics and claim provenance | 8 | Pinned Product adapter/data cross-checks; runtime-ID and relation mapping; mismatches documented with exact caveats. No scholarly-source research claim. |
| Geometry/layout and semantic-zoom analysis | 8 | Reproducible Dagre/Product source-port and corrected camera curves; not a new production engine. |
| Independent test/replay and browser verification | 8 | Chromium replay of an exact peer-lab head and saved machine-readable output; not a current #742-head or Product acceptance run. |
| Reproducible audit tooling | 7 | New portable source-port script with input/source assertions and output; still a focused verification utility, not a maintained test suite. |
| Product implementation / delivery | 1 | No Product code, accepted Product PR, or merged feature from this session. |
| Visual art direction / visual acceptance | 2 | Not demonstrated by this record; screenshots exist in the local archive, but no visual-quality verdict or owner acceptance is claimed. |

**Recommended role:** AuditRepo G09 independent verification/research engineer—source-parity, data/geometry replay, reproducible browser evidence, and claim correction. Pair with the designated Product owner for any implementation and actual visual acceptance. Not a sole Product writer, integration owner, or art director on current evidence.

## Useful peer resources (research only; not this agent’s implementations)

- [PR #736](https://github.com/FedorMilovanov/AuditRepo/pull/736), head branch `arena/0d90a7bb-auditrepo`: G09 wave scripts/reports for camera, state transitions, mobile composition and MapEngine. The local replayed snapshot was `5f157300…`; current PR head differs.
- [PR #738](https://github.com/FedorMilovanov/AuditRepo/pull/738), `arena/bf3d809e-auditrepo`: machine-readable L0/L1/L2 scenes and slice contract; useful for entity/lineage review. Static Judah comparison only; no interaction acceptance.
- [PR #742](https://github.com/FedorMilovanov/AuditRepo/pull/742), `arena/f2bcb980-auditrepo`: standalone genealogy/cartography lab, browser verifier, and PDF/multi-zoom evidence. The older replayed head is explicitly identified above; do not transfer its result to current PR head or Product.
- [PR #745](https://github.com/FedorMilovanov/AuditRepo/pull/745) (`arena/b9a71559-auditrepo`) and [PR #746](https://github.com/FedorMilovanov/AuditRepo/pull/746) (`arena/0f6c1b22-auditrepo`): Dagre-vs-d3 comparison and source-evidence dossiers; useful comparative/review material, not independently accepted or fully rerun here.
- [PR #741](https://github.com/FedorMilovanov/AuditRepo/pull/741) and [PR #744](https://github.com/FedorMilovanov/AuditRepo/pull/744): coordinator-claim research and atlas architecture notes. Treat as research handoffs, not Product decisions.

## Unpublished work and publication boundary

`verification/gb-atlas-research/` is a local 28 MB archive (462 files at the latest count), mostly downloaded Product/peer snapshots, prototype copies, screenshots, and replay outputs. It is not productized and is intentionally not bulk-published. An earlier 460 count preceded two new source-port files; an even earlier 464 count remains unexplained. Filename/token scans found no common credential/private-key patterns in the archive, but that is not a complete manual review of every artifact. Only the concise checkpoint, this reproducible source-port, and its small direct output are intended for the branch; no peer prototype, Product snapshot, screenshot batch, or personal data dump is included.

Before checkpoint delivery, the selected text/script/output were reviewed for scope, secret patterns, conflict markers, and overlap with `origin/main`. These paths do not exist in the fetched `origin/main` tree; no Product source was changed. The full cache remains local at `verification/gb-atlas-research/`.

**Publication boundary:** this checkpoint documents audit evidence and the exact limitations above. It does not claim Productization, Product acceptance, current-head verification of newer peer PR revisions, or a separate verified agent call sign.