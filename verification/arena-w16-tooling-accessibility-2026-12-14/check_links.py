#!/usr/bin/env python3
"""Bounded documentation and boundary checks for the W16 accessibility package."""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

BASE = "95b5c1275c838ea066e8277760f9db75f11e1bd3"
ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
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
        ["git", "diff", "--cached", "--no-renames", "--name-only", BASE, "--"], cwd=ROOT, text=True
    ).splitlines()
    untracked = subprocess.check_output(
        ["git", "ls-files", "--others", "--exclude-standard"], cwd=ROOT, text=True
    ).splitlines()
    return sorted(set(tracked) | set(untracked))


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args], text=True)


def main() -> int:
    files = changed_files()
    broken = []
    restore_files = []
    for rel in files:
        path = ROOT / rel
        if not path.is_file() or path.suffix != ".md":
            continue
        text = path.read_text(encoding="utf-8")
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
    status_reconciliation = all(token in master for token in (
        "### 0.1 Status vocabulary reconciliation",
        "Three dated generations",
        "**Applicability marker:** `NOT_REQUIRED`",
        "**External-gate / handoff marker:** `PENDING`",
        "`NOT_REPRODUCIBLE` is a failed/contradicted attempt",
    ))
    no_normative_workflow_enum = "IN_PROGRESS" not in master and "COMPLETE" not in master
    w16_navigation = "W16 tooling accessibility:" in master and f"{PKG_REL}/REPORT.md" in master and f"{PKG_REL}/manifest.json" in master
    canonical_restore_text = (ROOT / CANONICAL_RESTORE).read_text(encoding="utf-8")
    canonical_restore_present = "restore --profiles" in canonical_restore_text and "arena_runtime_manager.py" in canonical_restore_text
    extra_restore_files = sorted(set(restore_files) - {CANONICAL_RESTORE})

    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    readme_links = all(token in readme for token in (
        "Arena W11+ Capability Expansion (2026-12-13)",
        "Arena W12 Operational Instructions Upgrade (2026-12-13)",
        "Arena W13 Autonomous Capability Discovery (2026-12-13)",
        "Arena W14 Capability Exhaustion (2026-12-13)",
        "Arena W15 Capability Continuation (2026-12-14)",
        "Arena W16 Tooling Accessibility (2026-12-14)",
        "Cold start without research history",
    ))
    numstat = git("diff", "--cached", "--numstat", BASE, "--", "README.md").strip().splitlines()
    readme_additive = bool(numstat) and numstat[0].split("\t")[1] == "0"

    intersections = json.loads((ROOT / f"{PKG_REL}/results/pr-intersections.json").read_text(encoding="utf-8"))
    hunk_ownership_ok = bool(intersections.get("ok"))
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    agent_name_present = "Линза-13" in report

    historical_packages_untouched = not any(
        rel.startswith("verification/arena-w14-") or rel.startswith("verification/arena-w15-")
        for rel in files
    )
    historical_receipts_untouched = not any(
        rel.startswith("verification/arena-capability-expansion-2026-12-13/results/")
        and rel.endswith(".json")
        for rel in files
    )
    immutable_manifests_patches_untouched = not any(
        (rel.endswith(".patch") or rel.endswith("/manifest.json")) and not rel.startswith(f"{PKG_REL}/")
        for rel in files
    )
    root_layout_ok = not (ROOT / "tools").exists() and (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file()

    result = {
        "schemaVersion": "2026-12-14-w16-link-check-1",
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "protectedFilesModified": sorted(set(files) & PROTECTED),
        "extraRestoreCommandMarkdown": extra_restore_files,
        "canonicalRestoreFile": CANONICAL_RESTORE,
        "canonicalRestoreCommandPresent": canonical_restore_present,
        "statusReconciliationPresent": status_reconciliation,
        "noNormativeWorkflowEnumInGuide": no_normative_workflow_enum,
        "w16MasterNavigationPresent": w16_navigation,
        "readmeWaveLinksPresent": readme_links,
        "readmeAdditiveOnly": readme_additive,
        "hunkOwnershipOk": hunk_ownership_ok,
        "historicalW14W15PackagesUntouched": historical_packages_untouched,
        "historicalJsonReceiptsUntouched": historical_receipts_untouched,
        "immutableManifestsAndPatchesUntouched": immutable_manifests_patches_untouched,
        "rootLayoutOk": root_layout_ok,
        "agentNameInReport": agent_name_present,
    }
    result["ok"] = (
        not broken
        and not result["protectedFilesModified"]
        and not extra_restore_files
        and canonical_restore_present
        and status_reconciliation
        and no_normative_workflow_enum
        and w16_navigation
        and readme_links
        and readme_additive
        and hunk_ownership_ok
        and historical_packages_untouched
        and historical_receipts_untouched
        and immutable_manifests_patches_untouched
        and root_layout_ok
        and agent_name_present
    )
    (PKG / "results/link-check.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
