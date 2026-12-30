# Wave 17 Verification Report — `Milovi_School` `main@1f6809cf` (Recipe Contract Parity & Metadata/Quote Blind Spots)

- **AuditRepo wave:** Wave 17 (`2026-12-30`)
- **Product repo:** `FedorMilovanov/Milovi_School` (read-only)
- **Product `main` SHA:** `1f6809cf65ce300abbd76d907190cb3cb3f24cf3`
- **Relevant open Product PRs / issues:**
  - `Milovi_School PR #94` (`fix/recipe-coherence-ms05` @ `b120ee0881f07c1d9bbef8daed6e8a01a5bf73e2`, `OPEN`, all CI checks `SUCCESS`)
  - `Milovi_School issue #100` (`OPEN`, `content(seo): correct mousse title and substantiate brigade de cuisine history`)
  - `Milovi_School PR #98` (`deps(npm)`, `OPEN`, CI failing on `validate`/`audit`/`Source, build and browser contracts`/`Publish gallery quality status`)
- **Extractor & facts:** `audit_wave17_ms_facts.mjs` → `evidence/wave17-ms-facts.json`

## Summary of Findings

`projects/milovi-school/verified/MASTER_BUG_MATRIX.md` previously reported **0** active units. Direct source inspection and execution of `Milovi_School`'s own Python contract suite at `main@1f6809cf` establish **two confirmed direct defects** on `main`:

1. **`MS-RECIPE-CONTRACT-PARITY-001` (NEW — confirmed on `main@1f6809cf`, fix open in `PR #94`):**
   - `src/data/articles.ts` defines **`47`** `recipeData` entries, yet `scripts/audit_rendered_content.py:130` enforces visible-formula ↔ `Recipe` JSON-LD parity for **only `1/47`** (`recipe-croissant-poilane`), leaving `46` recipe entries unguarded.
   - `recipe-pain-au-chocolat`: `recipeData` declares `prepTime: 'PT4H'`, `cookTime: 'PT18M'`, `yield: '8-10 пан о шокола'`, **`12`** ingredients including **`16` шоколадных брусков** (`2` bars per pastry = `8` pieces max, contradicting `8-10`), and omits `updatedAt`, inconsistent with the harmonized home formula (`PT17H`, `PT20M`, `Около 14 изделий`, `28` bars) staged in `PR #94`.
   - `recipe-millefeuille-inverser`: `recipeData` omits most formula components (`5` summary ingredients vs `15` actual dough/diplomate/caramelization items), declares `prepTime: 'PT14H'`, `yield: '6 порций'`, and `src/data/deepContents.ts` asserts unverified zero-shrinkage (`«Тесто не деформируется и не сжимается»`) and premature gelatin setting.

2. **`MS-SEO-METADATA-001` (re-verified on `main@1f6809cf`, `Milovi_School#100` `OPEN`, plus quote-checker false-PASS mechanism):**
   - `src/data/articles.ts` retains `'Мусс о шокола: классический французский шоколадный мусс'` (`recipe-mousse-au-chocolat`) and `'Бригада де кухни: иерархия французского ресторана'` + `'Классическая организация профессиональной кухни, придуманная Эскоффером.'` (`cuisine-brigade`).
   - `src/data/deepContents.ts` retains the uncited direct quotation `«Кухня — это армия», — писал Эскоффер. — «Шеф-повар — это генерал. Его приказы должны выполняться быстро, без дискуссий, без исключений».`
   - Running `python3 scripts/audit_attributed_quotes.py --strict` on `1f6809cf` exits `0` (`0` uncited quotes reported) because `MIN_QUOTE = 45` drops the `17`-character opening clause (`«Кухня — это армия»`) and `ATTR_RES` searches only within `ATTR_WINDOW = 160` characters *after* the closing guillemet, missing interpositive attributions (`«...», — писал Эскоффер. — «...»`).

## Pure-Python Contract Executions on `main@1f6809cf`

- `scripts/audit_content.py`: PASS (`155` articles have unique `deepContents` entries)
- `scripts/audit_article_depth.py`: PASS (`155/155` ok, `0` below target)
- `scripts/audit_canon_articles.py`: PASS (`15/15` Canon routes)
- `scripts/audit_editorial_quality.py`: PASS (`155` articles, `0` issues)
- `scripts/audit_mixed_script.py --strict`: PASS (`0` mixed-script words)
- `scripts/audit_attributed_quotes.py --strict`: PASS (`exitCode: 0`, masking the uncited Escoffier quote above)
- `scripts/audit_source_links.py --selftest`: PASS
