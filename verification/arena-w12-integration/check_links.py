#!/usr/bin/env python3
"""Bounded documentation checks for the W12-only integration package.

Read-only: resolves relative Markdown links, confirms that W12 did not edit
owner-protected files, and confirms restore commands live only in the
canonical Runtime Manager document. No network, CI, or system changes.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

BASE = "0924bfe5bb3a3f8d41d3ad639447c4fe1bc1836e"
ROOT = Path(__file__).resolve().parents[2]
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
FORBIDDEN = {
    "README.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "references/ARENA_CORE_PROMPT.md",
    "references/CAPABILITY_MATRIX.md",
    "references/ARENA_DOCUMENTS_PDF_OCR.md",
    "references/ARENA_HOST_TOOLS_NETWORK.md",
    "references/ARENA_GIT_WORKFLOW.md",
    "references/ARENA_COLLABORATIVE_WORKFLOW.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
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
    status_dimensions = all(
        token in master
        for token in (
            "### 0.1 Status dimensions",
            "**Capability status**",
            "**Workflow state**",
            "**Scope**",
            "`NOT_REPRODUCIBLE`",
        )
    )
    not_reproducible_context = "Do **not** automatically equate it with `BLOCKED`" in master
    result = {
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "forbiddenModified": sorted(set(files) & FORBIDDEN),
        "restoreCommandFiles": sorted(restore_files),
        "canonicalRestoreFile": CANONICAL_RESTORE,
        "statusDimensionsPresent": status_dimensions,
        "notReproducibleContextPresent": not_reproducible_context,
    }
    result["ok"] = (
        not broken
        and not result["forbiddenModified"]
        and restore_files == [CANONICAL_RESTORE]
        and status_dimensions
        and not_reproducible_context
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
