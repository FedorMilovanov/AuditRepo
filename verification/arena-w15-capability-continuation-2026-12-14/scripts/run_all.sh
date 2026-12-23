#!/usr/bin/env bash
# Run the W15 capability-continuation wave against a freshly rebuilt clean prefix.
set -euo pipefail

WORK="${1:-${W15_PREFIX:-/tmp/arena-w15-clean-replay}}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
export W15_PREFIX="$WORK"
export NODE_PREFIX="$WORK/npm"
RESULTS="$WORK/results"
cd "$ROOT"
mkdir -p "$RESULTS" "$WORK/cache"

echo "== W15 language fixtures =="
python3 -S "$SCRIPT_DIR/make_language_fixtures.py" >/dev/null

echo "== W15 npm language package integrity =="
python3 -S "$SCRIPT_DIR/check_languages.py" >/dev/null

echo "== W15 Tesseract CLI multilingual OCR =="
python3 -S "$SCRIPT_DIR/ocr_languages.py" >/dev/null

echo "== W15 tesseract.js Node/WASM multilingual OCR =="
node "$SCRIPT_DIR/tesseractjs_languages.mjs" >/dev/null

echo "== W15 WASI / cross-target / portable Chromium =="
python3 -S "$SCRIPT_DIR/check_native_surfaces.py" >/dev/null

echo "== W15 npm registry and tarball provenance =="
python3 -S "$SCRIPT_DIR/check_package_provenance.py" --prefix "$WORK" --out "$RESULTS/package-provenance.json" >/dev/null

if [[ -n "${W15_DRIVE_PDF:-}" && -n "${W15_DRIVE_DOCX:-}" ]]; then
  echo "== W15 temporary Drive export parsing =="
  python3 -S "$SCRIPT_DIR/parse_drive_exports.py" --prefix "$WORK" --pdf "$W15_DRIVE_PDF" --docx "$W15_DRIVE_DOCX" --out "$RESULTS/drive-export-parse.json" >/dev/null
fi

echo "== W15 clean replay verification =="
python3 -S "$SCRIPT_DIR/verify_clean_replay.py"
