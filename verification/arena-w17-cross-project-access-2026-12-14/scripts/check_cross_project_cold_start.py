#!/usr/bin/env python3
"""W17 cold-start replay starting from one active project DOC_MAP."""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w17_common import ROOT, now, sha256, write_receipt  # noqa: E402

ENTRY_REL = "projects/milovi-cake/DOC_MAP.md"
MARK = "## Arena tooling (W17, 2026-12-14)"
EXPECTED_CATALOG_SHA = "9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a"
RUNTIME_MANAGER_REL = "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md"
MANAGER_REL = "scripts/arena-runtime-manager/arena_runtime_manager.py"
CATALOG_REL = "scripts/arena-runtime-manager/runtime-catalog.json"
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
CENTRAL_TARGETS = {
    "README.md",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "references/CAPABILITY_MATRIX.md",
    "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md",
}


def resolve_local_links(tree: Path, source_rel: str, section: str | None = None) -> dict:
    """Verify that a document's local links resolve inside the extracted tree."""
    text = (tree / source_rel).read_text(encoding="utf-8")
    if section:
        text = text.split(section, 1)[1] if section in text else ""
    links = [u.strip().split()[0] for u in LINK.findall(text)]
    resolved = {}
    for url in links:
        if url.startswith(("http://", "https://", "mailto:", "data:", "#")):
            continue
        rel = url.split("#", 1)[0]
        if not rel:
            continue
        target = (tree / source_rel).parent / rel
        resolved[url] = target.resolve().exists()
    return {"source": source_rel, "links": resolved, "allResolve": all(resolved.values()) and bool(resolved)}


def run(args, cwd: Path, env=None, timeout: int = 900) -> dict:
    p = subprocess.run(args, cwd=str(cwd), env=env, text=True, capture_output=True, timeout=timeout)
    return {
        "args": [str(a) for a in args],
        "returncode": p.returncode,
        "stdoutTail": p.stdout[-1200:],
        "stderrTail": p.stderr[-1200:],
    }


def main() -> int:
    unstaged = subprocess.run(["git", "-C", str(ROOT), "diff", "--quiet"], capture_output=True).returncode
    if unstaged != 0:
        raise SystemExit("stage all W17 changes before cross-project replay; unstaged diff present")
    tree_sha = subprocess.check_output(["git", "-C", str(ROOT), "write-tree"], text=True).strip()
    archive = subprocess.check_output(["git", "-C", str(ROOT), "archive", "--format=tar", tree_sha])
    tmp = Path(tempfile.mkdtemp(prefix="arena-w17-cross-project-"))
    tree = tmp / "tree"
    tree.mkdir()
    subprocess.run(["tar", "-x", "-C", str(tree)], input=archive, check=True)

    entry = (tree / ENTRY_REL).read_text(encoding="utf-8")
    section = entry.split(MARK, 1)[1] if MARK in entry else ""
    links = [u.strip().split()[0] for u in LINK.findall(section)]
    readme = (tree / "README.md").read_text(encoding="utf-8")
    guide = (tree / "references/ARENA_AGENT_MASTER_PROMPT.md").read_text(encoding="utf-8")
    matrix = (tree / "references/CAPABILITY_MATRIX.md").read_text(encoding="utf-8")
    runtime = (tree / RUNTIME_MANAGER_REL).read_text(encoding="utf-8")
    doc_maps = sorted((tree / "projects").glob("*/DOC_MAP.md"))

    doc_links = resolve_local_links(tree, ENTRY_REL, MARK)
    readme_links = resolve_local_links(tree, "README.md")
    guide_links = resolve_local_links(tree, "references/ARENA_AGENT_MASTER_PROMPT.md")
    checks = {
        "allTenDocMapsHaveW17Marker": len(doc_maps) == 10 and all(MARK in p.read_text(encoding="utf-8") for p in doc_maps),
        "projectDocMapLinksToReadme": "../../README.md" in links and (tree / "README.md").is_file(),
        "docMapLocalLinksResolve": doc_links["allResolve"],
        "readmeLocalLinksResolve": readme_links["allResolve"],
        "guideLocalLinksResolve": guide_links["allResolve"],
        "readmeLinksToGuideMatrixRuntime": all(any(target in u for u in readme_links["links"]) for target in ("ARENA_AGENT_MASTER_PROMPT.md", "CAPABILITY_MATRIX.md", "RUNTIME_MANAGER.md")),
        "centralTargetsExist": all((tree / rel).is_file() for rel in CENTRAL_TARGETS),
        "projectDocMapHasNoRestoreCommand": "restore --profiles" not in entry and "arena_runtime_manager.py" not in entry,
        "readmeW17WaveLink": "Arena W17 Cross-Project Access" in readme,
        "readmeProjectEntrypointSentence": "**Project entrypoint:**" in readme,
        "guideTaskRouting": "### 5.2 Task-to-capability routing" in guide,
        "guideW17Append": "## 16. Dated append 2026-12-14 — W17 cross-project access" in guide,
        "matrixSingleIndex": "single capability index" in guide and "## 1i. W16 tooling accessibility" in matrix,
        "canonicalRestoreSource": "restore --profiles" in runtime and "arena_runtime_manager.py" in runtime,
        "rootToolsAbsent": not (tree / "tools").exists(),
        "managerAtCanonicalPath": (tree / MANAGER_REL).is_file(),
    }
    catalog_sha = sha256(tree / CATALOG_REL)
    checks["catalogShaMatches"] = catalog_sha == EXPECTED_CATALOG_SHA

    prefix = tmp / "prefix"
    restore_receipt = tmp / "restore-receipt.json"
    restore = run(
        [sys.executable, MANAGER_REL, "restore", "--profiles", "ocr",
         "--prefix", str(prefix), "--out", str(restore_receipt)],
        cwd=tree, timeout=900,
    )
    restore_data = json.loads(restore_receipt.read_text(encoding="utf-8")) if restore_receipt.is_file() else {}
    checks["restoreVerified"] = (
        restore["returncode"] == 0
        and restore_data.get("status") == "VERIFIED_SESSION_SPECIFIC"
        and restore_data.get("profiles") == ["ocr"]
        and not restore_data.get("blockedArtifacts")
    )
    env = os.environ.copy()
    env["NODE_PATH"] = str(prefix / "node_modules")
    module = run(
        ["node", "-e", "require('tesseract.js'); console.log('tesseract-js-loaded')"],
        cwd=tree, env=env, timeout=120,
    )
    checks["restoredModuleLoads"] = module["returncode"] == 0 and "tesseract-js-loaded" in module["stdoutTail"]

    receipt = {
        "schemaVersion": "2026-12-14-w17-cross-project-cold-start-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "sourceStagedTreeSha": tree_sha,
        "sourceTree": "git archive of the staged index; no research history or old /tmp prefix reused",
        "entrypoint": ENTRY_REL,
        "routeLinkResolution": {"docMap": doc_links, "readme": readme_links, "guide": guide_links},
        "entrypointRoute": [
            ENTRY_REL,
            "README.md",
            "references/ARENA_AGENT_MASTER_PROMPT.md §5.2 / §16",
            "references/CAPABILITY_MATRIX.md",
            RUNTIME_MANAGER_REL,
        ],
        "checks": checks,
        "catalogPath": CATALOG_REL,
        "catalogSha256": catalog_sha,
        "restoreProfile": "ocr",
        "restoreReceiptStatus": restore_data.get("status"),
        "verifiedArtifactCount": len(restore_data.get("verifiedArtifacts", [])),
        "blockedArtifactCount": len(restore_data.get("blockedArtifacts", [])),
        "installCommandReturnCodes": [c.get("exitCode") for c in restore_data.get("installCommands", [])],
        "moduleLoadOutput": module["stdoutTail"].strip(),
        "temporaryPrefix": str(prefix),
        "noOldTempPrefix": True,
        "limits": "One active project DOC_MAP, one ocr profile and one Node module-load smoke from a fresh tree; not all projects, all profiles, full W11+ matrix, general readiness or project acceptance.",
        "commands": {"restore": restore, "moduleLoad": module},
    }
    write_receipt("cross-project-cold-start.json", receipt)
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"status": receipt["status"], "checks": checks, "tree": tree_sha}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
