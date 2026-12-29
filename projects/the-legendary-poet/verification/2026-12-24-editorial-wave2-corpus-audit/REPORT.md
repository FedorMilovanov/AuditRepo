# The Legendary Poet — Editorial Wave 2 Corpus Audit (Remaining Essays, Profiles, Music & Connections)

- **Audit date:** 2026-12-24
- **Target repository:** `FedorMilovanov/TheLegendaryPoet` (`https://thelegendarypoet.ru`)
- **Verified `main` HEAD:** `267d40f66cb54ec7e9374cb7e34d9604f9c83ee6` *(advances `941d945d` by 1 commit via PR #730, touching only `suno/clips/PROMO.md`; `src/data/` is byte-identical to `941d945d`)*
- **Engineering matrix boundary:** `projects/the-legendary-poet/verified/MASTER_BUG_MATRIX.md` (`0` open engineering rows) was **left untouched**.
- **Reproducible evidence artifacts:**
  - `evidence/verify_tlp_wave2.py` — automated Wave 2 verifier checking `HEAD`, cross-file referential integrity (`12` music tracks, `16` poet IDs, `0` plain `http://`), and `5` confirmed Wave 2 editorial findings
  - `evidence/tlp-wave2-candidates.jsonl` — `5` verified Wave 2 candidate records (`TLP-W2-01..05`)
  - `evidence/tlp-wave2-summary.json` — parity invariants and disposition summary

---

## 1. Executive Summary

Wave 2 expands the `941d455d` / `941d945d` Wave 1 re-verification across all remaining published essays (`simonovSonArtilleristaPublished`, `benislavskayaPublished`, `lermontovRoadEssay`, `prorokDraft`, `yeseninPartOnePublic`, `yeseninPartTwoPublic` + expansions, `yeseninDuncanFirstMeetingPublished`, `fetNewYearEssay`, `mayakovskyPartOne`), the remaining poet profiles (`konstantinSimonov`, `osipMandelstam`, `nikolayNekrasov`, `alekseyKonstantinovichTolstoy`, `valeryBryusov`, `annaAkhmatova`, `alexanderBlok`), `musicTracks.ts`, `poetConnections.ts`, and `memory-places/*.ts`.

| Scope | Result |
|---|---|
| `941d945d -> 267d40f6` (`PR #730`) | `src/data/` untouched (`suno/clips/PROMO.md` only) |
| Cross-file parity invariants | **Clean:** `0` plain `http://` URLs, `0` broken `relatedMusicTrackIds` (`12` indexed), `0` broken `poetId` references in `poetConnections.ts` & `memory-places/*.ts` (`16` indexed), `0` unresolved `sourceIds` across single-file & composite essays |
| Rights-aware excerpts (`konstantinSimonov.ts`, `osipMandelstam.ts` 1933 epigram) | **Verified intentional:** explicitly bounded under GK RF Art. 1281 (`mandelstam-my-zhivem-fragment`, `simonov-*-short-excerpt`) |
| Confirmed new Wave 2 editorial defects (`TLP-W2-01..05`) | **`5/5` `CONFIRMED_CURRENT`** (`2` `Admit (editorial)`, `3` `Hold` for active PRs `#669`, `#676/#678`, `#628`) |

---

## 2. Detailed Wave 2 Findings (`TLP-W2-01..05`)

### `TLP-W2-01` — Raw Markdown backticks & internal QA hashes in published Simonov essay
- **Disposition:** `Hold for PR #669` | **Severity:** `S2` | **Open PR overlap:** `PR #669` (`fc992fac2`, touches `simonovSonArtilleristaDraft.ts`)
- **Files & SHA-256:**
  - `src/data/essays/simonovSonArtilleristaPublished.ts` (`6f699ef16e7e672863307c6472094cfcb07447551c22253680e76f407ae5a87a`)
  - `src/data/essays/simonovSonArtilleristaDraft.ts` (`46b1a60ed0f75f5b99023e01493f832b73ea3b18940da59227ab36e0d9912438`)
- **Verified evidence:**
  - `Published L16`: `polishForPublication` replaces `locator` -> `архивный указатель`, yet leaves raw Markdown backticks `` `10800112` `` inside reader prose (`'Отдельно установлен точный архивный указатель наградного объекта `10800112`,'`). `src/components/essay/richText.tsx` (`withGold`) only parses `**...**` and outputs backticks verbatim.
  - `Published L66`: editorial note exposes internal rights/provenance backlog (`"Открытыми остаются лишь вопросы происхождения отдельных цифровых копий и прав на повторное использование газетного факсимиле."`).
  - `Published L102` (`red-star-direct-288`): public `SourceLibrary` prints internal byte size and digest (`"Размер проверенного файла — 6 506 121 байт; SHA-256: 9e644dd79fd9d22199ec9cef158d2f1a9cf5ce5efbdc60f2eb3e578c8999e229."`).

### `TLP-W2-02` — Internal sprint/budget scoping note in published Benislavskaya bibliography
- **Disposition:** `Admit (editorial)` | **Severity:** `S2` | **Open PR overlap:** None
- **File & SHA-256:** `src/data/essays/benislavskayaPublished.ts` (`ee9d0d65bc31fb5394d05900ae10955a44643f358d465f267ed983c3998c934e`)
- **Verified evidence:**
  - `L49-L53` (`ben-1995-book`): reader-facing bibliography displays the internal sprint/cost decision `"Полный платный скан для v1 не требуется и не заказывается."`

### `TLP-W2-03` — English audit jargon (`witness`, `copy-text`) in Russian reader-facing copy (5 files)
- **Disposition:** `Hold for PR #676/#678` (for `index.ts`; `Admit` on standalone Yesenin expansion/public files, coordinate `sergeiYesenin.ts` with `PR #628`) | **Severity:** `S3`
- **Verified evidence:**
  - `src/data/essays/index.ts:108, 114` (`yeseninPartTwoPublished`): `'ПСС, т. 4: опубликованный академический witness заключения № 2028...'`, `'публичный академический witness итогов комиссии...'` (`PR #676`, `PR #678`).
  - `src/data/essays/yeseninPartOnePublic.ts:1285, 1465, 1510`: `'требует page witness титула...'`, `'как named memoir witness...'`.
  - `src/data/essays/yeseninPartTwoExpansion.ts:240`: `'Сергей Есенин, 1923 — отдельный архивный cover witness'`.
  - `src/data/essays/yeseninPartTwoSupplement.ts:20, 101, 119`: `'точный минимальный witness...'`, `'прямой witness...'`.
  - `src/data/library/sergeiYesenin.ts:155`: `'Для строгой согласованности с copy-text...'` (`PR #628`).
  - `src/data/collections/fetNewYear.ts:19`: `'печатный свидетель 1901 года подтверждает «мощно»'` (calque of *"printed witness"* propagated into `fetNewYearEssay.ts`).
  - *(Side asset parity note: `mayakovskyPartOne.ts:13-14` also holds dead cover paths `/images/essays/mayakovsky-gromovoy-card.jpg` overridden in `essays/index.ts:523-524`, matching the `ESSAY-DEAD-COVER-FIELDS` pattern noted in `WORK_QUEUE.md` for `brikCase.ts` and `mayakovskyGromovoy.ts`.)*

### `TLP-W2-04` — Internal Suno Pro commercial-license hedging in `musicTracks.ts`
- **Disposition:** `Hold for PR #628` | **Severity:** `S3` | **Open PR overlap:** `PR #628`
- **File & SHA-256:** `src/data/library/musicTracks.ts` (`046519fd8604309d35c46543284f0190c9ab50c9f08543d9aa8fe69f21a1e040`)
- **Verified evidence:**
  - `L303-L305` (`fet-siyala-noch`): `credits` and `rightsNotice` expose `'Музыкальная генерация — Suno v6'` and internal subscription legal hedging `'Коммерческое использование официальной загрузки при активном Suno Pro — по условиям Suno; охрана ИИ-элементов зависит от юрисдикции.'`.

### `TLP-W2-05` — Complete public-domain poems mislabeled `-fragment`, Akhmatova truncation/low testimonies, & Blok `royallib.com`
- **Disposition:** `Admit (editorial)` (coordinate Blok with `PR #727`) | **Severity:** `S3`
- **Verified evidence:**
  - `src/data/library/osipMandelstam.ts:23` (`mandelstam-dano-mne-telo-fragment`) carries `-fragment` on the complete 12-line public-domain poem (1909), contrasting with `mandelstam-my-zhivem-fragment` (1933, legitimately excerpted under GK RF Art. 1281).
  - `src/data/library/nikolayNekrasov.ts:23, 33`: both complete poems (1848, 1855) keep `-fragment` IDs even though `authorCommentary` explicitly notes `"Теперь обе представленные поэтические миниатюры можно прочесть полностью"`. (Same legacy `-fragment` pattern confirmed on complete poems in `alekseyKonstantinovichTolstoy.ts:23, 32` and `valeryBryusov.ts:23, 33` [`PR #727`]).
  - `src/data/library/annaAkhmatova.ts:53-86, 116`: `akhmatova-1` («Реквием») is truncated with `...`, the profile has only `3` `testimonies` (below `validate-library.ts` `5–9` target), and `L116` notes `"из частного исследовательского архива"`.
  - `src/data/library/alexanderBlok.ts:661, 693`: cites `royallib.com` mirrors alongside 14 `djvu.online` URLs (`PR #727`).

---

## 3. Reproducibility

```bash
git -C /tmp/tlp-current rev-parse HEAD
# 267d40f66cb54ec7e9374cb7e34d9604f9c83ee6
python3 projects/the-legendary-poet/verification/2026-12-24-editorial-wave2-corpus-audit/evidence/verify_tlp_wave2.py
```
