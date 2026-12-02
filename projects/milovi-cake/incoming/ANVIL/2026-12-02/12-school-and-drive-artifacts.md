# 12 — Milovi School audit + Google Drive artifacts (wave 7)

**Provenance.** Owner enabled the `google_drive` connector mid-session. A Drive search
(`milovi|cake|VK|вк`) returned exactly three artifacts — a May gallery snapshot, a VCM 4K master,
and a complete May snapshot of the Milovi School repo. The School product repo
`FedorMilovanov/Milovi_School` is also public on GitHub (updated 2026-11-08) and was cloned at
exact head `9a0b52e` ("fix(indexnow): recover baseline after interrupted deployments (#82)").
This is ANVIL's first direct-evidence wave on the secondary scope; previous School statements
were read-only peer cross-checks.

**Anchors.** Drive snapshot `Milovi_School_Polished_2026.zip` (38,258,939 B, modified
2026-05-14T02:16:23Z, sw `v20260513231730`, README claims 103 articles, dist ships 115 article
pages) = *historical* artifact. School repo @ `9a0b52e` = current exact head, built locally
(169 pages, 5.29 s). Live fetches: `french.milovicake.ru/` (158 materials, `/canon/`,
`/materials/`), one article page, `/sw.js` (`CACHE_VERSION='vc8c9ff11eac34770'`). Cake side:
c02678ae tree + Drive gallery r26 zip (24,111 B, V20260518-R26).

## S1 — May snapshot shipped the entire article corpus to every page; fix verified at current head

The May `dist/_astro/ScrollToTop.B3Xiq-ud.js` chunk is **1,284,015 B raw / 360,608 B gzip-9**
and is **statically imported** by both entry chunks (`ArticlePageShell.B6Nmvz27.js`,
`HomeApp.D0uQ5fSj.js`) — i.e. the homepage and all 115 article pages synchronously downloaded it.
It contains the article corpus: 18/20 sampled 45-char phrases from the snapshot's
`src/data/deepContents.ts` (693,273 chars) are present verbatim; 1,629 long cyrillic runs
totaling 196,324 chars. This directly contradicted the snapshot README's own architecture claim
(«deepContents.ts … в браузер не попадает») and what is now protected rule `AGENTS.md §0.3`
(«Не импортировать полный article corpus/deep content в client islands»). Total May article-page
JS ≈ 470 KB gz (corpus 360.6 + vendor 78.1 + framer 14.0 + shell 9.5 + search 8.6 + home 15.0).

**Current head `9a0b52e` is clean — independently verified three ways:**
1. Local build + phrase test: **0/20** deepContents phrases across ALL `dist/_astro/*.js`.
2. Product's own fail-closed gate `scripts/audit_article_client_payload.py` executed by ANVIL:
   PASS — 158 article pages = 158 index records; island props median 12,805 / max 22,793 chars;
   search index 137,316 B; «no full-library hydration».
3. Product's `scripts/audit_seo.py` executed by ANVIL: PASS — 31,030 checks across 168
   indexable pages / 158 articles.
Largest chunks now: framer-motion 140,217 B (45,455 gz), react 134,539 B (43,131 gz),
HomeApp 68,587 B (18,697 gz), ArticlePageShell 67,342 B (16,744 gz).

**Materiality note:** `deepContents.ts` has since grown to **1,833,009 B** (2.6× the May size).
Had the May architecture survived to the current corpus, every page would ship ≈1 MB gz of
article text. The May→now trajectory (violation → protected rule → dedicated fail-closed gate →
clean head) is a verified self-correction, recorded here as history with a second witness, not as
an open defect.

## S2 — Gallery r26 Drive snapshot: 46→44 works is the intentional #147 IP removal, clean

May `data.js` lists 46 works (30 photos + 16 videos); deployed c02678ae lists 44 (28+16). The
exactly-two removed items are `p20` «3D-торт в стиле Minecraft» and `p21` «3D-торт Minecraft».
Product commit `27278c2` "fix(ip): remove Rainbow Friends imagery from public portfolio (#147)"
(2026-11-06) deleted all 8 asset binaries and updated data.js, main.js, both audit gates,
sitemap (−10 lines), sw precache, 2 HTML pages and 3 test files. Current tree: zero orphan
assets, zero «minecraft»/«rainbow friends» text residue in deployable sources (only a stale
historical LHR under docs/data). Verdict: **CLEAN-REMOVAL, second witness via Drive artifact**;
trademark-risk hygiene complete. Evidence: `raw/anvil-drive-artifact-inventory.txt`.

## S3 — School process evolution, May → November (VCM-adjacent observations)

- SW cache versioning: timestamp → **sha256 over the whole dist** (16 hex; matches live
  `vc8c9ff11eac34770`), fail-closed on placeholder count.
- Offline: `/offline.html` + `/images/placeholder.svg` precached; navigation network-first with
  offline fallback; runtime cache FIFO cap 60. (Observation, not a defect: `activate` drops all
  previous caches, so each deploy re-downloads unchanged content-hashed assets once; bounded by
  the user-confirmed SKIP_WAITING flow.)
- `src/pages/404.astro` added (May dist had no 404).
- Image sitemap intentionally reduced to `image:loc`-only (Google dropped title/caption from the
  spec); `lastmod` only from real generated `dateModified`, never synthetic build time —
  173 image URLs + 158 trustworthy lastmods in ANVIL's local build.
- IndexNow: deploy-time, diff-based (previous successful push SHA → current), self-testing key
  discovery; #81/#82 fixed baseline recovery after interrupted deployments.
- Corpus 103 → 158 articles; new routes `/canon/` (Le Canon Sucré CollectionPage), `/materials/`,
  `/privacy/`, `/history/`.
- VCM: Drive holds the masters stage (76.6 MB 4K «Синий Торт… _10s_mid.zip», md5 recorded) —
  existence evidence for a masters→social-cuts pipeline; not deep-inspected (size/value).

## S4 — MC ↔ School SEO loop is closed and contract-tested

milovicake.ru links School from the homepage footer (contract-tested at
`tests/landing-smoke.spec.js:827`), certificates, wedding route, and `o-konditere` (visible FAQ +
FAQPage JSON-LD + dedicated section), plus `llms.txt`. School links back in hero/header
(«Milovi Cake →»). Both sides explicitly delimit the commercial menu from the educational library,
in structured data as well. No orphan-subdomain or link-equity defect. Live article pages are
server-rendered (the README's Yandex-SPA concern is resolved), carry an editorial
«Паспорт исторической достоверности», honest AI-illustration disclosure (IPTC
`trainedAlgorithmicMedia` is a gated invariant in `audit_seo.py`), and consent-gated analytics.

## Boundaries and environment disclosures

- Local build ran on Node v22.22.3 with astro's engines floor (`>=22.23.4`) relaxed **in
  node_modules only** (sandbox shim, disclosed; product sources untouched; measurement-only, not
  a release artifact). `bs4` installed via pip `--break-system-packages` in the sandbox.
- `fetch_page` cannot see live raw HTML script tags, so «live bundle == local build bundle» is
  inferred from the matching SW-hash scheme, live route set and source imports — not byte-proven.
- No field/CrUX claims for School; no School browser matrix (visual/a11y/CLS) this wave;
  no VK access gained (Drive search found no VK exports).
- Evidence files: `raw/anvil-school-may-snapshot-corpus-leak.txt`,
  `raw/anvil-school-current-head-build-gates.txt`, `raw/anvil-drive-artifact-inventory.txt`.
