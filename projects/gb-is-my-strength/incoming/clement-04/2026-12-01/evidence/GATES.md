# Указатель гейтов самопроверки

Источник: `evidence/verify-evidence.py` (строка файла в скобках). Гейтов: **17**; вызовов `fail()`: **145**.

Файл собран скриптом `evidence/list-gates.py`; самопроверка падает, если указатель разошёлся с кодом.

## `check_matrix_citations` (:64)

Every MASTER id named in a row must exist in MASTER unless the row says why not.

Ловит:
- : cites , which is not in MASTER and is not declared as proposed or as a WORK_QUEUE item
- MASTER_BUG_MATRIX.md not found; cannot verify citations

## `check_jsonl_against_table` (:92)

A finding's own record must not contradict the admission table.

Ловит:
- jsonl : admission says RETRACTED, record does not
- jsonl : no matching admission row
- jsonl : still claims FALSE POSITIVE while the admission row is narrowed

## `check_no_orphan_files` (:123)

Every file in the package must be reachable from the report or the handoff.

Ловит:
- files not referenced by REPORT.md or HANDOFF.md:

## `check_article_like_split` (:137)

The §1 breakdown must match the stored kind counts.

Ловит:
- REPORT.md §1: article-like split not stated in the checked form
- evidence/article-like-census-and-groups.json: missing
- §1 split  disagrees with the census
- §1 split does not add up to the article-like total

## `check_census_numbers` (:160)

The C4-08 row and the census JSON must state the same totals.

Ловит:
- REPORT.md §12 C4-08 row does not state  untagged
- REPORT.md §12 C4-08 row does not state the census total
- REPORT.md: §12 C4-08 row missing
- evidence/lang-of-parts-census.json: missing

## `check_gate_softness_reverified` (:183)

§13 numbers must be the re-measured ones, not an older memory of them.

Ловит:
- REPORT.md §13: no machine-readable softness line (<!-- softness: main N dirs / N strict / N surfaces ; branch N / N / N -->)
- REPORT.md §13: softness line says branch =, gate-softness.json says
- REPORT.md §13: softness line says main =, gate-softness.json says

## `check_lang_row_pairs` (:220)

The C4-08 row must quote the census it cites, pair by pair.

Ловит:
- C4-08 row does not carry the census total
- C4-08 row does not quote the census pair
- C4-08 row does not say that the census covers  routes, so a reader cannot tell "all routes" from "the ones that were measured"
- REPORT.md: §12 row C4-08 not found
- lang-of-parts-census-16.json: missing, so the C4-08 row cannot be checked against the census that covers all 16 routes

## `check_locator_recheck` (:252)

Every verbatim product witness must have been re-located, not just written down.

Ловит:
- : recorded line  but found at
- evidence/locator-recheck.json: missing (run recheck-locators.py)
- locator recheck does not cover
- locator recheck has  unresolved witness(es)

## `check_handoff_exists` (:274)

The package must have an entry point, not only a report.

Ловит:
- HANDOFF.md: does not name the one command that proves the package
- HANDOFF.md: missing (no entry point into the package)

## `check_handoff_matches_evidence` (:289)

The entry point may not quote numbers the evidence has left behind.

Ловит:
- : ahead / behind disagrees with branch-position.json ( / )
- : no "ahead / behind" line at all
- : witness_files is , the witness set has  files — the checkpoints count against different denominators
- : witness_files_changed is , recounting the intersection gives  ()
- C4-08 recommends lang="grc" but the project has no grc at all
- C4-08 tells the owner to use , while the project uses lang="" in  places
- … ещё 80

## `check_row_locators_resolvable` (:841)

Every file named by an admission row must resolve somewhere checkable.

Ловит:
- : locator cites , which is neither a re-located witness, nor a file of this repo, nor recorded in row-locator-verification.json
- : locator is abbreviated (…) — an ellipsis is not a locator: it hides the file name from every check
- : numerical locator : is not re-read in row-line-verification.json — a line number nobody opened is a line number nobody checked

## `check_gates_index` (:905)

The gate index must describe the code that is actually running.

Ловит:
- GATES.md does not describe
- GATES.md: missing, so the gate set has no readable index
- gates-index.json lists  gates, the file defines  — the index is stale
- gates-index.json: missing, so GATES.md is a document nobody regenerates

## `check_corrections_log` (:935)

The self-correction log must exist and stay behind the current revision.

Ловит:
- CORRECTIONS.md: entry  has no class (got ); without classes the log is one undifferentiated stream and nobody reads it
- CORRECTIONS.md: entry claims revision , report is at
- CORRECTIONS.md: missing (the package claims corrections but does not list them)
- CORRECTIONS.md: only  entries — the log shrank

## `check_report_section_order` (:969)

Top-level sections must read in numeric order.

Ловит:
- REPORT.md sections out of order:
- REPORT.md: §12.1 is not inside §12

## `check_report_121_matches_table` (:986)

The §12.1 table claims to be a duplicate of the json closure text.

Ловит:
- REPORT.md: §12.1 closure table missing
- §12.1 disagrees with admission-table.json for :  !=

## `check_report_locators_match_table` (:1003)

§12 must carry the same locator the machine table carries.

Ловит:
- REPORT.md: §12 does not carry the locator of  (...) — prose and admission-table.json disagree

## `check_proposal_coverage` (:1019)

Every admission row must appear in the MASTER row-text proposal.

Ловит:
- proposal JSON covers  not the admission rows
- proposal does not cover
- proposals/master-row-text.md: missing
- proposals/master-rows.json is stale against master-row-text.md
- proposals/master-rows.json: missing (run build-master-proposals.py)

