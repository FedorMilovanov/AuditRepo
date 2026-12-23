#!/usr/bin/env python3
"""Generate the W20 manifest from staged Git blobs and dated receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20_common import (  # noqa: E402
    BASE, CHECK_SUMMARY_REL, COMMAND_EN, COMMAND_RU, INTERSECTIONS_REL,
    MAIN_INTEGRATION_REL, MAIN_SHA, MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL,
    PATCH_VERIFY_REL, PKG, PKG_REL, ROOT, SELF_EXCLUDED, changed_files, git,
    load, now, sha256,
)

R = f"{PKG_REL}/results"
DIFF_COMMAND = (
    f"git diff --cached --binary --full-index --no-renames {BASE} -- . "
    + " ".join(f"':(exclude){p}'" for p in sorted(SELF_EXCLUDED))
)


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
    paths = sorted(set(changed_files()) | {MANIFEST_REL})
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
    patch_file = ROOT / PATCH_REL
    patch_sha = sha256(patch_file)
    patch_bytes = patch_file.stat().st_size if patch_file.is_file() else 0
    agent = load(f"{R}/real-agent-status.json")
    correction = load(f"{R}/w19-causality-correction.json")
    comments = load(f"{R}/acceptance-comments.json")
    addendum = load(f"{R}/findings-map-addendum.json")
    integration = load(f"{R}/full-main-integration-correction.json")
    cap = load(f"{R}/capability-map.json")
    code = load(f"{R}/code-controls.json")
    gates = load(f"{R}/repository-gates.json")
    manifest = {
        "schemaVersion": "2026-12-15-w20-1",
        "generatedAt": now(),
        "purpose": "Additive W20 response to ten independent PR #762 comments: correct W19 causal overclaim, publish a minimal real-agent empirical-validation protocol, close reproducible W18 safety/false-certification findings, and keep the same delivery PR/writer lane without a new regulation or simulation expansion.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W20 real-agent validation protocol, W19/W18 dated corrections, narrow safety hardening and delivery on arena/c13e3c10-auditrepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": MAIN_SHA,
        "actualMainHead": git("rev-parse", "origin/main"),
        "headShaAtPackageBuild": git("rev-parse", "HEAD"),
        "w20BaseHead": BASE,
        "historicalW19Head": BASE,
        "delivery": "same existing delivery PR #762 updated after final W20 commit/push/remote-readback; no second PR, no direct MAIN push, no merge",
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "pullRequestUpdated": True,
        "historicalArtifacts": "W11+–W19 packages frozen; no historical manifest, patch or JSON receipt rewritten. Only active Markdown docs received additive dated W20 sections; CORE, Operating Model, validator and workflows untouched.",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": DIFF_COMMAND,
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes; manifest, PR evidence, MAIN-integration receipt, check summary and patch-verification output are also excluded",
            "containsOnlyAgreedNewChanges": True,
            "patchBytes": patch_bytes,
            "patchSha256": patch_sha,
        },
        "statusVocabulary": ["VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"],
        "markers": {"applicability": "NOT_REQUIRED", "externalGate": "PENDING", "failedAttempt": "NOT_REPRODUCIBLE"},
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING real-agent submissions, exact-head CI and independent integrator review of PR #762",
        "crossAgentTransfer": "NOT_TESTED",
        "modelAttribution": "NOT_TESTED",
        "causalAttribution": "NOT_TESTED",
        "policyReplayMultiplier": 12.5,
        "policyReplayClassification": "POLICY_REPLAY_ONLY",
        "rootCause": {
            "receipt": f"{R}/w19-causality-correction.json",
            "status": "NOT_TESTED",
            "hypothesis": ["completionCriterion", "planningStrategy"],
            "statement": "W19 deterministic policy replay illustrated branch behavior, not real-agent causal attribution. The W19 report, JSON factor analysis and active guide §18 are corrected additively in W20; old receipts are preserved.",
            "selectedIntervention": "short universal command remains a candidate only",
            "coreClarificationSelected": False,
            "newRegulationCreated": False,
        },
        "command": {
            "receipt": f"{PKG_REL}/task.json",
            "ru": COMMAND_RU,
            "en": COMMAND_EN,
            "ruSha256": hashlib.sha256(COMMAND_RU.encode("utf-8")).hexdigest(),
            "enSha256": hashlib.sha256(COMMAND_EN.encode("utf-8")).hexdigest(),
            "coreEdited": False,
            "operatingModelEdited": False,
        },
        "realAgentProtocol": {
            "protocol": f"{PKG_REL}/PROTOCOL.md",
            "task": f"{PKG_REL}/task.json",
            "validator": f"{PKG_REL}/scripts/validate_real_agent_submission.py",
            "status": agent["status"],
            "submissionCount": agent["submissionCount"],
            "minimumIndependentAgentsPerArm": agent["minimumIndependentAgentsPerArm"],
            "metrics": ["completedVerifiedWork", "wallSeconds", "commands", "credits"],
            "empiricalEfficiencyClaimed": False,
        },
        "independentComments": {
            "receipt": f"{R}/acceptance-comments.json",
            "readFully": comments["readFully"],
            "commentCount": comments["commentCount"],
            "commentIds": [c["id"] for c in comments["comments"]],
        },
        "w18Corrections": {
            "findingsAddendum": f"{R}/findings-map-addendum.json",
            "newFindingIds": [x["id"] for x in addendum["newFindings"]],
            "historicalReceiptPreserved": addendum["historicalReceiptPreserved"],
            "fullMainIntegrationCorrection": f"{R}/full-main-integration-correction.json",
            "integrationStatus": integration["status"],
        },
        "w19Correction": {
            "receipt": f"{R}/w19-causality-correction.json",
            "originalStatus": correction["originalClaim"]["status"],
            "correctedStatus": correction["correction"]["status"],
            "historicalReceiptsPreserved": correction["historicalReceiptsPreserved"],
        },
        "codeControls": {
            "receipt": f"{R}/code-controls.json",
            "ok": code["ok"],
            "controlCount": code["controlCount"],
            "realBwrapBrowserE2E": code["details"]["sandbox"]["realBwrapBrowserE2E"],
        },
        "repositoryGates": {"receipt": f"{R}/repository-gates.json", "ok": gates["ok"]},
        "capabilityMap": {"path": f"{R}/capability-map.json", "capabilityCount": cap["capabilityCount"], "statusCounts": cap["statusCounts"]},
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "ok": intersections["ok"],
            "openPrCount": intersections["openPrCount"],
            "externalOpenPrCount": intersections["externalOpenPrCount"],
        },
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "scripts": [
            f"{PKG_REL}/scripts/check_main_integration.py",
            f"{PKG_REL}/scripts/validate_real_agent_submission.py",
        ],
        "scriptCount": 2,
        "checkers": [
            f"{PKG_REL}/build_manifest.py", f"{PKG_REL}/check_links.py",
            f"{PKG_REL}/check_pr_intersections.py", f"{PKG_REL}/run_all.py",
            f"{PKG_REL}/run_check_summary.py", f"{PKG_REL}/verify_patch.py",
            f"{PKG_REL}/verify_receipts.py", f"{PKG_REL}/w20_common.py",
        ],
        "checkerCount": 8,
        "receipts": [
            f"{R}/acceptance-comments.json", f"{R}/capability-map.json",
            f"{R}/check-summary.json", f"{R}/code-controls.json",
            f"{R}/findings-map-addendum.json", f"{R}/full-main-integration-correction.json",
            f"{R}/link-check.json", f"{R}/main-integration.json",
            f"{R}/patch-verify.json", f"{R}/pr-intersections.json",
            f"{R}/real-agent-status.json", f"{R}/repository-gates.json",
            f"{R}/w19-causality-correction.json",
        ],
        "receiptCount": 13,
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
            "noNewActionsRun": True,
            "noNewPullRequest": True,
            "noDirectMainPush": True,
            "noCoreEdit": True,
            "noOperatingModelEdit": True,
            "noWriteCapableMarkdownWorkflow": True,
            "noNewRegulation": True,
            "noAgentSimulationExpansion": True,
            "readOnlyDrive": True,
            "isolatedPrefixes": ["/tmp/arena-w20-*"],
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "W19's 12.5x multiplier is deterministic policy replay only; real-agent efficiency and cross-agent causal transfer are NOT_TESTED/PENDING.",
            "No valid real-agent submission with completed work, time, commands and credits has been received; the W20 protocol is pre-registered, not a result.",
            "W18 independent acceptance is not complete; W20 closes the listed reproducible findings or retires unsafe replay, but does not claim merge approval.",
            "Real bwrap/browser E2E and full W13 replay remain NOT_TESTED; fake-bwrap argv controls are narrow provenance checks.",
            "Model, provider, hidden session configuration and orchestrator causality remain NOT_TESTED; Arena.ai Agent Mode uses different models and no model family/version was named or inferred.",
            "Exact-head CI and independent integrator review are delivery gates for PR #762, not a gate that stops the whole mission.",
            "No direct MAIN push, second PR, second writer, CORE/Operating Model/validator/workflow edit, new registry or write-capable Markdown workflow.",
        ],
    }
    (ROOT / MANIFEST_REL).write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "schemaVersion": manifest["schemaVersion"],
        "patchBytes": patch_bytes,
        "patchSha256": patch_sha,
        "changedFileCount": len(rows),
        "realAgentStatus": agent["status"],
    }, ensure_ascii=False, indent=2))
    return 0 if patch_sha and patch_bytes else 1


if __name__ == "__main__":
    raise SystemExit(main())
