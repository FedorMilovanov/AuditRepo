#!/usr/bin/env python3
"""Generate the W18 manifest from staged Git blobs and dated receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w18_common import (  # noqa: E402
    BASE, CHECK_SUMMARY_REL, INTERSECTIONS_REL, MAIN_INTEGRATION_REL, MAIN_SHA,
    MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL, PATCH_VERIFY_REL, PKG, PKG_REL,
    ROOT, SELF_EXCLUDED, changed_files, git, load, sha256,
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
    findings = load(f"{R}/findings-map.json")
    audit = load(f"{R}/audit-response.json")
    nav = load(f"{R}/navigation.json")
    cold = load(f"{R}/cold-start-from-commit.json")
    full = load(f"{R}/full-main-integration.json")
    spanish = load(f"{R}/spanish-diacritic.json")
    links = load(f"{R}/link-check.json")
    patch = load(PATCH_VERIFY_REL)
    summary = load(CHECK_SUMMARY_REL)
    mainint = load(MAIN_INTEGRATION_REL)
    patch_path = ROOT / PATCH_REL
    scripts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file())
    checkers = sorted(str(p.relative_to(ROOT)) for p in PKG.glob("*.py"))
    receipts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file())

    manifest = {
        "schemaVersion": "2026-12-15-w18-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W18 response to all independent-agent comments on PR #762: read 36 issue comments, 9 review comments and 9 formal reviews; map 32 findings; harden Runtime Manager, WebKit, W15 and W17 scripts; add published-commit replay and negative controls; update the same integration PR without a second PR, direct MAIN push or merge.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W18 audit-response research, code hardening, dated corrections, negative controls, evidence package and delivery on arena/c13e3c10-auditrepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": MAIN_SHA,
        "actualMainHead": git("rev-parse", "origin/main"),
        "headShaAtPackageBuild": git("rev-parse", "HEAD"),
        "w18BaseHead": BASE,
        "historicalW17Head": BASE,
        "historicalW16Head": "aff29a17a814e21d60aedceb308f90e5b070cbc2",
        "delivery": "same existing delivery PR #762 updated after final W18 commit/push/remote-readback; no second PR, no direct MAIN push, no merge",
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "pullRequestUpdated": True,
        "historicalArtifacts": "W11+, W12, W13 historical, W13 continuation, W14, W15, W16 and W17 packages frozen; no historical manifest, patch or JSON receipt rewritten. Active scripts and dated report corrections were updated; W14 patch-verify receipt mismatch remains a documented historical boundary.",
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
        "externalGate": "PENDING for independent WebKit point 08 and integrator review",
        "preservedW13States": cap["preservedW13States"],
        "capabilityMap": {"path": f"{R}/capability-map.json", "capabilityCount": cap["capabilityCount"], "statusCounts": cap["statusCounts"]},
        "agentComments": {
            "issueCommentsRead": 36,
            "reviewCommentsRead": 9,
            "formalReviewsRead": 9,
            "repositoryIssueCommentsScanned": 2291,
            "findingsMapped": findings["findingCount"],
            "findingsMap": f"{R}/findings-map.json",
            "googleDrive": "connected but off; not used",
        },
        "auditResponse": {
            "receipt": f"{R}/audit-response.json",
            "status": audit["status"],
            "controlCount": len(audit["controls"]),
            "allControlsPass": all(audit["controls"].values()),
        },
        "publishedCommitReplay": {
            "navigation": {"receipt": f"{R}/navigation.json", "status": nav["status"], "sourceCommitSha": nav["sourceCommitSha"], "sourceTreeSha": nav["sourceTreeSha"]},
            "coldStart": {"receipt": f"{R}/cold-start-from-commit.json", "status": cold["status"], "sourceCommitSha": cold["sourceCommitSha"], "sourceTreeSha": cold["sourceTreeSha"]},
        },
        "fullMainIntegration": {"receipt": f"{R}/full-main-integration.json", "status": full["status"], "changedPathCountFromMain": full["changedPathCountFromMain"], "externalOpenPrCount": full["externalOpenPrCount"]},
        "historicalBoundaries": {
            "spanishFalseSubstitution": {"receipt": f"{R}/spanish-diacritic.json", "status": spanish["status"]},
            "w14PatchVerifyReceipt": "historical mismatch preserved; newer patch verifiers self-exclude their own output",
        },
        "documentation": {"linkCheck": f"{R}/link-check.json", "ok": links["ok"], "brokenLinks": len(links["brokenLinks"]), "readmeAdditiveOnly": links["readmeAdditiveOnly"]},
        "googleDrive": {"connected": True, "enabledForConversation": False, "used": False, "purpose": "connector was off; user clarified comments are in the branch/PR"},
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "externalOpenPrCount": intersections["externalOpenPrCount"],
            "excludedPrNumbers": intersections["excludedPrNumbers"],
            "numericRangeOverlaps": sum(x["numericRangeOverlap"] for p in intersections["pulls"] for x in p["intersections"]),
            "w18SpecificConflictRegions": sum(len(p["w18SpecificConflictRegions"]) for p in intersections["pulls"]),
        },
        "checks": {"patchVerify": PATCH_VERIFY_REL, "patchStatus": patch["status"], "checkSummary": CHECK_SUMMARY_REL, "checkSummaryOk": summary["ok"], "mainIntegration": mainint["status"]},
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
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/check_links.py",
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
            "noWriteCapableMarkdownWorkflow": True,
            "isolatedPrefixes": ["/tmp/arena-w18-*"],
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING; official Playwright Firefox stays BLOCKED; hardware GPU/browser WebGPU and noisy multilingual scans remain NOT_TESTED.",
            "Full transitive npm dependency locking for W14/W15 clean rebuild remains PARTIAL/NOT_TESTED.",
            "Cold-start replay covered one ocr profile and one Node module load from a published commit; not the full W11+ matrix or project acceptance.",
            "Semantic #544 README conflict and #608 older-base conflicts require an integrator decision; no merge was performed.",
            "Exact-head CI and independent integrator review must be repeated after PR #762 receives the W18 HEAD.",
            "Google Drive was connected but off and was not used; no connector content was committed.",
            "No direct MAIN push, second PR, CORE/Operating Model/validator/workflow edit or write-capable Markdown workflow.",
        ],
    }
    (PKG / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"changedFileCount": len(rows), "scriptCount": len(scripts), "checkerCount": len(checkers), "receiptCount": len(receipts), "findings": findings["findingCount"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
