#!/usr/bin/env python3
"""W20C serialized-integration controls; no live-agent or Product claims."""
from __future__ import annotations

import concurrent.futures
import contextlib
import hashlib
import io
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20c_common import (  # noqa: E402
    ASSISTANT_CURRENT_PATCH_SHA, ASSISTANT_REMOTE_HEAD, BASE, DOCS_EDITABLE,
    GB_PRODUCT_MAIN, MAIN_SHA, OWNER_COMMENT_IDS, OWN_DELIVERY_PR, PATCH_REL,
    PKG_REL, PR763_HEAD, PROTECTED, REGRESSIONS, ROOT, SELF_EXCLUDED, W19_HEAD,
    changed_files, git, load, now, run, sha256, write_receipt,
)

R = f"{PKG_REL}/results"
W13_RECOVERY = ROOT / "verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py"
W16_COLD_START = ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py"
W16_HISTORICAL = ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/results/cold-start-restore.json"
W19_RUN_ALL = ROOT / "verification/arena-w19-autonomous-turn-duration-2026-12-15/run_all.py"
W19_SUMMARY = ROOT / "verification/arena-w19-autonomous-turn-duration-2026-12-15/run_check_summary.py"
W20_VALIDATOR = ROOT / "verification/arena-w20-real-agent-validation-2026-12-15/scripts/validate_real_agent_submission.py"
W20_TASK = ROOT / "verification/arena-w20-real-agent-validation-2026-12-15/task.json"
W13_SMOKE_SCRIPTS = [
    ROOT / "verification/arena-w13-capability-discovery-2026-12-13/scripts/documents_data.py",
    ROOT / "verification/arena-w13-capability-discovery-2026-12-13/scripts/media_graphics.py",
    ROOT / "verification/arena-w13-capability-discovery-2026-12-13/scripts/native_engineering.py",
    ROOT / "verification/arena-w13-capability-discovery-2026-12-13/scripts/parallel_execution.py",
]
W19_HISTORICAL = [
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/results/factor-analysis.json",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/results/turn-policy-replay.json",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/results/negative-controls.json",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/results/check-summary.json",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/results/command-candidate.json",
]
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


def load_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, str(path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(mod)
    return mod


def api_json(args):
    return json.loads(subprocess.check_output(args, cwd=ROOT, text=True))


def state_controls() -> tuple[dict[str, bool], dict]:
    owner = load(f"{R}/owner-instructions.json")
    lease = load(f"{R}/writer-lease-serialization.json")
    decision = load(f"{R}/integration-decision.json")
    ci = load(f"{R}/active-ci.json")
    pr = api_json(["gh", "pr", "view", "762", "--json", "headRefOid,state,mergeable,reviewDecision,title"])
    comments = api_json(["gh", "api", "repos/FedorMilovanov/AuditRepo/issues/762/comments?per_page=100"])
    later = [c["id"] for c in comments if c["id"] > 7742443304]
    late_recorded = owner["lateIndependentControlsRead"] is True and set(later) == set(owner["lateIndependentControlIds"])
    assistant_head = git("rev-parse", "origin/arena/01fd2e2e-auditrepo")
    pr763_head = git("rev-parse", "origin/arena/f2bcb980-auditrepo")
    pr764_head = subprocess.check_output(
        ["gh", "api", "repos/FedorMilovanov/AuditRepo/pulls/764", "--jq", ".head.sha"], text=True
    ).strip()
    assistant_patch = subprocess.check_output(
        ["git", "-C", str(ROOT), "diff", "--binary", f"{W19_HEAD}..origin/arena/01fd2e2e-auditrepo"]
    )
    assistant_sha = hashlib.sha256(assistant_patch).hexdigest()
    gb_main = subprocess.check_output(
        ["gh", "api", "repos/FedorMilovanov/gb-is-my-strength/commits/main", "--jq", ".sha"], text=True
    ).strip()
    checks = api_json([
        "gh", "api", f"repos/FedorMilovanov/AuditRepo/commits/{BASE}/check-runs?per_page=100"
    ])
    ci_ok = checks.get("total_count") == 2 and all(c.get("conclusion") == "success" for c in checks.get("check_runs", []))
    ahead_behind = git("rev-list", "--left-right", "--count", "origin/main...HEAD")
    tree = git("write-tree")
    temp_commit = subprocess.check_output(
        ["git", "-C", str(ROOT), "commit-tree", tree, "-p", "HEAD", "-m", "temporary W20C staged tree"], text=True
    ).strip()
    mt = subprocess.run(
        ["git", "-C", str(ROOT), "merge-tree", "--write-tree", temp_commit, "origin/main"],
        text=True, capture_output=True,
    )
    merge_tree_clean = mt.returncode == 0
    controls = {
        "allOwnerDirectivesRead": owner["readFully"] is True and owner["ownerDirectiveCount"] == 9 and [x["id"] for x in owner["ownerDirectives"]] == OWNER_COMMENT_IDS,
        "lateIndependentControlsRead": late_recorded,
        "writerLeaseSerialized": lease["status"] == "SERIALIZED" and lease["deliveryPullRequest"] == OWN_DELIVERY_PR,
        "integrationDecisionNarrow": decision["decision"] == "NARROW_SERIALIZED_INTEGRATION" and decision["historicalArtifactsPreserved"] is True,
        "actualStateMatches": git("rev-parse", "HEAD") == BASE and git("rev-parse", "--abbrev-ref", "HEAD") == "arena/c13e3c10-auditrepo" and git("rev-parse", "origin/main") == MAIN_SHA and git("rev-parse", "origin/arena/c13e3c10-auditrepo") == BASE,
        "pr762OpenAtExpectedHead": pr["state"] == "OPEN" and pr["headRefOid"] == BASE and pr["mergeable"] in {"MERGEABLE", "UNKNOWN"} and pr["reviewDecision"] == "",
        "mainReconciledAndMergeTreeClean": git("rev-parse", "origin/main") == ci["auditRepoMainAfterPr764Merge"] == MAIN_SHA and ahead_behind.startswith("1\t") and merge_tree_clean,
        "assistantHeadAndPatchExact": assistant_head == ASSISTANT_REMOTE_HEAD and assistant_sha == ASSISTANT_CURRENT_PATCH_SHA,
        "otherLaneHeadsRead": pr763_head == PR763_HEAD and pr764_head == ci["pr764Head"] and gb_main == GB_PRODUCT_MAIN,
        "activeCiRecorded": ci["currentPr762Head"] == BASE and ci_ok and ci["auditRepoMainAfterPr764Merge"] == MAIN_SHA and all(c["conclusion"] == "success" for c in ci["pr764HeadCheckRuns"]),
    }
    return controls, {"laterCommentIds": later, "lateControlsRecorded": late_recorded, "assistantPatchSha256": assistant_sha, "gbMain": gb_main, "pr763Head": pr763_head, "pr764Head": pr764_head, "aheadBehind": ahead_behind, "mergeTreeClean": merge_tree_clean, "mergeTreeOutputHead": mt.stdout.strip()[:120], "pr762Mergeable": pr.get("mergeable"), "pr762MergeStateStatus": pr.get("mergeStateStatus"), "checkRunConclusions": [c.get("conclusion") for c in checks.get("check_runs", [])]}


def dependency_recovery_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    m = load_module(W13_RECOVERY, "w20c_dependency_recovery")
    src = W13_RECOVERY.read_text(encoding="utf-8")
    static_ok = (
        'EXTENSION = PREFIX / "w13-extension"' in src
        and "shutil.rmtree(p)" not in src
        and 'WHEELHOUSE = Path("/tmp/arena-w13-wheelhouse")' not in src
        and 'raise RuntimeError("uv bootstrap completed without an executable' in src
    )

    def configure(prefix: Path):
        m.PREFIX = prefix
        ext = m.EXTENSION = prefix / "w13-extension"
        m.RESULTS = ext / "results"
        m.WHEELHOUSE = ext / "wheelhouse"
        m.NPM_TARBALLS = ext / "npm-tarballs"
        m.OFFLINE_NPM = ext / "offline-npm"
        m.UV_PREFIX = ext / "uv"
        m.UV_TARGET = ext / "uv-offline-target"
        m.W13_PY = ext / "site-packages-w13"

    original_run = m.run
    details = {}
    try:
        m.run = lambda *a, **k: (_ for _ in ()).throw(RuntimeError("stopped before network"))
        fresh = tmp / "fresh"
        fresh.mkdir()
        (fresh / "manager-sentinel").write_text("preserve", encoding="utf-8")
        configure(fresh)
        try:
            m.main()
            fresh_rejected = False
        except RuntimeError:
            fresh_rejected = True
        fresh_ok = fresh_rejected and (fresh / "manager-sentinel").read_text() == "preserve" and (fresh / "w13-extension/wheelhouse").is_dir()

        existing = tmp / "existing"
        existing.mkdir()
        (existing / "manager-sentinel").write_text("preserve", encoding="utf-8")
        ext = existing / "w13-extension"
        ext.mkdir()
        (ext / "old").write_text("old", encoding="utf-8")
        configure(existing)
        m.run = lambda *a, **k: (_ for _ in ()).throw(AssertionError("network must not run"))
        try:
            m.main()
            existing_rejected = False
        except FileExistsError:
            existing_rejected = True
        except Exception:
            existing_rejected = False
        existing_ok = existing_rejected and (existing / "manager-sentinel").read_text() == "preserve" and (ext / "old").read_text() == "old"

        real = tmp / "real"
        real.mkdir()
        (real / "manager-sentinel").write_text("preserve", encoding="utf-8")
        alias = tmp / "alias"
        alias.symlink_to(real, target_is_directory=True)
        configure(alias)
        try:
            m.main()
            symlink_rejected = False
        except OSError:
            symlink_rejected = True
        except Exception:
            symlink_rejected = False
        symlink_ok = symlink_rejected and (real / "manager-sentinel").read_text() == "preserve"
    finally:
        m.run = original_run
    return {
        "safeExtensionStaticContract": static_ok,
        "freshPrefixCreatesOnlyOwnExtension": fresh_ok,
        "existingExtensionRejected": existing_ok,
        "symlinkBaseRejected": symlink_ok,
    }, {"freshPrefix": str(fresh), "existingPrefix": str(existing), "symlinkBase": str(alias), "networkReplay": "NOT_TESTED"}


def w19_methodology_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    before = {p: sha256(ROOT / p) for p in W19_HISTORICAL}
    env = os.environ.copy()
    receipt_dir = tmp / "w19-receipts"
    receipt_dir.mkdir()
    env["ARENA_W19_RECEIPT_DIR"] = str(receipt_dir)
    env.pop("ARENA_ALLOW_HISTORICAL_WRITE", None)
    p1 = subprocess.run([sys.executable, str(W19_RUN_ALL)], cwd=ROOT, env=env, text=True, capture_output=True, timeout=300)
    p2 = subprocess.run([sys.executable, str(W19_SUMMARY)], cwd=ROOT, env=env, text=True, capture_output=True, timeout=300)
    after = {p: sha256(ROOT / p) for p in W19_HISTORICAL}
    try:
        out1 = json.loads(p1.stdout)
        out2 = json.loads(p2.stdout)
        no_cert = (
            out1["controls"]["policyReplayPass"] is False
            and out1["controls"]["rootCauseIsCompletionAndPlanning"] is False
            and out2["checks"]["policy_replay_pass"] is False
            and out2["checks"]["root_cause_mapped"] is False
        )
    except Exception as e:
        no_cert = False
        out1 = {"parseError": str(e), "stdoutTail": p1.stdout[-500:]}
        out2 = {"parseError": str(e), "stdoutTail": p2.stdout[-500:]}
    controls = {
        "w19ActiveCheckersRefuseCertification": p1.returncode != 0 and p2.returncode != 0 and no_cert,
        "w19HistoricalReceiptsUnchanged": before == after,
    }
    return controls, {"runAllRc": p1.returncode, "summaryRc": p2.returncode, "runAllStatus": out1.get("status"), "summaryStatus": out2.get("status"), "receiptDir": str(receipt_dir)}


def check_cold_start_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    m = load_module(W16_COLD_START, "w20c_check_cold_start")
    before = sha256(W16_HISTORICAL)
    try:
        m.reserve_output(str(W16_HISTORICAL))
        historical_rejected = False
    except SystemExit:
        historical_rejected = True
    env = os.environ.copy()
    env.pop("ARENA_W16_COLD_START_OUT", None)
    env.pop("ARENA_ALLOW_HISTORICAL_WRITE", None)
    cli = subprocess.run(
        [sys.executable, str(W16_COLD_START), "--out", str(W16_HISTORICAL)],
        cwd=ROOT, env=env, text=True, capture_output=True, timeout=60,
    )
    cli_rejected = cli.returncode != 0 and "refusing to overwrite tracked historical evidence" in cli.stderr
    historical_unchanged = sha256(W16_HISTORICAL) == before
    private = tmp / "private.json"
    p = m.reserve_output(str(private))
    m.write_receipt_safely({"status": "PARTIAL", "schemaVersion": "control"}, p)
    partial = json.loads(p.read_text())["status"] == "PARTIAL"
    data = p.read_bytes()
    try:
        m.reserve_output(str(private))
        existing_rejected = False
    except SystemExit:
        existing_rejected = True
    parallel_path = tmp / "parallel.json"
    def reserve(_):
        try:
            return ("ok", str(m.reserve_output(str(parallel_path))))
        except SystemExit as e:
            return ("error", str(e))
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
        parallel = list(ex.map(reserve, range(2)))
    replaced = tmp / "replaced.json"
    sentinel = tmp / "replacement-sentinel"
    sentinel.write_text("preserve", encoding="utf-8")
    p2 = m.reserve_output(str(replaced))
    os.unlink(p2)
    p2.symlink_to(sentinel)
    try:
        m.write_receipt_safely({"status": "PARTIAL", "schemaVersion": "control"}, p2)
        replacement_rejected = False
    except SystemExit:
        replacement_rejected = True
    descriptor_released = str(replaced) not in m._RESERVED_FDS
    sentinel_unchanged = sentinel.read_text(encoding="utf-8") == "preserve"
    return {
        "historicalReceiptRejected": historical_rejected and historical_unchanged,
        "cliOutRejectsHistoricalReceipt": cli_rejected and historical_unchanged,
        "privatePartialReceiptExclusive": partial and existing_rejected and p.read_bytes() == data,
        "parallelReservationExclusive": sum(k == "ok" for k, _ in parallel) == 1 and sum(k == "error" for k, _ in parallel) == 1,
        "reservedDescriptorRejectsReplacement": replacement_rejected and descriptor_released and sentinel_unchanged,
    }, {"cliRc": cli.returncode, "cliStderrTail": cli.stderr[-300:], "parallelOutcomes": parallel, "replacementSentinelPreserved": sentinel_unchanged}


def receipt_output_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    mods = [
        ("w20_common", ROOT / "verification/arena-w20-real-agent-validation-2026-12-15/w20_common.py", "ARENA_W20_RECEIPT_DIR"),
        ("w20b_common", ROOT / "verification/arena-w20b-late-comments-2026-12-15/w20b_common.py", "ARENA_W20B_RECEIPT_DIR"),
    ]
    saved = {k: os.environ.get(k) for k in ["ARENA_W20_RECEIPT_DIR", "ARENA_W20B_RECEIPT_DIR", "ARENA_ALLOW_HISTORICAL_WRITE"]}
    results = {}
    try:
        for name, path, env_key in mods:
            m = load_module(path, name)
            os.environ.pop(env_key, None)
            os.environ.pop("ARENA_ALLOW_HISTORICAL_WRITE", None)
            known = tmp / f"{name}-temp"
            known.mkdir()
            original = m.tempfile.mkdtemp
            m.tempfile.mkdtemp = lambda prefix=None: str(known)
            try:
                m.write_receipt("probe.json", {"ok": True})
                default_ok = (known / "probe.json").is_file() and not (m.RESULTS / "probe.json").exists()
            finally:
                m.tempfile.mkdtemp = original
            os.environ[env_key] = str(m.RESULTS)
            try:
                m.write_receipt("blocked.json", {"ok": False})
                tracked_rejected = False
            except SystemExit:
                tracked_rejected = True
            blocked_ok = tracked_rejected and not (m.RESULTS / "blocked.json").exists()
            results[name] = {"defaultFreshTemp": default_ok, "trackedRequiresAllowance": blocked_ok}
    finally:
        for k, v in saved.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
    return {
        "w20ReceiptWriterSafe": all(v["defaultFreshTemp"] and v["trackedRequiresAllowance"] for v in results.values()),
    }, results


def documentation_controls() -> tuple[dict[str, bool], dict]:
    def additive(rel):
        lines = git("diff", "--cached", "--numstat", BASE, "--", rel).splitlines()
        return bool(lines) and lines[0].split("\t")[1] == "0"
    additive_map = {rel: additive(rel) for rel in sorted(DOCS_EDITABLE)}
    texts = {rel: (ROOT / rel).read_text(encoding="utf-8") for rel in DOCS_EDITABLE}
    texts["verification/arena-w20-real-agent-validation-2026-12-15/PROTOCOL.md"] = (ROOT / "verification/arena-w20-real-agent-validation-2026-12-15/PROTOCOL.md").read_text(encoding="utf-8")
    texts[f"{PKG_REL}/REPORT.md"] = (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8")
    phrases = {
        "w13": ("verification/arena-w13-capability-discovery-2026-12-13/REPORT.md", "## W20C dated correction — safe dependency-recovery extension"),
        "w16": ("verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md", "## W20C dated correction — CLI output path"),
        "w19": ("verification/arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md", "## 9. Dated correction — active W19 checkers no longer certify policy replay"),
        "w20": ("verification/arena-w20-real-agent-validation-2026-12-15/REPORT.md", "## 8. Dated correction — serialized W20C integration"),
        "w20b": ("verification/arena-w20b-late-comments-2026-12-15/REPORT.md", "## 6. Dated correction — W20C supersedes W13 retirement claim"),
        "runtime": ("verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md", "## W20C dated correction — dependency recovery replay"),
        "guide": ("references/ARENA_AGENT_MASTER_PROMPT.md", "## 21. Dated append 2026-12-15 — serialized W20C integration"),
        "guideLateControls": ("references/ARENA_AGENT_MASTER_PROMPT.md", "Late independent controls after W20B"),
        "w13ImportAmendment": ("verification/arena-w13-capability-discovery-2026-12-13/REPORT.md", "### W20C import-safety amendment"),
        "w16DescriptorAmendment": ("verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md", "### W20C descriptor-binding amendment"),
        "w20ProtocolCorrection": ("verification/arena-w20-real-agent-validation-2026-12-15/PROTOCOL.md", "W20C methodological correction"),
        "w20ReportLateControls": ("verification/arena-w20-real-agent-validation-2026-12-15/REPORT.md", "Three further independent controls published after W20B"),
        "w20cLateControls": (f"{PKG_REL}/REPORT.md", "## 6. Поздние независимые контроли после W20B"),
    }
    phrase_ok = {k: phrase in texts[rel] for k, (rel, phrase) in phrases.items()}
    broken = []
    report = ROOT / f"{PKG_REL}/REPORT.md"
    for match in LINK.finditer(report.read_text(encoding="utf-8")):
        u = match.group(1).strip().split()[0]
        if u.startswith(("http://", "https://", "mailto:", "data:", "#")):
            continue
        target = u.split("#", 1)[0]
        if not target:
            continue
        resolved = (report.parent / target).resolve()
        try:
            rel = resolved.relative_to(ROOT.resolve()).as_posix()
        except ValueError:
            rel = None
        if rel in SELF_EXCLUDED or rel == f"{R}/controls.json":
            continue
        if not resolved.exists():
            broken.append(u)
    return {
        "allEditedDocsAdditive": all(additive_map.values()),
        "w20cDatedCorrectionsPresent": all(phrase_ok.values()),
        "w20cReportLinksResolve": not broken,
    }, {"docsAdditiveOnly": additive_map, "phrases": phrase_ok, "brokenLinks": broken}


def boundary_controls() -> tuple[dict[str, bool], dict]:
    all_changed = set(changed_files())
    protected = sorted(all_changed & PROTECTED)
    core_om = sorted(all_changed & {"references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md"})
    workflows = sorted(p for p in all_changed if p.startswith(".github/workflows/"))
    registry = sorted(p for p in all_changed if p.endswith(("AGENTS.md", "COMMANDS.md")) or ("REGISTRY" in p and p.endswith(".md")))
    historical_receipts = sorted(
        p for p in all_changed
        if p.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-", "verification/arena-w17-", "verification/arena-w18-", "verification/arena-w19-", "verification/arena-w20-", "verification/arena-w20b-"))
        and "/results/" in p and p.endswith(".json")
    )
    immutable = sorted(
        p for p in all_changed
        if (p.endswith(".patch") or p.endswith("/manifest.json")) and not p.startswith(f"{PKG_REL}/")
    )
    open_prs = api_json(["gh", "pr", "list", "--state", "open", "--head", "arena/c13e3c10-auditrepo", "--base", "main", "--json", "number"])
    controls = {
        "protectedFilesUntouched": not protected and not core_om and not workflows,
        "noNewRegistryOrCommandDoc": not registry,
        "noHistoricalJsonReceiptsModified": not historical_receipts,
        "noHistoricalPatchOrManifestModified": not immutable,
        "oneOpenDeliveryPr": [p["number"] for p in open_prs] == [OWN_DELIVERY_PR],
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
        "mainUnchanged": git("rev-parse", "origin/main") == MAIN_SHA,
    }
    return controls, {"protected": protected, "coreOrOperatingModel": core_om, "workflows": workflows, "historicalReceipts": historical_receipts, "immutable": immutable, "openPrNumbers": [p["number"] for p in open_prs]}


def w13_import_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    """W20C: importing a retired W13 smoke script must fail before rmtree."""
    original = shutil.rmtree
    calls: list[str] = []
    def intercepted(path, *a, **k):
        calls.append(str(path))
        raise AssertionError("rmtree intercepted before deletion")
    shutil.rmtree = intercepted
    results = {}
    try:
        for path in W13_SMOKE_SCRIPTS:
            spec = importlib.util.spec_from_file_location("independent_import_fixture_" + path.stem, str(path))
            mod = importlib.util.module_from_spec(spec)
            try:
                spec.loader.exec_module(mod)
                results[path.name] = False
            except SystemExit as e:
                results[path.name] = e.code == 2
            except Exception:
                results[path.name] = False
    finally:
        shutil.rmtree = original
    return {
        "w13ImportsFailClosedBeforeDestruction": all(results.values()) and not calls,
    }, {"moduleOutcomes": results, "interceptedRmtreeCalls": calls, "realSharedPathsCreated": False}


def validator_methodology_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    """W20C: self-declared digests must not count as independently verified."""
    task = json.loads(W20_TASK.read_text(encoding="utf-8"))
    submission = {
        "schemaVersion": "2026-12-15-w20-real-agent-submission-1",
        "agentAlias": "synthetic-validator-control",
        "arm": "control",
        "taskVersion": task["schemaVersion"],
        "sourceCommitSha": task["sourceCommitSha"],
        "startedAt": "2026-12-15T17:00:00Z",
        "finishedAt": "2026-12-15T17:01:00Z",
        "wallSeconds": 60.0,
        "commands": {"value": None, "source": "NOT_TESTED", "status": "NOT_TESTED"},
        "credits": {"value": None, "unit": None, "source": "NOT_TESTED", "status": "NOT_TESTED"},
        "unitReceipts": [
            {"id": u["id"], "path": u["path"], "sha256": u["expectedSha256"],
             "gitBlobSha": u["expectedGitBlobSha"], "bytes": u["expectedBytes"]}
            for u in task["units"]
        ],
        "stopReason": "workExhausted",
        "stopReasonDetail": "synthetic validator control",
        "ownerContinueDuringTurn": False,
        "evidenceLocation": "synthetic fixture",
        "notes": "Not a live agent and not an experiment.",
    }
    sub_path = tmp / "synthetic-submission.json"
    sub_path.write_text(json.dumps(submission, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    m = load_module(W20_VALIDATOR, "w20c_real_agent_validator")
    original_recompute, original_argv = m.local_recompute, sys.argv[:]
    details = {}
    try:
        def blocked_one(unit):
            return "BLOCKED" if unit["id"] == "unit-01" else "VERIFIED_SESSION_SPECIFIC"
        m.local_recompute = blocked_one
        sys.argv = [str(W20_VALIDATOR), str(sub_path), "--out", str(tmp / "blocked-result.json")]
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rc_blocked = m.main()
        out_blocked = json.loads(buf.getvalue())
        blocked_ok = (
            rc_blocked != 0
            and out_blocked["eligibleForPrimaryComparison"] is False
            and out_blocked["completedVerifiedUnits"] == 11
            and out_blocked["selfDeclaredUnits"] == 12
            and out_blocked["localRecompute"]["unit-01"] == "BLOCKED"
            and bool(out_blocked["problems"])
        )
        m.local_recompute = lambda unit: "VERIFIED_SESSION_SPECIFIC"
        sys.argv = [str(W20_VALIDATOR), str(sub_path), "--out", str(tmp / "verified-result.json")]
        buf2 = io.StringIO()
        with contextlib.redirect_stdout(buf2):
            rc_ok = m.main()
        out_ok = json.loads(buf2.getvalue())
        positive_ok = rc_ok == 0 and out_ok["eligibleForPrimaryComparison"] is True and out_ok["completedVerifiedUnits"] == 12
        details = {
            "blockedRc": rc_blocked, "blockedEligible": out_blocked["eligibleForPrimaryComparison"],
            "blockedVerified": out_blocked["completedVerifiedUnits"], "blockedSelfDeclared": out_blocked["selfDeclaredUnits"],
            "blockedLocalRecomputeUnit01": out_blocked["localRecompute"]["unit-01"],
            "positiveRc": rc_ok, "positiveEligible": out_ok["eligibleForPrimaryComparison"],
            "positiveVerified": out_ok["completedVerifiedUnits"],
            "liveAgentResult": False,
        }
    finally:
        m.local_recompute = original_recompute
        sys.argv = original_argv
    return {"realAgentValidatorSeparatesSelfDeclaration": blocked_ok and positive_ok}, details


def repository_gates() -> tuple[dict[str, bool], dict]:
    changed = git("diff", "--cached", "--no-renames", "--name-only", "origin/main")
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write(changed + ("\n" if changed else ""))
        changed_path = f.name
    commands = {
        "validator": run(["python3", "scripts/validate_audit_repo.py"]),
        "artifactAdmission": run(["python3", "scripts/check_artifact_admission.py", "--changed-paths", changed_path]),
        "structure": run(["python3", "scripts/check_auditrepo_structure.py"]),
        "workflowSyntax": run(["python3", "scripts/check_workflow_syntax.py"]),
    }
    regressions = {Path(p).name: run(["python3", p]) for p in REGRESSIONS}
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    gates = {
        "validatorPass": commands["validator"]["returncode"] == 0 and "AUDITREPO VALIDATION: PASS" in commands["validator"]["stdoutTail"],
        "artifactAdmissionPass": commands["artifactAdmission"]["returncode"] == 0,
        "structurePass": commands["structure"]["returncode"] == 0,
        "workflowSyntaxPass": commands["workflowSyntax"]["returncode"] == 0,
        "sevenRegressionsPass": all(r["returncode"] == 0 for r in regressions.values()),
        "stagedWhitespacePass": whitespace["returncode"] == 0,
    }
    return gates, {"commands": commands, "regressions": regressions, "whitespace": whitespace, "changedPathCountFromMain": len(changed.splitlines())}


def main() -> int:
    controls, details = {}, {}
    for name, fn in [("state", state_controls), ("boundaries", boundary_controls), ("documentation", documentation_controls)]:
        c, d = fn()
        controls.update({f"{name}_{k}": v for k, v in c.items()})
        details[name] = d
    with tempfile.TemporaryDirectory(prefix="arena-w20c-controls-") as td:
        tmp = Path(td)
        for name, fn in [
            ("dependencyRecovery", dependency_recovery_controls),
            ("w19Methodology", w19_methodology_controls),
            ("coldStartOutput", check_cold_start_controls),
            ("receiptWriters", receipt_output_controls),
            ("w13Import", w13_import_controls),
            ("validatorMethodology", validator_methodology_controls),
        ]:
            c, d = fn(tmp)
            controls.update({f"{name}_{k}": v for k, v in c.items()})
            details[name] = d
    gates, gate_details = repository_gates()
    pr = load(f"{R}/pr-intersections.json")
    controls["prHunkOwnership"] = (
        pr["ok"] is True
        and pr["excludedPrNumbers"] == [OWN_DELIVERY_PR]
        and pr["openPrCount"] == pr["externalOpenPrCount"] + 1
        and sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) == 0
        and sum(len(p["w20cSpecificConflictRegions"]) for p in pr["pulls"]) == 0
    )
    ok = all(controls.values()) and all(gates.values())
    receipt = {
        "schemaVersion": "2026-12-15-w20c-controls-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "ok": ok,
        "generatedAt": now(),
        "baseHead": BASE,
        "controlCount": len(controls),
        "controls": controls,
        "gates": gates,
        "details": details,
        "gateDetails": gate_details,
        "limits": "Serialized integration and narrow output-contract controls only. Full online W13 restore, real bwrap/browser E2E, live-agent validation, independent W18 acceptance and integrator review remain external/NOT_TESTED/PENDING.",
    }
    write_receipt("controls.json", receipt)
    print(json.dumps({"status": receipt["status"], "controlsPass": sum(controls.values()), "controlCount": len(controls), "gatesPass": sum(gates.values()), "gateCount": len(gates), "failed": [k for k, v in {**controls, **gates}.items() if not v]}, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
