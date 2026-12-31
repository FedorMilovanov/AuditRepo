#!/usr/bin/env python3
"""W18: full MAIN→HEAD inventory and external open-PR merge-tree boundary."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w18_common import MAIN_SHA, OWN_DELIVERY_PR, ROOT, git, now, write_receipt  # noqa: E402

REPO = "FedorMilovanov/AuditRepo"


def main() -> int:
    head = git("rev-parse", "HEAD")
    main_sha = git("rev-parse", "origin/main")
    changed = git("diff", "--no-renames", "--name-only", "origin/main...HEAD").splitlines()
    commits = git("rev-list", "--count", "origin/main...HEAD")
    prs = json.loads(subprocess.check_output(
        ["gh", "api", f"repos/{REPO}/pulls?state=open&per_page=100"], cwd=ROOT, text=True
    ))
    external = [p for p in prs if p["number"] != OWN_DELIVERY_PR]
    for pr in external:
        subprocess.run(
            ["git", "-C", str(ROOT), "fetch", "origin", f"refs/pull/{pr['number']}/head:refs/remotes/origin/pr/{pr['number']}"],
            capture_output=True, text=True, check=False,
        )
    merge_results = []
    for pr in external:
        r = subprocess.run(
            ["git", "-C", str(ROOT), "merge-tree", "--write-tree", head, pr["head"]["sha"]],
            text=True, capture_output=True, check=False,
        )
        conflicts = [line for line in (r.stdout + r.stderr).splitlines() if "CONFLICT" in line or "conflict" in line.lower()]
        merge_results.append({
            "number": pr["number"],
            "headSha": pr["head"]["sha"],
            "returnCode": r.returncode,
            "conflictLines": conflicts[:20],
            "clean": r.returncode == 0 and not conflicts,
        })
    receipt = {
        "schemaVersion": "2026-12-15-w18-full-main-integration-1",
        "status": "PARTIAL",
        "generatedAt": now(),
        "headSha": head,
        "mainSha": main_sha,
        "commitCountFromMain": int(commits),
        "changedPathCountFromMain": len(changed),
        "openPrCount": len(prs),
        "externalOpenPrCount": len(external),
        "excludedPrNumbers": [OWN_DELIVERY_PR],
        "mergeTreeResults": merge_results,
        "semanticBoundary": "Clean textual merge is not semantic compatibility. Draft #544 removes the README 'Arena environment readiness' section that all ten project DOC_MAP files now reference; #608 has older-base conflicts that require an integrator decision. No merge performed.",
        "limits": "Structural merge-tree check only; exact-head CI and independent integrator review remain external gates.",
    }
    write_receipt("full-main-integration.json", receipt)
    print(json.dumps({"status": receipt["status"], "changedPathCount": len(changed), "externalPrs": len(external), "cleanMerges": sum(1 for r in merge_results if r["clean"])}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
