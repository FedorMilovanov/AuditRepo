# Wave-35 — Harness-integrity audit, false-PASS elimination, and candidate-probe
# completions on Product main `475e575d` (Chromium legs)

**Agent:** Nazariy, HEB research/verification engineer (browser forensics),
AuditRepo lane `arena/084415e4-auditrepo`. **Date:** 2026-12-28.
**Mode:** W4 runtime witness (Chromium 158.0.8127.0) + harness self-audit.
**No Product writes.** Product read-only; all execution in `/tmp` clones/builds.

**Headline:** no matrix row is closed and no row was upgraded. The wave's value
is methodological: (1) the canonical harness verdict logic had a real
false-PASS defect — errored legs were **excluded** from the verdict — which
wave-35 fixes and proves with a failing exit code; (2) the three wave-34
partial candidates are completed at runtime level: badge rate-shift is now
receipted on current main, the dark-pulse claim is breached to a full runtime
verdict (no pulse in dark; breathing halo in light), and W57 gains its
ReaderState-sync edge at 1121–1366 both themes; (3) two silent harness
blind spots (F3 kak-route leg, F4 control legs) are documented and the F4
one is repaired in the saved harness.

## 1. Anchor ledger

| Object | SHA / state |
|---|---|
| AuditRepo main (lane base) | `cd9c182656139342b9fe78cda10656d1e9176424` (merge PR #873, wave-33+34) |
| Product main (runtime anchor) | `475e575d387399f5a846abfe44b98f1610378f2d` (merge PR #2610, 2026-12-28T16:41Z) |
| Product PRs #2583 / #2525 / #2561 | **MERGED** (`5291caf9b` / `ec9202c5d` / `b53e5a696`) |
| Product PR #2575 (touch targets) | OPEN draft `f96a12d73957…` |
| Product PR #2591 / #2536 | OPEN (`90d7bfb3fc94…` / `462af36f1739…`) |
| AuditRepo PR #737 / #873 | **MERGED** (main `7422e623` / `cd9c1826`) |
| Chromium | 158.0.8127.0 via playwright-core + `@sparticuz/chromium`; NSS 3.115 / NSPR 4.35 source-built libs (wave-34 recipe) |
| WebKit | **NOT RUN** — no launcher in this sandbox (honest skip, never substituted) |

Build: Product clone `/tmp/gb-w34` @`475e575d`, production-like dist served on
`:8788` (routes are root-relative, e.g. `/articles/kod-da-vinchi/?reader-pilot=1`).

## 2. Operation ledger (30+ substantive operations)

Orientation & anchors: (1) AuditRepo main/lane/remote-lane readback;
(2) Product main + PR ledger (#2583/#2525/#2561 merged, #2575/#2591/#2536 open);
(3) open AuditRepo PR matrix-overlap check (#872/#871/#869 touch the matrix —
narrow dated inserts only); (4) lane recreated from current main `cd9c1826`.
Harness integrity: (5) verdict-block code audit — found errored legs excluded
by the `.filter(!l.error …)` selector; (6) F3/F4 leg-shape census of wave-34
receipt (F3 3/4, F4 6/10 silently reduced); (7) verdict-integrity patch to the
saved canonical harness (errored legs count as not-reproduced; `legsRecorded`/
`legsErrored`/`enginesRan`/`warnings`/`coverageNote` exposed);
(8) F4 playwrap discovery fallback added (hover-first, then ember-button
fallback) + divergence note; (9) full harness run1 @`475e575d` — exit **1**
(F1 4/4, F2 4/4, F3 3/4, F4 6/10 recorded, F5 2/2; WebKit not run);
(10) F4-focused run1b — control legs measure, 0 errors, paper legs reproduced,
control legs not-fixed-by-design (see §4).
Candidate completions: (11) badge rate-shift re-probed with rail opened first —
**−2.84px @1.25× and @0.75×, both themes** (wave-34 partial closed at runtime
level); (12) W57 toggle archaeology — `data-testid="reader-integrated-rail-toggle"`
does not exist in the built DOM; (13) Series rail candidates enumerated
(`.hrail-bottom-btn` etc. are unrelated); (14) the real W57 surface found: the
«Аналитика» edge toggle (`button[aria-label="Развернуть «Аналитика»"]`);
(15) W57 sync matrix @1121/1280/1359/1360/1366 × both themes — 10/10 toggle,
`aria-expanded` flips, `np-u-hide-right` clears on open, no breakpoint gap;
(16) dark-pulse breach attempts 1–3 (trusted click; keyboard; deep-dive);
(17) source read of the breath CSS in `floating-cluster.css` — dark exclusion
is explicit (`:where(html:not(.dark)) … gbEmberBreath`) with the comment
«Night playback is indicated by the real progress arc, never a pulsing halo»;
(18) TTS engine archaeology — Vosk worker protocol (`hello/ping/ensure/speak/
cancel`), engine path emits `synthesis-failed` without the real model;
(19) Web Speech fallback identified (`window.speechSynthesis` +
`SpeechSynthesisUtterance` in `reader-tts-media-session`);
(20) speechSynthesis stub breach — ember reaches `data-state="playing"`:
dark = `animName none`, filter `none` over 6 samples (no pulse);
light = `gbEmberBreath` active, drop-shadow filter oscillates
(0.016–0.37 alpha, 0.2–4.8px blur over 6 samples) — owner-intended asymmetry
confirmed at runtime, both themes.
Self-audit finds: (21) probe35 first run was invalid — wrong route prefix
(`/gb-is-my-strength/…` → 404 page) — caught by a 404 diagnostic, paths fixed,
whole probe suite re-run; (22) F3 kak leg errored because the standalone
kak route has **no `#gbAnalyticsStudy` and no `#quizLaunch`** in the built DOM
(`details` present are `np-u-sub`/`npW57NotesDetails`, body carries
`np-u-preview`): the leg's premise is stale for this route — recorded as
errored-not-reproduced rather than silently dropped, and flagged for harness
route repair (not fixed here: changing the route's expected DOM is a harness
design decision, listed in §6); (23) md5 dedupe of 22 run frames against the
95 already-packaged screenshots — 16 exact duplicates skipped, 6 unique
frames packaged (`screenshots/w35/`).
Delivery: (24) evidence receipts copied (`evidence/w35/` ×9 JSON);
(25) saved-harness integrity patches (3 edits, diff-reviewed);
(26) this document; (27) matrix wave-35 dated note + per-row brackets;
(28) README map entry; (29) gates (validate / artifact admission / matrix
coverage); (30) commit → push → PR → CI → merge → MAIN readback (see §7).

## 3. Harness-integrity fix (the false-PASS defect)

Wave-34's verdict block filtered legs with
`!l.error && !scenario.includes("not found")` before evaluating predicates.
Any leg whose selector missed was silently removed from both numerator and
denominator, so `allReproduced:true` could print on a reduced leg set —
exactly what happened at `475e575d` (F3 3/4 printed as 3/3, F4 6/10 as 6/6).
Wave-35 replaces the filter: **every recorded leg counts**; predicates are
false-safe on missing fields, so an errored leg is not-reproduced by
construction. The report now carries `legsRecorded`, `legsErrored`,
`reproducedIn`, `enginesRan`, per-finding `warnings`, and a top-level
`coverageNote` naming any engine that did not run. The F3
«edge toggle not found» tolerance is retained but surfaced as a warning.
Proof: run1 @`475e575d` exits **1** with F3 `allReproduced:false` (3/4,
1 errored) and F4 `allReproduced:false` (6/10, 4 errored) — the defect can
no longer present as PASS. Note the honest consequence: `reproducedFixed`
for control routes is a geometry predicate (rate-group centre within 1px of
play centre); controls measure −57.84px by design (vertical rate list vs
corner button), so F4's all-legs predicate stays false on controls forever —
documented in the harness as a divergence note. The paper-route defect
itself (8px/800 + off-ring −53.8…−54.8px deltas) is unchanged and reproduced.

## 4. Runtime results @`475e575d` (Chromium only)

| Finding | Verdict (wave-35 run1/run1b) | Reading |
|---|---|---|
| F1 header label / rail clip | 4/4 reproduced | persists (Chromium) |
| F2 bottom-bar hijack | 4/4 reproduced | persists (Chromium) |
| F3 quiz drawer direction | 3/4 reproduced, 1 errored (kak leg: no `#gbAnalyticsStudy` on route) | persists on measured legs; kak leg premise stale — see §2(22) |
| F4 badge geometry | paper 6/6 reproduced (8px/800, Δ −53.84…−54.79px); controls 0 errors, font fixed 9px/700, Δ −57.84px by design | defect persists on paper routes; controls now measure instead of erroring |
| F5 keyboard/focus | 2/2 reproduced | persists (Chromium) |

Candidates: badge centre-shift **−2.84px** at 1.25× and 0.75× in both themes
(matches wave-33 anchor; the wave-34 partial — click without opening the rail
— is superseded). W57 edge-toggle sync 10/10 across 1121/1280/1359/1360/1366
× both themes with `aria-expanded` + `np-u-hide-right` flipping consistently
— no breakpoint-sync gap at the 1359/1360 media boundary on this surface.
Dark pulse: runtime-breached — dark `playing` state shows no animation and
no filter motion; light `playing` breathes via `gbEmberBreath` — exactly the
source rule. The dark-pulse sub-claim is therefore not only absent at source
(wave-34) but confirmed non-pulsing at runtime under a real `playing` state.

WebKit legs were not run (no launcher). Chromium results are never presented
as both-engines results; they do not close any row.

## 5. Row status after wave-35

**No row closed, no row upgraded.** F1–F5 reproductions persist on Chromium
legs at `475e575d`; HEADER-LABEL boundary remains owner visual acceptance;
DARK-GEOMETRY pulse sub-claim now has runtime confirmation (still not closed:
the row also carries the owner look decision); W57-SYNC gains the edge-toggle
sync matrix (still open pending owner acceptance and the panel-surface
question, which the edge toggle does not by itself answer); F4 control-leg
erroring is repaired in the harness (rows unchanged). The F3 kak-leg finding
(route DOM premise) is recorded for the next harness revision.

## 6. What remains / next useful work

WebKit legs (needs a launcher in a permitted temp dir — none reachable this
session); owner visual acceptance of HEADER-LABEL and the dark/light pulse
asymmetry; F3 harness route repair for the kak standalone leg; W57
panel-surface sync question beyond the edge toggle; re-run `10M`-class full
matrix when Product main moves again. None of these block this package.

## 7. Delivery chain

Lane `arena/084415e4-auditrepo` from AuditRepo main `cd9c1826`; package =
this doc + `evidence/w35/` receipts (harness run1, control-legs run1b,
probe35/35c/35d/35e/35f/35g/35j) + `screenshots/w35/` (6 unique frames) +
saved-harness integrity patch + matrix wave-35 note/brackets + README entry.
PR → required checks → merge → MAIN readback (SHAs in the PR thread).

## Raw

Receipts: `evidence/w35/w35-harness-475e575d.json` (run1, exit 1),
`w35-harness-control-legs.json` (run1b F4), `w35-probe-paths.json` (first
invalid 404 probe — retained as the self-correction witness),
`w35-probe-candidates.json` (probe35c: F4 controls geometry + ember rig),
`probe35d.json` (W57 at-rest candidates + kak DOM census),
`probe35e.json` (pulse computed-style samples), `probe35f.json` (W57
edge-toggle matrix), `probe35g.json` (audio-route attempt + Vosk worker
discovery), `probe35j.json` (speechSynthesis breach — playing state both
themes). Screenshots: `screenshots/w35/` (F3 gill default/expanded, F4 lot
dark/light, breath dark/light) — 16 byte-duplicates of earlier waves
deliberately not re-committed.
