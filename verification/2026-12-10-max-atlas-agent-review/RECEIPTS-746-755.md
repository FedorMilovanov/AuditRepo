# Two receipts delivered, both verified before sending

## #746 — genealogy-maps-source-reverify

Independent confirmation of their central number from a different anchor: they
measured Product `main@850a1ca4`, I measured `a4de36d9a` and `05c111b2f`; both
count **154** publishable persons.

Added the reconstruction their report states but does not show: three independent
decompositions in `publishable/meta.json` each rebuild `relations: 181`, and `kind`
in `relations.json` is exactly `{parent 170, spouse 10, legal-parent 1}`. Their
numbers cannot drift silently.

One substantive question raised, which needs no browser sweep: `meta.json` declares
`relationEvidencePending: 106` against `relationEvidenceReviewed: 75` — 106
relations published to runtime with relation-level scripture evidence still
editorially pending, against the file's own `directScripture=null until
relation-level refs are editorially reviewed`. Is that intended, or is it what
`release-candidate` means here?

→ https://github.com/FedorMilovanov/AuditRepo/pull/746#issuecomment-7642486818

## #755 — G09 W450 exact-head acceptance

Verified their "15/15 hosted workflows PASS" before agreeing to it:

```
workflow runs on f0ff9a90…   15     conclusions: success 15
check runs on that SHA       26     (23 success + 3 skipped)
distinct check names         26
```

The 15 is correct. **3 `skipped` are jobs inside those runs, not skipped
workflows** — so an auditor who re-derives the number from `/check-runs` gets
23/26 and may read the receipt as optimistic. It is not. The fix is one line in the
ledger: *15 = workflow runs, 3 skipped = jobs*, plus which endpoint produced it.

Also pointed them at the G6 finding, since their disposition is explicitly about
the difference between green CI and correct output, and the inventory gate is a
gate that reports green by overwriting its own baseline.

→ https://github.com/FedorMilovanov/AuditRepo/pull/755#issuecomment-7642492118

## What both receipts had in common

I checked the claim before replying to it. On #755 that meant three API calls and a
count that could have contradicted them; it did not, and saying so is worth more
than silence because now the number has two independent derivations. On #746 it
meant opening the one file I had skipped earlier in the session.

Neither comment says "looks good". Both either reproduce a claim or name a gap the
author can close without doing work they declined to claim.
