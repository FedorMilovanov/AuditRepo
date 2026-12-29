#!/usr/bin/env python3
"""Adversarial regression tests for the browser evidence package verifier.

Run from the repository root with:
  python3 verification/arena-main-reconciliation-2026-12-01/tests/test_verify_integrity.py

The tests use disposable roots and do not alter the packaged evidence files or
its SHA256SUMS inventory.
"""
from __future__ import annotations

import contextlib
import hashlib
import importlib.util
import io
import os
import pathlib
import sys
import tempfile
import unittest

# Importing the verifier must not emit bytecode into its evidence-package root.
sys.dont_write_bytecode = True

REPO_ROOT = pathlib.Path(__file__).resolve().parents[3]
VERIFIER_PATH = (
    REPO_ROOT
    / "verification/arena-browser-competency-gate-2026-12-01/verify_integrity.py"
)
SPEC = importlib.util.spec_from_file_location("arena_evidence_verify_integrity", VERIFIER_PATH)
assert SPEC is not None and SPEC.loader is not None
verifier = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(verifier)


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


class EvidenceIntegrityVerifierTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory(prefix="arena-integrity-test-")
        self.root = pathlib.Path(self.temp.name) / "package"
        self.root.mkdir()

    def tearDown(self) -> None:
        self.temp.cleanup()

    def write_file(self, relative: str, data: bytes) -> pathlib.Path:
        path = self.root.joinpath(*pathlib.PurePosixPath(relative).parts)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return path

    def write_manifest(self, entries: list[tuple[str, str]]) -> pathlib.Path:
        manifest = self.root / "SHA256SUMS"
        manifest.write_text(
            "".join(f"{sha}  {name}\n" for sha, name in entries),
            encoding="utf-8",
        )
        return manifest

    def add_evidence(self, relative: str, data: bytes = b"evidence\n") -> pathlib.Path:
        path = self.write_file(relative, data)
        self.write_manifest([(digest(data), relative)])
        return path

    def test_loading_verifier_does_not_pollute_packaged_evidence_inventory(self) -> None:
        self.assertFalse((VERIFIER_PATH.parent / "__pycache__").exists())

    def test_valid_nested_inventory_passes(self) -> None:
        first = b"first receipt\n"
        second = b"second receipt\n"
        self.write_file("README.md", first)
        self.write_file("results/run/receipt.json", second)
        self.write_manifest([
            (digest(first), "README.md"),
            (digest(second), "results/run/receipt.json"),
        ])
        count, errors = verifier.verify(self.root)
        self.assertEqual(count, 2)
        self.assertEqual(errors, [])

    def test_modified_bytes_are_reported_as_a_hash_mismatch(self) -> None:
        path = self.add_evidence("receipt.json", b"original")
        path.write_bytes(b"changed")
        count, errors = verifier.verify(self.root)
        self.assertEqual(count, 1)
        self.assertEqual(len(errors), 1)
        self.assertIn("SHA-256 mismatch: receipt.json", errors[0])

    def test_missing_listed_file_is_reported(self) -> None:
        self.add_evidence("receipt.json")
        (self.root / "receipt.json").unlink()
        count, errors = verifier.verify(self.root)
        self.assertEqual(count, 1)
        self.assertIn("listed file is missing: receipt.json", errors)

    def test_unlisted_regular_file_is_reported(self) -> None:
        self.add_evidence("receipt.json")
        (self.root / "extra.txt").write_text("not inventoried\n", encoding="utf-8")
        count, errors = verifier.verify(self.root)
        self.assertEqual(count, 1)
        self.assertIn("unlisted package file: extra.txt", errors)

    def test_duplicate_manifest_path_is_rejected(self) -> None:
        data = b"receipt"
        self.write_file("receipt.json", data)
        self.write_manifest([
            (digest(data), "receipt.json"),
            (digest(data), "receipt.json"),
        ])
        with self.assertRaisesRegex(ValueError, "duplicate checksum path"):
            verifier.verify(self.root)

    def test_duplicate_normalized_alias_is_rejected(self) -> None:
        data = b"receipt"
        self.write_file("receipt.json", data)
        self.write_manifest([
            (digest(data), "receipt.json"),
            (digest(data), "./receipt.json"),
        ])
        with self.assertRaisesRegex(ValueError, "duplicate checksum path"):
            verifier.verify(self.root)

    def test_unsafe_noncanonical_and_traversal_paths_are_rejected(self) -> None:
        for name in ("../outside", "/absolute", "a\\b", ".", "./", "dir/../file", "dir//file", "dir/./file"):
            with self.subTest(name=name):
                line = f"{'0' * 64}  {name}\n"
                (self.root / "SHA256SUMS").write_text(line, encoding="utf-8")
                with self.assertRaises(ValueError):
                    verifier.verify(self.root)

    def test_malformed_digest_or_manifest_line_is_rejected(self) -> None:
        for line in (f"{'A' * 64}  receipt.json\n", "not-a-digest  receipt.json\n", "# comment\n"):
            with self.subTest(line=line):
                (self.root / "SHA256SUMS").write_text(line, encoding="utf-8")
                with self.assertRaisesRegex(ValueError, "expected"):
                    verifier.verify(self.root)

    def test_reserved_manifest_and_verifier_names_cannot_be_listed(self) -> None:
        for name in ("SHA256SUMS", "verify_integrity.py"):
            with self.subTest(name=name):
                (self.root / "SHA256SUMS").write_text(
                    f"{'0' * 64}  {name}\n", encoding="utf-8"
                )
                with self.assertRaisesRegex(ValueError, "reserved"):
                    verifier.verify(self.root)

    def test_empty_manifest_is_rejected(self) -> None:
        (self.root / "SHA256SUMS").write_text("", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "manifest is empty"):
            verifier.verify(self.root)

    def test_missing_manifest_is_rejected(self) -> None:
        with self.assertRaisesRegex(ValueError, "checksum manifest is missing"):
            verifier.verify(self.root)

    def test_manifest_symlink_is_rejected(self) -> None:
        outside = pathlib.Path(self.temp.name) / "outside-sums"
        outside.write_text(f"{'0' * 64}  receipt.json\n", encoding="utf-8")
        (self.root / "SHA256SUMS").symlink_to(outside)
        with self.assertRaisesRegex(ValueError, "regular non-symlink"):
            verifier.verify(self.root)

    def test_evidence_file_symlink_is_rejected(self) -> None:
        outside = pathlib.Path(self.temp.name) / "outside-receipt"
        outside.write_bytes(b"receipt")
        (self.root / "receipt.json").symlink_to(outside)
        self.write_manifest([(digest(b"receipt"), "receipt.json")])
        with self.assertRaisesRegex(ValueError, "symlink or non-regular file"):
            verifier.verify(self.root)

    def test_evidence_directory_symlink_is_rejected(self) -> None:
        outside = pathlib.Path(self.temp.name) / "outside-dir"
        outside.mkdir()
        (outside / "receipt.json").write_bytes(b"receipt")
        (self.root / "linked-results").symlink_to(outside, target_is_directory=True)
        self.write_manifest([(digest(b"receipt"), "linked-results/receipt.json")])
        with self.assertRaisesRegex(ValueError, "symlink or non-directory"):
            verifier.verify(self.root)

    def test_symlinked_package_root_is_rejected(self) -> None:
        self.add_evidence("receipt.json")
        alias = pathlib.Path(self.temp.name) / "package-link"
        alias.symlink_to(self.root, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "symlink path component"):
            verifier.verify(alias)

    @unittest.skipUnless(hasattr(os, "mkfifo"), "FIFO creation is unavailable")
    def test_fifo_evidence_entry_is_rejected(self) -> None:
        self.add_evidence("receipt.json")
        os.mkfifo(self.root / "unexpected.fifo")
        with self.assertRaisesRegex(ValueError, "non-regular file"):
            verifier.verify(self.root)

    def test_non_directory_package_root_is_rejected(self) -> None:
        path = pathlib.Path(self.temp.name) / "ordinary-file"
        path.write_text("not a directory", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "package root must be a real directory"):
            verifier.verify(path)

    def test_missing_package_root_is_rejected(self) -> None:
        missing = pathlib.Path(self.temp.name) / "missing"
        with self.assertRaisesRegex(ValueError, "package root does not exist"):
            verifier.verify(missing)

    def test_cli_success_returns_zero_and_names_the_inventory_count(self) -> None:
        self.add_evidence("receipt.json")
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            result = verifier.main(["--root", str(self.root)])
        self.assertEqual(result, 0)
        self.assertIn("PACKAGE INTEGRITY: PASS (1 evidence files", output.getvalue())

    def test_cli_inventory_failure_returns_nonzero(self) -> None:
        self.add_evidence("receipt.json")
        (self.root / "unlisted.txt").write_text("extra", encoding="utf-8")
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            result = verifier.main(["--root", str(self.root)])
        self.assertEqual(result, 1)
        self.assertIn("PACKAGE INTEGRITY: FAIL", output.getvalue())
        self.assertIn("unlisted package file: unlisted.txt", output.getvalue())


if __name__ == "__main__":
    unittest.main(verbosity=2)
