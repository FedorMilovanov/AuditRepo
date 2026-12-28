#!/usr/bin/env python3
"""Final W20 receipt and boundary verification (read-only, prints result)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20_common import (  # noqa: E402
    BASE, COMMAND_RU, MAIN_SHA, MANIFEST_REL, PATCH_REL, PKG_REL, PROTECTED,
    ROOT, changed_files, git, load, sha256,
)

R = f"{PKG_REL}/results"
ALLOWED_PREFIXES = (
    f"{PKG_REL}/",
    "scripts/arena-runtime-manager/",
    "verification/arena-w13-capability-discovery-2026-12-13/",
    "verification/arena-w17-cross-project-access-2026-12-14/",
    "verification/arena-webkit-original-2026-12-13/",
    "verification/arena-w18-audit-response-2026-12-15/REPORT.md",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md",
    "verification/arena-capability-expansion-2026-12-13/",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "README.md",
)


def main() -> int:
    man = load(MANIFEST_REL)
    code = load(f"{R}/code-controls.json")
    gates = load(f"{R}/repository-gates.json")
    links = load(f"{R}/link-check.json")
    patch = load(f"{R}/patch-verify.json")
    mainint = load(f"{R}/main-integration.json")
    pr = load(f"{R}/pr-intersections.json")
    summary = load(CHECK_SUMMARY_REL := f"{R}/check-summary.json")
    agent = load(f"{R}/real-agent-status.json")
    correction = load(f"{R}/w19-causality-correction.json")
    addendum = load(f"{R}/findings-map-addendum.json")
    integration = load(f"{R}/full-main-integration-correction.json")
    comments = load(f"{R}/acceptance-comments.json")
    cap = load(f"{R}/capability-map.json")
    report = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    problems = []

    if code["ok"] is not True or gates["ok"] is not True or links["ok"] is not True or summary["ok"] is not True:
        problems.append("one of code/gates/links/check-summary receipts is not ok")
    if patch["status"] != "VERIFIED_SESSION_SPECIFIC" or patch["mismatches"]:
        problems.append("clean-base patch apply verification failed")
    if mainint["status"] != "VERIFIED_SESSION_SPECIFIC":
        problems.append("MAIN-integration check failed")
    if not pr["ok"] or pr["excludedPrNumbers"] != [762] or pr["openPrCount"] != pr["externalOpenPrCount"] + 1 or sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) != 0 or sum(len(p["w20SpecificConflictRegions"]) for p in pr["pulls"]) != 0:
        problems.append("external open-PR hunk ownership check failed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED" or man["crossAgentTransfer"] != "NOT_TESTED" or man["causalAttribution"] != "NOT_TESTED":
        problems.append("manifest readiness/acceptance/transfer/causality states changed")
    if not man["patch"]["selfExcluded"] or man["historicalW19Head"] != BASE or man["patch"]["patchSha256"] != sha256(ROOT / PATCH_REL):
        problems.append("patch is not self-excluded or patch SHA mismatch")
    if man["policyReplayClassification"] != "POLICY_REPLAY_ONLY" or man["policyReplayMultiplier"] != 12.5:
        problems.append("policy replay boundary changed")
    if agent["status"] != "PENDING" or agent["submissionCount"] != 0 or agent["policyReplay"]["empiricalEfficiencyClaimed"] is not False:
        problems.append("real-agent status is not honestly PENDING")
    if correction["correction"]["status"] != "NOT_TESTED" or not correction["historicalReceiptsPreserved"]:
        problems.append("W19 causal correction not preserved honestly")
    if not addendum["historicalReceiptPreserved"] or len(addendum["newFindings"]) != 5:
        problems.append("W18 findings addendum incomplete")
    if integration["status"] != "PARTIAL" or not integration["historicalReceiptPreserved"]:
        problems.append("full-main-integration correction incomplete")
    if not comments["readFully"] or comments["commentCount"] != 10:
        problems.append("not all new independent comments were read")
    if cap["generalReadiness"] != "PARTIAL" or cap["statusCounts"]["VERIFIED"] != 0:
        problems.append("capability map overclaims readiness")
    if man["deliveryPullRequest"] != 762 or man["newPullRequestOpened"] is not False or man["pullRequestUpdated"] is not True:
        problems.append("delivery is not the existing PR #762 update")
    if not man["rootCause"]["coreClarificationSelected"] is False or not man["rootCause"]["newRegulationCreated"] is False:
        problems.append("new regulation/CORE clarification recorded incorrectly")
    if COMMAND_RU not in report:
        problems.append("short command missing from W20 report")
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
        problems.append(f"changes outside W20 allowed paths: {outside}")
    core_or_om = sorted(all_changed & {"references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md"})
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
        if p.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-", "verification/arena-w17-", "verification/arena-w18-", "verification/arena-w19-"))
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
        problems.append("manifest changedFiles list does not match the actual W20 file set")

    result = {
        "schemaVersion": "2026-12-15-w20-verify-receipts-1",
        "baseHead": BASE,
        "mainSha": MAIN_SHA,
        "realAgentStatus": agent["status"],
        "causalAttribution": man["causalAttribution"],
        "policyReplayMultiplier": man["policyReplayMultiplier"],
        "codeControlsOk": code["ok"],
        "repositoryGatesOk": gates["ok"],
        "linkCheckOk": links["ok"],
        "checkSummaryOk": summary["ok"],
        "openPrCount": pr["openPrCount"],
        "externalOpenPrCount": pr["externalOpenPrCount"],
        "numericRangeOverlaps": sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]),
        "w20SpecificConflictRegions": sum(len(p["w20SpecificConflictRegions"]) for p in pr["pulls"]),
        "patchApplyMismatches": len(patch["mismatches"]),
        "protectedFilesModified": protected,
        "outsideW20Files": outside,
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
