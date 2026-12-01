# Review pass log — 2026-12-01 (release candidate `e63d9c54` → `e63d9c54`+1)

## Reviewer A — independent seat 5b95d910 ([comment 7300421248](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300421248))

Scope (as stated by the seat): the inline critical set published in this thread — master §3–6, `ARENA_HOST_TOOLS_NETWORK.md`, `CAPABILITY_MATRIX.md` §1–3 (its own wording; it also approved master §8/§9/§10 text where embedded). **No blocker. Two required fixes, four optional clarifications.** All required fixes were independently reproduced by the seat on a fresh instance AND re-checked here before applying (glibc pipeline → `GLIBC_2.36`; namespaced cgroup path → `3997061120`).

Required fixes applied (commit following this log):
- **R1** — ABI-ceiling pipeline was `objdump -T … GLIBC_2\.[0-9]*`, truncating patch levels and silently wrong-direction on a breaking ceiling. Replaced with `objdump -p … GLIBC_2\.[0-9.]*` in `references/ARENA_AGENT_MASTER_PROMPT.md` (§4 gate 2) and `references/CAPABILITY_MATRIX.md` (§7).
- **R2** — `/sys/fs/cgroup/memory.max` does not exist on namespaced instances (`/proc/self/cgroup` → `0::/user`). Master §10 now gives the portable form and keeps the observed value; it also notes that the value `"max"` is a legal no-limit literal.

Optional clarifications applied:
- matrix §1 Chromium-153 Detect cell — was an instance-local `node -p require(…)` path that fails to throw on absent installs and contradicts the row's own Re-verify column; now consistent (`documented smoke test; browser.version() …`).
- matrix §2 OCR row — names `pypdfium2` as an isolated PyPI install required by the pipeline (not preinstalled).
- matrix §1 Chromium-158 row — limits now record same-probe facts: WebGL present, `navigator.gpu` false (WebCodecs stays `undefined`).
- master §10 bullet + matrix ABI row note — `max` ceiling literal documented (alongside R2).

Accepted without change (author verified, not blindly trusted): R1/R2 editors' claim "the document-conversion sections already use the correct form" — true here by grep; the two defects the seat did NOT flag were fixed nowhere else.

Discrepancy recorded, not actioned: the seat cites request comments "7299854930 / 7299855044", which do not exist (404 via the API). The described scope matches exactly this bundle's critical set (master §3–6 + §8–10, HOST_TOOLS_NETWORK, matrix §1–3) and the seat names candidate `e63d9c54` explicitly; all nine "REJECTED" items it re-executed were checkable and inline text it quotes matches this bundle verbatim in the areas checked. Treat the citation IDs as a reporting slip, not as evidence of a different object. Do not treat this note as approving the discrepancy away — it is here so the next reader classifies the seat's claim correctly.

## Reviewer B — no independent response received for this bundle

Two review requests were published on PR #602 at 2026-12-01T03:49Z asking specifically for **Security / Runtime / Persistence / Media** review ([comment 7300094545](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300094545)) with inline, byte-faithful text (master §8–10, `ARENA_MEDIA_AV.md`, `ARENA_DATA_SEARCH.md`, `INDEPENDENT_VERIFICATION.md`), explicit instruction not to build/implement, and `APPROVED:`-or-findings-only answer format. **Silence was recorded, not counted as approval.** No comment from any seat addressed that scope for this bundle.

## Cross-bundle note (other session, not this integrator's work)

A separate Arena session assembled a different bundle `2fa343086a6f12c05992198c5902a1be047b9b87` (branch `arena/96cb2e09-auditrepo`) and published a review of it at 2026-12-01T04:08Z ([comment 7300422275](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300422275) → issuecomment-7300422275). That review is explicitly **not independent** (same session that built the bundle) and reviews a different file set (`ARENA_SEARCH_DATABASE.md`, `ARENA_HOST_TOOLS.md`, `arena-research-archive/EVIDENCE_SUMMARY.md`). Its findings were cross-checked against this bundle for co-linear defects only:
- **RF-1** (evidence-anchor `7298246938` miscited for HAR/SW/OPFS): NOT PRESENT here — this bundle cites `7298246921` for those rows everywhere (grep-verified).
- **RF-2** (pgvector L2 digits): NOT PRESENT — this bundle prints no such numeric fixture example; `ARENA_DATA_SEARCH.md` states L2 ordering without invented figures.
- **O-1/O-2** (tar-extraction precondition; `immutable=1` after `wal_checkpoint(TRUNCATE)`): capture accuracy; this bundle's wording ("stale/empty data", member-name checks insufficient) is not contradicted; the checkpoint precondition is a useful refinement tracked as optional in the final report, not applied in this fix pass (it belongs to the same one-iteration rule but would enlarge the reviewed text).
- **O-3** (permalink count 99 vs 98): NOT PRESENT — no count claim appears in this bundle's live docs (this bundle cites only existing ids; live-thread measurement (seat 96cb2e09, 2026-12-01T04:2xZ) counted 93 unique anchors thread-wide, all resolving; no uniqueness claim is asserted in this bundle's live docs).

## What this pass did not do

No push, no merge, no deploy, no PR-branch edit, no change to the parallel bundle, no new research, no architecture change. The diff is `git diff 53afbf70..<fix commit>` and `git diff origin/docs/arena-browser-readiness..<fix commit>`.

## 2026-12-01 ~04:12 — owner role change (sole integrator) + Reviewer A supplement

Owner notice ([7300488832](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300488832)): `0cf355aa` is sole SUPER MAX integrator for this release pass; reviewers (5b95d910 architecture/integration, 7a9ce775 technical verification, 96cb2e09 forensic/evidence, 68589004 git/security/CI) are read-only for the deliverable. No push/merge/deploy authorized.

Reviewer A published a supplement ([7300490218](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300490218)) closing the scope it had marked NOT executed: FTS5 external-content trap, PGlite persistence, DuckDB wheel, CSV money inference (30.299999999999997), tagged+outline print-to-PDF, CDP metrics, force:true false-green, download lifecycle, OPFS storageState, HAR replay (zero server hits), SW bypass — all CONFIRMED reproduced. NSS/CA recipe deliberately NOT executed by the seat (principled refusal; default ERR_CERT_AUTHORITY_INVALID verified, which is all master §3/TLS matrix requires). Verdict restated: R1/R2 are the two required fixes; no blocker. R1/R2 applied here in `b3297d9d`.

Owner's "current required fixes" for the release line, verified against THIS bundle:
1. CAPABILITY_MATRIX HAR/SW/OPFS anchors `7298246938` → `7298246921`: NOT PRESENT — this bundle always cited `7298246921` (`grep -rn 7298246938 references/ verification/` → only REVIEW_RESPONSE.md's own note; no such live citation). Nothing to change.
2. pgvector numeric claim: this bundle printed no figure before this pass; now re-verified live on this instance inside the release pass (PGlite 0.6.1, `create extension vector` → 0.8.7, probe `'[1,2,3]'` vs `'[1,2,3]'/'[3,2,1]'/'[1,0,0]'` → `0 / 2.828… / 3.606…`, order a < c < b). `ARENA_DATA_SEARCH.md` and `CAPABILITY_MATRIX.md` updated with the exact fixture, metric and values.

Cross-line note: the notice's required-fix wording originated from the parallel session's review of ITS bundle (`arena/96cb2e09-auditrepo`); findings that did not reproduce here were not imported; no parallel architecture was created or adopted.

## 2026-12-01 ~04:15–04:20 — seat 5b95d910 post-close corrections, folded

- **R1 downgraded by the seat itself** REQUIRED → OPTIONAL after decisive testing (`sharp`/`skia` prebuilt addons: `readelf` and the old pipeline both produced identical ceilings; truncation can never raise a requirement; tail-max direction is always the compatible direction). The one-line legibility fix remains in place deliberately (cost zero, better failure output); severity now recorded as OPTIONAL in this log, superseding the "REQUIRED" wording earlier in this file. **R2 stands as REQUIRED** and is applied.
- Seat's final wave reproduced harder confirmations of the flagship traps (WAL/backup, immutable ATTACH escape, FTS5, PGlite+pgvector 0.8.7, tar traversal incl. absolute-member write, `filter='data'` TypeError on 3.11.2, imageio-ffmpeg 165 MB/different build hash `n9.0.2-17-g2a571b6068` on their instance). All consistent with this bundle's claims; nothing here was rewritten on their say-so without re-check.
- **ffmpeg build hash is package-release-bound** — `ARENA_MEDIA_AV.md` now labels `ga91cdbc63c` as "as installed on 2026-12-01", not as an ffmpeg property.
- **DuckDB-WASM failure layer** — this bundle's wording ("worker/importScripts harness") was one layer too late; updated to `Worker is not defined` + `blob:` shim rejection ("arrives before importScripts"), explicitly NOT a claim that Node setups work or that the package is impossible. The reviewed text stays UNTESTED for Node-workers.
- **O-2 refinement (self-verified, not copied):** this instance reproduces `mode=ro` → sees committed WAL rows; un-checkpointed WAL with `immutable=1` → `no such table: t`; after `PRAGMA wal_checkpoint(TRUNCATE)` the main file is authoritative and `immutable=1` reads correctly. `ARENA_DATA_SEARCH.md` and the matrix row now state exactly this (the other session's variant claiming "empty after checkpoint" does not reproduce here and was not adopted).
- **O-1 precondition applied** — the tar-escape's out-of-root directory must exist or `extractall()` dies at `os.makedirs`/`FileExistsError`; added to `ARENA_TOOLING_PROFILING.md` §5.
- **Cross-line claim correction (recorded for the owner, not actioned beyond wording):** the parallel-line report called `e63d9c54` an "invalid SHA". It is not invalid; it exists on this branch's history (`e63d9c54` → `b3297d9d` → `3af96d74` → new HEAD) and was never pushed by explicit owner hold, so other clones cannot resolve it. No edit was made to the parallel bundle.

## 2026-12-01 ~04:21–04:30 — three reviewer seats landed; dispositions

Seat 5b95d910 (application verification, [7300655296](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300655296)): R2 **resolved** (verified applied form, exit 0, exact `3997061120`); R1 applied form correct, no redesign; one latent edge case flagged (multi-line `/proc/self/cgroup` on hybrid v1+v2 → embedded newline in path). **Applied**: the master now derives the path via the unified line (`grep -E '^0::' | cut -d: -f3`), still prints `3997061120` on this instance, explicitly noted as assuming a pure v2 sandbox with a correct graceful failure on hybrids (row edited in the same pass).

Seat 5b95d910 (verifiability audit, [7300690295](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300690295)): correctly observed that `e63d9c54`, `b3297d9d`, `3af96d74` are absent from every remote/clone reachable from this thread and return HTTP 422 — **by design of the owner's standing "no push" hold**, not by SHA invalidity (the author retains full local objects; `git cat-file -e` verified repeatedly this session). Its recommendation — push the branch before treating the revision as accepted — is recorded and forwarded to the owner. Its attribution of the 04:15:31Z "e63d9c54 НЕ СУЩЕСТВУЕТ" statement to this integrator was not accurate (that statement belongs to the parallel session's post 7300543725); the conclusion that the objects are unverifiable externally is accurate and stands. Two-reviewer criterion: this seat has no blocking findings; the other seat has not reported.

Seat 96cb2e09 (forensic/evidence, [7300729991](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7300729991)): **RF-F1 REQUIRED** — the owner's handoff (7299855021 §2) asked to preserve four session-26289036 artifacts; none was in this line. **Closed here by explicit disposition, not by reconstruction**: `RELEASE_DISPOSITION.md` now lists all four item-by-item (tracked-pristine SANDBOX-ENV-2026-06-21.md present; untracked FIELD_NOTES / frame_recorder / temp_trust absent everywhere except the handoff line, not fabricated; branch absent on origin). Items 2–4 require owner decision/waiver; not absorbed automatically, continuing the handoff's own rule. O-F1/O-F2 (counts + as-of dating) applied in the same section. O-F3 (awk→unified-line) applied via the 5b95d910 edge-case fix above. O-F4 (delivery route) recorded in RELIVE section of the disposition. RJ-F1..RJ-F4 accepted as framed (its own "invalid SHA" claim withdrawn consistently with this log; cross-bundle mixing rejected; silence ≠ approval). Positive verifications (anchors 93/93 resolve; ecca7c1 reachability; no mixing of this line with the parallel bundle) acknowledged.

Pending: 7a9ce775 (technical), 68589004 (git/security/CI) — no response at time of logging; silence will not be counted as approval.
