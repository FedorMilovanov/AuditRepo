# PROBIT — Milovi School, wave 2: the depth guard measures 155 of 158, and that is by design

Anchor `Milovi_School@9a0b52e6` (= live). Read-only; nothing built (Node 22.22.3 < `engines >=22.23.4`).

## 1. The gap, stated precisely

`scripts/audit_article_depth.py` reads exactly one path — `src/data/articles.ts` (line 20) — and
neither `canonArticles.ts` nor `historyArticles.ts`. Its committed output
(`artifacts/content-depth-report/report.json`, gitignored, 155 rows) therefore covers **155 of
the 158 published pages**. The three unmeasured ids are:

| id | source file | base words | appendix words | measured? |
|---|---|---:|---:|---|
| `genin-tarte-au-citron-canon` | `canonArticles.ts` | ~127 | ~1 157 | **no** |
| `herme-2000-feuilles-canon` | `canonArticles.ts` | ~142 | ~815 | **no** |
| `confectionery-profession-history` | `historyArticles.ts` | ~1 647 (18 source URLs) | — | **no** |

Reading `src/data/library.ts` explains the small base numbers and, more importantly, why the gap is
not a content gap:

- `normalizeStandaloneArticle` runs `appendCanonEditorial` (library.ts:84) before the article is
  published, so the two Canon dossiers reach the reader at roughly 1 284 and 957 words — above the
  `data`/`editorial` thresholds the depth audit itself uses (750/850).
- `readTime` is recomputed from the **final** content (`estimateReadTime(content)`, library.ts:144),
  so displayed reading time is also correct on those three pages.

So the defect is narrow and real: **a quality gate reports "0 below target, 155 articles" while
three of the published documents are outside its scope**, and its committed report cannot be
distinguished from a full-corpus pass by anyone who does not read line 20. The honest fix is either
(a) measure the union of the three sources, or (b) state the scope in the report title and summary
("155 of 158; Canon dossiers and history are measured by `audit_canon_articles.py` /
`audit_history_evidence.py`"). `scripts/audit_content.py` already takes the right shape for the id
check — it compares `articles.ts` against `deepContents.ts` and would fail on a real mismatch — but
it too is blind to the same two files.

This is the third instance of one structural pattern across the two projects: **a guard whose scope
is narrower than the claim its green line makes**. The other two are Cake's `audit.py:1325`
(hours) and `audit.py:1663` (unreferenced media, reports 9 of 12).

## 2. What I checked and did not find

- `public/llms.txt` says "158 материалов" and deliberately curates ~23 article links rather than
  listing all of them; it is consistent, and the file's own rules section correctly frames the
  library as non-commercial. No count conflict — the only other `158` occurrences are the
  hardcoded `entityGraph.ts:92` string and two code comments.
- `src/pages/{about,methodology,sources,editorial-policy,corrections,privacy}.astro` contain **no**
  numeric counts at all, so there is no page that could drift when article 159 lands.
- `scripts/audit_seo.py` asserts `>= 150` article `dateModified` nodes and checks every sitemap
  `lastmod` and `image:loc` against the built HTML — a real per-page guard, not a count proxy.
- `scripts/audit_content.py` fails on any `articles.ts` ↔ `deepContents.ts` id mismatch, and on
  repeated fallback markers.

## 3. How much of the corpus is outside every depth check

155/158 by page count, and those three are the three longest editorial productions on the site
(1 157- and 815-word Canon appendices plus a 1 647-word history essay with 18 live sources). The
corpus is not thin where the guard cannot see; the guard simply cannot see there.
