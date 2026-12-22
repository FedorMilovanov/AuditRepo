#!/usr/bin/env python3
"""W14 bounded memory/CPU/disk/parallel/cache-efficiency measurements.

No privileged cache dropping is attempted: OS page-cache warm/cold effects are
not controlled, so this script does not claim a cold-start benchmark. External
process parallelism is measured with OMP_THREAD_LIMIT=1 so Tesseract's own
thread pool does not confound the comparison.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import resource
import shutil
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


def dir_bytes(path: Path) -> int:
    if not path.exists():
        return 0
    if path.is_file():
        return path.stat().st_size
    return sum(p.stat().st_size for p in path.rglob("*") if p.is_file())


class RssSampler(threading.Thread):
    def __init__(self, interval: float = 0.02):
        super().__init__(daemon=True)
        self.interval = interval
        self.stop_event = threading.Event()
        self.max_rss = 0
        self.parent = __import__("psutil").Process()

    def run(self) -> None:
        while not self.stop_event.is_set():
            total = 0
            try:
                for child in self.parent.children(recursive=True):
                    try:
                        total += child.memory_info().rss
                    except Exception:
                        pass
            except Exception:
                pass
            self.max_rss = max(self.max_rss, total)
            self.stop_event.wait(self.interval)

    def stop(self) -> int:
        self.stop_event.set()
        self.join(timeout=2)
        return self.max_rss


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean")
    ap.add_argument("--prefix", default=None)
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    work = Path(args.work)
    prefix = Path(args.prefix) if args.prefix else work / "py"
    sys.path.insert(0, str(prefix))
    import psutil
    import brotli
    import zstandard as zstd

    results = work / "results"
    results.mkdir(parents=True, exist_ok=True)
    fixtures = json.loads((work / "fixtures/scan-fixtures.json").read_text(encoding="utf-8"))
    tessdata = prefix / "tesseract_bin/data/share/tessdata"
    tesseract = prefix / "tesseract_bin/data/bin/tesseract"
    os.chmod(tesseract, 0o755)
    env = dict(os.environ, TESSDATA_PREFIX=str(tessdata), OMP_THREAD_LIMIT="1")
    tasks = []
    for _ in range(3):
        for page in fixtures["pages"]:
            tasks.append((Path(page["png"]), page["phrase"]))

    def ocr(task: tuple[Path, str]) -> bool:
        png, expected = task
        proc = subprocess.run(
            [str(tesseract), str(png), "stdout", "-l", "eng", "--psm", "6"],
            text=True, capture_output=True, timeout=60, env=env,
        )
        return proc.returncode == 0 and expected in proc.stdout

    batches = []
    for workers in (1, 2, 4):
        before = resource.getrusage(resource.RUSAGE_CHILDREN)
        sampler = RssSampler()
        sampler.start()
        t0 = time.perf_counter()
        with ThreadPoolExecutor(max_workers=workers) as pool:
            hits = list(pool.map(ocr, tasks))
        wall = time.perf_counter() - t0
        max_rss = sampler.stop()
        after = resource.getrusage(resource.RUSAGE_CHILDREN)
        batches.append({
            "workers": workers,
            "tasks": len(tasks),
            "wallSeconds": round(wall, 3),
            "cpuUserSeconds": round(after.ru_utime - before.ru_utime, 3),
            "cpuSystemSeconds": round(after.ru_stime - before.ru_stime, 3),
            "maxChildRssMiB": round(max_rss / 1048576, 1),
            "outputHits": sum(hits),
            "expectedHits": len(tasks),
        })
    baseline = batches[0]["wallSeconds"]
    for b in batches:
        b["speedupVsSequential"] = round(baseline / b["wallSeconds"], 3) if b["wallSeconds"] else None
        cpu_total = b["cpuUserSeconds"] + b["cpuSystemSeconds"]
        b["cpuSecondsPerWallSecond"] = round(cpu_total / b["wallSeconds"], 3) if b["wallSeconds"] else None

    lines = []
    for i in range(18000):
        lines.append(f"ARENA W14 line {i:06d} " + hashlib.sha256(str(i).encode()).hexdigest()[:24] + "\n")
    payload = "".join(lines).encode("ascii")
    compression = {"originalBytes": len(payload)}
    t0 = time.perf_counter()
    zbytes = zstd.ZstdCompressor(level=3).compress(payload)
    zseconds = time.perf_counter() - t0
    t0 = time.perf_counter()
    zcheck = zstd.ZstdDecompressor().decompress(zbytes) == payload
    zdecseconds = time.perf_counter() - t0
    compression["zstandard"] = {"level": 3, "bytes": len(zbytes), "ratio": round(len(zbytes) / len(payload), 4), "compressSeconds": round(zseconds, 3), "decompressSeconds": round(zdecseconds, 3), "roundTripOk": zcheck}
    t0 = time.perf_counter()
    bbytes = brotli.compress(payload, quality=5)
    bseconds = time.perf_counter() - t0
    t0 = time.perf_counter()
    bcheck = brotli.decompress(bbytes) == payload
    bdecseconds = time.perf_counter() - t0
    compression["brotli"] = {"quality": 5, "bytes": len(bbytes), "ratio": round(len(bbytes) / len(payload), 4), "compressSeconds": round(bseconds, 3), "decompressSeconds": round(bdecseconds, 3), "roundTripOk": bcheck}

    sizes = {}
    for name in ("wheels", "tarballs", "py", "npm", "npm7", "fixtures", "djvu-render", "results"):
        sizes[name] = {"bytes": dir_bytes(work / name), "mib": round(dir_bytes(work / name) / 1048576, 1)}
    disk = shutil.disk_usage(work)
    receipt = {
        "schemaVersion": "2026-12-13-w14-resource-parallel-1",
        "agent": "Линза-13",
        "host": {
            "logicalCpus": psutil.cpu_count(logical=True),
            "physicalCpus": psutil.cpu_count(logical=False),
            "totalMemoryMiB": round(psutil.virtual_memory().total / 1048576, 1),
            "availableMemoryMiB": round(psutil.virtual_memory().available / 1048576, 1),
            "workspaceDiskTotalGiB": round(disk.total / 1073741824, 1),
            "workspaceDiskFreeGiB": round(disk.free / 1073741824, 1),
        },
        "tesseractParallel": batches,
        "compression": compression,
        "cleanPrefixSizes": sizes,
        "limits": "Bounded synthetic pages and deterministic text payload; OS page-cache warm/cold not controlled, no drop_caches or privileged tuning, no sustained load test, /tmp artifacts are non-durable. Installing every wheel costs more than a task-specific prefix.",
    }
    out = Path(args.out) if args.out else results / "resource-parallel.json"
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"receipt": str(out), "batches": batches, "logicalCpus": receipt["host"]["logicalCpus"]}, ensure_ascii=False))
    return 0 if all(b["outputHits"] == b["expectedHits"] for b in batches) else 2


if __name__ == "__main__":
    raise SystemExit(main())
