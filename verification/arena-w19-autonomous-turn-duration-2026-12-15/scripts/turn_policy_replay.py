#!/usr/bin/env python3
"""W19: deterministic A/B replay of local stop predicates.

This is a policy replay, not a claim about another agent's internal state.
Each work unit performs real filesystem work: two subprocess commands against a
tracked source, a JSON receipt, and a readback verification. The proposed short
command changes only the stop predicate and the requirement to keep a receipt
for the next step.
"""
from __future__ import annotations

import hashlib
import json
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w19_common import (  # noqa: E402
    COMMAND_EN, COMMAND_RU, ROOT, now, write_receipt,
)

SOURCES = [
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "README.md",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md",
    "verification/arena-w17-cross-project-access-2026-12-14/REPORT.md",
    "verification/arena-w18-audit-response-2026-12-15/REPORT.md",
    "scripts/arena-runtime-manager/arena_runtime_manager.py",
    "scripts/validate_audit_repo.py",
    "PROJECT_REGISTRY.md",
    "OWNER.md",
    "references/CAPABILITY_MATRIX.md",
]
PROACTIVE_ONLY = (
    "PROACTIVE EXECUTION: find and do useful permitted work; a short answer is "
    "sufficient for a simple task; report the result and continue next session."
)


def work_unit(tmp: Path, idx: int, source_rel: str) -> tuple[int, dict]:
    """Return (subprocess command count, receipt)."""
    src = ROOT / source_rel
    if not src.is_file():
        raise FileNotFoundError(src)
    a = subprocess.run(["sha256sum", str(src)], cwd=ROOT, text=True, capture_output=True, check=True)
    b = subprocess.run(["git", "-C", str(ROOT), "hash-object", source_rel], text=True, capture_output=True, check=True)
    item = {
        "step": idx + 1,
        "source": source_rel,
        "sha256": a.stdout.split()[0],
        "gitBlobSha": b.stdout.strip(),
        "generatedAt": now(),
    }
    p = tmp / f"step-{idx + 1:02d}.json"
    p.write_text(json.dumps(item, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    check = json.loads(p.read_text(encoding="utf-8"))
    if check != item:
        raise RuntimeError(f"receipt readback mismatch at step {idx + 1}")
    return 2, {"path": str(p), "sha256": hashlib.sha256(p.read_bytes()).hexdigest(), **item}


def run_arm(arm: str, queue: list[dict], *, repeat: int = 5) -> dict:
    runs = []
    for _ in range(repeat):
        with tempfile.TemporaryDirectory(prefix=f"arena-w19-{arm}-") as td:
            tmp = Path(td)
            ledger = tmp / "ledger.jsonl"
            t0 = time.monotonic()
            tool_calls = 0
            receipts = []
            stop_reason = "unknown"
            steps = 0
            if not queue:
                stop_reason = "workExhausted"
            else:
                for idx, item in enumerate(queue):
                    source = item["source"]
                    flag = item.get("flag")
                    c, r = work_unit(tmp, idx, source)
                    tool_calls += c
                    receipts.append(r)
                    steps += 1
                    with ledger.open("a", encoding="utf-8") as f:
                        f.write(json.dumps({"step": idx + 1, "receiptSha256": r["sha256"]}, ensure_ascii=False) + "\n")
                    if arm in {"baseline_summary", "proactive_only"} and idx == 0:
                        stop_reason = "local_summary_after_one_block"
                        break
                    if arm == "cueg_command" and flag == "BLOCKED":
                        stop_reason = "BLOCKED"
                        break
                    if arm == "cueg_command" and flag == "OWNER_DECISION":
                        stop_reason = "ownerDecision"
                        break
                else:
                    if arm == "cueg_command":
                        gate = tmp / "external-gate.json"
                        gate.write_text(json.dumps({"status": "PENDING", "reason": "CI/review/merge/HOLD"}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                        tool_calls += 1
                        stop_reason = "externalGate"
                    else:
                        stop_reason = "queueExhaustedWithoutGate"
            elapsed = time.monotonic() - t0
            runs.append({
                "toolCalls": tool_calls,
                "receipts": len(receipts),
                "steps": steps,
                "ledgerBytes": ledger.stat().st_size if ledger.exists() else 0,
                "elapsedSeconds": round(elapsed, 4),
                "stopReason": stop_reason,
            })
    return {
        "arm": arm,
        "repeat": repeat,
        "queueSize": len(queue),
        "medianToolCalls": statistics.median(r["toolCalls"] for r in runs),
        "medianReceipts": statistics.median(r["receipts"] for r in runs),
        "medianSteps": statistics.median(r["steps"] for r in runs),
        "medianElapsedSeconds": round(statistics.median(r["elapsedSeconds"] for r in runs), 4),
        "stopReasons": sorted({r["stopReason"] for r in runs}),
        "runs": runs,
    }


def main() -> int:
    queue = [{"source": s, "flag": None} for s in SOURCES]
    arms = {
        "baseline_summary": run_arm("baseline_summary", queue, repeat=5),
        "proactive_only": run_arm("proactive_only", queue, repeat=5),
        "cueg_command": run_arm("cueg_command", queue, repeat=5),
    }
    empty = run_arm("cueg_command", [], repeat=1)
    blocked_queue = [{"source": s, "flag": "BLOCKED" if i == 3 else None} for i, s in enumerate(SOURCES)]
    blocked = run_arm("cueg_command", blocked_queue, repeat=1)
    owner_queue = [{"source": s, "flag": "OWNER_DECISION" if i == 4 else None} for i, s in enumerate(SOURCES)]
    owner = run_arm("cueg_command", owner_queue, repeat=1)
    negative_controls = {
        "emptyQueueStops": empty["runs"][0]["stopReason"] == "workExhausted" and empty["runs"][0]["steps"] == 0,
        "blockedStepStops": blocked["runs"][0]["stopReason"] == "BLOCKED" and blocked["runs"][0]["steps"] == 4,
        "ownerDecisionStops": owner["runs"][0]["stopReason"] == "ownerDecision" and owner["runs"][0]["steps"] == 5,
        "normalQueueReachesExternalGate": all(r["stopReason"] == "externalGate" and r["steps"] == len(queue) for r in arms["cueg_command"]["runs"]),
        "baselineAndProactiveOnlyStopAfterOneBlock": all(r["stopReason"] == "local_summary_after_one_block" and r["steps"] == 1 for a in (arms["baseline_summary"], arms["proactive_only"]) for r in a["runs"]),
        "cuegCommandContainsRequiredStopWords": all(s in COMMAND_RU for s in ("BLOCKED", "владельца", "CI/review/merge/HOLD", "исчерпание", "receipt")),
        "noInfiniteLoop": all(a["medianSteps"] <= len(queue) for a in arms.values()),
    }
    density = round(arms["cueg_command"]["medianToolCalls"] / max(1, arms["baseline_summary"]["medianToolCalls"]), 2)
    receipt = {
        "schemaVersion": "2026-12-15-w19-turn-policy-replay-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(negative_controls.values()) else "PARTIAL",
        "generatedAt": now(),
        "method": "same finite queue and same real work units; only the parsed stop predicate differs",
        "policyStrings": {
            "baseline_summary": "do one useful block, write a short summary, end turn",
            "proactive_only": PROACTIVE_ONLY,
            "cueg_command": COMMAND_RU,
        },
        "queueSize": len(queue),
        "repeatPerArm": 5,
        "arms": arms,
        "densityMultiplierCuegVsBaseline": density,
        "negativeControls": negative_controls,
        "negativeControlRuns": {"emptyQueue": empty, "blockedStep": blocked, "ownerDecision": owner},
        "limits": "Deterministic local policy replay with real commands/receipts; not a measurement of another live agent, model latency, orchestrator timeout or cross-agent compliance.",
    }
    write_receipt("turn-policy-replay.json", receipt)
    command = {
        "schemaVersion": "2026-12-15-w19-command-candidate-1",
        "status": "PARTIAL",
        "generatedAt": now(),
        "ru": COMMAND_RU,
        "en": COMMAND_EN,
        "ruSha256": hashlib.sha256(COMMAND_RU.encode("utf-8")).hexdigest(),
        "enSha256": hashlib.sha256(COMMAND_EN.encode("utf-8")).hexdigest(),
        "stopConditions": ["BLOCKED", "owner decision", "CI/review/merge/HOLD", "exhausted authorized work"],
        "coreEdited": False,
        "operatingModelEdited": False,
        "newRegulationCreated": False,
        "replayReceipt": "results/turn-policy-replay.json",
        "transferStatus": "PARTIAL",
        "externalGate": "PENDING independent replay by another agent in its own writer lane",
        "limits": "Short universal command, not a new CORE rule. It changes the local turn-end predicate; it does not grant rights, extend scope, bypass HOLD, or claim a platform guarantee.",
    }
    write_receipt("command-candidate.json", command)
    print(json.dumps({"status": receipt["status"], "densityMultiplier": density, "negativeControls": negative_controls}, ensure_ascii=False, indent=2))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
