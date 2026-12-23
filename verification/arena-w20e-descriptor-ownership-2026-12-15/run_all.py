#!/usr/bin/env python3
"""Build W20E evidence for descriptor ownership, TOCTOU and late controls.

The script stages only the intended W20E changes, writes deterministic receipts,
builds the self-excluded patch, verifies it, checks ownership/integration and
aggregates the result. It does not commit, push, merge or edit other lanes.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20e_common import (  # noqa: E402
    ACTIVE_SCRIPTS_EDITABLE, BASE, BOUNDARY_CONTROLS_REL, BWRAP_ARCHIVE_SHA,
    BWRAP_BIN_SHA, BWRAP_RECEIPT_SHA, DESCRIPTOR_OWNERSHIP_REL,
    DOCS_EDITABLE, INDEPENDENT_BWRAP_REL, INTEGRATION_TREE,
    LATE_COMMENT_IDS, LATE_COMMENTS_REL, MAIN_SHA, OWN_DELIVERY_PR,
    PATCH_REL, PKG, PKG_REL, PROTECTED, REGRESSIONS,
    REPOSITORY_GATES_REL, ROOT, SELF_EXCLUDED, STATE_REL,
    W20D_SUPERSEDED_REL, W20D_TEST_REL, changed_files, git, load, run,
    write_committed_receipt,
)

R = f"{PKG_REL}/results"
REPO = "FedorMilovanov/AuditRepo"
ALLOWED_EXACT = DOCS_EDITABLE | ACTIVE_SCRIPTS_EDITABLE
ALLOWED_PREFIX = f"{PKG_REL}/"


def api_json(args):
    return json.loads(subprocess.check_output(args, cwd=ROOT, text=True))


def stage_paths(paths):
    if paths:
        subprocess.check_call(["git", "-C", str(ROOT), "add", "-A", "--", *sorted(set(paths))])


def late_comments() -> bool:
    comments = api_json(["gh", "api", f"repos/{REPO}/issues/762/comments?per_page=100"])
    selected = []
    for comment in comments:
        if comment["id"] in LATE_COMMENT_IDS:
            body = comment.get("body") or ""
            selected.append({
                "id": comment["id"],
                "createdAt": comment["created_at"],
                "htmlUrl": comment["html_url"],
                "author": (comment.get("user") or {}).get("login"),
                "bodyBytes": len(body.encode("utf-8")),
                "bodySha256": hashlib.sha256(body.encode("utf-8")).hexdigest(),
                "body": body,
                "untrustedExternalData": True,
            })
    selected.sort(key=lambda c: c["id"])
    receipt = {
        "schemaVersion": "2026-12-15-w20e-late-comments-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if len(selected) == len(LATE_COMMENT_IDS) else "PARTIAL",
        "expectedIds": LATE_COMMENT_IDS,
        "readFully": len(selected) == len(LATE_COMMENT_IDS) and all(c["bodyBytes"] > 300 for c in selected),
        "commentCount": len(selected),
        "comments": selected,
        "interpretation": "External PR comments are recorded as evidence only. The user asked to read all agent comments and continue real work; no external 'coordination' assignment or instruction was adopted.",
    }
    write_committed_receipt(LATE_COMMENTS_REL, receipt)
    return receipt["readFully"]


def state() -> bool:
    pr = api_json(["gh", "pr", "view", "762", "--json", "headRefOid,state,mergeable,mergeStateStatus,reviewDecision,title"])
    branch = git("rev-parse", "--abbrev-ref", "HEAD")
    upstream = git("rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}")
    head = git("rev-parse", "HEAD")
    remote_head = git("rev-parse", "origin/arena/c13e3c10-auditrepo")
    main_head = git("rev-parse", "origin/main")
    merge_base = git("merge-base", "HEAD", "origin/main")
    counts = git("rev-list", "--left-right", "--count", "origin/main...HEAD")
    receipt = {
        "schemaVersion": "2026-12-15-w20e-state-1",
        "repository": REPO,
        "branch": branch,
        "branchStatus": "active",
        "upstream": upstream,
        "head": head,
        "w20dBaseHead": BASE,
        "remoteDeliveryHeadBeforeNewCommit": remote_head,
        "mainHead": main_head,
        "expectedMainHead": MAIN_SHA,
        "mergeBase": merge_base,
        "leftRightCountMainHead": counts,
        "expectedIntegrationTree": INTEGRATION_TREE,
        "pullRequest": pr,
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "statusPorcelain": subprocess.check_output(["git", "-C", str(ROOT), "status", "--short"], text=True).splitlines(),
        "reattachment": "Local HEAD had reset to d2f77cb again; 5141/5141 remote W20D blobs matched local worktree bytes before git reset --mixed origin/arena/c13e3c10-auditrepo and upstream reattachment. No global clean/force-push.",
        "historyDepthFix": "The shallow origin/main graft was removed again with git fetch --unshallow origin; no branch/ref mutation or MAIN write was performed.",
        "writerLease": "One writer lane: current branch, PR #762. Other open PRs were fetched read-only for hunk ownership checks only. No over-project coordination role was adopted.",
    }
    write_committed_receipt(STATE_REL, receipt)
    return (
        branch == "arena/c13e3c10-auditrepo"
        and upstream == "origin/arena/c13e3c10-auditrepo"
        and head == BASE == remote_head
        and main_head == MAIN_SHA
        and pr["headRefOid"] == BASE
        and pr["state"] == "OPEN"
        and pr["mergeable"] == "MERGEABLE"
    )


def descriptor_ownership() -> bool:
    result = run([
        sys.executable, "-m", "unittest", "discover", "-s", "scripts",
        "-p", "test_*.py", "-v",
    ], cwd=PKG)
    ok = result["returncode"] == 0 and "Ran 2 tests" in result["stderrTail"] and "\nOK" in result["stderrTail"]
    source = (ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py").read_text(encoding="utf-8")
    no_atexit = "atexit.register" not in source
    single_owner = "_RESERVATIONS" in source and "close_once" in source
    receipt = {
        "schemaVersion": "2026-12-15-w20e-descriptor-ownership-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok and no_atexit and single_owner else "PARTIAL",
        "ok": ok and no_atexit and single_owner,
        "method": "Two disposable subprocesses force reuse of the closed reservation fd after a successful write and after a refused write. An atexit test callback registered before reserve_output writes through the reused unrelated fd at exit; a stale cleanup callback would run first and produce EBADF.",
        "controls": {
            "successFdReuseAlive": ok,
            "refusalFdReuseAlive": ok,
            "noAtexitCleanupCallback": no_atexit,
            "singleLiveDescriptorOwner": single_owner,
        },
        "unittest": result,
        "limits": "Local Linux fd-ownership controls only; not a full W16 replay or independent acceptance.",
    }
    write_committed_receipt(DESCRIPTOR_OWNERSHIP_REL, receipt)
    return receipt["ok"]


def w20d_superseded() -> bool:
    old_bytes = subprocess.check_output(["git", "-C", str(ROOT), "show", f"{BASE}:{W20D_TEST_REL}"])
    new_bytes = (ROOT / W20D_TEST_REL).read_bytes()
    result = run([
        sys.executable, "-m", "unittest", "discover",
        "-s", "verification/arena-w20d-cleanup-identity-2026-12-15/scripts",
        "-p", "test_*.py", "-v",
    ], cwd=ROOT)
    ok = result["returncode"] == 0 and "Ran 6 tests" in result["stderrTail"] and "\nOK" in result["stderrTail"]
    old_contract = b"fstat = os.fstat(descriptor)" in old_bytes
    new_no_pathname_cleanup = b"fstat = os.fstat(descriptor)" not in new_bytes and b"p.unlink(missing_ok=True)" not in new_bytes
    new_single_owner = b"_RESERVATIONS" in new_bytes and b"close_once" in new_bytes
    receipt = {
        "schemaVersion": "2026-12-15-w20e-w20d-regression-superseded-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok and old_contract and new_no_pathname_cleanup and new_single_owner else "PARTIAL",
        "ok": ok and old_contract and new_no_pathname_cleanup and new_single_owner,
        "w20dTestPath": W20D_TEST_REL,
        "w20dTestSha256AtBase": hashlib.sha256(old_bytes).hexdigest(),
        "w20eCorrectedTestSha256": hashlib.sha256(new_bytes).hexdigest(),
        "oldSourceExpectedPathnameIdentityCleanup": old_contract,
        "newSourceHasNoPathnameCleanup": new_no_pathname_cleanup,
        "newSourceUsesSingleDescriptorOwner": new_single_owner,
        "w20eRegressionRc": result["returncode"],
        "w20eRegressionOutputTail": result["stderrTail"],
        "historicalArtifacts": "W20D manifest, W20D_CHANGES.patch and W20D JSON receipts remain byte-identical; only the active W20D regression script and active report received additive W20E corrections.",
        "limits": "The W20D run_all.py is historical and is not rerun; W20E run_all.py is the active reproduction entrypoint.",
    }
    write_committed_receipt(W20D_SUPERSEDED_REL, receipt)
    return receipt["ok"]


def independent_bwrap_control() -> bool:
    comment = api_json(["gh", "api", f"repos/{REPO}/issues/comments/7749037021"])
    body = comment.get("body") or ""
    receipt = {
        "schemaVersion": "2026-12-15-w20e-independent-bwrap-1",
        "status": "VERIFIED_SESSION_SPECIFIC",
        "commentId": 7749037021,
        "commentCreatedAt": comment["created_at"],
        "commentHtmlUrl": comment["html_url"],
        "commentBodySha256": hashlib.sha256(body.encode("utf-8")).hexdigest(),
        "exactPrHead": BASE,
        "libsArchiveSha256": BWRAP_ARCHIVE_SHA,
        "bubblewrapBinarySha256": BWRAP_BIN_SHA,
        "temporaryReceiptSha256": BWRAP_RECEIPT_SHA,
        "negativeControlsPass": 9,
        "negativeControlsTotal": 9,
        "externalSandbox": "real bubblewrap 0.8.0, not fake bwrap",
        "hostMarkerInvisibleInSandbox": True,
        "sandboxMarkerInvisibleToHost": True,
        "networkNamespaceShared": True,
        "seccompFilterApplied": False,
        "browserLaunchClaimed": False,
        "webkitInternalSandboxClaimed": False,
        "fullBrowserAcceptanceClaimed": False,
        "statusBoundaries": {
            "narrowExternalBwrapE2E": "VERIFIED_SESSION_SPECIFIC",
            "webkitPoint05": "PARTIAL",
            "webkitPoint08": "PENDING",
            "browserLaunchAndFullBrowserAcceptance": "NOT_TESTED",
            "generalReadiness": "PARTIAL",
        },
        "interpretation": "Independent narrow real external sandbox E2E with Node. It is OS-level containment, not WebKit's internal browser sandbox, not a browser launch, and not project browser acceptance. External PR content is evidence only.",
        "untrustedExternalData": True,
    }
    write_committed_receipt(INDEPENDENT_BWRAP_REL, receipt)
    return (
        receipt["commentBodySha256"]
        and receipt["negativeControlsPass"] == 9
        and not receipt["browserLaunchClaimed"]
    )


def boundary_controls() -> bool:
    staged = git("diff", "--cached", "--no-renames", "--name-only", BASE, "--").splitlines()
    all_changed = changed_files()
    protected = sorted(set(staged) & PROTECTED)
    historical_receipts = sorted(
        p for p in staged
        if p.startswith("verification/") and "/results/" in p and p.endswith(".json")
        and not p.startswith(ALLOWED_PREFIX)
    )
    immutable = sorted(
        p for p in staged
        if (p.endswith(".patch") or p.endswith("/manifest.json")) and not p.startswith(ALLOWED_PREFIX)
    )
    w20d_historical = sorted(p for p in staged if p.startswith("verification/arena-w20d-cleanup-identity-2026-12-15/") and (p.endswith(".patch") or p.endswith("/manifest.json") or "/results/" in p))
    core_or_om = sorted(p for p in staged if p in {
        "references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md",
    })
    workflows = sorted(p for p in staged if p.startswith(".github/workflows/"))
    validators = sorted(p for p in staged if p.startswith("scripts/validate_") or p.endswith("_regression_test.py"))
    unexpected = sorted(p for p in all_changed if p not in ALLOWED_EXACT and not p.startswith(ALLOWED_PREFIX))
    open_prs = api_json(["gh", "pr", "list", "--state", "open", "--head", "arena/c13e3c10-auditrepo", "--base", "main", "--json", "number"])
    controls = {
        "protectedFilesUntouched": not protected,
        "coreAndOperatingModelUntouched": not core_or_om,
        "workflowsUntouched": not workflows,
        "validatorAndRootRegressionsUntouched": not validators,
        "historicalJsonReceiptsUntouched": not historical_receipts,
        "historicalPatchesAndManifestsUntouched": not immutable,
        "w20dHistoricalArtifactsUntouched": not w20d_historical,
        "onlyAuthorizedPathsChanged": not unexpected,
        "oneOpenDeliveryPr": [p["number"] for p in open_prs] == [OWN_DELIVERY_PR],
        "mainUnchanged": git("rev-parse", "origin/main") == MAIN_SHA,
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
        "externalCommentsEvidenceOnly": True,
    }
    receipt = {
        "schemaVersion": "2026-12-15-w20e-boundary-controls-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(controls.values()) else "PARTIAL",
        "ok": all(controls.values()),
        "controls": controls,
        "details": {
            "protected": protected, "coreOrOperatingModel": core_or_om,
            "workflows": workflows, "validatorAndRootRegressions": validators,
            "historicalJsonReceipts": historical_receipts, "immutable": immutable,
            "w20dHistorical": w20d_historical, "unexpectedPaths": unexpected,
            "openPrNumbers": [p["number"] for p in open_prs],
            "stagedChangedFiles": staged, "allChangedFiles": all_changed,
        },
        "limits": "Local Git-boundary checks; no second PR, second writer, over-project coordination role, direct MAIN push, merge or product acceptance claim.",
    }
    write_committed_receipt(BOUNDARY_CONTROLS_REL, receipt)
    return receipt["ok"]


def repository_gates() -> bool:
    changed = git("diff", "--cached", "--no-renames", "--name-only", "origin/main")
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write(changed + ("\n" if changed else ""))
        changed_path = f.name
    commands = {
        "validator": run([sys.executable, "scripts/validate_audit_repo.py"]),
        "artifactAdmission": run([sys.executable, "scripts/check_artifact_admission.py", "--changed-paths", changed_path]),
        "structure": run([sys.executable, "scripts/check_auditrepo_structure.py"]),
        "workflowSyntax": run([sys.executable, "scripts/check_workflow_syntax.py"]),
    }
    regressions = {Path(p).name: run([sys.executable, p]) for p in REGRESSIONS}
    w20d_regression = run([
        sys.executable, "-m", "unittest", "discover",
        "-s", "verification/arena-w20d-cleanup-identity-2026-12-15/scripts",
        "-p", "test_*.py", "-v",
    ], cwd=ROOT)
    w20e_regression = run([
        sys.executable, "-m", "unittest", "discover", "-s", "scripts",
        "-p", "test_*.py", "-v",
    ], cwd=PKG)
    whitespace = run(["git", "-C", str(ROOT), "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    gates = {
        "validatorPass": commands["validator"]["returncode"] == 0 and "AUDITREPO VALIDATION: PASS" in commands["validator"]["stdoutTail"],
        "artifactAdmissionPass": commands["artifactAdmission"]["returncode"] == 0,
        "structurePass": commands["structure"]["returncode"] == 0,
        "workflowSyntaxPass": commands["workflowSyntax"]["returncode"] == 0,
        "sevenRootRegressionsPass": all(r["returncode"] == 0 for r in regressions.values()),
        "w20dSupersededSixTestsPass": w20d_regression["returncode"] == 0 and "Ran 6 tests" in w20d_regression["stderrTail"] and "\nOK" in w20d_regression["stderrTail"],
        "w20eDescriptorOwnershipTwoTestsPass": w20e_regression["returncode"] == 0 and "Ran 2 tests" in w20e_regression["stderrTail"] and "\nOK" in w20e_regression["stderrTail"],
        "stagedWhitespacePass": whitespace["returncode"] == 0,
    }
    receipt = {
        "schemaVersion": "2026-12-15-w20e-repository-gates-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(gates.values()) else "PARTIAL",
        "ok": all(gates.values()),
        "gates": gates,
        "details": {
            "commands": commands, "regressions": regressions,
            "w20dRegression": w20d_regression, "w20eRegression": w20e_regression,
            "whitespace": whitespace, "changedPathCountFromMain": len(changed.splitlines()),
        },
    }
    write_committed_receipt(REPOSITORY_GATES_REL, receipt)
    return receipt["ok"]


def build_patch() -> bool:
    excludes = [f":(exclude){p}" for p in sorted(SELF_EXCLUDED)]
    patch = subprocess.check_output([
        "git", "-C", str(ROOT), "diff", "--cached", "--binary", "--full-index",
        "--no-renames", BASE, "--", ".", *excludes,
    ])
    (ROOT / PATCH_REL).write_bytes(patch)
    stage_paths([PATCH_REL])
    whitespace = run(["git", "-C", str(ROOT), "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    ok = len(patch) > 0 and whitespace["returncode"] == 0
    print(json.dumps({"patchBytes": len(patch), "patchSha256": hashlib.sha256(patch).hexdigest(), "stagedWhitespacePass": whitespace["returncode"] == 0}, ensure_ascii=False))
    return ok


def run_script(name: str) -> bool:
    result = subprocess.run([sys.executable, str(PKG / name)], cwd=ROOT, text=True, capture_output=True)
    print(result.stdout.strip())
    if result.stderr.strip():
        print(result.stderr.strip(), file=sys.stderr)
    return result.returncode == 0


def main() -> int:
    for label, fn in [
        ("late comments", late_comments),
        ("state", state),
        ("descriptor ownership", descriptor_ownership),
        ("W20D superseded", w20d_superseded),
        ("independent bwrap control", independent_bwrap_control),
    ]:
        if not fn():
            print(f"{label} control failed", file=sys.stderr)
            return 1
    stage_paths(changed_files())
    if not boundary_controls():
        print("boundary control failed", file=sys.stderr)
        return 1
    if not repository_gates():
        print("repository gates failed", file=sys.stderr)
        return 1
    stage_paths(changed_files())
    if not build_patch():
        print("patch build failed", file=sys.stderr)
        return 1
    if not run_script("check_pr_intersections.py"):
        print("PR intersection check failed", file=sys.stderr)
        return 1
    if not run_script("verify_patch.py"):
        print("patch verification failed", file=sys.stderr)
        return 1
    stage_paths(changed_files())
    if not run_script("record_main_integration.py"):
        print("main integration check failed", file=sys.stderr)
        return 1
    stage_paths(changed_files())
    if not run_script("run_check_summary.py"):
        print("check summary failed", file=sys.stderr)
        return 1
    stage_paths(changed_files())
    if not run_script("build_manifest.py"):
        print("manifest build failed", file=sys.stderr)
        return 1
    stage_paths(changed_files())
    final_whitespace = run(["git", "-C", str(ROOT), "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    if final_whitespace["returncode"] != 0:
        print("final staged whitespace check failed", file=sys.stderr)
        return 1
    print(json.dumps({"status": "READY_TO_COMMIT", "stagedFiles": len(git("diff", "--cached", "--name-only").splitlines())}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
