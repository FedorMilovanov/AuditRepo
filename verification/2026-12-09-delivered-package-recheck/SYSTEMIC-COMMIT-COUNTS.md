# How 8 packages state "the product moved N commits", and which of them can go stale

## The question

`slot-04` said «70+ commits» and was measured at **296**. Before calling that a
defect, I checked whether the repository has a convention for this number and
whether other packages follow it. It does, and they do — all but one.

## The eight packages in `main` that state a commit count

| package | count, as written | bound to a named commit? |
|---|---|---|
| `arena-agent/2026-12-01` | «+6 commits, 0 behind, 18 files, +355/−59» | **yes** — `b3b054c3` → `2dfd8019` |
| `bugverifikator/2026-08-19` | «advanced 14 commits» | **yes** — `485db8c → cb3681e` |
| `arena-auditor-head-reverify/2026-07-14` | «Delta since `b8459bdf` (+287 commits)» | **yes** |
| `arena-auditor-2026-07-14/2026-07-14` | «581 commit after the previous analysis» | partly — relative to an analysis, not a SHA |
| `arena-sync-assessment/2026-08-01` | «**45 commits ahead** of canonical `efaf2a51`» | **yes** |
| `milovi-cake/incoming/CALIPER/2026-12-02` | «the last 800 commits» | no — and it is a *search scope*, not a product claim |
| **`slot-04-veritas-tua/2026-12-01`** | **«70+ commits»** | **NO** |

## The two forms, and why only one can rot

**Bound:** `485db8c → cb3681e` is a closed interval between two commits. It is
true or false forever, and it stays checkable after the product moves a
thousand commits. I re-verified two of them against the product clone:

```
485db8c..cb3681e = 14   (claimed 14)  ✓
b3b054c3..2dfd8019 =  6   (claimed +6)  ✓
```

Neither is off by one, and neither will ever be off by one.

**Unbound:** «70+ commits», «the last 800 commits». An open quantity anchored to
nothing. It is a measurement of *now*, written into a document that will be read
later, with no way for the later reader to tell when *now* was. «The last 800»
survives because it describes what was searched; «70+» does not, because
`70+` includes `296` only in the vacuous sense that satisfies the arithmetic and
destroys the information.

## What this makes the slot-04 finding

Not a lie and not carelessness: **a well-formed bound that was never written
down.** `b3b054c31` appears all over the package as its anchor. The interval was
available the whole time; only the closing SHA was left out, and the quantity
was phrased as open instead of closed. One sentence — «296 commits from
`b3b054c31` to `2ea621d38`» — is the same measurement in a form that cannot age.

That is why the remedy is a convention and not a correction: the package does
not need a different number, it needs the interval form its neighbours use.

## Caveat on my own sample

I could not evaluate `45 commits ahead of canonical efaf2a51` or `+287 since
b8459bdf`, because those intervals are between two commits **inside the product
history at the time**, and the second endpoint is not named. Both are still
bound; neither is checkable without knowing which ref closed it. That is a
weaker form of the same gap as `70+`, and it sits in packages that are otherwise
disciplined — worth saying rather than rounding to "they're fine".
