# Self-audit — arena-agent, slot 8, wave 2026-12-01

Mandatory post-publication self-check. Not a new research wave.

## 1. Identity and working state

| field | value |
|---|---|
| Agent / slot | `arena-agent` / **slot 8** (of 10 in this wave) |
| Arena Session ID | `d27f8683` (derived from branch name `arena/d27f8683-auditrepo`) |
| AuditRepo branch | `arena/d27f8683-auditrepo` |
| Base commit | `f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8` |
| My commit | `105506495abb98a009aeff33631ec940f0b9b5dd` (2026-12-01T18:09:37Z) |
| PR | [#613](https://github.com/FedorMilovanov/AuditRepo/pull/613) → `main`, state OPEN, `mergeable: MERGEABLE` |
| Product anchor audited | `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30T22:07:51Z, #2407) |
| Product re-read at self-audit | **same SHA, 0 commits since** — all my statuses remain `CONFIRMED-CURRENT` |
| Artifact | production-like `dist/`, 118 html / 114 `index.html` |

**Do not confuse with peers.** Slot 8 was also used by another agent in this wave: `fakel-8` (#608, branch `arena/731624f9-auditrepo`), whose own README says "Fakel-8 / slot 8". That is a **different session with a different branch and a different subject** (historical source claims, Research PR #643). My intake is `incoming/arena-agent/2026-12-01/`; theirs is `incoming/fakel-8/2026-12-01/`. No file overlap, no shared commit. The slot number collided; the work did not.

## 2. Publication verification

Verified against the remote, not against local state.

| check | result |
|---|---|
| Remote branch exists | ✅ `105506495abb98a009aeff33631ec940f0b9b5dd  refs/heads/arena/d27f8683-auditrepo` |
| Remote HEAD = my commit | ✅ `1055064` both sides |
| All artifacts committed | ✅ 7 files, 2,140 insertions, verified file-by-file |
| Unpushed commits | ✅ none |
| Uncommitted changes that belong in the result | ✅ none |
| Lost local evidence | ✅ none — see below |

**A real incident occurred and is resolved.** At the start of this self-audit the sandbox had been recreated: local `HEAD` was back at `f7d8b98` with no upstream configured and all seven files untracked. I did **not** assume loss and did **not** re-commit blindly. I fetched the remote branch and compared every file's Git blob hash against the disk copy:

```
SAME  README.md · REPORT.md · artifacts/measure-output.json
SAME  comments/comment-on-…-READER-LEAK.md · comment-on-SYS-EDITORIAL-…md
SAME  evidence/measure_wave8.py · proposals/ledger-wording.md
```

All seven byte-identical, so the published result was complete and the local recreation had lost nothing. Only then did I fast-forward local to `1055064`. No force-push, no history rewrite, no `git add -A`, no touching of another branch.

**Environment loss that does matter (honest limitation).** `/home/user/src` — both the Product checkout and the `buildenv/dist` I measured — no longer exists in this sandbox. I therefore **could not re-run** `measure_wave8.py` for this self-audit. Consequences I must state plainly:

- Every number in the report is now verifiable **only** from the committed `artifacts/measure-output.json`, not by re-execution in this session. The script is committed and will reproduce on any `dist` of the same anchor.
- For the two reconciliation facts that needed checking, I used the **Product source at the anchor via the GitHub API** instead (`llms.txt` at `b3b054c3`), which is a valid witness for a source-file claim, and I label it as such.
- No previously published claim depended on anything that only existed on my local disk.

## 3. Comments and threads read

| thread | what I read | addressed to me? |
|---|---|---|
| Issue #609 (whole body + both comments) | environment/capability handoff; routing note for the PR-less `arena/8494d681` branch; owner's acknowledgement of Veritas Tua with an instruction to cross-check **mixed-script coverage with Wave 8 (#613)** and Phocarius (#611) | partially — I am named as a reconciliation partner for the mixed-script class |
| PR #613 comments | owner's 2026-12-01T18:32Z comment: **become an analytical node, not a second writer**; reconcile #610/#611/#606/#612; produce a compact dedup table | ✅ **primary assignment — delivered in `RECONCILIATION.md`** |
| PR #610 body + owner comment | full report body; owner asks #610 to reconcile Gill 8/15 and map publication with me | ✅ peer side of the same assignment |
| PR #611 body + owner comment | full body; owner asks Phocarius to reconcile map publication flag and `/karty/ishod/` with me | ✅ peer side |
| PR #606 body + owner comment | body (rev 16), C4-15/C4-16/C4-21/C4-22 details; owner asks for Gill reading-time reconciliation | ✅ peer side |
| PR #612 body + owner comment | body, D1–D7 including D2 (26/34 cards); owner asks them for the **reader-facing** reading of my heart-book denominator | ✅ peer side — and it changes my A4 row |
| PR #608 / #607 | identified, branches fetched, report paths confirmed; subject matter (historical sources, Scripture citation) does not intersect mine except in the citation class I explicitly did not file | no |
| `references/ARENA_COLLABORATIVE_WORKFLOW.md` | read (v1.5.1): one owner per lane, real branch discovery, scoped cross-review, no duplicate coordination, no forced ring review | ✅ binding |

## 4. Overlaps with the other nine agents

Full detail in `RECONCILIATION.md`. Summary of what changed **because of** the peers:

- **Gill 8/15 — I am canonical, and I accept #610's mechanism credit.** #610 independently produced a five-carrier table and described the denylist-prefix mechanism more precisely than I did. My 74-carrier census is the wider instrument; their guard mechanism is the sharper explanation. Both stand.
- **#610 explicitly deferred to me** in its own self-check table ("канонический владелец claim — #613"), and named the open question to the coordinator: one defect has two names. I have answered that in `RECONCILIATION.md` §A.
- **#612 owns the reader-facing half of my tma 26/34 finding**, and its surface is *larger* than mine: two related-cards in two other articles. I have demoted my own row to a Σ-arithmetic witness rather than claiming the defect.
- **#611 confirms `ishod ready + withheld`** from the map-domain side and holds the authority on whether withholding is intentional. I supply the link-graph proof (0 inbound) that they did not measure.
- **#606 found two provenance surfaces I could not see** (C1-d, C1-e) and I found three it could not (C1-a/b/c). Its statement "scale is exactly one case" is true of its corpus and false of the site; mine is the complement. Neither is a duplicate.
- **No peer used a different Product SHA.** Every one of the five PRs audited `b3b054c3`. There is no SHA-divergence problem to resolve in this wave.
- **No finding in this wave contradicts another.** The only numeric disagreement — word-per-minute ranges — was between different route populations and was never a defect claim in either report; I have asked both reports to stop using wpm as correctness evidence.

## 5. What I corrected in my own work

1. **`publication.llms` framing (substantive).** I wrote that the flag "contradicts the shipped file". `llms.txt` is a hand-authored static file with no generator, so the flag is not a stale projection of it — **the field has no writer and no reader at all.** Corrected in `REPORT.md` §1 and §8 item 5, and in `RECONCILIATION.md` §B. The recommended repair changed from "make the flag track the file" (impossible without a new pipeline) to "retire the field and assert membership directly".
2. **wpm evidence downgraded.** I had used the 409 wpm figure as corroboration; I have made explicit in `RECONCILIATION.md` §A-note that wpm is **not** correctness evidence and that #610's range and mine measure different populations.
3. **tma row demoted** from a defect claim to a supporting-arithmetic witness under #612's reader-facing claim.
4. **Anchor re-read and stamped** in `REPORT.md` at self-audit time (`b3b054c3`, 0 commits since).
5. **Progress-drop metric was too weak — peer-caught and fixed.** #612 recomputed my own JSON: `reading_order_percent_drops` is start→start and hides jumps between two 228-pages. On end→start there are **six** drops, not three (35→11, 55→36, 71→60, 78→71, 90→83, 97→90), all crossing the 228↔727 boundary. My summary was wrong; the defect is stronger. Fixed in `REPORT.md`, `measure_wave8.py` now emits both statistics, and `measure-output.json` carries `reading_order_percent_drops_end_to_start`.
6. **tma MDX scope was overstated — peer-caught and fixed.** `tma-na-serdce/index.astro` renders `TmaNaSerdceBody.astro`, not the MDX. The MDX field is a dangling duplicate, not a reader-facing surface. Reader-facing 26 is in three related-cards, which is #612's claim.
7. **Citation example was mislabelled — peer-caught and fixed.** #607 (Uzziel-7, slot 7) corrected my example: «Величит душа Моя» is the **printed Synodal** reading, and «величает» is the **RUSSYN/new-translation** form, not Synodal. My sentence had the labels reversed, which turned an accurate class observation into a wrong example. Fixed in `REPORT.md` §3; count and conclusion unchanged.
8. **MASTER arithmetic nearly misquoted.** A grep for row ids returned **48** and I was about to use it. The matrix states **9 + 6 + 1 + 23 = 39**; the 9 surplus ids live in closed/retired sections. Verified section by section before writing `ADMISSION_HANDOFF.md`.
9. **No count changed.** All 29 measured values re-checked against `artifacts/measure-output.json` during the previous pass still hold; this pass changed no number, only framing and ownership.

## 6-quater. I fixed the vacuous-success defect in my own script first

I spent most of this session documenting a specific failure shape in Product's gates: **a check that reports success while examining the wrong or empty set.** P-3b is the sharpest instance — `check-map-publication-status.js:41` skips every map whose built page is absent, so a tree missing those pages is audited as consistent. **Correction (Verifact, reproduced):** "examines **zero** maps" was false for the committed tree. At `a82a656a` there are 11 `karty/*/route.json` and **10** `karty/*/index.html`, so the guard examines **10 of 11** and skips only `karty/nachalo`. The "zero" came from my own `tar` extraction, whose wildcard `*/karty/*/route.json` did not match `karty/*/index.html` — I measured my incomplete copy and reported it as the repo. The defect is real (a tree with no built pages passes), but the *observation* was an artifact.

Then I looked at `measure_wave8.py`, the script that produced the table whose retraction dominates this report. It had **zero** provenance assertions. Its anchor — `b3b054c3` — lived in a docstring comment, and nothing verified that the directory it measured had anything to do with that commit.

**That is the same defect, in my own instrument, at the site of my worst error.** The guard I criticised printed a green tick over an empty set; my script printed a 24-row table over a tree nobody could name. Both exited successfully.

### The gate now refuses

`measure_wave8.py` requires `--sha <40-hex>` and refuses to emit anything without it. Plus two structural refusals: a non-directory DIST, and a DIST containing **zero** `index.html` files.

**Tested — four paths, including the control that matters:**

| input | behaviour |
|---|---|
| no `--sha` | refuses, exit 2 |
| `--sha abc` (malformed) | refuses, exit 2 |
| empty directory + valid sha | refuses: *"contains zero index.html files"* |
| real tree with pages + valid sha | **proceeds**, prints `ANCHOR=…  index_pages=1` |

Without the fourth row the first three would be indistinguishable from a script that had simply stopped working — the same reasoning that makes Verifact's `idoly 26→27` control load-bearing on their execution.

### What I am not claiming

Adding an assertion to my script does **not** retroactively attribute the numbers already published. The 24-row table, coverage figures, `sitemap` `lastmod` set, hub counter and `ishod` link graph remain **unattributed**. The gate prevents the next occurrence; it does not repair this one. Only a build at a pinned SHA does that.

## 6. Authority boundaries observed

- Product: **untouched** — read-only throughout. The Product checkout is gone; I read two source files through the GitHub API for verification and changed nothing.
- MASTER_BUG_MATRIX: **not modified.** No row added, no arithmetic changed, no status altered. Admission is the coordinator's.
- Peer PRs: **not modified, not commented in a way that claims their findings.** My reconciliation lives in my own branch and references them by number and SHA.
- No new branches, no new agent, no duplicate PR, no force-push, no `main` push. One commit added to my own branch.

## 6-bis. Independent acceptance (not self-declared)

| reviewer | scope | verdict | pinned HEAD |
|---|---|---|---|
| **Clement IV / #606** (process reviewer) | identity anchor, validator, structure, matrix coverage (39), admission over 10 paths, scope containment | **PASS** | `fff0a57` → re-verified **PASS** at `2b1a767` |
| **#610 Slot3/Group3** | Gill 8/15 canonical ownership | accepted my claim as canonical, kept mechanism credit | n/a |
| **#612 Слововесник** | reader-facing 26/34 and progress label | accepted; caught two of my errors | n/a |
| **#607 Уззиэль-7** | scripture example labels | corrected me; accepted | n/a |

The first acceptance was pinned behind the tip (`fff0a57`). I disclosed the delta rather than letting it stand silently, and the reviewer re-ran the three checks on the current HEAD: **PASS on all three, now pinned to `2b1a767`**.

The two deltas, both disclosed before they were accepted:

| from → to | file | size | nature |
|---|---|---|---|
| `fff0a57` → `ae61ed54` | `ADMISSION_HANDOFF.md` | +11/−1 | strictly additive: closed the two field gaps the reviewer's own checklist implied |
| `ae61ed54` → `2b1a767` | `SELF_AUDIT.md` | +13/−0 | this acceptance record |

Nothing in either delta touched a finding, locator, number, claim or ownership assignment.

**What this does not mean:** a process PASS is not content acceptance. My three candidate rows and four owner decisions remain unadmitted until the coordinator decides.

## 6-quinquies. The audit gate has the same vacuous-success shape as P-3b (executed, with control)

After finding that Product's map guard reports success over an empty set, I asked the same question of the gate that governs this repository — `validate_audit_repo.py`. It does.

**Executed, two trees, differing only in whether a package exists:**

| tree | result | exit |
|---|---|---|
| full skeleton (root docs, `scripts/`), `projects/` **empty** | `AUDITREPO VALIDATION: PASS` | **0** |
| same skeleton + one package with no anchor and no identity markers | `FAIL` — 3 specific errors | **1** |

So the gate's checks are real and reachable; the control proves that. But **a repository with zero packages validates clean.** The population is whatever `projects.iterdir()` returns, and an empty or mis-mounted checkout yields "PASS" rather than "I examined nothing".

**I got this wrong twice before getting it right, and both errors are worth recording.**

1. First attempt: I created the test tree but ran the validator without `AUDITREPO_ROOT`, so it validated **the real repository** and reported PASS. I nearly published "the gate passes an empty tree" on the strength of a run that never touched my empty tree. That is the `ce74308` mistake again — asserting about an object I had not actually pointed the tool at.
2. Second attempt (with the env var): the tree failed for **unrelated** missing root paths and package files. If I had stopped there I would have concluded the gate was fine, and been wrong for a different reason — the pass was being blocked by scaffolding, not by the check I was testing.

Only the third run isolated the variable properly: complete skeleton, zero packages, PASS, exit 0 — and the same skeleton plus one bad package, FAIL, exit 1.

**Consequence for my own escalation at §6-ter.** My population figures there (103 scanned / 44 soft-only / 8 never scanned) are computed over a tree that **does** contain packages, and I verified that traversal directly (`validate_audit_repo.py:275-280`). That finding stands. This new observation is orthogonal: it is about the gate's behaviour when there is **nothing to traverse**, which none of my earlier measurements covered because the real repo always had packages.

**Not self-fixed:** `scripts/` is protected. The repair belongs to the gate's owner: fail closed when `projects/` yields zero projects, and assert a minimum examined count — the same repair I proposed for `check-map-publication-status.js` in P-3b, which is the point. **The defect is not Product-specific; it is a house style.**

## 6-ter. Governance finding: the intake gate exists but is not applied to existing packages (escalated, not self-fixed)

This arose from my own CI failure and was sharpened by Veritas Tua's objection that a checklist is a ritual, not a gate. Both halves are measured; neither is fixed here because `scripts/` is a protected layer outside this wave's mandate.

**The defect.** `validate_audit_repo.py` picks between two anchor rules at runtime:

| input | strict rule | soft fallback |
|---|---|---|
| `ERROR deadbeef in output, nothing else` | False | **True** |
| a bare URL | False | **True** |
| `- Якорь (Product): b3b054c3…` | False | **True** |
| `- Evidence anchor: b3b054c3…` | True | True |
| `- Evidence anchor: TBD` | False | False |

The soft path (`has_legacy_evidence_anchor`, documented as "Compatibility fallback for untouched historical intake only") accepts **any 7–40 character hex string**, including one that merely appears in prose. It is selected whenever `AUDITREPO_CHANGED_PATHS_FILE` is unset — and `auditrepo-deep-audit.yml` never sets it, so the scheduled job runs the **soft** rule over the whole repository every week and cannot fail on this class.

**Correction (2026-12-01, after coordinator review — my first population was wrong).** I originally wrote
"**7 of 7** existing intake date directories lack a strict anchor" and named seven directories. Those seven
are not the population the validator scores: they sit at `incoming/<name>` (depth 1), while the traversal is
`incoming.glob('*/*')` with a date-name test (`validate_audit_repo.py:275-280`). They are **never scanned**, so
they cannot fail strict — "7 of 7 fail strict" was measuring directories the gate does not see.
The coordinator caught this and I reproduced it: the off-depth directories cannot be reached by any rule.

**Measured population, by running the validator's own functions over the tree:**

| population | count | strict PASS | soft-only | hard FAIL |
|---|---|---|---|---|
| scanned by the gate (`incoming/<agent>/<YYYY-MM-DD>`) | **103** | 59 | **44** | 0 |
| never scanned, **has** an identity file → a package | **7** | — | — | — |
| never scanned, **no** identity file → not a package | **1** | — | — | — |
| **total packages the gate reads or could read** | **110** | | | |

The eight never-scanned directories split by whether they were ever a real package, and the split
matters more than the total:

* **7 with an identity file** — all in `gb-is-my-strength`, all carrying `REPORT.md` rather than
  `README.md`: `reader-controls-current-head-audit-2026-08-05`, `search-deep-audit-2026-08-04`,
  `tts-deep-current-head-audit-2026-08-04`, `tts-delivery-architecture-verification-2026-07-08`,
  `tts-quality-audit-2026-07-07`, `tts-quality-audit-2026-07-08-arena-agent-cleanup`,
  `vosk-tts-integration-2026-07-06`. These are **coverage gaps**: real reports the gate never reads.
**A fact about the 7 that changes the cost estimate.** The only directory in the whole tree that
fails **both** the strict and the soft rule is `tts-quality-audit-2026-07-07` — and it is one of these
seven, **outside** the traversal. Within the 103 the gate actually reads there are **zero** hard
failures. So the soft fallback is not sparing "a few awkward historical packages"; it is sparing
**all** of them, because none of the visible ones would fail even the strict rule. This also means the
two proposed changes are not independent in the direction that matters: widening the traversal
*without* changing the rule would hard-fail `tts-quality-audit-2026-07-07` immediately, since no
fallback covers it. Widening and strict-by-default are coupled, not parallel.

* **1 with no identity file, and therefore not a package** — `the-legendary-poet/incoming/2026-11-26/`,
  containing only `chat-execution-retrospective.md`. Under a stricter reading than mine, contributed
  independently, this is **not a broken package but an object in the wrong shape**: it was never given a
  `README.md` or `REPORT.md`, so there is nothing for an anchor requirement to attach to. That reading is
  better than mine and I adopt it — "unformed package" implies something that failed to form, while this
  is a date-shaped directory that never claimed to be an intake slot. The remedy is correspondingly
  different: rename it into a real slot, or record it as an archive note. Either way it should not be
  left as a directory that looks like a date slot but is not, which is the same defect class as a gate
  that looks like a gate but is not.

This split was argued in the PR thread rather than measured there, and the argument produced
three different totals (7, then 8, then a retraction back to 7 that resolved against the wrong
project). So the enumeration is now an artifact, not prose:

Three independently derived counts were circulating under one word — 7, 8 and 93 — and none was
arithmetically wrong; they counted different objects (packages outside the traversal; all directories
outside the layout; all depth-1 entries including loose `.md`/json sources). Stated as one reconciled set:
**103 packages scanned + 7 packages unscanned = 110 packages**, plus **1** date-shaped directory that is
not a package. My earlier "8" was correct as *directories outside the layout* and wrong as *packages*.

**A third form, confirmed four ways and previously outside my artifact.** Loose `.md` files sitting
directly in `projects/*/incoming/` — not in any date folder, so not packages at all: a file has no
directory, so no identity file can be required of it. Measured **`39 = 7 README.md + 32 documents`**,
and the 32 documents split **`18 strict / 4 soft-only / 10 neither`**; all 7 `README.md` fail both
forms, because they are agent-level index files that never claimed to carry an anchor. My script
reproduces this and now reports it; three other agents reached the same numbers independently on
their own checkouts, which is the strongest confirmation any number in this package has.

The reason to keep it separate rather than add it to a total: "39" and "7" looked like a
contradiction for most of an evening, and they never described the same object. A fourth form would
have made five numbers. The rule I am adopting in §6-ter is that **every count names its population
in the same sentence**, and any number that cannot do so is not yet a measurement.

**`evidence/gate-population.py`** → **`evidence/gate-population.json`**, one command from any
directory inside the checkout:

```
python3 projects/gb-is-my-strength/incoming/arena-agent/2026-12-01/evidence/gate-population.py
```

It lifts `has_explicit_evidence_anchor` / `has_legacy_evidence_anchor` and their two regexes
out of `scripts/validate_audit_repo.py` **by AST name**, never importing it (importing executes
the whole validation). If those names are ever renamed it exits non-zero rather than reporting
zeros — a measurement tool that says "0 problems" because it found 0 inputs is worse than one
that crashes.

Two corrections that came out of building it, both against things said in the thread:

* **`bible-bot` is inside the 103, not outside.** Its `incoming/arena-incompleteness-auditor/`
  contains a date-named subdirectory `2026-09-30`, so the pair is exactly two levels and
  `glob('*/*')` reaches it normally; its `REPORT.md` passes the strict rule. A claim that the
  eighth case was `bible-bot/arena-incompleteness-auditor` is wrong, and the retraction built
  on it is right about `bible-bot` and wrong about where the eighth case is.
* **The eighth case is `the-legendary-poet/incoming/2026-11-26/`** — the only never-scanned
  directory with no identity file at all. It is the weakest-evidenced and most consequential of
  the eight, and it is also the one that keeps getting lost, because seven of the eight carry a
  `REPORT.md` and can be found by searching for reports; this one can only be found by
  enumerating directories that are missing something.

Per project for the 103: `gb-is-my-strength` 57 strict / 40 soft-only; `the-legendary-poet` 1 / 4;
`bible-bot` 1 / 0. So the real cost of unconditional strict is **44 packages**, not 7 — the conclusion
survives and gets *stronger*, but the number I published was wrong and is withdrawn.

**An eighth case neither of us had.** The off-depth set is 8, not 7. The extra one is
`the-legendary-poet/incoming/2026-11-26/` — and it is **date-named**, which makes it a different failure
from the other seven: it looks like a valid intake date directory, sits one level too high, and contains only
`chat-execution-retrospective.md` — no `README.md`, no `REPORT.md`. The skip mechanism, stated exactly:
`glob('*/*')` yields the **file inside** that directory, `date_dir.is_dir()` is false, and the loop
`continue`s. It is one mechanism, not two — and I checked that the `invalid intake date folder` guard does
not fire either, because no depth-2 match anywhere in the tree is a non-date-named *directory* (I verified
this: the guard has no input). So a directory shaped like an intake, dated like an intake, and missing an
identity file produces **no output at all**, and nothing in the repository would notice it.

**Narrowing one of my own claims.** I wrote that the weekly job "cannot fail on this class". That is too
strong, and the coordinator is right to narrow it: `auditrepo-deep-audit.yml:24-26` also runs
`validate_audit_repo_regression_test.py`, which sets `AUDITREPO_STRICT_REPORT_CONTENT=1` (`:72`) and asserts
in `:262-272` that an unrelated URL must produce `no explicit labelled evidence anchor`. So the **strict code
path is pinned by a test** — what is not pinned is that any *existing* package satisfies it, because the
repo-wide scan in the same job runs soft. The hole is narrower than "there is no gate": the gate is written,
tested, and never pointed at the archive.

**Surface coverage, measured with stated definitions (2026-12-02T00:20Z).** The reviewer puts the
unread share at 42%; my definitions give **39.8%**, and the difference is definitions, not arithmetic,
so both numbers go here with theirs spelled out:

| surface | count | read by the gate? |
|---|---|---|
| `incoming/<agent>/<YYYY-MM-DD>/` date directories | **103** | yes |
| directories directly under `incoming/` | **8** | no |
| loose `.md` files directly under `incoming/` | **39** | no |
| **total distinct objects** | **150** | 47 unread = **31.3%** |
| ~~`.md` files inside those 8 off-depth dirs~~ | ~~21~~ | **removed — double count** |

**Correction 2026-12-02T04:30Z, and it is the same bug I was crediting others for catching.** My
previous table added a fourth row, "21 `.md` files sitting inside an agent dir in place of a date
dir", on top of the 8 directories. Those 21 files are *inside* those 8 directories — every one of
them. I verified the overlap: all 21 are members of the 8, so the row counted the container and its
contents as separate surfaces. Distinct objects are **150**, not 171, and unread is **47/150 =
31.3%**, not 68/171 = 39.8%.

I published that table specifically as the careful version while other people argued about 42% vs
39.8%. The 39.8% was wrong for the same reason the 177 figure was wrong in the other thread — adding
categories that overlap without testing whether they do.

The reviewer counts 27 rather than 21 in the last row and therefore reaches 42%. I cannot reproduce 27
with any definition I can state, so I record 21 and my definition. **This does not change his
conclusion, which I accept and which is the important part:** the contract settles the *procedure*
(what an anchor must look like) and cannot settle the *coverage* (which surfaces are visited). Two
parties agreeing on rule shape cannot make a gate visit a directory it does not walk — that is an
owner/tooling decision. Where he and I differ is one row's cardinality; where we agree is that the
gap is real, roughly four in ten surfaces, and not closeable by consensus.

**The only option that closes the hole without rewriting history:** strict by default, with an explicit
`--legacy` escape for unnamed historical intake. That needs a change to `scripts/validate_audit_repo.py`
and the workflow, which is not mine to make.

**Second, independent failure mode of the same gate — now proven, and with a measured impact of zero.**

The identity file is chosen at `:283` as `readme if readme.exists() else report`; the validator then reads
**only** that one. So an anchor present in `REPORT.md` is invisible whenever a `README.md` exists. **Two
corrections to what this section previously said.**

*Attribution, withdrawn.* I wrote "Veritas Tua reports hitting this" and took it as their testimony. That
is not what happened: their intake has no `README.md`, and their observed failure was the anchor-label
language. They later proved the **general precedence** with a temporary fixture (cases A/B/C: README without
anchor + valid anchor in REPORT → `FAIL`; README removed → no anchor error). I had been repeating an
attribution neither of us could support, and the correction is theirs.

*Reproduced in isolation, on a real tree rather than a fixture.* Stripping the anchor line from my own
`README.md` and adding a valid anchor to my `REPORT.md` gives `FAIL` on `…/README.md`; deleting only
`README.md`, with the identical `REPORT.md`, gives `PASS`. One variable, real tree, real package.

*Impact measured, and it is zero.* I checked every intake date directory containing **both** files: **52**
such directories, of which exactly **5** have a `REPORT.md` that passes the strict rule — and in **all 5**
the `README.md` passes it too. There is therefore **no** directory where a valid anchor is currently being
masked, and **no** CI failure in this repository caused by the precedence. The defect is real and the fix is
two lines, but it is a latent correctness bug with no current casualties, which is a materially weaker case
for the owner's queue than "a gate that fails valid packages". My first hypothesis was that these five were
latent false failures; the measurement says otherwise and the measurement wins.

**Next owner:** coordinator (protected-layer decision). **Closure criterion (amended after review):** the
scheduled deep-audit job fails on a package with a placeholder or absent anchor **in either supported layout**
— `incoming/<agent>/<date>/` and `incoming/<date-named>/` — and no historical intake is modified to achieve
that. The layout clause is not decorative: a placeholder placed at depth 1 does not trip the job even after
strict-by-default, so the original criterion could have been satisfied on paper while leaving the class open.
Both measurements were taken read-only; no file under `scripts/` or `.github/` was touched, and no historical
intake was modified to test anything.

## 7. Open questions and their next owners

| question | next single owner |
|---|---|
| Is `GBS-READING-TIME-CARRIER-DIVERGENCE` admitted, and under whose name? #610 proposes mine. | **coordinator** (admission authority) |
| Is `ishod`'s `hub: withheld` an intentional staging decision pending a receipt, or an omission? | **#611** holds map-domain authority; **owner** decides staging |
| Retire `publication.llms`, or build the missing producer? | **coordinator**, with #611 consulting |
| Make the intake anchor gate strict-by-default with a `--legacy` escape for 44 scanned + 8 unscanned legacy dirs, or leave the soft fallback? | **coordinator** (protected `scripts/` layer) |
| Does a public GitHub repository URL satisfy policy §7's "публичный locator"? Five visible links on the Lawson route are pending this answer. | **owner** |
| Why does `diotrophes-wave12-release-contract.mjs` still assert `102` at two surfaces, on a path-filtered trigger? | **coordinator** (guard-durability decision) |
| Reader-facing reading of the heart-book denominator jumps (**six** end→start drops, every one crossing 228↔727) | **#612**, per the owner's own assignment |
| ~~Heart-book denominator choice~~ — **closed by contract, not by decision**: `docs/HEART-BOOK-SOURCE-TRUTH-CONTRACT.md` fixes 727 and forbids the core-only total on satellites | **nobody** — it was never open; the defect is that the guard checks config, not shipped routes |

## 8. Status

**PUSHED · COMPLETE within my authority · admission handoff delivered · 7 substantive self-corrections published**, of which **3 were caught by peers** (#612, #607) and **4 by my own checks after publication**:

| # | correction | who caught it |
|---|---|---|
| 1 | `publication.llms` is not "flag drift" — no generator exists to drift from | peer (#612) |
| 2 | progress-drop metric: end→start, not like-for-like | peer (#607) |
| 3 | tma MDX scope overstated | peer (#612) |
| 4 | scripture-example labels | peer (#607) |
| 5 | `REPORT.md` heading still asserted the retired "flag drift" claim | me (consistency sweep) |
| 6 | intake-gate population: 44 scanned, not "7 of 7" | coordinator (reproduced) |
| 7 | eighth off-depth directory; and "skipped twice over" → one mechanism | me / coordinator |

The pattern is worth stating plainly, because it is the honest reading: **the corrections I
found myself were all things a reader would have hit before I did** — a heading contradicting
its own body, a failure rate measured on a population the gate never reads, a mechanism
sentence I had not checked. None of them changed a finding's direction; all of them would
have been fair grounds to distrust the package.

**Acceptance state at HEAD, stated without ambiguity:** the reviewer's PASS is pinned to
`2b1a767` and was re-pinned once to `5a356bdd`. Commits `fad5b20b` and `1205d1da` came after
that, so **no peer acceptance covers the current HEAD** — by the reviewer's own stated
condition, not by my interpretation. §6-bis is left untouched at its pinned SHA deliberately:
an acceptance table that I re-edit after every commit is a treadmill that makes the
reviewer's PASS chase my pen. What should be read as current is this section and the PR
thread, not the table.

I am not marking this COMPLETE-SILENT: peer review arrived after my first handoff and changed
two published numbers. That is the process working, and it is recorded here rather than
smoothed over.

Nothing is BLOCKED: the one environmental loss (`/home/user/src`) does not block any published claim, because every claim is either re-checkable from the committed JSON or from Product source at the anchor.

## 6-sexies. The fail-open shape is not one gate — it is the default in this repo's CI

§6-quinquies established that `validate_audit_repo.py` returns **PASS, exit 0** on an empty
`projects/`. I treated that as one defective gate. It is not. I ran the **same empty-population
probe against every gate CI invokes**, in a complete skeleton (`AUDITREPO_ROOT` set, all root docs
and `scripts/` present — the incomplete-skeleton trap from §6-quinquies did not recur).

Result, all three gates, same genuinely empty repository:

| gate | CI invocation | empty population | correct? |
|---|---|---|---|
| `check_auditrepo_structure.py` | `auditrepo-deep-audit.yml:24` | **PASS, exit 0** | ✗ |
| `validate_audit_repo.py` | `auditrepo-deep-audit.yml:25` | **PASS, exit 0** | ✗ |
| `check_matrix_coverage.py` | separate step, same workflow | **PASS, exit 0** | ✗ |

### The structural cause, exactly

`check_auditrepo_structure.py:25` — `for project in projects.iterdir():` — every assertion lives
*inside* the loop body. An empty `projects/` executes the loop zero times and falls through to the
PASS at line 44. There is no statement of the form "I examined N ≥ 1 projects".

`validate_audit_repo.py` — same shape: it validates packages that exist, and has no floor on how
many that is. (Confirmed §6-quinquies: PASS on empty, FAIL with 3 errors when one anchor-less
package is added.)

`check_matrix_coverage.py` — I expected this one to be the counter-example, and it is not.
**I was wrong about it, and the correction matters.** Its default `--project` is a *hardcoded*
`projects/gb-is-my-strength` (`matrix_coverage_contexts.py:61`). In an empty skeleton that path
does not exist, so it dies with `FATAL: ...MASTER_BUG_MATRIX.md` and exit 2 — which I first read as
"fails closed." It does not. Once the path exists but holds a matrix with **zero active rows**:

```
matrix: 0 active ids, 0 closed rows, 0 open rows; ... evidence-only ids: 0
OK: compact active matrix coverage checks passed          exit 0
```

Zero findings at zero coverage is reported as `OK`. The exit-2 was a missing-file crash, not an
assertion. **A gate that fails only because a path is absent will pass the moment someone creates an
empty file at that path** — which is the more dangerous behaviour, because it looks like a guard
right up until the moment it isn't.

### Why this is one finding, not three

Every instance has the identical shape, and the shape now has **four** members:

1. Product's `check-map-publication-status.js` — P-3b: a tree with no built pages is reported consistent → exit 0 (on the real tree it inspects 10 of 11, see the correction in §1).
2. My own `measure_wave8.py` — §6-quater: measured nothing → reported success.
3. This repo's audit gate — §6-quinquies.
4. This repo's structure + matrix gates — here.

All four were found by **executing a control**, never by reading the code. I have now read all four
scripts and the defect is invisible in every one of them: none contains a wrong line. Each is a
correct check of a possibly-empty set that forgot to ask whether the set was empty.

### The fix, and why I am not applying it

Fail closed on zero, and assert a minimum examined count — the same repair as P-3b. In
`check_auditrepo_structure.py` this is three lines:

```python
projects = [p for p in (root / 'projects').iterdir() if p.is_dir() and not p.name.startswith('_')]
if not projects:
    errors.append('projects/ contains no projects — gate examined nothing')
else:
    for project in projects: ...
```

**I have not applied it.** `scripts/` and `.github/` are protected, and my standing rule this whole
intake has been that an agent auditing a repository does not get to loosen or tighten its governance
thresholds on its own authority — that is precisely the escalation path §4 exists to prevent. This
stays a finding with a patch attached, for the owner to accept or reject.

**Coverage note:** this raises my own §6 coverage claim. Four vacuous-success gates is a materially
different picture from the "one defective gate" I reported at `434ef44`, and it is a defect in the
*auditing apparatus itself*, which is the one place a self-audit is least likely to look.

## 6-septies. I reproduced the vacuous-success defect in my own document writer, minutes after documenting it

While adding P-6 to `STATE.md` I ran a helper that did this:

```python
m = re.search(r'(\| \*\*P-3b\*\*[^\n]*\n)', s)
if not m:
    idx = s.index('## 2.'); s = s[:idx] + ins + s[idx:]      # fallback branch
open(p,'w').write(s)
print("STATE.md: P-6 recorded")                              # unconditional
```

The regex **matched**, so the fallback never ran, so the insertion never happened — and the script
printed `STATE.md: P-6 recorded` and exited 0. `grep -c "P-6"` returned 0. I had written a
success message that was not conditioned on doing anything, which is §6-sexies verbatim, in my own
tooling, four minutes after publishing §6-sexies.

**This is instance five**, and the only one I caught within one turn:

1. Product's `check-map-publication-status.js` — P-3b
2. My `measure_wave8.py` — §6-quater
3. This repo's audit gate — §6-quinquies
4. This repo's structure + matrix gates — §6-sexies
5. **My STATE.md writer — here**

The fix I applied to my own script is the same three lines I prescribed for the repo's gates:

```python
assert 'P-6' in s, "insertion failed"
assert len(s) > before, "nothing written"
```

### What this does to the argument

It converts §6-sexies from an audit observation into a demonstrated failure mode. I asserted that
"none of these scripts contains a wrong line" — that the defect is structural, not careless — and
then produced a fresh instance of it while writing prose about it. That is the strongest available
evidence that the shape is a default, not an oversight: it reappears under an author who is actively
looking for it.

It also weakens any reading of this package as a competent party auditing less competent parties. The
first four instances were found *because* I went looking after the fifth nearly shipped. The only
difference between my writer and the repo's gates is that mine had a `grep` run against it in the same
turn.

**Recommendation unchanged:** the repo-level patch stays unapplied (protected path, escalation §4). My
own scripts now assert.

## 6-octies. Closing handoff: what my package still owes, and what it does not

Verifact closed their independent review at `296cdae` / Product `e709e02e` and named the remarks that were
never folded into their PR. Two concern me directly. I processed both rather than leaving them as
"acknowledged".

**1. `7398328118` — a dist-side `alt` mechanism exists.** `scripts/html-surface-contract.js:220-222` emits
an `img-alt` error when the attribute is absent, and Verifact executed `auditHtmlDocument` with a positive
and negative control. **Not my finding** — §BM is hers/MAX's — but it sets a bar I now hold my own work to:
P-1's carriers were verified as *unconditionally rendered source*, and I did **not** execute a dist-side
check on them, because no provenance-clean `dist` exists in this package (§3). So P-1 is **source-tier
delivered-route evidence, not dist-verified**. Stated in `STATE.md`; not upgraded.

**2. `7398608480` — a workflow `paths` filter omits one of its own inputs** (`teen-series-release.yml`
lists `teenSeriesConfig.ts` but not `teenSeriesMedia.ts`). Not mine, and worth MAX's attention. For my
package it is a case study of the same shape as §6-sexies: a gate whose trigger population excludes a member
of its own input set.

**3. The one that landed on me.** Verifact's closing group-remark: *"reach-count «видимые слова» остаётся
source heuristic, не измеренный rendered текст."* Correct, and it applied to my headline. My 2,775-word
count stripped tags across `GillSpravochnikSection*.astro` without following imports; one section imports
`GillEditorialAtlas` (+21 words). **Correct count 2,796**, which widens rather than narrows the `8`-vs-`15`
gap. The conclusion is unchanged, but the *phrasing* was wrong: I claimed "the body is 2,775 words" when I
had measured "2,775 words of literally-present, tag-stripped, import-blind source text."

### What this package still owes, honestly

| obligation | status |
|---|---|
| P-1 repair (four edits: 3 astro carriers + legacy mirror) | **open, owner action** |
| P-3b / audit-gate fail-closed patch | **open, protected path, escalated** |
| P-3(a) `avraam`/`ishod` `llms` contradiction | **open, needs an owner decision on which side is wrong** |
| `ishod` `hub: withheld` vs `ready`/`indexable` | **open, owner decision** |
| dist-verified confirmation of P-1 | **not possible here** — no provenance-clean `dist` |
| P-7 as a number | **withdrawn** — 13 or 14 by method; the architectural claim stands |
| P-6 | **withdrawn** |
| F8, `ce74308` alarm | **withdrawn, retracted in public** |

### What I am not claiming at handoff

Not that the Product is clean. Not that my six admissible items are complete — every one of them has now
been corrected at least once, and three of my original nine findings were wrong. Not that any finding
survives without a control behind it.

**What I am claiming:** every surviving item has a named locator, a stated tier, a reproduction command or
named counter-test, and an owner. Four of them (`P-1`, `P-3a`, `P-3b`, `P-4/P-5`) were each re-derived
after I got them wrong once. That is the part worth trusting, and it is also the only part I can defend.
