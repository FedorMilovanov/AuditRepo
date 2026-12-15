#!/usr/bin/env python3
"""W20 narrow code controls and repository gates; no agent simulation."""
from __future__ import annotations

import argparse
import base64
import concurrent.futures
import hashlib
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20_common import (  # noqa: E402
    BASE, MAIN_SHA, OWN_DELIVERY_PR, PKG, PKG_REL, PROTECTED, REGRESSIONS,
    ROOT, changed_files, git, now, run, write_receipt,
)

RUNTIME_MANAGER = ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py"
SOURCE_PROBE = ROOT / "scripts/arena-runtime-manager/source_probe.py"
BUILD_CATALOG = ROOT / "scripts/arena-runtime-manager/build_catalog.py"
CI_EVIDENCE = ROOT / "scripts/arena-runtime-manager/ci_evidence.py"
NATIVE_BUILD = ROOT / "scripts/arena-runtime-manager/native_build_test.py"
W17_SUMMARY = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/run_check_summary.py"
W17_DOC_LINKS = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/scripts/check_doc_map_links.py"
REINSTALL = ROOT / "verification/arena-webkit-original-2026-12-13/reinstall.sh"
SANDBOX_RUN = ROOT / "verification/arena-webkit-original-2026-12-13/sandbox-run.sh"
W13_SCRIPTS = ROOT / "verification/arena-w13-capability-discovery-2026-12-13/scripts"


def load_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, str(path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(mod)
    return mod


def fake_run_success(cmd, **kwargs):
    return {"command": list(cmd), "exitCode": 0, "stdoutHead": "{}", "stderrHead": "", "stdoutSha256": "0" * 64}


def runtime_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    m = load_module(RUNTIME_MANAGER, "w20_runtime_manager")
    outside = tmp / "outside"
    outside.mkdir()
    alias = tmp / "alias-prefix"
    alias.symlink_to(outside, target_is_directory=True)
    try:
        m.fresh_private_dir(alias)
        prefix_symlink_rejected = False
    except Exception:
        prefix_symlink_rejected = True
    prefix_target_unchanged = not any(outside.iterdir())

    parent_alias = tmp / "parent-alias"
    parent_alias.symlink_to(outside, target_is_directory=True)
    try:
        m.fresh_private_dir(parent_alias / "prefix")
        parent_symlink_rejected = False
    except Exception:
        parent_symlink_rejected = True
    parent_target_unchanged = not any(outside.iterdir())

    dangling = tmp / "dangling-prefix"
    dangling.symlink_to(tmp / "missing-target")
    try:
        m.fresh_private_dir(dangling)
        dangling_symlink_rejected = False
    except Exception:
        dangling_symlink_rejected = True

    ordinary = tmp / "ordinary-prefix"
    p = m.fresh_private_dir(ordinary)
    ordinary_ok = p.is_dir() and all((p / c).is_dir() for c in ("tmp", "verified-artifacts", "site-packages", "node_modules")) and any(p.glob(".arena-runtime-prefix-owner"))

    def parallel_call(_):
        try:
            return ("ok", str(m.fresh_private_dir(tmp / "parallel-prefix")))
        except Exception as e:
            return ("error", type(e).__name__)

    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
        parallel = list(ex.map(parallel_call, range(2)))
    parallel_exclusive = sum(k == "ok" for k, _ in parallel) == 1 and sum(k == "error" for k, _ in parallel) == 1

    original_run = m.run
    m.run = lambda cmd, **kwargs: fake_run_success(cmd)
    stale = tmp / "stale-results"
    stale.mkdir()
    stale_contents = {}
    for name in sorted(m.EXPECTED_SMOKE_RECEIPTS):
        data = {"status": "VERIFIED_SESSION_SPECIFIC", "synthetic": True, "name": name}
        (stale / name).write_text(json.dumps(data) + "\n", encoding="utf-8")
        stale_contents[name] = (stale / name).read_bytes()
    args = argparse.Namespace(prefix=str(tmp / "smoke-prefix"), results_dir=str(stale), work=str(tmp / "stale-work"))
    try:
        stale_rc = m.cmd_smoke(args)
    except SystemExit as e:
        stale_rc = 1 if e.code else 0
    stale_rejected = stale_rc != 0
    stale_unchanged = all((stale / name).read_bytes() == data for name, data in stale_contents.items())

    fresh = tmp / "fresh-results"
    args = argparse.Namespace(prefix=str(tmp / "smoke-prefix"), results_dir=str(fresh), work=str(tmp / "fresh-work"))
    fresh_rc = m.cmd_smoke(args)
    aggregate = json.loads((fresh / "runtime-smoke.json").read_text(encoding="utf-8"))
    zero_exit_no_output_rejected = (
        fresh_rc == 1 and aggregate["status"] == "PARTIAL"
        and len(aggregate["missingExpectedReceipts"]) == len(m.EXPECTED_SMOKE_RECEIPTS)
        and aggregate["resultsRunId"] != aggregate["workRunId"]
    )
    m.run = original_run
    controls = {
        "prefixSymlinkRejectedBeforeResolve": prefix_symlink_rejected and prefix_target_unchanged,
        "parentSymlinkRejectedBeforeResolve": parent_symlink_rejected and parent_target_unchanged,
        "danglingSymlinkRejected": dangling_symlink_rejected,
        "ordinaryFreshPrefixExclusive": ordinary_ok,
        "parallelPrefixExclusive": parallel_exclusive,
        "staleSmokeResultsRejected": stale_rejected and stale_unchanged,
        "zeroExitNoOutputCannotInheritReceipts": zero_exit_no_output_rejected,
    }
    details = {
        "parallelOutcomes": parallel,
        "staleRc": stale_rc,
        "freshRc": fresh_rc,
        "freshRunIds": {"results": aggregate["resultsRunId"], "work": aggregate["workRunId"]},
    }
    return controls, details


def native_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    fixed_tmp = Path("/tmp/arena-w11-disk-tmp.bin")
    if fixed_tmp.exists():
        tmp_before = fixed_tmp.read_bytes()
        tmp_owned = False
    else:
        tmp_before = b"W20 preexisting /tmp sentinel; do not overwrite\n"
        fixed_tmp.write_bytes(tmp_before)
        tmp_owned = True
    work = tmp / "native-work"
    work.mkdir()
    workspace_sentinel = work.parent / "arena-w11-disk-workspace.bin"
    workspace_before = b"W20 preexisting workspace sentinel; do not overwrite\n"
    workspace_sentinel.write_bytes(workspace_before)
    outputs = [tmp / f"native-{i}.json" for i in range(2)]
    procs = [
        subprocess.Popen(
            [sys.executable, str(NATIVE_BUILD), "--work", str(work), "--prefix", str(tmp / "missing-prefix"), "--out", str(out)],
            cwd=ROOT, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        )
        for out in outputs
    ]
    rcs = []
    for p in procs:
        try:
            p.communicate(timeout=180)
        except subprocess.TimeoutExpired:
            p.kill()
            p.communicate()
        rcs.append(p.returncode)
    receipts = [json.loads(p.read_text(encoding="utf-8")) for p in outputs if p.is_file()]
    disk_paths = [d["path"] for r in receipts for d in r.get("diskProbes", [])]
    unique_paths = len(disk_paths) == len(set(disk_paths)) == 2 * len(receipts)
    read_back_ok = all(d["readBackMatches"] for r in receipts for d in r.get("diskProbes", []))
    sentinels_ok = fixed_tmp.read_bytes() == tmp_before and workspace_sentinel.read_bytes() == workspace_before
    run_work_cleaned = all(not Path(r["runWork"]).exists() for r in receipts if "runWork" in r)
    if tmp_owned and fixed_tmp.read_bytes() == tmp_before:
        fixed_tmp.unlink(missing_ok=True)
    controls = {
        "preexistingSentinelsUnchanged": sentinels_ok,
        "parallelNativeRunsUseUniqueOwnedPaths": unique_paths and run_work_cleaned,
        "diskReadBackMatches": read_back_ok,
        "parallelNativeRunsComplete": len(receipts) == 2 and all(rc == 0 for rc in rcs),
    }
    return controls, {"returnCodes": rcs, "diskPaths": disk_paths, "sentinelWasCreatedByControl": tmp_owned}


def observation(envelope: bytes, http: str = "200", redirect: str | None = None) -> dict:
    return {
        "_envelope": envelope,
        "curlExitCode": 0,
        "curlError": None,
        "http": {"http_code": http, "ssl_verify_result": "0", "http_version": "2", "remote_ip": "127.0.0.1", "time_total": "0.1", "num_redirects": "0", "scheme": "HTTPS"},
        "headers": {"content-length": str(len(envelope)), "etag": "x", "content-type": "application/json"},
        "tls": {},
        "bodyBytes": len(envelope),
        "bodySha256": hashlib.sha256(envelope).hexdigest() if envelope else None,
        "redirectHost": redirect,
        "redirectLocationRedacted": f"https://{redirect}/" if redirect else None,
        "redirectTargetAllowed": (redirect == "api.github.com") if redirect else None,
    }


def git_envelope(blob: bytes) -> bytes:
    return json.dumps({"content": base64.b64encode(blob).decode()}).encode()


def source_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    m = load_module(SOURCE_PROBE, "w20_source_probe")
    m.ALLOWED_HOSTS = {"api.github.com"}
    details: dict = {}

    real_entry = {
        "id": "github-api-git-blob",
        "url": "https://api.github.com/repos/FedorMilovanov/AuditRepo/git/blobs/33d64d97d8b2c65860f7f608d4b27aa1d9edf27d",
        "method": "GET", "repeatGet": 2, "decodeGitBlob": True,
        "expectedSha256": "c7599f1e669e9a1489b8ac93748aec837c6c238ff15cd26c648df94cda47d9dd",
        "expectedSize": 7391, "accept": "application/vnd.github+json",
    }
    (tmp / "real").mkdir(parents=True, exist_ok=True)
    real = m.probe_entry(real_entry, tmp / "real", 0)
    details["realBlob"] = {k: real[k] for k in ["status", "hashOk", "sha256", "bytes", "hashVerification", "allSemanticHashOk"]}
    real_ok = real["status"] == "VERIFIED_SESSION_SPECIFIC" and real["hashOk"] is True and real["bytes"] == 7391

    original = m.one_curl
    blob = b"arena-semantic-git-blob\n"
    expected = hashlib.sha256(blob).hexdigest()
    good_env = git_envelope(blob)
    base_entry = {
        "id": "decoded-blob", "url": "https://api.github.com/x", "method": "GET",
        "repeatGet": 2, "decodeGitBlob": True,
        "expectedSha256": expected, "expectedSize": len(blob),
    }

    def probe_with(seq, entry=None, idx=1):
        items = list(seq)
        (tmp / f"mock-{idx}").mkdir(parents=True, exist_ok=True)
        def mock(url, method, accept, body, headers, verbose):
            obs = items.pop(0)
            if method.upper() == "GET":
                Path(body).write_bytes(obs["_envelope"])
            return obs
        m.one_curl = mock
        return m.probe_entry(entry or base_entry, tmp / f"mock-{idx}", idx)

    identical = probe_with([observation(good_env), observation(good_env)], idx=1)
    corrupt = probe_with([observation(good_env), observation(git_envelope(blob + b"corrupt"))], idx=2)
    redirect = probe_with([observation(good_env), observation(good_env, http="302", redirect="unapproved.invalid")], idx=3)
    wrong_sha_entry = dict(base_entry, expectedSha256="0" * 64)
    wrong_sha = probe_with([observation(good_env), observation(good_env)], entry=wrong_sha_entry, idx=4)
    head_entry = {"id": "head", "url": "https://api.github.com/x", "method": "HEAD", "repeatGet": 2, "expectedSha256": "0" * 64}
    head = probe_with([observation(b""), observation(b"")], entry=head_entry, idx=5)
    m.one_curl = original
    details["mocked"] = {
        "identical": identical["status"], "corruptSecond": corrupt["status"],
        "second302": redirect["status"], "wrongSha": wrong_sha["status"],
        "head": {"status": head["status"], "hashOk": head["hashOk"]},
    }
    controls = {
        "realDecodedGitBlobVerified": real_ok,
        "twoIdenticalDecodedBlobsVerified": identical["status"] == "VERIFIED_SESSION_SPECIFIC",
        "corruptSecondDecodedBlobBlocked": corrupt["status"] == "BLOCKED",
        "secondResponse302Blocked": redirect["status"] == "BLOCKED",
        "wrongExpectedShaBlocked": wrong_sha["status"] == "BLOCKED",
        "headWithoutBytesPartial": head["status"] == "PARTIAL" and head["hashOk"] is None,
    }
    return controls, details


def build_catalog_controls() -> tuple[dict[str, bool], dict]:
    m = load_module(BUILD_CATALOG, "w20_build_catalog")
    m.ALLOWED_HOSTS = {"registry.npmjs.org", "api.github.com", "pypi.org", "files.pythonhosted.org", "codeload.github.com", "github.com"}
    opened: list = []
    original = m.urllib.request.build_opener

    class Response:
        status = 200
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def geturl(self): return "https://registry.npmjs.org/x"
        def read(self): return b'{"ok":true}'

    class Opener:
        def open(self, req, timeout=None):
            opened.append(req)
            return Response()

    m.urllib.request.build_opener = lambda *a, **k: Opener()
    try:
        try:
            m.get_json("http://registry.npmjs.org/x")
            initial_http_rejected = False
        except ValueError:
            initial_http_rejected = True
        no_open = len(opened) == 0
        allowed = m.get_json("https://registry.npmjs.org/x")
        https_ok = allowed == {"ok": True} and len(opened) == 1
        try:
            m.AllowlistRedirectHandler().redirect_request(None, None, 302, "moved", {}, "https://unapproved.invalid/x")
            forbidden_redirect_rejected = False
        except RuntimeError:
            forbidden_redirect_rejected = True
    finally:
        m.urllib.request.build_opener = original
    return {
        "initialHttpRejectedBeforeOpen": initial_http_rejected and no_open,
        "allowedHttpsOpens": https_ok,
        "forbiddenRedirectRejected": forbidden_redirect_rejected,
    }, {"openCalls": len(opened)}


def ci_controls() -> tuple[dict[str, bool], dict]:
    m = load_module(CI_EVIDENCE, "w20_ci_evidence")
    success = m.recovery_conclusion({"id": 1, "conclusion": "success", "head_branch": "feature"}, [], "abc")
    failure = m.recovery_conclusion({"id": 2, "conclusion": "failure", "head_branch": "main"}, [99], "def")
    ok = (
        "conclusion=success" in success and "conclusion=failure" not in success and "failed" not in success.lower()
        and "conclusion=failure" in failure and "1 failing check-run" in failure
    )
    return {"ciConclusionDerivedFromSelectedRun": ok}, {"success": success, "failure": failure}


def w17_controls() -> tuple[dict[str, bool], dict]:
    m = load_module(W17_SUMMARY, "w20_w17_summary")
    cold = json.loads((ROOT / "verification/arena-w17-cross-project-access-2026-12-14/results/cross-project-cold-start.json").read_text())
    main = json.loads((ROOT / "verification/arena-w17-cross-project-access-2026-12-14/results/main-integration.json").read_text())
    unrelated = dict(cold, checks={f"unrelated_{i}": True for i in range(10)})
    truncated = dict(cold, checks=dict(list(cold["checks"].items())[:10]))
    renamed = dict(main, checks={f"renamed_{i}": True for i in range(10)})
    return {
        "validColdProvenanceAccepted": m.receipt_provenance(cold, "cold"),
        "validMainProvenanceAccepted": m.receipt_provenance(main, "main"),
        "unrelatedTenChecksRejected": not m.receipt_provenance(unrelated, "cold"),
        "truncatedChecksRejected": not m.receipt_provenance(truncated, "cold"),
        "renamedMainChecksRejected": not m.receipt_provenance(renamed, "main"),
    }, {"requiredColdChecks": len(m.COLD_REQUIRED_CHECKS), "requiredMainChecks": len(m.MAIN_REQUIRED_CHECKS)}


def doc_map_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    m = load_module(W17_DOC_LINKS, "w20_w17_doc_links")
    comment_only = m.visible_links("<!-- [legacy](../../README.md) [other](../../references/CAPABILITY_MATRIX.md) -->\n")
    visible = m.visible_links("[ok](../../README.md)\n<!-- [hidden](missing.md) -->\n")
    old = os.environ.get("ARENA_W18_RECEIPT_DIR")
    os.environ["ARENA_W18_RECEIPT_DIR"] = str(tmp / "doc-receipts")
    try:
        rc = m.main()
        receipt = json.loads((tmp / "doc-receipts" / "doc-map-links.json").read_text())
    finally:
        if old is None:
            os.environ.pop("ARENA_W18_RECEIPT_DIR", None)
        else:
            os.environ["ARENA_W18_RECEIPT_DIR"] = old
    return {
        "htmlCommentLinksIgnored": comment_only == [] and visible == ["../../README.md"],
        "tenRealDocMapsStillPass": rc == 0 and receipt["ok"] is True,
    }, {"commentOnlyLinks": comment_only, "visibleLinks": visible}


def reinstall_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    material = tmp / "material"
    material.mkdir()
    (material / "webkit-debian-12.zip").write_bytes(b"wrong-zip")
    (material / "webkit-debian12-libs.tar.gz").write_bytes(b"wrong-libs")
    target_real = tmp / "target-real"
    target_real.mkdir()

    def call(target: Path):
        p = subprocess.run(["bash", str(REINSTALL), "--material", str(material), "--target", str(target)], cwd=ROOT, text=True, capture_output=True, timeout=30)
        return p.returncode, p.stderr

    alias = tmp / "target-alias"
    alias.symlink_to(target_real, target_is_directory=True)
    rc, err = call(alias)
    prefix_ok = rc != 0 and "symlink" in err.lower() and not any(target_real.iterdir())

    parent_alias = tmp / "reinstall-parent-alias"
    parent_alias.symlink_to(target_real, target_is_directory=True)
    rc2, err2 = call(parent_alias / "nested-target")
    parent_ok = rc2 != 0 and "symlink" in err2.lower() and not any(target_real.iterdir())

    dangling = tmp / "dangling-target"
    dangling.symlink_to(tmp / "missing")
    rc3, err3 = call(dangling)
    dangling_ok = rc3 != 0 and "symlink" in err3.lower()

    ordinary = tmp / "ordinary-target"
    rc4, err4 = call(ordinary)
    pins_preserved = rc4 != 0 and not ordinary.exists() and ("SHA mismatch" in err4 or "sha256sum" in err4.lower())
    return {
        "originalTargetSymlinkRejectedBeforeRealpath": prefix_ok,
        "parentSymlinkComponentRejected": parent_ok,
        "danglingTargetSymlinkRejected": dangling_ok,
        "ordinaryFreshTargetStopsAtTrustedPins": pins_preserved,
    }, {"returnCodes": [rc, rc2, rc3, rc4], "ordinaryErrorTail": err4[-300:]}


def sandbox_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    install = tmp / "install"
    material = tmp / "sandbox-material"
    bwrap = install / "libs/usr/bin/bwrap"
    bwrap.parent.mkdir(parents=True)
    material.mkdir()
    bwrap.write_text('''#!/usr/bin/env python3
import json, os, pathlib, sys
argv = sys.argv[1:]
log = os.environ.get("ARENA_FAKE_BWRAP_LOG")
if log:
    pathlib.Path(log).write_text(json.dumps(argv), encoding="utf-8")
if os.environ.get("ARENA_FAKE_BWRAP_LEAK") == "1":
    for i, a in enumerate(argv[:-2]):
        if a == "--setenv" and argv[i+1] == "ARENA_INTERNAL_MARKER":
            pathlib.Path(argv[i+2]).write_text("leaked\\n", encoding="utf-8")
sys.exit(int(os.environ.get("ARENA_FAKE_BWRAP_RC", "0")))
''', encoding="utf-8")
    bwrap.chmod(0o755)

    def call(log_name: str, leak: bool):
        env = os.environ.copy()
        env["ARENA_FAKE_BWRAP_LOG"] = str(tmp / log_name)
        if leak:
            env["ARENA_FAKE_BWRAP_LEAK"] = "1"
        p = subprocess.run(
            ["bash", str(SANDBOX_RUN), "--install", str(install), "--material", str(material), "--", "/bin/true"],
            cwd=ROOT, env=env, text=True, capture_output=True, timeout=30,
        )
        argv = json.loads((tmp / log_name).read_text(encoding="utf-8"))
        def after(flag):
            return argv[argv.index(flag) + 1] if flag in argv else None
        return p, argv, after("ARENA_HOST_MARKER"), after("ARENA_INTERNAL_MARKER")

    pos, pos_argv, host_marker, internal_marker = call("argv-positive.json", False)
    pos_ok = (
        pos.returncode == 0
        and "--setenv" in pos_argv and "ARENA_HOST_MARKER" in pos_argv and "ARENA_INTERNAL_MARKER" in pos_argv
        and host_marker is not None and not Path(host_marker).exists()
        and internal_marker is not None and not Path(internal_marker).exists()
    )
    neg, neg_argv, neg_host, neg_internal = call("argv-negative.json", True)
    neg_ok = neg.returncode != 0 and neg_host is not None and not Path(neg_host).exists() and neg_internal is not None and Path(neg_internal).is_file()
    if neg_internal and Path(neg_internal).is_file():
        Path(neg_internal).unlink()
    return {
        "activeRunnerCreatesAndPassesUniqueHostMarker": pos_ok,
        "reverseInvisibilityFailureDetected": neg_ok,
    }, {
        "positiveRc": pos.returncode,
        "negativeRc": neg.returncode,
        "realBwrapBrowserE2E": "NOT_TESTED",
        "controlMethod": "disposable fake bwrap records argv and, in the negative arm, simulates one internal-marker leak; no real browser launched",
    }


def w13_controls() -> tuple[dict[str, bool], dict]:
    # W20C: dependency_recovery.py was safely re-enabled with an exclusive
    # w13-extension. The four smoke scripts and run_media_graphics.sh remain
    # retired because they still write into tracked W13 results/.
    names = [
        "documents_data.py", "media_graphics.py", "native_engineering.py",
        "parallel_execution.py", "run_media_graphics.sh",
    ]
    results = {}
    for name in names:
        path = W13_SCRIPTS / name
        cmd = ["bash", str(path)] if path.suffix == ".sh" else [sys.executable, str(path)]
        p = subprocess.run(cmd, cwd=ROOT, text=True, capture_output=True, timeout=20)
        results[name] = {"returnCode": p.returncode, "retired": "W20 SAFETY RETIREMENT" in (p.stderr + p.stdout)}
    src = (W13_SCRIPTS / "dependency_recovery.py").read_text(encoding="utf-8")
    safe_extension = (
        'EXTENSION = PREFIX / "w13-extension"' in src
        and "shutil.rmtree(p)" not in src
        and 'WHEELHOUSE = Path("/tmp/arena-w13-wheelhouse")' not in src
    )
    requires_uv = 'raise RuntimeError("uv bootstrap completed without an executable' in src
    return {
        "unsafeW13ReplaysRetiredFailClosed": all(r["returnCode"] == 2 and r["retired"] for r in results.values()),
        "dependencyRecoveryUsesExclusiveExtension": safe_extension,
        "dependencyRecoveryRequiresUv": requires_uv,
    }, {"scriptOutcomes": results, "dependencyRecoveryBytes": len(src)}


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
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PKG_REL}/W20_CHANGES.patch"])
    gates = {
        "validatorPass": commands["validator"]["returncode"] == 0 and "AUDITREPO VALIDATION: PASS" in commands["validator"]["stdoutTail"],
        "artifactAdmissionPass": commands["artifactAdmission"]["returncode"] == 0,
        "structurePass": commands["structure"]["returncode"] == 0,
        "workflowSyntaxPass": commands["workflowSyntax"]["returncode"] == 0,
        "sevenRegressionsPass": all(r["returncode"] == 0 for r in regressions.values()),
        "stagedWhitespacePass": whitespace["returncode"] == 0,
        "mainStillAtBranchBase": git("rev-parse", "origin/main") == MAIN_SHA,
        "oneDeliveryPr": OWN_DELIVERY_PR == 762,
    }
    return gates, {"commands": commands, "regressions": regressions, "whitespace": whitespace, "changedPathCountFromMain": len(changed.splitlines())}


def main() -> int:
    controls: dict[str, bool] = {}
    details: dict = {}
    with tempfile.TemporaryDirectory(prefix="arena-w20-controls-") as td:
        tmp = Path(td)
        for name, fn in [
            ("runtime", runtime_controls), ("native", native_controls), ("source", source_controls),
            ("reinstall", reinstall_controls), ("sandbox", sandbox_controls),
        ]:
            c, d = fn(tmp)
            controls.update({f"{name}_{k}": v for k, v in c.items()})
            details[name] = d
        for name, fn in [
            ("buildCatalog", build_catalog_controls), ("ci", ci_controls),
            ("w17", w17_controls), ("w13", w13_controls),
        ]:
            c, d = fn()
            controls.update({f"{name}_{k}": v for k, v in c.items()})
            details[name] = d
        c, d = doc_map_controls(tmp)
        controls.update({f"docMap_{k}": v for k, v in c.items()})
        details["docMap"] = d

    gates, gate_details = repository_gates()
    ok = all(controls.values()) and all(gates.values())
    code_receipt = {
        "schemaVersion": "2026-12-15-w20-code-controls-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(controls.values()) else "PARTIAL",
        "ok": all(controls.values()),
        "generatedAt": now(),
        "baseHead": BASE,
        "controlCount": len(controls),
        "controls": controls,
        "details": details,
        "limits": "Narrow reproducible controls in disposable prefixes; fake-bwrap argv control is not real browser E2E; retired W13 replay is not re-certified; independent W18 acceptance remains external.",
    }
    gate_receipt = {
        "schemaVersion": "2026-12-15-w20-repository-gates-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(gates.values()) else "PARTIAL",
        "ok": all(gates.values()),
        "generatedAt": now(),
        "gates": gates,
        "details": gate_details,
        "limits": "Local staged-tree gates only; exact-head CI and independent integrator review are delivery gates, not a stop for the whole mission.",
    }
    write_receipt("code-controls.json", code_receipt)
    write_receipt("repository-gates.json", gate_receipt)
    print(json.dumps({
        "status": code_receipt["status"], "controlsPass": sum(controls.values()),
        "controlCount": len(controls), "gatesPass": sum(gates.values()), "gateCount": len(gates),
        "failed": [k for k, v in {**controls, **gates}.items() if not v],
    }, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
