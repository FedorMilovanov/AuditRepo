#!/usr/bin/env python3
"""W20D regression, additively corrected by W20E (2026-12-15).

W20E superseded the W20D pathname-cleanup design. A reservation now owns an
unnamed temporary descriptor and creates the receipt atomically with O_EXCL in
a pinned parent directory; no atexit callback and no pathname unlink exist.
These six controls preserve the no-overwrite, replacement and receipt behavior
under the new design. Descriptor-ownership fd-reuse tests live in W20E.
"""
from __future__ import annotations

import json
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
spec = importlib.util.spec_from_file_location("w20e_cold_start_probe", str(module))
mod = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = mod
spec.loader.exec_module(mod)
reserved = mod.reserve_output(str(out))
observation = {"mode": mode, "reservationPathExistsBeforeWrite": out.exists()}
if mode == "replace_empty":
    out.touch()
elif mode == "replace_symlink":
    os.symlink(sentinel, out)
elif mode == "success":
    mod.write_receipt_safely({"status": "VERIFIED_SESSION_SPECIFIC", "marker": "w20e-cleanup"}, reserved)
elif mode == "write_replacement":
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
        sentinel.write_bytes(b"w20e-untouched-sentinel\n")
        result = subprocess.run(
            [sys.executable, "-c", PROBE, str(COLD_START), str(out), str(sentinel), mode],
            cwd=str(ROOT), text=True, capture_output=True, timeout=60,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        observation = json.loads(result.stdout.strip().splitlines()[-1])
        return result, observation, out, sentinel

    def test_source_uses_single_descriptor_owner(self):
        source = COLD_START.read_text(encoding="utf-8")
        self.assertNotIn("atexit.register", source)
        self.assertNotIn("p.unlink", source)
        self.assertIn("_RESERVATIONS", source)
        self.assertIn("close_once", source)
        self.assertIn("os.O_CREAT | os.O_EXCL | _O_NOFOLLOW", source)
        self.assertIn("dir_fd=parent_fd", source)
        self.assertIn("O_DIRECTORY", source)
        self.assertIn("Never unlink by pathname", source)

    def test_empty_replacement_is_not_deleted(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-empty-replacement-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("replace_empty", tmp)
            self.assertFalse(observation["reservationPathExistsBeforeWrite"])
            self.assertTrue(out.is_file(), "a replacement file was deleted")
            self.assertEqual(out.stat().st_size, 0)
            self.assertEqual(sentinel.read_bytes(), b"w20e-untouched-sentinel\n")

    def test_symlink_replacement_is_not_deleted(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-symlink-replacement-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("replace_symlink", tmp)
            self.assertFalse(observation["reservationPathExistsBeforeWrite"])
            self.assertTrue(out.is_symlink(), "a replacement symlink was deleted")
            self.assertEqual(out.read_bytes(), b"w20e-untouched-sentinel\n")
            self.assertEqual(sentinel.read_bytes(), b"w20e-untouched-sentinel\n")

    def test_ordinary_reservation_creates_no_pathname_artifact(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-ordinary-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("ordinary", tmp)
            self.assertFalse(observation["reservationPathExistsBeforeWrite"])
            self.assertFalse(out.exists(), "an unwritten reservation left a pathname artifact")
            self.assertTrue(tmp.is_dir())
            self.assertEqual(sentinel.read_bytes(), b"w20e-untouched-sentinel\n")

    def test_successful_receipt_is_preserved(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-success-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("success", tmp)
            self.assertFalse(observation["reservationPathExistsBeforeWrite"])
            self.assertTrue(out.is_file())
            self.assertEqual(json.loads(out.read_text(encoding="utf-8"))["marker"], "w20e-cleanup")
            self.assertGreater(out.stat().st_size, 0)
            self.assertEqual(sentinel.read_bytes(), b"w20e-untouched-sentinel\n")

    def test_write_refuses_replacement_without_deleting_it(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-write-replacement-") as td:
            tmp = Path(td)
            _, observation, out, sentinel = self.probe("write_replacement", tmp)
            self.assertFalse(observation["reservationPathExistsBeforeWrite"])
            self.assertTrue(out.is_file(), "replacement was deleted after a refused write")
            self.assertEqual(out.stat().st_size, 0)
            self.assertEqual(sentinel.read_bytes(), b"w20e-untouched-sentinel\n")


if __name__ == "__main__":
    raise SystemExit(unittest.main(verbosity=2))
