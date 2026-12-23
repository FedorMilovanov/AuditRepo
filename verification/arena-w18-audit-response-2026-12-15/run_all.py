#!/usr/bin/env python3
"""W18 audit-response negative controls and aggregate receipt.

All controls run in disposable /tmp prefixes or disposable Git worktrees.
Historical tracked receipts are never rewritten.
"""
from __future__ import annotations

import argparse
import gzip
import importlib.util
import io
import json
import os
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w18_common import (  # noqa: E402
    BASE, PKG, PKG_REL, ROOT, now, run, write_receipt,
)

RUNTIME_MANAGER = ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py"
SOURCE_PROBE = ROOT / "scripts/arena-runtime-manager/source_probe.py"
CONTAINER_PROBE = ROOT / "scripts/arena-runtime-manager/container_probe.py"
W15_CHECK_LANGUAGES = ROOT / "verification/arena-w15-capability-continuation-2026-12-14/scripts/check_languages.py"
W15_REBUILD = ROOT / "verification/arena-w15-capability-continuation-2026-12-14/scripts/rebuild_clean_prefix.sh"
W15_RUN_ALL = ROOT / "verification/arena-w15-capability-continuation-2026-12-14/scripts/run_all.sh"
REINSTALL = ROOT / "verification/arena-webkit-original-2026-12-13/reinstall.sh"
WRAPPER = ROOT / "verification/arena-webkit-original-2026-12-13/run-project-contract-webkit.sh"
CHROMIUM_WRAPPER = ROOT / "verification/arena-webkit-original-2026-12-13/run-chromium-compatibility.sh"
SANDBOX_CONTROLS = ROOT / "verification/arena-webkit-original-2026-12-13/sandbox-negative-controls.cjs"
W17_COMMON = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/w17_common.py"
W17_VERIFY = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/verify_receipts.py"
W17_SUMMARY = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/run_check_summary.py"
W17_PATCH = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/verify_patch.py"
W16_COLD = ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py"
W17_COLD = ROOT / "verification/arena-w17-cross-project-access-2026-12-14/scripts/check_cross_project_cold_start.py"


def load_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, str(path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(mod)
    return mod


def fake_run_success(cmd, **kwargs):
    return {"command": list(cmd), "exitCode": 0, "stdoutHead": "{}", "stderrHead": "", "stdoutSha256": "0" * 64}


def runtime_controls(tmp: Path) -> dict:
    m = load_module(RUNTIME_MANAGER, "w18_runtime_manager")
    original_run, original_verify = m.run, m.verify_artifact
    install_calls = []

    def recording_run(cmd, **kwargs):
        install_calls.append(list(cmd))
        return fake_run_success(cmd)

    # 1. Integrity gate: a blocked artifact must abort before any installer.
    def blocked_verify(a, dest, allowed):
        return {"id": a["id"], "status": "BLOCKED", "reason": "negative control", "localVerifiedPath": str(tmp / "dummy.tgz")}
    m.run, m.verify_artifact = recording_run, blocked_verify
    args = argparse.Namespace(catalog=m.DEFAULT_CATALOG, profiles=["ocr"], prefix=str(tmp / "p1"), out=str(tmp / "r1.json"))
    rc1 = m.cmd_restore(args)
    r1 = json.loads((tmp / "r1.json").read_text(encoding="utf-8"))
    gate_ok = rc1 == 1 and r1["status"] == "BLOCKED" and not r1["installCommands"] and not install_calls

    # 2. WebKit profile: unresolved required artifacts cannot be VERIFIED.
    def verified_artifact(a, dest, allowed):
        return {"id": a["id"], "status": "VERIFIED_SESSION_SPECIFIC", "localVerifiedPath": str(tmp / "dummy.tgz"), "hashMatch": True}
    install_calls.clear()
    m.verify_artifact = verified_artifact
    args = argparse.Namespace(catalog=m.DEFAULT_CATALOG, profiles=["webkit"], prefix=str(tmp / "p2"), out=str(tmp / "r2.json"))
    rc2 = m.cmd_restore(args)
    r2 = json.loads((tmp / "r2.json").read_text(encoding="utf-8"))
    webkit_ok = rc2 == 1 and r2["status"] == "PARTIAL" and r2["unresolvedRequiredArtifacts"] and not install_calls

    # 3. Default restore output must not overwrite a tracked historical receipt.
    tracked = ROOT / "verification/arena-capability-expansion-2026-12-13/results/runtime-restore.json"
    before = m.sha256_file(tracked)
    install_calls.clear()
    args = argparse.Namespace(catalog=m.DEFAULT_CATALOG, profiles=["ocr"], prefix=str(tmp / "p3"), out=None)
    os.environ["ARENA_RUNTIME_RECEIPT_DIR"] = str(tmp / "receipts")
    m.cmd_restore(args)
    after = m.sha256_file(tracked)
    overwrite_ok = before == after

    # 4/5. Symlinked or non-empty reused prefix must be rejected.
    outside = tmp / "outside"
    outside.mkdir()
    symlink_prefix = tmp / "symlink-prefix"
    symlink_prefix.mkdir()
    (symlink_prefix / "verified-artifacts").symlink_to(outside)
    try:
        m.fresh_private_dir(symlink_prefix)
        symlink_ok = False
    except RuntimeError:
        symlink_ok = True
    stale_prefix = tmp / "stale-prefix"
    (stale_prefix / "site-packages" / "fpdf").mkdir(parents=True)
    (stale_prefix / "site-packages" / "fpdf" / "__init__.py").write_text('__version__ = "0.0.0-stale"\n', encoding="utf-8")
    try:
        m.fresh_private_dir(stale_prefix)
        stale_ok = False
    except RuntimeError:
        stale_ok = True

    # 6. Empty/failing detect prefix must not be VERIFIED.
    m.run = fake_run_success
    args = argparse.Namespace(catalog=m.DEFAULT_CATALOG, prefix=str(tmp / "empty-prefix"), out=str(tmp / "detect.json"), environment_out=str(tmp / "env.json"), container_out=str(tmp / "container.json"))
    (tmp / "empty-prefix").mkdir()
    rc_detect = m.cmd_detect(args)
    detect = json.loads((tmp / "detect.json").read_text(encoding="utf-8"))
    detect_ok = rc_detect == 1 and detect["status"] != "VERIFIED_SESSION_SPECIFIC"

    # 7. Durable-check must fail on curl transport error even with a stale body.
    def durable_run(cmd, **kwargs):
        if "gh" in cmd[0]:
            return {"command": list(cmd), "exitCode": 0, "stdoutHead": "deadbeef\n", "stderrHead": "", "stdoutSha256": "0" * 64}
        return {"command": list(cmd), "exitCode": 7, "stdoutHead": "", "stderrHead": "curl failure", "stdoutSha256": "0" * 64}
    m.run = durable_run
    args = argparse.Namespace(catalog=m.DEFAULT_CATALOG, ref=BASE, remote_path="scripts/arena-runtime-manager/runtime-catalog.json", out=str(tmp / "durable.json"))
    rc_durable = m.cmd_durable_check(args)
    durable = json.loads((tmp / "durable.json").read_text(encoding="utf-8"))
    durable_ok = rc_durable == 1 and durable["status"] != "VERIFIED_SESSION_SPECIFIC"

    m.run, m.verify_artifact = original_run, original_verify
    return {
        "integrityGateAbortsInstall": gate_ok,
        "webkitUnresolvedArtifactsNotVerified": webkit_ok,
        "defaultOutputDoesNotOverwriteHistoricalReceipt": overwrite_ok,
        "symlinkPrefixRejected": symlink_ok,
        "staleNonEmptyPrefixRejected": stale_ok,
        "emptyDetectPrefixNotVerified": detect_ok,
        "durableCheckCurlFailureNotVerified": durable_ok,
    }


def source_controls(tmp: Path) -> dict:
    m = load_module(SOURCE_PROBE, "w18_source_probe")
    m.ALLOWED_HOSTS = {"registry.npmjs.org"}

    def obs(http="200", redirect=None, body=b"ok"):
        return {
            "curlExitCode": 0, "curlError": None,
            "http": {"http_code": http, "ssl_verify_result": "0", "http_version": "2", "remote_ip": "127.0.0.1", "time_total": "0.1", "num_redirects": "0", "scheme": "HTTPS"},
            "headers": {"content-length": str(len(body)), "etag": "x"},
            "tls": {}, "bodyBytes": len(body),
            "bodySha256": __import__("hashlib").sha256(body).hexdigest() if body else None,
            "redirectHost": redirect,
            "redirectLocationRedacted": f"https://{redirect}/" if redirect else None,
            "redirectTargetAllowed": (redirect in m.ALLOWED_HOSTS) if redirect else None,
        }
    original = m.one_curl
    m.one_curl = lambda *a, **k: obs()
    head = m.probe_entry({"id": "head", "url": "https://registry.npmjs.org/x", "method": "HEAD", "repeatGet": 2, "expectedSha256": "0" * 64, "expectedSize": 1}, tmp, 0)
    head_ok = head["hashOk"] is None and head["sha256"] is None and head["status"] != "VERIFIED_SESSION_SPECIFIC"

    seq = [obs(), obs(http="302", redirect="unapproved.invalid")]
    m.one_curl = lambda *a, **k: seq.pop(0)
    repeat = m.probe_entry({"id": "repeat", "url": "https://registry.npmjs.org/x", "method": "GET", "repeatGet": 2, "expectedSha256": __import__("hashlib").sha256(b"ok").hexdigest()}, tmp, 1)
    repeat_ok = repeat["status"] == "BLOCKED"
    m.one_curl = original
    return {
        "headNeverInventsVerifiedHash": head_ok,
        "secondObservationRedirectBlocks": repeat_ok,
    }


def container_controls() -> dict:
    m = load_module(CONTAINER_PROBE, "w18_container_probe")
    host = m.host_state()
    same = {"exitCode": 0, "parsed": {"namespaces": {"pid": host["namespaces"]["pid"], "user": host["namespaces"]["user"]}}}
    different = {"exitCode": 0, "parsed": {"namespaces": {"pid": "9999999999", "user": "9999999999"}}}
    return {
        "sameNamespaceNotReportedAsDiffering": not m.differs(same, "pid", host) and not m.differs(same, "user", host),
        "differentNamespaceReportedAsDiffering": m.differs(different, "pid", host),
        "failedProbeNotReportedAsDiffering": not m.differs({"exitCode": 1, "parsed": same["parsed"]}, "pid", host),
    }


def w15_controls(tmp: Path) -> dict:
    prefix = tmp / "w15"
    tarballs = prefix / "tarballs"
    tarballs.mkdir(parents=True)
    for lang in ("eng", "rus", "deu", "fra", "dan", "spa"):
        p = tarballs / f"tesseract.js-data-{lang}-1.0.0.tgz"
        with tarfile.open(p, "w:gz") as tf:
            def add(name, data):
                info = tarfile.TarInfo(name)
                info.size = len(data)
                tf.addfile(info, io.BytesIO(data))
            add("package/package.json", json.dumps({"name": "wrong-package", "version": "0.0.0"}).encode())
            add("package/index.js", b"module.exports={};\n")
            for variant in ("4.0.0", "4.0.0_best_int"):
                add(f"package/{variant}/{lang}.traineddata.gz", gzip.compress(b"THIS IS NOT TESSERACT TRAINEDDATA\n"))
    env = os.environ.copy()
    env["W15_PREFIX"] = str(prefix)
    env["W15_LANGUAGE_TRUST"] = str(PKG / "results/trusted-language-digests.json")
    r = subprocess.run([sys.executable, "-S", str(W15_CHECK_LANGUAGES)], env=env, text=True, capture_output=True)
    receipt_path = prefix / "results" / "language-packages.json"
    rows = json.loads(receipt_path.read_text(encoding="utf-8"))["rows"] if receipt_path.is_file() else []
    fake_rejected = r.returncode != 0 and len(rows) == 6 and all(row["status"] == "BLOCKED" for row in rows)
    prefix_env_ok = "${W15_PREFIX:-" in W15_REBUILD.read_text(encoding="utf-8") and "${W15_PREFIX:-" in W15_RUN_ALL.read_text(encoding="utf-8")
    return {
        "fakeLanguagePackagesRejected": fake_rejected,
        "w15PrefixEnvHonored": prefix_env_ok,
    }


def webkit_controls(tmp: Path) -> dict:
    material = tmp / "material"
    material.mkdir()
    sentinel = material / "sentinel.txt"
    sentinel.write_text("preserve-me\n", encoding="utf-8")
    (material / "webkit-debian-12.zip").write_bytes(b"not-a-zip")
    (material / "webkit-debian12-libs.tar.gz").write_bytes(b"not-a-tar")
    r1 = subprocess.run(["bash", str(REINSTALL), "--material", str(material), "--target", str(material)], text=True, capture_output=True)
    path_ok = r1.returncode == 2 and sentinel.read_text(encoding="utf-8") == "preserve-me\n"

    target = tmp / "fresh-target"
    (material / "SHA256SUMS.txt").write_text("00  webkit-debian-12.zip\n00  webkit-debian12-libs.tar.gz\n", encoding="utf-8")
    r2 = subprocess.run(["bash", str(REINSTALL), "--material", str(material), "--target", str(target)], text=True, capture_output=True)
    pins_ok = r2.returncode == 2 and not target.exists()

    wrapper = WRAPPER.read_text(encoding="utf-8")
    chromium = CHROMIUM_WRAPPER.read_text(encoding="utf-8")
    sandbox = SANDBOX_CONTROLS.read_text(encoding="utf-8")
    return {
        "reinstallRefusesUnsafeTargetBeforeDeletion": path_ok,
        "reinstallRejectsUntrustedPinsBeforeDeletion": pins_ok,
        "adapterUsesEnvNotShellInterpolation": "const install = process.env.ARENA_WEBKIT_INSTALL;" in wrapper and "const install = '$INSTALL';" not in wrapper,
        "noDestructiveEvidenceCheckout": ("git -C \"$REPO\" checkout --" not in wrapper and "git -C \"$REPO\" checkout --" not in chromium and "git checkout -- projects/" not in wrapper and "git checkout -- projects/" not in chromium),
        "sandboxControlsRequireHostMarkerAndMountProof": "ARENA_HOST_MARKER" in sandbox and "readOnlyMountObserved" in sandbox,
    }


def checker_controls() -> dict:
    common = W17_COMMON.read_text(encoding="utf-8")
    verify = W17_VERIFY.read_text(encoding="utf-8")
    summary = W17_SUMMARY.read_text(encoding="utf-8")
    patch = W17_PATCH.read_text(encoding="utf-8")
    cold16 = W16_COLD.read_text(encoding="utf-8")
    cold17 = W17_COLD.read_text(encoding="utf-8")
    return {
        "w17ReceiptsDefaultOutsideTrackedTree": "tempfile.mkdtemp" in common,
        "w17VerifierSeesUnstagedChanges": "unstaged = set(git(\"diff\"" in verify and "unstagedWorkingTreeChanges" in verify,
        "w17AggregateRejectsEmptyChecks": "nonempty_checks" in summary,
        "w17PatchVerifierComparesFullIndex": "index_entries" in patch and "full-index" in patch.lower(),
        "coldStartCheckersResolveLinks": "LocalLinksResolve" in cold16 and "LocalLinksResolve" in cold17,
    }


def main() -> int:
    tmp = Path(tempfile.mkdtemp(prefix="arena-w18-negative-controls-"))
    os.environ.setdefault("ARENA_W18_RECEIPT_DIR", str(tmp / "receipts"))
    os.environ.setdefault("ARENA_RUNTIME_RECEIPT_DIR", str(tmp / "receipts"))
    controls = {}
    controls.update(runtime_controls(tmp))
    controls.update(source_controls(tmp))
    controls.update(container_controls())
    controls.update(w15_controls(tmp))
    controls.update(webkit_controls(tmp))
    controls.update(checker_controls())

    sub_scripts = [
        "scripts/check_navigation.py",
        "scripts/check_cold_start_from_commit.py",
        "scripts/check_full_main_integration.py",
        "scripts/check_spanish_diacritic.py",
    ]
    sub_results = {}
    for rel in sub_scripts:
        p = subprocess.run([sys.executable, str(PKG / rel)], cwd=ROOT, env=os.environ.copy(), text=True, capture_output=True, timeout=1200)
        sub_results[rel] = {"returncode": p.returncode, "stdoutTail": p.stdout[-600:], "stderrTail": p.stderr[-600:]}

    validator = run(["python3", "scripts/validate_audit_repo.py"])
    changed = run(["git", "diff", "--cached", "--no-renames", "--name-only", "origin/main"])
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write(changed["stdoutTail"] if changed["returncode"] == 0 else "")
        changed_path = f.name
    admission = run(["python3", "scripts/check_artifact_admission.py", "--changed-paths", changed_path])
    structure = run(["python3", "scripts/check_auditrepo_structure.py"])
    workflow = run(["python3", "scripts/check_workflow_syntax.py"])
    gates = {
        "validatorPass": validator["returncode"] == 0,
        "artifactAdmissionPass": admission["returncode"] == 0,
        "structurePass": structure["returncode"] == 0,
        "workflowSyntaxPass": workflow["returncode"] == 0,
    }
    ok = all(controls.values()) and all(gates.values()) and all(r["returncode"] == 0 for r in sub_results.values())
    receipt = {
        "schemaVersion": "2026-12-15-w18-audit-response-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "generatedAt": now(),
        "baseHead": BASE,
        "controls": controls,
        "repositoryGates": gates,
        "subScripts": sub_results,
        "limits": "Local negative controls and structural gates only; exact-head CI, independent integrator review and merge remain external gates. Historical receipts were not rewritten.",
    }
    write_receipt("audit-response.json", receipt)
    print(json.dumps({"status": receipt["status"], "controls": controls, "gates": gates, "subScripts": {k: v["returncode"] for k, v in sub_results.items()}}, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
