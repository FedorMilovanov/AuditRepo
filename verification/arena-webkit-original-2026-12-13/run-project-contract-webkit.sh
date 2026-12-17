#!/usr/bin/env bash
# Run the UNCHANGED existing full project browser contract verify_lab.mjs on
# original Playwright WebKit.  The project script hardcodes `chromium` from
# playwright and @sparticuz/chromium under /tmp/arena-browser; this wrapper
# temporarily installs a thin module-resolution adapter there, runs the
# project script at the checkout's exact HEAD, then restores the Chromium
# prefix and tracked evidence files.
#
# Usage:
#   ./run-project-contract-webkit.sh --install <install> [--repo <repo>]
set -euo pipefail
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
REPO="$(realpath "${ARENA_AUDIT_REPO:-$SCRIPTS/../..}")"
INSTALL=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --install) INSTALL="$(realpath "$2")"; shift 2;;
    --repo) REPO="$(realpath "$2")"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$INSTALL" ]] || { echo "usage: $0 --install DIR [--repo DIR]" >&2; exit 2; }
PROJECT="$REPO/projects/gb-is-my-strength/prototype/spatial-atlas-lab"
VERIFIER="$PROJECT/verify_lab.mjs"
[[ -f "$VERIFIER" ]] || { echo "missing $VERIFIER" >&2; exit 2; }
HEAD="$(git -C "$REPO" rev-parse HEAD)"
echo "project HEAD: $HEAD"

EVIDENCE_REL="projects/gb-is-my-strength/prototype/spatial-atlas-lab/evidence/"
if [[ -n "$(git -C "$REPO" status --porcelain -- "$EVIDENCE_REL")" ]]; then
  echo "refusing to run with pre-existing evidence changes in $EVIDENCE_REL" >&2
  exit 2
fi
BACKUP="$(mktemp -d /tmp/arena-browser-backup.XXXXXX)"
restore() {
  rm -rf /tmp/arena-browser
  if [[ -e "$BACKUP/arena-browser" ]]; then mv "$BACKUP/arena-browser" /tmp/arena-browser; fi
  rm -rf "$BACKUP"
  # W16-AUDIT-13: never `git checkout --` another agent's evidence.
}
trap restore EXIT

if [[ -e /tmp/arena-browser ]]; then mv /tmp/arena-browser "$BACKUP/arena-browser"; fi
mkdir -p /tmp/arena-browser/node_modules/playwright /tmp/arena-browser/node_modules/@sparticuz/chromium
cat > /tmp/arena-browser/node_modules/playwright/package.json <<'EOF'
{"name":"playwright","version":"1.65.2","main":"index.js"}
EOF
cat > /tmp/arena-browser/node_modules/playwright/index.js <<EOF
const path = require('path');
const install = process.env.ARENA_WEBKIT_INSTALL;
if (!install) throw new Error('ARENA_WEBKIT_INSTALL missing');
const real = require(path.join(install, 'node/node_modules/playwright'));
const launcher = path.join(install, 'launcher.sh');
const env = { ...process.env,
  NODE_PATH: path.join(install, 'node/node_modules'),
  PLAYWRIGHT_BROWSERS_PATH: path.join(install, 'browsers'),
  ARENA_WEBKIT_LIBS_ROOT: path.join(install, 'libs'),
  ARENA_WEBKIT_BROWSER_DIR: path.join(install, 'browsers/webkit-2388'),
  ARENA_WEBKIT_STATE_DIR: path.join(install, '.cache') };
const webkit = real.webkit;
const chromiumShim = {
  launch(opts = {}) {
    const { args, ...rest } = opts;
    return webkit.launch({ ...rest, executablePath: launcher, headless: true, env, timeout: 180000 });
  },
  executablePath() { return launcher; },
  name() { return 'webkit'; } };
module.exports = Object.assign({}, real, { chromium: chromiumShim });
EOF
cat > /tmp/arena-browser/node_modules/@sparticuz/chromium/package.json <<'EOF'
{"name":"@sparticuz/chromium","version":"0.0.0-webkit-adapter","main":"index.js"}
EOF
cat > /tmp/arena-browser/node_modules/@sparticuz/chromium/index.js <<EOF
const path = require('path');
const install = process.env.ARENA_WEBKIT_INSTALL;
if (!install) throw new Error('ARENA_WEBKIT_INSTALL missing');
const launcher = path.join(install, 'launcher.sh');
module.exports = { default: { executablePath: async () => launcher, args: [] } };
EOF

mkdir -p "$INSTALL/results"
cd "$PROJECT"
ARENA_WEBKIT_INSTALL="$INSTALL" node verify_lab.mjs
cp evidence/verify-report.json "$INSTALL/results/project-contract-webkit-verify-report.json"
python3 - "$INSTALL/results/project-contract-webkit-verify-report.json" "$HEAD" "$VERIFIER" <<'PY'
import hashlib, json, sys
p, head, verifier = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(p))
d['projectHead'] = head
d['projectVerifierSha256'] = hashlib.sha256(open(verifier, 'rb').read()).hexdigest()
d['engine'] = 'webkit'
d['adapter'] = 'module-resolution shim; verify_lab.mjs source unchanged'
json.dump(d, open(p, 'w'), indent=2)
print('project contract ok=', d.get('ok'), 'browserVersion=', d.get('browserVersion'))
PY
