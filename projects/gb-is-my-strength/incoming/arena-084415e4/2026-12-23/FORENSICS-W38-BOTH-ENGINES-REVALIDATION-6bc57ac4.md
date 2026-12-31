# Wave-38 — full both-engines harness revalidation @Product `6bc57ac4`,
# HEADER-LABEL probe re-confirmation, MAX SOLO draft #2622 status refresh

**Agent:** Nazariy, HEB research/verification engineer (browser forensics),
AuditRepo lane `arena/084415e4-auditrepo`. **Date:** 2026-12-29.
**Mode:** W2 source witness + W4 full harness runs (both engines, separate
invocations) + HEADER-LABEL probe. **No Product writes.** MAX SOLO's draft
#2622 witnessed read-only.

**Headline: no matrix row is closed and no row is upgraded.** This is the
first **full harness run on both engines since wave-36** (wave-37 ran targeted
probes only): at Product `6bc57ac4` Chromium 158 and WebKit 27.2 produce the
identical verdict shape — F1 4/4, F2 4/4, F3 3/4 (kak premise, loud-counted),
F4 paper 6/6 with controls measuring 0 errors, F5 2/2. The HEADER-LABEL probe
(recreated from the wave-37 receipt's field semantics after another sandbox
reset) re-confirms 8/8 on both engines with byte-shape-identical geometry.
One harness robustness debt was paid: the F5 Shift+Tab loop crashed a combined
WebKit run (badge unmounted by the ArrowRight body-drop); a settle re-wait +
null-safe focus patch (wave-36 pattern, verdict logic untouched) made the
split F4/F5 receipt complete. MAX SOLO's #2622 is unchanged at head
`9377cbd9` (hosted now 43 success / 3 skipped / 0 fail), BEHIND main by two
atlas-test commits with zero file overlap; the `canFold` merge-triggered
re-witness from wave-37 still stands. Environment rebuilt from scratch
(third reset); one ops correction recorded: there is no `build` npm script —
production-like build is `strangler:build:production-like`.

## 1. Anchor ledger

| Object | SHA / state |
|---|---|
| AuditRepo main (lane base) | `bc6e6d2…` (merge PR #888) |
| Product main (anchor) | `6bc57ac44278699898bb8bca739a5b6462beefb1` |
| Delta `07709720 → 6bc57ac4` | 2 commits / 1 file (`scripts/atlas-placement-browser-contract.mjs`, PR #2625) — **zero Reader files**; 4 mechanism files + `css/floating-cluster.css` blob-identical |
| Product PR #2622 (MAX SOLO) | OPEN draft, head `9377cbd9afe1…` **unchanged**; hosted **43 success / 3 skipped / 0 fail**; BEHIND by the 2 atlas commits, file overlap 0 |
| Engines | Chromium 158.0.8127.0 (playwright-core 1.62.1 + NSS 3.115 source build); WebKit 27.2 repo-pinned (bundled playwright 1.65.2) |

## 2. Operation ledger (26 substantive operations)

Orientation: (1) AuditRepo reset to main `bc6e6d2` (#888 landed; coverage 63
PASS — registry grew 104→107 retired-side, units unchanged); (2) Product
delta census via compare API (2 commits, 1 atlas-test file); (3) blob
identity at new anchor via Contents API ×5 files incl. `css/floating-cluster.css`
(62d3b29e035c at `07709720`, `6bc57ac4`, and #2622 head — all identical);
(4) #2622 head unchanged confirmed; check-runs tally 43/3/0; PR file list
(25) ∩ delta files (1) = ∅.
Rebuild (reset #3): (5) Node 22.23.4 via npm `node` package; (6) Product
clone @`6bc57ac4`; (7) `npm ci` RC=0; (8) `npm run build` RC=1 — no such
script; corrected to `strangler:build:production-like` RC=0 (ops note in
witness); (9) NSPR 4.35 + NSS 3.115 source builds (signtool stop expected,
libnss3.so present); (10) Chromium prefix (playwright-core 1.62.1 +
`playwright` symlink, sparticuz extract `/tmp/chromium`); (11) WebKit
material fetch + clean reinstall (`dependencyAuditOk: true`); (12) dist
server `:8788`.
Runtime: (13) Chromium full harness exit 1 (expected shape);
(14) WebKit combined run **crashed exit 2** at f5:458 — badge null after
ArrowRight body-drop unmounts it in WPE (legs F1–F4 recorded, no verdict;
frames from crashed run discarded); (15) harness settle patch in F5 loop
(re-wait 8 s caught + null-safe focus; verdict untouched); (16) WebKit
F1–F3 receipt exit 1; (17) WebKit F4–F5 receipt exit 1 (F5 2/2 — patch
proven); (18) HEADER-LABEL probe recreated (w37 field semantics), Chromium
8/8; (19) WebKit 8/8 — geometry identical to wave-37 (ink «Аналитика»
x104–155 inside trigger x88–155 @375, speed from x155).
Packaging: (20) 50 candidate frames → 11 byte-unique (39 dups vs package
skipped); (21) combined wrapper receipt (pairing + crash/patch record);
(22) source witness receipt; (23) this document; (24) matrix wave-38
note + per-row brackets; (25) README entry; (26) gates → PR → CI → merge →
MAIN readback (§7), dist server stopped after.

## 3. Runtime results @`6bc57ac4` (both engines)

Full harness, separate invocations (combined-launch breakage root-caused
wave-36; WebKit forced single-engine via deliberately-broken `CHROMIUM_BIN`,
recorded in receipt):

| Finding | Chromium 158 | WebKit 27.2 |
|---|---|---|
| F1 clipped rail | **4/4 reproduced** | **4/4** |
| F2 bottom-edge hijack | **4/4** | **4/4** |
| F3 quiz drawer | 3/4 (kak `studyHostPresent=false`, loud) | 3/4 (same) |
| F4 legacy badge | paper 6/6 (8px/800, centerX 1294.05, Δ −53.85px) + controls 0 errors | 6/10 reproducedIn (same shape) |
| F5 keyboard/focus | **2/2** | **2/2** (after settle patch) |

Exit codes 1/1/1 by design (F3 kak counted-error + F4 control predicate false
by design). Identical shape to wave-36 @`4c46b169` — expected: delta since
then touches zero Reader files (blob-proven).

**HEADER-LABEL probe: 8/8 PASS both engines** (375/390/401/430 × light/dark):
ink inside trigger, no speed overlap, end/centre hits owned by trigger, tap
at ink-end opens no rail. Third consecutive anchor confirming wave-34's
mechanical boundary; owner visual acceptance remains the sole boundary.

**F5 settle patch (harness, shipped):** first combined WebKit run crashed
(`null is not an object` at badge focus, f5 loop) — the w36-era late-mount
race in reverse (early-unmount after ArrowRight body-drop). Patch: re-wait
for `.reader-mobile-speed-badge` before each loop focus + null-safe focus.
Split receipts then completed cleanly. No verdict-semantics change.

## 4. MAX SOLO draft #2622 @`9377cbd9` — status refresh

Head unchanged since wave-37 witness. Hosted check-runs at head now
**43 success / 3 skipped / 0 fail** (wave-37's pending completed green).
Merge state BEHIND: main advanced 2 commits (atlas placement test, PR
#2625) — file overlap with the draft's 25 files is zero, so the behindness
is inert for mechanisms. Wave-37 block witness stands verbatim:
`readerDesktop` definition identical, `canFold` article-branch is the one
recorded drift, argon badge blocks 5/5 identical, `floating-cluster.css`
blob identical at draft head and both main anchors. Disposition unchanged:
still draft, no row changes, merge-triggered W57 fold re-witness pending.

## 5. Row status after wave-38

**No row closed, no row upgraded.** All five findings reproduced at the
current anchor on both engines with the wave-36/37 verdict shape; F3 kak
premise unchanged (no standalone study host — wave-37 census); HEADER-LABEL
mechanical boundary confirmed a third time (owner acceptance pending);
W57/#2622 disposition unchanged. DARK-GEOMETRY unchanged.

## 6. What remains / next useful work

Owner visual acceptance (HEADER-LABEL optics — sole boundary for that row);
#2622 merge-triggered W57 `canFold` re-witness on a non-series article +
full harness at whatever anchor is current then; F3 product question
(standalone study host — owner's call, evidence ready since wave-37);
CONTOUR-08 gaps (Node pinning owner-level). None blocks this package.

## 7. Delivery chain

Lane `arena/084415e4-auditrepo` from AuditRepo main `bc6e6d2`; package =
this doc + harness settle patch (`repro/reader-findings-repro.mjs`) +
`evidence/w38/` (7 JSON) + `screenshots/w38/` (11 unique) + matrix wave-38
note/brackets + README entry. PR → checks → merge → MAIN readback (PR thread).

## Raw

Receipts: `evidence/w38/w38-harness-chromium-6bc57ac4.json`,
`w38-harness-webkit-a-6bc57ac4.json` (F1–F3), `w38-harness-webkit-b-6bc57ac4.json`
(F4–F5), `w38-combined-wrapper.json`, `w38-probe-chromium.json`,
`w38-probe-webkit.json`, `w38-source-witness.json`. Screenshots:
`screenshots/w38/` (11 byte-unique vs package).
