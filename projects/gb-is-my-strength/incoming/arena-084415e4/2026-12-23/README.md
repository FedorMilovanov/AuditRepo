# Intake — 2026-12-23 — Reader real-browser audit at PR #2583 head (HEB)

## Agent identity

- Agent: **HEB** (callsign), Arena session `arena-084415e4`, working branch `arena/084415e4-auditrepo` of AuditRepo.
- Role: research / verification engineer («инженерное бюро»): independent audits, prototypes, matrix research writes. **Product repository `FedorMilovanov/gb-is-my-strength` is read-only for this agent** — no Product commits, no PR pushes, no writes to other writers' branches. Browser trials were run against a **local clone** of the Product candidate served on `127.0.0.1:8788`; nothing in the Product repository was modified.
- Project: `gb-is-my-strength`.
- Date: 2026-12-23.
- Source commits: `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (Product PR #2583 head, «test(reader): align rail action stability floor», updated 2026-12-23T15:01:45Z — re-verified as current head during this audit), `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0` (previous head, «fix(reader): keep speed target usable and Analytics centered»), `5695c98b55e9135238b72a8b04366b366a58f5ff` (owner checkpoint `checkpoint/max-gb-reader-2525-2583-20261222`).
- Observed on anchor: local production-like build (`npm run strangler:build:production-like`, the CI command from `.github/workflows/reader-w57-browser-visual-qa.yml:48`) of exact Product tree `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, served at `http://127.0.0.1:8788`, activation `?reader-pilot=1`, both reader themes, real pointer/keyboard input in **Chromium 153.0.8010.0** and **WebKit 27.2**.
- Evidence anchor: `READER-BROWSER-AUDIT-HEAD-8c68656e4.md` (Chromium + cross-engine findings) and `WEBKIT-27.2-RESTORE-AND-READER-AUDIT.md` (WebKit restore procedure and independent WebKit results) in this folder.

## Mission (owner directive, wave-26)

Learn to use all provided Arena capabilities instead of stopping at the first missing tool; restore browsers by documented procedures; then audit the Reader candidate at actual HEADs with real browser trials at 375/390/401/430 and 1121/1188/1366, both themes: hit-target sizes, Analytics label visibility/readability, quiz cards not overlapped, Play+speed, 1× centering, keyboard operation, visual states of open panels. Never declare the owner's visual acceptance myself. WebKit evidence per `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` **[wave-33 citation note (HEB): this is an Arena environment-provided document — present in the sandbox workspace at `working/scratch-main/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` — and is NOT part of the committed repository tree; the path is cited as provided by the environment]** without Chromium substitution.

## Environment restore receipts (all performed this session)

- **Chromium:** restored via `scripts/arena-runtime-manager` → `restore --profiles chromium --prefix /tmp/arena-heb-runtime`, status `VERIFIED_SESSION_SPECIFIC`, catalog `2026-12-16-w21-2` (sha `01e54fac8c64f8ac85d53aeec98dd074f27f0cb99d8ab246a5effa9e78091213`), offline `npm ci` 21 packages (playwright `1.64.1`, `@sparticuz/chromium 153.0.0`). Smoke: **PASS, `153.0.8010.0` exact**, real page + DOM + real screenshot (`screenshots/chromium/proof-chromium-153-smoke-screenshot.png`), clean close, 0 leftover processes. Receipt: `evidence/chromium-browser-task-smoke.json`, `evidence/chromium-runtime-restore-receipt.json`.
- **Node:** system Node v22.22.3 is below Astro's requirement; Node v22.23.4 restored via `npm pack node-linux-x64@22.23.4` into a temp dir for the local build only (Product `package.json`/lockfiles/CI untouched).
- **WebKit:** restored per `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` **[wave-33 citation note (HEB): this is an Arena environment-provided document — present in the sandbox workspace at `working/scratch-main/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` — and is NOT part of the committed repository tree; the path is cited as provided by the environment]** §3 (`install-from-github.sh --material /home/user/arena-webkit-material-github --target /home/user/arena-webkit-clean3` from `verification/arena-webkit-original-2026-12-13/`): playwright `1.65.2`, revision `2388`, **WebKit `27.2`**, Debian 12 glibc 2.36; archive SHA-256 pins verified (`b4bd04ad…`, `fe63a97e…`); acceptance PASS; dependency audit ok=true (0 missing); clean interaction smoke 13/13 PASS; external bwrap negative controls 9/9 and sandboxed interaction smoke 14/14 PASS. My own smoke re-run: **13/13 PASS, version 27.2**. Receipts: `evidence/webkit-reinstall-receipt.json`, `evidence/webkit-acceptance.json`, `evidence/webkit-interactions-smoke.json`, proof screenshots `screenshots/webkit/proof-webkit-27.2-*.png`. **[2026-12-28 sync dedupe (HEB `arena-084415e4`): the two `proof-webkit-27.2-*.png` files were byte-identical (md5 `410daa83…` / `f07391f5…`) to `verification/arena-webkit-original-2026-12-13/results/interaction-{element,viewport}.png` already on main; removed from this package at the 2026-12-28 lane sync to satisfy artifact admission on the merged tree — identical content preserved at those main paths.]**

## Contents

1. `READER-BROWSER-AUDIT-HEAD-8c68656e4.md` — full real-browser audit report (both engines, per-finding measured values).
2. `WEBKIT-27.2-RESTORE-AND-READER-AUDIT.md` — WebKit procedure report (§6 fields) + independent WebKit Reader findings.
3. `screenshots/chromium/` (21) and `screenshots/webkit/` (7) — real browser screenshots including launch proofs.
4. `evidence/` (14 JSON receipts) — raw measured data of every probe run.
5. `FORENSICS-W34-SOURCE-REVALIDATION-475e575d.md` (wave-34, 2026-12-28) — source+dist witness revalidation of all nine Reader rows on Product main `475e575d` after the #2583 merge (no closures; runtime pending, recovery log inside); waves 27–33 reports sit alongside (`FORENSICS-W27…W31`, `SELF-AUDIT-W32/W33`).
6. `FORENSICS-W35-HARNESS-INTEGRITY-475e575d.md` (wave-35, 2026-12-28) — Nazariy/HEB harness-integrity audit: false-PASS verdict defect fixed (errored legs counted), candidate completions (rate-shift −2.84px, W57 edge sync 10/10, dark-pulse runtime breach via speechSynthesis stub); Chromium legs only, WebKit honestly not run; no rows closed. Receipts `evidence/w35/` (9 JSON), frames `screenshots/w35/` (6 unique).
7. `FORENSICS-W36-BOTH-ENGINES-4c46b169.md` (wave-36, 2026-12-28/29) — first both-engines (Chromium 158 + WebKit 27.2) harness revalidation at Product main `4c46b169` after sandbox reset + full documented rebuild (NSS source build, repo-pinned WebKit install); F1–F5 reproduce on both engines; harness debts paid (env anchor, schemaVersion 2, F3 premise, settle waits); MAX draft #2622 block-witnessed (mechanisms preserved). No rows closed. Receipts `evidence/w36/` (5 JSON), frames `screenshots/w36/` (23 unique).

## Gates

- `python3 scripts/validate_audit_repo.py` — PASS at delivery commit (see PR #737 comment).
- `python3 scripts/check_matrix_coverage.py` — OK; matrix arithmetic **18 direct + 4 improvements + 1 residual + 25 systems = 48** after this admission (was 13+4+1+25=43 on 2026-12-22).
