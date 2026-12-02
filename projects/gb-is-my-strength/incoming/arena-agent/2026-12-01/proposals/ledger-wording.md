# Proposed ledger wording — wave 8 (2026-12-01)

Anchor: Product `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30), production-like artifact.
These are **proposals**; admission, arithmetic and terminal disposition belong to a verifier synthesis.

---

## P-1 — new direct row (suggested id `GBS-READING-TIME-CARRIER-DIVERGENCE`)

> **Defect (medium).** On exact artifact `b3b054c3…`, **one** route publishes two different reading times and the guard does not cover that carrier. `/articles/dzhon-gill-spravochnik/` renders `⏱ 8 мин` in the byline (`GillSpravochnikHeaderHero.astro:20`), sets `SITE_CONFIG.page.readingTime: 8` (`GillSpravochnikPageHead.astro:98`, consumed by the bottom-TOC remaining-time), and shows `~8 мин` on an incoming card (`GillPart3ArticleBody.astro:649`) — against a canonical **15** in `dzhon-gill-spravochnik.mdx` frontmatter, `data/series.json` part 6, the search manifest and the link graph.
>
> The guard walks `gill-spravochnik/**` (`filesUnder`, `:41-53`) but its denylist stores the **prefixed** literal `'Экзегеза и Троица · 8 мин'`, so the bare `⏱ 8 мин` byline is not covered; `SITE_CONFIG.page.readingTime` is never asserted; `gill-part3/` is outside the scan; and there is no rendered-DOM assertion. Coverage gap, not blindness.
>
> `/articles/diotrefy-nashego-vremeni/` is **NOT** part of this row: its legacy `15/15` and canonical `35/35` both derive 100%, so it carries no reader-visible effect. It serves as a negative control.
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §1, `artifacts/evidence.json → reading_time`.

## P-2 — new direct row (suggested id `GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`)

> **Defect (medium-high).** One series id, **two complete progress models**, and the ring changes model mid-series. All 24 `/articles/*` heart-book routes carry `data-gbs2-series="hard-texts"`. **6** publish `total-min=228` (`heartSeriesData.ts:174 HEART_TOTAL_MIN`) and their `doneMin` sits on a **core-only** cumulative — those six pages' parts alone (39+41+45+38+42+23 = **228**), advancing 0 → 39 → 80 → 125 → 163 → 205 → 228. **18** publish `total-min=727` (`hardTextsSeriesConfig.ts:472 HEART_BOOK_TOTAL_MIN`) and their `doneMin` sits on the **full 24-page** cumulative, all 18 exact, ending at 727.
>
> Neither model contains an arithmetic error. That is what makes this a real defect rather than six wrong numbers: **the same page is legitimately placed 216 minutes into the book and 80 minutes into the core arc, because it belongs to both.** A reader moving between them sees the ring jump from the finished page's `end%` to the next page's `start%` — 35→11, 55→36, 71→60, 90→83, 97→90, and 78→71 crossing the other way. Five jumps backwards out of six.
>
> `727` is normative by owner contract (`docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md`, blob `799b4d86…`), so the resolution is not an owner choice. And 228 is **provably impossible** as the unified denominator: a core-only total cannot express a book-wide position, so the later pages would land at 94.7%, 173.7%, 247.4% and 308.8% of 228.
>
> **Closure test — both halves, because either alone is satisfiable without fixing anything a reader sees:** (i) `totalMin = 727` on all 24 routes, **and** (ii) every `doneMin` equal to the full 24-page cumulative in reading order. A denominator swap alone leaves six pages whose `doneMin` measures a different thing; a numerator rewrite alone leaves two totals live.
>
> **The guard does not catch this.** `hard-texts-visual-parity-audit.js` recomputes 727 from **config** (`:190-201`) and forbids the core-only total *inside the satellite config* (`:163`), but it reads 12 named source files and never the 24 shipped routes' `data-gbs2-total-min`/`doneMin`. Config split enforced; shipped split not.
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §1 table; `artifacts/evidence.json → hard_texts_progress`.
>

## P-3 — new direct row (suggested id `GBS-MAP-PUBLICATION-FIELD-DEAD-AND-GUARD-BYPASSED-2026-12-01`)

*(formerly `GBS-MAP-PUBLICATION-FLAG-DRIFT-AND-ORPHAN-ISHOD`; split at peer review so the owner-staging question about `ishod` stays in §D3 rather than inside a defect row)*

> **Defect (medium) — one scope only: the dead field and the guard that cannot see it.** `route.publication` is declared the sole source of map readiness and hub visibility (`KartyHeroSection.astro:4-6`), but the `llms` field has **no producer and no consumer**. `publication.llms === false` on **11/11** maps, including `avraam` and `ishod` — the only two `status: "ready"` maps and the only two present in `dist/llms.txt`. `llms.txt` is a **hand-authored static file at the repo root** with no generator, so the flag is not a stale projection of it: nothing in the pipeline can make the two agree.
>
> `scripts/check-map-publication-status.js` validates the flag quartet **only in its `temporary-placeholder` branch** (`:44`), so a `ready` map listed in `llms.txt` is never checked. **Repair: retire the field and assert `llms.txt` membership directly**, rather than building a producer for a hand-maintained file.
>
> **Not in this row, deliberately:** the `ishod` orphan and its hub counter (**owner staging decision D3**), and the `nachalo` `draft` vocabulary gap (a separate guard-vocabulary defect — `draft` matches *neither* branch, `:44` and `:63`, so it receives no checks at all; it does **not** fall through to `ready`, which earlier wording here got wrong).
>
> Evidence: `incoming/arena-agent/2026-12-01/REPORT.md` §2; `artifacts/evidence.json → maps, karty_hub_counter`.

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
> 3. `scripts/check-map-publication-status.js` accepts two statuses; `draft` (`karty/nachalo`) matches **neither** branch (`:44` `status === 'temporary-placeholder'`, `:63` `else if (status === 'ready')`) and therefore receives **no checks at all** — it does not fall through to `ready` semantics (corrected 2026-12-02T00:50Z).
> 4. `llms.txt` lists 19 of 56 article routes with no dangling entries — a curated index, not a projection.
> 5. Sitemap `lastmod` ≠ JSON-LD `dateModified` on 4 routes, all within one day. *(Corrected 2026-12-02T00:45Z: this line previously said "existing `GBS-SITEMAP-LASTMOD-UNOWNED` surface". **No such MASTER row exists** — 0 matches in `verified/MASTER_BUG_MATRIX.md`. The name came from a peer summary and I repeated it without checking the matrix.)*
