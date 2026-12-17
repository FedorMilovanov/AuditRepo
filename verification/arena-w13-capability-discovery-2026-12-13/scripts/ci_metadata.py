#!/usr/bin/env python3
"""W13 read-only GitHub Actions / CI metadata receipt. Creates no run."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
REPO = "FedorMilovanov/AuditRepo"


def api(path, jq=None):
    cmd = ["gh", "api", f"repos/{REPO}/{path}"]
    if jq:
        cmd += ["--jq", jq]
    return json.loads(subprocess.check_output(cmd, text=True))


def main():
    runs = api("actions/runs?per_page=5")
    latest = runs["workflow_runs"][0]
    run_id = latest["id"]
    jobs = api(f"actions/runs/{run_id}/jobs")
    artifacts = api(f"actions/runs/{run_id}/artifacts?per_page=10")
    workflows = api("actions/workflows?per_page=20")
    commit_runs = api(f"commits/{latest['head_sha']}/check-runs?per_page=20")

    out = {
        "schemaVersion": "2026-12-13-w13-ci-metadata",
        "status": "VERIFIED_SESSION_SPECIFIC",
        "method": "gh api read-only; no new workflow, run, artifact download or log download",
        "repository": REPO,
        "latestRuns": [
            {
                "id": r["id"],
                "name": r["name"],
                "headBranch": r["head_branch"],
                "headSha": r["head_sha"],
                "conclusion": r["conclusion"],
                "createdAt": r["created_at"],
                "updatedAt": r["updated_at"],
                "htmlUrl": r["html_url"],
            }
            for r in runs["workflow_runs"]
        ],
        "latestRunJobs": [
            {
                "id": j["id"],
                "name": j["name"],
                "status": j["status"],
                "conclusion": j["conclusion"],
                "startedAt": j["started_at"],
                "completedAt": j["completed_at"],
            }
            for j in jobs.get("jobs", [])
        ],
        "latestRunArtifacts": [
            {"id": a["id"], "name": a["name"], "sizeInBytes": a["size_in_bytes"], "expired": a["expired"]}
            for a in artifacts.get("artifacts", [])
        ],
        "workflows": [
            {"id": w["id"], "name": w["name"], "state": w["state"], "path": w["path"]}
            for w in workflows.get("workflows", [])
        ],
        "headCommitCheckRuns": [
            {"id": c["id"], "name": c["name"], "status": c["status"], "conclusion": c["conclusion"]}
            for c in commit_runs.get("check_runs", [])
        ],
        "limits": [
            "Raw job log bytes and artifact bytes remain BLOCKED by the approved egress/route policy; only metadata was read.",
            "This is repository CI metadata, not W11+/W12/W13 capability validation and not whole-environment readiness.",
            "No new Actions workflow or run was created; no authentication token is published.",
        ],
    }
    RESULTS.mkdir(parents=True, exist_ok=True)
    (RESULTS / "ci.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({
        "status": out["status"],
        "latestRunId": run_id,
        "conclusion": latest["conclusion"],
        "jobs": len(out["latestRunJobs"]),
        "artifacts": len(out["latestRunArtifacts"]),
        "out": str(RESULTS / "ci.json"),
    }, indent=2))


if __name__ == "__main__":
    main()
