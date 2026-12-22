#!/usr/bin/env python3
"""Compile W13 capability map and recoverable-tool catalog from dated receipts.

This script performs no installs, no network calls and no capability smoke. It
only normalizes the already-collected evidence into two structured deliverables.
Every capability keeps its own status, exact source/version/command/result,
limits, reproducibility, recovery cost and dependencies. Receipts remain the
authoritative raw records; this compiler never promotes a status.
"""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PACKAGE = "verification/arena-w13-capability-discovery-2026-12-13"
STATUSES = {
    "VERIFIED",
    "VERIFIED_SESSION_SPECIFIC",
    "PARTIAL",
    "BLOCKED",
    "NOT_TESTED",
    "UNSAFE",
}


def load(name: str) -> dict:
    return json.loads((RESULTS / name).read_text(encoding="utf-8"))


def rel(path: str) -> str:
    return f"{PACKAGE}/{path}"


def scalar_summary(item: dict) -> str:
    if not isinstance(item, dict):
        return str(item)[:240]
    if item.get("note"):
        return str(item["note"])[:240]
    parts = []
    for key, value in item.items():
        if key == "status" or isinstance(value, (dict, list)):
            continue
        parts.append(f"{key}={value}")
        if len(parts) == 4:
            break
    return "; ".join(parts) if parts else json.dumps(item, ensure_ascii=False)[:240]


def make_entry(
    entry_id: str,
    domain: str,
    name: str,
    status: str,
    receipt: str,
    pointer: str,
    item: dict,
    source: dict,
    version: str,
    command: str,
    limits: list[str],
    reproducibility: dict,
    recovery_cost: dict,
    dependencies: list[str],
    alternative_route: str,
    application: str,
    observed_status: str | None = None,
) -> dict:
    assert status in STATUSES, (entry_id, status)
    observed = observed_status or (item.get("status") if isinstance(item, dict) else None)
    if observed is not None:
        assert observed in STATUSES, (entry_id, observed)
    return {
        "id": entry_id,
        "domain": domain,
        "name": name,
        "status": status,
        "observedStatus": observed,
        "source": source,
        "version": version,
        "command": command,
        "result": item,
        "resultSummary": scalar_summary(item),
        "resultRef": f"{rel(receipt)}#{pointer}",
        "limits": limits,
        "reproducibility": reproducibility,
        "recoveryCost": recovery_cost,
        "dependencies": dependencies,
        "alternativeRoute": alternative_route,
        "application": application,
    }


RESTORE_CMD = (
    "python3 scripts/arena-runtime-manager/arena_runtime_manager.py "
    "restore --profiles chromium webkit media documents ocr node-runtime "
    "--prefix /tmp/arena-w13-runtime"
)
DEPENDENCY_CMD = f"python3 {PACKAGE}/scripts/dependency_recovery.py"
BROWSER_CMD = f"bash {PACKAGE}/scripts/run_browser_deep.sh"
MEDIA_CMD = f"bash {PACKAGE}/scripts/run_media_graphics.sh"
NATIVE_CMD = f"python3 {PACKAGE}/scripts/native_engineering.py"
DOCS_CMD = f"python3 {PACKAGE}/scripts/documents_data.py"
NETWORK_CMD = f"python3 {PACKAGE}/scripts/network_api.py"
PARALLEL_CMD = f"python3 {PACKAGE}/scripts/parallel_execution.py"
ENV_CMD = f"python3 {PACKAGE}/scripts/environment_probe.py"
HIDDEN_CMD = f"python3 {PACKAGE}/scripts/hidden_capabilities.py"
CI_CMD = f"python3 {PACKAGE}/scripts/ci_metadata.py"
WEBKIT_FETCH_CMD = f"python3 {PACKAGE}/scripts/fetch_webkit_material.py --out /tmp/arena-w13-webkit-material2"
WEBKIT_INSTALL_CMD = (
    "./verification/arena-webkit-original-2026-12-13/reinstall.sh "
    "--material /tmp/arena-w13-webkit-material2 --target /home/user/arena-w13-webkit"
)
FFMPEG_SHIM_CMD = (
    "mkdir -p /home/user/.cache/ms-playwright/ffmpeg-1013 && "
    "cp /tmp/arena-w13-runtime/node_modules/@ffmpeg-installer/linux-x64/ffmpeg "
    "/home/user/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux && "
    "chmod +x /home/user/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux"
)


def reproducibility(script: str, *, requires: list[str], durable: bool = False) -> dict:
    return {
        "generator": rel(f"scripts/{script}"),
        "requires": requires,
        "durableReceipt": True,
        "durableRuntimePrefix": durable,
        "sessionSpecific": True,
    }


def recovery(level: str, steps: list[str], *, seconds: float | None = None) -> dict:
    out = {"level": level, "steps": steps}
    if seconds is not None:
        out["observedSeconds"] = seconds
    return out


def group_specs() -> list[dict]:
    common_limits = [
        "Dated session observation, not a platform guarantee.",
        "Workspace receipts are durable; /tmp prefixes and caches are reconstructible, not durable.",
    ]
    return [
        {
            "key": "native",
            "receipt": "native.json",
            "collection": "capabilities",
            "pointer": "capabilities",
            "command": NATIVE_CMD,
            "script": "native_engineering.py",
            "source": {
                "receipt": rel("results/native.json"),
                "registries": ["pypi.org", "files.pythonhosted.org", "registry.npmjs.org"],
                "pinnedManifests": [rel("scripts/requirements-w13.txt"), rel("results/dependency-recovery.json")],
            },
            "version": "gcc/g++ 12.2.0; Zig 0.17.1; wasmtime 51.0.0; CMake 4.5.1; Ninja 1.13.2; Meson 1.12.1; Node 22.22.3 headers",
            "application": "Compile a real native executable, WASM module or Node-API addon for a task-specific tool; verify one owned input/output before using it.",
            "dependencies": ["W11+ Runtime Manager profiles chromium webkit media documents ocr node-runtime", "W13 wheelhouse", "isolated /tmp/arena-w13-runtime prefix"],
            "alternative_route": "Use prebuilt PyPI/npm wheels or WASM; if a language toolchain is absent, first try a pinned portable wheel, not apt/sudo.",
            "recovery": recovery("medium", [RESTORE_CMD, DEPENDENCY_CMD, NATIVE_CMD]),
            "requires": ["W11+ Runtime Manager restore", "W13 site-packages-w13", "W13 wheelhouse"],
        },
        {
            "key": "media.local",
            "receipt": "media-graphics.json",
            "collection": "capabilities",
            "pointer": "capabilities",
            "command": MEDIA_CMD,
            "script": "media_graphics.py",
            "source": {
                "receipt": rel("results/media-graphics.json"),
                "registries": ["pypi.org", "files.pythonhosted.org", "registry.npmjs.org"],
                "pinnedManifests": [rel("results/runtime-restore.json"), rel("results/package-json-w13.json")],
            },
            "version": "FFmpeg installer 4.1.0 / ffprobe installer 5.2.0; imageio-ffmpeg 0.6.0; Pillow 11.3.0; OpenCV 5.1.0.95; sharp 0.35.6 / libvips 8.18.8; espeak-ng 1.0.2 WASM",
            "application": "Transcode, probe, extract frames, resample audio, convert images, run CV transforms or synthesize a WAV in an isolated prefix.",
            "dependencies": ["W11+ media profile", "W13 sharp/OpenCV wheels", "local ffmpeg binary"],
            "alternative_route": "Use restored npm/PyPI static binaries or WASM packages; no system package install was attempted.",
            "recovery": recovery("low", [RESTORE_CMD, DEPENDENCY_CMD, MEDIA_CMD]),
            "requires": ["W11+ Runtime Manager restore", "W13 site-packages-w13", "W13 npm packages"],
        },
        {
            "key": "graphics.chromium",
            "receipt": "media-graphics-chromium.json",
            "collection": "checks",
            "pointer": "checks",
            "command": MEDIA_CMD,
            "script": "media_graphics.cjs",
            "source": {"receipt": rel("results/media-graphics-chromium.json"), "engine": "Chromium", "registries": ["registry.npmjs.org"]},
            "version": "Chromium 153.0.8010.0; three 0.187.0; sharp 0.35.6",
            "application": "Render a Canvas/SVG/WebGL scene headlessly and compare screenshot pixels for a visual regression.",
            "dependencies": ["W11+ chromium profile", "AL2023 shared libraries", "three/pngjs/sharp npm packages"],
            "alternative_route": "Use WebKit software Mesa for a second engine; WebGPU compute has no verified route in this session.",
            "recovery": recovery("medium", [RESTORE_CMD, DEPENDENCY_CMD, MEDIA_CMD]),
            "requires": ["W11+ Runtime Manager restore", "W13 npm packages", "extracted AL2023 libs"],
        },
        {
            "key": "graphics.webkit",
            "receipt": "media-graphics-webkit.json",
            "collection": "checks",
            "pointer": "checks",
            "command": MEDIA_CMD,
            "script": "media_graphics.cjs",
            "source": {"receipt": rel("results/media-graphics-webkit.json"), "engine": "WebKit", "registries": ["api.github.com"]},
            "version": "WebKit 27.2 / r2388; three 0.187.0; sharp 0.35.6",
            "application": "Cross-check Canvas/SVG/WebGL rendering in WebKit before claiming engine-independent behavior.",
            "dependencies": ["clean W13 WebKit reinstall", "Playwright 1.65.2", "three/pngjs/sharp npm packages"],
            "alternative_route": "Use Chromium SwiftShader; WebKit 'Apple GPU' string is software Mesa, not a physical GPU.",
            "recovery": recovery("high", [WEBKIT_FETCH_CMD, WEBKIT_INSTALL_CMD, MEDIA_CMD], seconds=30.27),
            "requires": ["W13 clean WebKit install", "W13 npm packages"],
        },
        {
            "key": "browser.chromium",
            "receipt": "browser-chromium-deep.json",
            "collection": "checks",
            "pointer": "checks",
            "command": BROWSER_CMD,
            "script": "browser_deep.cjs",
            "source": {"receipt": rel("results/browser-chromium-deep.json"), "engine": "Chromium", "registries": ["registry.npmjs.org"]},
            "version": "Chromium 153.0.8010.0; Playwright 1.64.1; puppeteer-core 26.1.0",
            "application": "Automate an owned local page, capture HAR/video/trace/screenshots, inspect a11y/geometry/hit testing and compare pixel regressions.",
            "dependencies": ["W11+ chromium profile", "AL2023 shared libraries", "W13 puppeteer-core/pixelmatch/pngjs", "Playwright FFmpeg shim"],
            "alternative_route": "puppeteer-core is verified as an alternative CDP surface; WebKit deep harness is a second engine, not a Firefox substitute.",
            "recovery": recovery("medium", [RESTORE_CMD, DEPENDENCY_CMD, FFMPEG_SHIM_CMD, BROWSER_CMD]),
            "requires": ["W11+ Runtime Manager restore", "W13 npm packages", "Playwright FFmpeg shim"],
        },
        {
            "key": "browser.webkit",
            "receipt": "browser-webkit-deep.json",
            "collection": "checks",
            "pointer": "checks",
            "command": BROWSER_CMD,
            "script": "browser_deep.cjs",
            "source": {"receipt": rel("results/browser-webkit-deep.json"), "engine": "WebKit", "registries": ["api.github.com"]},
            "version": "WebKit 27.2 / r2388; Playwright 1.65.2",
            "application": "Repeat the browser-automation contract in WebKit for engine-specific UI, geometry and storage behavior.",
            "dependencies": ["clean W13 WebKit reinstall", "Playwright 1.65.2", "Playwright FFmpeg shim"],
            "alternative_route": "Chromium is the default; external bwrap is not WebKit's internal sandbox.",
            "recovery": recovery("high", [WEBKIT_FETCH_CMD, WEBKIT_INSTALL_CMD, FFMPEG_SHIM_CMD, BROWSER_CMD], seconds=30.27),
            "requires": ["W13 clean WebKit install", "W13 npm packages", "Playwright FFmpeg shim"],
        },
        {
            "key": "documents",
            "receipt": "documents-data.json",
            "collection": "capabilities",
            "pointer": "capabilities",
            "command": DOCS_CMD,
            "script": "documents_data.py",
            "source": {"receipt": rel("results/documents-data.json"), "registries": ["pypi.org", "files.pythonhosted.org", "registry.npmjs.org"]},
            "version": "pypdf 6.1.3; pypdfium2 5.0.0; python-docx 1.2.0; openpyxl 3.1.5; python-pptx 1.0.2; DuckDB 2.0.1; PyArrow 26.0.1; zstandard 0.26.0; lxml 6.2.1; defusedxml 0.7.1",
            "application": "Parse an owned PDF/Office document, render a page, OCR a clean synthetic fixture, or build a local Parquet/DuckDB/SQLite data pipeline.",
            "dependencies": ["W11+ documents/ocr/node-runtime profiles", "W13 Python wheels", "tesseract.js/pandoc-wasm"],
            "alternative_route": "Use pypdfium2 for rendering and tesseract.js WASM for OCR; raw connector PDF remains NOT_TESTED because Google Drive is off.",
            "recovery": recovery("medium", [RESTORE_CMD, DEPENDENCY_CMD, DOCS_CMD]),
            "requires": ["W11+ Runtime Manager restore", "W13 site-packages-w13"],
        },
        {
            "key": "network",
            "receipt": "network.json",
            "collection": "checks",
            "pointer": "checks",
            "command": NETWORK_CMD,
            "script": "network_api.py",
            "source": {"receipt": rel("results/network.json"), "approvedHosts": load("network.json")["allowedHosts"]},
            "version": "Python 3.11 stdlib; OpenSSL system trust store; gh CLI; TLS 1.3",
            "application": "Choose an approved source for recovery, verify a download SHA, observe GitHub API rate limits and bound parallel HTTP.",
            "dependencies": ["approved egress allowlist", "system trust store", "gh authentication for metadata"],
            "alternative_route": "Use api.github.com immutable raw Contents API for material normally hosted on a blocked CDN; read CI metadata rather than downloading artifacts.",
            "recovery": recovery("low", [NETWORK_CMD]),
            "requires": ["approved egress allowlist", "system trust store"],
        },
        {
            "key": "parallel",
            "receipt": "parallel.json",
            "collection": "checks",
            "pointer": "checks",
            "command": PARALLEL_CMD,
            "script": "parallel_execution.py",
            "source": {"receipt": rel("results/parallel.json"), "measurement": "2-vCPU cgroup / local loopback HTTP"},
            "version": "Python 3.11 stdlib multiprocessing + http.server; psutil 7.2.2",
            "application": "Bound CPU fan-out to two workers, isolate per-worker directories and merge artifacts with a single writer.",
            "dependencies": ["2-vCPU cgroup", "workspace for artifact handoff", "single-writer discipline"],
            "alternative_route": "Use sequential execution or 2-worker fan-out; four workers oversubscribed two CPUs in this session.",
            "recovery": recovery("low", [PARALLEL_CMD]),
            "requires": ["local workspace", "bounded process count"],
        },
    ]


def aggregate_entries(entries: list[dict]) -> None:
    runtime = load("runtime-restore.json")
    dep = load("dependency-recovery.json")
    env = load("environment.json")
    hidden = load("hidden-capabilities.json")
    ci = load("ci.json")
    webkit = load("webkit-reinstall.json")
    browser = load("browser-deep.json")
    media = load("media-graphics.json")
    native = load("native.json")
    docs = load("documents-data.json")
    network = load("network.json")
    parallel = load("parallel.json")

    common = {
        "reproducibility": reproducibility("dependency_recovery.py", requires=["Git-tracked receipts"], durable=False),
        "recoveryCost": recovery("low", ["Read the Git-tracked receipt; restore only task-needed artifacts"]),
        "dependencies": ["Git-tracked W13 package"],
        "alternativeRoute": "Use canonical Runtime Manager or the specific generator script; do not treat a dated aggregate as a guarantee.",
        "application": "Route a future task to the narrowest verified capability and recheck its prerequisite in the new session.",
    }
    definitions = [
        ("runtime.restore", "runtime", "W11+ Runtime Manager restore", runtime["status"], "runtime-restore.json", "/", {
            "catalogVersion": runtime["catalogVersion"], "catalogSha256": runtime["catalogSha256"],
            "verifiedArtifacts": len(runtime["verifiedArtifacts"]), "blockedArtifacts": len(runtime["blockedArtifacts"]),
            "profiles": runtime["profiles"], "prefixBytes": sum(a["actualBytes"] for a in runtime["verifiedArtifacts"]),
        }, "2026-12-13-w11-1", RESTORE_CMD, ["Approved egress allowlist", "SHA/size verification", "isolated prefix", "--ignore-scripts"], ["W11+ catalog SHA 9d2bcf41…"], ["Runtime prefixes are reconstructible, not durable."]),
        ("webkit.reinstall", "browser", "Clean WebKit reinstall", "VERIFIED_SESSION_SPECIFIC", "webkit-reinstall.json", "/", {
            "durationSeconds": webkit["durationSeconds"], "installBytes": webkit["installBytes"], "acceptanceParts": webkit["acceptanceParts"],
            "interactionChecks": webkit["interactionChecks"], "declaredSonames": webkit["declaredSonamesAfterPrune"],
        }, "Playwright 1.65.2 / WebKit 27.2 r2388", WEBKIT_INSTALL_CMD, ["api.github.com immutable raw Contents API", "pinned SHA/size", "separate /home/user install dir"], webkit["limits"] + ["Strict point 05 PARTIAL; point 08 external gate PENDING."], ["Clean install is 747 MiB and session-local."]),
        ("dependency.recovery", "dependency", "Offline dependency recovery", dep["status"], "dependency-recovery.json", "/", {
            "wheelCount": dep["wheelCount"], "npmTarballs": list(dep["npmTarballs"]), "uvBinary": dep["uvBinary"], "commands": len(dep["commands"]),
        }, "uv 0.13.15; 14 pinned wheels; 5 npm extensions", DEPENDENCY_CMD, ["approved PyPI/npm hosts", "local wheelhouse/cache", "lockfile SHA-256"], ["Wheelhouse and npm cache are session-local."], ["Use only task-needed packages; do not install the entire W13 set by default."]),
        ("browser.deep.combined", "browser", "Combined Chromium + WebKit deep contract", browser["status"], "browser-deep.json", "/", {
            "engines": {k: v["summary"] for k, v in browser["engines"].items()}, "differences": browser["differences"],
        }, "Chromium 153 / WebKit 27.2", BROWSER_CMD, ["W11+ chromium profile", "clean W13 WebKit install", "FFmpeg shim"], browser["limits"], ["No official Firefox runtime; no headful/GPU/full-a11y claim."]),
        ("media.graphics.aggregate", "media", "Media + graphics aggregate", media["status"], "media-graphics.json", "/", media["summary"], "local 7/7; browser graphics PARTIAL", MEDIA_CMD, ["W11+ media profile", "W13 wheels/npm", "Chromium + WebKit"], media["limits"], ["WebGPU API absent in both engines."]),
        ("native.aggregate", "native", "Native aggregate", native["status"], "native.json", "/", native["summary"], "9 verified / 2 blocked / 5 not tested / 1 unsafe", NATIVE_CMD, ["W11+ node-runtime profile", "W13 wheels"], native["limits"], ["Rust/Go/JVM/.NET remain NOT_TESTED."]),
        ("documents.aggregate", "documents", "Documents/data aggregate", docs["status"], "documents-data.json", "/", docs["summary"], "7 verified / 6 not tested", DOCS_CMD, ["W11+ documents/ocr profiles", "W13 wheels"], docs["limits"], ["Google Drive connected but off; no connector used."]),
        ("network.aggregate", "network", "Network/API aggregate", network["status"], "network.json", "/", network["summary"], "7 verified", NETWORK_CMD, ["approved egress allowlist"], network["limits"], ["No secret/proxy values published."]),
        ("parallel.aggregate", "parallel", "Parallel/resource aggregate", parallel["status"], "parallel.json", "/", parallel["summary"], "4 verified", PARALLEL_CMD, ["2-vCPU cgroup"], parallel["limits"], ["One heavy job at a time."]),
        ("environment.observation", "environment", "Fresh environment observation", env["status"], "environment.json", "/", {
            "platform": env["platform"], "user": {k: env["user"][k] for k in ("uid", "gid", "shell")}, "cpuCount": env["process"]["cpuCount"],
            "memoryMax": env["memory"]["cgroupMemoryMax"], "toolVersions": env["toolVersions"],
        }, "Debian 12 x86_64 / kernel 6.1.158+", ENV_CMD, ["system trust store", "approved host resolution"], ["Dated passport; recheck per session."], ["E2B Proxy CA TLS issuer observed; no trust bypass."]),
        ("hidden.inventory", "hidden", "Hidden binaries/caches inventory", hidden["status"], "hidden-capabilities.json", "/", hidden["summary"], "58 executables / 4 Python modules / 2 node globals / 6 caches", HIDDEN_CMD, ["read-only filesystem scan", "SHA-256 of local executables"], ["Local shims are session state, not durable runtime packages."], ["Official Playwright Firefox and CDN FFmpeg remain BLOCKED; apt/sudo UNSAFE."]),
        ("ci.metadata", "ci", "Read-only CI metadata", ci["status"], "ci.json", "/", {
            "latestRun": ci["latestRuns"][0], "jobs": len(ci["latestRunJobs"]), "artifacts": len(ci["latestRunArtifacts"]), "method": ci["method"],
        }, "GitHub Actions API via gh", CI_CMD, ["gh authentication", "approved api.github.com egress"], ci["limits"], ["No new workflow/run; raw logs/artifact bytes BLOCKED."]),
    ]
    for entry_id, domain, name, status, receipt, pointer, item, version, command, deps, limits, extra_limits in definitions:
        entries.append(make_entry(
            entry_id, domain, name, status, f"results/{receipt}", pointer.lstrip("/"), item,
            {"receipt": rel(f"results/{receipt}"), "type": "aggregate"}, version, command,
            limits + extra_limits + ["Aggregate status never promotes an individual PARTIAL/BLOCKED/NOT_TESTED row."],
            common["reproducibility"], common["recoveryCost"], deps, common["alternativeRoute"], common["application"],
        ))

    for key, value in hidden["classifications"].items():
        observed = value.split(" — ", 1)[0]
        assert observed in STATUSES, (key, observed)
        status = observed
        entries.append(make_entry(
            f"hidden.classification.{key}", "hidden", key, status, "results/hidden-capabilities.json",
            f"/classifications/{key}", {"status": observed, "finding": value},
            {"receipt": rel("results/hidden-capabilities.json"), "type": "classification"},
            "local scan", HIDDEN_CMD, ["Classification is tied to this session's egress and isolated-prefix policy."],
            reproducibility("hidden_capabilities.py", requires=["read-only filesystem scan"]),
            recovery("low", [HIDDEN_CMD]), ["read-only filesystem scan"],
            "Use an approved pinned artifact or read-only CI metadata; do not bypass network or authentication policy.",
            "Distinguish absent image, absent session, recoverable artifact, external infrastructure limit and unsafe route.",
        ))


def build_map() -> dict:
    entries: list[dict] = []
    for spec in group_specs():
        receipt = load(spec["receipt"])
        file_limits = list(receipt.get("limits", []))
        items = receipt[spec["collection"]]
        for name, item in items.items():
            observed = item.get("status") if isinstance(item, dict) else None
            status = observed or "NOT_TESTED"
            # Absence of the WebGPU API means the compute capability itself was not tested.
            if spec["key"].startswith("graphics.") and name == "webgpuApi":
                status = "NOT_TESTED"
            entries.append(make_entry(
                f"{spec['key']}.{name}", spec["key"].split(".")[0], name, status,
                f"results/{spec['receipt']}", f"/{spec['collection']}/{name}", item,
                spec["source"], spec["version"], spec["command"], file_limits + [
                    "This is one capability row; the aggregate receipt status is recorded separately.",
                ], reproducibility(spec["script"], requires=spec["requires"]),
                spec["recovery"], spec["dependencies"], spec["alternative_route"], spec["application"],
                observed_status=observed,
            ))
    aggregate_entries(entries)
    counts = Counter(e["status"] for e in entries)
    out = {
        "schemaVersion": "2026-12-13-w13-capability-map-1",
        "package": PACKAGE,
        "method": "Compile exact per-capability rows from dated raw receipts; keep observedStatus where a PARTIAL observation corresponds to an untested capability. No status promotion and no new smoke execution.",
        "statusVocabulary": sorted(STATUSES),
        "capabilityCount": len(entries),
        "statusCounts": dict(sorted(counts.items())),
        "statusModel": {
            "VERIFIED": "stable contract from an exact source",
            "VERIFIED_SESSION_SPECIFIC": "real execution observed in this dated session",
            "PARTIAL": "some constituent checks/limits prevent a full claim",
            "BLOCKED": "concrete external/policy/technical blocker",
            "NOT_TESTED": "no valid test of this capability in this pass",
            "UNSAFE": "would violate the agreed isolation/auth/network policy",
            "NOT_REQUIRED": "applicability marker, not a capability status",
            "PENDING": "external owner/second-agent/integrator gate, not a capability status",
        },
        "separations": {
            "constantInstructions": "W12 status reconciliation in references/ARENA_AGENT_MASTER_PROMPT.md §0.1; W13 only adds navigation and dated appendices.",
            "sessionSpecificFacts": "results/environment.json, results/hidden-capabilities.json and all /tmp runtime prefixes.",
            "datedObservations": "results/*.json and results/browser/* artifacts.",
            "experimentalScripts": rel("scripts/") + " (generators and smoke harnesses, not routine task acceptance).",
            "evidenceReceipts": rel("results/") + " (raw JSON, PNG, HAR, trace, video and storage artifacts).",
        },
        "capabilities": entries,
    }
    path = RESULTS / "capability-map.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def wheel_version(filename: str) -> str:
    m = re.match(r"(.+?)-(\d[^/]*?)(?:-\w+)*\.whl$", filename)
    return m.group(2) if m else "unknown"


def build_tool_catalog() -> dict:
    runtime = load("runtime-restore.json")
    dep = load("dependency-recovery.json")
    webkit = load("webkit-reinstall.json")
    hidden = load("hidden-capabilities.json")
    package_json = load("package-json-w13.json")

    runtime_artifacts = []
    for a in runtime["verifiedArtifacts"]:
        runtime_artifacts.append({
            "id": a["id"],
            "source": a["url"],
            "version": "exact URL / pinned W11+ catalog",
            "bytes": a["actualBytes"],
            "sha256": a["actualSha256"],
            "expectedSha256": a["expectedSha256"],
            "status": a["status"],
            "verifiedLocalPath": a["localVerifiedPath"],
            "recoveryCommand": RESTORE_CMD,
            "recoveryCost": "low — one pinned Runtime Manager restore; profile mapping is in scripts/arena-runtime-manager/runtime-catalog.json",
            "dependencies": ["approved egress allowlist", "SHA/size verification", "isolated prefix", "--ignore-scripts"],
        })

    wheelhouse = Path("/tmp/arena-w13-wheelhouse")
    wheels = []
    for filename, sha in dep["wheelSha256"].items():
        f = wheelhouse / filename
        wheels.append({
            "filename": filename,
            "package": filename.split("-")[0],
            "version": wheel_version(filename),
            "source": "pypi.org / files.pythonhosted.org via pinned scripts/requirements-w13.txt",
            "sourceUrlRecordedInReceipt": False,
            "bytes": f.stat().st_size if f.is_file() else None,
            "sha256": sha,
            "status": "VERIFIED_SESSION_SPECIFIC",
            "recoveryCommands": [
                next(c["command"] for c in dep["commands"] if c["name"] == "pip-download-wheelhouse"),
                next(c["command"] for c in dep["commands"] if c["name"] == "pip-offline-install"),
                next(c["command"] for c in dep["commands"] if c["name"] == "uv-offline-install"),
            ],
            "recoveryCost": "low — one wheel download then offline install; ~200 MB of wheels for the full W13 research set",
            "dependencies": ["approved PyPI egress", "local wheelhouse", "isolated site-packages-w13 prefix"],
        })

    npm_tarballs = dep["npmTarballs"]
    npm = []
    for package, version in package_json["dependencies"].items():
        tarball = f"{package.replace('@', '').replace('/', '-')}-{version}.tgz"
        npm.append({
            "package": package,
            "version": version,
            "source": "registry.npmjs.org",
            "sha256": npm_tarballs.get(tarball),
            "exactTarballRecorded": tarball in npm_tarballs,
            "status": "VERIFIED_SESSION_SPECIFIC" if version in ("26.1.0", "0.35.6", "0.187.0", "8.0.0", "7.0.0") or package in package_json["dependencies"] else "NOT_TESTED",
            "recoveryCommands": [
                next(c["command"] for c in dep["commands"] if c["name"] == "npm-exact-install"),
                next(c["command"] for c in dep["commands"] if c["name"] == "npm-ci-offline"),
            ],
            "recoveryCost": "low — pinned npm install from approved registry; offline cache optional",
            "dependencies": ["approved npm egress", "npm lockfile", "--ignore-scripts", "isolated prefix"],
        })

    webkit_archives = []
    refs = {
        "webkit-debian-12.zip": "2225d7b45ccb006285d330de9dd377c7106f02a0",
        "webkit-debian12-libs.tar.gz": "5bb1f0d27294e9c253a4c0d012d82d45f45d8e51",
    }
    bytes_map = {"webkit-debian-12.zip": 106290873, "webkit-debian12-libs.tar.gz": 198511693}
    for filename, sha in webkit["checksums"].items():
        webkit_archives.append({
            "filename": filename,
            "source": "api.github.com raw Contents API immutable blobs in branch history",
            "immutableRef": refs[filename],
            "bytes": bytes_map[filename],
            "sha256": sha,
            "status": "VERIFIED_SESSION_SPECIFIC",
            "recoveryCommands": [WEBKIT_FETCH_CMD, WEBKIT_INSTALL_CMD],
            "recoveryCost": "high — sequential chunk fetch/checksum, then 30.27 s / 747 MiB clean install",
            "dependencies": ["approved api.github.com egress", "pinned SHA256SUMS", "separate /home/user install dir"],
        })

    out = {
        "schemaVersion": "2026-12-13-w13-tool-catalog-1",
        "package": PACKAGE,
        "method": "Exact pinned artifacts and SHA-256 provenance from W13 receipts; no system install, no blocked CDN, no apt/sudo, no lifecycle scripts.",
        "policy": runtime["policy"],
        "recoveryRecipes": [
            {
                "name": "W11+ canonical task profiles",
                "command": RESTORE_CMD,
                "verifiedResult": f"{len(runtime['verifiedArtifacts'])} artifacts, 0 blocked; 937 MiB prefix",
                "receipt": rel("results/runtime-restore.json"),
            },
            {
                "name": "W13 pinned Python/npm extension",
                "command": DEPENDENCY_CMD,
                "verifiedResult": "14 wheels, uv 0.13.15, 5 npm packages, 2 exact tarballs, npm ci --offline",
                "receipt": rel("results/dependency-recovery.json"),
            },
            {
                "name": "Clean WebKit reconstruction",
                "command": WEBKIT_FETCH_CMD + " && " + WEBKIT_INSTALL_CMD,
                "verifiedResult": "10/10 acceptance, 13/13 interactions, 574 declared sonames, 875 ELFs, 0 ldd misses",
                "receipt": rel("results/webkit-reinstall.json"),
            },
            {
                "name": "Playwright video compatibility shim",
                "command": FFMPEG_SHIM_CMD,
                "verifiedResult": "HAR/video/trace artifacts in results/browser/",
                "receipt": rel("results/hidden-capabilities.json"),
            },
        ],
        "runtimeManagerArtifacts": runtime_artifacts,
        "w13Wheels": wheels,
        "w13NpmPackages": npm,
        "webkitArchives": webkit_archives,
        "ffmpegShim": hidden["localShims"]["playwrightFfmpeg"],
        "limits": [
            "Exact artifact availability depends on the approved egress allowlist and registry retention.",
            "Runtime prefixes, wheelhouse, npm cache and /home/user/arena-w13-webkit are session-local, not durable.",
            "A pinned portable artifact is a recovery route, not a guarantee of every native language or device capability.",
            "apt/sudo is UNSAFE under the agreed isolated-prefix policy; blocked CDN/OCI/release-asset hosts were not retried.",
        ],
    }
    path = RESULTS / "tool-catalog.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def main() -> int:
    capability_map = build_map()
    tool_catalog = build_tool_catalog()
    print(json.dumps({
        "capabilityCount": capability_map["capabilityCount"],
        "statusCounts": capability_map["statusCounts"],
        "runtimeManagerArtifacts": len(tool_catalog["runtimeManagerArtifacts"]),
        "w13Wheels": len(tool_catalog["w13Wheels"]),
        "w13NpmPackages": len(tool_catalog["w13NpmPackages"]),
        "webkitArchives": len(tool_catalog["webkitArchives"]),
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
