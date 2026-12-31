#!/usr/bin/env python3
"""Generate the W20D manifest from staged Git blobs and dated receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20d_common import (  # noqa: E402
    BASE, BOUNDARY_CONTROLS_REL, CHECK_SUMMARY_REL, CLEANUP_IDENTITY_REL,
    INTERSECTIONS_REL, LATE_COMMENT_IDS, LATE_COMMENTS_REL, MAIN_INTEGRATION_REL,
    MAIN_SHA, MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL, PATCH_VERIFY_REL,
    PKG_REL, REPOSITORY_GATES_REL, ROOT, SELF_EXCLUDED, STATE_REL,
    W13_RECOVERY_RECEIPT_SHA, changed_files, git, load, now, sha256,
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


def check_runs(sha):
    raw = subprocess.check_output(
        ["gh", "api", f"repos/FedorMilovanov/AuditRepo/commits/{sha}/check-runs?per_page=100"],
        cwd=ROOT, text=True,
    )
    data = json.loads(raw)
    return [
        {"name": c["name"], "status": c["status"], "conclusion": c["conclusion"], "id": c["id"]}
        for c in data.get("check_runs", [])
    ]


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
    comments = load(LATE_COMMENTS_REL)
    state = load(STATE_REL)
    cleanup = load(CLEANUP_IDENTITY_REL)
    boundaries = load(BOUNDARY_CONTROLS_REL)
    gates = load(REPOSITORY_GATES_REL)
    integration = load(MAIN_INTEGRATION_REL)
    patch = load(PATCH_VERIFY_REL)
    pr = load(INTERSECTIONS_REL)
    summary = load(CHECK_SUMMARY_REL)
    agent = load("verification/arena-w20-real-agent-validation-2026-12-15/results/real-agent-status.json")
    manifest = {
        "schemaVersion": "2026-12-15-w20d-1",
        "generatedAt": now(),
        "purpose": "Close the late independent W20C cleanup-identity control, record the independent positive W13 dependency-recovery result, and check the W20D staged tree against the actual new AuditRepo MAIN without leaving the PR #762 writer lane.",
        "repository": "FedorMilovanov/AuditRepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseHead": BASE,
        "headShaAtPackageBuild": git("rev-parse", "HEAD"),
        "actualMainHead": git("rev-parse", "origin/main"),
        "expectedMainHead": MAIN_SHA,
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "newWriterOrBranchOpened": False,
        "historicalArtifacts": "W11–W20C packages frozen; no historical manifest, patch or JSON receipt rewritten. Only active W16/W20C reports, README and Guide received additive dated W20D routing. CORE/Operating Model/validator/workflows untouched.",
        "patch": {"path": PATCH_REL, "diffCommand": DIFF_COMMAND, "selfExcluded": True, "patchBytes": patch_bytes, "patchSha256": patch_sha},
        "lateIndependentControls": {
            "receipt": LATE_COMMENTS_REL,
            "ids": LATE_COMMENT_IDS,
            "readFully": comments["readFully"],
            "positiveW13RecoveryReceiptSha256": W13_RECOVERY_RECEIPT_SHA,
            "positiveW13RecoveryStatus": "VERIFIED_SESSION_SPECIFIC",
            "closedDefect": "atexit cleanup deleted a replacement empty file by saved path without reserved-descriptor inode identity",
        },
        "cleanupIdentity": {"receipt": CLEANUP_IDENTITY_REL, "ok": cleanup["ok"], "controls": cleanup["controls"]},
        "repositoryGates": {"receipt": REPOSITORY_GATES_REL, "ok": gates["ok"], "gates": gates["gates"]},
        "boundaryControls": {"receipt": BOUNDARY_CONTROLS_REL, "ok": boundaries["ok"], "controls": boundaries["controls"]},
        "mainIntegration": {
            "receipt": MAIN_INTEGRATION_REL,
            "status": integration["status"],
            "cleanMergeTree": integration["cleanMergeTree"],
            "mergedTreeAtReceipt": integration["mergedTree"],
            "finalExactHeadRecheck": "PENDING_AFTER_COMMIT",
            "rebaseOrMerge": False,
        },
        "patchVerify": {"receipt": PATCH_VERIFY_REL, "status": patch["status"], "mismatches": len(patch["mismatches"]), "patchSha256": patch["patchSha256"]},
        "openPrRecheck": {"receipt": INTERSECTIONS_REL, "ok": pr["ok"], "openPrCount": pr["openPrCount"], "externalOpenPrCount": pr["externalOpenPrCount"]},
        "state": {"receipt": STATE_REL, "upstream": state["upstream"], "remoteDeliveryHeadBeforeNewCommit": state["remoteDeliveryHeadBeforeNewCommit"], "pullRequest": state["pullRequest"]},
        "previousExactHeadCI": check_runs(BASE),
        "checkSummary": {"receipt": CHECK_SUMMARY_REL, "ok": summary["ok"], "status": summary["status"]},
        "statusVocabulary": ["VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"],
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING exact-head CI for the new W20D commit, final-tree merge-tree recheck, real-agent submissions, independent W18/W16 acceptance and independent integrator review/merge",
        "crossAgentTransfer": "NOT_TESTED",
        "causalAttribution": "NOT_TESTED",
        "policyReplayMultiplier": 12.5,
        "policyReplayClassification": "POLICY_REPLAY_ONLY",
        "realAgentValidation": {"status": agent["status"], "submissionCount": agent["submissionCount"], "empiricalEfficiencyClaimed": False},
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "validationCommands": [
            f"python3 {PKG_REL}/run_all.py",
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/record_main_integration.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            f"python3 -m unittest discover -s {PKG_REL}/scripts -p 'test_*.py' -v",
            "python3 scripts/validate_audit_repo.py",
            f"git apply --check {PATCH_REL}   # from clean worktree at {BASE}",
        ],
        "finalLimitations": [
            "W20D is a narrow local safety correction after two late independent controls; it does not claim W18/W16 independent acceptance, live-agent validation or product acceptance.",
            "The positive real W13 dependency recovery is a narrow independent result from a synthetic base prefix; it is not a full Runtime Manager restore, browser/sandbox E2E, hosted CI or merge certificate.",
            "W19 causal attribution remains NOT_TESTED and 12.5x remains deterministic policy replay only; real-agent validation remains PENDING with zero valid submissions.",
            "AuditRepo MAIN moved to c4306861d2d6da31cc1f8eb25ef239fbea2739f5 after PR #764 merged; PR #762 is BEHIND but the staged-tree merge-tree against new MAIN is clean. No rebase, merge, force-push or direct MAIN write was performed.",
            "Exact-head hosted CI for the new commit and the final-tree merge-tree recheck are external post-commit gates, not a stop for independent mission work.",
            "CORE, Operating Model, validator, root regression suites and workflows were not edited; other open PRs and Product lanes remained read-only.",
        ],
    }
    (ROOT / MANIFEST_REL).write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"schemaVersion": manifest["schemaVersion"], "patchBytes": patch_bytes, "patchSha256": patch_sha, "changedFileCount": len(rows), "checkSummary": summary["ok"]}, ensure_ascii=False, indent=2))
    return 0 if patch_sha and patch_bytes and summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
