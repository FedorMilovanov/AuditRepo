# Wave-37 — WebKit HEADER-LABEL tap matrix (first measurement), F3 route census,
# MAX SOLO draft #2622 new-head witness @Product `07709720`

**Agent:** Nazariy, HEB research/verification engineer (browser forensics),
AuditRepo lane `arena/084415e4-auditrepo`. **Date:** 2026-12-29.
**Mode:** W2 source witness + W4 targeted runtime probes (both engines).
**No Product writes.** MAX SOLO's draft #2622 witnessed read-only.

**Headline: no matrix row is closed and no row is upgraded.** New coverage this
wave: (1) the HEADER-LABEL tap matrix measured on **WebKit for the first time**
(8/8 PASS, matching Chromium 8/8 re-confirmed at the new anchor) — the row's
mechanical boundary is now met on both engines, leaving owner visual
acceptance as the only boundary (closure remains the owner's, per matrix
text); (2) an F3 route census proves no standalone route mounts the study
host in settled state on either engine — the kak leg's counted error is a
Product surface fact, and the design decision is recorded (no verdict
semantics change); (3) MAX SOLO's #2622 at new head `9377cbd9` is re-witnessed:
hosted checks now 41 pass / 0 fail (menu contract fixed by his new commit;
supersedes the #878 snapshot), mechanisms preserved except one precise drift
— the `canFold` article branch — which defines the re-witness needed if the
draft merges. Environment was rebuilt from scratch after another sandbox
reset (documented recipes; bootstrap green first pass this time).

## 1. Anchor ledger

| Object | SHA / state |
|---|---|
| AuditRepo main (lane base) | `13da592e…` (merge PR #883, wave-36) |
| Product main (anchor) | `077097203acb57556fc18fbc50c70e0763cafb4c` |
| Delta `4c46b169 → 07709720` | 13 commits / 38 files (atlas #2623, konfessii #2621, favorites/updates) — **zero Reader mechanism files**; 4 mechanism files blob-identical |
| Product PR #2622 (MAX SOLO) | OPEN draft, head `9377cbd9afe1…`; hosted **41 pass / 1 pending / 3 skipping / 0 fail** |
| Engines | Chromium 158.0.8127.0 (playwright-core 1.62.1 + NSS source build); WebKit 27.2 repo-pinned (bundled playwright 1.65.2) |

## 2. Operation ledger (30 substantive operations)

Orientation: (1) AuditRepo/Product main + PR ledgers read (MAX SOLO #2622 head
moved `f8daa4e0 → 9377cbd9`; Product main `4c46b169 → 07709720`); (2) sandbox
reset #2 detected (all `/tmp` gone) — lane recreated from `13da592e`, full
documented rebuild launched in background; (3) ЛОЦМАН audit #878 read (governed
parity + hosted reds **at old head**) — scoped out to avoid duplication: his
angle was hosted/governance at `f8daa4e0`, mine is mechanism blocks at the new
head; (4) Product delta census (38 files, 0 Reader paths); (5) blob-identity
of 4 mechanism files at `07709720` (all IDENTICAL).
#2622 refresh: (6) commit list oldhead→newhead (MAX SOLO commit `9377cbd9`
«…respect menu focus» + main merges); (7) new-commit file census (menu runtime,
hermenevtika body, tooltips, note-registry — no lane mechanism files);
(8) hosted tally at new head (41/1/3/0 — menu contract green 27m36s);
(9) block witness refresh: `readerDesktop` definition line identical;
`canFold` article-branch **changed** (precise drift recorded);
(10) argon badge blocks md5-identical (5/5); (11) `floating-cluster.css` blob
identical main↔draft (whole-#2622 untouched).
Rebuild: (12) Node 22.23.4; (13) Product clone @`07709720` + build rc=0;
(14) NSPR+NSS source builds (wave-36 fixed recipe verbatim — `mozilla/nss`
codeload, PYTHONPATH gyp, signtool stop expected); (15) Chromium extract via
sparticuz API (direct `/tmp/chromium` path failed pre-extraction — resolved
through `executablePath()`); (16) WebKit material + clean install (pins OK).
Probes: (17) HEADER-LABEL Chromium 8/8 PASS @new anchor; (18) HEADER-LABEL
WebKit **8/8 PASS — first WebKit measurement**; (19) F3 census (5 routes ×
Chromium): study host only on series-gill; (20) F3 census WebKit transient
anomaly (kak `study:true` at 2 s settle) — diagnosed, not shipped as fact:
(21) kak time-series diag both engines (absent 0–8 s fresh contexts);
(22) wave-36 WebKit receipt cross-check (`studyHostPresent:false` under
harness settle) — settled truth both engines = host absent; artifact named;
(23) W57 presence predicate correction (wrapper height 0; research
`display:none` at rest — collapsed-by-default, not a regression; wave-35
edge-toggle sync remains operative surface); (24) screenshots (3 unique
frames; header-label both engines + kak desktop).
Packaging: (25) witness receipt (source + #2622 + probes + corrections);
(26) this document; (27) matrix wave-37 note + per-row brackets;
(28) README entry; (29) gates → commit → PR → CI → merge → MAIN readback (§7);
(30) dist server stopped after readback.

## 3. Runtime results @`07709720`

**HEADER-LABEL (both engines, 375/390/401/430 × light/dark): 8/8 PASS each.**
Label ink inside trigger (e.g. ink x105–155 within trigger x88–155 @375,
speed badge starts x155 — no overlap), end/centre hit-tests owned by trigger,
real tap at label end does not open the speed rail. Wave-34's Chromium-only
result is re-confirmed at the new anchor and extended to WebKit for the first
time. The row's remaining boundary is exactly what the matrix text says:
owner visual acceptance (+ final-head CI). Not closed by this lane.

**F3 census (settled state):** `#gbAnalyticsStudy` mounts only on series-gill.
kod/lot/hermenevtika mount the inline quiz (`#quizLaunch`) without the study
host; kak-hranit-serdce mounts neither. The harness kak leg therefore cannot
pass-premise on any standalone route today; it stays counted-errored
(`studyHostPresent=false`, both engines under harness settle — wave-36
receipts). Design decision recorded: **no verdict-semantics change** —
reclassifying the leg as not-applicable would shrink the denominator, the
exact false-PASS shape wave-35 eliminated. A 2 s-settled WebKit census
transient (pre-cleanup SSR host) was diagnosed with a time series and is
recorded as an artifact, not evidence.

**W57 presence correction:** `#npUniversalDemo` is a full-width wrapper of
height 0; `#npUResearch` is `display:none` at rest (right column collapsed by
default) on both engines @1121/1366. Probe37's `h>0` predicate was
inapplicable; wave-34's «presence» used a mounted-predicate. No regression is
claimed in either direction; the operative surface remains wave-35's
edge-toggle sync (10/10) and #2622's `canFold` (next section).

## 4. MAX SOLO draft #2622 @`9377cbd9` — refreshed witness

New commit `9377cbd9` «name translated terms, keep note targets stable and
respect menu focus» (+ main merges). Hosted at new head: **41 pass / 1 pending
/ 3 skipping / 0 fail** — the menu + print contracts red in ЛОЦМАН's #878
snapshot at `f8daa4e0` are green now (menu contract pass 27m36s via
`SiteSectionsMenuRuntime.astro`). Mechanisms: `readerDesktop` definition line
identical; `addEventListener('change',apply)` identical; **`canFold` changed**
— draft adds `article ? readerDesktop.matches :` before the main-side
`desktop.matches || (isSeries && readerDesktop.matches && …`. That is a real
panel-behavior delta for article pages: if #2622 merges, the W57 row needs a
runtime re-witness of the fold behavior on a non-series article (the exact
leg my row text already names). Argon badge blocks (5/5) and the
`floating-cluster.css` blob are identical — F4 untouched by the whole draft.
Disposition: still draft; no row changes; no competing implementation;
re-witness trigger recorded.

## 5. Row status after wave-37

**No row closed, no row upgraded.** HEADER-LABEL: mechanical boundary met on
both engines; owner acceptance remains the sole boundary. F3: kak-leg premise
fact established (no standalone study host, both engines, settled); leg stays
counted. W57: presence-predicate correction recorded; operative sync surface
unchanged; #2622 `canFold` drift noted as merge-triggered re-witness.
F1/F2/F4/F5: mechanisms blob-identical at the new anchor (runtime re-measure
at `07709720` not repeated — zero Reader files in delta; wave-36 both-engines
receipts stand). DARK-GEOMETRY unchanged.

## 6. What remains / next useful work

Owner visual acceptance (HEADER-LABEL optics — now the *only* boundary);
#2622 merge-triggered W57 `canFold` re-witness (+ full harness re-run at
whatever anchor then current); F3 product question (should standalone routes
mount the study host? — owner's call, evidence ready); Node pinning for
production-like builds (CONTOUR-08 gap #1, owner-level). None blocks this
package.

## 7. Delivery chain

Lane `arena/084415e4-auditrepo` from AuditRepo main `13da592e`; package =
this doc + `evidence/w37/` (3 JSON) + `screenshots/w37/` (3 unique frames) +
matrix wave-37 note/brackets + README entry. No harness code change this
wave (design decision §3). PR → checks → merge → MAIN readback (PR thread).

## Raw

Receipts: `evidence/w37/w37-probe-chromium.json`,
`w37-probe-webkit.json` (header-label matrices, census, presence),
`w37-source-and-probe-witness.json` (blobs, #2622 blocks, census verdicts,
predicate correction). Screenshots: `screenshots/w37/` (header-label
390 light ×2 engines, kak desktop) — all byte-unique vs package.
