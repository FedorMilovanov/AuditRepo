#!/usr/bin/env python3
"""Verify a fresh W15 clean-prefix replay and write compact pass/fail evidence.

Read-only with respect to the repository: all runtime receipts live under the
fresh prefix; connector evidence is checked from the dated W15 package.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
PREFIX = Path(os.environ.get("W15_PREFIX", "/tmp/arena-w15-clean"))
RESULTS = PREFIX / "results"
LANGS = ("eng", "rus", "deu", "fra", "dan", "spa")


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    rebuild = load(RESULTS / "clean-rebuild.json")
    packages = load(RESULTS / "language-packages.json")
    fixtures = load(RESULTS / "language-fixtures.json")
    cli = load(RESULTS / "language-ocr-cli.json")
    node = load(RESULTS / "language-ocr-tesseractjs.json")
    native = load(RESULTS / "native-surfaces.json")
    launch = load(RESULTS / "chromium-launch-clean.json")
    webgl = load(RESULTS / "chromium-webgl.json")
    provenance = load(RESULTS / "package-provenance.json")
    drive = load(PKG / "results" / "drive-surfaces.json")
    checks = {
        "rebuild_status": rebuild.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "no_old_temp_prefix": bool(rebuild.get("noOldTempPrefix")) and "w14" not in rebuild.get("work", "").lower(),
        "wheel_count": rebuild.get("wheelCount") == 6,
        "tarball_count": rebuild.get("tarballCount") == 14,
        "python_prefix_packages": all((PREFIX / "py" / p).exists() for p in ("ziglang", "wasmtime", "tesseract_bin", "PIL", "pypdf")) and ((PREFIX / "py" / "brotli.py").exists() or (PREFIX / "py" / "brotli").exists()),
        "npm_prefix_packages": all((PREFIX / "npm" / "node_modules" / p).exists() for p in ("tesseract.js", "tesseract.js-core", "playwright-core")),
        "six_language_packages": len(packages.get("rows", [])) == 6 and all(r.get("status") == "VERIFIED_SESSION_SPECIFIC" for r in packages["rows"]),
        "two_model_variants": all(len(r.get("traineddata", {})) == 2 for r in packages["rows"]),
        "six_fixtures": len(fixtures.get("rows", [])) == 6 and bool(fixtures.get("fontSha256")),
        "cli_status": cli.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "cli_six_compact_hits": cli.get("compactHits") == 6 and cli.get("total") == 6,
        "cli_tesseract_5": "5.5.2" in cli.get("tesseractVersion", ""),
        "cli_six_languages": set(LANGS).issubset(set(cli.get("availableLanguages", []))),
        "node_wasm_status": node.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "node_wasm_six_compact_hits": node.get("compactHits") == 6 and node.get("total") == 6,
        "node_wasm_core_5": node.get("runtime", {}).get("resolvedCore") == "5.1.1",
        "native_status": native.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "wasi_stdout": native.get("checks", {}).get("wasi", {}).get("stdout") == "wasi-read=w15-ok\n",
        "five_cross_objects": len(native.get("checks", {}).get("cross", {}).get("objects", [])) == 5,
        "chromium_launch": launch.get("status") == "VERIFIED_SESSION_SPECIFIC" and native.get("checks", {}).get("chromium", {}).get("status") == "VERIFIED_SESSION_SPECIFIC",
        "webgl_honest": webgl.get("status") in {"PARTIAL", "BLOCKED", "NOT_TESTED", "VERIFIED_SESSION_SPECIFIC"} and "--no-sandbox" not in " ".join(webgl.get("args", [])) and "--enable-unsafe-swiftshader" not in " ".join(webgl.get("args", [])),
        "package_provenance": provenance.get("findings", {}).get("fullChromiumHasBinMembers") is True and provenance.get("findings", {}).get("minChromiumHasBinMembers") is False and provenance.get("findings", {}).get("sixLanguageDataPackages") == 6,
        "firefox_404_recorded": {"@sparticuz/firefox", "firefox-bin"}.issubset(set(provenance.get("findings", {}).get("absentFirefoxPackages", []))),
        "drive_evidence": drive.get("status") == "VERIFIED_SESSION_SPECIFIC" and drive.get("storedMarkdown", {}).get("downloadFile", {}).get("checksumMatchesGetFile") is True and not (ROOT / "google_drive").exists(),
    }
    checker = subprocess.run([sys.executable, "-S", str(Path(__file__).with_name("check_drive_surfaces.py"))], cwd=ROOT, text=True, capture_output=True)
    checks["drive_offline_checker"] = checker.returncode == 0
    passed = sum(bool(v) for v in checks.values())
    total = len(checks)
    receipt = {
        "schemaVersion": "2026-12-14-w15-clean-replay-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if passed == total else "PARTIAL",
        "prefix": str(PREFIX),
        "passed": passed,
        "total": total,
        "checks": checks,
        "limits": "Fresh approved-host prefix in this session; connector calls are not automated in the replay. PARTIAL/BLOCKED/NOT_TESTED browser and Drive limits remain explicit.",
    }
    (RESULTS / "clean-replay.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt, ensure_ascii=False, indent=2))
    return 0 if passed == total else 1


if __name__ == "__main__":
    raise SystemExit(main())
