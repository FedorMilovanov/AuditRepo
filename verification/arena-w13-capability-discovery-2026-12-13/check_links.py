#!/usr/bin/env python3
"""Bounded documentation checks for the W13-only integration package.

Read-only: resolves relative Markdown links, confirms the reconciled status
vocabulary, verifies hunk-level open-PR evidence, confirms CORE/validator
boundaries, and confirms restore commands live only in the canonical
Runtime Manager document. No network, CI, or system changes.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

BASE = "8808ca9aaf2cb49670c22f130fb8c5702351a917"
ROOT = Path(__file__).resolve().parents[2]
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
PROTECTED = {
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
CANONICAL_RESTORE = "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md"


def changed_files() -> list[str]:
    tracked = subprocess.check_output(
        ["git", "diff", "--name-only", BASE, "--"], cwd=ROOT, text=True
    ).splitlines()
    untracked = subprocess.check_output(
        ["git", "ls-files", "--others", "--exclude-standard"], cwd=ROOT, text=True
    ).splitlines()
    return sorted(set(tracked) | set(untracked))


def main() -> int:
    files = changed_files()
    broken: list[dict[str, str]] = []
    restore_files: list[str] = []
    for rel in files:
        path = ROOT / rel
        if not path.is_file() or path.suffix != ".md":
            continue
        text = path.read_text(encoding="utf-8")
        # An actual restore command, not a prose mention of the flag.
        if "restore --profiles" in text and "arena_runtime_manager.py" in text:
            restore_files.append(rel)
        for match in LINK.finditer(text):
            url = match.group(1).strip().split()[0]
            if url.startswith(("http://", "https://", "mailto:", "data:", "#")):
                continue
            target_rel = url.split("#", 1)[0]
            if not target_rel:
                continue
            target = (path.parent / target_rel).resolve()
            if not target.exists():
                broken.append({"file": rel, "link": url, "resolved": str(target)})

    master = (ROOT / "references/ARENA_AGENT_MASTER_PROMPT.md").read_text(encoding="utf-8")
    status_reconciliation = all(
        token in master
        for token in (
            "### 0.1 Status vocabulary reconciliation",
            "Three dated generations",
            "**Applicability marker:** `NOT_REQUIRED`",
            "**External-gate / handoff marker:** `PENDING`",
            "2026-12-01 Capability Matrix",
            "Environment Guide readiness/evidence states",
            "W11+ receipts and strict re-audit",
            "`NOT_REPRODUCIBLE` is a failed/contradicted attempt",
        )
    )
    no_normative_workflow_enum = "IN_PROGRESS" not in master and "COMPLETE" not in master
    not_reproducible_context = "never automatically" in master and "`BLOCKED`" in master

    intersections_path = ROOT / "verification/arena-w13-capability-discovery-2026-12-13/pr-intersections.json"
    intersections = json.loads(intersections_path.read_text(encoding="utf-8"))
    hunk_ownership_ok = bool(intersections.get("ok"))

    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    w11_link_preserved = "Arena W11+ Capability Expansion (2026-12-13)" in readme
    w12_link_preserved = "Arena W12 Operational Instructions Upgrade (2026-12-13)" in readme
    w13_link_present = "Arena W13 Autonomous Capability Discovery (2026-12-13)" in readme

    env_export_problems: list[dict[str, str]] = []
    for rel in files:
        path = ROOT / rel
        if not path.is_file() or path.suffix != ".md":
            continue
        text = path.read_text(encoding="utf-8")
        reads_env = 'os.environ["WORK"]' in text or "process.env.WORK" in text
        if reads_env and "export WORK=" not in text:
            env_export_problems.append({"file": rel, "problem": "reads WORK from child-process environment without export"})

    result = {
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "protectedFilesModified": sorted(set(files) & PROTECTED),
        "restoreCommandFiles": sorted(restore_files),
        "canonicalRestoreFile": CANONICAL_RESTORE,
        "statusReconciliationPresent": status_reconciliation,
        "noNormativeWorkflowEnumInGuide": no_normative_workflow_enum,
        "notReproducibleContextPresent": not_reproducible_context,
        "hunkOwnershipOk": hunk_ownership_ok,
        "w11ReadmeLinkPreserved": w11_link_preserved,
        "w12ReadmeLinkPreserved": w12_link_preserved,
        "w13ReadmeLinkPresent": w13_link_present,
        "envExportProblems": env_export_problems,
    }
    result["ok"] = (
        not broken
        and not result["protectedFilesModified"]
        and restore_files == [CANONICAL_RESTORE]
        and status_reconciliation
        and no_normative_workflow_enum
        and not_reproducible_context
        and hunk_ownership_ok
        and w11_link_preserved
        and w12_link_preserved
        and w13_link_present
        and not env_export_problems
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
