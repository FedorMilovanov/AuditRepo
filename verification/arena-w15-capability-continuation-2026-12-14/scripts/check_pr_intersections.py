#!/usr/bin/env python3
"""Recheck open PR file intersections for W15 from the live GitHub API.

Usage: gh auth must already be configured. The script writes a compact result to
stdout and optionally to "$W15_PREFIX/results/pr-intersections.json". It is a
read-only coordination check, not a conflict or ownership decision.
"""
from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

REPO = "FedorMilovanov/AuditRepo"
W15_FILES = {
    "references/ARENA_HOST_TOOLS_NETWORK.md",
    "references/ARENA_BROWSER_READINESS.md",
    "references/ARENA_DOCUMENTS_PDF_OCR.md",
    "references/ARENA_TOOLING_PROFILING.md",
    "references/CAPABILITY_MATRIX.md",
    "references/ARENA_ENVIRONMENT_PASSPORT.md",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md",
}


def gh_api(path: str):
    out = subprocess.check_output(["gh", "api", path], text=True)
    return json.loads(out)


def main() -> int:
    prs = gh_api(f"repos/{REPO}/pulls?state=open&per_page=100")
    intersecting = []
    for pr in prs:
        number = pr["number"]
        files = gh_api(f"repos/{REPO}/pulls/{number}/files?per_page=100")
        common = sorted({f["filename"] for f in files} & W15_FILES)
        if common:
            intersecting.append({"number": number, "head": pr["head"]["sha"], "files": common})
    result = {
        "schemaVersion": "2026-12-14-w15-pr-intersections-1",
        "openPrCount": len(prs),
        "w15CanonicalFiles": sorted(W15_FILES),
        "intersections": intersecting,
        "limits": "A shared file does not imply a hunk conflict; W15 uses dated append sections and does not touch earlier PR hunks.",
    }
    prefix = os.environ.get("W15_PREFIX")
    if prefix:
        dest = Path(prefix) / "results" / "pr-intersections.json"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
