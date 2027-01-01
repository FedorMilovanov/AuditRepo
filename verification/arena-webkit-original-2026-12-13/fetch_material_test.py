#!/usr/bin/env python3
"""Offline tests for safe staging and immutable archive assembly."""
import hashlib
import importlib.util
import json
import pathlib
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).with_name("fetch-material-from-github.py")
spec = importlib.util.spec_from_file_location("fetch_material_from_github", SCRIPT)
fetcher = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(fetcher)


class FetchMaterialTests(unittest.TestCase):
    def test_output_must_be_fresh_outside_the_repository(self):
        inside = fetcher.REPO_ROOT / "verification" / "arena-webkit-original-2026-12-13" / "must-not-be-created"
        with self.assertRaisesRegex(RuntimeError, "outside the repository"):
            fetcher.validate_fresh_output(inside)
        with tempfile.TemporaryDirectory(prefix="arena-fetch-output-") as td:
            existing = pathlib.Path(td) / "exists"
            existing.mkdir()
            with self.assertRaisesRegex(RuntimeError, "fresh and nonexistent"):
                fetcher.validate_fresh_output(existing)
            link = pathlib.Path(td) / "link"
            link.symlink_to(pathlib.Path(td), target_is_directory=True)
            with self.assertRaisesRegex(RuntimeError, "symlink component"):
                fetcher.validate_fresh_output(link / "new-material")

    def test_archive_assembly_checks_chunk_and_final_pins_before_marker(self):
        archive_bytes = b"pinned test archive bytes"
        chunk = b"pinned test archive bytes"
        expected_sha = hashlib.sha256(archive_bytes).hexdigest()
        old_sources = fetcher.SOURCES
        fetcher.SOURCES = {
            "test-runtime.zip": {
                "ref": "test-immutable-ref",
                "prefix": "test/",
                "sums": "SHA256SUMS",
                "manifest": "MANIFEST.txt",
                "chunks": ["archive.part-000"],
                "finalSha256": expected_sha,
                "finalBytes": len(archive_bytes),
            },
        }
        data = {
            ("test-runtime.zip", "SHA256SUMS"): f"{hashlib.sha256(chunk).hexdigest()}  archive.part-000\n".encode(),
            ("test-runtime.zip", "MANIFEST.txt"): b"test manifest\n",
            ("test-runtime.zip", "archive.part-000"): chunk,
        }
        try:
            with tempfile.TemporaryDirectory(prefix="arena-fetch-stage-") as td:
                stage = pathlib.Path(td)
                summary = fetcher.assemble(data, stage)
                self.assertEqual(summary["test-runtime.zip"]["sha256"], expected_sha)
                self.assertEqual((stage / "test-runtime.zip").read_bytes(), archive_bytes)
                marker = json.loads((stage / ".arena-webkit-material-ready.json").read_text())
                self.assertEqual(marker["status"], "VERIFIED_SESSION_SPECIFIC")
                self.assertEqual(marker["sourceHost"], "api.github.com")

            bad_data = dict(data)
            bad_data[("test-runtime.zip", "archive.part-000")] = b"tampered"
            with tempfile.TemporaryDirectory(prefix="arena-fetch-bad-stage-") as td:
                with self.assertRaisesRegex(RuntimeError, "chunk checksum mismatch"):
                    fetcher.assemble(bad_data, pathlib.Path(td))
        finally:
            fetcher.SOURCES = old_sources


if __name__ == "__main__":
    unittest.main(verbosity=2)
