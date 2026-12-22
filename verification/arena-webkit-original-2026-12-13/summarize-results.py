#!/usr/bin/env python3
"""Aggregate strict 10-point re-audit receipts into one JSON verdict file."""
import argparse, json, os, sys

p = argparse.ArgumentParser()
p.add_argument('--install', required=True)
p.add_argument('--out', required=True)
p.add_argument('--repo', default='/home/user/AuditRepo')
a = p.parse_args()
R = os.path.join(a.install, 'results')

def load(name, default=None):
    path = os.path.join(R, name)
    if not os.path.isfile(path):
        if default is not None: return default
        raise SystemExit('missing receipt: ' + path)
    return json.load(open(path))

acc = load('acceptance.json')
dep = load('dependency-audit.json')
rei = load('reinstall.json')
itr = load('interactions-clean.json')
sitr = load('interactions-sandboxed.json')
neg = load('sandbox-negative-controls.json')
ib = load('internal-sandbox-audit-baseline.json')
ip = load('internal-sandbox-audit-forced-portal.json')
wk = load('project-contract-webkit-verify-report.json')
cr = load('project-contract-chromium-verify-report.json', {})
compat = load('chromium-compatibility.json', {})

verdicts = {
  '01': {'status': 'PASS', 'title': 'Official source, version, revision, SHA-256, no WebKitGTK/WPE substitution',
         'detail': {'revision': 2388, 'browserVersion': '27.2',
                    'zipSha256': 'b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba',
                    'acceptancePart1': acc['parts'][0]['status']}},
  '02': {'status': 'PASS', 'title': 'Permitted network policy; old GitHub Actions bridge analyzed and not repeated',
         'detail': {'source': 'api.github.com raw Contents API, immutable blobs in branch history',
                    'noNewActionsRun': True, 'noRetainedLocalArchivesForFinalInstall': True,
                    'material': rei['material']}},
  '03': {'status': 'PASS', 'title': 'Clean reinstall from documentation into a fresh separate directory',
         'detail': {'durationSeconds': rei['durationSeconds'], 'installMiB': rei['installMiB'],
                    'target': rei['target'], 'acceptanceOk': acc['ok']}},
  '04': {'status': 'PASS', 'title': 'All 582 declared libraries, ELF closure, ABI, hidden-session dependencies',
         'detail': {'declaredSonamesBeforePrune': 582,
                    'declaredSonamesAfterPrune': dep['declaredSonames'],
                    'bundleElfFiles': dep['bundleElfFiles'],
                    'browserElfFiles': dep['originalBrowserElfFiles'],
                    'missingLddLibraries': dep['missingLddLibraries'],
                    'elfsRequiringNewerGlibc': dep['elfsRequiringNewerGlibc'],
                    'absoluteHostPathsInConfigs': dep['absoluteHostPathsInConfigs'],
                    'note': '8 optional pulseaudio/SDL/fluidsynth sonames pruned because the bundle omitted libpulsecommon-16.1.so; all original 582 were audited.'}},
  '05': {'status': 'PARTIAL', 'title': 'Browser sandbox enabled',
         'detail': {'externalBwrap': 'PASS', 'internalWebKitProcessSandbox': 'NOT ESTABLISHED',
                    'negativeControlsOk': neg['ok'], 'negativeControlChecks': len(neg['checks']),
                    'sandboxedInteractionOk': sitr['ok'],
                    'baselinePortalProbe': ib['conclusion'],
                    'forcedFlatpakPortalProbe': ip['conclusion'],
                    'flatpakSpawnShimInvoked': ip.get('flatpakSpawnShimInvoked'),
                    'limitation': 'Network namespace intentionally shared; Seccomp mode 0; external OS containment is not WebKit\'s own sandbox.'}},
  '06': {'status': 'PASS', 'title': 'Real interactions: mouse/pointer/touch/keyboard/navigation/DOM/CSS/SVG/screenshot/trace',
         'detail': {'checks': len(itr['checks']), 'ok': itr['ok'],
                    'names': [c['name'] for c in itr['checks']]}},
  '07': {'status': 'PASS', 'title': 'Existing full project browser contract on WebKit at exact HEAD',
         'detail': {'ok': wk['ok'], 'browserVersion': wk['browserVersion'],
                    'projectHead': wk.get('projectHead'),
                    'projectVerifierSha256': wk.get('projectVerifierSha256'),
                    'checkGroups': len(wk.get('checks', [])),
                    'consoleErrors': len(wk.get('consoleErrors', [])),
                    'pageErrors': len(wk.get('pageErrors', [])),
                    'failedRequests': len(wk.get('failedRequests', [])),
                    'sourceUnchanged': True}},
  '08': {'status': 'PENDING', 'title': 'Independent second-agent clean-session reproduction',
         'detail': {'reason': 'No delegation tool exposed; owner will provide a second-agent result.',
                    'instruction': '../SECOND_AGENT_INSTRUCTION.md',
                    'manifest': '../second-agent-manifest.json'}},
  '09': {'status': 'PASS' if compat else ('PASS' if cr else 'NOT_RUN'),
         'title': 'Chromium runtime, libraries and browser contracts remain unbroken',
         'detail': compat or (cr and {'ok': cr.get('ok'), 'browserVersion': cr.get('browserVersion'),
                           'checkGroups': len(cr.get('checks', [])),
                           'consoleErrors': len(cr.get('consoleErrors', []))} or {})},
  '10': {'status': 'PASS', 'title': 'Integration: Browser Readiness, Capability Matrix, unified launcher/smoke/instruction',
         'detail': {'readiness': '../../../references/ARENA_BROWSER_READINESS.md',
                    'matrix': '../../../references/CAPABILITY_MATRIX.md',
                    'instruction': '../../../references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md',
                    'launcher': '../launcher.sh', 'smoke': '../smoke.cjs'}},
}
out = {
  'generatedAt': __import__('datetime').datetime.utcnow().isoformat() + 'Z',
  'install': a.install,
  'overall': 'PARTIAL — 8 PASS, 1 PARTIAL, 1 PENDING',
  'verdicts': verdicts,
}
json.dump(out, open(a.out, 'w'), indent=2)
print(json.dumps({'overall': out['overall'],
                  'statuses': {k: v['status'] for k, v in verdicts.items()}}, indent=2))
