#!/usr/bin/env python3
"""W20D regression: atexit cleanup must delete only its reserved object.

All probes run in disposable subprocesses so that the real atexit callback is
exercised on a normal interpreter exit. No repository or user file is touched.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
COLD_START = ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py"

PROBE = r'''
import importlib.util, json, os, sys
from pathlib import Path
module = Path(sys.argv[1])
out = Path(sys.argv[2])
sentinel = Path(sys.argv[3])
mode = sys.argv[4]
spec = importlib.util.spec_from_file_location("w20d_cold_start_probe", str(module))
mod = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = mod
spec.loader.exec_module(mod)
reserved = mod.reserve_output(str(out))
reserved_stat = os.fstat(mod._RESERVED_FDS[str(reserved)])
observation = {"mode": mode, "reservedInode": reserved_stat.st_ino, "reservedDevice": reserved_stat.st_dev}
moved = out.with_name(out.name + ".moved")
if mode == "replace_empty":
    os.rename(out, moved)
    out.touch()
elif mode == "replace_symlink":
    os.rename(out, moved)
    os.symlink(sentinel, out)
elif mode == "success":
    mod.write_receipt_safely({"status": "VERIFIED_SESSION_SPECIFIC", "marker": "w20d-cleanup"}, reserved)
elif mode == "write_replacement":
    os.rename(out, moved)
    out.touch()
    try:
        mod.write_receipt_safely({"status": "MUST_NOT_WRITE"}, reserved)
        print(json.dumps({"unexpected": "write_receipt_safely accepted replacement"}))
        sys.exit(9)
    except SystemExit:
        pass
print(json.dumps(observation))
sys.exit(0)
'''


class CleanupIdentityRegression(unittest.TestCase):
    def probe(self, mode: str, tmp: Path) -> tuple[subprocess.CompletedProcess, dict, Path, Path]:
        out = tmp / "cold-start-receipt.json"
        sentinel = tmp / "sentinel.bin"
        sentinel.write_bytes(b"w20d-untouched-sentinel\n")
        result = subprocess.run(
            [sys.executable, "-c", PROBE, str(COLD_START), str(out), str(sentinel), mode],
            cwd=str(ROOT), text=True, capture_output=True, timeout=60,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        observation = json.loads(result.stdout.strip().splitlines()[-1])
        return result, observation, out, sentinel

    def test_cleanup_source_binds_descriptor_identity(self):
        source = COLD_START.read_text(encoding="utf-8")
        self.assertIn("fstat = os.fstat(descriptor)", source)
        self.assertIn("lstat = os.lstat(p)", source)
        self.assertIn("fstat.st_dev == lstat.st_dev", source)
        self.assertIn("fstat.st_ino == lstat.st_ino", source)
        self.assertIn("if same_object:", source)
        self.assertNotIn("p.is_file() and not p.is_symlink() and p.stat().st_size == 0", source)

    def test_empty_replacement_is_not_deleted(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20d-empty-replacement-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("replace_empty", tmp)
            moved = out.with_name(out.name + ".moved")
            self.assertTrue(out.is_file(), "cleanup deleted the replacement file")
            self.assertFalse(out.is_symlink())
            self.assertEqual(out.stat().st_size, 0)
            self.assertNotEqual(out.stat().st_ino, observation["reservedInode"])
            self.assertTrue(moved.is_file(), "original reserved object was lost")
            self.assertEqual(moved.stat().st_ino, observation["reservedInode"])
            self.assertEqual(sentinel.read_bytes(), b"w20d-untouched-sentinel\n")

    def test_symlink_replacement_is_not_deleted(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20d-symlink-replacement-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("replace_symlink", tmp)
            moved = out.with_name(out.name + ".moved")
            self.assertTrue(out.is_symlink(), "cleanup followed/removed a foreign symlink")
            self.assertEqual(out.read_bytes(), b"w20d-untouched-sentinel\n")
            self.assertEqual(sentinel.read_bytes(), b"w20d-untouched-sentinel\n")
            self.assertTrue(moved.is_file())
            self.assertEqual(moved.stat().st_ino, observation["reservedInode"])

    def test_ordinary_cleanup_still_removes_reserved_empty_file(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20d-ordinary-cleanup-") as td:
            tmp = Path(td)
            _, _, out, sentinel = self.probe("ordinary", tmp)
            self.assertFalse(out.exists(), "ordinary cleanup no longer removes its own empty reservation")
            self.assertFalse(out.with_name(out.name + ".moved").exists())
            self.assertTrue(tmp.is_dir())
            self.assertEqual(sentinel.read_bytes(), b"w20d-untouched-sentinel\n")

    def test_successful_receipt_is_preserved(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20d-success-") as td:
            tmp = Path(td)
            _, _, out, sentinel = self.probe("success", tmp)
            self.assertTrue(out.is_file())
            self.assertEqual(json.loads(out.read_text(encoding="utf-8"))["marker"], "w20d-cleanup")
            self.assertGreater(out.stat().st_size, 0)
            self.assertEqual(sentinel.read_bytes(), b"w20d-untouched-sentinel\n")

    def test_write_refuses_replacement_without_deleting_it(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20d-write-replacement-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("write_replacement", tmp)
            moved = out.with_name(out.name + ".moved")
            self.assertTrue(out.is_file(), "replacement was deleted after a refused write")
            self.assertEqual(out.stat().st_size, 0)
            self.assertNotEqual(out.stat().st_ino, observation["reservedInode"])
            self.assertTrue(moved.is_file())
            self.assertEqual(moved.stat().st_ino, observation["reservedInode"])
            self.assertEqual(sentinel.read_bytes(), b"w20d-untouched-sentinel\n")


if __name__ == "__main__":
    raise SystemExit(unittest.main(verbosity=2))
