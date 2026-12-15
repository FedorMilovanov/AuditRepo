#!/usr/bin/env python3
"""Controlled workload replay, not a live-agent or prompt comparison.

Each arm runs the same fixed workload.  Labels are experimental identifiers,
not prompts executed by an agent. Results never overwrite historical receipts.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w19_common import ROOT, now

SOURCES = ["references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md", "README.md"]


def run_arm(sources: list[str], repeat: int = 3) -> dict:
    runs = []
    for _ in range(repeat):
        started = time.monotonic()
        tasks, subprocesses = [], 0
        with tempfile.TemporaryDirectory(prefix="arena-w19-controlled-") as td:
            for i, source in enumerate(sources):
                p = ROOT / source
                digest = subprocess.run(["sha256sum", str(p)], check=True, capture_output=True, text=True).stdout.split()[0]
                subprocesses += 1
                expected = hashlib.sha256(p.read_bytes()).hexdigest()
                if digest != expected:
                    raise RuntimeError(f"hash mismatch: {source}")
                receipt = Path(td) / f"{i}.json"
                receipt.write_text(json.dumps({"source": source, "sha256": digest}))
                if json.loads(receipt.read_text()) != {"source": source, "sha256": expected}:
                    raise RuntimeError(f"receipt mismatch: {source}")
                tasks.append({"source": source, "sha256": digest})
        runs.append({"completedTasks": len(tasks), "tasks": tasks,
                     "subprocessCommands": subprocesses, "agentToolCalls": None,
                     "elapsedSeconds": round(time.monotonic() - started, 6)})
    return {"runs": runs, "medianElapsedSeconds": statistics.median(r["elapsedSeconds"] for r in runs)}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', required=True, help='new JSON file outside repository')
    args = parser.parse_args()
    out = Path(args.out)
    if out.resolve().is_relative_to(ROOT.resolve()):
        parser.error('output must be outside the repository')
    # Reserve before doing work and never overwrite an existing receipt.
    with out.open('x', encoding='utf-8') as f:
        arms = {name: run_arm(SOURCES) for name in ('control_a', 'control_b')}
        identities = [[(x['source'], x['sha256']) for x in run['tasks']]
                      for arm in arms.values() for run in arm['runs']]
        equal_work = all(x == identities[0] for x in identities)
        receipt = {'schemaVersion': 'w19-controlled-workload-2', 'status': 'PARTIAL',
                   'generatedAt': now(), 'kind': 'synthetic_workload_not_live_agent',
                   'equalWork': equal_work, 'arms': arms,
                   'limits': 'Identical scripted filesystem tasks; no prompt is executed, no live agent/tool calls observed, no causal or speedup claim.'}
        json.dump(receipt, f, ensure_ascii=False, indent=2); f.write('\n')
    print(json.dumps({'status': receipt['status'], 'equalWork': equal_work, 'out': str(out)}))
    return 0 if equal_work else 1

if __name__ == '__main__':
    raise SystemExit(main())
