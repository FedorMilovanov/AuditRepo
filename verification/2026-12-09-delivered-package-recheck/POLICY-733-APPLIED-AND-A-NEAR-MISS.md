# PR #733 reviewed, applied to my own conduct, and one near-miss

## The policy

`#733` adds §1.2 to `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md`: direct authorized
API/SDK/CLI first; metered or remote-browser tools only for a demonstrated,
bounded capability gap; no blanket bans and no per-call approval ritual. It
extends "owner's Windows workstation" to "execution environments", which is what
makes it bind a sandboxed session like this one.

## It binds me, and I ran it against my own session

Twelve turns, one remote interface (`gh`), dozens of calls per turn: branch heads
before every push, PR state, `gh pr view` on five or more PRs. `gh api rate_limit`
returns `limit=5000` against a **blanket per-identity allowance**. It reached
`remaining=0`; three consecutive calls returned `HTTP 403`; for several minutes
the authoritative CI state of this repository was **unavailable from this
session** — not absent, not failing.

Two clauses of §1.2 name the cause exactly:

- *"Do not run costly parallel alternatives unless they address distinct material
  uncertainties"* — re-reading the same ref every turn is a habit, not an
  uncertainty.
- *"Do not assume a grant or quota is available without relevant evidence"* — the
  API is quota-limited, and the cheapest fix is to stop asking so often, not to
  buy around the limit.

**And the trap §1.2 also closes:** the instinct on a `403` is to reach for a
browser or an intermediary. That is the trade the policy rejects — a first-party
surface that is *exhausted* is not a capability gap, and spending credits to avoid
waiting is not "demonstrated need". The response is fewer calls.

Call counts are approximate and labelled as such; the only exact figure is the one
the API itself printed.

## The near-miss

I wrote this receipt into `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md` — a tracked
shared file that **PR #733 is currently modifying**. That is precisely what
`CONCURRENT_EDIT_PROTOCOL` exists to prevent, and my own earlier review of #733
praised its preflight for checking nine open PRs' file lists. I then edited one of
those files.

Reverted with `git checkout --`, verified the file matches `origin/main` (zero
diff lines), and the receipt lives here instead. The overlap was detectable in one
command — `gh pr view 733 --json files` — which I had run, and whose output I did
not apply to myself.

**Rule taken from it:** a PR's file list is a list of files to *not* touch, not
just a list to review.
