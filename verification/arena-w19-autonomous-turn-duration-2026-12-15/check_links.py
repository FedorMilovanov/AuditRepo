#!/usr/bin/env python3
"""Bounded W19 documentation, ownership and no-new-regulation checks."""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w19_common import (  # noqa: E402
    BASE, COMMAND_RU, DOCS_EDITABLE, PKG_REL, PROTECTED, ROOT,
    changed_files, git, write_receipt,
)

LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


def additive(rel: str) -> bool:
    lines = git("diff", "--cached", "--numstat", BASE, "--", rel).splitlines()
    return bool(lines) and lines[0].split("\t")[1] == "0"


def main() -> int:
    files = changed_files()
    broken = []
    for rel in files:
        path = ROOT / rel
        if not path.is_file() or path.suffix != ".md":
            continue
        for match in LINK.finditer(path.read_text(encoding="utf-8")):
            url = match.group(1).strip().split()[0]
            if url.startswith(("http://", "https://", "mailto:", "data:", "#")):
                continue
            target_rel = url.split("#", 1)[0]
            if not target_rel:
                continue
            if not (path.parent / target_rel).resolve().exists():
                broken.append({"file": rel, "link": url})
    protected = sorted(set(files) & PROTECTED)
    core_edited = "references/ARENA_CORE_PROMPT.md" in files
    operating_model_edited = "AUDITREPO_OPERATING_MODEL.md" in files
    workflow_edited = any(p.startswith(".github/workflows/") for p in files)
    new_registry = any(
        p.endswith(("AGENTS.md", "COMMANDS.md")) or ("REGISTRY" in p and p.endswith(".md"))
        for p in files
    )
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    master = (ROOT / "references/ARENA_AGENT_MASTER_PROMPT.md").read_text(encoding="utf-8")
    value = (ROOT / "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md").read_text(encoding="utf-8")
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    result = {
        "schemaVersion": "2026-12-15-w19-link-check-1",
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "protectedFilesModified": protected,
        "coreEdited": core_edited,
        "operatingModelEdited": operating_model_edited,
        "workflowEdited": workflow_edited,
        "newRegistryOrCommandDoc": new_registry,
        "docsAdditiveOnly": {rel: additive(rel) for rel in sorted(DOCS_EDITABLE)},
        "readmeW19Link": "Arena W19 Autonomous-Turn Duration" in readme and f"{PKG_REL}/REPORT.md" in readme,
        "masterW19Navigation": "W19 autonomous-turn research" in master and f"{PKG_REL}/REPORT.md" in master,
        "masterSection18": "## 18. Dated append 2026-12-15" in master,
        "projectValueW19Routing": "W19 autonomous-turn routing" in value,
        "commandInReport": COMMAND_RU in report,
        "commandInMaster": COMMAND_RU in master,
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
        "rootLayoutOk": not (ROOT / "tools").exists() and (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file(),
    }
    result["ok"] = (
        not broken and not protected and not core_edited and not operating_model_edited
        and not workflow_edited and not new_registry
        and all(result["docsAdditiveOnly"].values())
        and result["readmeW19Link"] and result["masterW19Navigation"] and result["masterSection18"]
        and result["projectValueW19Routing"] and result["commandInReport"] and result["commandInMaster"]
        and result["noDriveContentCommitted"] and result["rootLayoutOk"]
    )
    write_receipt("link-check.json", result)
    print(__import__("json").dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
