#!/usr/bin/env bash
# Second-agent clean-session reproduction driver.  Run in a SEPARATE clean
# Arena session with only SECOND_AGENT_INSTRUCTION.md + this repository.
#
#   ./second-agent-verify.sh --material <fresh dir> --target <fresh install dir>
#
# Writes <target>/results/second-agent-result.json and compares identity fields
# against second-agent-manifest.json.
set -euo pipefail
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
REPO="$(realpath "$SCRIPTS/../..")"
MATERIAL=""
TARGET=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --material) MATERIAL="$(realpath -m "$2")"; shift 2;;
    --target) TARGET="$(realpath -m "$2")"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$MATERIAL" && -n "$TARGET" ]] || {
  echo "usage: $0 --material DIR --target DIR" >&2; exit 2; }

"$SCRIPTS/install-from-github.sh" --material "$MATERIAL" --target "$TARGET"

python3 - "$TARGET" "$SCRIPTS/second-agent-manifest.json" "$(git -C "$REPO" rev-parse HEAD)" <<'PY'
import json, os, sys
target, manifest_path, head = sys.argv[1], sys.argv[2], sys.argv[3]
R = os.path.join(target, 'results')
load = lambda n: json.load(open(os.path.join(R, n)))
acc, dep, rei = load('acceptance.json'), load('dependency-audit.json'), load('reinstall.json')
itr, sitr = load('interactions-clean.json'), load('interactions-sandboxed.json')
neg = load('sandbox-negative-controls.json')
wk = load('project-contract-webkit-verify-report.json')
compat = load('chromium-compatibility.json')
summary = load('strict-reaudit-results.json')
manifest = json.load(open(manifest_path))

result = {
  'agent': os.environ.get('ARENA_SECOND_AGENT_ID', 'second-agent'),
  'session': 'separate clean Arena session',
  'repoCommit': head,
  'materialSource': rei['materialSource'],
  'material': rei['material'],
  'target': rei['target'],
  'archiveChecksums': rei['checksums'],
  'identityFields': {
    'playwright': rei['versions']['playwright'],
    'webkitRevision': rei['versions']['webkitRevision'],
    'browserVersion': summary['verdicts']['01']['detail']['browserVersion'],
    'acceptanceParts': rei['acceptanceParts'],
    'acceptanceOk': rei['acceptanceOk'],
    'cleanInteractionChecks': len(itr['checks']),
    'cleanInteractionOk': itr['ok'],
    'sandboxedInteractionChecks': len(sitr['checks']),
    'sandboxedInteractionOk': sitr['ok'],
    'negativeControlChecks': len(neg['checks']),
    'negativeControlOk': neg['ok'],
    'declaredSonamesAfterPrune': dep['declaredSonames'],
    'bundleElfFiles': dep['bundleElfFiles'],
    'browserElfFiles': dep['originalBrowserElfFiles'],
    'missingLddLibraries': len(dep['missingLddLibraries']),
    'projectContractHead': wk.get('projectHead'),
    'projectVerifierSha256': wk.get('projectVerifierSha256'),
    'projectContractOk': wk['ok'],
    'projectContractBrowserVersion': wk['browserVersion'],
    'chromiumSmokeOk': compat['smoke']['ok'],
    'chromiumBrowserVersion': compat['smoke']['browserVersion'],
    'chromiumContractOk': compat['contract']['ok'],
    'overall': summary['overall'],
    'point05': summary['verdicts']['05']['status'],
    'point08': summary['verdicts']['08']['status'],
  },
}
expected = manifest['expectedIdentityFields']
mismatches = {k: {'expected': v, 'actual': result['identityFields'].get(k)}
              for k, v in expected.items() if result['identityFields'].get(k) != v}
checksum_mismatches = {k: {'expected': v, 'actual': result['archiveChecksums'].get(k)}
                       for k, v in manifest['archiveChecksums'].items()
                       if result['archiveChecksums'].get(k) != v}
result['identityCheck'] = {
  'comparedToManifest': True,
  'mismatches': mismatches,
  'checksumMismatches': checksum_mismatches,
  'identical': not mismatches and not checksum_mismatches,
}
out = os.path.join(R, 'second-agent-result.json')
json.dump(result, open(out, 'w'), indent=2)
print('second-agent result:', out)
print('identical =', result['identityCheck']['identical'])
if mismatches or checksum_mismatches:
  print(json.dumps({'mismatches': mismatches, 'checksumMismatches': checksum_mismatches}, indent=2))
  sys.exit(1)
PY
