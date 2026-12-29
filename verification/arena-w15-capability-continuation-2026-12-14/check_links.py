#!/usr/bin/env python3
"""Bounded documentation checks for the W15 capability-continuation package.

Read-only: resolves relative Markdown links, confirms the canonical status
vocabulary and restore-command boundary, verifies hunk-level PR evidence and
confirms that CORE, Operating Model, validator, workflows and README were not
modified. No network, CI or system changes.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

BASE = "c9354a4309f0e7368c7305a7f550e6e7b3793d24"
ROOT = Path(__file__).resolve().parents[2]
PKG_REL = "verification/arena-w15-capability-continuation-2026-12-14"
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
PROTECTED = {
    "README.md",
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
CANONICAL_RESTORE = "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md"


def changed_files() -> list[str]:
    tracked = subprocess.check_output(["git", "diff", "--cached", "--name-only", BASE, "--"], cwd=ROOT, text=True).splitlines()
    untracked = subprocess.check_output(["git", "ls-files", "--others", "--exclude-standard"], cwd=ROOT, text=True).splitlines()
    return sorted(set(tracked) | set(untracked))


def main() -> int:
    files = changed_files()
    broken: list[dict[str, str]] = []
    restore_files: list[str] = []
    env_export_problems: list[dict[str, str]] = []
    for rel in files:
        path = ROOT / rel
        if not path.is_file() or path.suffix != ".md":
            continue
        text = path.read_text(encoding="utf-8")
        if "restore --profiles" in text and "arena_runtime_manager.py" in text:
            restore_files.append(rel)
        if ('os.environ["WORK"]' in text or "process.env.WORK" in text) and "export WORK=" not in text:
            env_export_problems.append({"file": rel, "problem": "reads WORK from child-process environment without export"})
        if ("process.env.W15_PREFIX" in text or 'os.environ["W15_PREFIX"]' in text) and "export W15_PREFIX=" not in text:
            env_export_problems.append({"file": rel, "problem": "reads W15_PREFIX without export"})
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
    status_reconciliation = all(token in master for token in (
        "### 0.1 Status vocabulary reconciliation",
        "Three dated generations",
        "**Applicability marker:** `NOT_REQUIRED`",
        "**External-gate / handoff marker:** `PENDING`",
        "2026-12-01 Capability Matrix",
        "`NOT_REPRODUCIBLE` is a failed/contradicted attempt",
    ))
    no_normative_workflow_enum = "IN_PROGRESS" not in master and "COMPLETE" not in master
    not_reproducible_context = "never automatically" in master and "`BLOCKED`" in master
    w15_navigation = "W15 REPORT.md" in master and f"{PKG_REL}/REPORT.md" in master and f"{PKG_REL}/manifest.json" in master
    project_value = (ROOT / "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md").read_text(encoding="utf-8")
    project_value_navigation = "W15 practical task routing" in project_value and "../arena-w15-capability-continuation-2026-12-14/REPORT.md" not in project_value  # routing links to recipes/results, not a second report
    canonical_restore_text = (ROOT / CANONICAL_RESTORE).read_text(encoding="utf-8")
    canonical_restore_present = "restore --profiles" in canonical_restore_text and "arena_runtime_manager.py" in canonical_restore_text

    intersections = json.loads((ROOT / f"{PKG_REL}/results/pr-intersections.json").read_text(encoding="utf-8"))
    hunk_ownership_ok = bool(intersections.get("ok"))
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    readme_links_preserved = all(token in readme for token in (
        "Arena W11+ Capability Expansion (2026-12-13)",
        "Arena W12 Operational Instructions Upgrade (2026-12-13)",
        "Arena W13 Autonomous Capability Discovery (2026-12-13)",
    ))
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    agent_name_present = "Линза-13" in report

    result = {
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "protectedFilesModified": sorted(set(files) & PROTECTED),
        "restoreCommandFilesAmongChangedMarkdown": sorted(restore_files),
        "canonicalRestoreFile": CANONICAL_RESTORE,
        "canonicalRestoreCommandPresent": canonical_restore_present,
        "statusReconciliationPresent": status_reconciliation,
        "noNormativeWorkflowEnumInGuide": no_normative_workflow_enum,
        "notReproducibleContextPresent": not_reproducible_context,
        "w15MasterNavigationPresent": w15_navigation,
        "w15ProjectValueRoutingPresent": project_value_navigation,
        "hunkOwnershipOk": hunk_ownership_ok,
        "readmeLinksPreserved": readme_links_preserved,
        "agentNameInReport": agent_name_present,
        "envExportProblems": env_export_problems,
    }
    result["ok"] = (
        not broken
        and not result["protectedFilesModified"]
        and not restore_files
        and canonical_restore_present
        and status_reconciliation
        and no_normative_workflow_enum
        and not_reproducible_context
        and w15_navigation
        and project_value_navigation
        and hunk_ownership_ok
        and readme_links_preserved
        and agent_name_present
        and not env_export_problems
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
