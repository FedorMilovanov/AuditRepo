# 16 — School `deepContents.ts` entry count: ANVIL's wave-11 «101» retracted, PROBIT's «155» confirmed (wave 14)

**Why now.** Wave 11 closed every PROBIT School claim it tested but shipped one item as
*unresolved*: in `raw/anvil-school-probit-claims.txt` §3 ANVIL's own census of
`src/data/deepContents.ts` reported **101** entries where PROBIT reported **155** (the number never
reached doc `15`'s prose or `REPORT.md` §A19, so the retraction surface is that one raw paragraph). An unresolved contradiction between two published packages is a standing liability
for whoever synthesises them — the reader cannot tell which number to use. This wave resolves it, and
the resolution goes **against ANVIL**: the authoritative count is **155**, so the wave-11 number is
retracted rather than defended. Because the faulty regex was also the tool that produced wave 11's
*entry boundaries*, every conclusion that depended on it was re-derived (§4). Evidence:
`raw/anvil-school-deepcontents-count-resolution.txt`, plus an appended addendum in
`raw/anvil-school-probit-claims.txt` §3 (the original measurement is left in place and corrected
additively, not silently rewritten).

## 1 — The answer, and the mechanism of the mis-count

Anchor: `Milovi_School@9a0b52e`, `src/data/deepContents.ts` — 1 833 009 bytes, 16 303 lines, one
export `const dc: Record<string, string>`. Its own header comment (line 3) says
«Содержит полный контент для **155** статей», which is the number PROBIT quoted — and that comment is
independently true, not stale.

ANVIL's wave-11 regex anchored the key at column 0 (`^'id': \``). The file **mixes indentation**:

| key-line indent | keys | seen by `^'id': \`` |
|---|---|---|
| 0 spaces | **101** | yes |
| 2 spaces | **54** | **no** |
| total | **155** | 101 |

So a column-anchored grep silently loses 54 of 155 entries — **34.8 %** of the corpus. The two
populations also differ in *value* formatting, which is why the mixing is easy to miss: of the 54
indented keys, 40 put the opening backtick at end of line (body starts on the next line), 9 open with
a same-line `=` banner and 5 with a same-line `## ` heading; of the 101 column-0 keys, 89 open with a
same-line `=` banner. Different passes, different shape, one file.

## 2 — Four independent counts, all 155

| # | method | result |
|---|---|---|
| a | ANVIL structural parser (character tokenizer: skips `//` comments, `'…'`/`"…"` strings and `` `…` `` template literals including escaped backticks; tracks `{}` depth; records every depth-1 key) | **155** keys, 155 unique, **0** duplicates |
| b | the product's own regex, copied verbatim from `scripts/audit_article_depth.py:30` (`TEMPLATE_ENTRY_RE`) | **155** entries, 155 unique ids |
| c | the product's own gate, **executed**: `python3 scripts/audit_content.py` → «OK: **155** articles have unique deep content entries.» (compares `id:\s*'…'` from `articles.ts` against `^\s*'…'\s*:` from the deep file) | 155, **0** missing, **0** orphan |
| d | the product's depth gate, **executed**: `python3 scripts/audit_article_depth.py` → articles **155**, expanded **155**, added editorial words 35 291, words min 766 / median 1082 / mean 1104 / max 2341, severity `{'ok': 155}`, candidates below target 0, missing metadata source 0, read-time mismatches 0 | 155 with severity `ok` |

`scripts/audit_canon_articles.py` also PASSes at this anchor (all 15 Canon routes ≥ 1000 words and
≥ 5 sections; 15 unique Canon bindings; legacy routes retain ≥ 2 body citations; the exact
Genin/Hermé dossiers retain stricter provenance and fail-closed wording).

## 3 — Built-artifact witness: all 155 entries are shipped, none is dead data

Independent of any source-side count, each of the 155 parsed entries was checked against the build:
take the first substantive line of its body (> 40 chars, not a `===`/`##`/`*` banner), truncate to 70
chars, and search for it in `dist/articles/<id>/index.html` after stripping `<script>` blocks and
tags, unescaping HTML entities and normalising whitespace.

- built article dirs: **158**
- entries whose verbatim fragment **is present** on their own page: **155 / 155**
- entries with no built page: **0**; fragments not found: **0**
- built dirs with **no** `dc` entry: exactly **3** — `confectionery-profession-history`
  (`historyArticles.ts`), `genin-tarte-au-citron-canon` and `herme-2000-feuilles-canon`
  (`canonArticles.ts`)

That is a fifth witness for the wave-11 composition **158 = 155 + 2 + 1**, this time from the build
side. The build-time-only contract is explicit (`src/pages/index.astro:6-7`: «Passes only article
METADATA (no content) to the browser. deepContents.ts is used only at build time and never
shipped.») and it is **fail-closed**, not silently thin — `src/data/articles.ts:6-10`: «Fallback-шаблон
запрещён: если контент отсутствует, сборка должна упасть, а не выпускать thin/duplicate page», with
`body()` throwing `` `[articles] Missing deepContents entry for ${_id ?? _topic}` `` when a key is
absent. A renamed or dropped key therefore breaks the build instead of producing an empty page.

## 4 — Blast radius: what wave 11 got right despite the faulty tool

The same column-0 anchor produced wave 11's *entry boundaries*, so every attribution that depended on
it was re-computed with the structural parser (owning entry = greatest key line ≤ hit line):

| line | token | owning entry (structural parser) | owning entry (faulty col-0 anchor) |
|---|---|---|---|
| :923 | `panande` | `couvreur-full-course` (key :898, entry 898–1036) | same |
| :3419 | `panande` | `tech-glossary-cap` (key :3379, entry 3379–3506) | same |
| :3480 | `panande` | `tech-glossary-cap` | same |
| :3546 | `panande` | `tech-choux` (key :3507) | same |
| :6865 | `panande` | `paris-brest-race-dessert` (key :6741, entry 6741–6878) | same |

`tech-choux` boundaries re-derive exactly: starts **:3507**, next key `tech-mirror-glaze` at **:3640**
→ entry **3507–3639**, as published; `panade` at **:3540** and `panande` at **:3546** inside it, as
published. No wave-11 statement about the two orthographies, the tooltip anchors
(`ArticleView.tsx:67`/`:74`), the `155+2+1` composition, `entityGraph.ts:92` or `StatsBar.tsx:171`
changes.

One unit clarification, recorded because it looks like a discrepancy and is not one: wave 11's
«`panande` 5 / `panade` 15» counts **occurrences**. Re-measured — `panande`: 5 occurrences on 5
lines; `panade`: **15 occurrences on 14 lines** (one line holds two). `re.findall(r'panad\w*')`
returns only `{'panade'}`, so there is no third orthography. Line-level distribution of the 14:
`recipe-gougeres` 4, `michalak-religieuse` 3, `recipe-profiteroles` 3, `tech-choux` 1,
`conticini-texture-first` 1, `conticini-paris-brest-iconic` 1, `recipe-chou-chantilly` 1.

## 5 — Method correction carried forward

1. **Census a hand-formatted multi-megabyte data file structurally, or with the product's own gate
   regex — never with a column-anchored grep.** Both were available here and both agree with each
   other; only ANVIL's ad-hoc anchor disagreed.
2. **Treat a count that contradicts the file's own header comment *and* the product's own gate as a
   tooling artefact first and a finding second.** Wave 11 had both signals in hand (the comment says
   155; `audit_content.py` prints 155) and still published the low number as a measurement with an
   «unresolved» label instead of interrogating its own regex.
3. **Publishing «unresolved» was the right call at the time** — it is what made this wave cheap to
   target. The correction is that it must not stay unresolved in a later wave.

## Boundaries

One anchor (`9a0b52e`) and one local build of it (`dist/`, produced in this session); no live-host
verification (egress to `*.milovicake.ru` is dead in this sandbox, so PROBIT's live-page School
observations remain single-source). The three `scripts/audit_*.py` gates were run directly with
system `python3` and their verbatim output is quoted; the product's Playwright/Vitest suites were not
executed (permanent sandbox dead end). Nothing in the product tree was mutated. ANVIL does not claim
the mixed indentation is a *style violation* — no formatter or lint config was checked — only that it
breaks column-anchored tooling, which is a fragility observation for the Product owner, not a
user-facing defect and not a MASTER row. Disposition stays with the School owner and the authorised
synthesiser.
