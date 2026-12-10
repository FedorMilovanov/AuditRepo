# PR #608 adds a rule that describes my failure today — and deletes two that caught it

## What it changes

`#608` is `DIRTY` and conflicts in seven paths, three of them under
`references/`. Its change to `references/ARENA_GIT_WORKFLOW.md` is `+2/−3`:

**Adds** (line 62), and this is a real gap being closed:

> Before the first commit on that assigned branch, `git fetch origin
> <assigned-branch>` and compare `HEAD..FETCH_HEAD`. A fresh local clone can miss
> commits already on the same remote branch; do not treat the working tree as the
> only copy of the intake.

That is precisely today's incident. The sandbox was rebuilt four times, and each
time the local branch ref pointed at `f7d8b98` while the remote had 12 commits of
my own work on it. The first turn I did not notice and worked from a stale base.
The rule as written would have caught it in one command.

**Removes** two entries from §5, both still on `main`:

1. **Writer identity / resume / publication** — bind the task, repo, local
   branch, intended remote ref, last known remote HEAD and allowed paths; compare
   them before the first mutation, after resume/reset, and before every push;
   treat a different task or unexpected remote HEAD as a write blocker; refresh
   the linked PR state before every push; if the PR is merged or closed, stop
   publication and hand the remainder to the owner rather than open a replacement.
2. **Recovery** — never use global `reset` (including `--soft`), blanket staging
   or force-push to repair an unidentified checkout; prefer a fresh owned checkout
   from a verified ref; a clean worktree is not proof that earlier local changes
   survived.

It replaces them with a narrower bullet and shortens the `gh`-authoritative bullet
by dropping its sentence about consulting exact check runs and *distinguishing
unavailable evidence from a confirmed failed check*.

## Why that matters here specifically

Rule 1 is the one that told me to read PR state before every push — I started
doing that three turns ago, and it is how I discovered CI had gone dark on this
branch. Its merged-PR clause is also the reason I did not open a replacement PR
after `#693` landed without my four gates.

Rule 2 is the one that warned against exactly the recovery reflex a rebuilt
sandbox invites. On the third rebuild I very nearly ran a hard reset before
fetching; what I actually did was `fetch --unshallow`, `fetch <branch>`, then
`reset --hard origin/mine` — the safe order, and the one the deleted rule
prescribes.

## The judgement

**The added rule is good and should land. The deletions are a net weakening, and
they delete the clauses that produced the safest behaviour I exhibited today.**

The likely cause is not intent: a branch that forked before those paragraphs were
written will show them as removals in a two-dot diff, and someone rebasing or
resquashing can drop them without meaning to. That is a hypothesis, and it is
checkable in one command — which is why it is worth raising rather than assuming
the worst.

**Recommendation to the owner:** take the added bullet, restore the two deleted
ones, keep the `gh` sentence about unavailable-versus-failed. I have not touched
the file: `#608` owns it, and §5 of `CONCURRENT_EDIT_PROTOCOL` puts the write
there, not here.
