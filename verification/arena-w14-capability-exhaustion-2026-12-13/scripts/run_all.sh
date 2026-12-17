#!/usr/bin/env bash
# Run the W14 capability wave against a freshly rebuilt clean prefix.
set -euo pipefail

WORK="${1:-/tmp/arena-w14-clean-replay}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
W14="$ROOT/verification/arena-w14-capability-exhaustion-2026-12-13"
export WORK
export NODE_PREFIX="$WORK/npm"
PY_PREFIX="$WORK/py"
RESULTS="$WORK/results"
cd "$ROOT"
mkdir -p "$RESULTS" "$WORK/cache"
if [[ -f "$W14/results/drive-export-probe.json" && ! -f "$RESULTS/drive-export-probe.json" ]]; then
  cp "$W14/results/drive-export-probe.json" "$RESULTS/drive-export-probe.json"
fi

echo "== W14 fixtures =="
python3 -S "$SCRIPT_DIR/make_scan_fixtures.py" --work "$WORK" --prefix "$PY_PREFIX"

echo "== W14 tesseract.js 5 baseline =="
WORK="$WORK" NODE_PREFIX="$NODE_PREFIX" OUT="$RESULTS/tesseractjs-ocr.json" node "$SCRIPT_DIR/tesseractjs_smoke.mjs" >/dev/null
echo "== W14 tesseract.js 7 nested-core compatibility =="
WORK="$WORK" NODE_PREFIX="$WORK/npm7" OUT="$RESULTS/tesseractjs-v7-core6.json" node "$SCRIPT_DIR/tesseractjs_smoke.mjs" >/dev/null

echo "== W14 image-only PDF OCR =="
python3 -S "$SCRIPT_DIR/ocr_pdf_pipeline.py" --work "$WORK" --prefix "$PY_PREFIX" >/dev/null

echo "== W14 DjVu WASM render =="
WORK="$WORK" NODE_PREFIX="$NODE_PREFIX" OUT="$RESULTS/djvu-render.json" node "$SCRIPT_DIR/djvu_render.mjs" >/dev/null
WORK="$WORK" NODE_PREFIX="$NODE_PREFIX" DJVU="$WORK/djvu/big-scanned-page.djvu" DPI=100 PAGE=0 OUT="$RESULTS/djvu-render-big.json" node "$SCRIPT_DIR/djvu_render.mjs" >/dev/null
echo "== W14 tesseract.js on rendered DjVu page =="
WORK="$WORK" NODE_PREFIX="$NODE_PREFIX" IMAGE="$WORK/djvu-render/DjVu3Spec_bundled-p0-300dpi.png" EXPECTED="Lizardtech DjVu Reference" OUT="$RESULTS/tesseractjs-djvu-ocr.json" node "$SCRIPT_DIR/tesseractjs_smoke.mjs" >/dev/null
echo "== W14 DjVu -> OCR comparison =="
python3 -S "$SCRIPT_DIR/djvu_ocr_pipeline.py" --work "$WORK" --prefix "$PY_PREFIX" >/dev/null

echo "== W14 WASM / Zig / CoreCLR =="
python3 -S "$SCRIPT_DIR/runtime_smokes.py" --work "$WORK" --prefix "$PY_PREFIX" >/dev/null

echo "== W14 software Vulkan WebGPU from two approved-host ICD sources =="
S="$WORK/swiftshader"
WORK="$WORK" NODE_PREFIX="$NODE_PREFIX" W14_LIBDIR="$S" W14_SWIFTSHADER_SOURCE=sparticuz-chromium OUT="$RESULTS/swiftshader-sparticuz-chromium.json" \
  LD_LIBRARY_PATH="$S" VK_ICD_FILENAMES="$S/vk_swiftshader_icd.json" VK_DRIVER_FILES="$S/vk_swiftshader_icd.json" \
  node "$SCRIPT_DIR/swiftshader_webgpu.mjs" >/dev/null
L="$WORK/py/world_engine_swiftshader/lib"
WORK="$WORK" NODE_PREFIX="$NODE_PREFIX" W14_LIBDIR="$L" W14_SWIFTSHADER_SOURCE=world-engine-swiftshader OUT="$RESULTS/swiftshader-world-engine-swiftshader.json" \
  LD_LIBRARY_PATH="$L" VK_ICD_FILENAMES="$L/vk_swiftshader_icd.json" VK_DRIVER_FILES="$L/vk_swiftshader_icd.json" \
  node "$SCRIPT_DIR/swiftshader_webgpu.mjs" >/dev/null

echo "== W14 resources / parallelism =="
python3 -S "$SCRIPT_DIR/resource_parallel.py" --work "$WORK" --prefix "$PY_PREFIX" >/dev/null

echo "== W14 provenance / limits =="
python3 -S "$SCRIPT_DIR/provenance_and_limits.py" --work "$WORK" --out "$RESULTS/provenance-and-limits.json" >/dev/null

echo "== W14 replay verification =="
python3 -S "$SCRIPT_DIR/verify_clean_replay.py" --work "$WORK"
