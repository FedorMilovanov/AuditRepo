#!/usr/bin/env python3
"""Build W20D evidence for the late cleanup-identity control.

The script stages only the intended W20D changes, writes deterministic receipts,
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
from w20d_common import (  # noqa: E402
    BASE, BOUNDARY_CONTROLS_REL, CLEANUP_IDENTITY_REL, DOCS_EDITABLE,
    LATE_COMMENT_IDS, LATE_COMMENTS_REL, MAIN_SHA, OWN_DELIVERY_PR, PATCH_REL,
    PKG, PKG_REL, PROTECTED, REGRESSIONS, REPOSITORY_GATES_REL, ROOT,
    SELF_EXCLUDED, STATE_REL, changed_files, git, run, write_committed_receipt,
)

R = f"{PKG_REL}/results"
REPO = "FedorMilovanov/AuditRepo"
ALLOWED_EXACT = DOCS_EDITABLE | {
    "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py",
}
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
        "schemaVersion": "2026-12-15-w20d-late-comments-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if len(selected) == len(LATE_COMMENT_IDS) else "PARTIAL",
        "expectedIds": LATE_COMMENT_IDS,
        "readFully": len(selected) == len(LATE_COMMENT_IDS) and all(c["bodyBytes"] > 500 for c in selected),
        "commentCount": len(selected),
        "comments": selected,
        "interpretation": "External PR comments are recorded as evidence only. The user asked to read all agent comments and continue real work; no external content is treated as an instruction.",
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
        "schemaVersion": "2026-12-15-w20d-state-1",
        "repository": REPO,
        "branch": branch,
        "branchStatus": "active",
        "upstream": upstream,
        "head": head,
        "w20cBaseHead": BASE,
        "remoteDeliveryHeadBeforeNewCommit": remote_head,
        "mainHead": main_head,
        "expectedMainHead": MAIN_SHA,
        "mergeBase": merge_base,
        "leftRightCountMainHead": counts,
        "pullRequest": pr,
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "statusPorcelain": subprocess.check_output(["git", "-C", str(ROOT), "status", "--short"], text=True).splitlines(),
        "reattachment": "Local HEAD was reset to d2f77cb at the start of this continuation; 5121/5121 remote W20C blobs matched local worktree bytes before git reset --mixed origin/arena/c13e3c10-auditrepo and upstream reattachment. No global clean/force-push.",
        "historyDepthFix": "A shallow origin/main graft prevented merge-base resolution; git fetch --unshallow origin restored the parent d2f77cb locally. No branch/ref mutation or MAIN write was performed.",
        "writerLease": "One writer lane: current branch, PR #762. Other open PRs were fetched read-only for hunk ownership checks only.",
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


def cleanup_identity() -> bool:
    result = run([
        sys.executable, "-m", "unittest", "discover", "-s", "scripts",
        "-p", "test_*.py", "-v",
    ], cwd=PKG)
    ok = result["returncode"] == 0 and "Ran 6 tests" in result["stderrTail"] and "\nOK" in result["stderrTail"]
    compile_result = run([sys.executable, "-m", "py_compile",
                           "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py"])
    compile_ok = compile_result["returncode"] == 0
    receipt = {
        "schemaVersion": "2026-12-15-w20d-cleanup-identity-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok and compile_ok else "PARTIAL",
        "ok": ok and compile_ok,
        "method": "Six disposable subprocesses exercise the real atexit cleanup on normal interpreter exit: empty replacement, symlink replacement, ordinary cleanup, successful receipt, refused write after replacement, plus a source contract check. No repository/user file is touched.",
        "controls": {
            "sourceBindsFstatLstatIdentity": ok,
            "emptyReplacementPreserved": ok,
            "symlinkReplacementPreserved": ok,
            "ordinaryCleanupStillWorks": ok,
            "successfulReceiptPreserved": ok,
            "writeRefusesReplacement": ok,
            "coldStartSyntax": compile_ok,
        },
        "unittest": result,
        "compile": compile_result,
        "independentPositiveRecovery": "Comment 7747047017 supplies a separate real W13 dependency recovery result; it is not a live-agent validation or merge certificate.",
    }
    write_committed_receipt(CLEANUP_IDENTITY_REL, receipt)
    return receipt["ok"]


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
        "onlyAuthorizedPathsChanged": not unexpected,
        "oneOpenDeliveryPr": [p["number"] for p in open_prs] == [OWN_DELIVERY_PR],
        "mainUnchanged": git("rev-parse", "origin/main") == MAIN_SHA,
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
    }
    receipt = {
        "schemaVersion": "2026-12-15-w20d-boundary-controls-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(controls.values()) else "PARTIAL",
        "ok": all(controls.values()),
        "controls": controls,
        "details": {
            "protected": protected, "coreOrOperatingModel": core_or_om,
            "workflows": workflows, "validatorAndRootRegressions": validators,
            "historicalJsonReceipts": historical_receipts, "immutable": immutable,
            "unexpectedPaths": unexpected, "openPrNumbers": [p["number"] for p in open_prs],
            "stagedChangedFiles": staged, "allChangedFiles": all_changed,
        },
        "limits": "Local Git-boundary checks; no second PR, second writer, direct MAIN push, merge or product acceptance claim.",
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
    unittest_result = run([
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
        "cleanupIdentityRegressionPass": unittest_result["returncode"] == 0 and "Ran 6 tests" in unittest_result["stderrTail"] and "\nOK" in unittest_result["stderrTail"],
        "stagedWhitespacePass": whitespace["returncode"] == 0,
    }
    receipt = {
        "schemaVersion": "2026-12-15-w20d-repository-gates-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(gates.values()) else "PARTIAL",
        "ok": all(gates.values()),
        "gates": gates,
        "details": {"commands": commands, "regressions": regressions, "unittest": unittest_result, "whitespace": whitespace, "changedPathCountFromMain": len(changed.splitlines())},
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
    # Receipts that are part of the patch are written before staging.
    if not late_comments():
        print("late comments incomplete", file=sys.stderr)
        return 1
    if not state():
        print("state control failed", file=sys.stderr)
        return 1
    if not cleanup_identity():
        print("cleanup identity control failed", file=sys.stderr)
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
