#!/usr/bin/env python3
"""Focused regressions for Runtime Manager transport and browser-smoke gates."""
import contextlib
import hashlib
import io
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import arena_runtime_manager as manager  # noqa: E402
import source_probe  # noqa: E402


class SourceProbeReceiptTests(unittest.TestCase):
    """Run the real probe against offline curl responses, including repeats."""

    def check_get(self, payloads, *, size, digest_bytes, blob=False, method="GET", stale=None):
        replies = iter(payloads)
        entry = {
            "id": "fixture", "url": "https://fixture.invalid/object",
            "method": method, "repeatGet": len(payloads), "decodeGitBlob": blob,
            "expectedSize": size, "expectedSha256": hashlib.sha256(digest_bytes).hexdigest(),
        }

        def respond(cmd, **kwargs):
            payload, http_code, exit_code = next(replies)
            if payload is not None:
                pathlib.Path(cmd[cmd.index("-o") + 1]).write_bytes(payload)
            return subprocess.CompletedProcess(cmd, exit_code, f"http_code={http_code}\n", "")

        with tempfile.TemporaryDirectory() as work, \
                mock.patch.object(source_probe, "ALLOWED_HOSTS", {"fixture.invalid"}), \
                mock.patch.object(source_probe.subprocess, "run", side_effect=respond) as run:
            previous = pathlib.Path(work) / "probe-0-0.body"
            if stale is not None:
                previous.write_bytes(stale)
            result = source_probe.probe_entry(entry, pathlib.Path(work), 0)
            if stale is not None:
                self.assertEqual(previous.read_bytes(), stale)
            self.assertEqual(run.call_count, len(payloads))
            return result

    def test_repeated_blob_requires_two_matching_successful_responses(self):
        # The envelope formatting may differ. The decoded object must match.
        first = (b'{"content":"YWJj"}', 200, 0)
        second = (b'{ "content": "YWJj" }', 200, 0)
        good = self.check_get([first, second], size=3, digest_bytes=b"abc", blob=True)
        self.assertEqual(good["status"], "VERIFIED_SESSION_SPECIFIC")
        self.assertEqual(good["semanticPayloadBytes"], [3, 3])
        for bad in ((b'{"content":"eHl6"}', 200, 0), (b'{"content":"!!!"}', 200, 0),
                    (second[0], 500, 0), (second[0], 200, 7)):
            for replies in ([first, bad], [bad, first]):
                with self.subTest(replies=replies):
                    result = self.check_get(replies, size=3, digest_bytes=b"abc", blob=True)
                    self.assertEqual(result["status"], "BLOCKED")

    def test_zero_is_an_explicit_size_even_when_digest_matches(self):
        for blob, data in ((False, b"abc"), (True, b'{"content":"YWJj"}')):
            with self.subTest(blob=blob):
                result = self.check_get([(data, 200, 0)], size=0, digest_bytes=b"abc", blob=blob)
                self.assertEqual(result["status"], "BLOCKED")
                self.assertFalse(result["allSemanticSizeOk"])
        optional = self.check_get([(b"abc", 200, 0)], size=None, digest_bytes=b"abc")
        self.assertEqual(optional["status"], "VERIFIED_SESSION_SPECIFIC")

    def test_reused_work_directory_cannot_supply_a_missing_response(self):
        for blob, stale in ((False, b"abc"), (True, b'{"content":"YWJj"}')):
            with self.subTest(blob=blob):
                result = self.check_get([(None, 200, 0)], size=3, digest_bytes=b"abc",
                                        blob=blob, stale=stale)
                self.assertEqual(result["status"], "BLOCKED")

    def test_empty_capture_is_distinct_from_missing_capture_and_head(self):
        empty = self.check_get([(b"", 200, 0)], size=0, digest_bytes=b"")
        self.assertEqual(empty["status"], "VERIFIED_SESSION_SPECIFIC")
        self.assertEqual(empty["sha256"], hashlib.sha256(b"").hexdigest())
        absent = self.check_get([(None, 200, 0)], size=0, digest_bytes=b"")
        self.assertEqual(absent["status"], "BLOCKED")
        self.assertIsNone(absent["sha256"])
        head = self.check_get([(b"", 200, 0)], size=0, digest_bytes=b"", method="HEAD")
        self.assertEqual(head["status"], "PARTIAL")
        self.assertIsNone(head["sha256"])


class RuntimeManagerTransportTests(unittest.TestCase):
    def test_explicit_empty_webkit_path_clears_stale_environment_override(self):
        with mock.patch.dict(manager.os.environ, {"ARENA_WEBKIT_INSTALL": "/stale/webkit"}):
            self.assertEqual(manager.selected_webkit_install(None), "/stale/webkit")
            self.assertEqual(manager.selected_webkit_install(""), "")
            self.assertEqual(manager.selected_webkit_install("/explicit/webkit"), "/explicit/webkit")

    def test_download_policy_blocks_http_and_unapproved_hosts_without_invoking_curl(self):
        with tempfile.TemporaryDirectory(prefix="arena-download-policy-") as td:
            dest = pathlib.Path(td) / "artifact.tgz"
            with mock.patch.object(manager, "run") as run:
                http = manager.safe_download("http://registry.npmjs.org/pkg.tgz", dest, {"registry.npmjs.org"})
                unapproved = manager.safe_download("https://example.invalid/pkg.tgz", dest, {"registry.npmjs.org"})
            self.assertEqual(http["failureClass"], "URL_POLICY_BLOCKED")
            self.assertEqual(unapproved["failureClass"], "HOST_NOT_APPROVED")
            run.assert_not_called()
            self.assertFalse(dest.exists())

    def test_download_default_environment_drops_host_curl_proxy_ca_and_loader_settings(self):
        with tempfile.TemporaryDirectory(prefix="arena-download-env-") as td:
            dest = pathlib.Path(td) / "artifact.tgz"

            def fake_run(cmd, **kwargs):
                self.assertEqual(cmd[1], "--disable")
                self.assertEqual(kwargs["env"], {
                    "PATH": manager.SYSTEM_PATH, "HOME": "/nonexistent", "TMPDIR": "/tmp",
                    "LANG": "C.UTF-8", "LC_ALL": "C.UTF-8", "TZ": "UTC",
                })
                return {
                    "exitCode": 22, "timedOut": False, "stderrHead": "HTTP error",
                    "stdoutHead": "http_code=503\nssl_verify_result=0\nnum_redirects=0\nscheme=HTTPS",
                }

            hostile = {
                "PATH": "/tmp/attacker-bin", "HOME": "/tmp/attacker-home",
                "HTTPS_PROXY": "http://proxy.invalid", "CURL_HOME": "/tmp/curlrc",
                "CURL_CA_BUNDLE": "/tmp/ca.pem", "SSL_CERT_FILE": "/tmp/ca.pem",
                "LD_PRELOAD": "/tmp/evil.so", "NODE_OPTIONS": "--require=/tmp/evil.js",
            }
            with mock.patch.dict(manager.os.environ, hostile, clear=False):
                with mock.patch.object(manager, "run", side_effect=fake_run):
                    result = manager.safe_download("https://registry.npmjs.org/pkg.tgz", dest, {"registry.npmjs.org"})
            self.assertEqual(result["failureClass"], "HTTP_STATUS_ERROR")
            self.assertFalse(dest.exists())

    def test_download_policy_rejects_credentials_and_nondefault_https_ports(self):
        with tempfile.TemporaryDirectory(prefix="arena-download-url-policy-") as td:
            dest = pathlib.Path(td) / "artifact.tgz"
            with mock.patch.object(manager, "run") as run:
                credentialed = manager.safe_download(
                    "https://user:pass@registry.npmjs.org/pkg.tgz", dest, {"registry.npmjs.org"}
                )
                nondefault_port = manager.safe_download(
                    "https://registry.npmjs.org:8443/pkg.tgz", dest, {"registry.npmjs.org"}
                )
            self.assertEqual(credentialed["failureClass"], "URL_POLICY_BLOCKED")
            self.assertEqual(nondefault_port["failureClass"], "URL_POLICY_BLOCKED")
            run.assert_not_called()
            self.assertFalse(dest.exists())

    def test_successful_download_requires_exact_https_200_and_replaces_atomically(self):
        with tempfile.TemporaryDirectory(prefix="arena-download-ok-") as td:
            dest = pathlib.Path(td) / "artifact.tgz"

            def fake_run(cmd, **kwargs):
                tmp = pathlib.Path(cmd[cmd.index("-o") + 1])
                tmp.write_bytes(b"verified-artifact")
                self.assertNotIn("-L", cmd)
                self.assertEqual(cmd[1], "--disable", "curlrc must not be allowed to alter transfer policy")
                self.assertIn("--max-redirs", cmd)
                self.assertEqual(kwargs["env"]["PATH"], manager.SYSTEM_PATH)
                self.assertEqual(kwargs["env"]["HOME"], "/run-owned/home")
                self.assertEqual(kwargs["env"]["TMPDIR"], "/run-owned/tmp")
                self.assertEqual(set(kwargs["env"]), {"PATH", "HOME", "TMPDIR", "LANG", "LC_ALL", "TZ"})
                self.assertEqual(
                    cmd[cmd.index("-w") + 1],
                    "\n".join([
                        "http_code=%{http_code}",
                        "ssl_verify_result=%{ssl_verify_result}",
                        "num_redirects=%{num_redirects}",
                        "scheme=%{scheme}",
                    ]) + "\n",
                )
                return {
                    "exitCode": 0,
                    "timedOut": False,
                    "stderrHead": "",
                    "stdoutHead": "http_code=200\nssl_verify_result=0\nnum_redirects=0\nscheme=HTTPS",
                }

            transfer_env = {
                "PATH": "/tmp/attacker-bin", "HOME": "/run-owned/home", "TMPDIR": "/run-owned/tmp",
                "HTTPS_PROXY": "http://proxy.invalid", "CURL_HOME": "/tmp/curlrc",
                "CURL_CA_BUNDLE": "/tmp/ca.pem", "LD_PRELOAD": "/tmp/evil.so",
            }
            with mock.patch.object(manager, "run", side_effect=fake_run):
                result = manager.safe_download("https://registry.npmjs.org/pkg.tgz", dest, {"registry.npmjs.org"}, transfer_env)
            self.assertEqual(result["status"], "DOWNLOADED")
            self.assertEqual(dest.read_bytes(), b"verified-artifact")
            self.assertEqual(result["transport"]["scheme"], "HTTPS")

    def test_redirect_is_blocked_and_temp_download_is_removed(self):
        with tempfile.TemporaryDirectory(prefix="arena-download-redirect-") as td:
            dest = pathlib.Path(td) / "artifact.tgz"

            def fake_run(cmd, **kwargs):
                pathlib.Path(cmd[cmd.index("-o") + 1]).write_bytes(b"redirect-body")
                return {
                    "exitCode": 0,
                    "timedOut": False,
                    "stderrHead": "",
                    "stdoutHead": "http_code=302\nssl_verify_result=0\nnum_redirects=0\nscheme=HTTPS",
                }

            with mock.patch.object(manager, "run", side_effect=fake_run):
                result = manager.safe_download("https://registry.npmjs.org/pkg.tgz", dest, {"registry.npmjs.org"})
            self.assertEqual(result["status"], "BLOCKED")
            self.assertEqual(result["failureClass"], "REDIRECT_NOT_FOLLOWED")
            self.assertFalse(dest.exists())
            self.assertFalse(list(pathlib.Path(td).glob(".download-*")))

    def test_download_failure_classes_keep_tls_egress_http_and_timeout_distinct(self):
        self.assertEqual(manager.classify_download_failure({"stderrHead": "SSL certificate problem"}, {"ssl_verify_result": "60", "http_code": "000"}), "TLS_OR_CA_ERROR")
        self.assertEqual(manager.classify_download_failure({"stderrHead": "Could not resolve host"}, {"http_code": "000"}), "EGRESS_OR_CONNECTIVITY_ERROR")
        self.assertEqual(manager.classify_download_failure({"stderrHead": ""}, {"http_code": "503"}), "HTTP_STATUS_ERROR")
        self.assertEqual(manager.classify_download_failure({"stderrHead": "", "timedOut": True}, {"http_code": "000"}), "NETWORK_TIMEOUT")

    def test_run_preserves_partial_output_and_classifies_timeout_and_oserror(self):
        timeout = subprocess.TimeoutExpired(["fake-command"], 1, output=b"partial stdout", stderr=b"partial stderr")

        class TimeoutProcess:
            pid = 12345
            returncode = -15
            stdout = None
            stderr = None
            calls = 0

            def communicate(self, timeout=None):
                self.calls += 1
                if self.calls == 1:
                    raise timeout_error
                return "partial stdout", "partial stderr"

            def wait(self, timeout=None): return self.returncode
            def kill(self): self.returncode = -9

        timeout_error = timeout
        process = TimeoutProcess()
        with mock.patch.object(manager.subprocess, "Popen", return_value=process):
            with mock.patch.object(manager, "_signal_process_tree") as signal_tree:
                result = manager.run(["fake-command"], timeout=1)
        self.assertEqual(result["exitCode"], 124)
        self.assertTrue(result["timedOut"])
        self.assertEqual(result["stdoutHead"], "partial stdout")
        self.assertEqual(result["stderrHead"], "partial stderr")
        self.assertIn("timeout", result["error"])
        signal_tree.assert_called_once()

        with mock.patch.object(manager.subprocess, "Popen", side_effect=FileNotFoundError("no fake-command")):
            missing = manager.run(["fake-command"])
        self.assertEqual(missing["exitCode"], 127)
        self.assertFalse(missing["timedOut"])
        self.assertIn("FileNotFoundError", missing["error"])

    def test_run_timeout_escalates_without_posix_signal_constants_on_other_platforms(self):
        class TimeoutProcess:
            pid = 12345
            returncode = None
            stdout = None
            stderr = None
            calls = 0
            terminated = False
            killed = False

            def communicate(self, timeout=None):
                self.calls += 1
                if self.calls <= 2:
                    raise subprocess.TimeoutExpired(
                        ["fake-command"], timeout, output=b"partial stdout", stderr=b"partial stderr"
                    )
                self.returncode = -9
                return "partial stdout", "partial stderr"

            def terminate(self):
                self.terminated = True

            def kill(self):
                self.killed = True
                self.returncode = -9

            def wait(self, timeout=None):
                return self.returncode

        class NonPosixSignals:
            SIGTERM = manager.signal.SIGTERM

        process = TimeoutProcess()
        with mock.patch.object(manager.os, "name", "nt"):
            with mock.patch.object(manager, "signal", NonPosixSignals):
                with mock.patch.object(manager.subprocess, "Popen", return_value=process) as popen:
                    result = manager.run(["fake-command"], timeout=1)
        self.assertFalse(popen.call_args.kwargs["start_new_session"])
        self.assertTrue(process.terminated)
        self.assertTrue(process.killed)
        self.assertEqual(result["exitCode"], 124)
        self.assertTrue(result["timedOut"])

    @unittest.skipUnless(sys.platform.startswith("linux"), "process-group timeout test needs Linux")
    def test_run_timeout_kills_process_group_descendants(self):
        with tempfile.TemporaryDirectory(prefix="arena-run-process-group-") as td:
            marker = pathlib.Path(td) / "child-finished"
            child = (
                "import pathlib,signal,time; "
                "signal.signal(signal.SIGTERM, signal.SIG_IGN); "
                f"time.sleep(1.5); pathlib.Path({str(marker)!r}).write_text('escaped')"
            )
            parent = (
                "import pathlib,signal,subprocess,sys,time; "
                f"child=subprocess.Popen([sys.executable,'-c',{child!r}]); "
                "signal.signal(signal.SIGTERM, signal.SIG_IGN); "
                "print(child.pid, flush=True); time.sleep(10)"
            )
            result = manager.run([sys.executable, "-c", parent], timeout=0.2)
            self.assertTrue(result["timedOut"])
            self.assertEqual(result["exitCode"], 124)
            self.assertFalse(marker.exists(), "descendant escaped Runtime Manager timeout cleanup")

    def test_aggregate_smoke_children_use_private_minimal_environment(self):
        with tempfile.TemporaryDirectory(prefix="arena-runtime-smoke-env-") as td:
            root = pathlib.Path(td)
            prefix = root / "prefix"
            prefix.mkdir()
            work = root / "work"
            results = root / "results"
            args = manager.argparse.Namespace(
                prefix=str(prefix), results_dir=str(results), work=str(work), webkit_install="",
            )
            calls = []

            def fake_run(command, **kwargs):
                child_env = kwargs["env"]
                self.assertEqual(child_env["PATH"], manager.SYSTEM_PATH)
                self.assertEqual(child_env["HOME"], str(work / "home"))
                self.assertEqual(child_env["TMPDIR"], str(work / "tmp"))
                self.assertEqual(child_env["PYTHONPATH"], str(prefix / "site-packages"))
                self.assertEqual(child_env["NODE_PATH"], str(prefix / "node_modules"))
                self.assertEqual(child_env["PIP_CONFIG_FILE"], os.devnull)
                self.assertEqual(set(child_env), {
                    "PATH", "HOME", "TMPDIR", "LANG", "LC_ALL", "TZ", "PYTHONPATH",
                    "PYTHONNOUSERSITE", "PIP_CONFIG_FILE", "NODE_PATH",
                })
                out = pathlib.Path(command[command.index("--out") + 1])
                out.write_text(json.dumps({"status": "VERIFIED_SESSION_SPECIFIC"}), encoding="utf-8")
                calls.append(command[1])
                return {"exitCode": 0, "timedOut": False, "error": None, "stdoutHead": "", "stderrHead": ""}

            hostile = {
                "PATH": "/tmp/attacker-bin", "HOME": "/tmp/attacker-home",
                "NODE_OPTIONS": "--require=/tmp/pwn.js", "LD_PRELOAD": "/tmp/pwn.so",
                "PYTHONHOME": "/tmp/python-pwn", "PIP_REQUIREMENT": "/tmp/evil.txt",
                "HTTPS_PROXY": "http://proxy.invalid", "CURL_HOME": "/tmp/curlrc",
            }
            with mock.patch.dict(manager.os.environ, hostile, clear=False):
                with mock.patch.object(manager, "run", side_effect=fake_run):
                    with contextlib.redirect_stdout(io.StringIO()):
                        code = manager.cmd_smoke(args)
            self.assertEqual(code, 0)
            self.assertEqual(len(calls), 5)
            self.assertTrue((results / "runtime-smoke.json").is_file())

    def test_browser_smoke_never_installs_and_requires_a_real_runner_receipt(self):
        with tempfile.TemporaryDirectory(prefix="arena-browser-smoke-manager-") as td:
            root = pathlib.Path(td)
            work = root / "work"
            results = root / "results"
            args = manager.argparse.Namespace(
                engines=["chromium"], prefix="/nonexistent/chromium", webkit_install="",
                config=manager.ROOT / "verification/arena-capability-expansion-2026-12-13/browser-config.json",
                catalog=manager.TOOLS / "runtime-catalog.json", work=str(work),
                results_dir=str(results), out=None, timeout=10,
            )

            def fake_run(command, **kwargs):
                self.assertEqual(command[0], "node")
                self.assertIn("browser_capability_test.cjs", command[1])
                self.assertEqual(kwargs["env"]["PATH"], manager.SYSTEM_PATH)
                self.assertEqual(kwargs["env"]["LANG"], "C.UTF-8")
                self.assertEqual(kwargs["env"]["LC_ALL"], "C.UTF-8")
                self.assertNotIn("NODE_OPTIONS", kwargs["env"])
                self.assertNotIn("LD_PRELOAD", kwargs["env"])
                self.assertNotIn("npm", command)
                self.assertNotIn("install", command)
                self.assertNotIn("playwright install", " ".join(command))
                return {"exitCode": 1, "timedOut": False, "error": None, "stdoutHead": "", "stderrHead": ""}

            with mock.patch.dict(manager.os.environ, {
                "PATH": "/tmp/attacker-bin", "LANG": "xx_YY", "LC_ALL": "evil",
                "NODE_OPTIONS": "--require=/tmp/pwn.js", "LD_PRELOAD": "/tmp/pwn.so",
            }, clear=False):
                with mock.patch.object(manager, "run", side_effect=fake_run):
                    with contextlib.redirect_stdout(io.StringIO()) as summary, \
                            mock.patch.object(manager.os, "open", wraps=os.open) as opened:
                        code = manager.cmd_browser_smoke(args)
            receipt_path = results / "browser-capability.json"
            self.assertEqual(code, 1)
            receipt = json.loads(receipt_path.read_text(encoding="utf-8"))
            self.assertEqual(receipt["status"], "BLOCKED")
            self.assertFalse(receipt["ok"])
            self.assertEqual(receipt["failureClass"], "BROWSER_SMOKE_DID_NOT_WRITE_RECEIPT")
            writes = [call.args for call in opened.call_args_list
                      if call.args[0] == receipt_path and call.args[1] & os.O_CREAT]
            self.assertEqual(len(writes), 1)
            self.assertTrue(writes[0][1] & os.O_EXCL)
            self.assertEqual(writes[0][2], 0o600)
            output = json.loads(summary.getvalue())
            self.assertFalse(output["ok"])
            if os.name == "nt":
                # Windows mode bits cannot attest a private ACL. A successful
                # write alone must not grant a trusted read on this platform.
                self.assertIn("not a private single-link regular file", output["receiptReadError"])
                with self.assertRaisesRegex(RuntimeError, "not a private single-link regular file"):
                    manager.read_private_json(receipt_path)
            else:
                self.assertEqual(receipt_path.stat().st_mode & 0o077, 0)
                self.assertEqual(manager.read_private_json(receipt_path), receipt)
                self.assertNotIn("receiptReadError", output)
            self.assertTrue((work / "home").is_dir())
            self.assertTrue((work / "tmp").is_dir())
            self.assertTrue((work / ".arena-browser-work-owner").is_file())
            self.assertTrue((results / ".arena-browser-results-owner").is_file())

    def test_browser_smoke_rejects_untrusted_success_and_reports_why(self):
        with tempfile.TemporaryDirectory() as td:
            root = pathlib.Path(td)
            results = root / "results"
            args = manager.argparse.Namespace(
                engines=["chromium"], prefix=None, webkit_install="", config=root / "config.json",
                catalog=manager.TOOLS / "runtime-catalog.json", work=str(root / "work"),
                results_dir=str(results), out=None, timeout=10,
            )

            def runner(command, **kwargs):
                path = pathlib.Path(command[command.index("--out") + 1])
                path.write_text('{"status":"VERIFIED_SESSION_SPECIFIC","ok":true}', encoding="utf-8")
                path.chmod(0o644)
                return {"exitCode": 0}

            with mock.patch.object(manager, "run", side_effect=runner), \
                    contextlib.redirect_stdout(io.StringIO()) as summary:
                self.assertEqual(manager.cmd_browser_smoke(args), 1)
            output = json.loads(summary.getvalue())
            self.assertFalse(output["ok"])
            self.assertEqual(output["status"], "BLOCKED")
            self.assertEqual(output["runnerExitCode"], 0)
            self.assertIn("not a private single-link regular file", output["receiptReadError"])

    def test_browser_smoke_handles_a_non_object_receipt_as_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            root = pathlib.Path(td)
            args = manager.argparse.Namespace(
                engines=["chromium"], prefix=None, webkit_install="", config=root / "config.json",
                catalog=manager.TOOLS / "runtime-catalog.json", work=str(root / "work"),
                results_dir=str(root / "results"), out=None, timeout=10,
            )
            with mock.patch.object(manager, "run", return_value={"exitCode": 0}), \
                    mock.patch.object(manager, "read_private_json", return_value=[]), \
                    contextlib.redirect_stdout(io.StringIO()) as summary:
                self.assertEqual(manager.cmd_browser_smoke(args), 1)
            output = json.loads(summary.getvalue())
            self.assertEqual(output["status"], "BLOCKED")
            self.assertIn("must be a JSON object", output["receiptReadError"])

    def test_browser_smoke_rejects_repository_output_paths_before_directory_creation(self):
        with tempfile.TemporaryDirectory(prefix="arena-browser-smoke-path-guard-") as td:
            repo = pathlib.Path(td) / "repo"
            repo.mkdir()
            work = repo / "work"
            results = repo / "results"
            args = manager.argparse.Namespace(
                engines=["chromium"], prefix=None, webkit_install="", config=repo / "config.json",
                catalog=repo / "catalog.json", work=str(work), results_dir=str(results),
                out=str(results / "browser-capability.json"), timeout=10,
            )
            with mock.patch.object(manager, "ROOT", repo):
                with self.assertRaisesRegex(SystemExit, "must be outside the repository"):
                    manager.cmd_browser_smoke(args)
            self.assertFalse(work.exists())
            self.assertFalse(results.exists())

    def test_runtime_prefix_inside_repo_is_refused_before_creation(self):
        with tempfile.TemporaryDirectory(prefix="arena-runtime-prefix-guard-") as td:
            repo = pathlib.Path(td) / "repo"
            repo.mkdir()
            candidate = repo / "runtime"
            with mock.patch.object(manager, "ROOT", repo):
                with self.assertRaisesRegex(RuntimeError, "outside the repository"):
                    manager.fresh_private_dir(candidate)
            self.assertFalse(candidate.exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
