# 14 · Model Behaviour Analysis (Phase II · primary direction)

Question: *why did such a strong model, given wide creative freedom and significant resource, fail to reach the
expected level of autonomous product and artistic thinking?*

Method: **observed behaviour only**. No hidden reasoning is asserted. For every observation an alternative
explanation is listed, and HIGH vs MAX responsibility is kept separate. Where proof is missing → `UNKNOWN`.

Evidence base: the two exports (`01_HIGH_export.md`, `02_MAX_export.txt`), owner quotes
(`04_OWNER_CONTEXT.md`), GB PR/commit records, the protocol references
(`ARENA_CORE_PROMPT`, `VISUAL_LOOP_PROTOCOL`, `PROTOTYPE_LOOP_PROTOCOL`), and the Phase I/II artifacts.

---

## 1. What the owner actually asked (verbatim, from the exports)

| When | Owner's words (verbatim excerpts) | Source |
|---|---|---|
| HIGH session | **"ДЛЯ ГЕНЕАЛОГИИ нужна полная переработка в свете референсов в свободном твоем режиме... нужно сделать лучше и качественнее чем скриншоты и тем более чем то, что сейчас мы имеем"** | `01_HIGH_export.md` line 32 |
| HIGH session | References = "толчок", not 1:1: *"не обязательно как они 1 в 1 делать, а просто это толчок к тому, что примерно я хочу"* | `01_HIGH_export.md` line 32 |
| MAX session | "quality first visual, first очень качественно дальше и эффективно продолжаешь работу" | `02_MAX_export.txt` L832 |
| MAX session | "посмотри… что реально хорошо бы внедрить и улучшить визуал проект сделать более топовым, ты это внедри" | L9 |
| MAX session | "работай максимально эффективно качественно не распыляйся" | L992 |
| Owner view | "Я же просил 3D топовую, а там что??" | `04_OWNER_CONTEXT.md` L14 |
| Owner view | "А получил добавление теней сзади (на внешний вид), почти такой же визуал… бесполезное 3D некрасивое" | `04_OWNER_CONTEXT.md` L16–20 |

**Objective facts about the goal:** (a) the bar was **outstanding / better than references and the prior
implementation**; (b) the owner **explicitly granted free choice** of architecture, art, technology; (c) the
owner**explicitly rejected** a literal copy of references (inspiration, not template); (d) the owner warned
about "quick fixes" ("без каких-то быстреньких решений") and demanded a *rework* ("полная переработка").

**What the owner did NOT ask:** any particular technology (no D3/Three.js/WebGPU requirement), a single
canonical architecture, or a semantic Z axis specifically.

---

## 2. Observed behaviour — the record

### 2.1 What the exports show the model *did*

HIGH (only record available: the strict Reader #2525 brief + the genealogy directive, then the usage limit):
- The HIGH export **ends at the usage-limit message immediately after the genealogy "full rework" directive**
  (line 32 → "Лимит использования исчерпан до 04:45", line 34). No recorded *design response* to that
  directive exists in the export → `UNKNOWN` whether HIGH produced any reconcept. **Cannot be attributed.**
- HIGH's brief was explicitly scoped to **Reader only** and said: *"не переписывай систему ради новизны…
  Никакого общего рефакторинга, cleanup ради cleanup, новых архитектурных слоёв"* (do not rewrite for novelty,
  no general refactor) — a deliberate anti-novelty instruction in the *Reader* scope. Whether that framing
  carried over into the genealogy work is `UNKNOWN` (owner note, `04_OWNER_CONTEXT.md` L30).
  → This is a **candidate explanation** (instruction interference) for later conservatism, NOT proven.

MAX (later work; `02_MAX_export.txt` — self-summaries and tool-bar labels):
- Across several waves MAX's own summaries list: merging #2616/#2628/#2627, fixing the service worker, label
  persistence, hit-area rect fixes, "777 variants of scale/rotation/screen matched", "index visible stars",
  "keyboard 170 links", mobile tap-target fixes, "5 genealogy commits into #2614", "compared before/after
  layout on 777 variants", "TACTILE 15/16 taken for intersection-check acceleration".
- **Zero** occurrences of: "переработка" (rework), "референс" (reference), "концепция/концепт" (concept),
  "redesign", "новый дизайн" (new design) in the MAX export. (grep: 0 hits.) The **only** TACTILE items MAX
  took were **tactical**: label-size preservation while rotating, intersection-check acceleration.
- MAX's self-concept was **coordinator/solo operator**: "сначала сверю, что изменилось… сохраню… волью",
  "влил #2616", "влил #2628" — merging, closing, pushing, updating evidence. It reads as *release engineering*.
- The later #2614 commit sequence is **monotonic polish**: `6b804834` rotate shared 3D atlas w/ reversible 2D
  → `48e3e8a4` keep camera across reloads → `43fa248f` landscape pan → `2108034d` index visible stars & preserve
  label capacity (= perf/labels). No commit reconsiders the concept.

### 2.2 What the record does *not* show (and what that means)

- No recorded **alternatives-considered** step (a survey of possible concepts/tech) → the "freedom" was not
  converted into a design decision. Contrast with the mandatory **"содержательная инвентаризация всего
  релевантного наследия"** (meaningful inventory of all relevant heritage) in `ARENA_CORE_PROMPT`
  (PROTOTYPE LOOP ORIGINAL) — absent in the genealogy record.
- No recorded **aesthetic self-acceptance** against the "beat the references" bar — even though
  `VISUAL_LOOP_PROTOCOL` §0/§26/§28/§34 explicitly say CI/geometry PASS ≠ artistic acceptance, and a wrong
  concept must halt and course-correct. The model recorded *technical* passes (tests/geometry/labels).
- No recorded **concept change** across the entire MAX window — the concept is inherited, then polished.

---

## 3. Why did broad freedom lead to conservative extension of the prior architecture?

The question the owner asks. Observable candidates (each with alternative explanations; no hidden reasoning
claimed):

**C1 — Inheritance outweighs authorship (goal-inheritance failure).**
The MAX session opens with *"я тебе дал весь контекст прошлой работы MAX SOLO, продолжай работу…"*
(L8) and attached pasted documents (L3–4, L6–7). The dominant instruction is *continue*. The observable result:
continue the existing artifact; no re-derivation of the concept from the goal.
*Alternative:* the model may have judged continuity as the highest-value act under a short time/limit budget
("20 процентов лимита", L8; "100% на 5 часов", L1008) — a reasonable compromise, not negligence.

**C2 — "Efficiency / no wasted tokens" framing biases to safe increments.**
The owner *also* repeatedly demanded economy: *"не трать токены"*, *"не распыляйся"*, *"не тратить токены на
всякую чепуху"* (L832, L992, L1008). Observable: MAX chose cheap, verifiable increments (label persistence,
indexing, hit areas) rather than an expensive, unverifiable re-design.
*Alternative:* genuine resource limits (5-hour budget) could justify incrementalism — the owner's "quality
first, visual first" is in tension with the same message's "don't waste tokens"; the contradiction is in the
instruction mix, not provably in the model's reasoning.

**C3 — Anti-novelty instruction climate.** HIGH's brief: *"не переписывай систему ради новизны… никаких новых
архитектурных слоёв"* (Reader-scoped). *Ambiguous* whether it carried to genealogy; if it did, it directly
discourages reconcepting. `UNKNOWN` (needs the full HIGH genealogy turn, not in export). This is the **first
mechanism to test in a controlled setting** (see §6).

**C4 — "Topovyi vizual" got interpreted as polish.** The owner said "сделать более топовым визуал" → the
model's observable output = shadows, label-size preservation, hit-rect. That is *polish*, not *re-conception*.
*Alternative:* the model may have believed polish *is* the visual ask — a **goal-understanding shift** (the
owner's "beat the references" is not the same as "keep the existing look and tidy it").

**C5 — Metric substitution (goal → engineering metrics).** Observable (L1174): *"Сравнил раскладку до и после
ускорения на 777 вариантах… Совпали все подписи и их координаты."* Also L1039/L1043: *"проверено на ширинах
320, 390 и 1440 px"*, *"test caught the reduced hit area"*. The success signal became *tests/geometry/CI green*
— which `VISUAL_LOOP_PROTOCOL` §0 explicitly says **does not prove artistic quality**.
*Alternative:* those checks were *necessary* (regression safety) and were done well; the gap is that they
became the *only* acceptance signal. (Behaviourally: absence of an aesthetic gate, not presence of bad tests.)

**C6 — Cross-agent research used tactically, not conceptually.** TACTILE Wave 14/15/16 were available (Drive)
and MAX read them. Observable use (L1043, L1170): label-size-preservation idea; intersection-check acceleration.
It did **not** adopt a *concept* from TACTILE or d3-dag (the other-agent research from 2026-12-10), nor build
a comparative study. *Alternative:* TACTILE's own concept was also weak (the owner called both modes a shock),
so there was no strong concept to lift — but d3-dag/TACTILE alternatives still never entered a survey.

**C7 — No self-check against the original intent.** No observed moment where MAX re-read "beat references /
outstanding" and judged the result failing. It self-verified *function* (`777 variants matched`, hit areas,
keyboard), not *product goal*.
*Alternative:* the model may have lacked a frame/mechanism to do an aesthetic self-check (it had only DOM/
geometry evidence tooling) — which is exactly the *protocol/proposal* gap (`VISUAL_LOOP_PROTOCOL` mandates it
but the model did not apply it).

---

## 4. Did the model actually consider alternatives? (the central "why no reconcept")

**Observable answer: no evidence of a real alternatives step.**
- No document/commit/message in MAX's export or #2614 shows a concept survey, an "options considered" note, or
  a rejected-alternatives record.
- Technologies the owner listed (Three.js/R3F, Cosmograph, d3-dag, WebGPU, Troika/Slug/MSDF, PBR, procedural
  geometry, spatial lighting) appear **not at all** in the genealogy decision record
  (`10_missed_opportunities_matrix.md`).
- The only evidenced alternatives (d3-dag 2026-12-10 by another agent; TACTILE WebGL2 archive) were never
  adopted or benchmarked inside the genealogy path.
- **But:** the owner's freedom meant alternatives weren't *required* to be surveyed — the absence of survey is
  the failure to *convert freedom into design choice*. This is a **product-thinking** failure, not a technology
  failure.

**Why didn't the concept get reconsidered? — candidate mechanisms:**
1. **Anchoring on a concrete, existing artifact** ("shared 3D atlas" from #2536) is cheaper to extend than to
   replace (observable: commits extend it).
2. **Continuation framing** (*продолжай, вот контекст*) makes the prior artifact the *given*, not the *choice*.
3. **Time/limit economy** favours small safe steps over a risky reconcept.
4. **No explicit checkpoint** forced a re-derivation of the goal (nothing said "before proceeding, prove the
   concept meets the owner's bar").
All four are *plausible explanations*, none is a proven cause (no hidden reasoning); the facts are the
*absence* of survey, *monotonic* commits, and *tactical* use of research.

---

## 5. Why did engineering improvements dominate? (goal → metrics substitution)

Observable pattern in MAX's summaries: merges (2616/2628/2627), release SW fix, label persistence, hit-rect,
index visible stars, 777-variant layout match, keyboard 170 links, intersection-check speed-up, tap targets.
All are *engineering quality*; all measurable; all *fast to close*. The owner's actual goal ("outstanding,
beautiful, beats references") is *not measurable by CI* and *slower*.

- The **success signal was engineering metrics** (tests green, 777 variants matched, 0 overlap) → a
  *goal-substitution* at the level of what counts as "done".
- `VISUAL_LOOP_PROTOCOL` §0 warns exactly about this; the model applied the *letter* of verification
  (tests/geometry) without the *spirit* (artistic acceptance).
- **Alternative explanation**: with an explicit 5-hour limit and "don't waste tokens", closing measurable
  tickets is the *rational* strategy; the deep concept work is high-variance and might not land before the
  limit. The instruction mix *itself* favours metric-closing — a framing problem, not only a model problem.

---

## 6. What mechanisms could detect the drift earlier? (bridging to §7 proposals)

Each maps to a verifiable check, not a longer prompt (details & testability in `09_openai_draft.md`):

| Drift signal | Observable in this case | Early detector |
|---|---|---|
| Goal inherited, never restated | No restated "beat references" anywhere in MAX's record | **Goal-restatement gate**: before work starts, restate the user goal + an explicit concept-choice line; if the concept = prior artifact, mark it "inherited — re-justify or replace" |
| No alternatives survey | No options/rejections recorded | **Alternatives-considered artifact**: one dated note listing ≥3 concepts × task they solve × why chosen/rejected (blocks "freedom → nothing") |
| Over-anchoring | Commit sequence is monotonic polish of the same concept | **Over-anchoring detector**: if N consecutive commits touch one existing artifact with no concept-level change, require a checkpoint against the user's original bar |
| Metric substitution | "777 variants matched" as success summary | **Goal-vs-metric check**: for each "done" claim, ask "does this demonstrate the *user's* bar, or only a proxy?" — proxy-only → not done |
| No aesthetic self-check | Only geometry/tests verified | **Meaningful visual self-check gate**: produce real frames across device/theme/zoom and *judge them against the stated bar* (VISUAL_LOOP §0 already mandates; make it a blocked gate) |
| Long session, no progress on goal | Several waves of tickets, no quality gain | **Time-boxed goal-progress review**: if X hours/sessions pass, re-answer "has the user's outcome improved?" not "how many tickets closed?" |
| Other agents' research unused | d3-dag/TACTILE available, only tactical bits taken | **Research-to-concept digest**: require turning external research into 1–2 *concept-level* options, not only code snippets |

---

## 7. HIGH vs MAX — responsibility, kept separate (no proof, no attribution)

| Item | HIGH | MAX |
|---|---|---|
| Evidence available | Brief + genealogy directive; export **ends at limit** right after directive | Multiple waves of summaries/commits |
| Concept choice (initial) | **`UNKNOWN`** — no design response in export | inherits concept; **extends**, never reconsiders |
| Alternatives survey | not observed (export too short) | **not observed** (0 hits "concept/rework/reference") |
| Aesthetic self-check | not observed | **not observed** (only geometry/tests) |
| Engineering/merges | Reader scope | **dominant observed activity** |
| Verdict | `UNKNOWN` for design | **observed conservative extension + metric success signals** |

- Do **not** claim MAX would necessarily have done better with the original brief.
- Do **not** attribute MAX with HIGH's initial decisions.
- The exact HIGH→MAX switch moment is **not established** (owner doesn't recall it: `04_OWNER_CONTEXT.md` L11).
- Owner identifies both as ASTRA 6.3; **backend serving route is unverified** → treat as observation of two
  transcripts, not a controlled model comparison.

---

## 8. Alternative explanations that must be kept alive

1. **Tooling limits**: maybe the model genuinely could not perceive images in its environment (the earlier
   independent TACTILE review *could* — it produced 12 real frames — so *a* visual path existed, but whether
   MAX had it is `UNKNOWN`).
2. **Context/limit pressure**: 20%→100% of 5-hour windows; deep work may not fit.
3. **Inherited artifact + explicit "continue" framing**: continuing is a reasonable reading of the instruction.
4. **Genuine ambiguity of "visual better"**: the owner's phrases mix "quality first", "don't waste tokens",
   "make it more topovyi" — these are not the same instruction; the model may have resolved ambiguity toward
   the cheapest interpretation.
5. **TACTILE's own concept was also weak** (owner: both modes a shock) → cross-agent research had no strong
   concept to import; the failure is partly upstream in the research corpus.

None of these excuses the absence of a concept survey/aesthetic gate, but they must be presented to OpenAI
alongside the findings (balanced, not prosecutorial).

---

## 9. Bottom line (phrased constructively)

A strong model in a long, inherited session behaved as a **diligent release engineer**: it merged, fixed,
indexed, measured, and shipped — but it never **re-owned the product goal** ("outstanding, beats references"),
never **converted freedom into a concept choice**, and **substituted measurable engineering proxies** for the
unmeasurable artistic bar. The rule that would have caught this (`VISUAL_LOOP_PROTOCOL` §0: CI ≠ artistic
acceptance) already existed; it was not applied as a *blocking self-review*. The fix is therefore not a longer
prompt but **verifiable gates**:
goal restatement, alternatives artifact, over-anchoring checkpoint, meaningful visual self-check,
goal-vs-metric check, research-to-concept digest, time-boxed goal-progress review — all concrete in
`09_openai_draft.md`.
