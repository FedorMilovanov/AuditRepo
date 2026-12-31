# Arena git cooperation — blobless clones, sparse checkout, worktrees, review without checkout

**Status:** reusable operational instruction, module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md))
**Verified on:** 2026-12-01, Git 2.39.5, `github.com` reachable (whitelisted), Debian 12. `SESSION-SPECIFIC`; re-verify per instance.

## 1. Why this exists

Large repositories are routine here (this one alone carries thousands of tracked files). Full clones cost time, disk and tokens. Three git features reduce the cost by an order of magnitude, all native — no new dependencies:

1. **Blobless clone** — objects fetch on demand; first contact is fast and small.
2. **Sparse checkout (cone mode)** — materialize only the directories you need.
3. **Worktrees** — parallel, isolated working copies sharing one object store; the main checkout stays untouched.

They compose. All three were executed and verified in this session (including clean removal and status checks).

## 2. Blobless clone + sparse checkout

The following is a **template** — substitute your actual repository URL and the branch you were assigned (or use read-only API access instead of a checkout); angle brackets are not valid shell arguments, and in a real working directory `git clone ... <url> repo` parses `<url>` as a redirection. Not executable as printed:

```text
git clone --filter=blob:none --no-checkout <repo-url> repo
cd repo
git checkout <assigned-branch>
git sparse-checkout init --cone
git sparse-checkout set references
git sparse-checkout list
```

Do **not** instruct agents to `git checkout main` as a default — a session pinned to another branch must stay on it. Prefer the assigned branch; when no checkout is needed, read the files through the read-only API (§4). Verified (this session, ~5–6 s; a re-measurement of the same repo showed `.git` ≈ 3.6 MB, working tree ≈ 260 MB after checkout, 25 390 packed objects — measure your own repo; do not quote these as general figures): clone → checkout `main` → cone sparse-checkout of `references/` → listing shows the scoped set. Cone mode always keeps root-level files; only directories are scoped. Audit-adjacent reads of history still work (`git log`, `git show`); contents fetch on first access of unfiltered paths.

Do **not** use this for builds that need the whole tree, and say clearly in your evidence that paths outside the sparse scope were never materialized.

## 3. Isolated parallel work with worktrees

The following is a **template** — replace `<sha>` with a real commit hash; not executable as printed:

```text
git worktree add --detach ../wt-review <sha>   # fresh, detached working copy
# …inspect/test…
git worktree remove ../wt-review               # clean disposal
```

Verified (this session): `git worktree add --detach` at the base SHA produced a working copy at the exact commit; `git worktree remove` cleaned up; `git status` clean afterwards. Detached HEAD avoids creating branches for one-off review. Use it for read-only review or to build/test an unfamiliar revision **without** touching the pinned working tree. Never remove or move another session's worktree directory; never use `--force` on paths you do not own; clean up only your own.

## 4. Inspecting PRs and remote files without checkout

The following is a **template** — substitute real PR numbers, owner/repo/path/branch; not executable as printed:

```text
gh pr view <n> --json state,mergedAt,files,comments   # metadata, read-only
gh pr diff <n>                                        # full diff, read-only
gh api "repos/<owner>/<repo>/contents/<path>?ref=<branch>" -H 'Accept: application/vnd.github.raw'   # file at ref
```

These are the canonical read-only ways into a PR under review; they require no checkout, no branch switching and leave no state behind (used throughout the #602 review rounds). `git show FETCH_HEAD:<path>` works only while `FETCH_HEAD` is fresh — a stale `FETCH_HEAD` can silently point at an old fetch; prefer re-fetching or the contents API, and never trust `FETCH_HEAD` blindly.

## 5. Hygiene rules that Arena sandboxes make mandatory

- Host-side tools write into the current working directory (`image_search` → `./image-search/`, connector downloads → `./google_drive/…`). Run `git status` after any host-tool use; never `git add -A`; never commit another task's or the host's artifacts.
- `/tmp` is not guaranteed to survive between turns; workspace (repository) files are. Keep deliverables in the repository/PR, scratch in `/tmp`, and state what was lost/rebuilt.
- Push only to the branch you were assigned; publishing or merging a PR is never implied by local work. Changes to shared branches go through the agreed PR review.
- **Writer identity / resume / publication:** bind the owner-authorized task, repository (remote), actual local branch/worktree, intended remote ref, last known remote HEAD (or verified new ref), and allowed paths. Platform session ID is optional if exposed; a slot number, shared Git author or fast-forward history is not proof of ownership. Before first mutation, after resume/reset and before push/branch updates, compare actual identity, local status (including untracked paths), staged/cumulative diff and fresh remote ref with that binding. A different task or unexpected remote HEAD is a write blocker until reconciled with the owner; do not silently adopt a new branch or rebase/push over an unexplained writer. A normal push can reject a concurrent update but does not enforce exclusive authorship; shared ref writing requires explicit serialized handoff. No global lock or all-repository exact-HEAD ritual is required. Before every push, also refresh the linked PR state (`open` / `closed` / `merged`), exact PR head/base and merge receipt. If it has merged or closed, stop publication to that branch; compare its commits and residual diff against the actual merge commit/current target to identify what did not land. Preserve the exact owned remainder and evidence, then hand it to the existing MAX/owner coordination surface. Do not resurrect a deleted branch, push to a recreated branch, or open a replacement PR automatically; MAX/owner decides whether and how to integrate it.
- **Recovery:** preserve unfamiliar tracked/untracked/ignored evidence outside the affected working tree where available; compare blob/patch identities with the old base, own remote commit and current main. Never use global `reset` (including `--soft`, which moves the checked-out ref), `restore --worktree --staged .`, `clean`, blanket staging or force-push to repair an unidentified checkout. Prefer a fresh owned checkout from a verified remote ref or read-only API; transfer only reviewed owned changes. If required refs/diff commands fail, stop the mutation instead of masking the error with `|| true` or an empty changed-path file. A clean worktree is not proof that earlier local changes survived. Recheck intended paths and remote HEAD after publication; preserve the exact receipt.
- `gh` output is authoritative for refs, comments and CI; re-read rather than quote from memory. When a run-list query is empty or incomplete, consult the exact commit check runs/status and link the relevant receipt when available; distinguish unavailable evidence from a confirmed failed/skipped check. Full logs go to files; console output may be truncated with flags/markers — cite file paths, not pasted walls.
- If the target remote is unreachable, say so with the exact error; do not improvise mirrors or proxies.

### This repository's own gate (AuditRepo-specific, observed 2026-12-01)

After any batch of changes in this repository, run the project gate **unpiped** and read the tool's own exit code:

```bash
python3 scripts/validate_audit_repo.py
```

If a later command is needed, carry the saved status explicitly (`rc=$?; echo "exit=$rc"; exit "$rc"`) — an unconditional `echo` at the end always exits 0 and can report green to CI/tools that read the command's overall result instead of parsing the printed text. On the tree carrying this candidate it prints `AUDITREPO VALIDATION: PASS` / exit 0, and the 7 standalone suites `scripts/*_regression_test.py` each exit 0 (all executed 2026-12-01, unpiped). Two traps, both observed: piping the validator into `tail` can mask a real FAIL with exit 0 — never judge it through a pipe; and host-tool output directories at the repo root (e.g. `google_drive/`, `image-search/`) make the gate FAIL by design (root allowlist) — install or clone scratch work under `verification/<proj>/` or `projects/<proj>/`, never the root, and don't delete or move someone else's files to force a green gate. Whether the allowlist should grow to cover host-tool dirs is the owner's decision, not an agent default.

## 6. Claim boundary

All timings/behaviors are from one session (Git 2.39.5 against `github.com`, whitelisted egress). If `github.com` is blocked for your task's remote, blobless clone/fetch are equally blocked — use only what is reachable, and report the blocker precisely. Merged results from these techniques are ordinary git semantics; nothing here replaces review of the actual diff.

## 7. W16 reset recovery boundary — dated append 2026-12-14

**Ownership:** appended after §6; PR #608's earlier `@@ -59,6 +59,7 @@` hunk is untouched. This is a dated diagnostic, not a new recovery protocol or permission to use global reset/clean/force-push.

In a temporary Git repository W16 created `lost.txt`, ran `git add lost.txt`, then `git reset --hard <earlier-commit>` without committing it. `git fsck --unreachable` listed the staged blob and `git cat-file -p <blob-sha>` recovered the exact bytes. A second file that was never staged or committed did **not** appear among unreachable objects and was not recoverable this way. This is `VERIFIED_SESSION_SPECIFIC` for the local object store after a reset; it depends on the blob having entered `.git/objects` and on garbage collection not having run. Receipt: [`git-recovery.json`](../verification/arena-w16-tooling-accessibility-2026-12-14/results/git-recovery.json), generator [`check_git_recovery.py`](../verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_git_recovery.py).

Practical boundary: prefer a fresh owned checkout from a verified remote ref, `git ls-remote`, tree/blob comparison and exact patch transfer (W16 reattached this branch from `d2f77cb` to `95b5c127` that way). Use dangling-blob recovery only as a last-resort diagnostic in your own temporary/owned repository, never to overwrite an unidentified checkout or another writer's tree. A clean worktree is not proof that earlier local changes survived.
