# GB Is My Strength — Editorial Wave 2 Asset Integrity, Bundle Ratchet & Route Parity Audit

- **Audit date:** 2026-12-24 *(revalidated 2026-12-28 against `2c0a9bb7c`)*
- **Target repository:** `FedorMilovanov/gb-is-my-strength` (`https://gospod-bog.ru`)
- **Verified `main` HEAD:** `2c0a9bb7c91ed7cb1173c8488177877aeb79373b`
- **Engineering matrix boundary:** `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md` was **left untouched**.
- **Reproducible evidence artifacts:**
  - `evidence/verify_gb_wave2.py` — verifies all `71` MDX `ogImage` targets on disk, `js/glossary.js` byte size against the `12,000`-byte cap, `llms.txt` ↔ `sitemap.xml` route parity, and plain `http://` external links in `src/`, `data/`, `karty/`
  - `evidence/gb-wave2-summary.json` — full JSON output at `1a9b1ecc4`

---

## 1. Confirmed Findings & Re-verifications at `2c0a9bb7c`

### 1.1 Stale `ogImage` frontmatter paths in two Gill MDX sources (masked by standalone pilot `.astro` heads)
- `src/content/articles/dzhon-gill-chast-1-chelovek.mdx:21` (`d1670b145...`) points `ogImage` at `/images/og-gill-authentic-study-cover.webp`, which does **not** exist in `images/` or `public/`.
- `src/content/articles/dzhon-gill-spravochnik.mdx:19` (`90bfea575...`) points `ogImage` at `/images/og-gill-five-volumes-shelf.webp`, which does **not** exist in `images/` or `public/` (and `scripts/resize_og.py:23` also writes that legacy filename).
- **Live surface impact:** `0` broken `<meta property="og:image">` tags on built pilot pages today because `GillPart1PageHead.astro:40` and `GillSpravochnikPageHead.astro:39` hardcode the live `/images/og-dzhon-gill-chast-1-chelovek.webp` and `/images/og-dzhon-gill-spravochnik.webp` assets (both present on disk). However, any consumer reading `getCollection('articles')` MDX frontmatter directly would hit 404 paths (`Admit (editorial/cleanup)`).
- All remaining `69/71` MDX `ogImage` paths and all `/images/`, `/fonts/`, `/icons/` references in `src/` and `data/` resolve on disk.

### 1.2 `WORK_QUEUE.md` `Glossary JS bundle ratchet reverify` — Current measurement passes `12,000`-byte cap
- Historical measurement: `12,457` bytes on PR `#1584` head `9a8d71a5c`.
- Current measurement on `main@2c0a9bb7c`: **`js/glossary.js` = `11,976` bytes** (`24` bytes below the `12,000`-byte cap).

### 1.3 `llms.txt` ↔ `sitemap.xml` parity & plain `http://` external links
- **`llms.txt` vs `sitemap.xml`:** `103` URLs in `llms.txt` vs `106` URLs in `sitemap.xml`; **`0`** non-manifest `llms.txt` URLs are missing from `sitemap.xml`.
- **Plain `http://` external URLs (`6` occurrences in `src/` + `data/`):**
  - `src/components/journal/G3Dossier.astro:129` (`http://g3min.org/about/who-we-are/`) & `src/data/journal/g3HistorySources.ts:11` (`http://www.g3conference.com:80/?feed=rss2`)
  - `src/content/articles/kod-da-vinchi.mdx:302` & `KodDaVinchiSectionSummaryTitleAuto.astro:40` (`http://www.danbrown.com/media/todayshow.htm`, historical 2006 Dan Brown site citation)
  - `src/content/articles/spravochnik.mdx:46` & `BaptistyRossiiSpravochnikBody.astro:126` (`http://e-heritage.ru/Book/10071267`)

---

## 2. Reproducibility

```bash
git -C /tmp/gb-current rev-parse HEAD
# 2c0a9bb7c91ed7cb1173c8488177877aeb79373b
python3 projects/gb-is-my-strength/verification/2026-12-24-editorial-wave2-assets-and-queue-reverify/evidence/verify_gb_wave2.py
```
