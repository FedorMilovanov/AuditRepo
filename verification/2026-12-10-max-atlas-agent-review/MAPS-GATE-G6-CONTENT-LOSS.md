# The Atlas has a content-loss gate. It is red on main, and has been for months.

Measurement-first delivery for MAX ATLAS. Everything below was run against a
fresh clone of `gb-is-my-strength` at `43fc2d9af`, not quoted from documents.

## The gate exists and it is the right idea

`scripts/atlas-inventory.js` (ATLAS-CONTRACT §8, gate **G6**) snapshots per-map
counts into `data/atlas-inventory-baseline.json` and fails when any counter
decreases:

> миграции данных карт уже теряли контент (CONTENT-LOSS-AVRAAM-SOURCES). Любое
> уменьшение счётчика = потеря контента = красный гейт

The name in that comment — `CONTENT-LOSS-AVRAAM-SOURCES` — is the very card the
gate is now reporting on. This is a gate built from a past incident, aimed at the
same place.

## It is red right now

```
$ node scripts/atlas-inventory.js --check     # real exit code 1, not a pipe's
❌ ATLAS INVENTORY CHECK: потеря контента против базовой линии:
   - avraam: verified_waypoints уменьшился 5 → 3
   - avraam: content_chars уменьшился 61554 → 61454
```

**The gate is honest.** It exits 1 on content loss. (My first reading of this
said `EXIT=0` — that was `$?` after a pipe into `tail`, the exact trap §5 of
ARENA_GIT_WORKFLOW names. Re-run unpiped: exit 1.)

## The numbers, verified three ways

| at baseline commit `a885934fd` (2026-07-11) | at HEAD `43fc2d9af` |
|---|---|
| `verified_waypoints` = **5** | **3** |
| `places` = **19** | **22** |

So `places` grew by three while `verified_waypoints` fell by two. The gate only
reports decreases, so it sees the loss and not the gain — correct behaviour for a
content-loss gate, and it means the map is not simply degrading: **it changed
shape, and two verified archaeological waypoints stopped being verified.**

## What I am not claiming

I have not shown that the removal was wrong. The last edit to the route is
`1c2668fac` (2026-11-28, "correct mixed-script map copy and guard known
regressions"), and a waypoint can legitimately be withdrawn when its
archaeological identification is contested — this product does exactly that
elsewhere, e.g. the Tall el-Hammam retraction. **Withdrawing a "verified" mark is
often the honest act.**

What is established is narrower and actionable: **a gate the product built
specifically to catch this is red on main and nobody has answered it.** The
baseline is from 2026-07-11; the branch has moved through dozens of atlas commits
since. Either the two waypoints were dropped deliberately and the baseline should
say why, or they were lost. The gate cannot tell those apart, and a red gate
nobody reads cannot either.

## Concrete next step, and it is small

1. Decide whether the two `avraam` waypoints are withdrawn on purpose.
2. If yes — update `data/atlas-inventory-baseline.json` in the same PR with the
   reason in the message, which is precisely what the gate's own error text asks
   for.
3. If no — restore them.
4. Then wire `node scripts/atlas-inventory.js --check` into CI so the next
   reduction is caught on the day, not eleven months later.

Step 4 is the one that matters beyond this map: a gate run only by hand is the
same category of problem as a gate that prints PASS over a BROKEN control.

## The runner, and its three outcomes

`atlas-gate-check.py` in this directory wraps the product's own gate and reads the
script's own exit status. Mutations run in this session:

```
ATLAS_ROOT=/tmp/gbsmain   -> exit 1   loss detected (the live finding above)
ATLAS_ROOT=/tmp/atlasfix  -> exit 0   baseline refreshed, no loss
ATLAS_ROOT=/nonexistent   -> exit 3   UNMEASURED, not zero
```

`atlasfix` is a copy of the same tree with only the baseline regenerated
(`node scripts/atlas-inventory.js`). That the third outcome exists separately is
the lesson this session has produced four times: **a claim that is false and a
claim that was not checked must not share a return code.** Here the product's own
gate already does this correctly — it exits 1, not 0 — which is why it is worth
wiring into CI rather than rewriting.
