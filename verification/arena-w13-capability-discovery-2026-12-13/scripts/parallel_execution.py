#!/usr/bin/env python3
"""W13 resource / parallel-execution throughput and isolation evidence."""
from __future__ import annotations

import concurrent.futures
import hashlib
import json
import multiprocessing
import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PREFIX = Path(os.environ.get("PREFIX", "/tmp/arena-w13-runtime"))
W13 = PREFIX / "site-packages-w13"
OLD = PREFIX / "site-packages"
sys.path.insert(0, str(OLD))
sys.path.insert(0, str(W13))

# W16-AUDIT-26/27: W20 retired unsafe historical replay. W20C makes the guard
# unconditional so importing/instrumenting this module also fails closed before
# any fixed /tmp path or destructive top-level side effect.
sys.stderr.write(
    "W20 SAFETY RETIREMENT: this W13 smoke script is disabled because it deletes fixed shared /tmp paths. "
    "Historical receipts are preserved; do not run or import this replay.\n"
)
raise SystemExit(2)

import psutil  # noqa: E402

WORK = Path("/tmp/arena-w13-smoke/parallel")
if WORK.exists():
    shutil.rmtree(WORK)
WORK.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)


def cpu_burn(n: int) -> dict:
    t0 = time.perf_counter()
    acc = 0
    for i in range(n):
        acc = (acc + i * i) % 1000003
    p = psutil.Process()
    return {
        "acc": acc,
        "seconds": time.perf_counter() - t0,
        "rss": p.memory_info().rss,
        "pid": p.pid,
    }


receipt = {
    "schemaVersion": "2026-12-13-w13-parallel",
    "status": "PARTIAL",
    "workDir": str(WORK),
    "checks": {},
    "limits": [
        "Measured on a 2-vCPU cgroup with ~3.8 GiB RAM in this session; not a cross-session or platform guarantee.",
        "Background HTTP server is started and terminated inside this script; no long-lived preview process remains.",
        "Parallelism is bounded by CPU, memory, file ownership and the one-heavy-job rule; it is not a license for unbounded fan-out.",
    ],
}


def check(name, fn):
    try:
        receipt["checks"][name] = {"status": "VERIFIED_SESSION_SPECIFIC", **fn()}
    except Exception as exc:
        receipt["checks"][name] = {"status": "PARTIAL", "error": str(exc)}


def environment():
    cpu_max = Path("/sys/fs/cgroup/user/cpu.max")
    mem_max = Path("/sys/fs/cgroup/user/memory.max")
    if not cpu_max.exists():
        cpu_max = Path("/sys/fs/cgroup/cpu.max")
    if not mem_max.exists():
        mem_max = Path("/sys/fs/cgroup/memory.max")
    return {
        "cpuCount": os.cpu_count(),
        "affinityCpus": len(os.sched_getaffinity(0)),
        "cpuMax": cpu_max.read_text().strip() if cpu_max.exists() else None,
        "memoryMax": mem_max.read_text().strip() if mem_max.exists() else None,
        "totalMemoryBytes": psutil.virtual_memory().total,
        "availableMemoryBytes": psutil.virtual_memory().available,
        "diskUsage": str(psutil.disk_usage("/")),
        "ulimitSn": subprocess.check_output(["bash", "-lc", "ulimit -Sn"], text=True).strip(),
    }


check("resourceLimits", environment)


def cpu_throughput():
    n = 3_000_000
    out = {}
    for workers in (1, 2, 4):
        t0 = time.perf_counter()
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as ex:
            results = list(ex.map(cpu_burn, [n] * workers))
        wall = time.perf_counter() - t0
        out[str(workers)] = {
            "workers": workers,
            "wallSeconds": round(wall, 3),
            "sumCpuSeconds": round(sum(r["seconds"] for r in results), 3),
            "parallelEfficiency": round(sum(r["seconds"] for r in results) / (wall * workers), 3) if wall else None,
            "maxRssBytes": max(r["rss"] for r in results),
            "pids": [r["pid"] for r in results],
        }
    baseline = out["1"]["wallSeconds"]
    for workers, row in out.items():
        w = int(workers)
        row["throughputIterationsPerSecond"] = round(w * n / row["wallSeconds"], 0) if row["wallSeconds"] else None
        row["relativeThroughputVsOneWorker"] = round((w / row["wallSeconds"]) / (1 / baseline), 2) if baseline else None
    return {"cpuBound": out, "iterationsPerWorker": n, "note": "Each worker executes the same n iterations; wall time grows with worker count. Relative throughput is bounded by 2 vCPU."}


check("cpuBoundThroughput", cpu_throughput)


def isolated_dirs_and_artifact_passing():
    records = []
    for i in range(4):
        d = WORK / f"worker-{i}"
        d.mkdir()
        payload = {"worker": i, "value": i * i, "timestamp": time.time()}
        (d / "artifact.json").write_text(json.dumps(payload))
        records.append({"dir": str(d), "sha256": hashlib.sha256((d / "artifact.json").read_bytes()).hexdigest(), "payload": payload})
    merged = WORK / "merged.json"
    merged.write_text(json.dumps([r["payload"] for r in records], indent=2))
    return {
        "isolatedDirs": [r["dir"] for r in records],
        "artifactSha256": [r["sha256"] for r in records],
        "mergedSha256": hashlib.sha256(merged.read_bytes()).hexdigest(),
        "mergedValues": [r["payload"]["value"] for r in records],
        "singleWriterForMergedArtifact": True,
    }


check("isolationAndArtifactPassing", isolated_dirs_and_artifact_passing)


def background_process_and_local_http():
    (WORK / "index.html").write_text("Arena W13 background server ready\n")
    log = WORK / "http-server.log"
    port = 8765
    with log.open("wb") as out:
        proc = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(WORK)],
            stdout=out, stderr=subprocess.STDOUT,
        )
        returncode = None
        try:
            deadline = time.time() + 10
            while time.time() < deadline:
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=0.5):
                        break
                except OSError:
                    time.sleep(0.1)
            else:
                raise RuntimeError("background HTTP server did not open port")

            def get(_):
                t0 = time.perf_counter()
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=5) as r:
                    body = r.read()
                return {"status": r.status, "bytes": len(body), "seconds": time.perf_counter() - t0}

            t0 = time.perf_counter()
            with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
                results = list(ex.map(get, range(24)))
            wall = time.perf_counter() - t0
            result = {
                "pid": proc.pid,
                "port": port,
                "aliveDuringRequests": proc.poll() is None,
                "requests": len(results),
                "successes": sum(1 for r in results if r["status"] == 200),
                "wallSeconds": round(wall, 3),
                "requestsPerSecond": round(len(results) / wall, 2) if wall else None,
                "logSha256": hashlib.sha256(log.read_bytes()).hexdigest() if log.exists() else None,
            }
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
            returncode = proc.wait(timeout=5)
        result["returncodeAfterTerminate"] = returncode
        return result


check("backgroundProcessAndLocalHttp", background_process_and_local_http)


statuses = [v["status"] for v in receipt["checks"].values()]
receipt["summary"] = {
    "total": len(statuses),
    "verifiedSessionSpecific": statuses.count("VERIFIED_SESSION_SPECIFIC"),
    "partial": statuses.count("PARTIAL"),
}
receipt["status"] = "VERIFIED_SESSION_SPECIFIC" if all(s == "VERIFIED_SESSION_SPECIFIC" for s in statuses) else "PARTIAL"
(RESULTS / "parallel.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"status": receipt["status"], "summary": receipt["summary"], "out": str(RESULTS / "parallel.json")}, indent=2))
