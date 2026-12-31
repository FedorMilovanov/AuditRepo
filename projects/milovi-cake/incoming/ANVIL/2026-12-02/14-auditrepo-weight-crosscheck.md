# 14 — AuditRepo weight/retention/gate: independent cross-check of PROBIT (wave 10)

**Why now.** PROBIT's wave-10 closure (#631, comment 2026-12-02) lists three AuditRepo-project
findings in its final PR summary — «150.6 MB evidence store, 842 stale intake files with no
retention rule, a gate that inspects only new blobs». Unlike the Product findings, these are
verifiable **entirely inside this sandbox**: the repository is the subject, no network, no live
host, no provider. ANVIL therefore re-derived every number from git objects with its own one-shot
census (`raw/repoweight.py`, `git ls-tree -r -l` + exact blob byte sizes) at three refs: PROBIT's
own anchor `fce630b`, current `origin/main c751b5b`, and ANVIL HEAD `0573dd7`. Full evidence:
`raw/anvil-auditrepo-weight-crosscheck.txt`; anchor-matched census output:
`raw/anvil-repo-weight-census.json`. Read-only; no file outside ANVIL's intake folder touched.

**Verdict in one line.** The substance confirms — the concentration, the single sidecar, the
oversized PNGs, the prospective-only gate and the absence of any retention rule all reproduce
exactly — but five precision defects were found, three of which change a number a synthesiser would
quote. Two of the corrections make the finding **worse**, not weaker.

## W1 — The headline weight is exact, and its unit is decimal MB

At `fce630b`: **3 261** tracked blobs (PROBIT exact) totalling **150 612 193 B** = **150.61 decimal
MB** = 143.63 MiB. PROBIT's «150.6 MB» is decimal MB. Every area and type figure reproduces exactly
under that convention (gb `incoming` 1 249 files / 70.24 dec MB; `verification` 177 / 39.23;
`archive` 647 / 12.66; `references` 74 / 9.54; milovi-cake `incoming` 16 / 6.57; `reverify` 431 /
4.84; `.png` 293 / 111.7 dec MB / 74.2 %; `.md` 2 139 / 17.7; `.zip` 3 / 6.1). Practical
consequence: anyone re-measuring in MiB gets 143.6 and must not book a 7 MB discrepancy against
PROBIT.

## W2 — Single-project concentration is understated: 84 % → **87.7 %**

«One project holds 126.9 MB of 150.6 MB (84 %)» is the sum of only the four gb areas listed in
PROBIT's own table (70.24 + 39.23 + 12.66 + 4.84 = 126.97). The whole project also holds
`prototype` 2.4, `PremiumControls` 1.4, `verified` 0.5, `references` 0.4 and eight smaller areas.
ANVIL whole-project total: **2 707 files / 132.0 dec MB = 87.7 %** of the tree. Same direction,
larger magnitude.

## W3 — The retention sentence mislabels its own cutoff (and understates the mass by 20.7 MB)

«48.9 MB in 842 files belong to intakes older than the current month.» PROBIT's own month table is
identical to ANVIL's (2026-07 389/26.8; 08 132/0.9; 09 183/18.5; 10 138/2.7; 11 339/20.7). The
arithmetic is unambiguous:

| cutoff | files | dec MB |
|---|---:|---:|
| `< 2026-11` (through October) — **what the numbers are** | 842 | 48.9 |
| `< 2026-12` (older than the current month) — **what the sentence says** | **1 181** | **69.6** |

389+132+183+138 = 842 and 26.8+0.9+18.5+2.7 = 48.9. So the headline describes the previous-month
cutoff while naming the current-month one, and understates the aged mass it is about by **339 files
/ 20.7 MB**. The retention finding is strengthened by the correction.

## W4 — Archive-sweep sizes are `du` block-rounded, not byte counts

File counts reproduce exactly (307 / 51 / 123 / 1). Sizes reproduce exactly **as `du` output**:
`du -sh` on `2026-07-03-stale-incoming` prints **9.8M**; `du -s` prints **953K** and **841K** for
`-2` and `2026-07-05-incoming-consolidated`. Content bytes are 9.51 / 0.85 / 0.53 dec MB, so block
rounding inflates the small-file directory by **+61 %**. Together with W1 (decimal MB) and W5 (MiB),
one report carries three unit conventions; recorded so a synthesiser does not mix them.

## W5 — Gate-side facts confirm exactly; the *title* overstates

Confirmed at source (`scripts/check_artifact_admission.py`): `LARGE_BYTES = 2 * 1024 * 1024` (`:25`);
docstring «Historical evidence is not rescanned into failure. The gate applies to paths in the
current transaction» (`:1-6`); sidecar field set incl. `retention` (`:46`) required only as
**non-empty text** (`:53-55`) — `retention` appears nowhere else in `scripts/` except two test
fixtures, so **no retention rule exists in the repository**; changed-path capture is
`git diff base..HEAD` / `HEAD^1..HEAD` / `diff-tree --root` (`:120,:129,:132`); and no script
computes tree weight (the only `disk_usage` in `scripts/` is `local_resource_guard.py:244`, a
free-space check). Sidecar/blob census exact: **1** `.artifact.json` in the tree; **29** PNGs
> 1 MiB totalling **47.5 dec MB** with **0** sidecars; exactly **2** PNGs over the 2 MiB threshold —
`references/gb-ui-canon-2026-07-13/reader-engine-settings-canon.png` (3 379 862 B) and
`desktop-settings-popover-canon.png` (2 328 499 B) — i.e. PROBIT's per-file «3.22 MB / 2.22 MB» are
**MiB** while their aggregates are decimal MB. Duplication census exact: 26 groups / 35 redundant
files / 4.55 dec MB (PROBIT 4.56, rounding) / 3.0 %.

**Nuance:** the title «a gate that inspects only new blobs» overstates. The gate hashes **every
tracked artifact** (`:80-86`) — but only to detect exact duplicates *of changed paths*, and it
adjudicates only changed paths. Inspection is tree-wide; enforcement is transaction-scoped.
PROBIT's §3 body wording is accurate; only the title is loose. `check_artifact_admission_regression_test.py`
does pin the prospective scope, as claimed.

## W6 — Intake-folder census confirms; «~54 agent names» does not reproduce

Distinct `(project, agent, date-folder)` triples under `*/incoming/` = **104**, distributed
gb 96 / the-legendary-poet 5 / milovi-school 1 / bible-bot 1 / milovi-cake 1 — exact match.
ANVIL adds: 99 of the 104 have a strict `YYYY-MM-DD` third component, 5 carry revision suffixes
(`auditor-brain 2026-07-25-r2/-r3/-r5`, `claude-genealogy-atlas-strategy 2026-07-14-r1`,
`2026-07-17-r1`); distinct `(project, agent)` pairs = 87. The quoted «~54 distinct agent names» is
not obtainable under any of ten normalisations ANVIL tried (91 raw / 89 / 88 / 83 / 82 / 78 / 72 /
61 / 34 / 33). Low stakes — the finding does not rest on it — but the defensible counts are
**83** agent folders, **87** (project, agent) pairs, **104** intake folders.

## W7 — Current trunk, and ANVIL's own footprint

ANVIL re-measured past PROBIT's branch: `origin/main c751b5b` = 3 318 files / **144.36 dec MB**
(137.67 MiB), still 1 sidecar, 28 PNGs > 1 MiB, the **same 2** PNGs > 2 MiB, 26 duplicate groups,
100 intake triples. Trunk bytes are *lower* than PROBIT's anchor despite more files (main merged
retirements and does not carry PROBIT's intake PNGs; PROBIT's branch sits on the older base
`5b59db0`) — so the fail-open shape **survives the merge** rather than being a branch artifact.

Self-application: ANVIL's own package at `0573dd7` is **69 files / 2.40 dec MB**, 89.6 % of it three
PNGs (869 164 / 669 144 / 608 314 B — none reaching 1 MiB, so none trips `LARGE_BYTES`, none needs a
sidecar), ≈1.6 % of the tree. ANVIL states this because it is adding to the same ungoverned
accumulation it is measuring, and any retention rule written from this finding would apply to ANVIL
too.

## Boundaries

Blob byte sizes at named refs (content bytes, no block rounding, no `.git` pack) — ANVIL makes no
pack-size claim, the same limitation PROBIT declared; the working tree was used only for the `du`
comparison in W4; PROBIT's `repo-weight-census.json` was read but not re-executed; no Product or
provider mutation; no MASTER row claimed. Disposition of the AuditRepo-project findings stays with
the repository owner / authorised synthesiser.
