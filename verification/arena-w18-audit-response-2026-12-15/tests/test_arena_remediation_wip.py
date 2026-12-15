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
    def test_extension_uses_existing_base_and_refuses_existing_or_symlink(self):
        module = load('recovery_safety', 'verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py')
        def configure(prefix):
            module.PREFIX = prefix
            ext = module.EXTENSION = prefix / 'w13-extension'
            module.RESULTS = ext / 'results'
            module.WHEELHOUSE = ext / 'wheelhouse'
            module.NPM_TARBALLS = ext / 'npm-tarballs'
            module.OFFLINE_NPM = ext / 'offline-npm'
            module.UV_PREFIX = ext / 'uv'
            module.UV_TARGET = ext / 'uv-offline-target'
            module.W13_PY = ext / 'site-packages-w13'
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            existing = root / 'existing'; existing.mkdir()
            sentinel = existing / 'sentinel'; sentinel.write_text('preserve')
            ext = existing / 'w13-extension'; ext.mkdir()
            old = ext / 'sentinel'; old.write_text('old')
            configure(existing)
            with patch.object(module, 'run', side_effect=AssertionError('network must not run')):
                with self.assertRaises(FileExistsError): module.main()
            self.assertEqual((sentinel.read_text(), old.read_text()), ('preserve', 'old'))
            link = root / 'alias'; link.symlink_to(existing, target_is_directory=True)
            configure(link)
            with self.assertRaises(OSError): module.main()
            fresh = root / 'base'; fresh.mkdir(); (fresh / 'sentinel').write_text('manager')
            configure(fresh)
            with patch.object(module, 'run', side_effect=RuntimeError('stopped before network')):
                with self.assertRaisesRegex(RuntimeError, 'stopped before network'): module.main()
            self.assertTrue((fresh / 'w13-extension/wheelhouse').is_dir())
            self.assertEqual((fresh / 'sentinel').read_text(), 'manager')

class EvidenceSafetyTests(unittest.TestCase):
    def test_w16_refuses_existing_or_in_tree_receipt(self):
        import subprocess
        script = ROOT / 'verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py'
        historic = ROOT / 'verification/arena-w16-tooling-accessibility-2026-12-14/results/cold-start-restore.json'
        before = hashlib.sha256(historic.read_bytes()).digest()
        with tempfile.TemporaryDirectory() as d:
            existing = pathlib.Path(d) / 'receipt.json'; existing.write_text('sentinel')
            for out in (historic, existing):
                p = subprocess.run(['python3', str(script), '--out', str(out)], text=True, capture_output=True)
                self.assertNotEqual(p.returncode, 0)
            self.assertEqual(existing.read_text(), 'sentinel')
        self.assertEqual(hashlib.sha256(historic.read_bytes()).digest(), before)

    def test_smoke_rejects_stale_receipt_directory_before_commands(self):
        import argparse
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d); prefix = root / 'prefix'; prefix.mkdir()
            results = root / 'results'; results.mkdir()
            for name in manager.EXPECTED_SMOKE_RECEIPTS:
                (results / name).write_text('{"status":"VERIFIED"}')
            args = argparse.Namespace(prefix=str(prefix), results_dir=str(results), work=str(root / 'work'))
            with patch.object(manager, 'run', side_effect=AssertionError('must not run')):
                with self.assertRaises(SystemExit): manager.cmd_smoke(args)
            self.assertEqual(len(list(results.glob('*.json'))), len(manager.EXPECTED_SMOKE_RECEIPTS))

    def test_extension_and_base_node_modules_both_resolve(self):
        import os, subprocess
        with tempfile.TemporaryDirectory() as d:
            base = pathlib.Path(d)
            for directory, name in ((base / 'node_modules', 'basefixture'),
                                    (base / 'w13-extension/node_modules', 'extfixture')):
                package = directory / name; package.mkdir(parents=True)
                (package / 'index.js').write_text('module.exports = '+json.dumps(name))
            env = dict(os.environ, NODE_PATH=f'{base}/w13-extension/node_modules:{base}/node_modules')
            p = subprocess.run(['node', '-e', "console.log(require('basefixture'),require('extfixture'))"], env=env, text=True, capture_output=True)
            self.assertEqual(p.returncode, 0, p.stderr)
            self.assertEqual(p.stdout.strip(), 'basefixture extfixture')

class BaselineControls(unittest.TestCase):
    def test_disk_probe_baseline_vs_fix_in_disposable_fixture(self):
        import ast, subprocess
        rel = 'scripts/arena-runtime-manager/native_build_test.py'
        original = subprocess.check_output(['git', 'show', 'c47bf95:'+rel], cwd=ROOT, text=True)
        current = (ROOT / rel).read_text()
        def exercise(source, directory):
            tree = ast.parse(source)
            loop = next(n for n in ast.walk(tree) if isinstance(n, ast.For)
                        and isinstance(n.target, ast.Tuple)
                        and [getattr(x, 'id', '') for x in n.target.elts] == ['label', 'base'])
            class Redirect(ast.NodeTransformer):
                def visit_Constant(self, node):
                    return ast.copy_location(ast.Constant(str(directory)), node) if node.value == '/tmp' else node
            module = ast.fix_missing_locations(ast.Module(body=[Redirect().visit(loop)], type_ignores=[]))
            sentinel = directory / 'arena-w11-disk-tmp.bin'; sentinel.write_text('keep')
            scope = {'pathlib':pathlib, 'tempfile':tempfile, 'hashlib':hashlib,
                     'work':directory / 'work', 'blob':b'probe', 'results':{}}
            exec(compile(module, '<isolated-disk-probe>', 'exec'), scope)
            return sentinel.exists() and sentinel.read_text() == 'keep'
        with tempfile.TemporaryDirectory() as d:
            baseline = pathlib.Path(d) / 'baseline'; baseline.mkdir()
            fixed = pathlib.Path(d) / 'fixed'; fixed.mkdir()
            self.assertFalse(exercise(original, baseline))
            self.assertTrue(exercise(current, fixed))

    def test_recovery_baseline_attempts_removal_without_deleting(self):
        import subprocess, types
        rel = 'verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py'
        source = subprocess.check_output(['git', 'show', 'c47bf95:'+rel], cwd=ROOT, text=True)
        baseline = types.ModuleType('old_recovery')
        baseline.__file__ = str(ROOT / rel)
        exec(compile(source, baseline.__file__, 'exec'), baseline.__dict__)
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d); victim = root / 'wheelhouse'; victim.mkdir()
            sentinel = victim / 'sentinel'; sentinel.write_text('keep')
            baseline.RESULTS = root / 'results'; baseline.WHEELHOUSE = victim
            baseline.NPM_TARBALLS = root / 'tarballs'; baseline.OFFLINE_NPM = root / 'offline'
            baseline.UV_PREFIX = root / 'uv'; baseline.UV_TARGET = root / 'target'; baseline.W13_PY = root / 'python'
            with patch.object(baseline.shutil, 'rmtree', side_effect=RuntimeError('removal intercepted')) as removal:
                with self.assertRaisesRegex(RuntimeError, 'removal intercepted'): baseline.main()
            removal.assert_called_once_with(victim)
            self.assertEqual(sentinel.read_text(), 'keep')

class AggregationTests(unittest.TestCase):
    def test_expected_checks_schema_and_exact_provenance(self):
        import sys
        directory = ROOT / 'verification/arena-w17-cross-project-access-2026-12-14'
        sys.path.insert(0, str(directory))
        try: summary = load('summary_w17_test', 'verification/arena-w17-cross-project-access-2026-12-14/run_check_summary.py')
        finally: sys.path.pop(0)
        expected = {'first', 'second'}
        good = {'status':'VERIFIED_SESSION_SPECIFIC', 'schemaVersion':'schema',
                'tree':'head', 'checks':{'first':True, 'second':True}}
        self.assertTrue(summary.receipt_checks(good, expected, 'schema', 'tree', 'head'))
        invalid = [dict(good, checks={f'fake{i}':True for i in range(10)}),
                   dict(good, schemaVersion='other'), dict(good, tree='old'),
                   dict(good, checks={'first':True, 'second':False})]
        for receipt in invalid:
            self.assertFalse(summary.receipt_checks(receipt, expected, 'schema', 'tree', 'head'))
        self.assertFalse(summary.receipt_checks(good, expected, 'schema', 'tree', None))

class AdditionalIndependentControls(unittest.TestCase):
    def test_smoke_requires_current_successful_commands_and_receipts(self):
        import argparse
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d); prefix = root / 'prefix'; prefix.mkdir()
            def execute(fail):
                results, work = root / ('results-' + str(fail)), root / ('work-' + str(fail))
                args = argparse.Namespace(prefix=str(prefix), results_dir=str(results), work=str(work))
                def fake(command, **kwargs):
                    output = pathlib.Path(command[command.index('--out') + 1])
                    output.write_text(json.dumps({'status':'VERIFIED_SESSION_SPECIFIC'}))
                    return {'exitCode': 1 if fail and output.name == 'node-stack.json' else 0}
                with patch.object(manager, 'run', side_effect=fake):
                    code = manager.cmd_smoke(args)
                return code, json.loads((results / 'runtime-smoke.json').read_text())
            code, good = execute(False)
            self.assertEqual(code, 0); self.assertEqual(good['status'], 'VERIFIED_SESSION_SPECIFIC')
            self.assertEqual(set(good['receiptStatuses']), manager.EXPECTED_SMOKE_RECEIPTS)
            code, bad = execute(True)
            self.assertEqual(code, 1); self.assertEqual(bad['status'], 'PARTIAL')
            self.assertIn('node', bad['commandFailures'])

    def test_uv_absence_cannot_report_verified(self):
        from types import SimpleNamespace
        module = load('recovery_uv', 'verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py')
        with tempfile.TemporaryDirectory() as d:
            base = pathlib.Path(d); module.PREFIX = base
            ext = module.EXTENSION = base / 'w13-extension'
            module.RESULTS = ext / 'results'; module.WHEELHOUSE = ext / 'wheelhouse'
            module.NPM_TARBALLS = ext / 'npm-tarballs'; module.OFFLINE_NPM = ext / 'offline-npm'
            module.UV_PREFIX = ext / 'uv'; module.UV_TARGET = ext / 'uv-offline-target'; module.W13_PY = ext / 'site-packages-w13'
            def fake(command, **kwargs):
                if 'download' in command: (module.WHEELHOUSE / 'fixture.whl').write_bytes(b'fixture')
                return SimpleNamespace(returncode=0, stdout='', stderr='')
            with patch.object(module, 'run', side_effect=fake):
                with self.assertRaisesRegex(RuntimeError, 'without an executable'): module.main()
            self.assertFalse((module.RESULTS / 'dependency-recovery.json').exists())

    def test_w19_equal_scripted_work_and_exclusive_output(self):
        import subprocess
        script = ROOT / 'verification/arena-w19-autonomous-turn-duration-2026-12-15/scripts/turn_policy_replay.py'
        with tempfile.TemporaryDirectory() as d:
            out = pathlib.Path(d) / 'result.json'
            first = subprocess.run(['python3', str(script), '--out', str(out)], capture_output=True, text=True)
            self.assertEqual(first.returncode, 0, first.stderr)
            data = json.loads(out.read_text())
            self.assertEqual(data['status'], 'PARTIAL'); self.assertTrue(data['equalWork'])
            tasks = [run['tasks'] for arm in data['arms'].values() for run in arm['runs']]
            self.assertTrue(all(task == tasks[0] for task in tasks))
            self.assertTrue(all(run['agentToolCalls'] is None for arm in data['arms'].values() for run in arm['runs']))
            self.assertNotIn('densityMultiplierCuegVsBaseline', data)
            previous = out.read_bytes()
            second = subprocess.run(['python3', str(script), '--out', str(out)], capture_output=True, text=True)
            self.assertNotEqual(second.returncode, 0); self.assertEqual(out.read_bytes(), previous)

class KnownOutstandingControls(unittest.TestCase):
    @unittest.expectedFailure
    def test_w13_smoke_receipts_must_not_overwrite_existing_data(self):
        """Known gap: execute only the final write AST against disposable sentinels."""
        import ast
        scripts = ROOT / 'verification/arena-w13-capability-discovery-2026-12-13/scripts'
        cases = [('native_engineering.py', 'native.json'), ('documents_data.py', 'documents-data.json'),
                 ('media_graphics.py', 'media-graphics.json'), ('parallel_execution.py', 'parallel.json')]
        with tempfile.TemporaryDirectory() as d:
            results = pathlib.Path(d)
            for filename, receipt_name in cases:
                with self.subTest(script=filename):
                    tree = ast.parse((scripts / filename).read_text())
                    statement = next(n for n in tree.body if isinstance(n, ast.Expr)
                        and isinstance(n.value, ast.Call) and isinstance(n.value.func, ast.Attribute)
                        and n.value.func.attr == 'write_text' and isinstance(n.value.func.value, ast.BinOp)
                        and isinstance(n.value.func.value.left, ast.Name)
                        and n.value.func.value.left.id == 'RESULTS'
                        and isinstance(n.value.func.value.right, ast.Constant)
                        and n.value.func.value.right.value == receipt_name)
                    victim = results / receipt_name; victim.write_text('historical sentinel')
                    fragment = ast.fix_missing_locations(ast.Module(body=[statement], type_ignores=[]))
                    exec(compile(fragment, '<isolated-receipt-write>', 'exec'), {'RESULTS':results, 'json':json, 'receipt':{}})
                    self.assertEqual(victim.read_text(), 'historical sentinel')


class RecoveryOfflineFixtureControls(unittest.TestCase):
    def test_full_control_flow_with_simulated_installers_preserves_base(self):
        """Wiring control only: no dependency installation or network is performed."""
        from types import SimpleNamespace
        module = load('recovery_fixture', 'verification/arena-w13-capability-discovery-2026-12-13/scripts/dependency_recovery.py')
        with tempfile.TemporaryDirectory() as d:
            base = pathlib.Path(d); module.PREFIX = base
            (base / 'node_modules').mkdir(); sentinel = base / 'node_modules/keep'; sentinel.write_text('existing')
            (base / 'site-packages').mkdir()
            ext = module.EXTENSION = base / 'w13-extension'
            module.RESULTS = ext / 'results'; module.WHEELHOUSE = ext / 'wheelhouse'
            module.NPM_TARBALLS = ext / 'npm-tarballs'; module.OFFLINE_NPM = ext / 'offline-npm'
            module.UV_PREFIX = ext / 'uv'; module.UV_TARGET = ext / 'uv-offline-target'; module.W13_PY = ext / 'site-packages-w13'
            calls = []
            def simulated(cmd, **kwargs):
                args = list(map(str, cmd)); calls.append((args, kwargs))
                if 'download' in args:
                    (module.WHEELHOUSE / 'fixture.whl').write_bytes(b'fixture wheel')
                if 'uv==0.13.15' in args:
                    binary = module.UV_PREFIX / 'uv'; binary.write_text('#!/bin/sh\nexit 0\n'); binary.chmod(0o755)
                if args[:2] == ['npm', 'install']:
                    self.assertEqual(args[args.index('--prefix') + 1], str(ext))
                    (ext / 'package.json').write_text('{}'); (ext / 'package-lock.json').write_text('{}')
                if args[:2] == ['npm', 'pack']:
                    (module.NPM_TARBALLS / (str(len(calls)) + '.tgz')).write_bytes(b'fixture tarball')
                return SimpleNamespace(returncode=0, stdout='', stderr='')
            with patch.object(module, 'run', side_effect=simulated):
                self.assertEqual(module.main(), 0)
            receipt = json.loads((module.RESULTS / 'dependency-recovery.json').read_text())
            self.assertEqual(receipt['extension'], str(ext))
            self.assertEqual(receipt['status'], 'VERIFIED_SESSION_SPECIFIC')  # simulated only
            self.assertEqual(sentinel.read_text(), 'existing')
            self.assertEqual(len(receipt['npmTarballs']), 2)
            self.assertTrue(any('--offline' in args and args[:2] == ['npm', 'ci'] for args, _ in calls))
            self.assertTrue(any('PYTHONPATH' in opts.get('env', {}) and str(base / 'site-packages') in opts['env']['PYTHONPATH'] for _, opts in calls))
            with patch.object(module, 'run', side_effect=AssertionError('must not overwrite')):
                with self.assertRaises(FileExistsError): module.main()
            self.assertEqual(sentinel.read_text(), 'existing')


class RepeatedSourceControls(unittest.TestCase):
    def test_each_git_blob_observation_must_match_and_be_successful(self):
        expected = b'expected bytes'
        entry = {'id':'repeat', 'url':'https://api.github.com/test', 'method':'GET',
                 'decodeGitBlob':True, 'repeatGet':2, 'expectedSha256':hashlib.sha256(expected).hexdigest(),
                 'expectedSize':len(expected)}
        probe.ALLOWED_HOSTS.add('api.github.com')
        def run_pair(responses):
            iterator = iter(responses)
            def fake(url, method, accept, body, headers, verbose):
                content, code, rc = next(iterator)
                body.write_text(json.dumps({'content':content}))
                return {'http':{'http_code':code}, 'headers':{}, 'curlExitCode':rc,
                        'bodySha256':hashlib.sha256(body.read_bytes()).hexdigest(), 'redirectHost':None, 'tls':{}}
            with tempfile.TemporaryDirectory() as d, patch.object(probe, 'one_curl', side_effect=fake):
                return probe.probe_entry(entry, pathlib.Path(d), 0)['status']
        ok = base64.b64encode(expected).decode()
        wrong = base64.b64encode(b'different').decode()
        self.assertEqual(run_pair([(ok,'200',0),(ok,'200',0)]), 'VERIFIED_SESSION_SPECIFIC')
        self.assertEqual(run_pair([(ok,'200',0),(wrong,'200',0)]), 'BLOCKED')
        self.assertEqual(run_pair([(ok,'200',0),('!!!','200',0)]), 'BLOCKED')
        self.assertEqual(run_pair([(ok,'200',0),(ok,'500',0)]), 'BLOCKED')
        self.assertEqual(run_pair([(ok,'200',0),(ok,'200',7)]), 'BLOCKED')


if __name__ == '__main__':
    unittest.main()
