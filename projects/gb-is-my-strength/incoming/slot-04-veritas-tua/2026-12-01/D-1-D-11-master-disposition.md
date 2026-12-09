# D-1 … D-11 → MASTER / WORK_QUEUE disposition

**Owner-requested deliverable** (Issue #609 comment 19:12Z, step 1).
**Product anchor:** `b3b054c3126a1f15f3a4107764127584c44932c0` · **audited:** 2026-12-01
**Witness tiers used:** `LIVE-CONFIRMED` (fetched live page) · `LIVE-EXECUTED` (real gate run on throwaway Product copy) · `SOURCE-CONFIRMED` (read on the exact anchor)
Every row has **exactly one** next owner. No row is duplicated into the matrix.

## Dispositions

| ID | What | Product locator | Witness | Disposition | MASTER row | Owner |
|---|---|---|---|---|---|---|
| **D-1** | Homoglyphs in the Scripture corpus: **23 class-A tokens in 23 verses** (each verse carries exactly one) + **2 class-B verses** (a lone Latin letter between words) = **25 verses** | `data/bible/public-domain-russyn.json` (`1CO 4:21` `c`, `1CO 11:29` `B`) | LIVE-EXECUTED + SOURCE-CONFIRMED | **existing row, extend carrier** | `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` (L206) | **Owner** (`data/bible/**` owner-locked) |
| **D-1b** | Why find-replace is unsafe: `zipSHA256` is a digest of the **input ZIP**, never of `books`; `_meta` has **no** content digest | `scripts/build-public-synodal-corpus.py:27`, `public-domain-russyn.json:_meta` | SOURCE-CONFIRMED | **constraint, not a defect** — belongs to D-1's note | same row (constraint clause) | **Owner** |
| **D-1c** | Gate blindness proven by execution: all gates stay green after repairing 23 words **and** after injecting damage into Ин 3:16 | `scripts/public-synodal-regression.mjs:10–12`, `scripts/lib/mixed-script-tokens.js`, `scripts/article-qa.js:41` | LIVE-EXECUTED | **existing row, new stronger witness** | same row (L206) | **Owner** |
| **D-2** | 48 unbalanced `reader-atomic-citation` spans (44 + 4) | `HermenevtikaBody.astro`, 4 MDX | SOURCE-CONFIRMED | **new candidate** | none suitable | **WORK_QUEUE** |
| **D-3** | `data-ref` migration covers 3 of 16 routes; **194** references carry 0 triggers in 6 articles (printed 127; withdrawn as a quotation — §AI) | 16 slot routes | SOURCE-CONFIRMED | **HOLD** — needs owner policy first; **not** a defect without a rule | none | **Owner** (policy decision) |
| **D-4** | Search index quotes an edition the page no longer has (30 occurrences / 8 routes) | `data/search-manifest.json` | SOURCE-CONFIRMED | **new candidate** | none | **WORK_QUEUE** |
| **D-5** | Service vocabulary in reader text: «прямые цитаты не приводятся без сверки локатора» | 31 files (17 `src/content/articles` + 14 `article-pilots`) | SOURCE-CONFIRMED | **existing row, extend carrier** | `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (L162) | **WORK_QUEUE** (the row's owner already accepted repaired scope) |
| **D-5b** | `ARENA AUDIT-2 Rev.4` — internal audit instrument name in a published source record, **reader-visible** (MDX is `<Content />`, not a duplicate) | `vzroslaya-doch-...-vlasti.mdx:1201` | SOURCE-CONFIRMED | **DUPLICATE of Clement IV C4-21** — recorded once, in his package | via C4-21 | **Owner** (patch exists in PR #606) |
| **D-6** | 7 orphan conjunctions as standalone paragraphs («И:», «А:», «Но:») | 3 teen-series articles | SOURCE-CONFIRMED | **new candidate** | none | **WORK_QUEUE** |
| **D-7** | Cyrillic `т` inside the Greek word `μετασχηματίζονται` — a **third** alphabet pair | `sem-tipov-razlichenie-uchiteley.mdx` | SOURCE-CONFIRMED | **existing row, extend definition** | `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE` (L206) | **WORK_QUEUE** (definition) + **Owner** (fixtures) |
| **D-8** | ~~«Часть N из 9» при десяти частях~~ | — | — | **RETRACTED — not a defect** | none | — |
| **D-9** | Gill slugs cross-swapped: `/chast-3-nasledie/` titles itself «Часть IV», `/chast-4-ekzeget/` titles itself «Часть III». **Data, numerals, array order and progress arithmetic are all correct — only the two addresses are wrong** | `gillSeriesData.ts`, `data/series.json`, live pages | LIVE-CONFIRMED ×2 + SOURCE-CONFIRMED | **DUPLICATE of Clement IV C4-15** — his scope list is broader; my sub-claim «order broken» was retracted | none — parked legacy owner | **Owner** (redirect decision; nothing to fix in data) |
| **D-10** | Reference-as-source ambiguity: Belgic Confession quote followed by `(2 Пет 1:21)` — a basis, not a source | `NagornayaChast4SectionIX.astro:13` | SOURCE-CONFIRMED | **optional / typographic note** | none | **WORK_QUEUE** (note only) |
| **D-11** | 6 sibling headings «Раздел A / Сопутствующая статья A отдельно разбирает» — no title, no link, each minting a permanent anchor | `vzroslaya-doch-...mdx:1144,1153,1164`; `sovershennoletie-...mdx:1015,1024,1036` | LIVE-CONFIRMED + SOURCE-CONFIRMED | **new candidate** | none | **WORK_QUEUE** (editorial) |

## Counts
| disposition | n | IDs |
|---|---|---|
| existing MASTER row, extended | **3** | D-1, D-1c → L206; D-5 → L162; D-7 → L206 |
| new candidate → WORK_QUEUE | **4** | D-2, D-4, D-6, D-11 |
| duplicate, recorded once elsewhere | **2** | D-5b → C4-21, D-9 → C4-15 |
| optional note only | **1** | D-10 |
| HOLD — owner policy first | **1** | D-3 |
| retracted, not a defect | **1** | D-8 |
| constraint on D-1, not a defect | **1** | D-1b |

**Net new MASTER entries proposed: 0.** Four WORK_QUEUE candidates and three widenings of existing rows cover all eleven; nothing needs a new matrix row, which matches row 206's own scope.

## The unit-of-count reconciliation the owner asked for (step 2)

Clement's **C4-12** says «23 смешанных токена». I say «25 стихов». **These are not in conflict — they are different units, and I verified the arithmetic:**

| unit | class A | class B | total |
|---|---|---|---|
| **tokens** | 23 tokens, 12 distinct (`лицoм` ×12) | 2 | 25 tokens |
| **verses** | 23 verses | 2 verses | 25 verses |

**Why both say 23 for class A, and why that is a coincidence of the data, not a shared count:** the 23 damaged tokens are spread across **23 different verses, exactly one token per verse** (verified: max tokens per verse = 1). So «23 tokens» and «23 verses» are two different measures that happen to take the same value here.

**The trap this creates:** «23 tokens + 2 verses = 25» gives the right answer by accident. The correct statement is «23 class-A verses + 2 class-B verses = 25 verses», and the class-A verse count is 23 only because the damage is one-per-verse. If a verse ever carries two damaged tokens, the two units diverge and the numbers would silently disagree.

**So: no conflict exists. `25 verses` is the sound unit for the MASTER carrier, and `23 tokens` is a valid sub-measure that must be labelled as tokens, not verses.**

## Corrections to my own earlier wording, forced by this pass

1. **D-1c nuance — the comment in `readable-audit.js:203` is accurate and I must not overstate it.** That file *does* have a second pass with `mixedScriptHtml` that has no three-letter blind spot, but it runs **only when `ROOT !== REPO_ROOT`**, i.e. only over built `dist/`. In source mode the only rule is `fatal-cyrillic-latin-glue`, which requires **3+ consecutive Latin characters** — I tested it and it misses **every one** of my tokens (`лицoм`, `kоторого`, `узнаeм`, `возлюбиo`, `преимуществeнной`, `Cтефана`, `cтоишь`, `Eто`). So: the gate exists in full strength for the **published HTML**, and is weak exactly where the corpus is never inspected. Both my statement and row 206 are correct.
2. **`article-qa.js` scans `['src/content/articles', 'src/components/baptisty-rossii', 'src/components/article-pilots']` only** (`:41`). Row 206's wording «scans only article MDX/body/section sources» is accurate; my «never scans `data/bible/`» is equally accurate. Not a contradiction.
3. **Fix to my own remedy:** because the full-strength rule already runs on `dist/`, the corpus defect is only invisible **before build**. Wiring `mixedScriptTokens` over the corpus is still the cheapest correct fix, but it must reuse the **same token rule** (class A) and add the class-B fixture — not invent a new detector.
