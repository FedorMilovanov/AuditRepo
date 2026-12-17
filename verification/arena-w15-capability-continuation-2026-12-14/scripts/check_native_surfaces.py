#!/usr/bin/env python3
"""Re-run W15 WASI, Zig cross-target and portable-Chromium smokes from a clean prefix.

External prerequisites (outside the repository, allowed hosts only):
  pip install --target "$PREFIX/py" wasmtime==51.0.0 ziglang==0.17.1 brotli==1.2.1
  npm pack @sparticuz/chromium@158.0.1 --ignore-scripts into "$PREFIX/tarballs"
  npm install --prefix "$PREFIX/npm" playwright-core@1.66.0 --ignore-scripts
Environment:
  W15_PREFIX=/tmp/arena-w15-clean
  W15_ZIG=<path to zig>   (optional override; defaults to the prefix wheel binary)
Outputs are written into "$PREFIX/results"; this script never writes into the repo.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import struct
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PREFIX = Path(os.environ.get("W15_PREFIX", "/tmp/arena-w15-clean"))
RESULTS = PREFIX / "results"
WORK = PREFIX / "work"
RESULTS.mkdir(parents=True, exist_ok=True)
WORK.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(PREFIX / "py"))


def run(cmd, **kwargs):
    return subprocess.run(cmd, check=True, text=True, capture_output=True, **kwargs)


def resolve_zig() -> Path:
    override = os.environ.get("W15_ZIG")
    candidates = [Path(override)] if override else []
    candidates += [
        PREFIX / "py" / "ziglang" / "zig",
        Path("/usr/bin/zig"),
        Path("/usr/local/bin/zig"),
    ]
    for candidate in candidates:
        if candidate.is_file() and os.access(candidate, os.X_OK):
            return candidate
    raise RuntimeError("Zig 0.17.1 not found; set W15_ZIG or rebuild the clean prefix")


ZIG = resolve_zig()


def zig_version() -> str:
    return run([str(ZIG), "version"]).stdout.strip()


def wasi_smoke() -> dict:
    import wasmtime
    c = WORK / "wasi.c"
    wasm = WORK / "wasi.wasm"
    inp = WORK / "wasi-input.txt"
    out = WORK / "wasi-output.txt"
    c.write_text((ROOT / "scripts" / "w15_wasi.c").read_text(), encoding="utf-8")
    inp.write_text("w15-ok\n", encoding="utf-8")
    run([str(ZIG), "cc", "-target", "wasm32-wasi", "-O2", str(c), "-o", str(wasm)])
    engine = wasmtime.Engine()
    module = wasmtime.Module.from_file(engine, str(wasm))
    linker = wasmtime.Linker(engine)
    linker.define_wasi()
    wasi = wasmtime.WasiConfig()
    # These are property setters in wasmtime-py 51, not methods.
    wasi.argv = ["w15-wasi"]
    wasi.env = [["W15_LANE", "wasi"]]
    wasi.stdin_file = str(inp)
    wasi.stdout_file = str(out)
    wasi.preopen_dir(str(WORK), "/work")
    store = wasmtime.Store(engine)
    store.set_wasi(wasi)
    instance = linker.instantiate(store, module)
    start = instance.exports(store)["_start"]
    start(store)
    stdout = out.read_bytes().decode("utf-8")
    return {
        "status": "VERIFIED_SESSION_SPECIFIC" if stdout == "wasi-read=w15-ok\n" else "NOT_REPRODUCIBLE",
        "wasmtimeVersion": getattr(wasmtime, "__version__", "51.0.0"),
        "zigVersion": zig_version(),
        "target": "wasm32-wasi",
        "wasmBytes": wasm.stat().st_size,
        "wasmSha256": hashlib.sha256(wasm.read_bytes()).hexdigest(),
        "stdout": stdout,
        "wasiApis": ["Linker.define_wasi", "WasiConfig.argv/env/stdin_file/stdout_file", "WasiConfig.preopen_dir", "Store.set_wasi"],
        "limits": "WASI preview1 file/argv/env/stdin/stdout surface; no sockets, subprocesses or general native ABI claim.",
    }


def cross_objects() -> dict:
    c = WORK / "cross.c"
    c.write_text((ROOT / "scripts" / "w15_cross.c").read_text(), encoding="utf-8")
    targets = {
        "aarch64-linux-gnu": "aarch64.o",
        "x86_64-linux-gnu": "x86_64.o",
        "x86_64-windows-gnu": "windows.o",
        "x86_64-macos-gnu": "macos.o",
        "wasm32-wasi": "wasm.o",
    }
    items = []
    for target, name in targets.items():
        obj = WORK / name
        run([str(ZIG), "cc", "-target", target, "-c", str(c), "-o", str(obj)])
        head = obj.read_bytes()[:16]
        items.append({
            "target": target,
            "bytes": obj.stat().st_size,
            "sha256": hashlib.sha256(obj.read_bytes()).hexdigest(),
            "headerHex": head.hex(),
        })
    by_target = {x["target"]: x["headerHex"] for x in items}
    ok = (
        by_target["aarch64-linux-gnu"].startswith("7f454c46")
        and by_target["x86_64-linux-gnu"].startswith("7f454c46")
        and by_target["x86_64-macos-gnu"].startswith("cffaedfe")
        and by_target["wasm32-wasi"].startswith("0061736d")
        and by_target["x86_64-windows-gnu"].startswith("6486")
    )
    return {
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "NOT_REPRODUCIBLE",
        "zigVersion": zig_version(),
        "objects": items,
        "interpretation": "Cross-target object emission is compile-only: ELF, Mach-O, COFF-like and WASM headers are distinct. No linker/sysroot, executable or runtime compatibility claim.",
    }


def chromium_launch() -> dict:
    import brotli
    tarball = PREFIX / "tarballs" / "sparticuz-chromium-158.0.1.tgz"
    if not tarball.exists():
        return {"status": "NOT_TESTED", "reason": "missing @sparticuz/chromium npm tarball; the -min package has no bin/ directory"}
    pkg = WORK / "chromium-pkg"
    if pkg.exists():
        shutil.rmtree(pkg)
    pkg.mkdir()
    run(["tar", "-xzf", str(tarball), "-C", str(pkg), "--strip-components=1", "package/bin"])
    for br, out in [("chromium.br", "chromium"), ("al2023.tar.br", "al2023.tar"), ("swiftshader.tar.br", "swiftshader.tar"), ("fonts.tar.br", "fonts.tar")]:
        data = brotli.decompress((pkg / "bin" / br).read_bytes())
        (pkg / out).write_bytes(data)
    (pkg / "chromium").chmod(0o755)
    for archive, dest in [("al2023.tar", "lib"), ("swiftshader.tar", "swiftshader"), ("fonts.tar", "fonts")]:
        (pkg / dest).mkdir(exist_ok=True)
        run(["tar", "-xf", str(pkg / archive), "-C", str(pkg / dest)])
    js = WORK / "launch.mjs"
    js.write_text(r'''
import { createRequire } from 'node:module';
import path from 'node:path';
import { writeFileSync } from 'node:fs';
const W = process.env.W15_CHROMIUM_PKG;
const req = createRequire(process.env.W15_PW_CORE + '/noop.js');
const { chromium } = req('playwright-core');
const env = {...process.env,
  LD_LIBRARY_PATH: `${W}/lib/lib:${W}/swiftshader`,
  FONTCONFIG_PATH: `${W}/fonts`, FONTCONFIG_FILE: `${W}/fonts/fonts.conf`};
const args=['--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking'];
let browser;
try {
  browser=await chromium.launch({executablePath:`${W}/chromium`,headless:true,args,env,timeout:60000});
  const page=await browser.newPage();
  await page.setContent('<!doctype html><html><head><title>W15 portable Chromium</title></head><body><h1>W15 portable Chromium OK</h1></body></html>');
  const result={status:'VERIFIED_SESSION_SPECIFIC',browserVersion:browser.version(),title:await page.title(),text:await page.locator('h1').textContent(),args,limits:'No unsafe flags, no hardware GPU claim, no general browser readiness claim.'};
  writeFileSync(process.env.W15_RESULT,JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result));
} finally { if(browser) await browser.close(); }
''', encoding="utf-8")
    result_path = RESULTS / "chromium-launch-clean.json"
    env = {**os.environ, "W15_CHROMIUM_PKG": str(pkg), "W15_PW_CORE": str(PREFIX / "npm" / "node_modules"), "W15_RESULT": str(result_path)}
    proc = run(["node", str(js)], env=env)
    return json.loads(result_path.read_text())


def chromium_webgl() -> dict:
    pkg = WORK / "chromium-pkg"
    npm_modules = PREFIX / "npm" / "node_modules"
    if not (pkg / "chromium").is_file() or not (npm_modules / "playwright-core").is_dir():
        return {"status": "NOT_TESTED", "reason": "portable Chromium or playwright-core missing"}
    js = WORK / "launch-webgl.mjs"
    js.write_text(r'''
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const W = process.env.W15_CHROMIUM_PKG;
const req = createRequire(process.env.W15_PW_CORE + '/noop.js');
const { chromium } = req('playwright-core');
const env = {...process.env,
  LD_LIBRARY_PATH: `${W}/lib/lib:${W}/swiftshader`,
  VK_ICD_FILENAMES: `${W}/swiftshader/vk_swiftshader_icd.json`,
  VK_DRIVER_FILES: `${W}/swiftshader/vk_swiftshader_icd.json`,
  FONTCONFIG_PATH: `${W}/fonts`, FONTCONFIG_FILE: `${W}/fonts/fonts.conf`};
const args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking'];
let browser;
try {
  browser=await chromium.launch({executablePath:`${W}/chromium`,headless:true,args,env,timeout:60000});
  const page=await browser.newPage();
  await page.setContent('<html><body><canvas id="c" width="64" height="64"></canvas></body></html>');
  const info=await page.evaluate(()=>{
    const c=document.getElementById('c'); const gl=c.getContext('webgl');
    if(!gl) return {webgl:false};
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {webgl:true,vendor:gl.getParameter(gl.VENDOR),renderer:gl.getParameter(gl.RENDERER),unmaskedVendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):null,unmaskedRenderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null};
  });
  const result={status:info.webgl?'VERIFIED_SESSION_SPECIFIC':'PARTIAL',browserVersion:browser.version(),info,args,limits:'Software SwiftShader WebGL attempt without --enable-unsafe-swiftshader or --no-sandbox; no hardware GPU claim.'};
  writeFileSync(process.env.W15_RESULT,JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result));
} catch(error) {
  const result={status:'BLOCKED',error:String(error&&error.stack||error),args};
  writeFileSync(process.env.W15_RESULT,JSON.stringify(result,null,2)+'\n'); console.log(JSON.stringify(result));
} finally { if(browser) await browser.close(); }
''', encoding="utf-8")
    result_path = RESULTS / "chromium-webgl.json"
    env = {**os.environ, "W15_CHROMIUM_PKG": str(pkg), "W15_PW_CORE": str(npm_modules), "W15_RESULT": str(result_path)}
    run(["node", str(js)], env=env)
    return json.loads(result_path.read_text())


def main() -> int:
    checks = {}
    checks["wasi"] = wasi_smoke()
    checks["cross"] = cross_objects()
    checks["chromium"] = chromium_launch()
    checks["webgl"] = chromium_webgl()
    core_ok = all(checks[k].get("status") == "VERIFIED_SESSION_SPECIFIC" for k in ("wasi", "cross", "chromium"))
    webgl_ok = checks["webgl"].get("status") in {"PARTIAL", "BLOCKED", "NOT_TESTED", "VERIFIED_SESSION_SPECIFIC"}
    receipt = {
        "schemaVersion": "2026-12-14-w15-native-surfaces-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if core_ok and webgl_ok else "PARTIAL",
        "prefix": str(PREFIX),
        "checks": checks,
        "interpretation": "Core WASI, cross-target object emission and portable Chromium launch are session-specific verified; software WebGL is recorded separately and must not be promoted to a hardware/browser-GPU claim.",
    }
    (RESULTS / "native-surfaces.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt, ensure_ascii=False, indent=2))
    return 0 if core_ok and webgl_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
