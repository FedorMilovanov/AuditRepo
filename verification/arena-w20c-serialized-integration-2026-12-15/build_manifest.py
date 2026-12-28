#!/usr/bin/env python3
"""Generate the W20C manifest from staged Git blobs and dated receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20c_common import (  # noqa: E402
    ASSISTANT_BRANCH, ASSISTANT_CURRENT_PATCH_SHA, ASSISTANT_HANDOFF_HEAD,
    ASSISTANT_HANDOFF_PATCH_SHA, ASSISTANT_REMOTE_HEAD, BASE, GB_DEPLOY_RUN,
    GB_PRODUCT_MAIN, MAIN_SHA, MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL,
    PKG_REL, PR763_HEAD, ROOT, SELF_EXCLUDED, W19_HEAD, W20_HEAD,
    changed_files, git, load, now, sha256,
)

R = f"{PKG_REL}/results"
DIFF_COMMAND = (
    f"git diff --cached --binary --full-index --no-renames {BASE} -- . "
    + " ".join(f"':(exclude){p}'" for p in sorted(SELF_EXCLUDED))
)


def source_blob(rel):
    p = subprocess.run(["git", "-C", str(ROOT), "rev-parse", f"{BASE}:{rel}"], text=True, capture_output=True)
    if p.returncode != 0:
        return None, None
    data = subprocess.check_output(["git", "-C", str(ROOT), "show", f"{BASE}:{rel}"])
    return p.stdout.strip(), hashlib.sha256(data).hexdigest()


def main() -> int:
    paths = sorted(set(changed_files()) | {MANIFEST_REL})
    rows = []
    for rel in paths:
        src, src_sha = source_blob(rel)
        self_ref = rel in SELF_EXCLUDED
        rows.append({
            "path": rel,
            "action": "modified" if src else "added",
            "sourceGitBlobSha": src,
            "sourceSha256": src_sha,
            "finalGitBlobSha": None if self_ref else git("hash-object", rel),
            "finalSha256": None if self_ref else sha256(ROOT / rel),
        })
    patch_file = ROOT / PATCH_REL
    patch_sha = sha256(patch_file)
    patch_bytes = patch_file.stat().st_size if patch_file.is_file() else 0
    controls = load(f"{R}/controls.json")
    summary = load(f"{R}/check-summary.json")
    patch = load(f"{R}/patch-verify.json")
    pr = load(f"{R}/pr-intersections.json")
    owner = load(f"{R}/owner-instructions.json")
    lease = load(f"{R}/writer-lease-serialization.json")
    decision = load(f"{R}/integration-decision.json")
    ci = load(f"{R}/active-ci.json")
    agent = load("verification/arena-w20-real-agent-validation-2026-12-15/results/real-agent-status.json")
    manifest = {
        "schemaVersion": "2026-12-15-w20c-1",
        "generatedAt": now(),
        "purpose": "Read and incorporate all new 15 December 2026 owner directives, serialize Writer Lease/assistant WIP ownership, integrate only narrow root-cause deltas, and preserve W19 policy-replay and real-agent validation boundaries in the same PR #762 writer lane.",
        "repository": "FedorMilovanov/AuditRepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseHead": BASE,
        "w20bHead": BASE,
        "w20Head": W20_HEAD,
        "w19Head": W19_HEAD,
        "actualMainHead": git("rev-parse", "origin/main"),
        "headShaAtPackageBuild": git("rev-parse", "HEAD"),
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "pullRequestUpdated": True,
        "historicalArtifacts": "W11+–W20B packages frozen; no historical manifest, patch or JSON receipt rewritten. Only active reports and guide received additive dated W20C sections; CORE/Operating Model/validator/workflows untouched.",
        "patch": {"path": PATCH_REL, "diffCommand": DIFF_COMMAND, "selfExcluded": True, "patchBytes": patch_bytes, "patchSha256": patch_sha},
        "statusVocabulary": ["VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"],
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING real-agent submissions, independent W18/W16-AUDIT-03 acceptance, exact-head CI for the new commit and independent integrator review",
        "crossAgentTransfer": "NOT_TESTED",
        "causalAttribution": "NOT_TESTED",
        "policyReplayMultiplier": 12.5,
        "policyReplayClassification": "POLICY_REPLAY_ONLY",
        "realAgentValidation": {"status": agent["status"], "submissionCount": agent["submissionCount"], "empiricalEfficiencyClaimed": False},
        "ownerDirectives": {"receipt": f"{R}/owner-instructions.json", "readFully": owner["readFully"], "count": owner["ownerDirectiveCount"], "ids": [c["id"] for c in owner["ownerDirectives"]], "lateIndependentControlIds": owner["lateIndependentControlIds"], "lateIndependentControlsRead": owner["lateIndependentControlsRead"]},
        "writerLease": {"receipt": f"{R}/writer-lease-serialization.json", "status": lease["status"], "writer": lease["writer"], "remoteHeadBeforeIntegration": lease["remoteHeadBeforeIntegration"]},
        "assistantIntegration": {
            "receipt": f"{R}/integration-decision.json",
            "branch": ASSISTANT_BRANCH,
            "handoffHead": ASSISTANT_HANDOFF_HEAD,
            "handoffPatchSha256": ASSISTANT_HANDOFF_PATCH_SHA,
            "observedRemoteHead": ASSISTANT_REMOTE_HEAD,
            "currentPatchSha256FromW19Base": ASSISTANT_CURRENT_PATCH_SHA,
            "decision": decision["decision"],
            "selectedDeltas": [x["path"] for x in decision["selectedDeltas"]],
            "rejectedDeltas": [x["path"] for x in decision["rejectedDeltas"]],
            "integrated": True,
        },
        "otherLanes": {"pr763Head": PR763_HEAD, "pr764Head": ci["pr764Head"], "gbProductMain": GB_PRODUCT_MAIN, "gbDeploymentRun": GB_DEPLOY_RUN, "access": "read-only", "edited": False},
        "activeCI": {"receipt": f"{R}/active-ci.json", "currentHead": ci["currentPr762Head"], "auditRepoMainAfterPr764Merge": ci["auditRepoMainAfterPr764Merge"], "mergeTreeStagedW20CWithNewMain": ci["mergeTreeStagedW20CWithNewMain"], "runs": ci["currentHeadCheckRuns"]},
        "controls": {"receipt": f"{R}/controls.json", "ok": controls["ok"], "controlCount": controls["controlCount"]},
        "checkSummary": {"receipt": f"{R}/check-summary.json", "ok": summary["ok"]},
        "patchVerify": {"receipt": f"{R}/patch-verify.json", "status": patch["status"], "mismatches": len(patch["mismatches"])},
        "openPrRecheck": {"receipt": f"{R}/pr-intersections.json", "ok": pr["ok"], "openPrCount": pr["openPrCount"], "externalOpenPrCount": pr["externalOpenPrCount"]},
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "validationCommands": [
            f"python3 {PKG_REL}/run_all.py",
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            "python3 scripts/validate_audit_repo.py",
            f"git apply --check {PATCH_REL}   # from clean worktree at {BASE}",
        ],
        "finalLimitations": [
            "All new owner directives were read in the bounded scope of the current user's explicit instruction; system-level branch pinning and one-writer-lane constraints remain authoritative.",
            "Assistant WIP was fetched read-only and serialized; no second PR, branch, writer, duplicate matrix or task was created.",
            "W19 causal attribution remains NOT_TESTED and 12.5x remains deterministic policy replay only; real-agent validation remains PENDING.",
            "W13 dependency_recovery.py output contract is verified locally; full online W13 restore and independent W16-AUDIT-03 acceptance remain NOT_TESTED/PARTIAL. Four retired W13 smoke scripts now fail closed on import as well as CLI.",
            "W20C closed three late independent controls: unconditional W13 import guards, reserved-descriptor binding for cold-start receipts, and separation of self-declared from independently recomputed real-agent units.",
            "Four unsafe W13 smoke scripts and run_media_graphics.sh remain retired; real bwrap/browser E2E remains NOT_TESTED.",
            "Exact-head CI and independent integrator review are gates of this single delivery, not a stop for independent mission work; no merge or product acceptance claim.",
            "CORE, Operating Model, validator and workflows were not edited; Product repository remained read-only.",
            "AuditRepo MAIN moved to c4306861d2d6da31cc1f8eb25ef239fbea2739f5 after PR #764 merged during W20C; branch is 1 behind / 91 ahead and merge-tree with the staged W20C tree is clean. No rebase, merge or direct MAIN push was performed.",
        ],
    }
    (ROOT / MANIFEST_REL).write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"schemaVersion": manifest["schemaVersion"], "patchBytes": patch_bytes, "patchSha256": patch_sha, "changedFileCount": len(rows), "realAgentStatus": agent["status"]}, ensure_ascii=False, indent=2))
    return 0 if patch_sha and patch_bytes else 1


if __name__ == "__main__":
    raise SystemExit(main())
