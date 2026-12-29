#!/usr/bin/env python3
"""W14 clean-prefix WASM, Zig C and .NET CoreCLR smokes.

The .NET probe runs in a child process: a missing-ICU runtime can abort the
host process, and the invariant-globalization flag is a real compatibility
constraint rather than a cosmetic setting.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path


DOTNET_CHILD = r'''
import json, os, sys
sys.path.insert(0, os.environ["W14_PREFIX"])
import pythonnet
pythonnet.load()
import clr
from System import Environment, String
print(json.dumps({
    "runtime": "coreclr",
    "productVersion": str(Environment.Version),
    "invariantGlobalization": "System.Globalization.Invariant = true" in str(pythonnet.get_runtime_info()),
    "systemString": str(String("w14-dotnet-ok")),
}))
'''


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean")
    ap.add_argument("--prefix", default=None)
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    work = Path(args.work)
    prefix = Path(args.prefix) if args.prefix else work / "py"
    sys.path.insert(0, str(prefix))
    results = work / "results"
    results.mkdir(parents=True, exist_ok=True)

    # 1. Wasmtime 51 WAT -> module -> instantiated exported add(2,3).
    import wasmtime
    engine = wasmtime.Engine()
    wasm_bytes = wasmtime.wat2wasm('(module (func (export "add") (param i32 i32) (result i32) local.get 0 local.get 1 i32.add))')
    module = wasmtime.Module(engine, wasm_bytes)
    store = wasmtime.Store(engine)
    instance = wasmtime.Instance(store, module, [])
    wasm_add = instance.exports(store)["add"](store, 2, 3)
    wasm_result = {
        "status": "VERIFIED_SESSION_SPECIFIC" if wasm_add == 5 else "PARTIAL",
        "package": "wasmtime 51.0.0",
        "wasmBytes": len(wasm_bytes),
        "exports": list(instance.exports(store)),
        "addResult": wasm_add,
        "expected": 5,
        "limits": "Python Wasmtime embedding and WAT convenience parser; no WASI component-model or browser WASM claim.",
    }

    # 2. Zig 0.17.1 wheel: native C compile with the bundled compiler.
    zig = prefix / "ziglang/zig"
    c_source = work / "w14_zig.c"
    c_binary = work / "w14_zig"
    c_source.write_text('#include <stdio.h>\nint add(int a,int b){return a+b;}\nint main(void){printf("zig-cc-add=%d\\n",add(2,3));return 0;}\n', encoding="utf-8")
    os.chmod(zig, 0o755)
    zig_version = subprocess.check_output([str(zig), "version"], text=True).strip()
    compile_proc = subprocess.run([str(zig), "cc", "-target", "x86_64-linux-gnu", "-O2", str(c_source), "-o", str(c_binary)], text=True, capture_output=True, timeout=180)
    run_proc = subprocess.run([str(c_binary)], text=True, capture_output=True, timeout=60) if compile_proc.returncode == 0 else None
    zig_out = run_proc.stdout.strip() if run_proc else ""
    zig_result = {
        "status": "VERIFIED_SESSION_SPECIFIC" if zig_out == "zig-cc-add=5" else "BLOCKED",
        "package": "ziglang 0.17.1",
        "version": zig_version,
        "command": "zig cc -target x86_64-linux-gnu -O2",
        "output": zig_out,
        "compileReturnCode": compile_proc.returncode,
        "compileStderr": compile_proc.stderr.strip()[:1000],
        "limits": "Native C smoke only; no Zig package manager, cross-target matrix, C++ standard library or system-header coverage claim.",
    }

    # 3. dotnetcore2 3.1.23 wheel + pythonnet 3.2.1 / clr-loader 0.3.1.
    dotnet_root = prefix / "dotnetcore2/bin"
    runtime_config = work / "runtimeconfig-3.1.json"
    runtime_config.write_text(json.dumps({
        "runtimeOptions": {
            "tfm": "netcoreapp3.1",
            "framework": {"name": "Microsoft.NETCore.App", "version": "3.1.23"},
            "configProperties": {"System.Globalization.Invariant": True},
        }
    }, indent=2) + "\n", encoding="utf-8")
    env = dict(os.environ)
    env.update({
        "W14_PREFIX": str(prefix),
        "PYTHONNET_RUNTIME": "coreclr",
        "PYTHONNET_CORECLR_RUNTIME_CONFIG": str(runtime_config),
        "DOTNET_ROOT": str(dotnet_root),
    })
    dotnet_info = subprocess.run([str(dotnet_root / "dotnet"), "--info"], text=True, capture_output=True, timeout=120, env=env)
    child = subprocess.run([sys.executable, "-S", "-c", DOTNET_CHILD], text=True, capture_output=True, timeout=180, env=env)
    dotnet_payload = None
    if child.returncode == 0 and child.stdout.strip():
        try:
            dotnet_payload = json.loads(child.stdout.strip().splitlines()[-1])
        except json.JSONDecodeError:
            dotnet_payload = None
    dotnet_ok = bool(dotnet_payload and dotnet_payload.get("systemString") == "w14-dotnet-ok" and dotnet_payload.get("productVersion", "").startswith("3.1."))
    dotnet_result = {
        "status": "VERIFIED_SESSION_SPECIFIC" if dotnet_ok else "BLOCKED",
        "capabilityStatus": "PARTIAL",
        "packages": ["dotnetcore2 3.1.23", "pythonnet 3.2.1", "clr-loader 0.3.1", "cffi 2.1.1"],
        "dotnetRoot": str(dotnet_root),
        "runtimeConfig": str(runtime_config),
        "invariantGlobalizationRequired": True,
        "dotnetInfoHostLine": next((line.strip() for line in dotnet_info.stdout.splitlines() if line.strip().startswith("Version:")), None),
        "child": dotnet_payload,
        "childReturnCode": child.returncode,
        "childStderr": child.stderr.strip()[:1200],
        "recovery": "Use the runtime wheel bundled hostfxr/CoreCLR, DOTNET_ROOT, and an explicit netcoreapp3.1 runtimeconfig with invariant globalization; do not call dotnetcore2.ensure_dependencies() unless the blocked azuremldownloads.azureedge.net fallback is explicitly authorized.",
        "limits": "Basic CoreCLR hosting and System.String only; .NET 3.1 is end-of-life, no SDK/compiler, no NuGet restore, no culture-sensitive behavior under invariant globalization, no external downloads; general .NET toolchain remains PARTIAL.",
    }

    receipt = {
        "schemaVersion": "2026-12-13-w14-runtime-smokes-1",
        "agent": "Линза-13",
        "prefix": str(prefix),
        "python": sys.version.split()[0],
        "isolatedPythonInvocation": "python3 -S; sys.path.insert(0, prefix)",
        "wasmtime": wasm_result,
        "zig": zig_result,
        "dotnetCoreClr": dotnet_result,
    }
    out = Path(args.out) if args.out else results / "runtime-smokes.json"
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"receipt": str(out), "wasmtime": wasm_result["status"], "zig": zig_result["status"], "dotnetCoreClr": dotnet_result["status"]}, ensure_ascii=False))
    return 0 if all(r["status"] == "VERIFIED_SESSION_SPECIFIC" for r in (wasm_result, zig_result, dotnet_result)) else 2


if __name__ == "__main__":
    raise SystemExit(main())
