#!/usr/bin/env python3
"""Durable read-only file map for all open PRs at W13 integration time.

Uses only authenticated GitHub API metadata. No PR head checkout, no writer
lease, no patch application and no secret publication.
"""
from __future__ import annotations

import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "verification/arena-w13-capability-discovery-2026-12-13/results/open-pr-file-map.json"
REPO = "FedorMilovanov/AuditRepo"


def api(path: str):
    return json.loads(
        subprocess.check_output(["gh", "api", f"repos/{REPO}/{path}"], text=True)
    )


def main() -> int:
    prs = api("pulls?state=open&per_page=100")
    file_to_prs: dict[str, list[int]] = {}
    pulls = []
    for pr in prs:
        number = pr["number"]
        files = api(f"pulls/{number}/files?per_page=100")
        filenames = sorted(f["filename"] for f in files)
        for filename in filenames:
            file_to_prs.setdefault(filename, []).append(number)
        pulls.append(
            {
                "number": number,
                "title": pr["title"],
                "headRef": pr["head"]["ref"],
                "baseRef": pr["base"]["ref"],
                "headSha": pr["head"]["sha"],
                "baseSha": pr["base"]["sha"],
                "files": filenames,
            }
        )
    out = {
        "schemaVersion": "2026-12-13-w13-open-pr-file-map-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "repository": REPO,
        "method": "gh api read-only; no checkout, merge, write or secret publication",
        "openPrCount": len(prs),
        "pulls": pulls,
        "fileToPrs": {k: sorted(set(v)) for k, v in sorted(file_to_prs.items())},
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "openPrCount": len(prs), "mappedFiles": len(out["fileToPrs"]), "out": str(OUT.relative_to(ROOT))}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
