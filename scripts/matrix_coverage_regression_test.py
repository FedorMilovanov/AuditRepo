#!/usr/bin/env python3
"""Black-box regressions for compact MASTER and evidence coverage semantics."""

from __future__ import annotations

import json
import pathlib
import re
import tempfile

import matrix_coverage_contexts
from matrix_coverage_lib import (
    build_report,
    coverage_projects_for_changed_paths,
    matrix_coverage_triggered,
)

MATRIX = """# MASTER

## Current state

| Поле | Значение |
|---|---|
| Active work units | **4** |
| Direct current defects | **1** |
| Verified necessary improvements | **1** |
| Narrowed residuals | **1** |
| System verification lanes | **1** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 1

| ID | Current problem | Evidence |
|---|---|---|
| `OPEN-ONE` | current defect | verification/current.md |

## VERIFIED NECESSARY IMPROVEMENTS — 1

| ID | Needed implementation | Evidence |
|---|---|---|
| `IMPROVE-ONE` | verified necessary capability | verification/current.md |

## NARROWED RESIDUALS — 1

| ID | Current residual | Evidence |
|---|---|---|
| `RESIDUAL-ONE` | bounded remainder | verification/current.md |

## SYSTEM VERIFICATION LANES — 1

| ID | Verified work package | Evidence |
|---|---|---|
| `SYS-ROOT-ONE` | shared root package | verification/current.md |

## OWNER DECISIONS — 0

| ID | Missing decision |
|---|---|
"""


def write_project(
    root: pathlib.Path,
    entries: dict[str, object],
    ignored=None,
    matrix: str = MATRIX,
) -> pathlib.Path:
    project = root / "project"
    for directory in (
        "verified", "verification", "reverify", "incoming", "working", "legacy", "archive"
    ):
        (project / directory).mkdir(parents=True, exist_ok=True)
    (project / "verified" / "MASTER_BUG_MATRIX.md").write_text(matrix, encoding="utf-8")
    (project / "verified" / "MATRIX_ID_ALIASES.json").write_text(
        json.dumps(
            {"version": 1, "aliases": entries, "ignoredTokens": ignored or []},
            ensure_ascii=False,
            indent=2,
        ) + "\n",
        encoding="utf-8",
    )
    (project / "verification" / "current.md").write_text(
        "# Current verification\n\n"
        "`OPEN-ONE` `IMPROVE-ONE` `RESIDUAL-ONE` `SYS-ROOT-ONE`\n",
        encoding="utf-8",
    )
    (project / "reverify" / "unknown.md").write_text(
        "# NEW-UNREGISTERED-01 — historical evidence-only finding\n", encoding="utf-8"
    )
    return project


def expect_value_error(project: pathlib.Path, needle: str) -> None:
    try:
        build_report(project)
    except ValueError as error:
        assert needle in str(error), (needle, str(error))
    else:
        raise AssertionError(f"expected ValueError containing {needle!r}")


def assert_validate_workflow_uses_shared_coverage_trigger() -> None:
    workflow = (
        pathlib.Path(__file__).resolve().parent.parent
        / ".github" / "workflows" / "auditrepo-validate.yml"
    )
    text = workflow.read_text(encoding="utf-8")
    if "matrix_coverage_triggered(changed)" not in text:
        raise AssertionError(
            "AuditRepo Validate must use the canonical matrix coverage trigger"
        )


def main() -> int:
    assert_validate_workflow_uses_shared_coverage_trigger()
    entries = {
        "ALIAS-ONE": {
            "status": "alias",
            "canonical": "OPEN-ONE",
            "reason": "Same verified root cause.",
        },
        "INFO-ONE": {
            "status": "informational",
            "reason": "Context label, not active work.",
        },
        "RETIRED-ONE": {
            "status": "retired",
            "reason": "Historical finding superseded by current source.",
        },
        "FALSE-ONE": {
            "status": "false-positive",
            "reason": "Current source disproves the claim.",
        },
    }

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        report = build_report(project)
        assert report["closedRows"] == 0
        assert report["openRows"] == 4
        assert report["registryIds"] == 4
        assert report["aliasIds"] == 1
        assert report["registryStatusCounts"] == {
            "alias": 1,
            "retired": 1,
            "informational": 1,
            "false-positive": 1,
        }
        assert report["problems"] == 0
        assert report["evidenceOnlyIds"] == 1
        assert report["evidenceOnlyIdList"] == ["NEW-UNREGISTERED-01"]
        # The contexts artifact consumes this contract directly; an empty or
        # missing key must never pass silently (zero-work success guard).
        unregistered = report["unregisteredEvidence"]
        assert [entry["id"] for entry in unregistered] == ["NEW-UNREGISTERED-01"]
        assert unregistered[0]["occurrences"] == [
            {"file": "reverify/unknown.md", "contexts": ["heading"], "lines": [1]}
        ]

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        contexts_report = matrix_coverage_contexts.collect_contexts(project)
        assert contexts_report["unresolvedIds"] == ["NEW-UNREGISTERED-01"]
        assert contexts_report["coverageProblems"] == 0
        occurrence = contexts_report["contexts"]["NEW-UNREGISTERED-01"][0]
        assert occurrence["file"] == "reverify/unknown.md"
        assert occurrence["line"] == 1
        assert occurrence["structuralContexts"] == ["heading"]
        assert "NEW-UNREGISTERED-01" in occurrence["context"]
        assert "historical evidence-only finding" in occurrence["context"]

    with tempfile.TemporaryDirectory() as temp:
        fixed = dict(entries)
        fixed["NEW-UNREGISTERED-01"] = {
            "status": "informational",
            "reason": "Test-only evidence label.",
        }
        project = write_project(pathlib.Path(temp), fixed)
        report = build_report(project)
        assert report["problems"] == 0
        assert report["registryIds"] == 5
        assert report["evidenceOnlyIds"] == 0
        assert report["unregisteredEvidence"] == []
        assert (
            matrix_coverage_contexts.collect_contexts(project)["contexts"] == {}
        )

    with tempfile.TemporaryDirectory() as temp:
        broken = dict(entries)
        broken["BROKEN-INFO"] = {"status": "informational"}
        project = write_project(pathlib.Path(temp), broken)
        expect_value_error(project, "requires a non-empty reason")

    with tempfile.TemporaryDirectory() as temp:
        broken = dict(entries)
        broken["BROKEN-INFO"] = {
            "status": "informational",
            "canonical": "OPEN-ONE",
            "reason": "Invalid suppression shape.",
        }
        project = write_project(pathlib.Path(temp), broken)
        expect_value_error(project, "must not declare canonical")

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries, ignored=["HIDDEN-FINDING-01"])
        expect_value_error(project, "must use a reasoned registry entry")

    with tempfile.TemporaryDirectory() as temp:
        malformed = MATRIX.replace("`IMPROVE-ONE`", "`IMPROVE-ONE/TWO`", 1)
        project = write_project(pathlib.Path(temp), entries, matrix=malformed)
        report = build_report(project)
        assert report["problemKinds"]["NONCANONICAL-MATRIX-ID"] == 1
        assert report["problemKinds"]["SECTION-COUNT-MISMATCH"] == 1
        # Removing the sole valid improvement row drifts both the total active
        # count and the dedicated improvement count. The regression must prove
        # both counters fail closed rather than treating one as redundant.
        assert report["problemKinds"]["STATE-COUNT-MISMATCH"] == 2

    with tempfile.TemporaryDirectory() as temp:
        closed_in_active = MATRIX.replace(
            "| `OPEN-ONE` | current defect | verification/current.md |",
            "| `OPEN-ONE` | ✅ **CLOSED 2026-08-07** | verification/current.md |",
        )
        project = write_project(pathlib.Path(temp), entries, matrix=closed_in_active)
        report = build_report(project)
        assert report["problemKinds"]["CLOSED-IN-ACTIVE"] == 1

    # The three enforcement primitives of the matrix/evidence ownership
    # relation must stay pinned: an active row with no evidence anywhere,
    # a row referencing a vanished evidence file, and a row that carries
    # its own immutable verified-* witness.
    with tempfile.TemporaryDirectory() as temp:
        orphan_active = (
            MATRIX.replace(
                "| `OPEN-ONE` | current defect | verification/current.md |",
                "| `OPEN-ONE` | current defect | verification/current.md |\n"
                "| `ORPHAN-ONE` | unwitnessed defect | no evidence yet |",
            )
            .replace("## CURRENT DEFECTS — 1", "## CURRENT DEFECTS — 2")
            .replace("| Active work units | **4** |", "| Active work units | **5** |")
            .replace("| Direct current defects | **1** |", "| Direct current defects | **2** |")
        )
        project = write_project(pathlib.Path(temp), entries, matrix=orphan_active)
        report = build_report(project)
        assert report["problemKinds"]["ORPHAN-ACTIVE-WORK"] == 1
        assert "ORPHAN-ONE" not in report["directWitnessedIds"]

    with tempfile.TemporaryDirectory() as temp:
        broken_reference = (
            MATRIX.replace(
                "| `OPEN-ONE` | current defect | verification/current.md |",
                "| `OPEN-ONE` | current defect | verification/current.md |\n"
                "| `BROKEN-REF-ONE` | references vanished evidence | verification/missing.md |",
            )
            .replace("## CURRENT DEFECTS — 1", "## CURRENT DEFECTS — 2")
            .replace("| Active work units | **4** |", "| Active work units | **5** |")
            .replace("| Direct current defects | **1** |", "| Direct current defects | **2** |")
        )
        project = write_project(pathlib.Path(temp), entries, matrix=broken_reference)
        report = build_report(project)
        assert report["problemKinds"]["BROKEN-EVIDENCE-PATH"] == 1
        # The broken path cannot witness the row, so the row is also orphaned.
        assert report["problemKinds"]["ORPHAN-ACTIVE-WORK"] == 1

    with tempfile.TemporaryDirectory() as temp:
        symlink_reference = (
            MATRIX.replace(
                "| `OPEN-ONE` | current defect | verification/current.md |",
                "| `OPEN-ONE` | current defect | verification/current.md |\n"
                "| `SYMLINK-ONE` | linked evidence is not a direct witness | verification/linked.md |",
            )
            .replace("## CURRENT DEFECTS — 1", "## CURRENT DEFECTS — 2")
            .replace("| Active work units | **4** |", "| Active work units | **5** |")
            .replace("| Direct current defects | **1** |", "| Direct current defects | **2** |")
        )
        project = write_project(pathlib.Path(temp), entries, matrix=symlink_reference)
        external = pathlib.Path(temp) / "external-evidence.md"
        external.write_text("A file outside the project corpus.\n", encoding="utf-8")
        (project / "verification" / "linked.md").symlink_to(external)
        report = build_report(project)
        assert report["problemKinds"]["BROKEN-EVIDENCE-PATH"] == 1
        assert report["problemKinds"]["ORPHAN-ACTIVE-WORK"] == 1
        assert "SYMLINK-ONE" not in report["directWitnessedIds"]

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        current = project / "verification" / "current.md"
        current.unlink()
        external = pathlib.Path(temp) / "outside-witness.md"
        external.write_text(
            "`OPEN-ONE` `IMPROVE-ONE` `RESIDUAL-ONE` `SYS-ROOT-ONE`\n",
            encoding="utf-8",
        )
        current.symlink_to(external)
        report = build_report(project)
        assert report["problemKinds"]["BROKEN-EVIDENCE-PATH"] == 4
        assert report["problemKinds"]["ORPHAN-ACTIVE-WORK"] == 4
        assert report["directWitnessedIds"] == []

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        matrix = project / "verified" / "MASTER_BUG_MATRIX.md"
        target = pathlib.Path(temp) / "outside-matrix.md"
        target.write_text(matrix.read_text(encoding="utf-8"), encoding="utf-8")
        matrix.unlink()
        matrix.symlink_to(target)
        expect_value_error(project, "matrix must be a regular file")

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        registry = project / "verified" / "MATRIX_ID_ALIASES.json"
        target = pathlib.Path(temp) / "outside-registry.json"
        target.write_text(registry.read_text(encoding="utf-8"), encoding="utf-8")
        registry.unlink()
        registry.symlink_to(target)
        expect_value_error(project, "alias registry must be a regular file")

    with tempfile.TemporaryDirectory() as temp:
        malformed_evidence_matrix = (
            MATRIX.replace("## CURRENT DEFECTS — 1", "## CURRENT DEFECTS — 2")
            .replace("| Active work units | **4** |", "| Active work units | **5** |")
            .replace("| Direct current defects | **1** |", "| Direct current defects | **2** |")
            .replace(
                "| `OPEN-ONE` | current defect | verification/current.md |",
                "| `OPEN-ONE` | current defect | verification/current.md |\n"
                "| `ORPHAN-ONE` | has no evidence path |  |",
            )
        )
        project = write_project(pathlib.Path(temp), entries, matrix=malformed_evidence_matrix)
        evidence = project / "verification" / "current.md"
        # Ignoring a bad byte can synthesize a valid ID (ORPHAN- + 0xff + ONE)
        # and falsely satisfy evidence ownership for an active matrix row.
        evidence.write_bytes(b"# ORPHAN-\xffONE\n")
        expect_value_error(project, "evidence Markdown must be valid UTF-8")
        evidence.write_text("# ORPHAN-ONE\n", encoding="utf-8")
        valid_report = build_report(project)
        assert valid_report["problems"] == 0

    with tempfile.TemporaryDirectory() as temp:
        direct_witness = (
            MATRIX.replace(
                "| `OPEN-ONE` | current defect | verification/current.md |",
                "| `OPEN-ONE` | current defect | verification/current.md |\n"
                "| `WITNESS-ONE` | directly witnessed defect | verified-source 1a2b3c4d5e6f7a8b |",
            )
            .replace("## CURRENT DEFECTS — 1", "## CURRENT DEFECTS — 2")
            .replace("| Active work units | **4** |", "| Active work units | **5** |")
            .replace("| Direct current defects | **1** |", "| Direct current defects | **2** |")
        )
        project = write_project(pathlib.Path(temp), entries, matrix=direct_witness)
        report = build_report(project)
        assert report["problems"] == 0
        assert report["directWitnessedIds"] == ["WITNESS-ONE"]

    with tempfile.TemporaryDirectory() as temp:
        bad_section_count = MATRIX.replace("## CURRENT DEFECTS — 1", "## CURRENT DEFECTS — 2")
        project = write_project(pathlib.Path(temp), entries, matrix=bad_section_count)
        report = build_report(project)
        assert report["problemKinds"]["SECTION-COUNT-MISMATCH"] == 1

    with tempfile.TemporaryDirectory() as temp:
        bad_state_count = MATRIX.replace(
            "| Active work units | **4** |", "| Active work units | **5** |"
        )
        project = write_project(pathlib.Path(temp), entries, matrix=bad_state_count)
        report = build_report(project)
        assert report["problemKinds"]["STATE-COUNT-MISMATCH"] == 1

    # Summary labels are part of the compact-matrix contract, not merely
    # independent values: last-row-wins used to let duplicate labels hide
    # stale or conflicting counts. Exercise every canonical state field in
    # adjacent, separated, and both conflicting-order forms (28 cases), then
    # all-seven and two-label combinations (2 more cases).
    state_labels = (
        "Active work units",
        "Direct current defects",
        "Verified necessary improvements",
        "Narrowed residuals",
        "System verification lanes",
        "Owner decisions",
        "Closed/stale/duplicate/absorbed rows in MASTER",
    )
    state_rows = {
        line.split("|")[1].strip(): line
        for line in MATRIX.splitlines()
        if line.startswith("| ") and line.split("|")[1].strip() in state_labels
    }
    assert set(state_rows) == set(state_labels)
    duplicate_state_cases: list[tuple[str, str, str]] = []
    for label in state_labels:
        row = state_rows[label]
        count_match = re.search(r"\*\*(\d+)\*\*", row)
        assert count_match, (label, row)
        wrong_row = row.replace(f"**{count_match.group(1)}**", "**999**", 1)
        duplicate_state_cases.extend(
            [
                (label, "adjacent-identical", MATRIX.replace(row, f"{row}\n{row}", 1)),
                (label, "separated-identical", MATRIX.replace(row, f"{row}\n\n{row}", 1)),
                (label, "conflict-before-valid", MATRIX.replace(row, f"{wrong_row}\n{row}", 1)),
                (label, "valid-before-conflict", MATRIX.replace(row, f"{row}\n{wrong_row}", 1)),
            ]
        )
    all_summary_rows_duplicated = MATRIX
    for row in state_rows.values():
        all_summary_rows_duplicated = all_summary_rows_duplicated.replace(
            row, f"{row}\n{row}", 1
        )
    duplicate_state_cases.append(
        ("all state labels", "all-seven-identical", all_summary_rows_duplicated)
    )
    two_conflicts = MATRIX
    for label in state_labels[:2]:
        row = state_rows[label]
        count_match = re.search(r"\*\*(\d+)\*\*", row)
        assert count_match, (label, row)
        wrong_row = row.replace(f"**{count_match.group(1)}**", "**999**", 1)
        two_conflicts = two_conflicts.replace(row, f"{wrong_row}\n{row}", 1)
    duplicate_state_cases.append(
        ("two state labels", "multiple-conflict-before-valid", two_conflicts)
    )
    assert len(duplicate_state_cases) == 30
    for label, case, matrix in duplicate_state_cases:
        with tempfile.TemporaryDirectory() as temp:
            project = write_project(pathlib.Path(temp), entries, matrix=matrix)
            report = build_report(project)
            if case == "all-seven-identical":
                expected_duplicates = 7
            elif label == "two state labels":
                expected_duplicates = 2
            else:
                expected_duplicates = 1
            assert report["problemKinds"].get("STATE-ROW-DUPLICATE") == expected_duplicates, (
                label,
                case,
                report["diagnostics"],
            )

    with tempfile.TemporaryDirectory() as temp:
        missing_state = MATRIX.replace("| System verification lanes | **1** |\n", "")
        project = write_project(pathlib.Path(temp), entries, matrix=missing_state)
        report = build_report(project)
        assert report["problemKinds"]["STATE-ROW-MISSING"] == 1

    with tempfile.TemporaryDirectory() as temp:
        retired_from_master = MATRIX.replace(
            "## CURRENT DEFECTS — 1\n\n| ID | Current problem | Evidence |\n|---|---|---|\n"
            "| `OPEN-ONE` | current defect | verification/current.md |\n",
            "## CURRENT DEFECTS — 0\n\n| ID | Current problem | Evidence |\n|---|---|---|\n",
        ).replace("| Active work units | **4** |", "| Active work units | **3** |").replace(
            "| Direct current defects | **1** |", "| Direct current defects | **0** |"
        )
        project = write_project(pathlib.Path(temp), entries, matrix=retired_from_master)
        (project / "legacy" / "retired.md").write_text(
            "# Retirement\n\n`OPEN-ONE` — fixed and removed from MASTER.\n", encoding="utf-8"
        )
        report = build_report(project)
        assert "OPEN-ONE" not in report["historicalOnlyIds"]
        assert report["openRows"] == 3

    with tempfile.TemporaryDirectory() as temp:
        fixed = dict(entries)
        fixed["NEW-UNREGISTERED-01"] = {
            "status": "informational",
            "reason": "Test-only evidence label.",
        }
        project = write_project(pathlib.Path(temp), fixed)
        (project / "verification" / "current.md").unlink()
        (project / "legacy" / "old.md").write_text(
            "# Historical witness\n\n`OPEN-ONE` `IMPROVE-ONE` `RESIDUAL-ONE` `SYS-ROOT-ONE`\n",
            encoding="utf-8",
        )
        report = build_report(project)
        assert report["historicalOnlyOpenRows"] == 4
        assert report["problemKinds"]["LEGACY-ONLY-ACTIVE"] == 4

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        (project / "verified" / "MATRIX_ID_ALIASES.json").write_text(
            '{"version":1,"aliases":{"INFO-ONE":{"status":"informational","reason":"a"},'
            '"INFO-ONE":{"status":"retired","reason":"b"}},"ignoredTokens":[]}\n',
            encoding="utf-8",
        )
        expect_value_error(project, "duplicate JSON key")

    for invalid_version in (True, 1.0, "1"):
        with tempfile.TemporaryDirectory() as temp:
            project = write_project(pathlib.Path(temp), entries)
            registry = project / "verified" / "MATRIX_ID_ALIASES.json"
            data = json.loads(registry.read_text(encoding="utf-8"))
            data["version"] = invalid_version
            registry.write_text(json.dumps(data), encoding="utf-8")
            expect_value_error(project, "expected integer version 1")

    with tempfile.TemporaryDirectory() as temp:
        project = write_project(pathlib.Path(temp), entries)
        registry = project / "verified" / "MATRIX_ID_ALIASES.json"
        registry.write_text(
            '{"version":0,"version":1,"aliases":{},"ignoredTokens":[]}\n',
            encoding="utf-8",
        )
        expect_value_error(project, "duplicate JSON key")

    # The CI coverage scope must follow the corpora that actually changed.
    # A corrupted matrix, alias registry or evidence corpus in any project
    # must resolve to that project, never silently to the default corpus.
    with tempfile.TemporaryDirectory() as temp:
        root = pathlib.Path(temp)
        write_project(root / "projects", entries)
        default_corpus = root / "projects" / "gb-is-my-strength" / "verified"
        default_corpus.mkdir(parents=True)
        (default_corpus / "MASTER_BUG_MATRIX.md").write_text(
            "# MASTER\n", encoding="utf-8"
        )

        def resolve(*paths: str) -> list[str]:
            return coverage_projects_for_changed_paths(paths, root)

        assert resolve("projects/project/verified/MASTER_BUG_MATRIX.md") == ["project"]
        assert resolve("projects/project/verified/MATRIX_ID_ALIASES.json") == ["project"]
        assert resolve("projects/project/incoming/agent/2026-09-06/REPORT.md") == ["project"]
        assert resolve("projects/project/verification/evidence.md") == ["project"]
        assert resolve("projects/project/legacy/retired.md") == ["project"]
        assert resolve("scripts/check_matrix_coverage.py") == ["gb-is-my-strength"]
        assert resolve("scripts/matrix_coverage_lib.py") == ["gb-is-my-strength"]
        assert resolve("scripts/matrix_coverage_regression_test.py") == ["gb-is-my-strength"]
        assert resolve(".github/workflows/auditrepo-deep-audit.yml") == ["gb-is-my-strength"]
        validate_workflow = ".github/workflows/auditrepo-validate.yml"
        assert matrix_coverage_triggered([validate_workflow])
        assert resolve(validate_workflow) == ["gb-is-my-strength"]
        assert not matrix_coverage_triggered(["scripts/validate_audit_repo.py"])
        assert resolve(
            "scripts/matrix_coverage_contexts.py",
            "projects/project/reverify/current.md",
        ) == ["gb-is-my-strength", "project"]

        # A deleted governed registry must stay in scope and fail against its
        # own corpus instead of being silently dropped.
        (root / "projects" / "project" / "verified" / "MASTER_BUG_MATRIX.md").unlink()
        assert resolve("projects/project/verified/MASTER_BUG_MATRIX.md") == ["project"]

        # Template lanes, non-coverage scripts and non-project files must not
        # resolve; a coverage trigger without a corpus is scope drift.
        for unrelated in (
            "projects/_templates/incoming/README_TEMPLATE.md",
            "scripts/validate_audit_repo.py",
            "verification/2026-09-06-control-plane/REPORT.md",
            "references/ref-retirement/results/x.md",
            "docs/MASTER_BUG_MATRIX.md",
        ):
            try:
                coverage_projects_for_changed_paths([unrelated], root)
            except ValueError as error:
                assert "no project corpus" in str(error), (unrelated, str(error))
            else:
                raise AssertionError(f"unrelated path unexpectedly resolved: {unrelated}")

        # A matched but non-coverable project name (e.g. a path with a space,
        # which the scaffold contract forbids) must fail loudly and name it.
        try:
            coverage_projects_for_changed_paths(
                ["projects/bad name/incoming/x.md"], root
            )
        except ValueError as error:
            assert "no project corpus" in str(error)
            assert "'bad name'" in str(error), str(error)
        else:
            raise AssertionError("non-coverable project name unexpectedly resolved")

    print("matrix coverage regression tests: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())