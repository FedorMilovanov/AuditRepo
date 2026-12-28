#!/usr/bin/env python3
"""W13 native engineering: real builds and runtimes, not binary discovery."""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PREFIX = Path(os.environ.get("PREFIX", "/tmp/arena-w13-runtime"))
W13 = PREFIX / "site-packages-w13"
OLD = PREFIX / "site-packages"
# W16-AUDIT-26/27: W20 retired unsafe historical replay. W20C makes the guard
# unconditional so importing/instrumenting this module also fails closed before
# any fixed /tmp path or destructive top-level side effect.
sys.stderr.write(
    "W20 SAFETY RETIREMENT: this W13 smoke script is disabled because it deletes fixed shared /tmp paths. "
    "Historical receipts are preserved; do not run or import this replay.\n"
)
raise SystemExit(2)

WORK = Path("/tmp/arena-w13-smoke/native")
NODE_HEADERS = PREFIX / "node_modules/node-linux-x64/include/node"
ZIG = W13 / "ziglang/zig"
CMAKE = W13 / "bin/cmake"
NINJA = W13 / "bin/ninja"
MESON = W13 / "bin/meson"

if WORK.exists():
    shutil.rmtree(WORK)
WORK.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)

PY_PATH = f"{W13}:{OLD}"
BIN_PATH = f"{W13 / 'bin'}:{W13 / 'cmake/data/bin'}:{os.environ.get('PATH', '')}"


def run(cmd, cwd=WORK, env=None, check=True):
    merged = os.environ.copy()
    merged["PYTHONPATH"] = PY_PATH
    merged["PATH"] = BIN_PATH
    if env:
        merged.update(env)
    proc = subprocess.run([str(x) for x in cmd], cwd=cwd, env=merged, text=True, capture_output=True)
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(map(str, cmd))}\n"
            f"stdout:\n{proc.stdout[-1200:]}\nstderr:\n{proc.stderr[-1200:]}"
        )
    return proc


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


receipt = {
    "schemaVersion": "2026-12-13-w13-native",
    "status": "PARTIAL",
    "workDir": str(WORK),
    "pythonPath": PY_PATH,
    "binPath": BIN_PATH,
    "capabilities": {},
    "limits": [
        "System package installation (apt/sudo) is UNSAFE for this task and was not attempted.",
        "Rust/Go/JVM/.NET portable toolchains were not proven from approved sources in this pass; absence of a PATH binary is not a BLOCKED verdict.",
        "Python C extension remains BLOCKED by missing CPython development headers; this is a concrete compile failure, not a guess.",
        "All positive results are session-specific; /tmp artifacts are reconstructible, not durable.",
    ],
}


def capability(name, status, **data):
    receipt["capabilities"][name] = {"status": status, **data}


def attempt(name, fn, fallback_status="PARTIAL"):
    try:
        capability(name, "VERIFIED_SESSION_SPECIFIC", **fn())
    except Exception as exc:
        capability(name, fallback_status, error=str(exc))


# C / C++ real executable builds.
def c_build():
    src = WORK / "hello.c"
    src.write_text('#include <stdio.h>\n#include <math.h>\nint main(void){printf("c ok %.1f\\n", sqrt(9.0));return 0;}\n')
    out = WORK / "hello-c"
    run(["gcc", "-O2", "-o", str(out), str(src), "-lm"])
    proc = run([out])
    ldd = run(["ldd", str(out)], check=False)
    return {
        "compiler": run(["gcc", "--version"]).stdout.splitlines()[0],
        "sourceSha256": sha(src),
        "binarySha256": sha(out),
        "stdout": proc.stdout.strip(),
        "linksLibm": "libm.so" in ldd.stdout,
    }


attempt("c", c_build)


def cpp_build():
    src = WORK / "hello.cpp"
    src.write_text('#include <iostream>\n#include <vector>\nint main(){std::vector<int> v{2,3};std::cout<<"cpp ok "<<v[0]+v[1]<<"\\n";}\n')
    out = WORK / "hello-cpp"
    run(["g++", "-std=c++17", "-O2", "-o", str(out), str(src)])
    proc = run([out])
    return {
        "compiler": run(["g++", "--version"]).stdout.splitlines()[0],
        "sourceSha256": sha(src),
        "binarySha256": sha(out),
        "stdout": proc.stdout.strip(),
    }


attempt("cpp", cpp_build)


# Zig from pinned PyPI wheel.
def zig_build():
    ver = run([ZIG, "version"]).stdout.strip()
    src = WORK / "hello.zig"
    src.write_text('const std = @import("std");\npub fn main() void { std.debug.print("zig ok {d}\\n", .{2 + 3}); }\n')
    out = WORK / "hello-zig"
    run([ZIG, "build-exe", str(src), "-femit-bin=" + str(out)])
    proc = run([out])
    zcc = WORK / "zig-cc.c"
    zcc.write_text('int main(void){return 0;}\n')
    zccout = WORK / "zig-cc-out"
    run([ZIG, "cc", "-O2", "-o", str(zccout), str(zcc)])
    return {
        "version": ver,
        "binaryPath": str(ZIG),
        "binarySha256": sha(ZIG),
        "sourceSha256": sha(src),
        "outputSha256": sha(out),
        "stdout": proc.stdout.strip(),
        "stderr": proc.stderr.strip(),
        "ccCompatibilityBinarySha256": sha(zccout),
    }


attempt("zig", zig_build)


# WASM: Node built-in and Python wasmtime runtime.
def wasm_node():
    script = WORK / "wasm-node.cjs"
    script.write_text(
        "const bytes=new Uint8Array([0,97,115,109,1,0,0,0]);"
        "const m=new WebAssembly.Module(bytes);const i=new WebAssembly.Instance(m);"
        "console.log(JSON.stringify({ok:true,runtime:'node',instance:!!i}));\n"
    )
    proc = run(["node", str(script)])
    return {"runtime": "Node.js built-in WebAssembly", "stdout": proc.stdout.strip(), "node": run(["node", "--version"]).stdout.strip()}


attempt("wasmNode", wasm_node)


def wasm_wasmtime():
    script = WORK / "wasm-wasmtime.py"
    script.write_text(
        "import wasmtime, json\n"
        "engine=wasmtime.Engine()\n"
        "wasm=wasmtime.wat2wasm('(module (func (export \"add\") (param i32 i32) (result i32) local.get 0 local.get 1 i32.add))')\n"
        "module=wasmtime.Module(engine,wasm)\n"
        "store=wasmtime.Store(engine)\n"
        "inst=wasmtime.Instance(store,module,[])\n"
        "print(json.dumps({'ok':True,'runtime':'wasmtime-py','add':inst.exports(store)['add'](store,2,3)}))\n"
    )
    proc = run([sys.executable, str(script)])
    return {"runtime": "wasmtime 51.0.0 PyPI wheel", "stdout": proc.stdout.strip()}


attempt("wasmWasmtime", wasm_wasmtime)


# Node-API addon compiled against restored headers and loaded by Node.
def node_api():
    src = WORK / "addon.c"
    src.write_text(
        '#include <node_api.h>\n'
        'static napi_value Add(napi_env env, napi_callback_info info){\n'
        '  size_t argc=2; napi_value args[2]; napi_get_cb_info(env,info,&argc,args,NULL,NULL);\n'
        '  int32_t a,b; napi_get_value_int32(env,args[0],&a); napi_get_value_int32(env,args[1],&b);\n'
        '  napi_value out; napi_create_int32(env,a+b,&out); return out;\n}\n'
        'static napi_value Init(napi_env env, napi_value exports){\n'
        '  napi_property_descriptor desc={"add",NULL,Add,NULL,NULL,NULL,napi_default,NULL};\n'
        '  napi_define_properties(env,exports,1,&desc); return exports;\n}\n'
        'NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)\n'
    )
    out = WORK / "addon.node"
    run(["gcc", "-shared", "-fPIC", "-I", str(NODE_HEADERS), "-o", str(out), str(src)])
    proc = run(["node", "-e", "const a=require(process.argv[1]);console.log(JSON.stringify({add:a.add(2,3)}))", str(out)])
    return {
        "headers": str(NODE_HEADERS),
        "nodeVersion": run(["node", "--version"]).stdout.strip(),
        "sourceSha256": sha(src),
        "addonSha256": sha(out),
        "stdout": proc.stdout.strip(),
    }


attempt("nodeApi", node_api)


# Python C extension: concrete missing-header blocker.
def python_c_ext():
    import sysconfig
    include = Path(sysconfig.get_paths()["include"])
    header = include / "Python.h"
    src = WORK / "pyext.c"
    src.write_text('#include <Python.h>\nstatic struct PyModuleDef m={PyModuleDef_HEAD_INIT,"w13",NULL,-1,NULL};\nPyMODINIT_FUNC PyInit_w13(void){return PyModule_Create(&m);}\n')
    out = WORK / "w13.so"
    proc = run(["gcc", "-shared", "-fPIC", "-I", str(include), "-o", str(out), str(src)], check=False)
    return {
        "pythonInclude": str(include),
        "pythonHeaderExists": header.exists(),
        "sourceSha256": sha(src),
        "compileRc": proc.returncode,
        "compileStderrTail": proc.stderr.strip()[-500:],
    }


capability("pythonCExtension", "BLOCKED", **python_c_ext())


# CMake + Ninja + Meson from PyPI wheels.
def cmake_ninja():
    proj = WORK / "cmake-project"
    proj.mkdir(exist_ok=True)
    (proj / "CMakeLists.txt").write_text("cmake_minimum_required(VERSION 3.15)\nproject(w13 C)\nadd_executable(w13 main.c)\n")
    (proj / "main.c").write_text('#include <stdio.h>\nint main(void){puts("cmake ninja ok");return 0;}\n')
    build = proj / "build"
    cfg = run([CMAKE, "-S", str(proj), "-B", str(build), "-G", "Ninja"], env={"CMAKE_MAKE_PROGRAM": str(NINJA)})
    bld = run([CMAKE, "--build", str(build)])
    exe = build / "w13"
    proc = run([exe])
    return {
        "cmake": run([CMAKE, "--version"]).stdout.splitlines()[0],
        "ninja": run([NINJA, "--version"]).stdout.strip(),
        "configureStdoutTail": cfg.stdout.strip()[-300:],
        "buildStdoutTail": bld.stdout.strip()[-300:],
        "binarySha256": sha(exe),
        "stdout": proc.stdout.strip(),
    }


attempt("cmakeNinja", cmake_ninja)


def meson_build():
    proj = WORK / "meson-project"
    proj.mkdir(exist_ok=True)
    (proj / "meson.build").write_text("project('w13', 'c')\nexecutable('w13', 'main.c')\n")
    (proj / "main.c").write_text('#include <stdio.h>\nint main(void){puts("meson ok");return 0;}\n')
    build = proj / "build"
    setup = run([MESON, "setup", str(build), str(proj)])
    compile = run([MESON, "compile", "-C", str(build)])
    exe = build / "w13"
    proc = run([exe])
    return {
        "meson": run([MESON, "--version"]).stdout.strip(),
        "setupStdoutTail": setup.stdout.strip()[-300:],
        "compileStdoutTail": compile.stdout.strip()[-300:],
        "binarySha256": sha(exe),
        "stdout": proc.stdout.strip(),
    }


attempt("meson", meson_build)


# Existing zero-install profilers.
def profilers():
    script = WORK / "w13_profile.py"
    script.write_text(
        "import cProfile,pstats,io,tracemalloc,psutil,json\n"
        "pr=cProfile.Profile();pr.enable();sum(i*i for i in range(20000));pr.disable()\n"
        "s=io.StringIO();pstats.Stats(pr,stream=s).sort_stats('cumulative').print_stats(1)\n"
        "tracemalloc.start();x=[i for i in range(1000)];cur,peak=tracemalloc.get_traced_memory();tracemalloc.stop()\n"
        "p=psutil.Process()\n"
        "print(json.dumps({'cProfileLines':len(s.getvalue().splitlines()),'tracemallocPeak':peak,'psutilCpuTimes':str(p.cpu_times()),'psutilRss':p.memory_info().rss}))\n"
    )
    proc = run([sys.executable, str(script)])
    node_script = WORK / "cpu-prof.cjs"
    node_script.write_text("let s=0;for(let i=0;i<1e6;i++)s+=i;console.log('node sum',s);\n")
    node_proc = run(["node", "--cpu-prof", "--cpu-prof-dir", str(WORK), str(node_script)])
    cpuprofs = list(WORK.glob("*.cpuprofile"))
    return {
        "pythonStdout": proc.stdout.strip(),
        "nodeStdout": node_proc.stdout.strip(),
        "nodeCpuProfileCount": len(cpuprofs),
        "nodeCpuProfileSha256": sha(cpuprofs[0]) if cpuprofs else None,
    }


attempt("profilers", profilers)


# Not tested / unsafe / not required classifications.
capability("rust", "NOT_TESTED", reason="rustc/cargo absent from PATH; no approved portable Rust toolchain was restored or smoke-tested in this pass.")
capability("go", "NOT_TESTED", reason="go absent from PATH; npm 'golang' wrapper metadata exists but is not a proven portable toolchain and was not installed.")
capability("javaJvm", "NOT_TESTED", reason="java/javac absent from PATH; no approved portable JDK was restored or smoke-tested.")
capability("dotnet", "NOT_TESTED", reason="dotnet absent from PATH; no approved portable .NET SDK was restored or smoke-tested.")
capability("debuggers", "NOT_TESTED", reason="gdb/lldb/valgrind/perf/strace absent from PATH; no portable debugger/profiler restoration was attempted.")
capability("aptSystemInstall", "UNSAFE", reason="User is in sudo group, but system installation is outside the agreed isolated-prefix policy and was not attempted.")
capability("officialPlaywrightFirefox", "BLOCKED", reason="Official r1572/159.0 ZIP remains on blocked CDN; W11+ vanilla Firefox negative control is not a substitute.")

statuses = [v["status"] for v in receipt["capabilities"].values()]
receipt["summary"] = {
    "total": len(statuses),
    "verifiedSessionSpecific": statuses.count("VERIFIED_SESSION_SPECIFIC"),
    "partial": statuses.count("PARTIAL"),
    "blocked": statuses.count("BLOCKED"),
    "notTested": statuses.count("NOT_TESTED"),
    "unsafe": statuses.count("UNSAFE"),
}
(RESULTS / "native.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"summary": receipt["summary"], "out": str(RESULTS / "native.json")}, indent=2))
