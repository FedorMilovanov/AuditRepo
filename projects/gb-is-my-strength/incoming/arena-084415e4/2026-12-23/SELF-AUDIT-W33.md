# SELF-AUDIT-W33 — углублённый аудит продолжения: исправлены неточности, внесённые МОИМИ ЖЕ исправлениями волны-32; аудит расширен назад на w25/w26 и всю матрицу; каждый процитированный путь файла проверен; один доказательственный пробел закрыт СВЕЖИМ замером

- Title: Wave-33 self-audit (continuation of W32) — audit of the wave-32 corrections themselves, backward extension to the w25/w26 packages and the whole matrix, full path-citation existence check, README↔code consistency, and a fresh measurement closing the last unreceipted number of the w26 audit (paper-route badge centre shift, both engines)
- Date: 2026-12-23
- Agent identity: arena-084415e4 (Arena.ai Agent Mode research/verification agent; AuditRepo branch `arena/084415e4-auditrepo`, PR #737). Product repo read-only throughout; no Product writes, no competing PRs, no merges.
- Observed on anchor: Product PR #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (re-verified unchanged → five Reader findings confirmed/unfixed); strangler build served locally; Product `main` re-checked at `1a9b1ecc492639e521ecacff04434e5443861110`
- Source commits: audited tree `8c68656e4`
- Evidence anchor: this directory — `evidence/w33/w33-badge-shift.json` (new measurement), corrected documents and matrix rows in place, predecessor `SELF-AUDIT-W32.md`
- Artifact: `projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-23/SELF-AUDIT-W33.md`

## 1. The wave-32 corrections themselves contained inaccuracies — found and fixed (this is the audit of the audit)

1. **W30 banner claimed «The text below is the original wave-30 record, unedited» — but I had edited the §2 HEADING in the same wave-32 commit** (it carries its own correction bracket). Banner wording corrected: «the only in-place edit is the §2 heading, which carries its own dated correction bracket».
2. **The F5-row wave-32 bracket claimed «Original wording retained above the bracket for provenance» — only half true**: the «cannot change the reading speed on mobile» wording IS retained above, but the withdrawn «Invisible keyboard focus confirmed with real Tab presses…» sentence was REPLACED and only quoted in shortened form inside the bracket. Bracket wording corrected to say exactly that, with pointers to the full original (w26 audit §2 D5 + git history).
3. **`regression-proposals/README.md` table contradicted its own code**: the table said «A1 all six rates visible without scrolling OR persistent visible scroll affordance» while `f1-rate-visibility-and-taphit.mjs` implements the strict form `visibleCount===6` only. README corrected to match the shipped code, including the note that the strict line is the one to amend if the owning lane keeps the clipped design.

## 2. Backward extension — the whole matrix and the w25/w26 packages

4. **The wave-26 ADMISSION NOTE inside the matrix still stated withdrawn claims as admitted fact** («mobile speed rates … intercepted by Play/Search/Settings; … mobile keyboard cannot select speed and several controls show invisible keyboard focus») — w32 had corrected the ROWS but missed the admission note. Two dated in-place brackets added (clipped-rail mechanism per wave-27; keyboard-works correction per wave-27 + invisible-focus withdrawal per wave-28).
5. **The w26 audit doc's §2 D5 BODY still carried the withdrawn claims in present tense** (the heading got a bracket in w32, the body bullets did not) — in-place brackets added to both bullets. **§2 D1** «sit visibly underneath Play/Search/Settings» (the corrected z-order reading) — in-place bracket added.
6. **§6 inventory counts verified EXACT **[2026-12-28 update: at the wave-34 lane sync two webkit proof PNGs were deduped against main (byte-identical copies at `verification/arena-webkit-original-2026-12-13/results/`) — package counts become 20/5/14; see the §6 bracket in `READER-BROWSER-AUDIT-HEAD-8c68656e4.md`.]****: `screenshots/chromium/` = 20, `screenshots/webkit/` = 7, `evidence/*.json` = 14 — all three numbers in the doc are correct.
7. **w26 numeric claims verified against the evidence with rounding**: quiz docY 25265/35470 (→ 25265.3/35470.8 in `reader-audit.json` ✓), badge geometry 1284.9/218.2 ✓, gill badge center 1289.8/214 ✓, WebKit shift 1293.96→1291.08 ✓, right-column geometry 410.2/702 (`audit2f.json` ✓), downward-quiz 722/766 (`audit2d.json` ✓), «0 overlaps against 113 content blocks» (113 in `audit2.json` ✓).
8. **One real evidence gap found — and CLOSED BY FRESH MEASUREMENT, not annotation**: the w26 D4 claim «1× centre x1294.05 → 1.25×/0.75× centre x1291.25» cited `audit2.json`, but neither Chromium shift number exists in any committed w26 receipt (1294.05 was later confirmed in the w27/w29/w32 F4 legs; «→ 1291.25» had NO receipt at all). New probe (`evidence/w33/w33-badge-shift.json`, both engines × both themes, same served `8c68656e4` build, real hover + real rate clicks): **Chromium 1294.05 → 1291.21 (−2.84px, light+dark, both wider strings), WebKit 1293.96 → 1291.08 (−2.88px)** — the claim's «2.8–2.9px» is CONFIRMED; the doc's «1291.25» differs from the re-measured 1291.21 by 0.04px (original session rounding) — D4 amended in place with the full receipt trail.

## 3. Full path-citation existence check (powerful check over all my documents)

Every backtick-quoted file path in the nine documents of this package and in the matrix rows was extracted and checked against the committed package tree, the Product tree at `8c68656e4`, and the repository root. Result: **zero broken citations in the matrix rows (11/11 OK)**; in the documents, all citations resolve except one class: `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` (3 docs) — the file is an **Arena environment-provided document, present in the sandbox at `working/scratch-main/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` but NOT committed in this repository** — the citations were annotated in place to say exactly that. (Product-source basenames such as `site.css`, `article-quiz.js`, contract-script names all exist at `8c68656e4` ✓; PR-#2591 paths are explicitly cited as that PR's content ✓; the w27 screenshot shorthand «+ `-m390-light-rail-after-drag.png` both engines» resolves to two existing files ✓.)

## 4. Verified consistent (no fix needed)

Matrix active-count arithmetic «18 direct + 4 improvements + 1 residual + 25 systems = 48» appears consistently in every admission note and is enforced by `check_matrix_coverage.py` (PASS); the wave-32 determinism md5s still recompute; the full-tree md5 duplicate check is clean; all in-place brackets added in w32 are present and well-formed (hosted validate PASS).

## 5. Honest limits

- The backward line-by-line audit now covers the w26 audit doc (all sections), the w27/w28/w30/w31/w32 docs, the w25 doc's source-commit chain (commits `48f515c`/`5695c98`/`1fc2756`/`b9f10dd8c` exist in the Product clone — verified), and the matrix admission notes + my five rows. Older packages (w23/w24 and earlier) remain pointer-level historical records and were not re-audited line-by-line.
- Editing my own published GitHub comments was considered and deliberately NOT done: the comment chain corrects forward (w28→w31→w32 checkpoints each supersede earlier wording), and rewriting comment history would damage the audit trail; the correction chain is complete and linked.

## 6. Artifact inventory (this wave)

- `SELF-AUDIT-W33.md` — this report.
- `evidence/w33/w33-badge-shift.json` — fresh badge-centre shift measurement, 4 legs (2 engines × 2 themes), gap closure for w26 D4.
- Corrected in place: `FORENSICS-W30-QUIZ-OVERLAP-AUDIT.md` (banner wording), `verified/MASTER_BUG_MATRIX.md` (F5 bracket wording + wave-26 admission note brackets), `repro/regression-proposals/README.md` (A1 wording), `READER-BROWSER-AUDIT-HEAD-8c68656e4.md` (D5 body brackets, D1 bracket, D4 receipt trail, instruction-file citation), `WEBKIT-27.2-RESTORE-AND-READER-AUDIT.md` + `README.md` (instruction-file citation).
- Matrix: dated wave-33 admission note; active-work-unit count unchanged (48).
