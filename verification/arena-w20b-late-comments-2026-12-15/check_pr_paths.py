#!/usr/bin/env python3
"""Path-level open-PR ownership recheck for W20B (read-only GitHub API)."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20b_common import OWN_DELIVERY_PR, ROOT, comparable_files, now, write_receipt  # noqa: E402

REPO = "FedorMilovanov/AuditRepo"


def api_pages(endpoint):
    raw = subprocess.check_output(["gh", "api", endpoint, "--paginate"], cwd=ROOT, text=True)
    dec = json.JSONDecoder()
    i, out = 0, []
    while i < len(raw):
        while i < len(raw) and raw[i].isspace():
            i += 1
        if i >= len(raw):
            break
        v, j = dec.raw_decode(raw, i)
        out += v if isinstance(v, list) else [v]
        i = j
    return out


def main() -> int:
    prs = api_pages(f"repos/{REPO}/pulls?state=open&per_page=100")
    external = [p for p in prs if p["number"] != OWN_DELIVERY_PR]
    w20b = set(comparable_files())
    rows = []
    for pr in external:
        files = api_pages(f"repos/{REPO}/pulls/{pr['number']}/files?per_page=100")
        paths = sorted({f["filename"] for f in files} & w20b)
        rows.append({"number": pr["number"], "headSha": pr["head"]["sha"], "changedFileCount": len(files), "w20bPathIntersections": paths})
    intersections = [r for r in rows if r["w20bPathIntersections"]]
    receipt = {
        "schemaVersion": "2026-12-15-w20b-pr-path-recheck-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if not intersections else "PARTIAL",
        "ok": not intersections,
        "generatedAt": now(),
        "openPrCount": len(prs),
        "externalOpenPrCount": len(external),
        "excludedPrNumbers": [OWN_DELIVERY_PR],
        "w20bChangedFileCount": len(w20b),
        "intersections": intersections,
        "method": "GitHub REST file lists for every external open PR; path-level recheck only. W20 retained the full hunk/3-way check from W19 base; W20B adds no README/CORE/workflow change.",
        "limits": "Path overlap is not semantic compatibility; independent integrator review and merge remain external.",
    }
    write_receipt("pr-path-recheck.json", receipt)
    print(json.dumps({"ok": receipt["ok"], "openPrCount": len(prs), "external": len(external), "w20bChangedFileCount": len(w20b), "intersections": len(intersections)}, ensure_ascii=False, indent=2))
    return 0 if receipt["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
