"""Focused local regression controls; not an integration certification."""
import base64
import hashlib
import importlib.util
import json
import pathlib
import tempfile
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[3]

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

manager = load('manager', 'scripts/arena-runtime-manager/arena_runtime_manager.py')
probe = load('probe', 'scripts/arena-runtime-manager/source_probe.py')
catalog = load('catalog', 'scripts/arena-runtime-manager/build_catalog.py')

class RemediationTests(unittest.TestCase):
    def test_prefix_fresh_existing_and_symlink(self):
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            existing = root / 'existing'; existing.mkdir()
            sentinel = existing / 'sentinel'; sentinel.write_text('keep')
            (root / 'link').symlink_to(existing, target_is_directory=True)
            (root / 'dangling').symlink_to(root / 'missing', target_is_directory=True)
            for p in (existing, root / 'link' / 'new', root / 'dangling' / 'new'):
                with self.subTest(p=p), self.assertRaises(RuntimeError):
                    manager.fresh_private_dir(p)
            self.assertEqual(sentinel.read_text(), 'keep')
            new = manager.fresh_private_dir(root / 'new')
            self.assertTrue((new / 'tmp').is_dir())

    def test_initial_http_rejected(self):
        catalog.assert_allowed('https://api.github.com/example')
        with self.assertRaises(ValueError):
            catalog.assert_allowed('http://api.github.com/example')
        with self.assertRaises(ValueError):
            catalog.assert_allowed('https://unapproved.invalid/example')

    def test_git_blob_each_observation(self):
        content = b'known artifact'
        sha = hashlib.sha256(content).hexdigest()
        entry = {'id':'test', 'url':'https://api.github.com/test', 'method':'GET',
                 'decodeGitBlob':True, 'repeatGet':2, 'expectedSha256':sha, 'expectedSize':len(content)}
        def fake(url, method, accept, body, headers, verbose):
            body.write_text(json.dumps({'content':base64.b64encode(content).decode()}))
            return {'http':{'http_code':'200'}, 'headers':{}, 'curlExitCode':0,
                    'bodySha256':hashlib.sha256(body.read_bytes()).hexdigest(), 'redirectHost':None, 'tls':{}}
        probe.ALLOWED_HOSTS.add('api.github.com')
        with tempfile.TemporaryDirectory() as d, patch.object(probe, 'one_curl', fake):
            self.assertEqual(probe.probe_entry(entry, pathlib.Path(d), 1)['status'], 'VERIFIED_SESSION_SPECIFIC')
            entry['expectedSize'] += 1
            self.assertEqual(probe.probe_entry(entry, pathlib.Path(d), 1)['status'], 'BLOCKED')
            entry['expectedSize'] -= 1; entry['expectedSha256'] = '0'*64
            self.assertEqual(probe.probe_entry(entry, pathlib.Path(d), 1)['status'], 'BLOCKED')

if __name__ == '__main__':
    unittest.main()

class WebkitTests(unittest.TestCase):
    def test_reinstall_rejects_symlink_before_material_access(self):
        import subprocess
        script = ROOT / 'verification/arena-webkit-original-2026-12-13/reinstall.sh'
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            material = root / 'material'; material.mkdir()
            real = root / 'real'; real.mkdir()
            sentinel = real / 'sentinel'; sentinel.write_text('preserve')
            link = root / 'alias'; link.symlink_to(real, target_is_directory=True)
            for target in (link, link / 'new'):
                p = subprocess.run(['bash', str(script), '--material', str(material), '--target', str(target)], capture_output=True, text=True)
                self.assertNotEqual(p.returncode, 0)
                self.assertIn('refusing symlink component', p.stderr)
                self.assertEqual(sentinel.read_text(), 'preserve')
            # Valid new target reaches pin verification, without creating target.
            target = root / 'new'
            p = subprocess.run(['bash', str(script), '--material', str(material), '--target', str(target)], capture_output=True, text=True)
            self.assertNotEqual(p.returncode, 0)
            self.assertIn('sha256sum', p.stderr)
            self.assertFalse(target.exists())

    def test_sandbox_marker_passed_through_clearenv(self):
        import os, subprocess
        script = ROOT / 'verification/arena-webkit-original-2026-12-13/sandbox-run.sh'
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            install = root / 'install'; binary = install / 'libs/usr/bin/bwrap'; binary.parent.mkdir(parents=True)
            binary.write_text('#!/bin/sh\nprintf "%s\\n" "$@"\n'); binary.chmod(0o755)
            material = root / 'material'; material.mkdir()
            env = dict(os.environ, ARENA_HOST_MARKER='/tmp/unique-host-marker', ARENA_INTERNAL_MARKER='/tmp/unique-internal-marker')
            p = subprocess.run(['bash', str(script), '--install', str(install), '--material', str(material), '--', 'true'], capture_output=True, text=True, env=env)
            self.assertEqual(p.returncode, 0, p.stderr)
            args = p.stdout.splitlines()
            for key in ('ARENA_HOST_MARKER', 'ARENA_INTERNAL_MARKER'):
                i = args.index(key); self.assertEqual(args[i-1], '--setenv'); self.assertEqual(args[i+1], env[key])
            self.assertIn('--clearenv', args)

class RecoverySafetyTests(unittest.TestCase):
    def test_existing_prefix_preserved_and_fresh_starts_without_network(self):
        module = load('recovery_safety', 'verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py')
        def configure(prefix):
            module.PREFIX = prefix
            module.RESULTS = prefix / 'results'
            module.WHEELHOUSE = prefix / 'wheelhouse'
            module.NPM_TARBALLS = prefix / 'npm-tarballs'
            module.OFFLINE_NPM = prefix / 'offline-npm'
            module.UV_PREFIX = prefix / 'uv'
            module.UV_TARGET = prefix / 'uv-offline-target'
            module.W13_PY = prefix / 'site-packages-w13'
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            existing = root / 'existing'; existing.mkdir()
            sentinel = existing / 'sentinel'; sentinel.write_text('preserve')
            configure(existing)
            with patch.object(module, 'run', side_effect=AssertionError('network must not run')):
                with self.assertRaises(FileExistsError): module.main()
            self.assertEqual(sentinel.read_text(), 'preserve')
            link = root / 'alias'; link.symlink_to(existing, target_is_directory=True)
            configure(link / 'new')
            with self.assertRaises(OSError): module.main()
            self.assertEqual(sentinel.read_text(), 'preserve')
            fresh = root / 'fresh'; configure(fresh)
            with patch.object(module, 'run', side_effect=RuntimeError('stopped before network')):
                with self.assertRaisesRegex(RuntimeError, 'stopped before network'): module.main()
            self.assertTrue((fresh / 'wheelhouse').is_dir())
