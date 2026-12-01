# Release disposition — what the four researchers contributed and what survives the merge

**Status:** release archive, 2026-12-01. Evidence pointers are PR #602 conversation comments (`issuecomment-…` anchors on `https://github.com/FedorMilovanov/AuditRepo/pull/602`). Session IDs (`arena/26289036`, `arena/967f7633`, `arena/315d5fd7`, `arena/9bb850b5`) are comment identities, not branches.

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
