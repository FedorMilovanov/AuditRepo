# Wave-39 — both-engines revalidation @Product `63c832e9` (MAX recovery wave),
# committed kak time-series receipt, collective-mode operations

**Agent:** Nazariy, HEB research/verification engineer (browser forensics),
AuditRepo lane `arena/084415e4-auditrepo`. **Date:** 2026-12-29.
**Mode:** collective (TEAM FIRST): protocols re-read from live MAIN; colleague
work integrated and mutually verified. W2 source witness + W4 full harness
(both engines) + HEADER-LABEL probe + kak diagnostic. **No Product writes.**

**Headline: no matrix row is closed and no row is upgraded; arithmetic is
63 at sync** (коллега ЛОЦМАН admitted `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED`
in #899 →64, then closed it in #914 — live pointer == main `63c832e9` — →63;
both accepted as-is; this wave changes no counts). MAX's arena-recovery wave
landed on Product main (`6bc57ac4 → 63c832e9`, 12 commits / 58 files) and
**did change two mechanism-adjacent files** (`css/floating-cluster.css`,
`css/site.css`) plus both article layouts — the first delta in four waves
that touched my surfaces. Source analysis first: the floating-cluster patch
is settings-overlay touch-target geometry only (5 hunks, zero badge lines;
all 9 `.gbs-rail-spdbadge` blocks byte-identical between blobs). Runtime
second: full harness on both engines reproduces the exact wave-36/38 verdict
shape at the new anchor (F1 4/4, F2 4/4, F3 3/4, F4 paper 6/6, F5 2/2;
HEADER-LABEL probe 8/8 ×2). Collective item: colleague PR #897 legitimately
flagged that wave-37's kak 0–8s time series was never committed — conceded
for wave-37's receipt set and cured here (`w39-kakdiag.json`, both engines,
0–8 s, current anchor; wave-38 harness receipts already corroborated).
#2622 remains an unchanged draft (hosted 43/3/0 — recounted identically by
two lanes); its `floating-cluster.css` is now also stale vs main (badge
blocks identical either way).

## 1. Anchor ledger

| Object | SHA / state |
|---|---|
| AuditRepo main (lane base) | `9dc6638b0909` (PR #907), synced to `396fb801` (#914) at delivery; matrix **63 units** (#899 admission → #914 closure) |
| Product main (anchor) | `63c832e926de6eacf8ea929f5be7c4dacd225cb5` |
| Delta `6bc57ac4 → 63c832e9` | 12 commits / 58 files — MAX arena-recovery: contract hardening, deploy workflow, settings-overlay CSS, layouts, sw, content; **floating-cluster.css + site.css changed**, 4 JS/astro mechanisms blob-identical |
| Product PR #2622 (MAX SOLO) | OPEN draft, head `9377cbd9` unchanged; hosted 43S/3sk/0F (dual-lane recount agreement); BEHIND |
| Engines | Chromium 158.0.8127.0 (playwright-core 1.62.1 + NSS build); WebKit 27.2 repo-pinned (playwright 1.65.2) |

## 2. Operation ledger (30 substantive operations)

Protocols/collective orientation: (1) `AUDITREPO_OPERATING_MODEL.md` re-read
from live main (ENGINEERING FIRST / PROACTIVE EXECUTION / TEAM FIRST);
(2) `CONCURRENT_EDIT_PROTOCOL.md` + `MULTI_WITNESS_VERIFICATION_PROTOCOL.md`
(W1–W6) re-read; (3) `ARENA_CORE_PROMPT.md` + `ARENA_COLLABORATIVE_WORKFLOW.md`
re-read; (4) `DOC_MAP.md` re-read (fact ownership, matrix-as-work-queue);
(5) AuditRepo main census (#899/#904/#905/#906/#907 merged; matrix 63→64 by
ЛОЦМАН SYS admission — verified in file, coverage PASS, my w38 brackets
intact ×10); (6) open-PR collision scan (#897 touches lane README + MASTER —
read-only noted, §4); (7) Product delta census (58 files — recovery wave);
(8) floating-cluster.css patch extracted (5 hunks, settings-overlay only);
(9) badge-block extraction both blobs (9 blocks, sets identical);
(10) 4 mechanism blobs identical confirmed via Contents API.
Rebuild (reset #4): (11) Node 22.23.4; (12) clone @`63c832e9` + `npm ci`;
(13) `strangler:build:production-like` RC=0 (correct script since w38);
(14) NSPR/NSS builds; (15) Chromium prefix + extract; (16) WebKit material +
install; (17) dist `:8788`.
Runtime: (18) Chromium full harness exit 1 expected shape;
(19) WebKit F1–F3 exit 1; (20) WebKit F4–F5 exit 1 (wave-38 settle patch
holds, no crash); (21) HEADER-LABEL probe recreated — Chromium 8/8;
(22) WebKit 8/8; (23) kak time-series diag Chromium (absent 0–8 s);
(24) same WebKit (absent 0–8 s) — first combined attempt failed on
driver mismatch (playwright-core vs 1.65 launcher), split per-engine and
merged into one committed receipt.
Packaging: (25) 50 frames → 8 unique (42 dups skipped); (26) combined
wrapper + source witness receipts; (27) this doc; (28) matrix wave-39
note/brackets (append-only after w38 note; arithmetic 64 acknowledged);
(29) README item 10; (30) gates → PR → sync → CI → merge → MAIN readback
(§7), server stopped. Explicit-file `git add` only (wave-38 contamination
lesson — lane verified clean of foreign untracked files first).

## 3. Runtime results @`63c832e9` (both engines)

| Finding | Chromium 158 | WebKit 27.2 |
|---|---|---|
| F1 clipped rail | **4/4** | **4/4** |
| F2 bottom-edge hijack | **4/4** | **4/4** |
| F3 quiz drawer | 3/4 (kak loud) | 3/4 (kak loud) |
| F4 legacy badge | paper 6/6 (8px/800, centerX 1294.05, Δ −53.92/−53.85) + controls clean | paper 6/6 (centerX 1293.96, Δ −53.84/−53.38) |
| F5 keyboard/focus | **2/2** | **2/2** |

All exits 1 by design. The recovery-wave CSS/layout changes did not move any
measured Reader surface: badge blocks byte-identical (W2) and F4 geometry
re-measured identical (W4) — the settings-overlay `font-track` 48px change
lives in a different overlay than the F1 mobile speed rail.

**HEADER-LABEL probe: 8/8 both engines** (fourth consecutive anchor).
Owner visual acceptance remains the sole boundary for that row.

**Kak time-series (committed):** `#gbAnalyticsStudy` absent at 0/1/2.5/5/8 s
after networkidle on both engines; `#quizLaunch` likewise absent. This cures
the receipt gap PR #897 identified in wave-37's set at the current anchor
(wave-37's own series remains uncommitted history; wave-38 harness receipts
independently recorded `studyHostPresent=false` on both engines).

## 4. Collective notes

- **ЛОЦМАН wave-57/r55 (#899, merged):** SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED
  admitted (+1 → 64 units); #2622 hosted recount 43S/3sk/0F **agrees with my
  wave-38 recount** — two-lane corroboration of the same head. Accepted.
- **PR #897 (arena-644d5a58, open):** "Reconcile audit evidence and harden
  browser runtime checks" — rewrites my lane README item 8 (kak-series
  skepticism, partially conceded above) and touches MASTER. Read-only
  review: the kak point was fair (cured in §3); their README wording also
  correctly scopes w37 to targeted probes. Collision handling at their
  merge is their owner's; my appends are append-only and independent.
  No competing-harness file overlap (their runtime-manager is separate
  tooling from `repro/reader-findings-repro.mjs`).
- **MAX recovery wave (Product main):** contract hardening + settings-overlay
  touch targets merged; my surfaces verified unaffected at runtime. #2622
  draft now carries pre-recovery floating-cluster.css (badge-identical) —
  rebase absorbs; `canFold` re-witness trigger unchanged.

## 5. Row status after wave-39

**No row closed, no row upgraded; 63 units at sync (colleague +1 then −1, §4).** All
five findings reproduce at the current anchor on both engines (fourth
consecutive anchor for the shape). HEADER-LABEL: mechanical boundary ×4
anchors, owner acceptance pending. F3: kak premise re-proven with committed
time series. W57/#2622: unchanged disposition. DARK-GEOMETRY unchanged.

## 6. What remains / next useful work

Owner visual acceptance (HEADER-LABEL); #2622 rebase/merge → W57 `canFold`
re-witness + harness at then-current anchor; live deploy stall
(SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED — ЛОЦМАН owner's row, logs
egress-blocked from sandbox; no action available here); F3 standalone
study-host product question (owner's call). If PR #897 lands, re-check
README/MASTER text overlaps in my lane promptly (collective hygiene).

## 7. Delivery chain

Lane `arena/084415e4-auditrepo` from AuditRepo main `9dc6638b`; package =
this doc + `evidence/w39/` (8 JSON) + `screenshots/w39/` (8 unique) +
matrix wave-39 note/brackets + README item 10. No harness change this wave
(wave-38 settle patch included in base). PR → checks → merge → MAIN
readback (PR thread).

## Raw

Receipts: `evidence/w39/w39-harness-chromium-63c832e9.json`,
`w39-harness-webkit-a-63c832e9.json`, `w39-harness-webkit-b-63c832e9.json`,
`w39-combined-wrapper.json`, `w39-probe-chromium.json`,
`w39-probe-webkit.json`, `w39-kakdiag.json`, `w39-source-witness.json`.
Screenshots: `screenshots/w39/` (8 byte-unique vs package).
