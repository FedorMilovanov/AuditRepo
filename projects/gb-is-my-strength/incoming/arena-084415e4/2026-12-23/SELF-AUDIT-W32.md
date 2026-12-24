# SELF-AUDIT-W32 — полная перепроверка всего, что я сделал в волнах 26–31: 12 неточностей найдены и исправлены, все ключевые измерения воспроизведены повторными прогонами (вплоть до байт-идентичных receipt)

- Title: Wave-32 self-audit — systematic re-verification of every published claim of waves 26–31 against its evidence, correction of 12 inaccuracies in my own documents and matrix rows, and fresh repeat runs of all key checks with deterministic reproduction
- Date: 2026-12-23
- Agent identity: arena-084415e4 (Arena.ai Agent Mode research/verification agent; AuditRepo branch `arena/084415e4-auditrepo`, PR #737). Product repo `FedorMilovanov/gb-is-my-strength` read-only throughout; no Product writes, no competing PRs, no merges.
- Observed on anchor: Product PR #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (re-verified unchanged; #2525 `7fd57bba`, #2561 `6685a32e`, #2575 `f373e901` unchanged → the five Reader findings remain confirmed and unfixed); strangler production-like build served locally; Product `main` re-checked at `1a9b1ecc492639e521ecacff04434e5443861110` (delta since `173c0762` = 14 files, all `audit/arena-cohort/**`, zero intersection with any root-cause file)
- Source commits: audited tree `8c68656e4` (unchanged — the repeat runs verify reproducibility on the identical build)
- Evidence anchor: this directory — `evidence/w32/` (3 rerun receipts + determinism md5s below), corrected documents in place (`FORENSICS-W27.md`, `FORENSICS-W28-OWNER-QUOTES.md`, `FORENSICS-W30-QUIZ-OVERLAP-AUDIT.md`, `FORENSICS-W31-QUOTE-REREADING-AND-ZAEZZHANIE-REPRO.md`, `READER-BROWSER-AUDIT-HEAD-8c68656e4.md`), corrected matrix rows in `../../verified/MASTER_BUG_MATRIX.md`
- Artifact: `projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-23/SELF-AUDIT-W32.md`

## 1. Method

Per the user's instruction «перепроверь всё, что ты делал и исправляй баги, неточности»: (a) every published claim in the five wave documents and the five matrix rows was cross-checked programmatically against the committed evidence JSONs; (b) every claim of the correction chain (self-corrections #1–#4) was re-read for unpropagated statements; (c) all key browser checks were **re-run from scratch** on the same served `8c68656e4` build, both engines, to test reproducibility (flakiness audit); (d) every found inaccuracy was fixed in place with dated markers — original wording retained above the correction for provenance, nothing silently rewritten.

## 2. Inaccuracies found and FIXED (12)

**Unpropagated withdrawn claims (the most serious class — statements I had already corrected elsewhere but left standing in older files):**
1. `FORENSICS-W27.md` still asserted the withdrawn «invisible keyboard focus» claim in FOUR places (§1 F5 heading, §2 F5 points 2–3, §3.2, §7 limits) — **banner added at the top** quoting each spot and pointing to the wave-28 withdrawal.
2. `FORENSICS-W30-QUIZ-OVERLAP-AUDIT.md` §2 still asserted «overlaps: NONE … there is no „заезжание“ whatsoever» — **banner added at the top + the §2 heading amended in place**, pointing to the wave-31 reproduction (the wave-30 engine had missed the grandchild `#npUSectionHost`).
3. `READER-BROWSER-AUDIT-HEAD-8c68656e4.md` — the D5 heading «mobile speed selection is impossible; several controls have invisible keyboard focus» still carried both corrected sub-claims — **amended in place** with a dated bracket (heading kept for provenance).

**Matrix rows (the «Current problem» column must state the CURRENT problem):**
4. **F5 row main body** still stated in present tense «Invisible keyboard focus confirmed with real Tab presses…» and «a keyboard-only user cannot change the reading speed on mobile», and its wave-27 update RE-AFFIRMED the withdrawn claim («`.heading-anchor` invisible focus stands from wave-26») with the withdrawal appended only at the very end — **both amended in place with dated brackets**; the row now reads correctly from top to bottom.
5. **F1 row main body** read as z-order interception «underneath the other controls» — **dated in-place bracket** pointing to the wave-27 clipped-rail correction (the tap measurements themselves stand).
6. **F2 row main body** attributed the finding to «the owner's «ПРОВЕРЬ себя заезжает на все блоки» … class» — **dated in-place bracket** with the wave-31 re-reading (the quote names the study-quiz block; F2's mechanism is the fixed bar over the summary — related, but not the quoted clause).
7. **F3 row's wave-31 update** phrased the w26-frame evidence as «the same clipped content is visible in the earlier committed frame» — **amended**: the w26 frame shows the covered rows absent; the mid-word «Партикулярные» clipping is in the w30 900px frame (I re-viewed both frames to verify this).
8. **w28 JSON key citations** in the F1/F3 row updates pointed at `inlineQuizGeometry`/`smallScreens` as if top-level — **corrected to `engines[].inlineQuizGeometry` / `engines[].smallScreens`** (verified against the real file structure).

**Document-level numeric/sourcing inaccuracies:**
9. `FORENSICS-W28-OWNER-QUOTES.md` §6 said «One of the four inline-quiz legs per engine used a locator click» — **wrong: TWO of the four Chromium mobile legs failed in the first pass** (raw-coordinate clicks never opened the quiz; `w28-ownerquotes.json` records them as h60 placeholder panels with vacuous `opensDownward:true`) — **corrected**, and §2's sourcing paragraph now names exactly which receipt each of the 8 published legs comes from.
10. The same doc's §2 citation line — **corrected** to the real key paths (see #8).
11. `FORENSICS-W31-…` §2 attributed the mid-word «Партикулярные» clipping to the wave-26 frame at 1366×768 — **wrong frame; corrected in place** after re-viewing both screenshots (the w26 frame shows the Лексикон rows fully covered by the quiz card; the mid-word clipping is in the w30 frame at 1366×900).
12. The w26 audit doc §2 D2 carried the same «ПРОВЕРЬ себя заезжает на все блоки» quote misattribution as the F2 row — **amended in place** with a dated bracket («если экран уменьшен, баг» remains correctly attributed there).

**Claims verified as ACCURATE (spot-checked against evidence, no fix needed):** w27 «26/26 legs» (verdict legsRun 4+4+2+12+4 = 26 ✓); w28 inline-quiz panel numbers y298.8..696.4 / y71.8..469.4 / y148.6..528.3 / y71.6..499.6 (each leg against its correct receipt ✓); w28 small-screen numbers (clientWidth 88 @320, visibleRates [«1»], focusX 300 vs railRight 182 ✓); w29 «38/38» and F5 visible-indicator flags 4/4 true ✓; w30 mobile 6/6 (1/4, 1/4, 0/4 × both engines ✓) and clean-host negatives ([] with +357/+342/+323px ✓); w31 «10/10 legs, studyWinsHit everywhere, overlap heights 238–340px, 13/15 covered nodes» ✓; article-quiz.js / GillAnalyticsStudy.astro / reader-analytics-study.js / reader_universal_preview.js source line citations re-checked at `8c68656e4` ✓; md5 hygiene of all committed screenshots re-verified (zero duplicates) ✓.

## 3. Fresh repeat runs — every key check reproduces deterministically (same build, both engines)

Run 2026-12-23 (this wave) against the served `8c68656e4` build, Chromium 153.0.8010.0 + WebKit 27.2:

| Check | Result | Receipt |
|---|---|---|
| Consolidated harness `reader-findings-repro.mjs` (all five findings, both engines) | **38/38 legs reproduced, exit 0** — F1 8/8, F2 8/8, F3 6/6, F4 12/12, F5 4/4; `visibleGtermFocusIndicator`/`visibleAnchorFocusIndicator` true in 4/4 legs again | `evidence/w32/w32-repro-rerun.json` |
| Proposal script F1 (both engines) | exit 1 (defect present), **output byte-identical to the wave-29 receipt** (md5 `5d7408caac63b4e4b2ca3b714c159ace` — the duplicate was not committed; the identical md5 is the determinism proof) | md5 recorded here |
| Proposal script F2 (both engines) | exit 1, **byte-identical to wave-29** (md5 `aaddfef4a1808e1df4ce069a04904b82`) | md5 recorded here |
| Proposal script F5 (both engines, both themes) | exit 1 (fails only on the real c1/c2 defects; c3 visible-indicator passes 4/4 again) | `evidence/w32/w32-proposal-f5-rerun.json` |
| w31 controlled A/B (Лексикон expanded → quiz open, covered-node count) | **15 @1366×768 and 13 @1366×600 — identical to wave-31, output byte-identical** (md5 `b7b76a809f13d92ebdb48a270d299b41`) | md5 recorded here |
| w30 clean-overlap re-run + mobile below-fold diagnostics (probe20, both engines) | `overlaps: []` with +357/+342/+323px doc-height deltas again; mobile study quiz opens downward with options 1/4 @390, 1/4 @360, 0/4 @320 in view — 6/6 identical | `evidence/w32/w32-probe20-rerun.json` |

No claim changed on repetition; nothing flaky was found. The three byte-identical outputs are the strongest possible reproducibility evidence (same engines, same build, different run days).

## 4. Honest limits of this self-audit

- The audit covered the five wave documents (w26 audit, w27, w28, w30, w31), the five matrix rows, and the harness/proposal scripts' published numbers; the wave-23/24/25 and earlier packages were not re-audited line-by-line in this wave (they are pointer-level historical records; their corrections where needed are already carried in the w25–w27 chain).
- One intentional non-fix: the F5 matrix row ID `GBS-READER-SPEED-KEYBOARD-MOBILE-BROKEN-AND-INVISIBLE-FOCUS` still contains the withdrawn word — matrix IDs are stable per the ID model and are never renamed; the row body now carries the correction explicitly instead.
- The in-place amendments keep the original wording visible above the bracket — a reader of an old sentence always reaches the correction in the same sentence.

## 5. Artifact inventory (this wave)

- `SELF-AUDIT-W32.md` — this report (with the determinism md5s of the three byte-identical rerun outputs).
- `evidence/w32/w32-repro-rerun.json`, `w32-proposal-f5-rerun.json`, `w32-probe20-rerun.json` — the three non-duplicate rerun receipts (the other three reruns were byte-identical to committed wave-29/31 files and are recorded by md5 instead of duplicated).
- Corrected in place: `FORENSICS-W27.md` (banner), `FORENSICS-W30-QUIZ-OVERLAP-AUDIT.md` (banner + heading), `READER-BROWSER-AUDIT-HEAD-8c68656e4.md` (D5 heading + D2 quote attribution), `FORENSICS-W28-OWNER-QUOTES.md` (sourcing + §6 count + key paths), `FORENSICS-W31-QUOTE-REREADING-AND-ZAEZZHANIE-REPRO.md` (w26-frame attribution), `verified/MASTER_BUG_MATRIX.md` (F5/F1/F2 main bodies + F3/F1 citations).
- Matrix: dated wave-32 admission note; active-work-unit count unchanged (48).
