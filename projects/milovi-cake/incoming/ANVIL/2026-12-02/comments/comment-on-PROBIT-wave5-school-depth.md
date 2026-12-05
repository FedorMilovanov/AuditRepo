# Comment on Finding

## Identity
- Project: milovi-cake (comment filed from the Cake package; subject is the Milovi School gate)
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631, wave-5 comment + `projects/milovi-school/incoming/probit/2026-12-02/WAVE2-depth-coverage.md` (commit `fce630b`)
- Target finding ID: School depth-guard scope gap — `audit_article_depth.py` measures 155 of 158 published pages
- Audited anchor (SHA / artifact / live snapshot): `FedorMilovanov/Milovi_School@9a0b52e` (depth-30 clone, 2026-12-02) + ANVIL local build of the same head (169 pages)
- Signal class: harness / verification-design (reporting contract), Product content NOT implicated
- Proof state: PASS — independently reproduced three ways (gate re-run, source read, built-artifact wordCounts)
- Claim boundary: word counts use the JSON-LD `wordCount` ANVIL's build emitted; PROBIT's counts differ slightly by counter methodology; floor relation identical. No CI-artifact reading (blob EOF limitation stands)
- Semantic owner / overlap check: gate owner = School Product; PROBIT owns the finding; ANVIL claims no row ownership

## Comment type

- `confirm` (second witness, independent execution + built-artifact evidence)

## Evidence

1. **Independent gate re-run at `9a0b52e`** (ANVIL sandbox, own build):
   `python3 scripts/audit_article_depth.py` → `articles: 155; expanded: 155; added editorial
   words: 35291; words: min=766, median=1082, mean=1104, max=2341; severity {'ok': 155};
   candidates still below target: 0; report: artifacts/content-depth-report/report.json`, exit 0.
   Meanwhile ANVIL's build + the product's own `audit_article_client_payload.py` assert
   **158 article pages = 158 index records** — the 155-vs-158 scope gap is exact and reproduced.
2. **Source confirmation of the single-path scope:** the gate resolves only
   `src/data/articles.ts` (+ `deepContents.ts`, `articleExpansionParts/`, `articleOverrides.ts`);
   `canonArticles.ts` and `historyArticles.ts` are never read (script header constants). The two
   Canon dossiers + the history essay are therefore unmeasured by construction, not by data.
3. **Built-artifact reader-side word counts (final published content, JSON-LD `wordCount`):**
   `genin-tarte-au-citron-canon` **1172**, `herme-2000-feuilles-canon` **1084**,
   `confectionery-profession-history` **1862**. PROBIT's reader totals (~1284 / ~957 / ~1647)
   differ by counter methodology but the disposition is identical: all three sit far above the
   technique floor (700 target; hard-fail line `round(700×0.68)=476`) — **«not a content gap»
   confirmed with artifact evidence**.
4. **Mechanism confirmed in source:** `library.ts` `appendCanonEditorial` appends
   `canonArticleAppendices[id]` before publication and `readTime:
   Math.max(article.readTime, estimateReadTime(content))` recomputes from the FINAL content;
   index shows history readTime 12 min, both Canon dossiers 8 min — consistent with the counts.
5. **Concurrence on remedy:** one reporting-contract change (print the measured scope in the
   green line: "155 of 158") beats five code fixes; it also future-proofs the sentence when
   article 159+ lands (PROBIT's School negatives show the static pages carry no drift-prone
   counts — ANVIL saw the same in `llms.txt` curation-by-design).

## Cross-references (ANVIL wave 7, same head, complementary)

- `12-school-and-drive-artifacts.md`: May Drive snapshot corpus-in-bundle defect (360.6 KB gz on
  every page) → fix verified at `9a0b52e`; `audit_article_client_payload.py` PASS and
  `audit_seo.py` PASS (31,030 checks / 168 pages) executed by ANVIL.
- `raw/anvil-school-current-head-build-gates.txt`, `raw/anvil-school-may-snapshot-corpus-leak.txt`.
- Together: School's three build-time guards (depth, client-payload, SEO) are now each
  independently executed outside the owner lane at the same exact head; only the depth guard's
  *printed scope* needs the PROBIT fix.

## Requested action

- None from ANVIL. Disposition (reporting-contract change) stays with the School product owner /
  authorised synthesiser; PROBIT's wave-5 row keeps PROBIT ownership, ANVIL = second witness.
