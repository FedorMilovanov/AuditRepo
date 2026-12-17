#!/usr/bin/env python3
"""Positive/negative regression coverage for the W21 closure planner."""
import copy
import contextlib
import io
import json
import pathlib
import sys
import tempfile
import tarfile
import io
import unittest
from unittest import mock

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import dependency_lock as lock  # noqa: E402
import arena_runtime_manager as manager  # noqa: E402

CATALOG = json.loads((HERE / "runtime-catalog.json").read_text())


class ClosurePlannerTests(unittest.TestCase):
    def test_real_catalog_ocr_and_documents_close(self):
        roots = CATALOG["dependencyClosureLock"]
        ids = roots["npm"]["profileArtifactRoots"]["ocr"] + roots["pypi"]["profileArtifactRoots"]["documents"]
        plan = lock.plan_dependency_closure(CATALOG, ids)
        self.assertGreaterEqual(len(plan["npm"]["packages"]), 14)
        self.assertGreaterEqual(len(plan["pypi"]["packages"]), 12)
        self.assertTrue(all(x["expectedSha256"] and x["expectedBytes"] > 0 for x in plan["npm"]["packages"].values()))
        self.assertTrue(all(x["expectedSha256"] and x["expectedBytes"] > 0 for x in plan["pypi"]["packages"].values()))

    def test_physical_npm_inventory_rejects_top_scoped_nested_extras_and_accepts_baseline(self):
        with tempfile.TemporaryDirectory(prefix="w21-tree-inventory-") as td:
            prefix = pathlib.Path(td)
            root = prefix / "node_modules"
            pkg = root / "auditroot"
            pkg.mkdir(parents=True)
            (pkg / "package.json").write_text(json.dumps({"name": "auditroot", "version": "1.0.0"}))
            scoped = root / "@scope" / "named"
            scoped.mkdir(parents=True)
            (scoped / "package.json").write_text(json.dumps({"name": "@scope/named", "version": "2.0.0"}))
            nested = pkg / "node_modules" / "nested"
            nested.mkdir(parents=True)
            (nested / "package.json").write_text(json.dumps({"name": "nested", "version": "3.0.0"}))
            (root / ".bin").mkdir()
            expected = {"node_modules/auditroot", "node_modules/@scope/named", "node_modules/auditroot/node_modules/nested"}
            self.assertEqual(manager.discover_npm_package_paths(prefix), expected)
            for extra_path, name in ((root / "auditextra", "auditextra"), (root / "@scope" / "extra", "@scope/extra"), (pkg / "node_modules" / "extra", "extra")):
                extra_path.mkdir(parents=True)
                (extra_path / "package.json").write_text(json.dumps({"name": name, "version": "1.0.0"}))
                with self.assertRaisesRegex(RuntimeError, "physical npm tree mismatch"):
                    manager.compare_installed_closure({"npm": {"packages": {k: {} for k in expected}}, "pypi": {"packages": {}}}, prefix)
                (extra_path / "package.json").unlink();extra_path.rmdir()
            missing_manifest = nested / "package.json"
            missing_manifest.unlink()
            with self.assertRaisesRegex(RuntimeError, "manifest"):
                manager.discover_npm_package_paths(prefix)
            missing_manifest.write_text(json.dumps({"name": "nested", "version": "3.0.0"}))
            self.assertEqual(manager.discover_npm_package_paths(prefix), expected)

    def test_npm_package_symlink_rejected_by_physical_inventory(self):
        with tempfile.TemporaryDirectory(prefix="w21-tree-symlink-") as td:
            prefix = pathlib.Path(td);root=prefix/"node_modules";root.mkdir()
            outside=prefix/"outside";outside.mkdir();(outside/"package.json").write_text('{"name":"outside","version":"1"}')
            (root/"linked").symlink_to(outside, target_is_directory=True)
            with self.assertRaisesRegex(RuntimeError, "not a real npm directory"):
                manager.discover_npm_package_paths(prefix)

    def test_npm_scope_nested_modules_and_manifest_symlinks_rejected(self):
        with tempfile.TemporaryDirectory(prefix="w21-tree-symlink-matrix-") as td:
            prefix=pathlib.Path(td);root=prefix/"node_modules";root.mkdir()
            target=prefix/"target";target.mkdir();(target/"package.json").write_text('{"name":"target","version":"1"}')
            scope=root/"@scope";scope.symlink_to(target,target_is_directory=True)
            with self.assertRaisesRegex(RuntimeError,"not a real npm directory"):
                manager.discover_npm_package_paths(prefix)
            scope.unlink()
            pkg=root/"pkg";pkg.mkdir();(pkg/"package.json").write_text('{"name":"pkg","version":"1"}')
            nested_target=prefix/"nested-target";nested_target.mkdir()
            (pkg/"node_modules").symlink_to(nested_target,target_is_directory=True)
            with self.assertRaisesRegex(RuntimeError,"not a real npm directory"):
                manager.discover_npm_package_paths(prefix)
            (pkg/"node_modules").unlink()
            (pkg/"package.json").unlink();(pkg/"package.json").symlink_to(target/"package.json")
            with self.assertRaisesRegex(RuntimeError,"manifest"):
                manager.discover_npm_package_paths(prefix)

    def test_safe_installer_environment_drops_host_startup_and_requirements(self):
        with tempfile.TemporaryDirectory(prefix="w21-safe-env-") as td:
            prefix = pathlib.Path(td)
            env = manager.safe_installer_environment(prefix)
            forbidden = {"NODE_OPTIONS", "npm_config_cache", "PIP_REQUIREMENT", "PYTHONHOME", "PYTHONPATH", "PYTHONSTARTUP", "PYTHONUSERBASE"}
            self.assertTrue(forbidden.isdisjoint(env))
            self.assertEqual(pathlib.Path(env["HOME"]), prefix / "installer-home")
            self.assertEqual(pathlib.Path(env["TMPDIR"]), prefix / "tmp")
            self.assertEqual(env["PIP_CONFIG_FILE"], manager.os.devnull)

    def test_missing_transitive_npm_rejected(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["npm"]["packages"].pop("node_modules/bmp-js")
        with self.assertRaisesRegex(lock.DependencyLockError, "unlocked required npm edge|absent from lock"):
            lock.plan_npm(c, c["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"])

    def test_transitive_digest_is_required(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["npm"]["packages"]["node_modules/bmp-js"].pop("expectedSha256")
        with self.assertRaisesRegex(lock.DependencyLockError, "lacks committed SHA-256/size"):
            lock.plan_npm(c, c["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"])

    def test_transitive_size_is_required(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["npm"]["packages"]["node_modules/bmp-js"]["expectedBytes"] = 0
        with self.assertRaisesRegex(lock.DependencyLockError, "lacks committed SHA-256/size"):
            lock.plan_npm(c, c["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"])

    def test_real_chromium_graph_preserves_nested_playwright_core_versions(self):
        ids = CATALOG["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["chromium"] + CATALOG["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["webkit"]
        plan = lock.plan_npm(CATALOG, ids)
        versions = {path: node["version"] for path, node in plan["packages"].items() if path.endswith("playwright-core")}
        self.assertEqual(versions["node_modules/playwright-core"], "1.65.2")
        self.assertEqual(versions["node_modules/playwright/node_modules/playwright-core"], "1.64.1")

    def test_optional_npm_dependency_for_other_platform_is_explicit_skip(self):
        c = copy.deepcopy(CATALOG)
        closure = c["dependencyClosureLock"]["npm"]
        root_path = "node_modules/tesseract.js"
        optional_path = "node_modules/@esbuild/win32-x64"
        closure["packages"][root_path]["optionalDependencies"] = {"@esbuild/win32-x64": "0.25.0"}
        closure["packages"][optional_path] = {
            "version": "0.25.0",
            "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.25.0.tgz",
            "integrity": "sha512-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==",
            "expectedSha256": "a" * 64,
            "expectedBytes": 12345,
            "os": ["win32"],
            "cpu": ["x64"],
        }
        plan = lock.plan_npm(c, closure["profileArtifactRoots"]["ocr"])
        self.assertNotIn(optional_path, plan["selectedPaths"])
        self.assertNotIn(optional_path, plan["downloadPaths"])
        self.assertNotIn(optional_path, plan["packages"])
        self.assertTrue(any(x["path"] == optional_path and "exclude" in x["reason"] for x in plan["optionalPlatformSkips"]))

    def test_missing_ordinary_optional_npm_node_fails_closed(self):
        c = copy.deepcopy(CATALOG)
        closure = c["dependencyClosureLock"]["npm"]
        root_path = "node_modules/tesseract.js"
        closure["packages"][root_path]["optionalDependencies"] = {"@esbuild/linux-x64": "0.25.0"}
        # The edge names an ordinary optional dependency but the lock has no
        # corresponding package record or platform metadata proving a skip.
        with self.assertRaisesRegex(lock.DependencyLockError, "unlocked optional npm edge"):
            lock.plan_npm(c, closure["profileArtifactRoots"]["ocr"])

    def test_platform_incompatible_package_is_not_skipped_when_required_edge_reaches_it(self):
        c = copy.deepcopy(CATALOG)
        closure = c["dependencyClosureLock"]["npm"]
        root_path = "node_modules/tesseract.js"
        optional_path = "node_modules/@esbuild/win32-x64"
        closure["packages"][root_path]["optionalDependencies"] = {"@esbuild/win32-x64": "0.25.0"}
        closure["packages"][root_path]["dependencies"] = {"@esbuild/win32-x64": "0.25.0"}
        closure["packages"][optional_path] = {
            "version": "0.25.0", "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.25.0.tgz",
            "integrity": "sha512-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==",
            "expectedSha256": "a" * 64, "expectedBytes": 12345, "os": ["win32"], "cpu": ["x64"],
        }
        with self.assertRaisesRegex(lock.DependencyLockError, "required npm package is incompatible"):
            lock.plan_npm(c, closure["profileArtifactRoots"]["ocr"])

    def test_npm_target_platform_is_fail_closed(self):
        with mock.patch.object(lock.platform, "system", return_value="Darwin"):
            with self.assertRaisesRegex(lock.DependencyLockError, "npm lock target unsupported"):
                lock.plan_npm(CATALOG, CATALOG["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"])

    def test_install_lock_uses_only_local_verified_sources_and_fresh_offline_cache(self):
        ids = CATALOG["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"]
        plan = lock.plan_npm(CATALOG, ids)
        with tempfile.TemporaryDirectory(prefix="w21-local-lock-test-") as td:
            prefix = pathlib.Path(td)
            plan["localPaths"] = {}
            for path in plan["downloadPaths"]:
                archive = prefix / (path.rsplit("/", 1)[-1] + ".tgz")
                archive.write_bytes(b"fixture")
                plan["localPaths"][path] = archive
            fake_wheel = prefix / "verified-wheel.whl"
            fake_wheel.write_bytes(b"test fixture")
            combined = {"npm": plan, "pypi": {"packages": {"fixture": {"version": "1.0"}}, "localPaths": {"fixture": fake_wheel}}}
            poisoned = {"NODE_OPTIONS": "--require=/tmp/evil.cjs", "npm_config_cache": "/tmp/shared-cache", "PIP_REQUIREMENT": "/tmp/extra.txt", "PYTHONHOME": "/tmp/evil-python", "PYTHONPATH": "/tmp/evil-pythonpath"}
            with mock.patch.object(manager, "run", return_value={"exitCode": 0}) as run_mock:
                manager.install_dependency_closures(combined, prefix, poisoned)
            npm_cmd, npm_kwargs = run_mock.call_args_list[0]
            self.assertEqual(npm_cmd[0][1], "ci")
            self.assertIn("--offline", npm_cmd[0])
            self.assertEqual(npm_kwargs["cwd"], prefix)
            env = npm_kwargs["env"]
            self.assertEqual(env["npm_config_offline"], "true")
            self.assertEqual(pathlib.Path(env["npm_config_cache"]), prefix / "npm-cache")
            for key in poisoned:
                if key == "npm_config_cache":
                    self.assertEqual(pathlib.Path(env[key]), prefix / "npm-cache")
                    self.assertNotEqual(env[key], poisoned[key])
                else:
                    self.assertNotIn(key, env)
            pip_cmd, pip_kwargs = run_mock.call_args_list[1]
            self.assertIn("--isolated", pip_cmd[0])
            self.assertIn("--no-index", pip_cmd[0])
            self.assertIn("--no-deps", pip_cmd[0])
            for key in poisoned:
                self.assertNotIn(key, pip_kwargs["env"])
            self.assertEqual(pip_kwargs["env"]["PIP_CONFIG_FILE"], manager.os.devnull)
            generated = json.loads((prefix / "package-lock.json").read_text())
            for path in plan["downloadPaths"]:
                resolved = generated["packages"][path]["resolved"]
                self.assertEqual(pathlib.Path(__import__("urllib.parse", fromlist=["urlsplit"]).urlsplit(resolved).path).resolve(), plan["localPaths"][path].resolve())

    def test_npm_url_edge_rejected(self):
        c = copy.deepcopy(CATALOG)
        deps = c["dependencyClosureLock"]["npm"]["packages"]["node_modules/tesseract.js"]["dependencies"]
        deps["injected"] = "https://evil.invalid/pkg.tgz"
        with self.assertRaisesRegex(lock.DependencyLockError, "URL/git/file"):
            lock.plan_npm(c, c["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"])

    def test_unmodeled_npm_bundled_dependency_is_rejected(self):
        with tempfile.TemporaryDirectory(prefix="w21-bundle-test-") as td:
            archive_path = pathlib.Path(td) / "fixture.tgz"
            payload = json.dumps({"name": "fixture", "version": "1.0.0", "bundledDependencies": ["hidden"]}).encode()
            with tarfile.open(archive_path, "w:gz") as archive:
                info = tarfile.TarInfo("package/package.json")
                info.size = len(payload)
                archive.addfile(info, io.BytesIO(payload))
            node = {"version": "1.0.0", "integrity": "sha512-" + __import__("base64").b64encode(__import__("hashlib").sha512(archive_path.read_bytes()).digest()).decode(), "dependencies": {}, "optionalDependencies": {}, "peerDependencies": {}, "peerDependenciesMeta": {}}
            with self.assertRaisesRegex(lock.DependencyLockError, "bundled dependencies are not represented"):
                lock.validate_npm_tarball(archive_path, "node_modules/fixture", node)

    def test_npm_peer_conflict_rejected(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["npm"]["packages"]["node_modules/tesseract.js"]["peerDependencies"] = {"bmp-js": ">=99.0.0"}
        with self.assertRaisesRegex(lock.DependencyLockError, "locked npm peer.*violates"):
            lock.plan_npm(c, c["dependencyClosureLock"]["npm"]["profileArtifactRoots"]["ocr"])

    def test_pypi_full_version_marker_mismatch_rejected(self):
        ids = CATALOG["dependencyClosureLock"]["pypi"]["profileArtifactRoots"]["documents"]
        with mock.patch.object(lock.platform, "python_version", return_value="3.11.8"):
            with self.assertRaisesRegex(lock.DependencyLockError, "marker target mismatch|platform target mismatch"):
                lock.plan_pypi(CATALOG, ids)

    def test_pypi_missing_transitive_rejected(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["pypi"]["packages"].pop("defusedxml")
        with self.assertRaisesRegex(lock.DependencyLockError, "unlocked required PyPI edge"):
            lock.plan_pypi(c, c["dependencyClosureLock"]["pypi"]["profileArtifactRoots"]["documents-optional"])

    def test_pypi_version_conflict_rejected(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["pypi"]["packages"]["defusedxml"]["version"] = "99.0"
        with self.assertRaisesRegex(lock.DependencyLockError, "wheel filename identity mismatch"):
            lock.plan_pypi(c, c["dependencyClosureLock"]["pypi"]["profileArtifactRoots"]["documents-optional"])

    def test_pypi_direct_url_metadata_rejected(self):
        c = copy.deepcopy(CATALOG)
        c["dependencyClosureLock"]["pypi"]["packages"]["fpdf2"]["requiresDist"].append("bad @ file:///tmp/bad.whl")
        with self.assertRaisesRegex(lock.DependencyLockError, "direct URL/file"):
            lock.plan_pypi(c, c["dependencyClosureLock"]["pypi"]["profileArtifactRoots"]["documents-optional"])

    def test_non_npm_pypi_direct_artifact_is_not_certified(self):
        with tempfile.TemporaryDirectory(prefix="w21-ecosystem-test-") as td:
            base = pathlib.Path(td)
            c = copy.deepcopy(CATALOG)
            artifact = next(x for x in c["artifacts"] if x["id"] == c["profiles"]["ocr"][0])
            artifact["ecosystem"] = "custom-installer"
            catalog_path = base / "catalog.json"
            catalog_path.write_text(json.dumps(c))
            args = type("Args", (), {"catalog": catalog_path, "profiles": ["ocr"], "prefix": str(base / "prefix"), "out": str(base / "receipt.json")})()
            verified = [{"id": aid, "status": "VERIFIED_SESSION_SPECIFIC", "localVerifiedPath": str(base / "root.tgz")} for aid in c["profiles"]["ocr"]]
            with mock.patch.object(manager, "verify_artifact", side_effect=verified), \
                 mock.patch.object(manager, "install_dependency_closures") as install, \
                 contextlib.redirect_stdout(io.StringIO()):
                rc = manager.cmd_restore(args)
            receipt = json.loads((base / "receipt.json").read_text())
            self.assertEqual(rc, 1)
            self.assertFalse(install.called)
            self.assertEqual(receipt["unsupportedEcosystemArtifacts"], [artifact["id"]])
            self.assertEqual(receipt["status"], "PARTIAL")

    def test_unknown_direct_artifact_is_not_silently_skipped(self):
        with self.assertRaises(lock.DependencyLockError):
            lock.plan_npm(CATALOG, ["does-not-exist"])

    def test_failed_closure_preflight_never_calls_installer(self):
        with tempfile.TemporaryDirectory(prefix="w21-preflight-test-") as td:
            base = pathlib.Path(td)
            catalog_path = base / "catalog.json"
            catalog_path.write_text(json.dumps(CATALOG))
            args = type("Args", (), {"catalog": catalog_path, "profiles": ["ocr"], "prefix": str(base / "prefix"), "out": str(base / "receipt.json")})()
            verified = [{"id": aid, "status": "VERIFIED_SESSION_SPECIFIC", "localVerifiedPath": str(base / "root.tgz")} for aid in CATALOG["profiles"]["ocr"]]
            with mock.patch.object(manager, "verify_artifact", side_effect=verified), \
                 mock.patch.object(manager, "prepare_dependency_closures", side_effect=RuntimeError("hash mismatch")), \
                 mock.patch.object(manager, "install_dependency_closures") as install, \
                 contextlib.redirect_stdout(io.StringIO()):
                rc = manager.cmd_restore(args)
            receipt = json.loads((base / "receipt.json").read_text())
            self.assertEqual(rc, 1)
            self.assertFalse(install.called)
            self.assertEqual(receipt["installCommands"], [])
            self.assertFalse(receipt["installerInvoked"])
            self.assertEqual(receipt["status"], "BLOCKED")


if __name__ == "__main__":
    unittest.main(verbosity=2)
