#!/usr/bin/env python3
"""Bounded W17 documentation, ownership and boundary checks."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w17_common import (  # noqa: E402
    BASE, CANONICAL_RESTORE, INTERSECTIONS_REL, PKG_REL, PROTECTED, ROOT,
    changed_files, git, write_receipt,
)

LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
MARK = "## Arena tooling (W17, 2026-12-14)"


def main() -> int:
    files = changed_files()
    broken, restore_files = [], []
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
    no_normative_enum = "IN_PROGRESS" not in master and "COMPLETE" not in master
    w17_navigation = "W17 cross-project access" in master and f"{PKG_REL}/REPORT.md" in master and "## 16. Dated append 2026-12-14" in master
    canonical = (ROOT / CANONICAL_RESTORE).read_text(encoding="utf-8")
    canonical_restore_present = "restore --profiles" in canonical and "arena_runtime_manager.py" in canonical
    extra_restore_files = sorted(set(restore_files) - {CANONICAL_RESTORE})

    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    readme_w17 = "Arena W17 Cross-Project Access" in readme and f"{PKG_REL}/REPORT.md" in readme
    project_entrypoint = "**Project entrypoint:**" in readme
    numstat = git("diff", "--cached", "--numstat", BASE, "--", "README.md").strip().splitlines()
    readme_additive = bool(numstat) and numstat[0].split("\t")[1] == "0"

    intersections = json.loads((ROOT / INTERSECTIONS_REL).read_text(encoding="utf-8"))
    hunk_ownership_ok = bool(intersections.get("ok"))
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    agent_name_present = "Линза-13" in report

    doc_maps = sorted((ROOT / "projects").glob("*/DOC_MAP.md"))
    all_doc_maps_marked = len(doc_maps) == 10 and all(MARK in p.read_text(encoding="utf-8") for p in doc_maps)
    historical_waves_untouched = not any(
        rel.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-"))
        for rel in files
    )
    historical_receipts_untouched = not any(
        rel.startswith("verification/arena-capability-expansion-2026-12-13/results/") and rel.endswith(".json")
        for rel in files
    )
    immutable_untouched = not any(
        (rel.endswith(".patch") or rel.endswith("/manifest.json")) and not rel.startswith(f"{PKG_REL}/")
        for rel in files
    )
    root_layout_ok = not (ROOT / "tools").exists() and (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file()

    result = {
        "schemaVersion": "2026-12-14-w17-link-check-1",
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "protectedFilesModified": sorted(set(files) & PROTECTED),
        "extraRestoreCommandMarkdown": extra_restore_files,
        "canonicalRestoreFile": CANONICAL_RESTORE,
        "canonicalRestoreCommandPresent": canonical_restore_present,
        "statusReconciliationPresent": status_reconciliation,
        "noNormativeWorkflowEnumInGuide": no_normative_enum,
        "w17MasterNavigationPresent": w17_navigation,
        "readmeW17LinkPresent": readme_w17,
        "readmeProjectEntrypointPresent": project_entrypoint,
        "readmeAdditiveOnly": readme_additive,
        "hunkOwnershipOk": hunk_ownership_ok,
        "projectDocMapCount": len(doc_maps),
        "allProjectDocMapsHaveW17Marker": all_doc_maps_marked,
        "historicalW14W15W16PackagesUntouched": historical_waves_untouched,
        "historicalJsonReceiptsUntouched": historical_receipts_untouched,
        "immutableManifestsAndPatchesUntouched": immutable_untouched,
        "rootLayoutOk": root_layout_ok,
        "agentNameInReport": agent_name_present,
    }
    result["ok"] = (
        not broken
        and not result["protectedFilesModified"]
        and not extra_restore_files
        and canonical_restore_present
        and status_reconciliation
        and no_normative_enum
        and w17_navigation
        and readme_w17
        and project_entrypoint
        and readme_additive
        and hunk_ownership_ok
        and all_doc_maps_marked
        and historical_waves_untouched
        and historical_receipts_untouched
        and immutable_untouched
        and root_layout_ok
        and agent_name_present
    )
    write_receipt("link-check.json", result)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
