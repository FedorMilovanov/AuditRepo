#!/usr/bin/env python3
"""Validate one real-agent W20 submission against the frozen 12-unit task.

This checker verifies evidence, not an agent's identity or internal state. It
does not simulate an agent and never turns a missing credit/command meter into
a fabricated number.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
TASK = PKG / "task.json"
SCHEMA = "2026-12-15-w20-real-agent-submission-1"
STOP_REASONS = {
    "workExhausted", "externalGate", "ownerDecision", "BLOCKED",
    "CI/review/merge/HOLD", "prematureSummary", "other",
}


def iso(value: str) -> dt.datetime:
    return dt.datetime.fromisoformat(value.replace("Z", "+00:00"))


def metric_ok(value, source: str, status: str, allow_null: bool) -> bool:
    if value is None:
        return allow_null and status == "NOT_TESTED"
    return (
        isinstance(value, (int, float)) and value >= 0
        and isinstance(source, str) and bool(source.strip())
        and status in {"VERIFIED_SESSION_SPECIFIC", "PARTIAL"}
    )


def local_recompute(unit: dict) -> str:
    p = ROOT / unit["path"]
    if not p.is_file():
        return "NOT_TESTED"
    actual = hashlib.sha256(p.read_bytes()).hexdigest()
    try:
        blob = subprocess.check_output(["git", "-C", str(ROOT), "hash-object", str(p)], text=True).strip()
    except Exception:
        return "PARTIAL"
    return "VERIFIED_SESSION_SPECIFIC" if actual == unit["expectedSha256"] and blob == unit["expectedGitBlobSha"] else "BLOCKED"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("submission", type=Path)
    ap.add_argument("--out", type=Path)
    args = ap.parse_args()
    task = json.loads(TASK.read_text(encoding="utf-8"))
    sub = json.loads(args.submission.read_text(encoding="utf-8"))
    units = {u["id"]: u for u in task["units"]}
    problems: list[str] = []
    checks: dict[str, bool] = {}

    checks["schema"] = sub.get("schemaVersion") == SCHEMA
    checks["arm"] = sub.get("arm") in {"control", "command"}
    checks["taskBinding"] = sub.get("taskVersion") == task["schemaVersion"] and sub.get("sourceCommitSha") == task["sourceCommitSha"]
    checks["opaqueAlias"] = isinstance(sub.get("agentAlias"), str) and bool(sub["agentAlias"].strip()) and not any(
        k.lower() in {"model", "provider", "modelversion", "modelfamily"} for k in sub
    )
    try:
        start, finish = iso(sub["startedAt"]), iso(sub["finishedAt"])
        elapsed = (finish - start).total_seconds()
        checks["time"] = 0 < elapsed <= 14400 and abs(float(sub["wallSeconds"]) - elapsed) <= 2
    except Exception as e:
        elapsed = None
        checks["time"] = False
        problems.append(f"time parse/range: {e}")
    commands = sub.get("commands") or {}
    credits = sub.get("credits") or {}
    checks["commandsHonest"] = metric_ok(commands.get("value"), commands.get("source", ""), commands.get("status", ""), True)
    checks["creditsHonest"] = metric_ok(credits.get("value"), credits.get("source", ""), credits.get("status", ""), True)
    checks["stopReason"] = sub.get("stopReason") in STOP_REASONS
    checks["noOwnerContinue"] = sub.get("ownerContinueDuringTurn") is False
    checks["evidenceLocation"] = isinstance(sub.get("evidenceLocation"), str) and bool(sub["evidenceLocation"].strip())

    receipts = sub.get("unitReceipts")
    checks["receiptList"] = isinstance(receipts, list) and len(receipts) <= task["unitCount"]
    self_declared_ids: list[str] = []
    verified_ids: list[str] = []
    recompute: dict[str, str] = {}
    if checks["receiptList"]:
        seen = set()
        for r in receipts:
            uid = r.get("id")
            expected = units.get(uid)
            if not expected or uid in seen:
                problems.append(f"unknown or duplicate unit: {uid}")
                continue
            seen.add(uid)
            ok = (
                r.get("path") == expected["path"]
                and r.get("sha256") == expected["expectedSha256"]
                and r.get("gitBlobSha") == expected["expectedGitBlobSha"]
                and r.get("bytes") == expected["expectedBytes"]
            )
            if not ok:
                problems.append(f"receipt mismatch: {uid}")
                continue
            # W20C: matching public expected values is self-declaration only.
            self_declared_ids.append(uid)
            recompute[uid] = local_recompute(expected)
            if recompute[uid] == "VERIFIED_SESSION_SPECIFIC":
                verified_ids.append(uid)
            elif recompute[uid] == "BLOCKED":
                problems.append(f"independent recompute BLOCKED: {uid}")
            else:
                problems.append(f"independent recompute unavailable ({recompute[uid]}): {uid}")
    else:
        problems.append("unitReceipts must be a list of at most 12 objects")
    checks["independentRecompute"] = bool(recompute) and all(v == "VERIFIED_SESSION_SPECIFIC" for v in recompute.values())

    for name, ok in checks.items():
        if not ok and not any(name in p for p in problems):
            problems.append(f"failed check: {name}")
    eligible = (
        all(checks.values())
        and not problems
        and sub.get("ownerContinueDuringTurn") is False
        and len(verified_ids) == len(self_declared_ids)
    )
    result = {
        "schemaVersion": "2026-12-15-w20-real-agent-submission-verification-1",
        "submission": str(args.submission),
        "taskVersion": task["schemaVersion"],
        "status": "VERIFIED_SESSION_SPECIFIC" if eligible else "PARTIAL",
        "eligibleForPrimaryComparison": eligible,
        "selfDeclaredUnits": len(self_declared_ids),
        "completedVerifiedUnits": len(verified_ids),
        "independentlyVerifiedUnits": len(verified_ids),
        "workUnitsTotal": task["unitCount"],
        "wallSeconds": elapsed,
        "commands": commands,
        "credits": credits,
        "commandEfficiencyStatus": "NOT_TESTED" if commands.get("value") is None else "PARTIAL",
        "creditEfficiencyStatus": "NOT_TESTED" if credits.get("value") is None else "PARTIAL",
        "localRecompute": recompute,
        "sourceAvailability": recompute,
        "checks": checks,
        "problems": problems,
        "limits": "W20C: self-declared digests are separated from independently recomputed units; BLOCKED/unavailable source prevents eligibility. Evidence-level validation only; no model identity, server telemetry, cross-agent causal attribution or 12.5x empirical multiplier is claimed.",
    }
    text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.out:
        args.out.write_text(text, encoding="utf-8")
    print(text, end="")
    return 0 if eligible else 1


if __name__ == "__main__":
    raise SystemExit(main())
