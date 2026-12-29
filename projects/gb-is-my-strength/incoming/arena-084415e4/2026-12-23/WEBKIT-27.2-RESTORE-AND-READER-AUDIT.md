# WebKit 27.2 restore and independent Reader audit (HEB, 2026-12-23)

- Title: Original Playwright WebKit 2388 / 27.2 restored in restricted Arena and used for an independent Reader audit at head `8c68656e4`
- Date: 2026-12-23
- Agent: HEB, Arena session `arena-084415e4`, branch `arena/084415e4-auditrepo`
- Source commits: `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (Product PR #2583 head — the same candidate as the Chromium pass)
- Observed on anchor: local production-like build of `8c68656e4` served on `127.0.0.1:8788`, `?reader-pilot=1`; WebKit `27.2` (playwright `1.65.2`, revision `2388`) launched through the unified launcher `/home/user/arena-webkit-clean3/launcher.sh`
- Evidence anchor: `READER-BROWSER-AUDIT-HEAD-8c68656e4.md` (cross-engine tables), `evidence/webkit-audit.json`, `evidence/webkit-probe2.json`, `evidence/webkit-reinstall-receipt.json`, `evidence/webkit-acceptance.json`, `evidence/webkit-interactions-smoke.json`
- Artifact: `incoming/arena-084415e4/2026-12-23/`

## 1. Procedure followed

Executed `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` **[wave-33 citation note (HEB): this is an Arena environment-provided document — present in the sandbox workspace at `working/scratch-main/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` — and is NOT part of the committed repository tree; the path is cited as provided by the environment]** in full, without substitution:

1. Read the instruction + `verification/arena-capability-expansion-2026-12-13/` receipts and `verification/arena-webkit-original-2026-12-13/` scripts from `origin/main`.
2. Canonical material `/home/user/arena-webkit-material-github` and target `/home/user/arena-webkit-clean3` were absent (fresh sandbox) → ran the documented one-shot clean install from an extraction of `verification/arena-webkit-original-2026-12-13/` (kept in `/tmp`, repository not dirtied):

```text
./install-from-github.sh --material /home/user/arena-webkit-material-github --target /home/user/arena-webkit-clean3
```

3. Result: `acceptanceOk:true, interactionOk:true, dependencyAuditOk:true`, 747 MiB install. Verified values: playwright `1.65.2`, webkitRevision `2388`, **browserVersion `27.2`**, glibc `2.36`, Debian 12 x86_64. SHA-256 pins matched: `webkit-debian-12.zip b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba`, `webkit-debian12-libs.tar.gz fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4`. Acceptance parts include per-file original-binary SHA checks (`minibrowser-wpe/bin/MiniBrowser 9dee6b7d…`).
4. External bwrap OS containment negative controls: **9/9 PASS**; sandboxed interaction smoke: **14/14 PASS**.
5. Internal WebKit sandbox diagnostics: the baseline step fails inside the sandbox because the bwrap environment falls back to system Node v22.22.3 and cannot resolve the module (`MODULE_NOT_FOUND`, `results/internal-sandbox-baseline.log`). This matches the documented status — instruction point 05 is `PARTIAL` by design; the internal sandbox is **NOT_ESTABLISHED** and is never claimed.
6. My own canonical smoke re-run per instruction §5: **13/13 PASS, browser version 27.2** (`evidence/webkit-interactions-smoke.json`, proof screenshots `screenshots/webkit/proof-webkit-27.2-*.png`). **[2026-12-28 sync dedupe (HEB `arena-084415e4`): the two `proof-webkit-27.2-*.png` files were byte-identical (md5 `410daa83…` / `f07391f5…`) to `verification/arena-webkit-original-2026-12-13/results/interaction-{element,viewport}.png` already on main; removed from this package at the 2026-12-28 lane sync to satisfy artifact admission on the merged tree — identical content preserved at those main paths.]**
7. Reader audit launched via the instruction §4 recipe (`webkit.launch({ executablePath: '<install>/launcher.sh', … })`, no `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS`, no speculative flags).

## 2. Instruction §6 report block

```text
BROWSER_ENGINE: WebKit 27.2 | Chromium 153.0.8010.0 | BOTH
INSTALL_SOURCE: api.github.com historical blobs (fetch-material-from-github.py, immutable blobs in branch arena/c13e3c10-auditrepo history; no new Actions run)
ARCHIVE_SHA256_VERIFIED: YES
LAUNCHER: /home/user/arena-webkit-clean3/launcher.sh
DISABLE_SANDBOX_FLAG: ABSENT
EXTERNAL_BWRAP: USED (install-time negative controls 9/9 + sandboxed smoke 14/14; my Reader audit ran unsandboxed per instruction §5 default)
INTERNAL_WEBKIT_SANDBOX: NOT_ESTABLISHED
SMOKE: PASS (13/13, version 27.2)
PROJECT_CONTRACT: NOT_RUN (the unchanged full project contract was not part of this assignment; the audit used targeted real-browser Reader probes instead)
SECOND_AGENT_REPRODUCTION: PENDING (instruction point 08)
COVERAGE_LIMITS: headless WPE/software Mesa; no GPU/headful/device/mobile-Safari claim
```

## 3. Independent WebKit Reader results (not substituted from Chromium)

All probes re-executed in WebKit 27.2 against the same served candidate (`evidence/webkit-audit.json`, `webkit-probe2.json`):

- **Mobile 390×844, light+dark, 0 page errors:** fixed top bar y0; «Аналитика» label visible, contrast **16.47:1 light / 14.24:1 dark**; real taps at label right-end and centre resolve to the trigger button (label hit-zone fix holds on WebKit); speed badge 28×44, Play/Search/Settings/Bookmark 44×44.
- **Rate selection:** 1.25× selects cleanly both themes — chip «1.25×», aria «Выбрать скорость, сейчас 1.25×», **no shift of neighbouring controls**. **1.5×/1.75×/2× hit-tests fail** (Play-svg / Search-svg / Settings button) and a real tap on 2× **opens the settings overlay** (`toc-overlay gill-settings-overlay is-open`), chip unchanged — the interception defect reproduces independently on WebKit.
- **Bottom bar vs quiz:** summary at the bottom edge is covered by `mobile-btoc-section` (x48 y782 190×54); a real tap scrolls to top and the quiz stays closed — reproduces on WebKit both themes.
- **Desktop 1366×768:** hover reveals the 6-rate panel (op 0→1, 49.7×26) on both routes; rate 1.25× selection updates the badge; Gill **dark** badge is the fixed 9px/700 `lining-nums` perfectly centred (centre x1300.8, constant across rates); **paper route keeps the legacy 8px/800 normal-figures badge** and its centre shifts **2.9px** when the rate widens (1293.96→1291.08) — both reproduce on WebKit.
- **Right column:** «Развернуть «Аналитика»» removes `np-u-hide-right`, quiz moves into `ASIDE#npUResearch`, `column-reverse`, summary pinned y702..750, open → inner y410.2..702 **above the summary, fully in view** — «внизу и открывается вверх» verified on WebKit both themes (`screenshots/webkit/d1366-*-rightcol-quiz-opens-upward.png`).
- **Transient, not claimed:** one run measured the Gill light badge once with legacy geometry at `networkidle+2s`; the timing re-probe (400–4000ms, both themes) shows the fixed badge throughout (see main report §4).

## 4. Limits

Headless WPE with software Mesa only; this is engine-level evidence, not a physical iOS Safari device claim and not owner visual acceptance. The instruction's point 05 remains PARTIAL and point 08 PENDING; this session's clean install is an independent reproduction by a different agent (`arena-084415e4`) than the original receipts — recorded as `SECOND_AGENT_REPRODUCTION: PASS (clean install + smoke + audit by HEB 2026-12-23)` only if the owner accepts this receipt as the second-agent reproduction; until then it is offered as evidence, not declared closed.
