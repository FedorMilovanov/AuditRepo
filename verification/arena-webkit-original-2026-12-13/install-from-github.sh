#!/usr/bin/env bash
# One-shot permitted clean install + strict re-audit pipeline.
#
#   ./install-from-github.sh --material <fresh dir> --target <fresh install dir>
#
# Uses api.github.com historical blobs ONLY.  No GitHub Actions, no CDN, no
# apt, no retained local archives for final acceptance.  Deletes ONLY the
# separate experimental <target> runtime.
set -euo pipefail
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
REPO="$(realpath "$SCRIPTS/../..")"
MATERIAL=""
TARGET=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --material) MATERIAL="$2"; shift 2;;
    --target) TARGET="$2"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$MATERIAL" && -n "$TARGET" ]] || {
  echo "usage: $0 --material DIR --target DIR" >&2; exit 2; }

echo "== 1. fetch pinned material from api.github.com =="
python3 "$SCRIPTS/fetch-material-from-github.py" --out "$MATERIAL"

echo "== 2. clean reinstall + 10-part acceptance + clean interaction smoke =="
"$SCRIPTS/reinstall.sh" --material "$MATERIAL" --target "$TARGET"

echo "== 3. external bwrap negative controls =="
MARKER_DIR="$(mktemp -d /tmp/arena-webkit-marker.XXXXXXXX)"
trap 'rm -rf -- "$MARKER_DIR"' EXIT
HOST_MARKER="$MARKER_DIR/host"
INTERNAL_MARKER="/tmp/$(basename "$MARKER_DIR")-internal"
printf '%s\n' 'host-marker' > "$HOST_MARKER"
[[ -f "$HOST_MARKER" && ! -e "$INTERNAL_MARKER" ]] || { echo "marker setup failed" >&2; exit 1; }
ARENA_HOST_MARKER="$HOST_MARKER" ARENA_INTERNAL_MARKER="$INTERNAL_MARKER" \
  "$SCRIPTS/sandbox-run.sh" --install "$TARGET" --material "$MATERIAL" -- \
  node /arena/repo/verification/arena-webkit-original-2026-12-13/sandbox-negative-controls.cjs
[[ "$(cat "$HOST_MARKER")" == 'host-marker' && ! -e "$INTERNAL_MARKER" ]] || {
  echo "host marker changed or internal marker leaked" >&2; exit 1; }

echo "== 4. external bwrap full interaction smoke =="
ARENA_INTERACTIONS_OUT=interactions-sandboxed.json \
  "$SCRIPTS/sandbox-run.sh" --install "$TARGET" --material "$MATERIAL" -- \
  node /arena/repo/verification/arena-webkit-original-2026-12-13/smoke.cjs

echo "== 5. internal WebKit sandbox diagnostics (baseline + forced portal) =="
"$SCRIPTS/run-internal-sandbox-audit.sh" "$TARGET"

echo "== 6. unchanged full project browser contract on WebKit =="
"$SCRIPTS/run-project-contract-webkit.sh" --install "$TARGET" --repo "$REPO"

echo "== 7. Chromium runtime + unchanged project contract compatibility =="
"$SCRIPTS/run-chromium-compatibility.sh" --install "$TARGET" --repo "$REPO"

echo "== 8. aggregate 10-point verdicts =="
python3 "$SCRIPTS/summarize-results.py" --install "$TARGET" \
  --out "$TARGET/results/strict-reaudit-results.json"

echo "== done: $TARGET =="
