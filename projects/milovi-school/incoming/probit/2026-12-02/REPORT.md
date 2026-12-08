# PROBIT — Milovi School addendum (2026-12-02)

**Anchor:** `FedorMilovanov/Milovi_School@9a0b52e6bcfda5635694b83cf2ec88150b7901e6` (live == repo HEAD)
**Method:** source/static + live page reads. **The site was not built**: `npm ci` succeeded (380 packages) but `npx astro build` refuses Node v22.22.3 against `engines: >=22.23.4`.

## Counts — consistent at 158, but not derived

| Source | Value |
|---|---|
| `src/data/articles.ts` objects | **155** (155 unique ids, 155 `category`, 155 `image`) |
| `src/data/canonArticles.ts` | 2 |
| `src/data/historyArticles.ts` | 1 |
| compiled `libraryClientMeta` | 158 (155 + 2 + 1, no id collisions — `library.ts` throws on collision) |
| live hero | 158 ✔ |
| live stats block | material 158 / sections 19 / chefs 14 / "на русском" 100 % |
| live category chips | Шефы 58 + 14 chefs (5,4,4×11,5) + Техники 14 + Французская кухня 7 + Рецепты 55 + Histoire 19 + Chiffres 5 = 158 ✔ |

Math reconciles. `libraryClientMeta` derives from `articles`; 19 category ids in `categories.ts` matches the 19 distinct `category` values in `articles.ts` (recipes 55, histoire 18, techniques 14, french-cuisine 7, chiffres 5, 14 chef categories × 4 except `jacques-genin` 4 + 1 canon = 5). `library.ts` also enforces base/expansion id parity and rejects orphan overrides, appends and canon ids — the corpus cannot silently drift.

**But:** `src/data/entityGraph.ts:92` hardcodes `'…: 158 материалов об истории, техниках, ингредиентах и шефах.'` in `schoolNode.description`, which is emitted as `EducationalOrganization` JSON-LD. Nothing derives it, and no script asserts it (`grep` over `scripts/` + `src/` finds no counter gate). `StatsBar.tsx:171` similarly hardcodes `target={100}` for "на русском". Same class of defect the Cake project has already been bitten by; low severity today because the numbers happen to agree.

## Editorial defects — real, visible, source-located

- **`plunger pâte`** in `deepContents.ts` under `tech-choux`, in the sentence that explains the mechanism: «Это создаёт особую структуру — plunger pâte — которая при выпечке удерживает пар и создаёт полость.» Confirmed on the live page `https://french.milovicake.ru/articles/tech-choux/` in the first content paragraph. A translation artefact presented as a technical term.
- **`panande` vs `panade`** — 5 vs 15 occurrences in `deepContents.ts`; one of the `panande` hits is inside `tech-choux` while the same article uses `panade` and the runtime tooltip keys on `panade` (`ArticleView.tsx:66/71`). Mixed spelling of the article's own glossary term.
- No duplicated words (`(\b\w{3,})\s+\1` → 0) and no mixed-script homoglyph tokens (0) anywhere in `deepContents.ts`. The corpus is typographically clean apart from the two items above.

## Sources — visible attribution is complete, `articles.ts` alone is not

`articles.ts` has `sourceUrl` on 148/155 and `sourceLabel` on 149/155; the missing 7 are the recipes `recipe-macarons-herme`, `recipe-croissant-poilane`, `recipe-eclairs-adam`, `recipe-opera-dalloyau`, `recipe-millefeuille-inverser`, `recipe-baba-rhum-alain-ducasse`, `recipe-tarte-citron-grolet` — and all 7 are covered by `articleOverrides.ts` (79 overrides, every one of them adding `sourceUrl`). The live pages do render the source block (verified on `recipe-opera-dalloyau` → «Dalloyau — chronologie officielle, création de l'Opéra en 1955 ↗»). So: **no reader-facing gap**, one maintainability trap — the citation lives in a different file than the article, and `src/pages/articles/[id].astro:151` only emits `citation` when `sourceUrl` survives the override merge. Any future refactor that reads `articles.ts` directly would silently drop 7 citations.

Evidence-grade depth: `deepContents.ts` has 155 entries, but only **17** contain any `http(s)://` URL. The remaining 138 rely on `author`/`sourceLabel` prose plus per-article expansion modules (`articleExpansionParts/`), and `historyEvidence.ts` supplies the graded A/B/C/D bibliography for history pieces. `scripts/audit_article_depth.py` passes: 155 articles, all `ok`, median 1 082 words, min 766, 0 below target, 0 missing metadata, 0 read-time mismatches. Depth is not the issue; *which claim is anchored to which URL* is unevenly machine-checkable, which matters because `/sources/` promises a hierarchy of primary/professional/academic/reference evidence.

## Honest-synergy check (Cake ↔ School)

- Cake → School: 4 pages only (`/`, `/o-konditere/`, `/svadebnye-torty/`, `/certificates/`), 6 links, no `sameAs`, `llms.txt:73` states the educational disclaimer, School is absent from both sitemaps. Correctly kept out of the commercial entity graph.
- School → Cake: hero CTA, in-article note ("Эта статья — часть образовательной библиотеки Milovi Cake…"), `/about/` "Связь с Milovi Cake", footer. Every one carries the "not a menu / not technological cards" disclaimer.
- Live `/about/` discloses generative AI use, names the editor, and disclaims brand partnership. This is stronger disclosure than most competitor libraries and is consistent with the visible per-image "Генеративная редакционная иллюстрация (AI)" captions.

**Conclusion:** no finding of dishonest synergy. The relationship is disclosed at both ends and structurally separated (no cross-domain `sameAs`, no sitemap bleed).
