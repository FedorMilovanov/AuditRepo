# The Legendary Poet — Current-HEAD Editorial Wave 1 Re-verification & Corpus Inventory

- **Audit date:** 2026-12-24
- **Target repository:** `FedorMilovanov/TheLegendaryPoet` (`https://thelegendarypoet.ru`)
- **Verified `main` HEAD:** `941d945d7af3b004128d1768d016f9d85b7ab73f` *(note: `PR #787` referenced `941d455d...` — a two-digit transposition of the exact same `main` tip `941d945d7af3b004128d1768d016f9d85b7ab73f`; `origin/main` has not advanced)*
- **Engineering matrix boundary:** `projects/the-legendary-poet/verified/MASTER_BUG_MATRIX.md` (`0` open engineering rows) was **left untouched**; all findings below are editorial/source-apparatus candidates staged strictly in this verification package.
- **Reproducible evidence artifacts:**
  - `evidence/verify_tlp_wave1.py` — automated verifier checking exact `HEAD`, file SHA-256 hashes, verbatim line matches, corpus inventory, and open-PR overlaps
  - `evidence/tlp-inventory.json` — machine inventory of all `16` poet profiles (`115` canonical poems) and `13` published essays
  - `evidence/tlp-wave1-candidates.jsonl` — `13` verified candidate records (`8` Wave 1 + `5` Broad Sweep)
  - `evidence/tlp-wave1-summary.json` — summary metrics

---

## 1. Executive Summary

Every Wave 1 TLP editorial candidate from `AuditRepo PR #787` (`Items 1–4`) was re-verified directly against the live `main` source files at `941d945d7af3b004128d1768d016f9d85b7ab73f`, alongside a full automated sweep of all `16` poet profiles (`src/data/library/*.ts`, rendered via `poetRuntimeIndex.generated.ts` / `PoetDetailPage.tsx` / `PoemCard.tsx`) and all `13` published essays (`src/data/essays/index.ts`).

| Scope | Checked | Confirmed Current | Disproved / Fixed | Held for Open PR | Admitted (`editorial`) | Optional |
|---|---:|---:|---:|---:|---:|---:|
| Wave 1 Items 1–4 (`TLP-W1-01A..04B`) | 8 | 8 | 0 | 4 (`#672`, `#676`) | 4 | 0 |
| Broad Corpus Sweep (`TLP-BROAD-01..05`) | 5 | 5 | 0 | 0 | 4 | 1 |
| **Total** | **13** | **13** | **0** | **4** | **8** | **1** |

---

## 2. Open-PR Overlap Audit (`FedorMilovanov/TheLegendaryPoet`, 24 open PRs inspected)

| Open PR | State / Mergeability | Overlapping Files in Active Wave 1 / Corpus | Impact on Candidates |
|---|---|---|---|
| **PR #672** (`e50f8d5e5`) | `OPEN / BLOCKED` | `src/data/essays/yeseninKutezhi.ts`, `src/data/essays/yeseninPartTwoPublic.ts` | **Overlaps `TLP-W1-02A`, `TLP-W1-02B`** (`#672` only adds 1 commentary citation for «Чёрный человек» and does **not** fix the `Research` repo leak or poem/Bible defects — hold edits on `yeseninKutezhi.ts` until `#672` resolves) |
| **PR #676** (`5820c2b7c`) | `OPEN / BLOCKED` | `src/data/essays/brikCase.ts`, `src/data/essays/essayCitations.ts`, `src/data/essays/index.ts`, `src/data/essays/mayakovskyGromovoy.ts`, `src/data/essays/mayakovskyPartOne.ts`, `src/data/essays/mayakovskyPartTwoVisual.ts` | **Overlaps `TLP-W1-03A`, `TLP-W1-03B`, `TLP-BROAD-05`** (`#676` adds `citationId` anchors only and does **not** resolve Bible source mismatches in `brikCase` / `mayakovskySources.ts` — hold `brikCase.ts` / `mayakovskyGromovoy.ts` edits until `#676` resolves) |
| **PR #727** (`a0793317c`) | `OPEN / CLEAN` | `src/data/library/alexanderBlok.ts`, `src/data/library/valeryBryusov.ts`, `src/data/runtime/supplementaryPoets.generated.ts` | **Partial overlap with Broad Sweep** (`valeryBryusov.ts` has `0` testimonies, `-fragment` IDs, and a `Google Drive` note at `L56`; `alexanderBlok.ts` has `14` `djvu.online` URLs) |
| **PR #628** (`DIRTY`) | `OPEN / DIRTY` | `src/data/library/sergeiYesenin.ts`, `src/data/library/musicTracks.ts`, `src/data/runtime/supplementaryPoets.generated.ts` | **Overlaps `TLP-BROAD-01`, `TLP-BROAD-04`** (adds `"Поёт зима — аукает…"` to `sergeiYesenin.ts`; coordinate edits to `sergeiYesenin.ts` with `#628`) |
| **PR #678** (`17badf336`) | `OPEN / DIRTY` | `src/data/essays/index.ts`, `src/data/essays/borodinoOriginEssay.ts`, `src/data/essays/browserEssayData.ts` | **Overlaps `TLP-BROAD-05`** (`index.ts` essay catalog registration) |
| **PR #669** (`fc992fac2`) | `OPEN / BLOCKED` | `src/data/essays/simonovSonArtilleristaDraft.ts` | Touches draft source only (published wrapper `simonovSonArtilleristaPublished.ts` unaffected) |
| **PR #736, #735, #717, #697, #633, #595** | `OPEN` | Shell perf, community contract, docs, SEO manifest, reader runtime | No file collision with Items 1–4 |

---

## 3. Complete Corpus Inventory (`941d945d7af3b004128d1768d016f9d85b7ab73f`)

### 3.1 Poet Profiles (`16` profiles, `115` canonical poems in `poetRuntimeIndex.generated.ts`)

`PoemCard.tsx:144-152` renders `poem.textualNote` directly to readers, and `PoetDetailPage.tsx:201` renders `poet.testimonies` when present.

| File | Poems Truncated (`<...>`) | Testimonies | Workflow Leaks in `textualNote` | `djvu.online` URLs | `-fragment` Poem IDs | Open PR |
|---|---:|---:|---:|---:|---:|---|
| `src/data/library/afanasyFet.ts` | 0 | 8 | 0 | 1 (`L173`) | 0 | — |
| `src/data/library/alekseyKonstantinovichTolstoy.ts` | 0 | **0** | 0 | 0 | 2 (`L23, L32`) | — |
| `src/data/library/alexanderBlok.ts` | 0 | 9 | 0 | 14 | 0 | `PR #727` |
| `src/data/library/alexanderPushkin.ts` | 0 | 7 | **7** (`VERIFIED` / `HOLD` / `PR #592`) | 0 | 0 | — |
| `src/data/library/annaAkhmatova.ts` | 0 | 3 | 0 | 0 | 0 | — |
| `src/data/library/borisPasternak.ts` | **1** (`L105`) | 7 | 0 | 0 | 0 | — |
| `src/data/library/fyodorTyutchev.ts` | 0 | 7 | **7** (`VERIFIED` / `HOLD`) | 0 | 0 | — |
| `src/data/library/konstantinSimonov.ts` | 0 | **0** | 0 | 0 | 0 | — |
| `src/data/library/marinaTsvetaeva.ts` | 0 | **0** | 0 | 1 (`L44`) | 2 (`L23, L33`) | — |
| `src/data/library/mikhailLermontov.ts` | 0 | 8 | 0 | 9 | 0 | — |
| `src/data/library/nikolayGumilev.ts` | **1** (`L134`) | 8 | **1** (`Google Drive` at `L65`) | 0 | 0 | — |
| `src/data/library/nikolayNekrasov.ts` | 0 | **0** | 0 | 0 | 2 (`L23, L33`) | — |
| `src/data/library/osipMandelstam.ts` | 0 | **0** | 0 | 0 | 2 (`L23, L33`) | — |
| `src/data/library/sergeiYesenin.ts` | 0 | 7 | **4** (`HOLD` at `L63, L119, L155, L217`) | 14 | 0 | `PR #628` |
| `src/data/library/valeryBryusov.ts` | 0 | **0** | **1** (`Google Drive` at `L56`) | 0 | 2 (`L23, L33`) | `PR #727` |
| `src/data/library/vladimirMayakovsky.ts` | **3** (`L114, L127, L136`) | 10 | 0 | 0 | 0 | — |

### 3.2 Published Essays (`13` active entries in `src/data/essays/index.ts:publishEssayCatalog`)

1. `fetNewYearEssay` (`src/data/essays/fetNewYearEssay.ts`)
2. `fetSiyalaNochEssay` (`src/data/essays/fetSiyalaNochEssay.ts`) — **Wave 1 Item 1**
3. `simonovSonArtilleristaPublished` (`simonovSonArtilleristaDraft.ts` -> `simonovSonArtilleristaPublished.ts`)
4. `benislavskayaPublished` (`benislavskayaDraft.ts` -> `benislavskayaPublished.ts`)
5. `lermontovRoadPublished` (`lermontovRoadEssay.ts`)
6. `prorokPublished` (`prorokDraft.ts`)
7. `yeseninKutezhiPublished` (`yeseninKutezhi.ts` -> `yeseninKutezhiVisual.ts`) — **Wave 1 Item 2 (`PR #672`)**
8. `yeseninPartOnePublished` (`yeseninPartOnePublic.ts`)
9. `yeseninPartTwoPublished` (`yeseninPartTwoPublic.ts` + `index.ts` overrides) — **Broad Sweep (`L93, L327`)**
10. `yeseninDuncanPublished` (`yeseninDuncanFirstMeeting.ts` -> `yeseninDuncanFirstMeetingPublished.ts`)
11. `mayakovskyPartOnePublished` (`mayakovskyPartOne.ts` + `mayakovskySources.ts`) — **(`PR #676`)**
12. `mayakovskyPartTwoPublished` (`mayakovskyPartTwoVisual.ts` + `mayakovskyGromovoy.ts` + `mayakovskySources.ts`) — **Wave 1 Item 3 (`PR #676`)**
13. `brikCasePublished` (`brikCase.ts` -> `brikCaseVisual.ts` + `brikDocumentSources` in `mayakovskySources.ts`) — **Wave 1 Item 3 (`PR #676`)**

---

## 4. Detailed Findings — Wave 1 Items 1–4 (`PR #787`)

### `TLP-W1-01A` / `TLP-W1-01B` — Fet: `fetSiyalaNochEssay.ts` (Item 1)
- **Disposition:** `Admit (editorial)` | **Severity:** `S2` (`01A`), `S3` (`01B`) | **Open PR overlap:** None
- **Owner & SHA-256:** `src/data/essays/fetSiyalaNochEssay.ts` (`32234b3c2530bd0ef25e36c9898afac63f1e5078fd41d0f1333a7a265514e04d`)
- **Verified evidence:**
  - `L26`: internal publishing note `"Ссылка ведёт к существующему ролику; повторная загрузка не требуется."`
  - `L27`: raw Suno production log exposed to readers: `"Музыкальная редакция создана в Suno v6 30 ноября 2026 года; официальный MP3-экспорт длится 197,6 секунды, стерео, 48 кГц. ... Это машинный анализ, а не человеческое прослушивание: он помогает описать форму и вероятные тембры, но не подтверждает качество баланса, дикции, отсутствие артефактов и точность финала."`
  - `L51`: `coverCredit` reads `"THE LEGENDARY POET — квадратная обложка, явно выбранная владельцем для MP3 и сайта; символическое Suno v6 artwork, не исторический портрет."`
  - `L68`: `tlp-suno-generation` exposes `"Suno generation ID cff21722-e9ab-4ffd-bd1d-ce6d6e0c48b9 ... она не заменяет полную человеческую аудио-приёмку."` without a public `url`; `L71` (`bible-1corinthians-15`) declares `1 Кор. 15:20–22` while linking to `1co/15%3A20-23` (including verse 23).
  - `L5` (`TLP-W1-01B`): Despite `kicker: 'История одного стихотворения'`, the essay contains only a single-line epigraph (`"Ты пела до зари, в слезах изнемогая…"`) and omits the full 16-line poem (which exists on the poet profile `afanasyFet.ts:81-102`, `fet-3`, using the RVB/Biblioteka poeta 1959 text reading `"чтоб, звука не роняя"`). Historical dates (`2 августа 1877`, letter to Tolstoy `3 августа 1877` titled `"Опять"`, *Evening Lights* 1883 p. 49) were independently verified as accurate.

### `TLP-W1-02A` / `TLP-W1-02B` — Yesenin: `yeseninKutezhi.ts` (Item 2)
- **Disposition:** `Hold for PR #672` | **Severity:** `S1` (`02A`), `S2` (`02B`) | **Open PR overlap:** `PR #672` (`e50f8d5e5`)
- **Owner & SHA-256:** `src/data/essays/yeseninKutezhi.ts` (`6f6e68a2479b7576e53160f1ea45c678ed46e363bb1e09a2b86d42a4b85e5152`), rendered via `yeseninKutezhiVisual.ts` -> `yeseninKutezhiPublished`
- **Verified evidence:**
  - `L648` (`TLP-W1-02A`): `sources` entry links directly to the private/internal repo `https://github.com/FedorMilovanov/Research/blob/main/%D0%A1%D0%95%D0%A0%D0%98%D0%AF%20%D0%A1%D0%95%D0%A0%D0%94%D0%A6%D0%95/04_THEOLOGICAL_ANTHROPOLOGY_HEART_WILL_NATURE.md`, and `L568` cites `"Материалы серии «Сердце»"` to readers as an authority. `PR #672` does **not** remove this leak.
  - `L114-L120` (`TLP-W1-02B`): Poem `"Я обманывать себя не стану..."` is titled `title: 'Москва кабацкая'` with `year: 1924`. Per PSS (1995, vol. 1, pp. 165–166 / RVB `097.html`), this untitled poem was written in **1922** (`«Москва кабацкая»` is the title of the 1924 collection/cycle containing it). Across the `13` embedded `{ type: 'poem' }` blocks, `9` use `<...>` truncations, `3` (`«Москва кабацкая»` 1 stanza, `«Русь советская»` 2 lines, `«Чёрный человек»` 7 lines) are unmarked partial excerpts lacking both `<...>` and `(отрывок)` in their titles, and only `1` (`«До свиданья, друг мой, до свиданья»`, 8 lines) is printed in full.
  - `L731`: Generic Bible source entry (`https://ru.wikisource.org/wiki/Синодальный_перевод`) lists 8 references (`Ин. 10:9; Ин. 3:14–15; Лк. 23:40–42; Евр. 3:7–15; Рим. 2:5; 2 Кор. 6:2; Ис. 53:5; Мф. 11:28`), 5 of which never appear in the essay prose, while prose-cited `Рим. 1:25` (`L497`) and `2 Кор. 7:10` (`L618`) are missing from `sources`. Secondary memoir links include `tounb.ru` (Poletaev retelling) and `esenin-lit.ru` without printed bibliographic locators.

### `TLP-W1-03A` / `TLP-W1-03B` — Brik & Mayakovsky: `brikCase.ts` + `mayakovskySources.ts` (Item 3)
- **Disposition:** `Hold for PR #676` | **Severity:** `S2` | **Open PR overlap:** `PR #676` (`5820c2b7c`)
- **Owners & SHA-256:**
  - `src/data/essays/brikCase.ts` (`b8378ab506b95c488fa413f4bfad5f6435e1f7958b353263d12c94922ed776b8`)
  - `src/data/essays/mayakovskySources.ts` (`cc475f78481959b321b55264f96a6908d0f21f964e5a0441621d2b150e3178d1`)
  - `src/data/essays/mayakovskyGromovoy.ts` (`1919c85cb48f31f7f09a9dfee232d044eb02f8b1479678cb412687897e597920`)
- **Verified evidence:**
  - `TLP-W1-03A`: Both `brikCase.ts:226` and the active `index.ts:554` override `brikDocumentSources` (`mayakovskySources.ts:720-726`, `id: 'bible-brik'`) declare `1 Кор. 13:5–6` (`"1 Кор. 13:5–6 и другие места, указанные в нравственном заключении."`), pointing to the generic Wikisource root `Синодальный_перевод`. Yet `brikCase.ts:193-201` (`reflection`) never cites or discusses `1 Кор. 13:5–6` (nor any specific Scripture verse).
  - `TLP-W1-03B`: In `mayakovskySources.ts:496-502` (`synodal-bible-mayakovsky`, used by `mayakovskyPartTwoPublished`), the note lists `Лк. 23:40–43` whereas `mayakovskyGromovoy.ts` cites `Лк. 23:40–42`, and `mayakovskyGromovoy.ts` cites `2 Кор. 6:2` and `Мф. 11:28`, both omitted from `synodal-bible-mayakovsky`. `PR #676` adds `citationId` anchors only and does not fix either mismatch.

### `TLP-W1-04A` / `TLP-W1-04B` — Gumilev & Tsvetaeva Profiles (Item 4)
- **Disposition:** `Admit (editorial)` | **Severity:** `S2` | **Open PR overlap:** None
- **Owners & SHA-256:**
  - `src/data/library/nikolayGumilev.ts` (`c2e779eb4159c41b40d5fb12217b7e5f2fe7c7a087834824f49ad72e1fc5a45f`)
  - `src/data/library/marinaTsvetaeva.ts` (`04d9e898e7724413ae9686f542cb6917d17a7026853864196b47908f90f5faee`)
- **Verified evidence:**
  - `nikolayGumilev.ts:65` (`gumilev-1`, «Жираф»): rendered `textualNote` states `"Это подтверждено непосредственным осмотром обоих факсимильных листов из Google Drive;"` — internal storage leak visible in `PoemCard.tsx:144-152`.
  - `nikolayGumilev.ts:122-147` (`gumilev-3`, «Слово»): poem text is truncated at `L134` with `<...>` (omitting stanzas 3–4), lacking the textual apparatus present on `gumilev-1` and `gumilev-2`.
  - `marinaTsvetaeva.ts:15-44`:
    - `testimonies` field is absent (`0` testimonies vs `validate-library.ts:206` minimum `2`, target `5–9`).
    - Both poem IDs are misnamed `-fragment` (`tsvetaeva-moim-stiham-fragment` at `L23`, `tsvetaeva-mne-nravitsya-fragment` at `L33`), even though `"Моим стихам, написанным так рано…"` (1913, RGALI f. 1190 op. 2) is a complete 3-stanza / 12-line poem and `"Мне нравится..."` (1915) is a complete 3-octave / 24-line poem; `fullBio` also retains a channel-fragment caveat.
    - `fullBio` (`L15`) uses the euphemism `"она погибла"` in Yelabuga without stating the documented suicide of 31 August 1941 (contrasting with the explicit historical framing in `yeseninKutezhi.ts` and `mayakovskyGromovoy.ts`).
    - `sources` (`L44`) rely on unlocalized/mirror links (`poets.org/poet/marina-tsvetaeva`, `ru.djvu.online/file/L9XbZw4uDl589`, and punycode aggregator `xn--80apgoet0f.xn--p1ai/...`) instead of primary scholarly editions/archives.

---

## 5. Broad Corpus Sweep Findings (`TLP-BROAD-01..05`)

1. **`TLP-BROAD-01` (`Admit (editorial)`, `S2`) — Public `textualNote` workflow leaks (`HOLD`/`VERIFIED`/`PR #592`/`Google Drive`):** Beyond Gumilev, rendered `PoemCard` notes expose internal QA/workflow tokens in `alexanderPushkin.ts` (`L141–L212`, 7 poems incl. `"PR #592 всё ещё HOLD"`), `fyodorTyutchev.ts` (`L199–L272`, 7 poems), `sergeiYesenin.ts` (`L63–L217`, 4 poems — overlaps `PR #628`), and `valeryBryusov.ts` (`L56`, `"из Google Drive"` — overlaps `PR #727`).
2. **`TLP-BROAD-02` (`Admit (editorial)`, `S2`) — Truncated canonical poems (`<...>`) in other poet profiles:** `borisPasternak.ts:105` («Зимняя ночь») and `vladimirMayakovsky.ts:114, 127, 136` («Лиличка!»).
3. **`TLP-BROAD-03` (`Admit (editorial)`, `S3`) — Missing `testimonies` & `-fragment` IDs across 5 additional profiles:** `alekseyKonstantinovichTolstoy.ts` (`0` testimonies, 2 `-fragment` IDs), `konstantinSimonov.ts` (`0` testimonies), `nikolayNekrasov.ts` (`0` testimonies, 2 `-fragment` IDs), `osipMandelstam.ts` (`0` testimonies, 2 `-fragment` IDs), `valeryBryusov.ts` (`0` testimonies, 2 `-fragment` IDs — overlaps `PR #727`).
4. **`TLP-BROAD-04` (`Admit (editorial)`, `S3`) — Unofficial `djvu.online` / `ru.djvu.online` & `royallib.com` mirror URLs:** `39` `djvu.online` occurrences across `5` poet files (`afanasyFet.ts:1`, `marinaTsvetaeva.ts:1`, `mikhailLermontov.ts:9`, `alexanderBlok.ts:14` [`PR #727`], `sergeiYesenin.ts:14` [`PR #628`]), plus `fetNewYearEssay.ts:19` (`royallib.com` for Ranchin instead of the RUDN PDF used in `fetSiyalaNochEssay.ts`).
5. **`TLP-BROAD-05` (`Optional`, `S4`) — Internal `docs/research/*.md` ledger in `yeseninPartTwoPublished`:** `src/data/essays/index.ts:93, 327` links `yes2-publication-ledger` to `docs/research/YESENIN_PART_II_PUBLICATION_SOURCE_LEDGER_2026-08.md` on GitHub (publicly accessible in the repo, so low risk; `index.ts` overlaps `PR #676` and `PR #678`).

---

## 6. Reproducibility

```bash
git -C /tmp/tlp-current rev-parse HEAD
# 941d945d7af3b004128d1768d016f9d85b7ab73f
python3 projects/the-legendary-poet/verification/2026-12-24-editorial-wave1-reverify/evidence/verify_tlp_wave1.py
```
