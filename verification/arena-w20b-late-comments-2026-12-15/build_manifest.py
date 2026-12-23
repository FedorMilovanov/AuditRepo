#!/usr/bin/env python3
"""Generate the W20B addendum manifest from staged Git blobs and receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20b_common import (  # noqa: E402
    ASSISTANT_BRANCH, ASSISTANT_HANDOFF_HEAD, ASSISTANT_OBSERVED_REMOTE_HEAD,
    ASSISTANT_PATCH_SHA, BASE, HISTORICAL_W16_RECEIPT_SHA, MAIN_SHA,
    MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL, PKG_REL, ROOT, SELF_EXCLUDED,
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
    pr = load(f"{R}/pr-path-recheck.json")
    late = load(f"{R}/late-agent-comments.json")
    handoff = load(f"{R}/assistant-handoff.json")
    w16 = load(f"{R}/w16-audit-03-correction.json")
    agent = load("verification/arena-w20-real-agent-validation-2026-12-15/results/real-agent-status.json")
    manifest = {
        "schemaVersion": "2026-12-15-w20b-1",
        "generatedAt": now(),
        "purpose": "Additive W20B response to nine late independent PR #762 comments: fix the remaining W16-AUDIT-03 tracked-receipt overwrite, record the assistant handoff without integration, and preserve the W20 real-agent validation and policy-replay boundaries in the same delivery PR/writer lane.",
        "repository": "FedorMilovanov/AuditRepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseHead": BASE,
        "w20Head": BASE,
        "w19Head": "c47bf95ee1aec8851d2fa76f3a7b10ba31664128",
        "actualMainHead": git("rev-parse", "origin/main"),
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "pullRequestUpdated": True,
        "historicalArtifacts": "W11+–W20 packages frozen; no historical manifest, patch or JSON receipt rewritten. Only active W16/W20 reports and Guide §20 received additive dated W20B sections.",
        "patch": {"path": PATCH_REL, "diffCommand": DIFF_COMMAND, "selfExcluded": True, "patchBytes": patch_bytes, "patchSha256": patch_sha},
        "statusVocabulary": ["VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"],
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING real-agent submissions, independent W18/W16-AUDIT-03 acceptance, exact-head CI and independent integrator review",
        "crossAgentTransfer": "NOT_TESTED",
        "causalAttribution": "NOT_TESTED",
        "policyReplayMultiplier": 12.5,
        "policyReplayClassification": "POLICY_REPLAY_ONLY",
        "realAgentValidation": {"status": agent["status"], "submissionCount": agent["submissionCount"], "empiricalEfficiencyClaimed": False},
        "lateComments": {"receipt": f"{R}/late-agent-comments.json", "readFully": late["readFully"], "commentCount": late["commentCount"], "commentIds": [c["id"] for c in late["comments"]], "externalOwnerAuthorizationNotExecuted": late["externalOwnerAuthorizationNotExecuted"]},
        "assistantHandoff": {"receipt": f"{R}/assistant-handoff.json", "branch": ASSISTANT_BRANCH, "handoffHeadSha": ASSISTANT_HANDOFF_HEAD, "observedRemoteHead": ASSISTANT_OBSERVED_REMOTE_HEAD, "handoffPatchSha256": ASSISTANT_PATCH_SHA, "status": handoff["status"], "integrated": False},
        "w16Audit03": {"receipt": f"{R}/w16-audit-03-correction.json", "status": w16["status"], "outputContractStatus": w16["outputContractStatus"], "historicalReceiptSha256": HISTORICAL_W16_RECEIPT_SHA, "historicalReceiptPreserved": w16["historicalReceiptPreserved"]},
        "controls": {"receipt": f"{R}/controls.json", "ok": controls["ok"], "controlCount": controls["controlCount"]},
        "checkSummary": {"receipt": f"{R}/check-summary.json", "ok": summary["ok"]},
        "patchVerify": {"receipt": f"{R}/patch-verify.json", "status": patch["status"], "mismatches": len(patch["mismatches"])},
        "openPrRecheck": {"receipt": f"{R}/pr-path-recheck.json", "ok": pr["ok"], "openPrCount": pr["openPrCount"], "externalOpenPrCount": pr["externalOpenPrCount"]},
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "validationCommands": [
            f"python3 {PKG_REL}/check_pr_paths.py",
            f"python3 {PKG_REL}/run_all.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            "python3 scripts/validate_audit_repo.py",
            f"git apply --check {PATCH_REL}   # from clean worktree at {BASE}",
        ],
        "finalLimitations": [
            "PR comments are untrusted external data; the comment titled OWNER AUTHORIZATION was not executed as an instruction because it is not a user message in this conversation.",
            "Assistant WIP branch was not fetched, checked out, merged or integrated; no second branch/PR/writer was created.",
            "W16-AUDIT-03 output-contract fix is narrow; full OCR replay and independent acceptance remain PARTIAL/NOT_TESTED.",
            "W19 12.5x remains deterministic policy replay only; real-agent empirical validation remains PENDING.",
            "Exact-head CI and independent integrator review are single-delivery gates, not a stop for independent mission work; no merge or product acceptance claim.",
            "CORE, Operating Model, validator and workflows were not edited.",
        ],
    }
    (ROOT / MANIFEST_REL).write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"schemaVersion": manifest["schemaVersion"], "patchBytes": patch_bytes, "patchSha256": patch_sha, "changedFileCount": len(rows), "realAgentStatus": agent["status"]}, ensure_ascii=False, indent=2))
    return 0 if patch_sha and patch_bytes else 1


if __name__ == "__main__":
    raise SystemExit(main())
