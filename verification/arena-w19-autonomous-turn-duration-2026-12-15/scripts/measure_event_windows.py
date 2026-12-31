#!/usr/bin/env python3
"""W19: collect exact lower-bound delivery windows from GitHub events."""
from __future__ import annotations

import json
import subprocess
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w19_common import BASE, MAIN_SHA, OWN_DELIVERY_PR, ROOT, now, write_receipt  # noqa: E402

REPO = "FedorMilovanov/AuditRepo"
WAVES = {
    "W16": {"head": "aff29a17a814e21d60aedceb308f90e5b070cbc2", "finalComment": 7715604611},
    "W17": {"head": "22f96199116da9c138717f4aa89cf0d6b31aaf22", "finalComment": 7724451772},
    "W18": {"head": "6cd0f33959c788c71beff19f9fd05d4ad2510ce0", "finalComment": 7731565635},
}


def gh(*args):
    return subprocess.check_output(["gh", "api", *args], cwd=ROOT, text=True)


def parse_time(s: str) -> datetime:
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def main() -> int:
    comments = json.loads(gh(f"repos/{REPO}/issues/{OWN_DELIVERY_PR}/comments?per_page=100"))
    by_id = {c["id"]: c for c in comments}
    rows = []
    for wave, meta in WAVES.items():
        commit = json.loads(gh(f"repos/{REPO}/commits/{meta['head']}"))
        final = by_id.get(meta["finalComment"])
        if not final:
            raise SystemExit(f"missing final comment {meta['finalComment']}")
        start = parse_time(commit["commit"]["committer"]["date"])
        end = parse_time(final["created_at"])
        rows.append({
            "wave": wave,
            "headSha": meta["head"],
            "commitTime": commit["commit"]["committer"]["date"],
            "finalCommentId": meta["finalComment"],
            "finalCommentTime": final["created_at"],
            "commitToFinalCommentSeconds": int((end - start).total_seconds()),
            "finalCommentExcerpt": final["body"][:160].replace("\n", " "),
        })
    actions = {}
    for run_id, label in (("49405408759", "W16 preflight"), ("49405408789", "W16 validate"), ("49468802732", "W17 preflight"), ("49468802748", "W17 validate"), ("49516215694", "W18 preflight"), ("49516215528", "W18 validate")):
        d = json.loads(gh(f"repos/{REPO}/actions/runs/{run_id}"))
        actions[label] = {
            "runId": int(run_id),
            "conclusion": d["conclusion"],
            "createdAt": d["created_at"],
            "updatedAt": d["updated_at"],
        }
    receipt = {
        "schemaVersion": "2026-12-15-w19-event-windows-1",
        "status": "PARTIAL",
        "generatedAt": now(),
        "source": "GitHub commits, PR #762 issue comments and Actions runs",
        "measurement": "commit → final wave comment is only a lower bound; GitHub does not expose exact user-turn start, model/tool call log or command count",
        "ownerObservation": "W16–W18 turns reported as 41–70 minutes and 36–74 commands; MAX GB turns as 40–100 seconds. Independently NOT_TESTED here.",
        "waves": rows,
        "actions": actions,
        "limits": "Do not treat these post-commit windows as full turn durations or as proof of a platform timeout.",
    }
    write_receipt("event-windows.json", receipt)
    print(json.dumps({"status": receipt["status"], "waves": [(r["wave"], r["commitToFinalCommentSeconds"]) for r in rows]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
