# Wave-36 — Both-engines harness revalidation on Product main `4c46b169`
# (first full Chromium + WebKit run since wave-34), MAX draft #2622 boundary

**Agent:** Nazariy, HEB research/verification engineer (browser forensics),
AuditRepo lane `arena/084415e4-auditrepo`. **Date:** 2026-12-29 (sandbox clock;
evidence timestamps UTC 2026-12-28/29). **Mode:** W2 source witness + W4 runtime
witness, both engines. **No Product writes.** Product read-only; clone/build in
`/tmp` only. MAX's draft Product PR #2622 is witnessed read-only — no competing
implementation from this lane (standing rule).

**Headline: no matrix row is closed and no row is upgraded.** The wave's value:
(1) the canonical harness ran **both engines at current Product main
`4c46b169`** — Chromium 158.0.8127.0 and WebKit 27.2 (repo-pinned install) —
for the first time since the wave-32 era, closing the «WebKit NOT RUN»
coverage gap that waves 34–35 honestly carried; all five findings reproduce
on both engines exactly as measured at `475e575d` (mechanisms blob-identical,
zero Reader files in the intervening delta); (2) three harness debts flagged
by CONTOUR-08's independent reproducibility audit (PR #877) and wave-35 §6
are paid: env-supplied anchor (stale hardcoded `8c68656e4` header retired),
explicit `schemaVersion: 2`, F3 study-host premise made loud, plus a WebKit
settle-race robustness patch; (3) MAX's draft #2622 (unified panel) is
block-witnessed: it preserves every mechanism this lane measures — boundary
recorded, rows unchanged while it stays draft.

## 1. Anchor ledger

| Object | SHA / state |
|---|---|
| AuditRepo main (lane base) | `f11faa909b…` (merge PR #877, CONTOUR-08 independent audit of waves 34/35) |
| Product main (runtime anchor) | `4c46b1693e19cc81ee27bc84f00524d5fe154745` |
| Product delta `475e575d → 4c46b169` | 17 files (nagornaya chromes, lawson registry, nebo page, 1 contract script, audit-cohort evidence) — **zero Reader mechanism files** |
| Product PR #2622 (MAX/owner, «единая панель…») | OPEN **draft** `f8daa4e08bc3…` — candidate lane, witnessed read-only (§4) |
| Product PRs #2618/#2620 | MERGED (nagornaya 44×44) — inside the 17-file delta |
| Chromium | 158.0.8127.0 (sparticuz via playwright-core 1.62.1; NSS 3.115 source-built) |
| WebKit | 27.2 repo-pinned Debian-12 build, SHA-verified install (`fetch-material-from-github.py` + `reinstall.sh`, acceptance/interaction/dependency audit OK); driven by bundled playwright 1.65.2 |

## 2. Operation ledger (30+ substantive operations)

Orientation: (1) AuditRepo main/PR ledger (main `f11faa9`; #877/#875/#869
merged; open #874/#872/#864 checked for matrix overlap); (2) Product main
moved `475e575d → 4c46b169`, PR ledger read (#2622 draft reader candidate
spotted); (3) sandbox-reset detected (all `/tmp` assets gone) — full
documented recovery instead of «unavailable» claims; (4) CONTOUR-08 report
(PR #877) read in full — wave-35 receipts independently confirmed, 6 infra
gaps recorded, three of them mine to pay.
Source witness: (5) compare `475e575d…4c46b169` file census (17 files, 0
Reader paths); (6) blob-identity of the 4 mechanism files at the new anchor
(all IDENTICAL); (7) #2622 file census vs my mechanism map (touches W57/rail
surface, avoids F1/F2/F3/F5 files and `floating-cluster.css`); (8) #2622
block witness — `readerDesktop` ≥1121 line identical, all 5 argon
`.gbs-rail-spdbadge` blocks md5-identical main↔draft.
Harness repairs (saved file, 3 patches): (9) anchor from env `PRODUCT_SHA`
(CONTOUR-08 gap #2); (10) `schemaVersion: 2` + `harnessVersion` (gap #3);
(11) F3 study-host premise recorded per leg, error text names it (counted,
never filtered); (12) settle robustness — `gotoSettled` chrome wait +
targeted badge waits in F1/F5 (WPE race, see §3).
Environment rebuild (documented recipes only, `/tmp`): (13) Node 22.23.4 via
npm `node` package; (14) Product clone @`4c46b169`, `npm ci`, production-like
build rc=0 with guards green; (15) NSPR 4.35 source build (`--enable-64bit`);
(16) NSS 3.115: first URL 404'd (`nss-dev/nss` nonexistent — 14-byte stub
caught by size check), corrected to `mozilla/nss`; (17) gyp module fix via
`PYTHONPATH=/tmp/nss-tools` (pip `--target` layout); (18) NSS `libnss3.so`
produced (817/868, signtool/zlib stop as in wave-34 — libraries complete);
(19) sparticuz Chromium extracted, launches under `LD_LIBRARY_PATH`;
(20) WebKit material fetched from api.github.com, SHA pins verified by the
installer, clean install acceptance OK (747 MiB class, CONTOUR-08 procedure);
(21) both-engines smoke PASS (Chromium 158.0.8127.0 / WebKit 27.2).
Runtime runs: (22) dual-launch in one process reproduced the
`Emulation.setAuthCredentials` protocol break 3× (playwright-core 1.62.1
pairing) — root-caused to engine-pairing, resolved by separate invocations
with matched drivers (playwright-core 1.62.1 for Chromium; bundled full
playwright 1.65.2 for WebKit — the repo launcher's native pairing);
(23) Chromium full run @`4c46b169`; (24) WebKit F5 smoke — exit-2 settle race
found and diagnosed (badge mounts after networkidle in WPE; 3 s diagnostic
proved presence); (25) patch (12) applied, WebKit F5 smoke PASS 2/2;
(26) WebKit chunk A (F1/F2/F3); (27) WebKit chunk B (F4/F5).
Packaging: (28) md5 dedupe of 48 frames vs 103 packaged (23 unique copied,
25 duplicates skipped — incl. first-ever F4 control-hover frames);
(29) combined aggregation receipt (explicitly labelled non-harness wrapper);
(30) this document; (31) matrix wave-36 note + per-row brackets;
(32) README map entry; (33) gates → commit → push → PR → CI → merge →
MAIN readback (§7).

## 3. Runtime results @`4c46b169` (both engines)

| Finding | Chromium 158 | WebKit 27.2 | Reading |
|---|---|---|---|
| F1 header/rail clip | 4/4 reproduced | 4/4 reproduced | persists, both engines |
| F2 bottom-bar hijack | 4/4 reproduced | 4/4 reproduced | persists, both engines |
| F3 quiz drawer | 3/4, kak leg errored (premise) | 3/4, kak leg errored (premise) | persists on measured legs; `studyHostPresent=false` now named in the leg |
| F4 badge geometry | paper 6/6 (8px/800, Δ −53.84…−54.79px); controls 0 errors, Δ −57.84px by design | paper 6/6 (Δ −53.84px sample identical); controls measure | defect persists, both engines |
| F5 keyboard/focus | 2/2 reproduced | 2/2 reproduced | persists, both engines |

Engine invocation honesty: the two engines ran in **separate harness
invocations** (single-process dual-launch breaks under playwright-core
1.62.1 — reproduced 3×, exit 2). Each receipt is self-describing
(`enginesRan` + `coverageNote` name the other engine as not-run *in that
invocation*); the combined wrapper receipt `w36-harness-combined-4c46b169.json`
records the pairing explicitly. No engine substitution anywhere.

Harness-change provenance: the Chromium run executed a pre-settle-patch copy
(identical verdict logic; settle patch adds caught waits only). The saved
harness now carries all wave-36 patches; future runs execute it directly.

## 4. MAX draft #2622 boundary (read-only witness)

PR #2622 «fix(reader): единая панель, палитры изданий, пояснения и выделение
текста» (draft, owner/MAX lane) touches the W57/rail surface:
`ReaderIntegratedRailToggle.astro`, `ReaderRail*.astro`,
`reader_argon_first.css`, `reader_w57.css`, `reader_universal_preview.js`,
Gill rail. Block witness (receipt `w36-source-witness.json`): the
`readerDesktop = matchMedia('(min-width:1121px)')` line is identical on main
and draft; all 5 argon `.gbs-rail-spdbadge` blocks are md5-identical; the
draft does not touch `GillSeriesMobileBar.astro`, `GillAnalyticsStudy.astro`,
`speedSlot.ts`, `article-quiz.js`, or `css/floating-cluster.css`. Disposition:
candidate **preserves** the mechanisms this lane measures; no row changes
while draft; if it merges, the W57 panel surface gets re-witnessed then.
No competing implementation from this lane; evidence handed over via the
matrix bracket on the W57 row.

## 5. Row status after wave-36

**No row closed, no row upgraded.** F1–F5 reproduce on **both engines** at
current main — the strongest persistence statement this lane has produced
(waves 34–35 were Chromium-only). HEADER-LABEL boundary remains owner visual
acceptance (its 8/8 probe remains Chromium wave-34; not re-claimed for
WebKit). DARK-GEOMETRY's pulse sub-claim stands on the wave-35 runtime
breach (Chromium) + source rule; owner look decision remains. W57-SYNC:
edge-toggle sync 10/10 (wave-35) + #2622 preservation witness (this wave);
panel-surface question + owner acceptance remain. F3 kak leg: premise now
loud in-receipt (`studyHostPresent=false`); route-design repair remains
future work, leg stays counted.

## 6. What remains / next useful work

Owner visual acceptance (HEADER-LABEL optics, dark/light pulse asymmetry,
W57 reference); W57 panel-surface sync beyond the edge toggle (esp. if
#2622 merges); F3 kak-route harness redesign (a standalone route that mounts
the study host, or an explicitly not-applicable leg design that keeps the
count loud); receipt-schema enforcement beyond v2 tagging; Node-version
pinning for the production-like build (CONTOUR-08 gap #1 — owner-level,
recorded not fixed here). None blocks this package.

## 7. Delivery chain

Lane `arena/084415e4-auditrepo` from AuditRepo main `f11faa9`; package =
this doc + `evidence/w36/` (5 JSON: chromium receipt, webkit a/b receipts,
combined wrapper, source witness) + `screenshots/w36/` (23 unique frames) +
saved-harness wave-36 patches + matrix wave-36 note/brackets + README entry.
PR → required checks → merge → MAIN readback (SHAs in the PR thread).

## Raw

Receipts: `evidence/w36/w36-harness-chromium-4c46b169.json` (exit 1 by
design), `w36-harness-webkit-a-4c46b169.json` (F1–F3),
`w36-harness-webkit-b-4c46b169.json` (F4–F5),
`w36-harness-combined-4c46b169.json` (aggregation wrapper),
`w36-source-witness.json` (blob identities + #2622 block witness).
Screenshots: `screenshots/w36/` — 23 byte-unique frames (14 webkit, 9
chromium incl. F4 control-route hovers); 25 byte-duplicates of earlier waves
deliberately not re-committed.
