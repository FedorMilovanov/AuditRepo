#!/usr/bin/env python3
"""Policy regressions: WebKit install must stop before non-API package access."""
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

HERE = pathlib.Path(__file__).resolve().parent


class PlaywrightApiSourceGateTests(unittest.TestCase):
    def test_unpinned_playwright_source_is_blocked_without_network(self):
        run = subprocess.run(
            [sys.executable, str(HERE / 'check-playwright-api-source.py'), '--policy-only'],
            text=True, capture_output=True, timeout=10,
        )
        self.assertEqual(run.returncode, 3, run.stdout + run.stderr)
        self.assertIn('No independently reviewed immutable GitHub Contents API source tree', run.stderr)

    def test_install_driver_checks_policy_before_any_fetch_or_install(self):
        driver = (HERE / 'install-from-github.sh').read_text(encoding='utf-8')
        gate = driver.index('check-playwright-api-source.py" --policy-only')
        fetch = driver.index('python3 "$SCRIPTS/fetch-material-from-github.py"')
        self.assertLess(gate, fetch)
        reinstall = (HERE / 'reinstall.sh').read_text(encoding='utf-8')
        material_gate = reinstall.index('check-playwright-api-source.py" --material')
        target_create = reinstall.index('mkdir -p "$TARGET/browsers/webkit-2388"')
        self.assertLess(material_gate, target_create)
        self.assertNotIn('npm install', reinstall)
        self.assertNotIn('PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD', reinstall)

    def test_source_policy_is_explicitly_blocked_and_has_no_fake_digest(self):
        policy = json.loads((HERE / 'playwright-api-source-policy.json').read_text(encoding='utf-8'))
        self.assertEqual(policy['status'], 'BLOCKED')
        self.assertIsNone(policy['immutableCommit'])
        self.assertTrue(all(item['treeSha256'] is None for item in policy['packages'].values()))
        self.assertFalse(policy['redirectsFollowed'])
        self.assertIn('registry.npmjs.org', policy['blocker'])

    def test_both_install_drivers_block_without_creating_material_or_target(self):
        with tempfile.TemporaryDirectory(prefix='arena-playwright-source-gate-') as td:
            root = pathlib.Path(td)
            material = root / 'material'
            target = root / 'target'
            install = subprocess.run(
                ['bash', str(HERE / 'install-from-github.sh'), '--material', str(material), '--target', str(target)],
                text=True, capture_output=True, timeout=10,
            )
            self.assertEqual(install.returncode, 3, install.stdout + install.stderr)
            self.assertIn('BLOCKED', install.stderr)
            self.assertFalse(material.exists())
            self.assertFalse(target.exists())

            existing_material = root / 'existing-material'
            existing_material.mkdir()
            reinstall_target = root / 'reinstall-target'
            reinstall = subprocess.run(
                ['bash', str(HERE / 'reinstall.sh'), '--material', str(existing_material), '--target', str(reinstall_target)],
                text=True, capture_output=True, timeout=10,
            )
            self.assertEqual(reinstall.returncode, 3, reinstall.stdout + reinstall.stderr)
            self.assertIn('BLOCKED', reinstall.stderr)
            self.assertFalse(reinstall_target.exists())


if __name__ == '__main__':
    unittest.main(verbosity=2)
