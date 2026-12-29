#!/usr/bin/env python3
"""W18: verify the real navigation route from a published immutable commit."""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w18_common import ROOT, now, write_receipt  # noqa: E402

LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
ENTRY = "projects/milovi-cake/DOC_MAP.md"


def links(tree: Path, rel: str) -> list[str]:
    text = (tree / rel).read_text(encoding="utf-8")
    out = []
    for u in LINK.findall(text):
        url = u.strip().split()[0]
        if url.startswith(("http://", "https://", "mailto:", "data:", "#")):
            continue
        target_rel = url.split("#", 1)[0]
        if not target_rel:
            continue
        target = (tree / rel).parent / target_rel
        out.append({"url": url, "resolved": str(target.resolve()), "exists": target.resolve().exists()})
    return out


def has_link(items: list[dict], needle: str) -> bool:
    return any(needle in x["url"] for x in items)


def main() -> int:
    commit = subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD"], text=True).strip()
    tree_sha = subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD^{tree}"], text=True).strip()
    archive = subprocess.check_output(["git", "-C", str(ROOT), "archive", "--format=tar", commit])
    with tempfile.TemporaryDirectory(prefix="arena-w18-navigation-") as td:
        tree = Path(td) / "tree"
        tree.mkdir()
        subprocess.run(["tar", "-x", "-C", str(tree)], input=archive, check=True)
        docs = {
            "docMap": links(tree, ENTRY),
            "readme": links(tree, "README.md"),
            "guide": links(tree, "references/ARENA_AGENT_MASTER_PROMPT.md"),
            "matrix": links(tree, "references/CAPABILITY_MATRIX.md"),
            "runtime": links(tree, "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md"),
        }
        checks = {
            "allLocalLinksResolve": all(x["exists"] for items in docs.values() for x in items),
            "docMapToReadme": has_link(docs["docMap"], "../../README.md"),
            "readmeToGuide": has_link(docs["readme"], "ARENA_AGENT_MASTER_PROMPT.md"),
            "readmeToMatrix": has_link(docs["readme"], "CAPABILITY_MATRIX.md"),
            "readmeToRuntime": has_link(docs["readme"], "RUNTIME_MANAGER.md"),
            "guideToMatrix": has_link(docs["guide"], "CAPABILITY_MATRIX.md"),
            "guideToRuntime": has_link(docs["guide"], "RUNTIME_MANAGER.md"),
            "matrixToRuntimeOrModules": has_link(docs["matrix"], "RUNTIME_MANAGER.md") or has_link(docs["matrix"], "ARENA_DOCUMENTS_PDF_OCR.md"),
        }
    receipt = {
        "schemaVersion": "2026-12-15-w18-navigation-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "sourceCommitSha": commit,
        "sourceTreeSha": tree_sha,
        "entrypoint": ENTRY,
        "checks": checks,
        "documents": {k: {"linkCount": len(v), "broken": [x["url"] for x in v if not x["exists"]]} for k, v in docs.items()},
        "limits": "Static link continuity from a published immutable commit; an actual no-history agent's choices are a separate witness.",
    }
    write_receipt("navigation.json", receipt)
    print(json.dumps({"status": receipt["status"], "checks": checks, "commit": commit, "tree": tree_sha}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
