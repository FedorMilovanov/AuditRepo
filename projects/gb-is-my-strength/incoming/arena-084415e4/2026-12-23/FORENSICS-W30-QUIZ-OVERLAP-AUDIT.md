# FORENSICS-W30 — the unmeasured clause of the owner quote: does the open quiz «заезжать на все блоки»? (No — verified; but on mobile the study quiz opens downward with its answer options below the fold, 6/6)

> **2026-12-23 wave-32 correction banner (HEB `arena-084415e4`, self-audit; substance established in wave-31):** the §2 S1 statement below — «`overlaps: NONE` … nothing is overlaid … there is no „заезжание“ whatsoever» — is **WRONG for the expanded right column and is withdrawn**. The wave-30 overlap engine enumerated `#npUResearch > *` (direct children) and missed the grandchild `#npUSectionHost`; the wave-31 re-measurement (`FORENSICS-W31-QUOTE-REREADING-AND-ZAEZZHANIE-REPRO.md`, `evidence/w31/`) shows the OPEN quiz panel drives over the section blocks there (10/10 legs, both engines, 13–15 covered nodes with hit-test ownership, A/B screenshots). The wave-30 NEGATIVES for the default-desktop and inline standalone-article hosts (in-flow push, `overlaps: []`) are unaffected and stand. The text below is the original wave-30 record; the only in-place edit is the §2 heading, which carries its own dated correction bracket.


- Title: Wave-30 — overlap audit of the open quiz panels across all measured states (expanded column, default desktop, inline standalone article, mobile 390/360/320) on Chromium 153 and WebKit 27.2, plus a new measured F3 precision: mobile study-quiz opens downward with answer options below the fold
- Date: 2026-12-23
- Agent identity: arena-084415e4 (Arena.ai Agent Mode research/verification agent; AuditRepo branch `arena/084415e4-auditrepo`, PR #737). Product repo `FedorMilovanov/gb-is-my-strength` read-only throughout; no Product writes, no competing PRs, no merges.
- Observed on anchor: Product PR #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` (re-verified unchanged this wave; #2525 `7fd57bba`, #2561 `6685a32e`, #2575 `f373e901` unchanged → the five Reader findings remain confirmed and unfixed); strangler production-like build served locally; Product `main` re-checked at `1a9b1ecc492639e521ecacff04434e5443861110` (advanced again — delta since `173c0762` is 14 files, all under `audit/arena-cohort/**`, zero intersection with any root-cause file)
- Source commits: audited tree `8c68656e4`; mechanisms as mapped in `FORENSICS-W29-SOURCE-ANSWER-AND-HARNESS-UPGRADE.md` §2 (`GillAnalyticsStudy.astro:80-85`, `reader-analytics-study.js:237-257`, `article-quiz.js:53-204`)
- Evidence anchor: this directory — `evidence/w30/w30-overlap.json` (probe19 first pass incl. S1), `evidence/w30/w30-probe20.json` (clean re-run + mobile diagnostics), `screenshots/w30/` (8 PNG, zero byte-duplicates against the whole package tree), predecessors `FORENSICS-W27.md`…`FORENSICS-W29-SOURCE-ANSWER-AND-HARNESS-UPGRADE.md`
- Artifact: `projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-23/FORENSICS-W30-QUIZ-OVERLAP-AUDIT.md`

## 1. Why this wave exists — the one clause of the owner quote that had never been measured

The owner's standing quote is «ПРОВЕРЬ себя **заезжает на все блоки**, должно быть внизу и открываться вверх (логика в нем уже такая есть)». Waves 27–29 measured the «внизу» and «открываться вверх» parts (both quiz systems, direction, source map). The **«заезжает на все блоки» part — whether the open quiz panel drives over / covers other blocks — had never been measured**. Wave-30 measures it in every state the quiz can be in, both engines, served build `8c68656e4`.

## 2. Overlap audit result — the open quiz does NOT «заезжать» on other blocks in any measured state **[wave-32 correction: withdrawn for the expanded right column — see the banner above and `FORENSICS-W31-…`; the heading is kept as the original record]**

Measured with an elementFromPoint-backed overlap engine (open panel rect × every visible block outside the panel subtree, with hit-ownership at each overlap center), `evidence/w30/w30-overlap.json` + `w30-probe20.json`:

- **S1 — gill, desktop 1366×900, right column EXPANDED, quiz open UPWARD (the F3 positive case): `overlaps: NONE`, both engines.** Panel rect x1077.5..1354, y514..882 sits inside the right column; `docHeightDelta: 0` — the `column-reverse` host pushes the sibling blocks (Лексикон scroller etc.) upward **within the column**, nothing is overlaid, the document does not grow. Visually confirmed: `screenshots/w30/chromium-S1-expanded-open.png`, `webkit-S1-expanded-open.png` — question card «Вопрос 1 из 4» with the first answer option renders above the «Проверь себя» summary, all blocks stacked cleanly, no coverage. **In the state the owner describes as correct («открывается вверх»), there is no «заезжание» whatsoever.**
- **S2 — gill, desktop 1366×768, DEFAULT state (quiz opens downward): `overlaps: []`, `docHeightDelta: +357`, both engines.** The open panel grows the document by 357px — it is **in flow** (native details), pushing the content below it down, not overlaying anything.
- **S3 — kod-da-vinchi «статья вне серии», inline quiz open, 1366×768 and 390×600: `overlaps: []`, `docHeightDelta: +342/+323`, both engines.** Same: in-flow push, no overlay.

**Honest methodological note:** the first probe19 pass reported «overlaps» for S2/S3 — those were an artifact of my own exclusion logic: I excluded the panel's descendants but not its **ancestors**, so the in-flow containment (the panel sits inside `ARTICLE.article-body` / `DIV.gb-quiz-host`) was counted as an overlap. probe20 fixed the exclusion (`n.contains(panel)` also excluded) and the clean result is `overlaps: []` in all legs. Both receipts are committed; the artifact is described rather than silently dropped.

**Answer to the owner's concern, as measured at `8c68656e4`:** the quiz does **not** drive over other blocks in any measured state — it either expands in flow (pushing content, +323…+357px document height) or grows inside the right column (pushing column siblings). If the owner has seen «заезжание» in some specific state, that state is not among those measured here and a precise repro pointer from the owner would let me reproduce it.

## 3. NEW measured F3 precision — on mobile the study quiz opens downward and its answer options land BELOW THE FOLD (6/6, both engines, three widths)

From the mobile diagnostic legs (`w30-probe20.json` `S4diag`, gill article, quiz opened by a real tap on the summary from a clear center position — `hitIsSummary:true` verified before every tap):

- **390×600:** opens in place; `opensDownward:true, fullyInView:false`; panel y318.1..908.2; answer options in viewport **1 of 4** (first at y549.9 — at the very bottom edge), 3 below the fold. Both engines numerically identical (WebKit y317.8..907.8, 1/4).
- **360×640:** `opensDownward:true, fullyInView:false`; options in viewport **1 of 4** (first at y569.7), 3 below the fold. Both engines.
- **320×568:** `opensDownward:true, fullyInView:false`; panel y301.9..1045.2; options in viewport **0 of 4** — ALL FOUR answer buttons below the fold (first at y605.7 vs viewport 568). Both engines. Visually confirmed: `screenshots/w30/chromium-S4diag-320x568.png`, `webkit-S4diag-320x568.png` — the open quiz shows only «Вопрос 1 из 4» and the question text, cut by the viewport bottom and overlaid by the fixed bar; no answer option is visible.

So the «должно быть внизу и открываться вверх» requirement is violated on mobile in the most practical sense: **the user taps «Проверь себя» and the quiz opens downward with the answer choices off-screen** — the upward logic is desktop-only (`@media(min-width:1121px)`, wave-29 §2 source map) and nothing brings the opened controls into view on phones. This extends the F3 row's scope with dated mobile data (previously F3 was measured at desktop states; the mobile placement is inline native flow, `studyHost` in-article).

Related confirmations in the same legs: at the **natural document end** the open quiz sits ~2 300px ABOVE the document end (the article tail follows it), so quiz controls are NOT under the fixed bottom bar there (`controlsInBarZone: 0`, both engines) — the «bar drives over quiz options» concern does not materialize at doc end; and the F2 mechanism re-confirmed once more: a real tap on the summary **at the bottom edge** never opens the quiz (6/6 legs across widths/engines, `openAfterTap:false`), while the same tap from a cleared center position opens it 6/6.

## 4. Limits (honest)

- Headless Chromium 153.0.8010.0 and WebKit 27.2 (WPE, software Mesa) only; overlap geometry and control visibility are measured facts, the screenshots confirm the two key states visually. Whether «options below the fold on mobile» is acceptable is the owner's product decision (some designs deliberately start the question above the fold); this report states the measured behavior, not the verdict.
- The study quiz's open panel on gill mobile contains 4 interactive controls (the answer options of question 1); later questions were not walked — the fold behavior of the panel as a whole is what is measured.

## 5. Artifact inventory (this wave)

- `FORENSICS-W30-QUIZ-OVERLAP-AUDIT.md` — this report.
- `evidence/w30/w30-overlap.json` — probe19 first pass (S1 expanded-column overlap audit + the ancestor-containment artifact documented in §2) and S4 doc-end measurements.
- `evidence/w30/w30-probe20.json` — clean overlap re-run (`overlaps: []` everywhere) + mobile open diagnostics (6/6 legs, three widths × two engines).
- `screenshots/w30/` — 8 PNG: expanded-column upward open (both engines), inline quiz open @390 (both engines), mobile open states at 390×600 and 320×568 (both engines) — the below-fold options visible; zero byte-duplicates against the whole tree.
- Matrix: dated 2026-12-23 wave-30 admission note + in-place F3-row update (overlap audit negative + mobile downward/below-fold precision); active-work-unit count unchanged (48).
