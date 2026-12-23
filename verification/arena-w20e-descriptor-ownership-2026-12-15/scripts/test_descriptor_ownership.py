#!/usr/bin/env python3
"""W20E regression: a closed reservation fd must not be closed twice.

A test atexit callback is registered BEFORE reserve_output. If a stale
cleanup callback is registered later, LIFO order makes it run first and close a
reused numeric fd; the test callback then observes EBADF. The new design has
one live descriptor owner and no atexit cleanup callback.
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
import atexit, importlib.util, json, os, sys
from pathlib import Path
module = Path(sys.argv[1])
out = Path(sys.argv[2])
result = Path(sys.argv[3])
unrelated = Path(sys.argv[4])
mode = sys.argv[5]
spec = importlib.util.spec_from_file_location("w20e_fd_probe", str(module))
mod = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = mod
spec.loader.exec_module(mod)
status = {}
result_fd = None
holder = [None]

def at_exit():
    try:
        os.write(holder[0], b"ALIVE\n")
        status["unrelatedAtExit"] = "ALIVE"
    except OSError as exc:
        status["unrelatedAtExit"] = "EBADF:" + type(exc).__name__
    if result_fd is not None:
        os.write(result_fd, json.dumps(status).encode("utf-8") + b"\n")

atexit.register(at_exit)
reserved = mod.reserve_output(str(out))
temp_fd = mod._RESERVED_FDS[str(reserved)]
status["reservationPathExistsBeforeWrite"] = out.exists()
if mode == "success":
    mod.write_receipt_safely({"status": "VERIFIED_SESSION_SPECIFIC", "marker": "w20e-owner"}, reserved)
elif mode == "refusal":
    out.touch()
    try:
        mod.write_receipt_safely({"status": "MUST_NOT_WRITE"}, reserved)
        status["writeRefused"] = False
    except SystemExit:
        status["writeRefused"] = True
try:
    os.fstat(temp_fd)
    status["tempFdClosed"] = False
except OSError:
    status["tempFdClosed"] = True
new_fd = os.open(unrelated, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
if new_fd != temp_fd:
    os.dup2(new_fd, temp_fd)
    os.close(new_fd)
    new_fd = temp_fd
holder[0] = new_fd
result_fd = os.open(result, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
status["forcedFdReuse"] = new_fd == temp_fd
status["reusedFd"] = new_fd
status["tempFd"] = temp_fd
sys.exit(0)
'''


class DescriptorOwnershipRegression(unittest.TestCase):
    def probe(self, mode: str, tmp: Path):
        out = tmp / "cold-start-receipt.json"
        result = tmp / "fd-result.json"
        unrelated = tmp / "unrelated.bin"
        completed = subprocess.run(
            [sys.executable, "-c", PROBE, str(COLD_START), str(out), str(result), str(unrelated), mode],
            cwd=str(ROOT), text=True, capture_output=True, timeout=60,
        )
        self.assertEqual(completed.returncode, 0, completed.stderr)
        self.assertTrue(result.is_file(), completed.stderr)
        status = json.loads(result.read_text(encoding="utf-8").strip().splitlines()[-1])
        return status, out, unrelated

    def test_success_does_not_close_reused_unrelated_fd(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-success-fd-") as td:
            tmp = Path(td)
            status, out, unrelated = self.probe("success", tmp)
            self.assertFalse(status["reservationPathExistsBeforeWrite"])
            self.assertTrue(status["tempFdClosed"])
            self.assertTrue(status["forcedFdReuse"])
            self.assertEqual(status["unrelatedAtExit"], "ALIVE")
            self.assertEqual(unrelated.read_bytes(), b"ALIVE\n")
            self.assertEqual(json.loads(out.read_text(encoding="utf-8"))["marker"], "w20e-owner")

    def test_refusal_does_not_close_reused_unrelated_fd(self):
        with tempfile.TemporaryDirectory(prefix="arena-w20e-refusal-fd-") as td:
            tmp = Path(td)
            status, out, unrelated = self.probe("refusal", tmp)
            self.assertFalse(status["reservationPathExistsBeforeWrite"])
            self.assertTrue(status["writeRefused"])
            self.assertTrue(status["tempFdClosed"])
            self.assertTrue(status["forcedFdReuse"])
            self.assertEqual(status["unrelatedAtExit"], "ALIVE")
            self.assertEqual(unrelated.read_bytes(), b"ALIVE\n")
            self.assertTrue(out.is_file())
            self.assertEqual(out.stat().st_size, 0)


if __name__ == "__main__":
    raise SystemExit(unittest.main(verbosity=2))
