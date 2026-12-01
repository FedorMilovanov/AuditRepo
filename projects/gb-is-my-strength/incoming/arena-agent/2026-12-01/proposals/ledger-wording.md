# Proposed ledger wording — wave 8 (2026-12-01)

Anchor: Product `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30), production-like artifact.
These are **proposals**; admission, arithmetic and terminal disposition belong to a verifier synthesis.

---

## P-1 — new direct row (suggested id `GBS-READING-TIME-CARRIER-DIVERGENCE`)

> **Defect (medium).** On exact artifact `b3b054c3…`, two routes publish two reading times each and no guard sees either. `/articles/dzhon-gill-spravochnik/` renders byline `⏱ 8 мин` while the TTS caption, `data-gbs2-part-min`, `data/search-manifest.json` and `data/series.json` all say **15**; 3 273 visible words make 8 min = 409 wpm, the site maximum (next highest 290 and 289; median 142). `/articles/diotrefy-nashego-vremeni/` renders 35 min in byline, caption, head (`DiotrophesPageHead.astro:119`) and manifest, but its body carries `data-gbs2-part-min="15" data-gbs2-total-min="15"` (`index.astro:16-17`), so its series denominator is the article itself. 74 reading-time carriers scanned; these are the only 2 route-local conflicts. **Guard gap:** `scripts/gill-reading-time-canonical-audit.js` derives canonical minutes from MDX frontmatter and checks `series.json` / search-manifest / links-graph plus a stale-literal denylist that does not contain the live byline form; it never reads the byline component. **Do not** fix by making the carriers agree with an arbitrary side — choose the authority first.
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §1, `artifacts/evidence.json → reading_time`.

## P-2 — new direct row (suggested id `GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`)

> **Defect (medium-high).** One series id, two progress denominators. All 24 `/articles/*` heart-book routes carry `data-gbs2-series="hard-texts"`; **6** publish `total-min=228` (importing `heartProgress()` from `heartSeriesData.ts:174 HEART_TOTAL_MIN`) and **18** publish `total-min=727` (`hardTextsSeriesConfig.ts:472 HEART_BOOK_TOTAL_MIN`). Both are internally coherent (`Σ part-min = 727`; the six sum to 228) and both are guarded — `hard-texts-visual-parity-audit.js:163` explicitly forbids `readingProgressTotalMin: HEART_TOTAL_MIN` inside the satellite config, so the split is *enforced*. Reader consequence, computed from the page attributes in reading order: the series percentage goes 35 → 11 on entering `skrytye-idoly-serdca`, 74 → 71 entering `serdce-i-duh`, 93 → 90 entering `serdce-spravochnik`. `js/floating-cluster-controller.js:2841-2853` renders that percentage into `#gbs2Pct`, `#gbs2Ring`, `#gbs2MobSeriesRing` and the `#gbs2DualProgress` aria-label on every one of the 24 pages. **Supporting drift, same cluster:** `src/content/articles/tma-na-serdce.mdx` says `readingTime: 26` while config/byline/attribute/manifest say 34 (MDX Σ=719 vs config Σ=727; the 8-minute delta is this field). Distinct from `GBS-TEEN-SERIES-CORE-STEP-PROGRESS` (closed; different series and field) and from retired `GBS-SERIES-MANIFEST-HEART-READTIME-UNDERSTATED` (catalog card only). **Owner decision required** before repair: 727 book-wide, 228 for the core arc with a separate book widget, or chapter-position only on satellites.
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §1 table; `artifacts/evidence.json → hard_texts_progress`.

## P-3 — new direct row (suggested id `GBS-MAP-PUBLICATION-FLAG-DRIFT-AND-ORPHAN-ISHOD`)

> **Defect (medium).** `route.publication` is declared the sole source of map readiness and hub visibility (`KartyHeroSection.astro:4-6`), but two of its fields do not bind to anything. (a) **Flag drift:** `publication.llms === false` on **11/11** maps, including `avraam` and `ishod`, the only two `status: "ready"` maps and the only two present in `dist/llms.txt`; `scripts/check-map-publication-status.js` validates the flag quartet only in its `temporary-placeholder` branch, so a ready map listed in `llms.txt` passes silently. (b) **Orphan:** `/karty/ishod/` is `index, follow`, in `sitemap.xml`, `llms.txt`, `search-manifest.json` and `data/public-content-baseline.json`, yet has **0** inbound internal links — the hub renders one card (`Авраам`) and counts «1 карта открыта / 9 на аудите» because `hub: "withheld"` fails `isHubPublished()`. The page itself carries **3** anchors total, 2 inside `<noscript>`, leaving the global `/app/` shortcut as the only visible link and JSON-LD as the only breadcrumb. (c) **Vocabulary gap:** `karty/nachalo/route.json` uses `status: "draft"`, which the guard does not know and would treat as `ready`; it is excluded from the hub only by `isAtlasSheetDraft()`'s `sheet_no != null && id == null` accident. **Owner decision:** publish `ishod` with a hub receipt, or withdraw it from the discovery surfaces until it is presentable — the current combination is wrong either way.
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §1; `artifacts/evidence.json → maps, karty_hub_counter`.

## P-4 — scope extension to an open row (not a new id)

> **Extend `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK` (source-scope half).** Two merged repairs hold inside their stated scopes — `LAW-nn` is now **0** text nodes on Lawson (57 `id=`, 604 `href=`), and `_app/index.html` contains **0** occurrences of the Baptist sentence — but three surfaces remain outside both component families: `GillContextSectionSourcesAndSeriesTail.astro:83` («хранится в Research, том 68»); `Baptizm3DStaticProjection.astro:35` («78 research-досье» ×3 on `nowebgl-fallback`, `baptizm-print-projection` [via `@media print`], and `noscript-fallback` [also `data-pagefind-body`]); and one **visible** Drive anchor in `li#source-LAW-12` whose own label says «публичный доступ не подтверждён» (8 further Drive references are correctly hidden inside popovers). Policy basis: `docs/EDITORIAL-SOURCE-POLICY.md` §7 L198-205. Research repo is public (`private:false`), so this is editorial-surface policy, not confidentiality. Five visible public GitHub-Research links on the Lawson route are **not** claimed as violations pending the owner's reading of "публичный locator".
>
> Evidence: `incoming/arena-agent/2026-12-01/comments/comment-on-GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK.md`.

## P-5 — comment on a live system lane (no status change)

> **`SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` — closure test needs a pairwise assertion.** All five Nagornaya parts now carry the lane's own remedy (`data-editorial-slot`) and set it to `modified` on a container whose visible word is «Опубликовано», with `article:published_time` still `2026-04-30T21:00Z` — i.e. the explicit contract is now explicitly wrong. Four Baptist residuals persist (`iniciativnaya-gruppa`, `podpolnaya-pechat`, `sovetskaya-noch`, `vsehib-1944`: `13 июня 2026` in the `published` slot), while five routes (`dva-sezda-1884`, `goneniya-i-sovest`, `noch-na-kure`, `yuzhnaya-shtunda`, `peterburgskaya-liniya`) now render the healthy two-event shape. Total remains 9. A presence-only test would pass all nine; the lane needs *slot value agrees with the visible editorial word, and the instant belongs to that event*.
>
> Evidence: `incoming/arena-agent/2026-12-01/comments/comment-on-SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS.md`.

## P-6 — observations for the work queue (no row proposed)

> 1. `scripts/diotrophes-wave12-release-contract.mjs:159,189` asserts `data-gbs2-total-min="102"` and `readingProgressTotalMin: 102`; neither literal exists in current source (`15`, `35`). The gate is path-filtered in `.github/workflows/diotrophes-wave12-release.yml`, so a stale assertion survives indefinitely.
> 2. `scripts/gill-reading-time-canonical-audit.js` stale-literal denylist still lists `'Экзегеза и Троица · 8 мин'`, which is not the live form; the live form `⏱ 8 мин` is what the audit cannot see.
> 3. `scripts/check-map-publication-status.js` accepts two statuses; `draft` (`karty/nachalo`) falls through to `ready` semantics.
> 4. `llms.txt` lists 19 of 56 article routes with no dangling entries — a curated index, not a projection.
> 5. Sitemap `lastmod` ≠ JSON-LD `dateModified` on 4 routes, all within one day — existing `GBS-SITEMAP-LASTMOD-UNOWNED` surface.
