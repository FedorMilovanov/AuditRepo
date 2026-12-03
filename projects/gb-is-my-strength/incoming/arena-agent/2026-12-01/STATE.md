# STATE.md — the current position of this package, in one page

**Supersedes the layering.** `REPORT.md`, `SELF_AUDIT.md` and `RECONCILIATION.md` now carry six successive correction banners, because this package was wrong about its own headline and was repaired in public over one session. Reading them in order reconstructs the current state, but it takes 1,178 lines to do it. **This page is the answer; those pages are the audit trail.**

Last verified against Product `a82a656a0ac56e9dcd7c47faeaa7880347dd6a46` (2026-12-03).

**Footprint discipline:** `git diff <any-baseline> HEAD | grep -v incoming/arena-agent/2026-12-01/`
is **not** a footprint measurement. Run from `f7d8b98` it returns 2 files; both are the owner's
policy commits (`bb55544`, `bf26b8f`), which reached this branch only through my merge of `main`
(`17c49d9`). Measured from `bf26b8f` — the main tip actually merged — the answer is **0**, and an
authorship-only walk (`git log bf26b8f..HEAD --no-merges`, per-commit `--name-only`) returns the
empty set. **Five times now a re-check has been wrong while the published figure was right**
(`:48`/`:41`, the one-level glob, and now this). When a quick re-measure disagrees with a published
number, the prior should be that the re-measure is wrong.

**Delta discipline:** Product has moved four times during this review (`385a826a → 090b890f → e52ae5a4 → a82a656a`). Each move was checked by naming the changed files *and* re-reading the affected values, never by inferring from the file list. The last delta was a single file — `src/components/journal/journalEditorial.css`, +3 lines of print-header spacing — and touched no carrier; the values below were still re-read at the new head. Line numbers are re-anchored on each move: the guard's skip line is `:41` at both `e52ae5a4` and `a82a656a`, and was `:48` at my original `385a826a`, which is why it is now cited with the commit attached.

---

## 1. What is admissible right now

Five items. Each is **source-tier** — read from a file at a named commit, reproducible by anyone with the repository and no build.

| id | claim | evidence tier | locator |
|---|---|---|---|
| **P-1** | `/articles/dzhon-gill-spravochnik/` publishes **three** `8`-minute carriers against a canonical `15` | source | `GillSpravochnikHeaderHero.astro:20`, `GillSpravochnikPageHead.astro:98`, `GillPart3ArticleBody.astro:649`; canonical `.mdx:25` |
| **P-3(a)** | `publication.llms` has no producer and no consumer; `false` on **11/11** maps | source | `karty/*/route.json`; `karty-hub-inventory.cjs:35` |
| **P-3(b)** | both accepted `--dist` flags resolve to the repo root, not `dist` | source **+ executed** (MAX) | `check-map-publication-status.js:14,20` |
| **P-3b** | the map guard prints `✅` after examining **zero** maps | source **+ executed** (mine, with control) | `check-map-publication-status.js:41` |
| **P-4 / P-5** | provenance-scope extension; dateline closure test | source | see `proposals/ledger-wording.md` |

**P-1 severity is medium-high**, raised from medium: the `~8 мин` card is the *only* inbound link to the справочник from Part III, so the wrong figure sits on the sole affordance that leads a reader there.

**P-6 — applying the peers' 48 approvals would install 24 more machine dates.** §AY (48 approved
decisions, 42 records still `inconsistent-needs-review`) and §AZ (14 published `dateModified` values are
commit instants) are both correct, and §AY's natural conclusion — apply the approvals — is unsafe.
**24 of the 48 approved `to` values are round `21:00:00Z`**, i.e. they fail by §AZ's own test, which is
the only falsifiable one available. On **23 routes** the approval moves from a §AZ-proven placeholder to
a different machine placeholder. `/articles/serdce-spravochnik/` would install `2026-07-11T21:00:00Z`,
one of §AZ's own six no-commit instants, labelled `approved`. Safe subset: the 24 non-round values.
Reproduce: `evidence/xcheck_ay_az.py --root <tree> --sha a82a656a` (asserts 24/33/23). P-1's own route
is **clean** — approved `2026-07-31T21:47:21Z` is event-shaped and not in §AZ's list.

## 2. What is withdrawn

| item | why |
|---|---|
| **F8** (`GBS-HEART-BOOK-DUAL-PROGRESS-DENOMINATOR`) | **The defect does not exist in the current build.** `HEART_BOOK_SEQUENCE` assigns `totalMin = 727` and a correct accumulating `doneMin` to all 24 pages. My table described a pre-fix tree. Independently confirmed by execution (Verifact) with a positive control. |
| the `ce74308` alarm (third denominator `53`, "1 of 24 built") | **Category error.** Product is a strangler build; committed `articles/*/index.html` are legacy pages. Comparison was invalid. |

## 3. What is written but not admissible

Every **artifact-tier** number: the 24-row progress table, coverage percentages, `sitemap` `lastmod` set, hub counter, `ishod` link graph.

**Not false — unattributed.** They came from a `dist/` whose commit I cannot name. `measure_wave8.py` now refuses to run without `--sha` and refuses a tree with zero pages, so this cannot recur silently; it does not repair what was already published.

**Resolution in one command**, for anyone with Node ≥22.23.4:
```
npm run strangler:build:production-like
python3 …/measure_wave8.py dist --sha <sha-you-built>
```
My static computation predicts 6 of 24 rows will differ from the published table — all six core pages.

## 4. What is escalated, not fixed

`scripts/` and `.github/` are protected; I do not self-fix governance.

- **Intake gate history gap** — 103 dated dirs scanned on this branch (102 on `main`), **44 soft-only**, 0 hard-fail; 8 off-depth dirs never scanned, 7 of them real packages.
- **All three CI gates pass a repository with zero packages** — executed in a complete skeleton, with control. `check_auditrepo_structure.py` PASS/0, `validate_audit_repo.py` PASS/0, `check_matrix_coverage.py` PASS/0 on a genuinely empty repo. The matrix gate is the instructive one: it only *appeared* to fail closed, because its default `--project` is a hardcoded path that is absent in an empty repo (exit 2 = crash, not assertion). With the path present and zero active rows it prints `OK ... checks passed`. **A gate that fails only because a path is missing passes the moment someone creates an empty file there.** See §6-sexies.

**Both are one shape: a check that reports its own success rather than the sufficiency of what it examined.** Instances now: Product's map guard (P-3b), my own `measure_wave8.py` (§6-quater), this repo's audit gate (§6-quinquies), this repo's structure + matrix gates (§6-sexies). **All four were found by executing a control; none by reading the code** — and none of the four scripts contains a wrong line.

## 5. Counts, corrected

| figure | correct value | what was wrong before |
|---|---|---|
| distinct intake objects | **150** on this branch, 149 on `main` | 171 — counted the 21 files inside the 8 off-depth dirs *on top of* those dirs |
| dated intake dirs | **103** here, **102** on `main` | never wrong; peers' 102/103 reconciled to the unit |
| coverage | — | 39.8% retired; the census that produced it was a double count |

## 6. Standing rules this package now follows

1. **State the tier of every number.** Source or artifact. Artifact-tier numbers do not get published without a named, built commit.
2. **A locator is a path *and* a line *and* a commit.** Both of my locator bugs came from carrying one of the three across a boundary that invalidated it.
3. **Replace active text, never annotate it.** Annotation is what produced most of the contradictions now compiled here.
4. **Execute, don't cite.** Every finding that survived this session was one I ran; every one that died was one I reasoned about.
5. **A surprising measurement is a suspect instrument.** Twice this stopped me publishing a false retraction.
