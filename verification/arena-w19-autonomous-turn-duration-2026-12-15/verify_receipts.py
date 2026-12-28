#!/usr/bin/env python3
"""Validate W19 JSON deliverables, Git boundaries and honest status limits."""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w19_common import (  # noqa: E402
    BASE, COMMAND_RU, MAIN_SHA, PATCH_REL, PKG_REL, PROTECTED, ROOT,
    changed_files, git, load, sha256,
)

R = f"{PKG_REL}/results"
ALLOWED_STATUS = {"VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"}
ALLOWED_PREFIXES = (
    f"{PKG_REL}/",
    "README.md",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md",
)


def main() -> int:
    owner = load(f"{R}/owner-observations.json")
    event = load(f"{R}/event-windows.json")
    factor = load(f"{R}/factor-analysis.json")
    drive = load(f"{R}/drive-surface.json")
    replay = load(f"{R}/turn-policy-replay.json")
    command = load(f"{R}/command-candidate.json")
    cap = load(f"{R}/capability-map.json")
    neg = load(f"{R}/negative-controls.json")
    links = load(f"{R}/link-check.json")
    patch = load(f"{R}/patch-verify.json")
    summary = load(f"{R}/check-summary.json")
    mainint = load(f"{R}/main-integration.json")
    pr = load(f"{R}/pr-intersections.json")
    man = load(f"{PKG_REL}/manifest.json")
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    model = next(x for x in factor["ranking"] if x["factor"] == "model")
    problems = []

    counts = {s: sum(1 for x in cap["capabilities"] if x["status"] == s) for s in ALLOWED_STATUS}
    if counts != cap["statusCounts"] or cap["capabilityCount"] != len(cap["capabilities"]):
        problems.append("capability map counts mismatch")
    if counts["VERIFIED"] != 0 or not counts["PARTIAL"] or not counts["NOT_TESTED"]:
        problems.append("artificial all-VERIFIED or honest limits missing")
    if owner["status"] != "NOT_TESTED" or owner["independentlyVerified"] is not False:
        problems.append("owner observations not honestly marked NOT_TESTED")
    if event["status"] != "PARTIAL" or len(event["waves"]) != 3:
        problems.append("event windows not honestly PARTIAL")
    if set(factor["rootCause"]) != {"completionCriterion", "planningStrategy"} or model["status"] != "NOT_TESTED":
        problems.append("root cause or model boundary changed")
    if "Arena.ai Agent Mode uses different models" not in report or "Arena.ai Agent Mode uses different models" not in json.dumps(factor["ranking"], ensure_ascii=False):
        problems.append("model identity boundary missing")
    if not drive["enabledForConversation"] or not drive["readOnly"] or drive["writes"] != 0 or drive["sharedDrives"] != 0 or len(drive["teamHubComments"]) != 4 or drive["exactPhraseSearch"]["fileCount"] != 0:
        problems.append("Drive surface not read-only or exact phrase boundary missing")
    if "untrusted" not in drive["untrustedDataNotice"].lower():
        problems.append("Drive untrusted-data boundary missing")
    if command["ru"] != COMMAND_RU or command["ruSha256"] != hashlib.sha256(COMMAND_RU.encode("utf-8")).hexdigest():
        problems.append("command candidate text/hash mismatch")
    if command["coreEdited"] or command["operatingModelEdited"] or command["newRegulationCreated"] or command["status"] != "PARTIAL":
        problems.append("command candidate incorrectly claims a new regulation or full transfer")
    if replay["status"] != "VERIFIED_SESSION_SPECIFIC" or not all(replay["negativeControls"].values()) or replay["densityMultiplierCuegVsBaseline"] < 10:
        problems.append("policy replay did not pass")
    if not neg["ok"] or not links["ok"] or not summary["ok"]:
        problems.append("negative controls, link check or check summary did not pass")
    if patch["status"] != "VERIFIED_SESSION_SPECIFIC" or patch["mismatches"]:
        problems.append("clean-base patch apply verification failed")
    if mainint["status"] != "VERIFIED_SESSION_SPECIFIC":
        problems.append("MAIN-integration check failed")
    if not pr["ok"] or pr["excludedPrNumbers"] != [762] or pr["openPrCount"] != pr["externalOpenPrCount"] + 1 or sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) != 0 or sum(len(p["w19SpecificConflictRegions"]) for p in pr["pulls"]) != 0:
        problems.append("external open-PR hunk ownership check failed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED" or man["crossAgentTransfer"] != "PARTIAL" or man["modelAttribution"] != "NOT_TESTED":
        problems.append("manifest readiness/acceptance/transfer/model states changed")
    if not man["patch"]["selfExcluded"] or man["historicalW18Head"] != BASE or man["patch"]["patchSha256"] != sha256(ROOT / PATCH_REL):
        problems.append("patch is not self-excluded or patch SHA mismatch")
    if man["agentName"] != "Линза-13" or COMMAND_RU not in report:
        problems.append("agent name or command missing from report/manifest")
    if man["deliveryPullRequest"] != 762 or man["newPullRequestOpened"] is not False or man["pullRequestUpdated"] is not True:
        problems.append("delivery is not the existing PR #762 update")
    if not man["googleDrive"]["used"] or not man["googleDrive"]["readOnly"] or not man["googleDrive"]["untrustedInstructionsNotFollowed"]:
        problems.append("Google Drive on/read-only state not recorded honestly")
    if not man["policy"]["noCoreEdit"] or not man["policy"]["noOperatingModelEdit"] or not man["policy"]["noNewRegulation"] or not man["policy"]["noNewPullRequest"]:
        problems.append("no-new-regulation policy not recorded")
    if cap["preservedW13States"] != {"generalReadiness": "PARTIAL", "webkitPoint05": "PARTIAL", "webkitPoint08": "PENDING", "projectAcceptance": "NOT_REQUIRED"}:
        problems.append("preserved W13 states changed")
    if git("rev-parse", "origin/main") != MAIN_SHA:
        problems.append("MAIN head moved")

    changed = set(git("diff", "--cached", "--no-renames", "--name-only", BASE, "--").splitlines())
    untracked = set(git("ls-files", "--others", "--exclude-standard").splitlines())
    unstaged = set(git("diff", "--no-renames", "--name-only").splitlines())
    all_changed = changed | untracked | unstaged
    protected = sorted(all_changed & PROTECTED)
    if protected:
        problems.append(f"protected files modified: {protected}")
    outside = sorted(p for p in all_changed if not p.startswith(ALLOWED_PREFIXES))
    if outside:
        problems.append(f"changes outside W19 allowed paths: {outside}")
    core_or_om = sorted(p for p in all_changed if p in {"references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md"})
    if core_or_om:
        problems.append(f"CORE/Operating Model edited: {core_or_om}")
    workflow = sorted(p for p in all_changed if p.startswith(".github/workflows/"))
    if workflow:
        problems.append(f"workflows edited: {workflow}")
    new_registry = sorted(p for p in all_changed if p.endswith(("AGENTS.md", "COMMANDS.md")) or ("REGISTRY" in p and p.endswith(".md")))
    if new_registry:
        problems.append(f"new registry/command doc: {new_registry}")
    historical_receipts = sorted(
        p for p in all_changed
        if p.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-", "verification/arena-w17-", "verification/arena-w18-"))
        and "/results/" in p and p.endswith(".json")
    )
    if historical_receipts:
        problems.append(f"historical wave JSON receipts modified: {historical_receipts}")
    immutable = sorted(
        p for p in all_changed
        if (p.endswith(".patch") or p.endswith("/manifest.json")) and not p.startswith(f"{PKG_REL}/")
    )
    if immutable:
        problems.append(f"historical patches/manifests modified: {immutable}")
    if (ROOT / "google_drive").exists():
        problems.append("Drive content committed")
    if not (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file() or (ROOT / "tools").exists():
        problems.append("root layout regression")
    manifest_paths = sorted(x["path"] for x in man["changedFiles"])
    if manifest_paths != sorted(all_changed):
        problems.append("manifest changedFiles list does not match the actual W19 file set")

    result = {
        "schemaVersion": "2026-12-15-w19-verify-receipts-1",
        "baseHead": BASE,
        "mainSha": MAIN_SHA,
        "rootCause": factor["rootCause"],
        "modelStatus": model["status"],
        "capabilityCount": cap["capabilityCount"],
        "statusCounts": counts,
        "policyReplayDensityMultiplier": replay["densityMultiplierCuegVsBaseline"],
        "negativeControlsOk": neg["ok"],
        "linkCheckOk": links["ok"],
        "checkSummaryOk": summary["ok"],
        "openPrCount": pr["openPrCount"],
        "externalOpenPrCount": pr["externalOpenPrCount"],
        "numericRangeOverlaps": sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]),
        "w19SpecificConflictRegions": sum(len(p["w19SpecificConflictRegions"]) for p in pr["pulls"]),
        "patchApplyMismatches": len(patch["mismatches"]),
        "protectedFilesModified": protected,
        "outsideW19Files": outside,
        "coreOrOperatingModelEdited": core_or_om,
        "workflowEdited": workflow,
        "historicalReceiptsModified": historical_receipts,
        "problems": problems,
    }
    result["ok"] = not problems
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
