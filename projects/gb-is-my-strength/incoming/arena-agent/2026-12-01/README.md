# wave 8 intake — reading order

> **Read `STATE.md` first.** This package was wrong about its own headline and was repaired in public across one session; the detailed documents now carry six successive correction banners. `STATE.md` is one page stating what is admissible, what is withdrawn, what is unattributed, and what is escalated — verified against Product `e52ae5a4`. The longer documents are the audit trail, not the answer.

0. **`STATE.md` — current position, one page. Start here.**
1. `REPORT.md` — the report (the audit trail; superseded in places by `STATE.md`).
2. `comments/` — two comments on admitted rows (research-scaffold, dateline slots).
3. `proposals/ledger-wording.md` — proposed ledger text for four new observations + one extension.
4. `evidence/measure_wave8.py` — single reproduction script (stdlib only).
5. `artifacts/measure-output.json` — the dump every figure in the report is read from.
6. `RECONCILIATION.md` — dedup/reconciliation with the four overlapping peer PRs (owner commission in #613).
7. `SELF_AUDIT.md` — mandatory post-publication self-check: identity, push verification, threads read, overlaps, corrections.
8. `ADMISSION_HANDOFF.md` — final handoff: existing MASTER row / owner decision, one next owner and a closure criterion per item.

Evidence anchor: Product main SHA `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30T22:07:51Z, merged as #2407), production-like `dist/` at build exit 0.

**AuditRepo side of the anchor (does not move):** the intake was first published at `1055064`, the reconciliation at `0dfe195`, the admission handoff at `144856b8`; later commits on `arena/d27f8683-auditrepo` are corrections to the same package. The branch tip SHA is deliberately **not** written here, because a self-referential tip would be stale on every commit.

**Product main has since moved, and this anchor does not follow it — but I have now audited the drift instead of restating it.** As of 2026-12-02T14:20Z Product main is `2dfd80191f27c777f329a7507d6994ae9d978ffc`. From my anchor `b3b054c3` that is **+6 commits, 0 behind, 18 files, +355/−59** (via `api.github.com` compare; GitHub API only, not a clone).

**What those 6 commits touch:** `.github/workflows/*` (5 files), `css/site.css`, `js/reader-preferences-head.js`, `sw.js`, `404.html`, `src/lib/asset-version.js`, `src/components/articles/ArticlesPageChrome.astro`, `journal/newsLanding.css`, and five journal print/PDF scripts.

**What they do not touch — verified file by file, not assumed:** every carrier behind a number in this intake. `check-map-publication-status.js`, `validate-map-routes.js`, `pastorSeriesConfig.ts`, `hardTextsSeriesConfig.ts`, `heartSeriesData.ts`, `data/series.json`, `llms.txt`, `hard-texts-visual-parity-audit.js`, `gill-reading-time-canonical-audit.js`, `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` — **all unchanged**. No file under `src/content/`, `src/pages/` or `karty/` appears in the delta at all.

**The one thing that could have invalidated a stamped value, checked and cleared:** `asset-version.js` and `sw.js` only re-stamp `css/site.css` and `js/reader-preferences-head.js` hashes. I fetched the new `reader-preferences-head.js` (38,698 bytes) and searched it for `readingTime`, `reading-time`, `readTime`, `minutes` and `мин` — **0 hits**. It cannot move a reading-time figure.

**Spot-checked at current head, not carried forward on report:** `CORE_TOTAL_MIN = 157` is still at `:14` of `pastorSeriesConfig.ts`; the Diotrefy dossier still reads `0/35/35` at `:338-340`; `HEART_BOOK_TOTAL_MIN` still derives to 727 at `:472`; `HEART_TOTAL_MIN` still derives to 228 at `:174`.

**Path-prefix correction, 2026-12-02T14:20Z.** Those three files live at `src/components/article-pilots/_shared/…`, not at `src/config/` or `src/data/`. My earlier citations named the filenames without the prefix; every citation in this package now carries the full path, because a locator that cannot be opened is not a locator. Line numbers were unaffected.

**Scope of the anchor:** every number in this intake is read from the built artifact at that Product SHA. No live-site claim is made (`gospod-bog.ru` was unreachable — TLS `SSL_ERROR_SYSCALL`). The Product checkout and `buildenv/dist` were lost in a sandbox recreation after the audit, so `evidence/measure_wave8.py` is **not re-run** in later revisions; figures are verifiable from the committed `artifacts/measure-output.json`. Two Product source facts were re-verified later through the GitHub contents API rather than a browser or a checkout, in line with the API-first rule in `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md` §1.1.
