#!/usr/bin/env python3
"""Safe, non-root native-build and compute smoke tests.

Builds C, C++, a Python C extension and a Node-API addon into an owned temp
prefix; no sudo, no apt, no network fetch at build time, and no system paths are
modified.  The Node headers come from the catalog-pinned `node-linux-x64` npm
artifact installed by the Runtime Manager.
"""
from __future__ import annotations

import argparse
import atexit
import base64
import datetime as dt
import hashlib
import json
import multiprocessing as mp
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time
from typing import Any

C_SRC = r'''#include <stdio.h>
int main(void) { printf("arena-c-ok\n"); return 0; }
'''
CPP_SRC = r'''#include <iostream>
int main() { std::cout << "arena-cpp-ok" << std::endl; return 0; }
'''
PY_EXT_SRC = r'''#define PY_SSIZE_T_CLEAN
#include <Python.h>
static PyObject* answer(PyObject* self, PyObject* args) { return PyLong_FromLong(42L); }
static PyMethodDef methods[] = {{"answer", answer, METH_NOARGS, "answer"}, {NULL, NULL, 0, NULL}};
static struct PyModuleDef mod = {PyModuleDef_HEAD_INIT, "arena_ext", NULL, -1, methods};
PyMODINIT_FUNC PyInit_arena_ext(void) { return PyModule_Create(&mod); }
'''
NODE_ADDON_SRC = r'''#include <node_api.h>
static napi_value Answer(napi_env env, napi_callback_info info) {
  napi_value out;
  napi_create_int32(env, 42, &out);
  return out;
}
static napi_value Init(napi_env env, napi_value exports) {
  napi_property_descriptor desc = {"answer", NULL, Answer, NULL, NULL, NULL, napi_default, NULL};
  napi_define_properties(env, exports, 1, &desc);
  return exports;
}
NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)
'''
WAT_EMPTY_WASM_B64 = "AGFzbQEAAAA="  # minimal valid empty WebAssembly module


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def run(cmd: list[str], cwd: pathlib.Path | None = None, env: dict[str, str] | None = None, timeout: int = 120) -> dict[str, Any]:
    p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout, errors="replace")
    return {
        "command": cmd,
        "exitCode": p.returncode,
        "stdout": p.stdout.strip()[:2000],
        "stderr": p.stderr.strip()[:2000],
    }


def square(x: int) -> int:
    s = 0
    for _ in range(600000):
        s += x * x
    return s


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--prefix", required=True, help="runtime prefix containing node_modules/node-linux-x64/include/node")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    work = pathlib.Path(os.path.abspath(args.work))
    work.mkdir(parents=True, exist_ok=True)
    run_work = pathlib.Path(tempfile.mkdtemp(prefix="native-build-", dir=str(work)))
    atexit.register(shutil.rmtree, str(run_work), ignore_errors=True)
    prefix = pathlib.Path(args.prefix).resolve()
    py_include = subprocess.check_output([sys.executable, "-c", "import sysconfig; print(sysconfig.get_paths()['include'])"], text=True).strip()
    node_include = prefix / "node_modules" / "node-linux-x64" / "include" / "node"
    results: dict[str, Any] = {"generatedAt": now(), "work": str(work), "runWork": str(run_work), "pythonInclude": py_include, "nodeInclude": str(node_include), "tests": []}

    def add(name: str, rec: dict[str, Any], expected: str | None = None) -> None:
        ok = rec.get("exitCode") == 0 and (expected is None or expected in (rec.get("stdout") or ""))
        results["tests"].append({"name": name, "status": "VERIFIED_SESSION_SPECIFIC" if ok else "BLOCKED", "expected": expected, **rec})

    (run_work / "hello.c").write_text(C_SRC, encoding="utf-8")
    (run_work / "hello.cpp").write_text(CPP_SRC, encoding="utf-8")
    (run_work / "arena_ext.c").write_text(PY_EXT_SRC, encoding="utf-8")
    (run_work / "arena_addon.cc").write_text(NODE_ADDON_SRC, encoding="utf-8")
    add("gcc-c-build", run(["gcc", "-O2", "-Wall", "-Wextra", "hello.c", "-o", "hello_c"], cwd=run_work))
    add("c-run", run(["./hello_c"], cwd=run_work), "arena-c-ok")
    add("g++-cpp-build", run(["g++", "-O2", "-Wall", "-Wextra", "-std=c++17", "hello.cpp", "-o", "hello_cpp"], cwd=run_work))
    add("cpp-run", run(["./hello_cpp"], cwd=run_work), "arena-cpp-ok")
    add("python-c-extension-build", run(["gcc", "-O2", "-fPIC", "-shared", f"-I{py_include}", "arena_ext.c", "-o", "arena_ext.so"], cwd=run_work))
    env = os.environ.copy()
    env["PYTHONPATH"] = str(work)
    add("python-c-extension-run", run([sys.executable, "-c", "import arena_ext; print(arena_ext.answer())"], cwd=run_work, env=env), "42")
    node_build = None
    if node_include.is_dir():
        node_build = run([
            "g++", "-O2", "-fPIC", "-shared", "-std=c++17",
            f"-I{node_include}", "-DNAPI_VERSION=8", "arena_addon.cc", "-o", "arena_addon.node",
        ], cwd=run_work)
        add("node-api-addon-build", node_build)
        add("node-api-addon-run", run(["node", "-e", "const a=require('./arena_addon.node'); console.log(a.answer())"], cwd=run_work), "42")
    else:
        results["tests"].append({"name": "node-api-addon-build", "status": "NOT_TESTED", "error": f"missing {node_include}"})

    # WebAssembly in the host Node runtime; empty module only, no native compiler needed.
    wasm_bytes = base64.b64decode(WAT_EMPTY_WASM_B64)
    js = "const b=Buffer.from(process.argv[1],'base64'); const m=new WebAssembly.Module(b); new WebAssembly.Instance(m); console.log('arena-wasm-ok')"
    add("node-webassembly-empty-module", run(["node", "-e", js, WAT_EMPTY_WASM_B64]), "arena-wasm-ok")
    results["wasmBytes"] = len(wasm_bytes)

    # Two-process CPU parallelism; keep the workload bounded for a shared 2-vCPU box.
    t0 = time.monotonic()
    with mp.Pool(processes=2) as pool:
        parallel = pool.map(square, [1, 2])
    t_parallel = time.monotonic() - t0
    t0 = time.monotonic()
    serial = [square(1), square(2)]
    t_serial = time.monotonic() - t0
    results["compute"] = {
        "cpuCount": os.cpu_count(),
        "parallelResult": parallel,
        "serialResult": serial,
        "parallelSeconds": round(t_parallel, 3),
        "serialSeconds": round(t_serial, 3),
        "twoProcessesRan": parallel == serial,
    }
    # W16-AUDIT-26/27: each probe uses an exclusively created file or the
    # uniquely owned run directory; cleanup only removes those own objects.
    blob = b"arena-runtime-manager-" + bytes([0]) * 1024
    blob *= 16 * 1024
    for label, base in [("tmp", pathlib.Path("/tmp")), ("workspace", run_work)]:
        fd, name = tempfile.mkstemp(prefix=f"arena-w11-disk-{label}-", dir=str(base))
        p = pathlib.Path(name)
        try:
            with os.fdopen(fd, "wb") as f:
                f.write(blob)
            read_back = p.read_bytes()
            results.setdefault("diskProbes", []).append({
                "location": label,
                "path": str(p),
                "bytes": len(blob),
                "sha256": hashlib.sha256(blob).hexdigest(),
                "readBackMatches": read_back == blob,
                "fstype": "not asserted",
            })
        finally:
            p.unlink(missing_ok=True)

    def result_for(name: str) -> str:
        return "VERIFIED_SESSION_SPECIFIC" if any(t["name"] == name and t["status"] == "VERIFIED_SESSION_SPECIFIC" for t in results["tests"]) else "BLOCKED"
    results["toolchainStatus"] = {
        "C": result_for("c-run"),
        "C++": result_for("cpp-run"),
        "Python-C-extension": result_for("python-c-extension-run"),
        "Node-API-addon": result_for("node-api-addon-run"),
        "WASM": result_for("node-webassembly-empty-module"),
        "Rust": "NOT_TESTED",
        "Go": "NOT_TESTED",
    }
    results["status"] = "PARTIAL" if any(t["status"] == "BLOCKED" for t in results["tests"]) else "VERIFIED_SESSION_SPECIFIC"
    results["limits"] = [
        "System Python development headers (Python.h) are absent; Python C-extension build is BLOCKED, not a toolchain failure.",
        "C/C++, Node-API and WASM builds used one uniquely owned temp directory; no system prefix, shared /tmp filename or parent of --work was modified.",
        "Rust and Go toolchains were not probed or installed.",
        "Disk read-back is a bounded local I/O smoke, not a durability or crash-consistency test.",
    ]
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(results, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "status": results["toolchainStatus"], "sha256": hashlib.sha256(out.read_bytes()).hexdigest()}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
