#!/usr/bin/env bash
# W13 deep browser engineering: Chromium + WebKit, one engine per process.
# No external network: all fixture pages are served through Playwright routing.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
SCRIPTS="$REPO_ROOT/verification/arena-w13-capability-discovery-2026-12-13/scripts"
RESULTS="$REPO_ROOT/verification/arena-w13-capability-discovery-2026-12-13/results"
export PREFIX="${PREFIX:-/tmp/arena-w13-runtime}"
export WEBKIT_INSTALL="${WEBKIT_INSTALL:-/home/user/arena-w13-webkit}"
export WORK="$(mktemp -d /tmp/arena-w13-browser.XXXXXXXX)"
trap 'rm -rf -- "$WORK"' EXIT
mkdir -p "$WORK/chromium-libs" "$WORK/tmp" "$RESULTS/browser"

# Extract the pinned AL2023 runtime libraries for @sparticuz/chromium.
node -e 'const fs=require("fs"),zlib=require("zlib");const p=process.env;fs.writeFileSync(`${p.WORK}/al2023.tar`,zlib.brotliDecompressSync(fs.readFileSync(`${p.PREFIX}/node_modules/@sparticuz/chromium/bin/al2023.tar.br`)))'
tar -xf "$WORK/al2023.tar" -C "$WORK/chromium-libs" --no-same-owner

export NODE_PATH="$PREFIX/w13-extension/node_modules:$PREFIX/node_modules:$WEBKIT_INSTALL/node/node_modules"
export TMPDIR="$WORK/tmp"
export LD_LIBRARY_PATH="$WORK/chromium-libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

echo "== Chromium deep browser engineering =="
node "$SCRIPTS/browser_deep.cjs" \
  --engine chromium \
  --out "$RESULTS/browser-chromium-deep.json"

# WebKit launch env is assembled inside browser_deep.cjs from WEBKIT_INSTALL.
echo "== WebKit deep browser engineering =="
env -u LD_LIBRARY_PATH \
  NODE_PATH="$NODE_PATH" \
  TMPDIR="$WORK/tmp" \
  node "$SCRIPTS/browser_deep.cjs" \
    --engine webkit \
    --out "$RESULTS/browser-webkit-deep.json"

python3 - "$RESULTS" <<'PY'
import json, sys
from pathlib import Path
results = Path(sys.argv[1])
engines = {}
for engine in ('chromium', 'webkit'):
    engines[engine] = json.loads((results / f'browser-{engine}-deep.json').read_text())
statuses = [e['summary']['status'] for e in engines.values()]
combined = {
    'schemaVersion': '2026-12-13-w13-browser-deep-combined',
    'status': 'VERIFIED_SESSION_SPECIFIC' if all(s == 'VERIFIED_SESSION_SPECIFIC' for s in statuses) else 'PARTIAL',
    'engines': engines,
    'differences': {
        'chromium': engines['chromium']['launch'],
        'webkit': engines['webkit']['launch'],
    },
    'limits': [
        'No original Playwright Firefox runtime: official r1572/159.0 CDN remains BLOCKED; vanilla Firefox negative control is not a substitute.',
        'WebKit internal sandbox NOT ESTABLISHED; strict re-audit point 05 PARTIAL, point 08 external gate PENDING.',
        'All results are headless software-rendering session observations, not GPU/device/headful/full-accessibility guarantees.',
    ],
}
(results / 'browser-deep.json').write_text(json.dumps(combined, indent=2) + '\n')
print(json.dumps({'combinedStatus': combined['status'], 'engines': {k: v['summary'] for k, v in engines.items()}}, indent=2))
PY
