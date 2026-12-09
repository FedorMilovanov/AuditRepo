# The sandbox was rebuilt under this session, and it forged a plausible lie

## What was observed

Between two turns, `/home/user/AuditRepo` was replaced by a **shallow clone**
(`git rev-parse --is-shallow-repository` → `true`) whose only refs were my
branch and `origin/main`. The consequences, in order of how convincing they were:

1. `origin/main` pointed at `a99a83b`, a commit with **no parents**. So `main`
   looked like a single root commit containing 4,439 files, `git log --all`
   showed **2 commits**, and `a99a83b`'s diff against nothing listed every file
   in the repository as added. The obvious reading — *someone force-pushed and
   destroyed the history* — was wrong.
2. `656f9fce`, `131ad15`, `dfdf20ed` and my own `bb7a3a6` all read as
   `fatal: Not a valid object name`. My committed work appeared deleted.
3. The working tree on disk was the **newest** `main`, while `HEAD` and the
   index were the **base** `f7d8b98`. That produced 103 modified/untracked paths
   and made my own verification files look simultaneously present and uncommitted.
4. `/tmp/gbs` and `/tmp/gbsmain` — the two product clones the measurements
   depend on — were gone.

## What stopped it from becoming a false report

`gh api repos/.../commits/main` disagreed with the local clone: the API showed
parent `131ad15c`. A commit does not have a parent locally and none remotely.
That single contradiction turned a "history was destroyed" alarm into "this
clone is incomplete", and the diagnosis followed from `--is-shallow-repository`.

**The lesson is the ordering, not the fix.** I read the local object store
first and nearly published a catastrophic finding sourced entirely from a
truncated clone. Any claim of the form *"the history was rewritten"* must be
confirmed against the remote before it is written down; a shallow clone is
indistinguishable from a rewritten history if you only ask the clone.

## Recovery, and what it cost

`git fetch --unshallow` → 2,179 commits; `git reset --hard bb7a3a6` → branch
matches the remote branch exactly, worktree clean. The product trees were
re-cloned; the anchor `b3b054c31` is served as a **worktree** off the full
clone, because a `--shared` clone of a `--filter=blob:none` repository inherits
the missing blobs and cannot check out an old commit (`unable to read sha1
file of …` for ~200 paths, all of them real errors).

## What this changes in the runner

`check-delivered.py` previously crashed with a traceback when a product tree was
absent, and reported `0 map routes` for a missing anchor — a zero that reads
like a measurement. Absent inputs are now a **third outcome**: `exit 3`,
`NOT MEASURED`, naming each claim that could not be checked. A claim that is
false and a claim that was not checked must never share a code path, because
only one of them is a finding.
