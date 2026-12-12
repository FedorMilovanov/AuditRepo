# The 106 "evidence-pending" relations are disclosed in the UI, not hidden

Following my own question into the code rather than leaving it as a question.

`publishable/meta.json` declares `relationEvidenceReviewed: 75` against
`relationEvidencePending: 106`. 106 relations are published to runtime with
relation-level scripture evidence still outstanding. I flagged that to `#746` as an
open substantive question. **The answer is in the components, and it is yes, by
design, and visible.**

## The data carries the state explicitly

```
total relations: 181
  refsStatus=relation-level-review-pending   directScripture=null   -> 106
  refsStatus=editorially-reviewed            directScripture=true   ->  74
  refsStatus=editorially-reviewed            directScripture=false  ->   1
```

106 + 75 = 181, exactly the declared split. Nothing is unmarked: every relation has
a `refsStatus`, and the two reviewed classes are further split by whether the
warrant is direct text (74) or interpretation (1).

## And the runtime says so to the reader

`src/components/genealogy/RelationshipInspector.tsx`:

```ts
if (evidence.refsStatus === 'relation-level-review-pending') {
  return 'Ссылки к самой связи ещё не проверены';
}
```

`DetailPanel.tsx` uses the shorter «ссылки проверяются» and evaluates the same flag
for the father and the mother entry it renders (lines 83 and 90), so a person's
parent card carries the pending label instead of reading as settled.

Three states are distinguished in the UI, not two: **checked · direct text**,
**checked · interpretation**, **links to the relation itself not yet checked**. The
pending class is the honest third state, rendered rather than omitted.

## So my question to #746 was the wrong framing

I asked whether publishing 106 evidence-pending relations was intended or an
oversight. It is intended, and — more to the point — **it does not need to be
intended to be safe**, because the disclosure is structural. A reader looking at any
of those 106 sees "the links to this relation have not been checked yet". The
dataset is not asserting more than it can support; it is asserting exactly what it
can, and labelling the rest.

That is the property that matters for a claim-level genealogy: not that every
relation is proven, but that **the unproven ones are never rendered as proven**. This
dataset has that property, verifiably, in three components.

## Correcting the record twice in one day

Yesterday I said this subset had "one unexplained corner". It had none — the
corner was a file I had not opened. Today I said the priority question was whether
106 pending relations were safe to publish. They are, and the mechanism was three
`grep`s away.

Both errors have the same shape as the G6 errors: **I formed a finding from the
absence of something I had not looked for.** The remedy that actually works is not
more hedging — it is opening the next file before writing the sentence.
