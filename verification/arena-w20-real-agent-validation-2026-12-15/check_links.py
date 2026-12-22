#!/usr/bin/env python3
"""Bounded W20 documentation, ownership and additive-correction checks."""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20_common import (  # noqa: E402
    BASE, COMMAND_RU, DOCS_EDITABLE, PKG_REL, PROTECTED, ROOT, SELF_EXCLUDED,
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
            resolved = (path.parent / target_rel).resolve()
            try:
                rel_target = resolved.relative_to(ROOT.resolve()).as_posix()
            except ValueError:
                rel_target = None
            # Self-excluded patch/manifest/final receipts are generated later.
            if rel_target in SELF_EXCLUDED:
                continue
            if not resolved.exists():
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
    runtime = (ROOT / "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md").read_text(encoding="utf-8")
    w13 = (ROOT / "verification/arena-w13-capability-discovery-2026-12-13/REPORT.md").read_text(encoding="utf-8")
    w18 = (ROOT / "verification/arena-w18-audit-response-2026-12-15/REPORT.md").read_text(encoding="utf-8")
    w19 = (ROOT / "verification/arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md").read_text(encoding="utf-8")
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    result = {
        "schemaVersion": "2026-12-15-w20-link-check-1",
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
        "readmeW20Link": "Arena W20 Real-Agent Command Validation" in readme and f"{PKG_REL}/REPORT.md" in readme,
        "masterSection19": "## 19. Dated append 2026-12-15" in master,
        "projectValueW20Routing": "W20 real-agent validation routing" in value,
        "runtimeW20Retirement": "W20 dated correction — unsafe W13 replay retired" in runtime,
        "w13W20Retirement": "W20 dated safety correction" in w13,
        "w18W20Correction": "W20 dated correction — integration and W18 acceptance" in w18,
        "w19W20Correction": "## 8. Dated correction after independent review" in w19,
        "commandInReport": COMMAND_RU in report,
        "protocolInReport": "PROTOCOL.md" in report,
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
        "rootLayoutOk": not (ROOT / "tools").exists() and (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file(),
    }
    result["ok"] = (
        not broken and not protected and not core_edited and not operating_model_edited
        and not workflow_edited and not new_registry
        and all(result["docsAdditiveOnly"].values())
        and all(result[k] for k in [
            "readmeW20Link", "masterSection19", "projectValueW20Routing",
            "runtimeW20Retirement", "w13W20Retirement", "w18W20Correction",
            "w19W20Correction", "commandInReport", "protocolInReport",
            "noDriveContentCommitted", "rootLayoutOk",
        ])
    )
    write_receipt("link-check.json", result)
    print(__import__("json").dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
