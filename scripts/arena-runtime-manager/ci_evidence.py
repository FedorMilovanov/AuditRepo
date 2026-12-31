#!/usr/bin/env python3
"""Read-only GitHub Actions / check-run evidence recovery.

Uses the authenticated `gh api` surface on api.github.com only. It creates no
workflow, no run, no artifact download, and follows no redirect to blocked
asset/log hosts. CI failure is reported as PARTIAL, never as W11+ validation.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import subprocess
from typing import Any

REPO = "FedorMilovanov/AuditRepo"
BASE_MAIN = "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9"


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def gh(endpoint: str, jq: str | None = None, method: str = "GET") -> dict[str, Any]:
    cmd = ["gh", "api", "-X", method, endpoint]
    if jq:
        cmd += ["--jq", jq]
    env = os.environ.copy()
    env["GH_PAGER"] = "cat"
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=120, errors="replace", env=env)
    out = p.stdout.strip()
    try:
        data = json.loads(out) if out else None
    except Exception:
        data = out[:10000]
    return {
        "endpoint": endpoint,
        "exitCode": p.returncode,
        "stdoutSha256": hashlib.sha256(p.stdout.encode("utf-8", "replace")).hexdigest(),
        "stderrHead": p.stderr.strip()[:1000],
        "data": data,
    }


def compact_run(r: dict[str, Any]) -> dict[str, Any]:
    return {k: r.get(k) for k in ["id", "name", "display_title", "event", "status", "conclusion", "head_sha", "head_branch", "created_at", "updated_at", "run_started_at", "html_url", "workflow_id"]}


def compact_check(c: dict[str, Any]) -> dict[str, Any]:
    return {k: c.get(k) for k in ["id", "name", "status", "conclusion", "started_at", "completed_at", "html_url", "output"]}


def recovery_conclusion(latest: dict[str, Any], failing: list[Any], head_sha: str | None) -> str:
    """W16-AUDIT-25: derive the conclusion from the selected run, not a frozen story."""
    conclusion = latest.get("conclusion") or "NOT_TESTED"
    branch = latest.get("head_branch") or "NOT_TESTED"
    run_id = latest.get("id") or "none"
    failing_text = f"{len(failing)} failing check-run(s) for head {head_sha or 'NOT_TESTED'}"
    return (
        "Official API metadata, check-run output, annotations and artifact sizes were recovered read-only. "
        f"The latest listed workflow run id={run_id}, branch={branch}, conclusion={conclusion}; "
        f"{failing_text}. Raw job log and artifact bytes were not downloaded because their routes "
        "redirect outside the approved shell egress set. This is not W11+ validation."
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    calls: dict[str, Any] = {}
    calls["runs"] = gh(f"repos/{REPO}/actions/runs?per_page=8")
    runs = calls["runs"]["data"].get("workflow_runs", []) if isinstance(calls["runs"]["data"], dict) else []
    latest = runs[0] if runs else {}
    run_id = latest.get("id")
    head_sha = latest.get("head_sha") or BASE_MAIN
    calls["latestRun"] = gh(f"repos/{REPO}/actions/runs/{run_id}") if run_id else {"error": "no latest run"}
    calls["jobs"] = gh(f"repos/{REPO}/actions/runs/{run_id}/jobs?per_page=100") if run_id else {"error": "no latest run"}
    calls["artifacts"] = gh(f"repos/{REPO}/actions/runs/{run_id}/artifacts?per_page=100") if run_id else {"error": "no latest run"}
    calls["checkRuns"] = gh(f"repos/{REPO}/commits/{head_sha}/check-runs?per_page=100")
    failing = []
    checks = calls["checkRuns"]["data"].get("check_runs", []) if isinstance(calls["checkRuns"]["data"], dict) else []
    for c in checks:
        if c.get("conclusion") == "failure":
            failing.append(c.get("id"))
    calls["annotations"] = {}
    for cid in failing:
        calls["annotations"][str(cid)] = gh(f"repos/{REPO}/check-runs/{cid}/annotations?per_page=100")
    calls["deployments"] = gh(f"repos/{REPO}/deployments?per_page=3")
    calls["workflowMetadata"] = gh(f"repos/{REPO}/contents/.github/workflows/infra.yml?ref={head_sha}")

    artifact_list = calls["artifacts"]["data"].get("artifacts", []) if isinstance(calls["artifacts"]["data"], dict) else []
    job_list = calls["jobs"]["data"].get("jobs", []) if isinstance(calls["jobs"]["data"], dict) else []
    workflow_meta = calls["workflowMetadata"]["data"] if isinstance(calls["workflowMetadata"]["data"], dict) else {}
    receipt = {
        "generatedAt": now(),
        "repo": REPO,
        "baseMainSha": BASE_MAIN,
        "latestRun": compact_run(latest) if latest else None,
        "recentRuns": [compact_run(r) for r in runs],
        "jobs": [{k: j.get(k) for k in ["id", "name", "status", "conclusion", "started_at", "completed_at", "html_url"]} for j in job_list],
        "artifacts": [{k: a.get(k) for k in ["id", "name", "size_in_bytes", "expired", "created_at", "updated_at"]} for a in artifact_list],
        "checkRuns": [compact_check(c) for c in checks],
        "failingCheckRunIds": failing,
        "annotations": {k: v["data"] for k, v in calls["annotations"].items()},
        "deploymentsReturnedCount": (
            calls["deployments"]["data"].get("total_count")
            if isinstance(calls["deployments"]["data"], dict)
            else len(calls["deployments"]["data"]) if isinstance(calls["deployments"]["data"], list) else None
        ),
        "workflowFile": {k: workflow_meta.get(k) for k in ["name", "path", "sha", "size", "type", "url"]},
        "apiCalls": {k: {"endpoint": v.get("endpoint"), "exitCode": v.get("exitCode"), "stdoutSha256": v.get("stdoutSha256"), "stderrHead": v.get("stderrHead")} for k, v in calls.items() if isinstance(v, dict) and "endpoint" in v},
        "status": "PARTIAL",
        "recoveryConclusion": recovery_conclusion(latest, failing, head_sha),
        "limits": [
            "No new GitHub Actions workflow or run was created for W11+.",
            "No artifact ZIP route, no blocked host, no credential was used.",
            "Log/artifact byte recovery remains BLOCKED; metadata recovery does not prove a green CI.",
            "Node.js 20 deprecation annotation is recorded, not fixed.",
        ],
    }
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "status": receipt["status"], "latestRun": receipt["latestRun"], "failingChecks": failing, "sha256": hashlib.sha256(out.read_bytes()).hexdigest()}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
