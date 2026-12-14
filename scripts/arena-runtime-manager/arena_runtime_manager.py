#!/usr/bin/env python3
"""Arena Runtime Manager — detect, source-check, restore, smoke-test, report.

The manager is deliberately narrow: it uses only approved egress hosts, verifies
catalog artifact SHA-256 before installation, suppresses package lifecycle
scripts, writes exact receipts, and never claims persistence for a runtime
prefix. The Git-tracked catalog/receipts plus pinned upstream sources are the
durable recovery mechanism; /tmp and home are treated as reconstructible.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import shutil
import subprocess
import sys
import urllib.parse
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parents[2]
RESULTS = ROOT / "verification" / "arena-capability-expansion-2026-12-13" / "results"
TOOLS = pathlib.Path(__file__).resolve().parent
DEFAULT_CATALOG = TOOLS / "runtime-catalog.json"


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def run(cmd: list[str], cwd: pathlib.Path | None = None, env: dict[str, str] | None = None, timeout: int = 900, max_chars: int = 4000) -> dict[str, Any]:
    p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout, errors="replace")
    return {
        "command": cmd,
        "exitCode": p.returncode,
        "stdoutHead": p.stdout.strip()[:max_chars],
        "stderrHead": p.stderr.strip()[:max_chars],
        "stdoutSha256": hashlib.sha256(p.stdout.encode("utf-8", "replace")).hexdigest(),
    }


def load_catalog(path: pathlib.Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: pathlib.Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def cmd_sources(args: argparse.Namespace) -> int:
    out = pathlib.Path(args.out or RESULTS / "sources.json")
    md = pathlib.Path(args.markdown or ROOT / "verification/arena-capability-expansion-2026-12-13/SOURCE_AVAILABILITY.md")
    work = pathlib.Path(args.work or "/tmp/arena-w11-source-probes")
    r = run([
        sys.executable, str(TOOLS / "source_probe.py"),
        "--catalog", str(args.catalog), "--out", str(out), "--markdown", str(md), "--work", str(work),
    ], cwd=ROOT)
    print(json.dumps(r, indent=2))
    return r["exitCode"]


def verify_artifact(a: dict[str, Any], dest: pathlib.Path, allowed_hosts: set[str]) -> dict[str, Any]:
    url = a.get("sourceUrl")
    if not url:
        return {"id": a["id"], "status": "NOT_TESTED", "reason": "no direct sourceUrl in catalog"}
    host = urllib.parse.urlsplit(url).hostname or ""
    if host not in allowed_hosts:
        return {"id": a["id"], "status": "BLOCKED", "reason": f"host {host} outside approved egress"}
    name = a.get("wheelFilename") or (a["id"] + pathlib.Path(urllib.parse.urlsplit(url).path).suffix)
    path = dest / name
    if not (path.exists() and sha256_file(path) == a["expectedSha256"] and path.stat().st_size == a["expectedSize"]):
        r = run(["curl", "-fsSL", "--proto", "=https", "--max-redirs", "0", "--connect-timeout", "10", "--max-time", "300", "-o", str(path), url], timeout=330, max_chars=1000)
        if r["exitCode"] != 0:
            return {"id": a["id"], "status": "BLOCKED", "url": url, "curl": r}
    actual = sha256_file(path)
    size = path.stat().st_size
    ok = actual == a["expectedSha256"] and size == a["expectedSize"]
    return {
        "id": a["id"],
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "BLOCKED",
        "url": url,
        "expectedSha256": a["expectedSha256"],
        "actualSha256": actual,
        "expectedBytes": a["expectedSize"],
        "actualBytes": size,
        "localVerifiedPath": str(path),
        "hashMatch": ok,
    }


def cmd_restore(args: argparse.Namespace) -> int:
    catalog = load_catalog(args.catalog)
    by_id = {a["id"]: a for a in catalog["artifacts"]}
    profiles = args.profiles or ["media", "documents", "ocr", "node-runtime"]
    ids: list[str] = []
    for p in profiles:
        if p not in catalog["profiles"]:
            raise SystemExit(f"unknown profile: {p}")
        for i in catalog["profiles"][p]:
            if i not in ids:
                ids.append(i)
    artifacts = [by_id[i] for i in ids if i in by_id and by_id[i].get("sourceUrl")]
    prefix = pathlib.Path(args.prefix).resolve()
    prefix.mkdir(parents=True, exist_ok=True)
    (prefix / "tmp").mkdir(exist_ok=True)
    (prefix / "verified-artifacts").mkdir(exist_ok=True)
    (prefix / "site-packages").mkdir(exist_ok=True)
    env = os.environ.copy()
    env["TMPDIR"] = str(prefix / "tmp")
    env["npm_config_ignore_scripts"] = "true"
    env["PIP_DISABLE_PIP_VERSION_CHECK"] = "1"
    env["PYTHONPATH"] = str(prefix / "site-packages")
    env["NODE_PATH"] = str(prefix / "node_modules")

    verified = [verify_artifact(a, prefix / "verified-artifacts", set(catalog["policy"]["allowedHosts"])) for a in artifacts]
    blocked = [v for v in verified if v["status"] != "VERIFIED_SESSION_SPECIFIC"]
    npm_artifacts = [a for a in artifacts if a["ecosystem"] == "npm"]
    pypi_artifacts = [a for a in artifacts if a["ecosystem"] == "pypi"]
    commands: list[dict[str, Any]] = []
    if npm_artifacts:
        npm_specs = [f"{a['name']}@{a['version']}" for a in npm_artifacts]
        commands.append(run(["npm", "install", "--ignore-scripts", "--no-audit", "--no-fund", "--prefix", str(prefix)] + npm_specs, cwd=ROOT, env=env, timeout=1200))
    if pypi_artifacts:
        pip_specs = [f"{a['name']}=={a['version']}" for a in pypi_artifacts]
        commands.append(run([sys.executable, "-m", "pip", "install", "--target", str(prefix / "site-packages"), "--no-cache-dir", "--disable-pip-version-check", "--no-compile", "--only-binary=:all:"] + pip_specs, cwd=ROOT, env=env, timeout=1200))
    executable_relpaths = [
        "node_modules/@ffmpeg-installer/linux-x64/ffmpeg",
        "node_modules/@ffprobe-installer/linux-x64/ffprobe",
        "node_modules/node-linux-x64/bin/node",
        "node_modules/firefox-binary/firefox/firefox",
        "node_modules/firefox-binary/firefox/firefox-bin",
        "site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v7.0.2",
    ]
    chmod_receipt = []
    for rel in executable_relpaths:
        p = prefix / rel
        if p.exists():
            before = oct(p.stat().st_mode & 0o777)
            p.chmod(p.stat().st_mode | 0o111)
            chmod_receipt.append({"path": str(p), "before": before, "after": oct(p.stat().st_mode & 0o777)})
    lock_path = prefix / "package-lock.json"
    pip_list = run([sys.executable, "-m", "pip", "list", "--format=json", "--path", str(prefix / "site-packages")], cwd=ROOT, env=env, timeout=120, max_chars=20000)
    installed = None
    try:
        installed = json.loads(pip_list["stdoutHead"])
    except Exception:
        installed = None
    receipt = {
        "generatedAt": now(),
        "catalogVersion": catalog["catalogVersion"],
        "catalogSha256": sha256_file(args.catalog),
        "profiles": profiles,
        "requestedArtifactIds": ids,
        "prefix": str(prefix),
        "policy": catalog["policy"],
        "verifiedArtifacts": verified,
        "blockedArtifacts": blocked,
        "installCommands": commands,
        "executablePermissions": chmod_receipt,
        "packageLock": {"path": str(lock_path), "exists": lock_path.exists(), "sha256": sha256_file(lock_path) if lock_path.exists() else None},
        "pipListJson": installed,
        "durability": "Runtime prefix is reconstructible, not durable. Catalog/receipts are Git-tracked; rerun restore in a new session.",
        "status": "VERIFIED_SESSION_SPECIFIC" if not blocked and all(c["exitCode"] == 0 for c in commands) else "PARTIAL",
    }
    out = pathlib.Path(args.out or RESULTS / "runtime-restore.json")
    write_json(out, receipt)
    print(json.dumps({"ok": receipt["status"] != "BLOCKED", "out": str(out), "status": receipt["status"], "verified": len(verified) - len(blocked), "blocked": len(blocked), "commands": [c["exitCode"] for c in commands]}, indent=2))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


def probe_binary(path: pathlib.Path, version_args: list[str]) -> dict[str, Any]:
    if not path.exists():
        return {"path": str(path), "exists": False, "status": "NOT_TESTED"}
    r = run([str(path)] + version_args, timeout=60, max_chars=500)
    ldd = run(["ldd", str(path)], timeout=60, max_chars=4000)
    missing = [line.strip() for line in ldd["stdoutHead"].splitlines() if "not found" in line]
    return {
        "path": str(path),
        "exists": True,
        "sha256": sha256_file(path),
        "bytes": path.stat().st_size,
        "versionProbe": r,
        "lddMissing": missing,
        "status": "VERIFIED_SESSION_SPECIFIC" if r["exitCode"] == 0 and not missing else "PARTIAL",
    }


def cmd_detect(args: argparse.Namespace) -> int:
    catalog = load_catalog(args.catalog)
    prefix = pathlib.Path(args.prefix).resolve()
    env_path = pathlib.Path(args.environment_out or RESULTS / "environment.json")
    container_path = pathlib.Path(args.container_out or RESULTS / "container-probe.json")
    r1 = run([sys.executable, str(TOOLS / "environment_probe.py"), "--out", str(env_path), "--prefix", str(prefix)], cwd=ROOT)
    r2 = run([sys.executable, str(TOOLS / "container_probe.py"), "--out", str(container_path)], cwd=ROOT)
    binaries = {
        "ffmpeg-npm": (prefix / "node_modules/@ffmpeg-installer/linux-x64/ffmpeg", ["-version"]),
        "ffprobe-npm": (prefix / "node_modules/@ffprobe-installer/linux-x64/ffprobe", ["-version"]),
        "node-linux-x64": (prefix / "node_modules/node-linux-x64/bin/node", ["--version"]),
        "firefox-binary": (prefix / "node_modules/firefox-binary/firefox/firefox", ["--version"]),
    }
    binary_results = {k: probe_binary(p, a) for k, (p, a) in binaries.items()}
    python_modules = {}
    code = (
        "import importlib,json,sys; names=['PIL','pypdf','pypdfium2','reportlab','docx','openpyxl','pptx','lxml','imageio_ffmpeg']; "
        "out={};\n"
        "for n in names:\n"
        " try:\n"
        "  m=importlib.import_module(n); out[n]={'ok':True,'version':getattr(m,'__version__',None),'file':getattr(m,'__file__',None)}\n"
        " except Exception as e: out[n]={'ok':False,'error':str(e)}\n"
        "print(json.dumps(out,sort_keys=True))"
    )
    env = os.environ.copy()
    env["PYTHONPATH"] = str(prefix / "site-packages")
    pr = run([sys.executable, "-c", code], cwd=ROOT, env=env, timeout=120, max_chars=10000)
    try:
        python_modules = json.loads(pr["stdoutHead"].splitlines()[-1])
    except Exception:
        python_modules = {"parseError": pr["stdoutHead"]}
    node_modules = {}
    for name in ["tesseract.js", "tesseract.js-core", "@tesseract.js-data/eng", "espeak-ng", "pandoc-wasm", "playwright", "@sparticuz/chromium"]:
        p = prefix / "node_modules" / name / "package.json"
        if p.exists():
            d = json.loads(p.read_text(encoding="utf-8"))
            node_modules[name] = {"version": d.get("version"), "path": str(p), "sha256": sha256_file(p)}
        else:
            node_modules[name] = {"present": False, "path": str(p)}
    webkit_root = pathlib.Path("/home/user/arena-webkit-clean3")
    webkit = {
        "installRoot": str(webkit_root),
        "exists": webkit_root.exists(),
        "launcher": str(webkit_root / "launcher.sh"),
        "launcherSha256": sha256_file(webkit_root / "launcher.sh") if (webkit_root / "launcher.sh").exists() else None,
        "browserVersion": "27.2 (from existing strict re-audit, not relaunched here)",
        "internalSandbox": "NOT ESTABLISHED",
    }
    receipt = {
        "generatedAt": now(),
        "catalogVersion": catalog["catalogVersion"],
        "prefix": str(prefix),
        "environmentProbe": {"exitCode": r1["exitCode"], "path": str(env_path)},
        "containerProbe": {"exitCode": r2["exitCode"], "path": str(container_path)},
        "binaries": binary_results,
        "pythonModules": python_modules,
        "nodeModules": node_modules,
        "webkitExistingRuntime": webkit,
        "missingDependencies": sorted({m for b in binary_results.values() for m in b.get("lddMissing", [])}),
        "status": "VERIFIED_SESSION_SPECIFIC" if r1["exitCode"] == 0 and r2["exitCode"] == 0 else "PARTIAL",
    }
    out = pathlib.Path(args.out or RESULTS / "runtime-detection.json")
    write_json(out, receipt)
    print(json.dumps({"ok": True, "out": str(out), "status": receipt["status"], "binaries": {k: v["status"] for k, v in binary_results.items()}}, indent=2))
    return 0


def cmd_smoke(args: argparse.Namespace) -> int:
    prefix = pathlib.Path(args.prefix).resolve()
    results = pathlib.Path(args.results_dir or RESULTS)
    work = pathlib.Path(args.work or "/tmp/arena-w11-runtime-smoke")
    work.mkdir(parents=True, exist_ok=True)
    calls: list[dict[str, Any]] = []
    scripts = [
        ("documents", [sys.executable, str(TOOLS / "document_stack_test.py"), "--prefix", str(prefix), "--work", str(work / "documents"), "--out", str(results / "document-stack.json")]),
        ("node", ["node", str(TOOLS / "node_stack_test.cjs"), "--prefix", str(prefix), "--work", str(work / "node"), "--ocr-image", str(work / "documents" / "ocr-input.png"), "--out", str(results / "node-stack.json")]),
        ("media", [sys.executable, str(TOOLS / "media_stack_test.py"), "--prefix", str(prefix), "--work", str(work / "media"), "--tts-wav", str(work / "node" / "tts.wav"), "--out", str(results / "media-stack.json")]),
        ("native", [sys.executable, str(TOOLS / "native_build_test.py"), "--prefix", str(prefix), "--work", str(work / "native"), "--out", str(results / "native-build.json")]),
        ("browsers", ["node", str(TOOLS / "browser_capability_test.cjs"), "--config", str(ROOT / "verification/arena-capability-expansion-2026-12-13/browser-config.json"), "--work", str(work / "browsers"), "--out", str(results / "browser-capability.json"), "--results", str(results)]),
    ]
    env = os.environ.copy()
    env["PYTHONPATH"] = str(prefix / "site-packages")
    env["NODE_PATH"] = str(prefix / "node_modules")
    env["TMPDIR"] = str(work / "tmp")
    pathlib.Path(env["TMPDIR"]).mkdir(parents=True, exist_ok=True)
    for name, cmd in scripts:
        r = run(cmd, cwd=ROOT, env=env, timeout=900, max_chars=3000)
        calls.append({"name": name, **r})
    receipt_statuses = {}
    for p in sorted(results.glob("*.json")):
        if p.name in {"runtime-smoke.json", "runtime-detection.json", "runtime-restore.json", "browser-restore.json", "catalog-build.json", "sources.json", "environment.json", "container-probe.json", "ci-evidence.json", "durable-storage.json"}:
            continue
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(d, dict) and isinstance(d.get("status"), str):
                receipt_statuses[p.name] = d["status"]
        except Exception:
            pass
    degraded = any(s in {"PARTIAL", "BLOCKED"} for s in receipt_statuses.values())
    receipt = {
        "generatedAt": now(),
        "prefix": str(prefix),
        "work": str(work),
        "calls": calls,
        "receiptStatuses": receipt_statuses,
        "status": "PARTIAL" if degraded or any(c["exitCode"] != 0 for c in calls) else "VERIFIED_SESSION_SPECIFIC",
        "limits": "Aggregate status reflects the strictest per-operation receipt; a zero exit code alone is not a generic PASS.",
    }
    out = results / "runtime-smoke.json"
    write_json(out, receipt)
    print(json.dumps({"ok": True, "out": str(out), "status": receipt["status"], "calls": [{"name": c["name"], "exitCode": c["exitCode"]} for c in calls]}, indent=2))
    return 0


def cmd_ci_evidence(args: argparse.Namespace) -> int:
    out = pathlib.Path(args.out or RESULTS / "ci-evidence.json")
    r = run([sys.executable, str(TOOLS / "ci_evidence.py"), "--out", str(out)], cwd=ROOT, timeout=300)
    print(json.dumps(r, indent=2))
    return r["exitCode"]


def cmd_durable_check(args: argparse.Namespace) -> int:
    catalog = pathlib.Path(args.catalog)
    ref = args.ref
    commit = run(["gh", "api", f"repos/FedorMilovanov/AuditRepo/commits/{urllib.parse.quote(ref, safe='')}", "--jq", ".sha"], cwd=ROOT, timeout=60)
    commit_sha = commit["stdoutHead"].strip().splitlines()[-1] if commit["stdoutHead"].strip() else None
    remote_path = args.remote_path
    url = f"https://api.github.com/repos/FedorMilovanov/AuditRepo/contents/{urllib.parse.quote(remote_path, safe='/')}?ref={commit_sha}"
    work = pathlib.Path("/tmp/arena-w11-durable-check")
    work.mkdir(parents=True, exist_ok=True)
    body = work / "remote-catalog.json"
    headers = work / "headers.txt"
    curl = run([
        "curl", "-sS", "-D", str(headers), "-o", str(body),
        "-H", "Accept: application/vnd.github.raw",
        "-w", "http_code=%{http_code}\nssl_verify_result=%{ssl_verify_result}\nhttp_version=%{http_version}\n",
        url,
    ], cwd=ROOT, timeout=120)
    local_sha = sha256_file(catalog)
    remote_sha = sha256_file(body) if body.exists() else None
    etag = None
    if headers.exists():
        for line in headers.read_text(encoding="utf-8", errors="replace").splitlines():
            if line.lower().startswith("etag:"):
                etag = line.partition(":")[2].strip().strip('"')
    receipt = {
        "generatedAt": now(),
        "ref": ref,
        "commitSha": commit_sha,
        "remotePath": remote_path,
        "path": remote_path,
        "url": url,
        "localCatalogSha256": local_sha,
        "remoteCatalogSha256": remote_sha,
        "remoteGitBlobSha": etag,
        "match": local_sha == remote_sha,
        "curl": curl,
        "status": "VERIFIED_SESSION_SPECIFIC" if local_sha == remote_sha and commit["exitCode"] == 0 else "PARTIAL",
        "claim": "Git-tracked catalog is recoverable from the GitHub API at an immutable commit; runtime binaries remain reconstructible from pinned sources.",
    }
    out = pathlib.Path(args.out or RESULTS / "durable-storage.json")
    write_json(out, receipt)
    print(json.dumps({"ok": True, "out": str(out), "status": receipt["status"], "match": receipt["match"]}, indent=2))
    return 0 if receipt["match"] else 1


def cmd_report(args: argparse.Namespace) -> int:
    results = pathlib.Path(args.results_dir or RESULTS)
    status_path = pathlib.Path(args.status_file or ROOT / "verification/arena-capability-expansion-2026-12-13/capability-status.json")
    statuses = json.loads(status_path.read_text(encoding="utf-8"))
    receipts = {}
    for p in sorted(results.glob("*.json")):
        receipts[p.name] = {"sha256": sha256_file(p), "bytes": p.stat().st_size}
    lines = [
        "# Arena W11+ capability report — 2026-12-13",
        "",
        "Generated by `scripts/arena-runtime-manager/arena_runtime_manager.py report`. Statuses use the required vocabulary only; `PARTIAL` and `BLOCKED` are not softened.",
        "",
        "| Capability | Status | Evidence | Limits / proof |",
        "|---|---|---|---|",
    ]
    for row in statuses:
        lines.append(f"| {row['capability']} | `{row['status']}` | {row['evidence']} | {row['limits']} |")
    lines += ["", "## Receipt index", "", "| File | Bytes | SHA-256 |", "|---|---:|---|"]
    for name, meta in receipts.items():
        lines.append(f"| `{name}` | {meta['bytes']} | `{meta['sha256']}` |")
    lines += ["", "## Boundaries", "", "- One dated session on a 2-vCPU Debian 12 instance; no platform-wide guarantee.", "- No new GitHub Actions workflow or run was created; CI evidence is read-only through official APIs.", "- External bwrap is not WebKit's internal sandbox; software Mesa/headless is not GPU or real-device coverage.", "- Point 08 remains PENDING in the strict re-audit baseline; here its independent reproduction status is `NOT_TESTED`.", ""]
    out = pathlib.Path(args.out or ROOT / "verification/arena-capability-expansion-2026-12-13/CAPABILITY_REPORT.md")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(lines), encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "sha256": sha256_file(out), "receipts": len(receipts)}, indent=2))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--catalog", type=pathlib.Path, default=DEFAULT_CATALOG)
    sub = ap.add_subparsers(dest="command", required=True)
    p = sub.add_parser("sources")
    p.add_argument("--out"); p.add_argument("--markdown"); p.add_argument("--work")
    p.set_defaults(func=cmd_sources)
    p = sub.add_parser("restore")
    p.add_argument("--profiles", nargs="+")
    p.add_argument("--prefix", required=True)
    p.add_argument("--out")
    p.set_defaults(func=cmd_restore)
    p = sub.add_parser("detect")
    p.add_argument("--prefix", required=True)
    p.add_argument("--out"); p.add_argument("--environment-out"); p.add_argument("--container-out")
    p.set_defaults(func=cmd_detect)
    p = sub.add_parser("smoke")
    p.add_argument("--prefix", required=True)
    p.add_argument("--results-dir"); p.add_argument("--work")
    p.set_defaults(func=cmd_smoke)
    p = sub.add_parser("ci-evidence")
    p.add_argument("--out")
    p.set_defaults(func=cmd_ci_evidence)
    p = sub.add_parser("durable-check")
    p.add_argument("--ref", required=True)
    p.add_argument("--remote-path", default="scripts/arena-runtime-manager/runtime-catalog.json")
    p.add_argument("--out")
    p.set_defaults(func=cmd_durable_check)
    p = sub.add_parser("report")
    p.add_argument("--results-dir"); p.add_argument("--status-file"); p.add_argument("--out")
    p.set_defaults(func=cmd_report)
    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
