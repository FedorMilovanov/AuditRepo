#!/usr/bin/env bash
# Verify the EXISTING Chromium runtime and its unchanged full project contract
# still work after the WebKit clean install.  Uses only registry.npmjs.org.
#
#   ./run-chromium-compatibility.sh --install <webkit install> [--repo <repo>]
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
EVIDENCE_REL="projects/gb-is-my-strength/prototype/spatial-atlas-lab/evidence/"
if [[ -n "$(git -C "$REPO" status --porcelain -- "$EVIDENCE_REL")" ]]; then
  echo "refusing to run with pre-existing evidence changes in $EVIDENCE_REL" >&2
  exit 2
fi
PREFIX=/tmp/arena-browser
JOB_TMPDIR="$(mktemp -d /tmp/arena-browser-job.XXXXXX)"
export TMPDIR="$JOB_TMPDIR"

if [[ ! -d "$PREFIX/node_modules/@sparticuz/chromium" ]]; then
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --ignore-scripts --prefix "$PREFIX" --no-audit --no-fund \
    @sparticuz/chromium@153.0.0 playwright@1.64.1
fi
mkdir -p "$PREFIX/libs"
node --input-type=module -e '
import fs from "node:fs"; import zlib from "node:zlib";
const src = "/tmp/arena-browser/node_modules/@sparticuz/chromium/bin/al2023.tar.br";
fs.writeFileSync("/tmp/arena-browser/al2023.tar", zlib.brotliDecompressSync(fs.readFileSync(src)));
'
tar -xf "$PREFIX/al2023.tar" -C "$PREFIX/libs"

cat > "$PREFIX/smoke.mjs" <<'EOF'
import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const expectedVersion = "153.0.8010.0";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.setContent("<!doctype html><title>Arena smoke</title><main id='ok'>Arena browser ready</main>");
  const title = await page.title(); const text = await page.locator("#ok").textContent();
  await page.screenshot({ path: "/tmp/arena-browser/smoke.png" });
  const browserVersion = browser.version();
  if (browserVersion !== expectedVersion) throw new Error("Unexpected browser version: " + browserVersion);
  if (title !== "Arena smoke" || text !== "Arena browser ready") throw new Error("Browser smoke assertion failed");
  console.log(JSON.stringify({ ok: true, browserVersion, expectedVersion, title, text }));
} finally { await browser.close(); }
EOF

SMOKE="$(env -u NODE_PATH -u ARENA_WEBKIT_INSTALL -u ARENA_WEBKIT_LIBS_ROOT \
  -u ARENA_WEBKIT_BROWSER_DIR -u ARENA_WEBKIT_STATE_DIR \
  LD_LIBRARY_PATH="$PREFIX/libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" \
  node "$PREFIX/smoke.mjs")"
echo "$SMOKE"

cd "$PROJECT"
env -u NODE_PATH -u ARENA_WEBKIT_INSTALL -u ARENA_WEBKIT_LIBS_ROOT \
  -u ARENA_WEBKIT_BROWSER_DIR -u ARENA_WEBKIT_STATE_DIR \
  LD_LIBRARY_PATH="$PREFIX/libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" \
  node verify_lab.mjs > "$INSTALL/results/chromium-contract-console.log" 2>&1
cp evidence/verify-report.json "$INSTALL/results/project-contract-chromium-verify-report.json"
cd "$REPO"
# W16-AUDIT-13: never discard pre-existing tracked evidence.

python3 - "$INSTALL/results/chromium-compatibility.json" "$SMOKE" \
  "$INSTALL/results/project-contract-chromium-verify-report.json" "$(git -C "$REPO" rev-parse HEAD)" <<'PY'
import json, sys
out, smoke, report, head = sys.argv[1], json.loads(sys.argv[2]), json.load(open(sys.argv[3])), sys.argv[4]
json.dump({'projectHead': head, 'smoke': smoke,
           'contract': {'ok': report['ok'], 'browserVersion': report['browserVersion'],
                        'checkGroups': len(report.get('checks', [])),
                        'consoleErrors': len(report.get('consoleErrors', [])),
                        'pageErrors': len(report.get('pageErrors', [])),
                        'failedRequests': len(report.get('failedRequests', []))},
           'webkitInstallPresent': True}, open(out, 'w'), indent=2)
print('chromium compatibility ok=', report['ok'], 'browserVersion=', report['browserVersion'])
PY
