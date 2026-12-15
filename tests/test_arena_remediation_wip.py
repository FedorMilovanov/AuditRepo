"""Focused local regression controls; not an integration certification."""
import base64
import hashlib
import importlib.util
import json
import pathlib
import tempfile
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]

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
