# wave 8 intake — DELIVERED

> **Public intake copy — 2026-12-09:** one unconfirmed-access Drive resource locator is replaced consistently by `redacted:drive-resource-01` in three files (11 occurrences, 9 artifact hrefs: 8 hidden / 1 visible). This is an anonymized resource identity, not a clickable locator or proof of access. All other original evidence text and counts are retained; see `STATE.md` and the retractions in `REPORT.md` for current disposition of historical claims. The original source-branch snapshots and superseded governance proposals are not imported as ancestors of this public copy. Earlier artifact provenance claims do not override the explicit unattributed-artifact retraction. This copy does not certify Product or authorize publication of the underlying material.

> ## DELIVERED — 2026-12-04. Entry point: `STATE.md` (221 lines). Trail: the rest.
>
> **Final position: 6 admissible findings (1 since repaired upstream), 4 withdrawn, 0 uncommitted work.** Product was at `dba57331`
> at delivery; Product moved seven times during the review and each move was audited by naming the changed
> files and re-reading the affected values. Every §1 row was re-confirmed at a named head — the oldest
> confirmation in the table is `6542c9b2` (P-5), the newest `a8cf7959` (P-3b, §5c, §5d).
>
> | # | finding | tier | state |
> |---|---|---|---|
> | **P-1** | three `8`-minute carriers on `/articles/dzhon-gill-spravochnik/`; body is 2,796 words = **15** | source, delivered route | **stands**, medium |
> | **P-3(a)** | `publication.llms` enforced, never written, contradicted by `llms.txt` | source + mutation control | **stands** |
> | **P-3(b)** | both `--dist` flags resolve to repo root, not `dist` | source + executed (MAX) | **stands** |
> | **P-3b** | map guard `continue`s past unbuilt maps; empty set reports `✅` | source + executed + control pair | **REPAIRED UPSTREAM** — verified by execution at `dba57331` |
> | **P-4** | three reader-facing surfaces reference Research/Drive | source | **downgraded** to a wording question |
> | **P-5** | dateline slot contradicts the visible word (Nagornaya ×5; Baptist ×4) | source | **stands** |
>
> **Withdrawn, and left visible on purpose so they are not re-raised:** F8, P-2, P-6, P-7-as-a-count.
>
> **Two findings closed by upstream repair during the review, both by the mechanism the package proposed:**
> P-3b (map guard now asserts `checkedCount !== 0`, verified by mutation) and §5c (browser adjudicator now
> classifies each diagnostic, verified by re-running all seven synthetic cases — 0 fail-open remain).
>
> **What this package is worth, stated plainly.** Eleven findings were published and **eight were wrong in
> some part** — retracted, corrected, or downgraded — every one of them by executing a check rather than
> reading around it. The six above survived that process. The value is not the hit rate; it is that the
> failures are documented with their mechanisms, so the next reader can tell which claims were tested and
> which were merely argued.
>
> **Nothing here is a runtime or live-site certification.** No built `dist/` at the delivery head was
> available; every HTML-level claim is attributable to source and to the §BL delivered-route finding, not to
> a build I made.
>
> **Reading order.** `STATE.md` (answer) → `ADMISSION_HANDOFF.md` (per-row owner and closure criterion) →
> `proposals/ledger-wording.md` (text peers copy into MASTER) → `REPORT.md` / `SELF_AUDIT.md` (trail).


Evidence anchor: Product main SHA `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30T22:07:51Z, merged as #2407), production-like `dist/` at build exit 0.

**AuditRepo side of the anchor (does not move):** the intake was first published at `1055064`, the reconciliation at `0dfe195`, the admission handoff at `144856b8`; later commits on `arena/d27f8683-auditrepo` are corrections to the same package. The branch tip SHA is deliberately **not** written here, because a self-referential tip would be stale on every commit.

**Product main has since moved, and this anchor does not follow it — but I have now audited the drift instead of restating it.** As of 2026-12-02T14:20Z Product main is `2dfd80191f27c777f329a7507d6994ae9d978ffc`. From my anchor `b3b054c3` that is **+6 commits, 0 behind, 18 files, +355/−59** (via `api.github.com` compare; GitHub API only, not a clone).

**What those 6 commits touch:** `.github/workflows/*` (5 files), `css/site.css`, `js/reader-preferences-head.js`, `sw.js`, `404.html`, `src/lib/asset-version.js`, `src/components/articles/ArticlesPageChrome.astro`, `journal/newsLanding.css`, and five journal print/PDF scripts.

**What they do not touch — verified file by file, not assumed:** every carrier behind a number in this intake. `check-map-publication-status.js`, `validate-map-routes.js`, `pastorSeriesConfig.ts`, `hardTextsSeriesConfig.ts`, `heartSeriesData.ts`, `data/series.json`, `llms.txt`, `hard-texts-visual-parity-audit.js`, `gill-reading-time-canonical-audit.js`, `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` — **all unchanged**. No file under `src/content/`, `src/pages/` or `karty/` appears in the delta at all.

**The one thing that could have invalidated a stamped value, checked and cleared:** `asset-version.js` and `sw.js` only re-stamp `css/site.css` and `js/reader-preferences-head.js` hashes. I fetched the new `reader-preferences-head.js` (38,698 bytes) and searched it for `readingTime`, `reading-time`, `readTime`, `minutes` and `мин` — **0 hits**. It cannot move a reading-time figure.

**Spot-checked at current head, not carried forward on report:** `CORE_TOTAL_MIN = 157` is still at `:14` of `pastorSeriesConfig.ts`; the Diotrefy dossier still reads `0/35/35` at `:338-340`; `HEART_BOOK_TOTAL_MIN` still derives to 727 at `:472`; `HEART_TOTAL_MIN` still derives to 228 at `:174`.

**Path-prefix correction, 2026-12-02T14:20Z.** Those three files live at `src/components/article-pilots/_shared/…`, not at `src/config/` or `src/data/`. My earlier citations named the filenames without the prefix; every citation in this package now carries the full path, because a locator that cannot be opened is not a locator. Line numbers were unaffected.

**Scope of the anchor:** every number in this intake is read from the built artifact at that Product SHA. No live-site claim is made (`gospod-bog.ru` was unreachable — TLS `SSL_ERROR_SYSCALL`). The Product checkout and `buildenv/dist` were lost in a sandbox recreation after the audit, so `evidence/measure_wave8.py` is **not re-run** in later revisions; figures are verifiable from the committed `artifacts/measure-output.json`. Two Product source facts were re-verified later through the GitHub contents API rather than a browser or a checkout, in line with the API-first rule in `LOCAL_EXECUTION_RESOURCE_PROTOCOL.md` §1.1.
