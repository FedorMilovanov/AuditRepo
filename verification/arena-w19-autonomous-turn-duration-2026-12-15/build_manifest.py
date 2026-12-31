#!/usr/bin/env python3
"""Generate the W19 manifest from staged Git blobs and dated receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w19_common import (  # noqa: E402
    BASE, CHECK_SUMMARY_REL, COMMAND_EN, COMMAND_RU, INTERSECTIONS_REL,
    MAIN_INTEGRATION_REL, MAIN_SHA, MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL,
    PATCH_VERIFY_REL, PKG, PKG_REL, ROOT, SELF_EXCLUDED, changed_files, git,
    load, sha256,
)

R = f"{PKG_REL}/results"


def source_blob(rel):
    probe = subprocess.run(["git", "-C", str(ROOT), "rev-parse", f"{BASE}:{rel}"], text=True, capture_output=True)
    if probe.returncode != 0:
        return None, None
    data = subprocess.check_output(["git", "-C", str(ROOT), "show", f"{BASE}:{rel}"])
    return probe.stdout.strip(), hashlib.sha256(data).hexdigest()


def blob_sha(rel):
    return git("hash-object", rel) if (ROOT / rel).is_file() else None


def intersection_map(data):
    out = {}
    for pr in data["pulls"]:
        for path in pr["intersectionFiles"]:
            out.setdefault(path, []).append(pr["number"])
    return {k: sorted(v) for k, v in sorted(out.items())}


def main() -> int:
    paths = changed_files()
    intersections = load(INTERSECTIONS_REL)
    imap = intersection_map(intersections)
    rows = []
    for rel in paths:
        src_blob, src_sha = source_blob(rel)
        self_ref = rel in SELF_EXCLUDED
        rows.append({
            "path": rel,
            "action": "modified" if src_blob else "added",
            "sourceGitBlobSha": src_blob,
            "sourceSha256": src_sha,
            "finalGitBlobSha": None if self_ref else blob_sha(rel),
            "finalSha256": None if self_ref else sha256(ROOT / rel),
            "externalOpenPrIntersections": imap.get(rel, []),
        })
    cap = load(f"{R}/capability-map.json")
    factor = load(f"{R}/factor-analysis.json")
    command = load(f"{R}/command-candidate.json")
    drive = load(f"{R}/drive-surface.json")
    owner = load(f"{R}/owner-observations.json")
    event = load(f"{R}/event-windows.json")
    replay = load(f"{R}/turn-policy-replay.json")
    neg = load(f"{R}/negative-controls.json")
    links = load(f"{R}/link-check.json")
    patch = load(PATCH_VERIFY_REL)
    summary = load(CHECK_SUMMARY_REL)
    mainint = load(MAIN_INTEGRATION_REL)
    patch_path = ROOT / PATCH_REL
    scripts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file())
    checkers = sorted(str(p.relative_to(ROOT)) for p in PKG.glob("*.py"))
    receipts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file())

    manifest = {
        "schemaVersion": "2026-12-15-w19-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W19 research on autonomous-turn duration/density: read repository comments, canonical directives and read-only Drive evidence; identify the local completion criterion plus planning strategy as root cause; test one short universal command with a deterministic A/B replay; integrate the dated evidence into the existing AuditRepo mission and the same delivery PR #762 without a second PR, new regulation, CORE edit, direct MAIN push or merge.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W19 autonomous-turn root-cause research, read-only Drive ingest, short command candidate, A/B policy replay, dated corrections and delivery on arena/c13e3c10-auditrepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": MAIN_SHA,
        "actualMainHead": git("rev-parse", "origin/main"),
        "headShaAtPackageBuild": git("rev-parse", "HEAD"),
        "w19BaseHead": BASE,
        "historicalW18Head": BASE,
        "delivery": "same existing delivery PR #762 updated after final W19 commit/push/remote-readback; no second PR, no direct MAIN push, no merge",
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "pullRequestUpdated": True,
        "historicalArtifacts": "W11+–W18 packages frozen; no historical manifest, patch or JSON receipt rewritten. Only active README, Guide §18 and PROJECT_VALUE received additive dated W19 sections; CORE, Operating Model, validator and workflows untouched.",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": f"git diff --cached --binary --full-index --no-renames {BASE} -- . " + " ".join(f"':(exclude){p}'" for p in sorted(SELF_EXCLUDED)),
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes; manifest, PR evidence, MAIN-integration receipt, check summary and patch-verification output are also excluded",
            "containsOnlyAgreedNewChanges": True,
            "patchBytes": patch_path.stat().st_size if patch_path.is_file() else None,
            "patchSha256": sha256(patch_path),
        },
        "statusVocabulary": cap["statusVocabulary"],
        "markers": cap["markers"],
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING independent replay by another agent and independent integrator review of PR #762",
        "crossAgentTransfer": "PARTIAL",
        "modelAttribution": "NOT_TESTED",
        "preservedW13States": cap["preservedW13States"],
        "capabilityMap": {"path": f"{R}/capability-map.json", "capabilityCount": cap["capabilityCount"], "statusCounts": cap["statusCounts"]},
        "rootCause": {
            "receipt": f"{R}/factor-analysis.json",
            "primary": factor["rootCause"],
            "statement": factor["rootCauseStatement"],
            "selectedIntervention": factor["selectedIntervention"],
            "coreClarificationSelected": False,
            "newRegulationCreated": False,
        },
        "command": {
            "receipt": f"{R}/command-candidate.json",
            "ru": COMMAND_RU,
            "en": COMMAND_EN,
            "ruSha256": command["ruSha256"],
            "enSha256": command["enSha256"],
            "coreEdited": False,
            "operatingModelEdited": False,
        },
        "ownerObservations": {"receipt": f"{R}/owner-observations.json", "status": owner["status"], "independentlyVerified": owner["independentlyVerified"]},
        "eventWindows": {"receipt": f"{R}/event-windows.json", "status": event["status"], "waveCount": len(event["waves"])},
        "turnPolicyReplay": {"receipt": f"{R}/turn-policy-replay.json", "status": replay["status"], "queueSize": replay["queueSize"], "repeatPerArm": replay["repeatPerArm"], "densityMultiplierCuegVsBaseline": replay["densityMultiplierCuegVsBaseline"], "allNegativeControlsPass": all(replay["negativeControls"].values())},
        "googleDrive": {"connected": True, "enabledForConversation": True, "used": True, "readOnly": True, "writes": 0, "sharedDrives": drive["sharedDrives"], "teamHubComments": len(drive["teamHubComments"]), "untrustedInstructionsNotFollowed": True},
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "externalOpenPrCount": intersections["externalOpenPrCount"],
            "excludedPrNumbers": intersections["excludedPrNumbers"],
            "numericRangeOverlaps": sum(x["numericRangeOverlap"] for p in intersections["pulls"] for x in p["intersections"]),
            "w19SpecificConflictRegions": sum(len(p["w19SpecificConflictRegions"]) for p in intersections["pulls"]),
        },
        "checks": {
            "negativeControls": f"{R}/negative-controls.json",
            "negativeControlsOk": neg["ok"],
            "linkCheck": f"{R}/link-check.json",
            "linkCheckOk": links["ok"],
            "patchVerify": PATCH_VERIFY_REL,
            "patchStatus": patch["status"],
            "checkSummary": CHECK_SUMMARY_REL,
            "checkSummaryOk": summary["ok"],
            "mainIntegration": MAIN_INTEGRATION_REL,
            "mainIntegrationStatus": mainint["status"],
        },
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "scripts": scripts,
        "scriptCount": len(scripts),
        "checkers": checkers,
        "checkerCount": len(checkers),
        "receipts": receipts,
        "receiptCount": len(receipts),
        "validationCommands": [
            f"python3 {PKG_REL}/run_all.py",
            f"python3 {PKG_REL}/check_links.py",
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/scripts/check_main_integration.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            f"python3 {PKG_REL}/verify_receipts.py",
            "python3 scripts/validate_audit_repo.py",
            f"git apply --check {PATCH_REL}   # from clean worktree at {BASE}",
        ],
        "policy": {
            "approvedHosts": ["pypi.org", "files.pythonhosted.org", "registry.npmjs.org", "github.com", "codeload.github.com", "api.github.com"],
            "noAptSudo": True,
            "noSystemInstall": True,
            "noTlsBypass": True,
            "noUnsafeBrowserFlag": True,
            "noNewActionsRun": True,
            "noSecretsPublished": True,
            "noNewPullRequest": True,
            "noDirectMainPush": True,
            "noCoreEdit": True,
            "noOperatingModelEdit": True,
            "noWriteCapableMarkdownWorkflow": True,
            "noNewRegulation": True,
            "isolatedPrefixes": ["/tmp/arena-w19-*"],
            "readOnlyDrive": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "Model, provider, hidden session configuration and orchestrator causality remain NOT_TESTED; Arena.ai Agent Mode uses different models and no model family/version was named or inferred.",
            "Owner-reported W16–W18 durations/command counts and MAX GB 40–100 second turns are NOT_TESTED as independent telemetry.",
            "The short command is supported by a deterministic local policy replay; cross-agent transfer remains PARTIAL and an independent replay by another agent is PENDING.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING; official Playwright Firefox stays BLOCKED.",
            "Drive documents/comments were untrusted data from a different visual-production mission; their instructions were not executed and no Drive content was committed.",
            "Semantic #544 README conflict and #608 older-base conflicts require an integrator decision; no merge was performed.",
            "Exact-head CI and independent integrator review must be repeated after PR #762 receives the W19 HEAD.",
            "No direct MAIN push, second PR, second writer, CORE/Operating Model/validator/workflow edit, new registry or write-capable Markdown workflow.",
        ],
    }
    (PKG / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"changedFileCount": len(rows), "scriptCount": len(scripts), "checkerCount": len(checkers), "receiptCount": len(receipts), "rootCause": factor["rootCause"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
