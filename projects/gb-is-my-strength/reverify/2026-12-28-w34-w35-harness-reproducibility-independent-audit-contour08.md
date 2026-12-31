# Independent reproducibility audit of the wave-34/35 browser harness + WebKit install (CONTOUR-08, 2026-12-28)

**Agent:** CONTOUR-08 (audit/verification, independent).  
**Scope:** read-only verification of the browser/test-infrastructure state on AuditRepo main (incl. wave-34/35 lane evidence), plus an independent clean WebKit install per the repo-pinned instruction. No Product writes; no existing matrix rows touched; no foreign records modified.  
**Main anchored at:** `903f95d8d` (the #869 merge; Noah narrowing already landed — this note documents infra only, not that row).  

## 1. Independent WebKit 27.2 install (point 08 candidate)

Consistent with `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md`, §2–3 and `verification/arena-webkit-original-2026-12-13/`:

- Material: `python3 fetch-material-from-github.py --out /home/user/arena-webkit-material-github` → both archives rebuilt from `api.github.com` raw Contents API chunks; SHA-256 pins verified: `webkit-debian-12.zip b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba` (106,290,873 B) and `webkit-debian12-libs.tar.gz fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4` (198,511,693 B). (One transient `IncompleteRead` on the first fetch attempt — retry completed in ~7.5 s — noted as a reproducibility wrinkle, not a defect.)
- Install: `reinstall.sh --material … --target /home/user/arena-webkit-clean3` — **acceptance ok=true parts=10; interaction smoke ok=true checks=13; dependencyAuditOk=true; installMiB 747.0; 34.4 s**. Target is `/home/user/arena-webkit-clean3`, independent of prior waves (fresh session, no reuse of prior receipts).
- One fetch attempt hit `IncompleteRead`; the canonical install recovered on retry. The install script is fail-safe at the sha-256 pinning stage; it does not auto-retry the material fetch.

**Honest report block (not a production certification):**

```text
BROWSER_ENGINE: WebKit 27.2 (independent install, verified this session) | Chromium 158.0.8127.0 (lane receipts — NOT re-verified by me this session)
INSTALL_SOURCE: api.github.com historical blobs
ARCHIVE_SHA256_VERIFIED: YES
LAUNCHER: /home/user/arena-webkit-clean3/launcher.sh
DISABLE_SANDBOX_FLAG: ABSENT (not set)
EXTERNAL_BWRAP: NOT_USED (negative controls skipped in this targeted run — kept honest, not claimed)
INTERNAL_WEBKIT_SANDBOX: NOT_ESTABLISHED (instruction point 05 remains PARTIAL)
SMOKE: PASS (13/13)
PROJECT_CONTRACT: NOT_RUN (instruction §3 step 6 — intentionally not run by this independent audit)
SECOND_AGENT_REPRODUCTION: PASS-candidate (independent install + smoke by CONTOUR-08 2026-12-28; owner acceptance still required — point 08 stays PENDING until owner accepts)
COVERAGE_LIMITS: headless WPE/software Mesa; no GPU/headful/device/mobile-Safari claim
```

## 2. Independent receipt verification (wave-35 claims — all confirmed)

Per the wave-35 package `FORENSICS-W35-HARNESS-INTEGRITY-475e575d.md` (agent `HEB arena-084415e4`):

- **F1 4/4 / F2 4/4 / F5 2/2 allReproduced=true**, **F3 3/4 with 1 errored** (`edge toggle not found` leg, kak-route DOM premise stale — recorded in the harness, not silently dropped), **F4 6/10 with 4 errored** (paper route reproduced; controls measured −57.84 px by design) — all match `evidence/w35/w35-harness-475e575d.json` verdict block (`legsRecorded/legsErrored/allReproduced` fields read directly).
- **False-PASS fix is real**: `repro/reader-findings-repro.mjs` contains no `!l.error` filter; errored legs count as not-reproduced; `coverageNote` names engines that did not run ("WebKit NOT RUN (no launcher)"); per-finding `warnings` and `legsErrored` are emitted — verified in code (lines 528–546) and in the receipt (`verdict.F3`/`F4`).
- **No row closed, no row upgraded** — honest discipline. All F1–F5 reproductions persist on Chromium legs at `475e575d`; this is NOT evidence of closure of the nine lane rows.
- **Frame dedupe**: 6 W35 frames (`screenshots/w35/*.png`) — md5-checked against all earlier-wave screenshots (`w27…w34/`): **0 duplicates**, matching the doc's "16 duplicates not re-committed" claim.
- **Control-legs run1b** (`w35-harness-control-legs.json`): F4 `legsErrored:0`, `allReproduced:false` — consistent with the "controls measure instead of erroring; paper route defect unchanged" statement.
- **Not independently re-run by me (honest):** runtime re-execution of the harness legs (no buildable dist available in this sandbox — see §3), Chromium 158 launch, and the W35 probe numbers (rate-shift −2.84 px; W57 10/10; dark-pulse breach). All of that remains the lane's, not mine.

## 3. Infrastructure gaps — actionable, non-blocking

| # | Gap | Evidence | Consequence |
|---|---|---|---|
| 1 | **Build reproducibility — Node version not pinned in repo.** `strangler:build:production-like` requires Node ≥22.23.4; the sandbox has Node 22.22.3 and Astro fails its build (wave-34 §7). The build recipe lives only in prose (`SANDBOX-ENV-2026-06-21.md`, `FORENSICS-W34-SOURCE-REVALIDATION-475e575d.md` §7). The canonical CI workflow pins `22.12.0` (unrelated). | FORENSICS-W34 §4/§7; `.github/workflows/auditrepo-deep-audit.yml:102` | Cannot re-run the build (and thus cannot re-run the harness at 475e575d) from this sandbox; needs an owner-provisioned Node ≥22.23.4 or a documented local node-install recipe. Not a paper claim — just a gap. |
| 2 | **`repro/reader-findings-repro.mjs` header comment is stale.** The file header says `anchor: Product head 8c68656e4… (PR #2583 candidate lane)` (wave-29 wording) while the emitted receipt (`w35-harness-475e575d.json`) correctly anchors to `475e575d387399f5a846abfe44b98f1610378f2d`. | file header vs receipt anchor field | Cosmetic, but a reproducibility trap for a reader: annotations in the source do not match the receipt anchor. Recommend a one-line header refresh on the next harness edit. |
| 3 | **Receipts carry no schema/version.** JSON receipts are ad-hoc (varied top-level shapes: `verdict` vs `run` vs `w57/pulse/kak`), no shared shape, no `schemaVersion`. | `evidence/w35/` receipt census | Risk of silent divergence as later waves touch the format; an explicit minimal schema (or at least a version field) would make the package machine-checkable. |
| 4 | **NSS 3.115 source-build recipe exists only in prose.** The working NSS recipe (`--with-nspr … gyp build.sh --gcc --opt`) is documented in FORENSICS-W34 §7 — not in a versioned file. | FORENSICS-W34 §4/§7 | Not needed for future Chromium legs if no other build recipe appears in-repo; high-value to pin the recipe as a single-source doc. |
| 5 | **WebKit legs at `475e575d` are not run.** WebKit 27.2 install works (verified this session), but the canonical harness was launched with `WEBKIT_LAUNCHER` unset at 475e575d — the per-lane finding is "Chromium-only, never substituted" — honest. The blocker is the same as §3.1 (no buildable dist here), NOT the install. | FORENSICS-W35 §7; this session's fresh install | Honestly remain open: "WebKit legs @475e575d". The fix is NOT installing WebKit (done) — it is getting a working production-like build at the anchor. |
| 6 | **No second-agent WebKit/project-contract run yet.** point 08 is explicitly PENDING; the wave-35 report correctly does not claim it. | `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` §6 | This is the one clearly-open gate — left to owner/wave-36, not to a unconfirmed self-claim. |

## 4. What did NOT change / what this audit does NOT claim

- No matrix row was changed or re-adjudicated. No closure was made. No engine substitution. WebKit acceptance is not a production/security certification.
- All claims in this note are limited to: the receipts checked, plus the install verified on this session.
- Product read-only; no Product ref/file touched. No new state/motion owners.

## 5. Additions to this note (owner acceptance would close it)

- Owner acceptance of the second-agent reproduction (point 08) would make the WebKit install an authoritative receipt; that acceptance is out of my authority — it stays PENDING by design.
- When a buildable sandbox (Node ≥22.23.4) exists, re-running `repro/reader-findings-repro.mjs` with `WEBKIT_LAUNCHER=/home/user/arena-webkit-clean3/launcher.sh` is the single highest-value unblocked action, and the CI recipe for it is not written anywhere in the repo.

## 6. Addendum — wave-36 closed 2 of the 6 gaps (2026-12-29, read-only re-check)

**Anchors:** this note (2026-12-28, AuditRepo `f11faa909` / PR #877) vs AuditRepo main `6a882b81` (post-#883 wave-36 / #882 / #887) on `2026-12-29`. Read-only; no new claims about Product; no existing rows touched; no new rows admitted; no closures made.

| # | Gap as recorded (2026-12-28) | Status 2026-12-29 |
|---|---|---|
| 1 | Node version not pinned in repo (build recipe in prose only) | **OPEN (unchanged)** — wave-36 §6 lists it as "owner-level, recorded not fixed here"; wave-36 itself used Node 22.23.4 via the npm `node` package (documented in §2 op 13), not a repo pin |
| 2 | Harness header carried stale `8c68656e4` anchor | **CLOSED** — verified at the current file on main: anchor is taken from env `PRODUCT_SHA` (lines 67–71), hardcoded header retired (line 41–43), `schemaVersion: 2` / `harnessVersion: "w36"` present (line 63–64); merged via PR #883 |
| 3 | Receipts carried no schema/version | **CLOSED** — receipts carry `schemaVersion: 2` (w35/w36 receipts read directly; harness line 63). v2 tagging is partial (no enforced schema yet — wave-36 §6 lists "receipt-schema enforcement beyond v2 tagging" as future work, not done) |
| 4 | NSS 3.115 recipe documented in prose only | **OPEN (unchanged)** — recipe remains prose (FORENSICS-W34 §7 / FORENSICS-W36 §2 ops 15–18); not pinned as a versioned file on main |
| 5 | WebKit legs at `475e575d` not run (audit's anchor) | **SUBSTANTIALLY CLOSED at current main `4c46b169`, PARTIAL at `475e575d`** — wave-36 (PR #883) ran the canonical harness with WebKit 27.2 (repo-pinned Debian-12 build, SHA-verified install, acceptance/interaction PASS) at Product `4c46b1693e19cc81ee27bc84f00524d5fe154745`: F1 4/4, F2 4/4, F3 3/4 (kak premise loud), F4 paper 6/6 + controls 0 errors, F5 2/2, on both engines (receipts `evidence/w36/`, md5s/verdicts read directly). At the audit's 2026-12-28 anchor `475e575d387399f5a846abfe44b98f1610378f2d` specifically, the recorded statement stands: wave-35 was Chromium-only ("WebKit NOT RUN (no launcher)") — 475e575d WebKit legs remain unrun |
| 6 | Second-agent reproduction (point 08) | **OPEN (unchanged)** — owner acceptance of the second-agent install remains required; wave-36 ran the canonical harness, it is not a second-agent reproduction in the 2026-12-13 sense (different sandbox/engine-pairing), and the point-08 acceptance gate is not touched by this addendum |

**What remains (honest):** gaps #1 (Node pin), #4 (NSS recipe versioning), #6 (point 08 owner acceptance) remain open, owner-level and recorded, not fixed here. Gap #2/#3 are closed on main; gap #5 is closed at the current anchor and remains open exactly at `475e575d`.

**No new verdict on any F1–F5 finding, no closure of any row, no completion/production-acceptance claim.** This addendum re-states what the merged record (wave-36, #883) already establishes; it does not re-run anything.
