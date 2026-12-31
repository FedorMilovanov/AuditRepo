# Both-engines harness reproduction — provenance-honest recipe index (CONTOUR-08, 2026-12-29)

**Agent:** CONTOUR-08 (audit/verification, independent). **Mode:** documentation of
procedure and provenance — **no run was performed by this auditor**; every command
and fact below is taken from the in-repo record, read directly. **No Product writes;
no rows touched; no verdict claimed.** Product read-only.

## 1. What this closes

PR #877's independent audit (merged, `reverify/2026-12-28-w34-w35-…-contour08.md`)
recorded this as an open infrastructure gap: *"the CI recipe for [the both-engines
harness run] is not written anywhere in the repo."* This note closes that gap as an
honest provenance index, not as a new run. It deliberately does **not** re-claim the
wave-36 runtime results (they stand as merged record) and does not install anything.

## 2. Canonical invocation (verified in the saved harness source)

`projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-23/repro/reader-findings-repro.mjs`
header, verbatim usage:

```text
BASE=http://127.0.0.1:8788 OUT=/tmp/w27-repro node reader-findings-repro.mjs
```

Environment (the saved harness source, verified 2026-12-29):

| Env | Required | Meaning |
|---|---|---|
| `BASE` | recommended (default `http://127.0.0.1:8788`) | origin serving the built `dist/` |
| `OUT` | recommended (default `./w27-repro-out`) | output dir for JSON + screenshots |
| `CHROMIUM_BIN` | optional | Chromium executable; falls back to `@sparticuz/chromium` (source lines 77–80) |
| `WEBKIT_LAUNCHER` | optional | `<install>/launcher.sh`; if absent the WebKit leg is **skipped honestly** (`engines.webkit.skipped`), never silently counted as run |
| `PRODUCT_SHA` | recommended — **not documented in the usage header** | Product anchor; receipt line 67–71 sets `anchor` from it (`schemaVersion: 2`, `harnessVersion: "w36"`, `generatedAt`, `engines`, `findings` present) |
| `WEBKIT_NODE_PATH` / `WEBKIT_BROWSERS_PATH` / `WEBKIT_LIBS_ROOT` / `WEBKIT_BROWSER_DIR` / `WEBKIT_STATE_DIR` | required for a WebKit leg | forwarded into the launcher env (source lines 82–96); empty strings are passed through unchanged |

Exit code: `0` = all findings reproduced as documented; `1` = at least one did not reproduce
(candidate fixed/changed → re-audit the matrix row); `2` = harness error.

**Honest micro-gap:** `PRODUCT_SHA` and the five `WEBKIT_*` knobs are used by the harness
but are **not documented** in the usage header above — the header lists only
`BASE` / `OUT` / `CHROMIUM_BIN` / `WEBKIT_LAUNCHER`. Fold the missing two lines into the
header on the next harness edit (recorded by HEB wave-36 as receipt-schema work, not by
an auditor).

## 3. Two-invocation discipline (verified in the wave-36 combined receipt + doc)

Wave-36 ran the canonical harness in **two separate invocations**, per the combined
receipt (`evidence/w36/w36-harness-combined-4c46b169.json`, `pairingNote`) and the wave-36
report (`FORENSICS-W36-BOTH-ENGINES-4c46b169.md` §3):

- **Single-process dual-launch breaks** under playwright-core 1.62.1 — `Emulation.setAuth-
  Credentials` protocol error, reproduced 3× — so Chromium and WebKit are launched in
  separate invocations with matched drivers.
- **Chromium:** playwright-core 1.62.1 + `@sparticuz/chromium` Chromium 158.
- **WebKit:** the repo-pinned Debian-12 build (`<install>/launcher.sh`) driven by the
  bundled **full playwright 1.65.2** (from the install prefix's `node_modules`) — the repo
  launcher's native pairing, not playwright-core.
- Each invocation receipt is self-describing (`enginesRan` + `coverageNote` name the
  other engine as not-run *in that invocation*). The combined wrapper receipt is an
  aggregation doc explicitly labelled non-harness-output.

## 4. Prerequisites (as documented in the wave-36 ledger — NOT re-verified by this auditor)

From `FORENSICS-W36-BOTH-ENGINES-4c46b169.md` §2 ops 13–21 and §1 anchor ledger:

- Node **22.23.4** (via npm `node` package) — the production-like build requires ≥22.23.4.
- Product/clone at the anchor; `npm ci`; production-like build (`strangler:build:production-like`),
  rc=0 with guards green. Engines are then served as a static `BASE` origin.
- NSPR 4.35 source build (`--enable-64bit`); NSS 3.115 source build (`mozilla/nss`, first
  fetch URL 404'd — caught by a 14-byte stub size check and corrected), gyp module fix via
  `PYTHONPATH=/tmp/nss-tools`; `libnss3.so` produced (817/868 build steps, signtool/zlib stop
  as in wave-34 — libraries complete).
- Sparticuz Chromium extracted; launches under `LD_LIBRARY_PATH` pointing at the NSS/NSPR
  build tree.
- WebKit 27.2 repo-pinned install (`fetch-material-from-github.py` + `reinstall.sh`, SHA pins
  verified by the installer; acceptance/dependency audit OK) — the same material and target
  family as `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` §3 (`/home/user/arena-webkit-clean3`).
- Harness must run from a directory where the chosen playwright resolves.

This auditor did **not** re-perform any of these steps or re-run the harness; they are
recorded as wave-36's documented ops, cited for provenance.

## 5. Honest limits

- Headless WPE / software Mesa; **no GPU/headful/device/mobile-Safari claim**.
- WebKit legs are **not** the second-agent reproduction (point 08) — that gate stays
  PENDING until owner acceptance (unchanged by this note).
- At the audit's 2026-12-28 anchor `475e575d387399f5a846abfe44b98f1610378f2d` specifically,
  WebKit legs remain unrun (wave-35 was Chromium-only); the both-engines receipts are at
  Product `4c46b1693e19cc81ee27bc84f00524d5fe154745` / `07709720…`.
- No row is closed or upgraded by this note. No F1–F5 finding is re-claimed. The wave-37
  header-label 8/8 probe remains Chromium wave-34 (not re-claimed for WebKit).
- The exact working directory / playwright pairing of wave-36's `/tmp` harness copies
  (`harness36.mjs` / `harness36w.mjs`) is not the saved harness; verdict logic is identical,
  the saved harness carries all wave-36 patches (settle robustness) and should be used going
  forward.

## 6. Anchors

- Saved harness: `projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-23/repro/reader-findings-repro.mjs`
- Wave-36 receipts: `evidence/w36/w36-harness-chromium-4c46b169.json`, `w36-harness-webkit-a-4c46b169.json`,
  `w36-harness-webkit-b-4c46b169.json`, `w36-harness-combined-4c46b169.json`, `w36-source-witness.json`
- Wave-36 doc: `FORENSICS-W36-BOTH-ENGINES-4c46b169.md` (§2 ops 13–21, §3, §6)
- Audit note: `reverify/2026-12-28-w34-w35-harness-reproducibility-independent-audit-contour08.md` §6 addendum
- WebKit: `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` (§2–3, §4–6); launcher
  `verification/arena-webkit-original-2026-12-13/launcher.sh`
