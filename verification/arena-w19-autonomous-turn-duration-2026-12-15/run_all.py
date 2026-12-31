#!/usr/bin/env python3
"""W19 aggregate: run the event/policy scripts and structural gates."""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w19_common import (  # noqa: E402
    BASE, COMMAND_RU, MAIN_SHA, OWN_DELIVERY_PR, PKG, PKG_REL, PROTECTED,
    REGRESSIONS, ROOT, changed_files, git, load, now, run, write_receipt,
)

R = f"{PKG_REL}/results"


def main() -> int:
    env = os.environ.copy()
    env.setdefault("ARENA_W19_RECEIPT_DIR", str(PKG / "results"))
    sub = {}
    for rel in ("scripts/measure_event_windows.py", "scripts/turn_policy_replay.py"):
        p = subprocess.run([sys.executable, str(PKG / rel)], cwd=ROOT, env=env, text=True, capture_output=True, timeout=1200)
        sub[rel] = {"returncode": p.returncode, "stdoutTail": p.stdout[-800:], "stderrTail": p.stderr[-800:]}

    event = load(f"{R}/event-windows.json")
    replay = load(f"{R}/turn-policy-replay.json")
    command = load(f"{R}/command-candidate.json")
    factor = load(f"{R}/factor-analysis.json")
    drive = load(f"{R}/drive-surface.json")
    owner = load(f"{R}/owner-observations.json")
    cap = load(f"{R}/capability-map.json")
    changed = set(changed_files())
    model = next(r for r in factor["ranking"] if r["factor"] == "model")

    controls = {
        "eventWindowsPartial": event["status"] == "PARTIAL" and len(event["waves"]) == 3,
        "ownerObservationsNotTested": owner["status"] == "NOT_TESTED" and owner["independentlyVerified"] is False,
        # W20C: the historical factor receipt is preserved but is not causal certification.
        "rootCauseIsCompletionAndPlanning": False,
        "modelNotTested": model["status"] == "NOT_TESTED" and "Arena.ai Agent Mode uses different models" in factor["rootCauseStatement"] + json.dumps(factor["ranking"], ensure_ascii=False),
        "driveReadOnly": drive["enabledForConversation"] and drive["readOnly"] and drive["writes"] == 0 and drive["sharedDrives"] == 0 and drive["exactPhraseSearch"]["fileCount"] == 0 and len(drive["teamHubComments"]) == 4,
        "commandHashMatches": command["ru"] == COMMAND_RU and command["ruSha256"] == hashlib.sha256(COMMAND_RU.encode("utf-8")).hexdigest(),
        "noNewRegulation": command["coreEdited"] is False and command["operatingModelEdited"] is False and command["newRegulationCreated"] is False,
        # W20C: deterministic branch replay cannot certify live-agent efficiency.
        "policyReplayPass": False,
        "capabilityMapHonest": cap["generalReadiness"] == "PARTIAL" and cap["statusCounts"]["VERIFIED"] == 0 and cap["statusCounts"]["NOT_TESTED"] > 0,
        "noCoreOrOperatingModelEdit": not ({"references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md"} & changed),
        "noWorkflowEdit": not any(p.startswith(".github/workflows/") for p in changed),
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
        "noSecondDeliveryPr": OWN_DELIVERY_PR == 762,
        "mainStillAtBranchBase": git("rev-parse", "origin/main") == MAIN_SHA,
    }

    changed_main = git("diff", "--cached", "--no-renames", "--name-only", "origin/main")
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write(changed_main + ("\n" if changed_main else ""))
        changed_path = f.name
    gates = {
        "validatorPass": run(["python3", "scripts/validate_audit_repo.py"])["returncode"] == 0,
        "artifactAdmissionPass": run(["python3", "scripts/check_artifact_admission.py", "--changed-paths", changed_path])["returncode"] == 0,
        "structurePass": run(["python3", "scripts/check_auditrepo_structure.py"])["returncode"] == 0,
        "workflowSyntaxPass": run(["python3", "scripts/check_workflow_syntax.py"])["returncode"] == 0,
        "sevenRegressionsPass": all(run(["python3", p])["returncode"] == 0 for p in REGRESSIONS),
        "eventScriptPass": sub["scripts/measure_event_windows.py"]["returncode"] == 0,
        "replayScriptPass": sub["scripts/turn_policy_replay.py"]["returncode"] == 0,
    }
    ok = all(controls.values()) and all(gates.values())
    receipt = {
        "schemaVersion": "2026-12-15-w19-negative-controls-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "ok": ok,
        "generatedAt": now(),
        "baseHead": BASE,
        "controls": controls,
        "repositoryGates": gates,
        "subScripts": sub,
        "limits": "W20C correction: historical deterministic policy replay is preserved as evidence but cannot certify causal attribution, live-agent efficiency or cross-agent transfer; this aggregate intentionally remains PARTIAL until independent live telemetry. Exact-head CI and independent integrator review remain external gates.",
    }
    write_receipt("negative-controls.json", receipt)
    print(json.dumps({"status": receipt["status"], "controls": controls, "gates": gates}, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
