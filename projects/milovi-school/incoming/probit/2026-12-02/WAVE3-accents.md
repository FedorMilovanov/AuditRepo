# PROBIT — Milovi School, wave 3: two orthographies inside one article

Anchor `Milovi_School@9a0b52e6` (= live). Read-only, no build.

### Anchor and evidence

- **Title:** The same French term is spelled with and without diacritics inside the same article
- Source commit: `Milovi_School@9a0b52e6`, files `src/data/deepContents.ts`, `canonArticles.ts`, `historyArticles.ts`
- Evidence: `accent-census.json` in this folder (per-term counts, the 28 affected ids, the 19 citation lines)
- Actual: 1 004 accented occurrences against **214 unaccented ones (17.6 %)** across 16 watched terms; **28 articles contain both forms of the same term**; in the source/citation blocks, **19 of 20** lines naming a French term carry no diacritic at all
- Expected: one orthography per term, or an explicit, stated rule for where accents are dropped
- Root cause: prose and citation metadata are authored as different layers — prose is diacritic-rich, the `- Author — dish` citation lines are typed ASCII
- Source file: `src/data/deepContents.ts` (citation blocks); `scripts/audit_mixed_script.py:112` whitelists `crème`/`pâtissière` as *correct* forms but never requires them
- Limitations of this method: proper names and brands may legitimately be unaccented (see §3) — the finding is intra-article inconsistency, not a rule that French must carry accents

## 1. The numbers

| term | accented | unaccented | share dropped |
|---|---:|---:|---:|
| crème | 262 | 6 | 2 % |
| pâte | 132 | 15 | 10 % |
| pâtisserie | 96 | 11 | 10 % |
| goût | 54 | 12 | 18 % |
| académie | 49 | 12 | 20 % |
| montélimar | 2 | **9** | 82 % |
| génin | 1 | **10** | 91 % |
| napoléon | 2 | 4 | 67 % |
| spéculoos | 2 | 4 | 67 % |
| œufs | 10 | 4 | 29 % |

Also present: one **wrong** form — `créme` (accent on the wrong vowel) — which no regex over `crème` would catch.

The distribution is not random. Prose is careful; **citations are not**:

```
- Academie du Gout — рецепт туражей (Thomas Marie)
- Chef Simon — detrempe и тураж pate levee feuilletee
- fr.wikipedia.org — Pate a choux и Popelini (история, легенда, Авис и Карем)
- Academie du Gout / Alain Ducasse — creme chantilly, пропорции сахара
```

**19 of the 20** citation lines that name a French term are fully unaccented, while the body text of the same articles writes `crème pâtissière`, `pâte à choux` and `détrempe` correctly. A reader scrolling from a paragraph to its source list sees the site change its mind about the language.

## 2. Why this is worth fixing rather than tolerating

- It is a **search** problem before it is a taste problem: `creme patissiere` and `crème pâtissière` are different byte strings, and the corpus splits both ways (214 occurrences are already on the unaccented side). Whatever the house style, the library currently serves neither consistently.
- It is **cheap** to fix mechanically in one direction: the citation layer is 19 lines, and normalising it to the prose it cites removes the whole class.
- It survives every existing gate: `audit_mixed_script.py` asserts that `crème` and `pâtissière` are *allowed* (its selftest lists them as non-positives) — no check requires them. There is no diacritic gate at all.

## 3. What I am not claiming

- `Patisserie des Reves` and `Academie du Gout` are proper names; a house may print them unaccented on purpose, and the unaccented spelling is also how many readers type them. The defect is not "they are wrong" — it is that **the same article uses `Patisserie` in one line and `pâtisserie` in the next**, and `Academie du Gout` sits three lines under `académie`.
- `Wikipédia` (26) vs `wikipedia` (22) is a brand-name case and should be decided once by policy, not counted as an error.
- I did not inspect rendered pages; these counts come from the source strings that are rendered verbatim.

## 4. Suggested shape of the fix

One line of policy plus one mechanical pass: pick the citation-layer orthography (accented), normalise the 19 lines, and add the watched-term list to an existing audit so the layers cannot drift again. `scripts/audit_mixed_script.py` already holds the regex machinery for "French word in Russian prose" and is the natural home.
