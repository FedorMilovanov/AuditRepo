#!/usr/bin/env python3
"""Bounded W18 documentation, ownership and boundary checks."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w18_common import (  # noqa: E402
    BASE, CANONICAL_RESTORE, PKG_REL, PROTECTED, ROOT, changed_files, git, write_receipt,
)

LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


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
    w18_navigation = "W18 independent-audit response" in master and f"{PKG_REL}/REPORT.md" in master and "## 17. Dated append 2026-12-15" in master
    canonical = (ROOT / CANONICAL_RESTORE).read_text(encoding="utf-8")
    canonical_restore_present = "restore --profiles" in canonical and "arena_runtime_manager.py" in canonical
    extra_restore_files = sorted(set(restore_files) - {CANONICAL_RESTORE})
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    readme_w18 = "Arena W18 Independent-Audit Response" in readme and f"{PKG_REL}/REPORT.md" in readme
    numstat = git("diff", "--cached", "--numstat", BASE, "--", "README.md").strip().splitlines()
    readme_additive = bool(numstat) and numstat[0].split("\t")[1] == "0"
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    agent_name = "Линза-13" in report
    findings = json.loads((ROOT / f"{PKG_REL}/results/findings-map.json").read_text(encoding="utf-8"))
    findings_ok = findings["findingCount"] == 32 and findings["statusCounts"]["PARTIAL"] > 0
    historical_receipts_untouched = not any(
        rel.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-", "verification/arena-w17-"))
        and rel.endswith(".json") and "/results/" in rel
        for rel in files
    )
    immutable_untouched = not any(
        (rel.endswith(".patch") or rel.endswith("/manifest.json")) and not rel.startswith(f"{PKG_REL}/")
        for rel in files
    )
    root_layout_ok = not (ROOT / "tools").exists() and (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file()
    result = {
        "schemaVersion": "2026-12-15-w18-link-check-1",
        "baseHead": BASE,
        "changedFileCount": len(files),
        "markdownFileCount": sum(1 for f in files if f.endswith(".md")),
        "brokenLinks": broken,
        "protectedFilesModified": sorted(set(files) & PROTECTED),
        "extraRestoreCommandMarkdown": extra_restore_files,
        "canonicalRestoreCommandPresent": canonical_restore_present,
        "w18MasterNavigationPresent": w18_navigation,
        "readmeW18LinkPresent": readme_w18,
        "readmeAdditiveOnly": readme_additive,
        "agentNameInReport": agent_name,
        "findingsMapOk": findings_ok,
        "historicalWaveJsonReceiptsUntouched": historical_receipts_untouched,
        "immutableManifestsAndPatchesUntouched": immutable_untouched,
        "rootLayoutOk": root_layout_ok,
    }
    result["ok"] = (
        not broken and not result["protectedFilesModified"] and not extra_restore_files
        and canonical_restore_present and w18_navigation and readme_w18 and readme_additive
        and agent_name and findings_ok and historical_receipts_untouched
        and immutable_untouched and root_layout_ok
    )
    write_receipt("link-check.json", result)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
