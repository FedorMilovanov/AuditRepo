# A commit says the G6 gate was fixed. The code says otherwise, and I reproduced it.

This corrects my previous delivery and replaces its recommendation with a sharper
one. Both halves matter.

## First, the correction against myself

Yesterday's report said the Atlas content-loss gate "is red on main and has been
since July". **That framing was wrong**, and the repository already knew more than
I did:

- `9b346cab5` (2026-12-06) root-caused it: the committed baseline asserts
  `avraam verified_waypoints=5`, but **at the very commit that committed the
  baseline the route file already had 3**. The baseline describes a state no
  tracked revision ever had.
- Therefore it is not content loss. It is a stale yardstick, and the gate can
  never go green because it only compares "decreased".

I reported a real red gate and attributed it to the wrong cause. The work to find
the actual cause had already been done, and my report did not credit it because I
did not look for prior art before publishing. That is the second time this session
I have published a finding without checking whether the repository already held
the answer.

## Second, what is genuinely still wrong — and I proved it

`a038ee25b` (2026-12-06) states in its own message:

> `atlas-inventory.js` wrote `data/atlas-inventory-baseline.json` on any run
> without `--check`, and `--check`'s own failure message told you to run exactly
> that command. So the advice the gate gave destroyed its evidence…
> **Writing now requires `--write`. Without flags the command is read-only and
> prints help**, and the `--check` hint names `--write`.

**The code does not implement that.** Reproduced on a copy of the tree:

```
baseline before bare run : bb8af769b2c07a66…
$ node scripts/atlas-inventory.js          # no flags
baseline after bare run  : 540995102df3cf5e…   <- CHANGED
$ node scripts/atlas-inventory.js --check
✅ контент-паритет соблюдён (11 карт)      exit 0    <- green
```

Three separate facts, each checkable in one command:

1. `scripts/atlas-inventory.js` has no `--write` handling at all; `CHECK_MODE` is
   the only flag it reads, and `fs.writeFileSync(REPORT_JSON, …)` runs whenever
   `CHECK_MODE` is false.
2. The failure hint still says «обнови базовую линию (**node scripts/atlas-inventory.js**)»
   — the exact command that overwrites the baseline.
3. One such run turns `--check` permanently green.

So the defect the commit set out to fix is still present, and the commit message
now actively misleads anyone who reads it instead of the code. A reader who trusts
that message believes the gate is safe to run bare.

## Why this matters more than the stale baseline

A stale baseline produces one red line that a human eventually reads. **A gate that
can be silenced by following its own printed advice produces silence** — and the
silence is indistinguishable from content parity. `9b346cab5` warned that
refreshing the baseline is "the one step that could hide real content loss"; the
tool still does that refresh automatically, on a command its own error message
recommends.

## What I am not claiming

Not that anyone lied. The commit message describes an intended fix; between the
message and the merge the code change is absent, which is ordinary enough. What is
established is the current behaviour, reproduced twice, and the gap between what
the repository says about itself and what it does.

## The delivery

`g6-baseline-guard.py` in this directory runs the sequence above and reports which
of the three states holds:

```
READ-ONLY   the bare run left the baseline byte-identical   -> fix present
DESTRUCTIVE the bare run rewrote it                          -> defect present
UNMEASURED  tree missing                                     -> exit 3
```

Recommendation, and it is small: honour the `--write` flag in the script so the
code matches `a038ee25b`'s description, and make the `--check` hint name `--write`.
Then the existing root-cause work in `9b346cab5` becomes actionable instead of
theoretical, and the avraam baseline can be corrected with a recorded reason
rather than silently refreshed.

## Mutations: all three outcomes reached

```
ATLAS_ROOT=/tmp/gbsmain  -> exit 1  DESTRUCTIVE (defect present, as shipped)
ATLAS_ROOT=/tmp/g6fix    -> exit 0  READ-ONLY   (fix applied)
ATLAS_ROOT=/nonexistent  -> exit 3  UNMEASURED
```

`g6fix` is the same tree with a two-line patch that implements what `a038ee25b`
describes:

```js
const WRITE_MODE = process.argv.includes('--write');
...
if (WRITE_MODE) fs.writeFileSync(REPORT_JSON, ...)
```

With that, a bare run leaves the baseline byte-identical and the guard reports
READ-ONLY. **The fix is two lines and it was believed to be already merged.**
