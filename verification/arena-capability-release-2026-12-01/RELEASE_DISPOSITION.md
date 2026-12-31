# Release disposition — what the four researchers contributed and what survives the merge

**Status:** release archive, 2026-12-01. Evidence pointers are PR #602 conversation comments (`issuecomment-…` anchors on `https://github.com/FedorMilovanov/AuditRepo/pull/602`). Session IDs (`arena/26289036`, `arena/967f7633`, `arena/315d5fd7`, `arena/9bb850b5`) are comment identities, not branches.

## Post-merge status update — 2026-12-01

This dated update supersedes live-state wording below that described the pre-merge candidate and open release gates. Historical disposition and provenance are retained; the entries below state what was established after publication.

- **PR #602 is merged** via the normal protected route. Final PR head: `afab568363db36492ffabc166b56ef827fffbf0e` on `docs/arena-browser-readiness`; merge commit: `92f3cb514f3279810bd4d0fb0f0f0541e1790763`; merged at `2026-12-01T13:35:04Z`. `validate` and `preflight` passed on that exact head.
- **Post-merge Deep Audit:** run `46663560856` failed at 14:06Z with two unexplained remote refs ([owner erratum](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7313898415)); rerun `46668167654` at 14:30Z succeeded on the same merge SHA, including both `repository-history-forensic` and `matrix-evidence-coverage`. The workflow invokes the forensic audit in strict mode; a successful job means its required strict summary counts were zero. Preserve the failed run as history but report the later strict audit as PASS. Run: [46668167654](https://github.com/FedorMilovanov/AuditRepo/actions/runs/46668167654).
- **Forensic reconciliation of the two refs:** GitHub compare confirms `53afbf70891ebc991f710735d8227305d0a72072` is the merge-base/ancestor of the final merge commit (`ahead_by=8`, `behind_by=0`), so the former `arena/9bb850b5-auditrepo` branch is absent but its candidate history is preserved in `main`. The `fda2ede7` commit is preserved at exact SHA by `archive/forensic-arena-fda2ede7-auditrepo-2026-12-01` (`9f6c92f409e32b8af095b139f371dd789bde4974`); that addendum remains separate and was not folded into PR #602.
- **Final-scope review evidence:** `5b95d910` posted `APPROVED` for architecture/technical review at [#7301402836](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7301402836), and `96cb2e09` posted `APPROVED` for forensic/evidence at [#7301403760](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7301403760), both pinned to the final head. `7a9ce775` separately approved the browser bootstrap safeguard at [#7312753380](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7312753380). `68589004` gave no verdict and was not counted. These are explicit PR-comment approvals; GitHub's formal `latestReviews` remains empty.
- **`google_drive/` and `reports/`:** absent from the inspected release tree and excluded from this release. The README leaves their scope pending owner decision. Do not claim a current validator failure when the directories are absent; the validator guard applies if such unapproved root directories are introduced.
- **Unrecovered research artifacts:** the closure still records three session-26289036 artifacts as `NOT RECOVERED`. No replacement is fabricated. The closure does not explicitly state a waiver; preserve that fact and do not infer one.
- **Non-blocking browser documentation note:** the command near the `JOB_TMPDIR` guidance says to reuse that directory but does not export `TMPDIR` itself. A bounded review found that a fresh-shell invocation can fall back to shared `/tmp/chromium`; prefixing the command with `TMPDIR="$JOB_TMPDIR"` is a narrow future documentation fix. The reviewer classified it as low severity and non-blocking for the merged release ([#7312753380](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7312753380)).

## Taxonomy used here

- **PRESERVED_AS_MODULE** — normative procedure moved into one of the release modules.
- **PRESERVED_AS_MATRIX_ROW** — a single claim row in `references/CAPABILITY_MATRIX.md` (with its limits and evidence anchor).
- **PRESERVED_AS_NEGATIVE** — a verified "does not work here" retained so nobody retries blindly.
- **CORRECTED** — a researcher claim was overbroad/wrong; corrected wording carried forward; original never propagated.
- **DEMOTED** — kept in archive only; not in the master, not a binding instruction.
- **DROPPED** — duplicate or stale; nothing unique lost.

## Per-session disposition

### `arena/26289036` — TLS matrix, ceilings, crash/priority traps

- TLS through the egress proxy: Node `UNABLE_TO_VERIFY_LEAF_SIGNATURE` by default → process-start `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt` or `node --use-system-ca` → GitHub 200; curl/git/gh/python fine on system CA; never pin/copy proxy CA; Chromium needs the fresh per-user NSS DB + proxy CA (two-session reproduced finding), reviewed-not-default. → `ARENA_HOST_TOOLS_NETWORK.md` §2, matrix §6; preserved. #6585559, #6692095, #6634145, #6738598, #9411967
- cgroup v2 ceiling `memory.max` ≈ 3,997,061,120 (~4.0 GB, not a machine size); exceed → SIGKILL, no Python exception; `cpu.max`=`max`; `nofile` 1024/524288 raisable in-process; 255-char path component; core dumps 0; PCI/USB/I2C sysfs absent (≠ proof of device absence). → matrix §5, `ARENA_AGENT_MASTER_PROMPT.md` §10; preserved. #9720580
- Child-process/pipe trap: default pipe backpressure / `maxBuffer` masqueraded as tool failure. → matrix §5 ("Pipe backpressure"); preserved. #9121627
- Independent verifications/counters taken from their comments: DuckDB PyPI wheel "does work" (earlier "DuckDB-Wasm dead" framing), pandoc-wasm DOCX, `@ffmpeg-installer` vs imageio ffmpeg asymmetry, `better-sqlite3` FTS5/`bm25()`. → modules + matrix; preserved (corrected form). #8867989, #8935499, #8938589, #9155462

### `arena/967f7633` — host vs sandbox, browser/CDP, ImageMagick/ldconfig, persistence

- Host read surface (search/fetch/image tools) vs sandbox egress are different surfaces; host reads never prove sandbox reachability or integration; host file tools write into CWD untracked; `git add -A` hazard; connector rights are per operation (list/read/download OK, upload 403; `upload_file` bridge UNTESTED-for-writes); destructive asymmetry of `trash_file`/`delete_file`/`make_private`. → `ARENA_HOST_TOOLS_NETWORK.md` §1, §3, master §3; preserved. #6585559, #6619206, #6628711
- CDP over `newCDPSession` (AX tree, `Performance.getMetrics`, CPU/network throttling) and the AL2023-libs + `--no-sandbox` bootstrap constraints (the `libnspr4.so` trap), all subject to isolated `TMPDIR` per run. → `ARENA_BROWSER_READINESS.md`, matrix §1, §5–6; preserved with pinned-153 primary. #6585559, #6642922, #6787305
- `/sbin/ldconfig -p` usable non-root at fixed path; `/sbin` off PATH; `ldd` exit 0 printed-`not found` trap (grep output, not exit code). → master §2.4–2.5; preserved. #6642922
- Mid-thread instance recreation observed: `/tmp`, `~/.npm`, `~/.cache`, `~/.local` wiped; workspace persisted incl. untracked files; CA rotated per instance. → `ARENA_ENVIRONMENT_PASSPORT.md`, `ARENA_HOST_TOOLS_NETWORK.md` §5; preserved as SESSION-SPECIFIC with "recheck" caveat stated. #8117782, #8132817, see passport
- Downgraded per review: D4/D8/D10-class "impossible" rows (GPU/pandas/emoji/WebGPU/speech) narrowed; Chromium 158 accepted as second known-good (not a blanket replacement for 153); "headful impossible" → NOT_ESTABLISHED. #7064163, #7073326, #8362843, #6769729, #6787305, #9729321, #9085324, #9720580
- Speech synthesis (espeak-ng → WAV 56,430 B RIFF 22050 Hz; IPA en/ru) verified; recognition stays blocked by model-weight reachability. → `ARENA_MEDIA_AV.md` §2, matrix §3; preserved. #9082773, #9131555

### `arena/315d5fd7` — Node TLS details, external-link errata, sweep corrections

- Node TLS default vs `NODE_EXTRA_CA_CERTS` / `--use-system-ca` split (see `26289036`); the "pin/copy proxy CA" anti-pattern explicitly rejected. → `ARENA_HOST_TOOLS_NETWORK.md` §2; preserved. #692095, #9239180
- External source-link accounting errata: "135 URLs / 134 links" arithmetic consolidated; tesseract.js version pin corrected (v5 → v7.0.0); DuckDB native wheel vs DuckDB-Wasm distinction restated for the record. → matrix §2, §4; preserved (corrected form). [#9649677](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299649677), [#8938589](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298938589)
- Unicode-search semantics (`LIKE` ≠ FTS5) recorded; named FTS5 external-content rebuild ordering. → `ARENA_DATA_SEARCH.md` §2; preserved. #8946459, #8671661, #8750273

### `arena/9bb850b5` — integration, FIELD_MANUAL/matrix registry, browser readiness

- Integration of the above into a coherent candidate (`ecca7c1…53afbf7`): browser readiness procedure, AL2023 library archive handling, pinned-fallback browser strategy, git workflow module. → `ARENA_BROWSER_READINESS.md`, `ARENA_GIT_WORKFLOW.md`; preserved. #8246921, #8314849, #8246921, #8314849, #9411967
- The "registry of capabilities" concept (what later became the matrix/passport split): evidence registry posted into the thread rather than forked files. → `CAPABILITY_MATRIX.md` (claims index); `ARENA_ENVIRONMENT_PASSPORT.md` (dated records); preserved by re-implementation, with corrected taxonomy (VERIFIED/SESSION-SPECIFIC/PARTIALLY_VERIFIED/NOT_REPRODUCIBLE/UNTESTED/BLOCKED). #8826121, #8935499, #9343727
- Gold sweep findings independently replayed before entering the docs: recordVideo npm-shim path (VP9 webm decoded), agent-browser `record` with current ffmpeg (imageio 9.0.2 OK; 2018 `@ffmpeg-installer` fails at stop), tagged-PDF/outline as two separate checks, black-overlay ≠ redaction, `force:true` false-green, route()/redirect blind spot, OPFS `storageState({opfs:true})`, SW bypass of `page.route`, download lifecycle (context close deletes transient path; `acceptDownloads:false` → `failure()` = instruction), node:test coverage false-green both directions, WAL/backup `Connection.backup` procedure, `immutable=1` stale-read vs `mode=ro`. → modules + matrix; preserved. [#9736124](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299736124), [#9769738](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299769738), [#8978434](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298978434), [#9009793](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299009793), [#9016014](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299016014), [#8761547](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298761547), [#8848697](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298848697), [#8246921](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298246921), [#8314849](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298314849), [#9222324](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299222324), [#8298583](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7298298583), [#9700027](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299700027)

## Removed / not carried forward (and why)

- `FIELD_MANUAL.md`, 18 appendix dossiers, `FINAL_REPORT.md` (39-finding inventory): session-9bb850b5 working files; not in PR; per the release architecture, evidence lives in PR #602 comments + this archive; not merged as mandatory reading. Unique reproducible discoveries were carried into the modules/matrix above.
- `ARENA_MAX_ENVIRONMENT_PROMPT.md` (the former de-facto master): fully merged into [`references/ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) (its checklist → §1–2; host-tools policy → §3; source whitelist/gates → §4–5; security → §9; evidence/receipt → §10; prompt-authoring → §12; module set → §13). Its §16 dated session snapshot lives in the passport. File deleted.
- Overbroad "impossible" matrix rows (GPU/pandas/numpy/emoji/WebGPU/speech per #9729321, #9085324, #7073326): narrowed to tested-configuration states; never propagated as universal.
- Pixelmatch 10.54 %: fixture-bound; recorded as meaningless for product decisions.
- Round-21 static "hidden-focusable" validator lead: retained as validator lead only; dynamic replay contradicted it (#9155462 → #9192941 → #9414522).
- `google_drive/`, `reports/`: not part of this release; untouched; still fail `validate_audit_repo.py` by design (owner pending).
- Candidate commits `4b11e07`, `22ea94c`, `53afbf70` (and predecessors `8057e4a`, `229ecab`, `bc98669`, `987ae32`): NOT part of PR #602's branch; remain on `arena/0cf355aa-auditrepo` pending owner push authorization; not merged/deployed.

## Open owner decisions (unchanged by this release)

1. Push authorization for the candidate branch ("ПОКА НЕ ПУШ" still in effect).
2. Treatment of `google_drive/` and `reports/` (allowlist vs remove; validator currently FAILs by design).
3. Commit vs thread-only status for the registry-adjacent docs that live only in comments.
4. Whether to merge PR #602 to `main` (needs explicit approval + two critical-part reviews).

## Pre-existing research artifacts — explicit disposition (forensic review RF-F1, 2026-12-01)

Handoff instruction (PR #602 comment [7299855021](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299855021), §"Сохранить четыре исходных изменения"): preserve four pre-existing research outputs from the session-26289036 workspace. Their disposition in THIS release line is stated item-by-item; nothing was silently absorbed, renamed or dropped:

1. `M SANDBOX-ENV-2026-06-21.md` — pre-existing tracked repo file (root; last commit `ddf48828` on `main`), carrying an uncommitted **local modification** in session 26289036's workspace. **Not present in this workspace as modified** (this tree holds the pristine `ddf48828` version); not part of the Arena readiness scope; not included in the release. The modified version exists (if anywhere) only in session 26289036's local checkout — `arena/26289036-auditrepo` is **absent on origin** (verified `git ls-remote` 2026-12-01). Recovery attempts (2026-12-01, bounded read-only): local workspace `find` — absent; `git ls-tree` over all local and remote refs — absent; Google Drive (owner-provided storage): `name contains 'ARENA_SANDBOX_FIELD_NOTES'`, `'arena_chromium_frame_recorder'`, `'arena_chromium_temp_trust'`, `'SANDBOX-ENV'`, and `fullText contains 'arena_chromium_frame_recorder'` — **0 files each** (`incomplete_search: false`). **NOT RECOVERED.** No replacements were fabricated. If the owner can supply these files or restore the 26289036 session workspace, inclusion can be handled in a separate, explicitly authorized pass.
2. `?? references/ARENA_SANDBOX_FIELD_NOTES_2026-11.md` — untracked in session 26289036's workspace only. **Absent in this workspace; absent in the PR head and `main` (verified via `git ls-tree`).** Only evidence of its existence is the handoff line above; no branch or remote I can read carries it. Disposition: NOT preserved in this release; if owner judges it release-relevant, an explicit instruction is required (it was explicitly marked "ничего не включать в итог автоматически без ревью и решения владельца" even in handoff).
3. `?? scripts/arena_chromium_frame_recorder.mjs` — same status as (2): absent everywhere except the handoff line. Disposition: NOT preserved; owner decision required; not recreated (no fabrication).
4. `?? scripts/arena_chromium_temp_trust.py` — same status as (2). Disposition: NOT preserved; owner decision required; not recreated.

**Material risk recorded:** these four exist (if at all) on a single local checkout whose branch was never published. If that checkout is gone, the artifacts are lost with no recovery path from this repository. This is the largest open risk of proceeding with closure without owner action. Owner options: (a) keep them out of scope formally (release will note the loss/waiver verbatim), (b) supply the files, (c) restore the 26289036 workspace and let the integrator disposition them in a separate, explicitly authorized pass. **Not done unilaterally.**

**Cross-line provenance (preserved, not adopted).** A separate session published a verified-addendum on PR #602 ([7300919647](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300919647), branch `arena/fda2ede7-auditrepo` @ `f7550396`, unpublished): Chromium-HTTPS through the proxy with disposable NSS DB + ctypes (U1), `--ignore-certificate-errors-spki-list` negative result (U2), IndexedDB vs OPFS `storageState` distinction (U6), fonts/tofu observation (U9), `@ffmpeg/ffmpeg@0.12.15` + local `.core` loopback-only WASM path (U11), 42-item negative-results list, and a claim that `ARENA_MAX_ENVIRONMENT_PROMPT.md` remains the authoritative base prompt. This content is preserved as a thread reference only: not adopted in this release (this release merged the MAX prompt into `ARENA_AGENT_MASTER_PROMPT.md` per the target architecture), not deleted, not edited. Folding any of U1–U14 in requires an owner decision and a separate reviewed diff.

### Provenance / delivery route (O-F4)

The candidate revision exists **only** in the integrator workspace (local branch `arena/0cf355aa-auditrepo`); SHA identity cannot be verified externally while unpublished. Authorized export routes, in preference order: owner fast-forward push of `arena/0cf355aa-auditrepo` (or of the final SHA to `docs/arena-browser-readiness`); or a signed bundle/patch supplied to the owner out-of-band. Neither is authorized by any reviewer; push remains blocked pending explicit owner decision after acceptance criteria are met.

## Count wording corrections (O-F1 / O-F2)

- Where any earlier text in this archive said "90 anchors verified": the live-thread measurement (seat 96cb2e09, 2026-12-01T04:2xZ) is **93 unique `issuecomment-*` ids cited thread-wide, all resolving**; inside the 172-comment snapshot — 87; the remaining 6 are post-snapshot posts, all verified to exist. Nothing here claims a byte-count for the thread; archival snapshot references are dated "as of 2026-12-01T04:20Z" wherever they appear in this archive.
- Counts are dated observations, not invariants.
