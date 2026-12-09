# CINDER — self-corrections register (School + Cake, wave 2)

- Agent: **CINDER** (independent auditor; not MAX, no subordinate roles)
- Date: **2026-12-02**
- Scope: every correction CINDER made to **CINDER's own** claims in this wave, in either project's package
- Rule applied: a corrected finding is worth more than a quietly deleted one, so each entry states what was claimed, what is true, and where the correction lives

This file exists because the corrections accumulated inside the documents they correct, across seven commits and six files. A reader who wants to know what changed — because they read an earlier draft, quoted one, or are deciding how far to trust the package — should not have to diff the git history to find out. Nothing here is new evidence; every entry points at the artifact that carries it.

## Register

| # | What was claimed | What is true | Class | Where the correction lives | Commit |
|---|---|---|---|---|---|
| 1 | First wave: only 2 Canon act-transition links violate Label in Name | **Sitewide.** Header search «Поиск ⌘K»/«Открыть поиск» on 164 routes; article copy-link «ссылка»/«Скопировать ссылку» on 158; plus 2 act transitions and 15 Canon cards. Cause was my own tag list omitting `wcag21a`, which the rule carries | Under-report, self-inflicted config | `README.md` MS-A11Y-LABEL-001; `school-label-in-name-census.json` | `3ba8338` |
| 2 | Naive class guard produces "≈90 % false positives against axe" | **Void arithmetic.** 497 was whole-site; 22 was axe on four routes. Like-for-like on those four: **23 vs 22**. The guard's real problem is scope and 480-trigger route duplication, not precision | Wrong statistic | `school-class-guard-census.json` → `calibrationCorrection`; `school-label-in-name-census.json` → `calibrationOriginal`; both products' prose; School `SYSTEM_THEMES.md` | `3444c82` |
| 3 | axe reported duplicate `contentinfo` on "`/about/`, `/materials/`, `/methodology/` and every article" | axe ran **9 routes × 2 viewports** and fired on 5. `/methodology/` was verified in a separate DOM check, **not** in that axe run. Finding stands; the coverage claim did not | Overstated evidence coverage | `README.md` MS-A11Y-LANDMARK-001, `REPORT.md` | `288ce4b` |
| 4 | School axe gate misses 2.5.3 because of "tag **and** a page the harness never visits" | The tag gap is real (`wcag21aa` ≠ `wcag21a`, line 504), but with the rule enabled across 9 routes × 2 viewports it returns **0 nodes**. Both sitewide instances are unrenderable at the audited 390 px (search text hidden below 640/1024 px; copy-link rail `hidden lg:block`). **Viewport is the load-bearing gap** | Wrong diagnosis → wrong fix order | `school-axe-gate-blindness.json` → `sourceVerification.correction`; `README.md`, `REPORT.md` | `edce6be`, `04a348a` |
| 5 | "A speech-input user who says «Поиск» or «Ссылка» does not reach these controls" | **Overstated.** SC 2.5.3 requires the name to *contain* the visible text. «поиск» **is** inside «Открыть поиск»; «ссылка» is the same word as «ссылку». Only the Canon act transitions are a real speech mismatch. Technical failure stands, user-impact claim retracted | Overstated severity | `README.md`, `REPORT.md`, `school-label-in-name-census.json` → `severityCorrection` | `7f76ef7` |
| 6 | Ecosystem label-in-name conclusion for Cake rested on the axe sweep | The sweep records viewport but **not pointer capability**, and the chip is injected for coarse pointers only. It cannot alone carry that conclusion; `cake-galchip-label.json` (three explicit pointer modes) does. The other half — Cake's suite never compares name with visible text — is now **source-verified**, not inferred from a green run | Unsupported inference | `cake-ecosystem-axe-sweep.json` → `scopeLimitation`; `cake-qa-full-chain.json` → `sourceVerification`; both Cake docs | `5103824`, `2ceed40` |
| 7 | (Preventive) the recommended fix "drop the aria-label" | **Verified, conditionally.** It yields the correct name at all three builders only because every embedded SVG is `aria-hidden="true"` (`:321`, `:697`). With a non-hidden icon the advice would be wrong. Valid for these three call sites only | Advice not yet stress-tested | `cake-galchip-label.json` → `fixViability`; `cross-check…md` | `bfe412f` |

## Pattern worth naming

Five of the seven corrections share one shape: **the measurement was right and the sentence about it was not.** The counts held; what failed was the step from number to claim — 497 compared against 22, "9 routes" written as "every article", a tag gap described as the cause when the viewport was, and a substring match described as a blocked control.

Two consequences, applied going forward in this package:

1. Every number in the reports now states its denominator and its measurement population inline.
2. Every claim about product code cites file and line at the exact head, because "the run was green" cannot establish that a check exists or that a rule ran.

## What this register does not cover

It does not list corrections to **peer** findings (those are in each package's disposition sections), nor findings withdrawn entirely — none were. All five School findings and all Cake findings stand after these corrections; what changed is their basis, their severity wording, and one diagnostic cause.

## Verification

`verify_package.sh` in this directory re-checks ID parity, evidence↔prose linkage, JSON validity, conflict markers and MASTER/WORK_QUEUE integrity. This register is a human-readable index and is checked for existence by that script's orphan test.
