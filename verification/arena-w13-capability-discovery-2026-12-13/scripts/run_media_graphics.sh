#!/usr/bin/env bash
# W13 media/AV/graphics evidence wrapper.
set -euo pipefail

# W16-AUDIT-26/27: W20 retired unsafe historical replay. Historical receipts
# remain immutable; this wrapper must not invoke the fixed-/tmp smoke script.
echo "W20 SAFETY RETIREMENT: W13 media replay is disabled; historical receipts are preserved." >&2
exit 2

REPO_ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
SCRIPTS="$REPO_ROOT/verification/arena-w13-capability-discovery-2026-12-13/scripts"
export PREFIX="${PREFIX:-/tmp/arena-w13-runtime}"
export WEBKIT_INSTALL="${WEBKIT_INSTALL:-/home/user/arena-w13-webkit}"
export WORK=/tmp/arena-w13-smoke/browser
mkdir -p "$WORK/chromium-libs" "$WORK/tmp" "$REPO_ROOT/verification/arena-w13-capability-discovery-2026-12-13/results/graphics"

# Reuse extracted AL2023 libraries when present; otherwise restore from pinned npm package.
if [[ ! -f "$WORK/chromium-libs/lib/libnspr4.so" ]]; then
  node -e 'const fs=require("fs"),zlib=require("zlib");const p=process.env;fs.writeFileSync(`${p.WORK}/al2023.tar`,zlib.brotliDecompressSync(fs.readFileSync(`${p.PREFIX}/node_modules/@sparticuz/chromium/bin/al2023.tar.br`)))'
  tar -xf "$WORK/al2023.tar" -C "$WORK/chromium-libs" --no-same-owner
fi

export NODE_PATH="$PREFIX/node_modules:$WEBKIT_INSTALL/node/node_modules"
export TMPDIR="$WORK/tmp"
export LD_LIBRARY_PATH="$WORK/chromium-libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export PYTHONPATH="$PREFIX/site-packages-w13:$PREFIX/site-packages"

python3 "$SCRIPTS/media_graphics.py"
