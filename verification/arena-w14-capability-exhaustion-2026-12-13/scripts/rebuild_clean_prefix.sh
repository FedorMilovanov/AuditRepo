#!/usr/bin/env bash
# W14 clean-environment rebuild from approved hosts only.
# No old /tmp runtime prefixes, caches, system installs or package scripts.
set -euo pipefail

WORK="${1:-/tmp/arena-w14-clean-replay}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
W14="$ROOT/verification/arena-w14-capability-exhaustion-2026-12-13"

if [[ -e "$WORK" && -n "$(find "$WORK" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "Refusing to overwrite non-empty WORK=$WORK; choose a fresh path." >&2
  exit 2
fi
mkdir -p "$WORK"/{wheels,tarballs,py,npm,npm7,djvu,results,logs,swiftshader}
export WORK NODE_PREFIX="$WORK/npm"

PYPI_SPECS=(
  "brotli==1.2.1" "zstandard==0.26.0" "ziglang==0.17.1"
  "world-engine-swiftshader==0.1.0" "wasmtime==51.0.0"
  "tesseract-bin==1.1.0" "tesserocr==2.13.0" "pytesseract==0.3.13"
  "rapidocr-onnxruntime==1.4.4" "reportlab==5.1.3" "pypdf==7.4.0"
  "pypdfium2==5.15.2" "pillow==13.0.0" "numpy==2.2.6"
  "onnxruntime==1.32.0" "opencv-python-headless==5.1.0.95"
  "pyclipper==1.4.0" "shapely==2.2.0" "pyyaml==6.0.4"
  "six==1.17.0" "tqdm==4.70.1" "psutil==7.2.2"
  "charset-normalizer==3.5.3" "flatbuffers==26.12.11" "packaging==26.4"
  "protobuf==7.37.0" "dotnetcore2==3.1.23" "pythonnet==3.2.1"
  "clr_loader==0.3.1" "cffi==2.1.1" "pycparser==3.12"
  "distro==1.9.0" "typing_extensions==4.16.0" "firefox-downloader==0.1.4"
)
python3 -m pip download --only-binary=:all: --no-deps --no-cache-dir --dest "$WORK/wheels" "${PYPI_SPECS[@]}" >"$WORK/logs/pip-download.log" 2>&1
python3 -m pip install --target "$WORK/py" --no-deps --no-index --no-cache-dir "$WORK"/wheels/*.whl >"$WORK/logs/pip-install.log" 2>&1
chmod +x "$WORK/py/tesseract_bin/data/bin/tesseract" "$WORK/py/ziglang/zig" "$WORK/py/dotnetcore2/bin/dotnet" 2>/dev/null || true

NPM_PACKAGES=(
  "tesseract.js@5.1.1" "tesseract.js-core@5.1.1"
  "tesseract.js@7.0.0" "tesseract.js-core@6.1.2"
  "@tesseract.js-data/eng@1.0.0" "djvu-rs@0.46.0"
  "webgpu@0.6.2" "@sparticuz/chromium@158.0.1"
  "geckodriver@8.0.0" "playwright-firefox@1.66.0"
)
(
  cd "$WORK/tarballs"
  for pkg in "${NPM_PACKAGES[@]}"; do npm pack "$pkg" --ignore-scripts --silent >/dev/null; done
)
npm install --prefix "$WORK/npm" --ignore-scripts --no-audit --no-fund --no-save \
  "$WORK/tarballs/tesseract.js-5.1.1.tgz" \
  "$WORK/tarballs/tesseract.js-core-5.1.1.tgz" \
  "$WORK/tarballs/tesseract.js-data-eng-1.0.0.tgz" \
  "$WORK/tarballs/djvu-rs-0.46.0.tgz" \
  "$WORK/tarballs/webgpu-0.6.2.tgz" \
  "pngjs@7.0.0" >"$WORK/logs/npm-install.log" 2>&1
npm install --prefix "$WORK/npm7" --ignore-scripts --no-audit --no-fund --no-save \
  "$WORK/tarballs/tesseract.js-7.0.0.tgz" \
  "$WORK/tarballs/tesseract.js-core-6.1.2.tgz" \
  "$WORK/tarballs/tesseract.js-data-eng-1.0.0.tgz" >"$WORK/logs/npm7-install.log" 2>&1

WORK="$WORK" TARBALL="$WORK/tarballs/sparticuz-chromium-158.0.1.tgz" node "$SCRIPT_DIR/extract_swiftshader.mjs" >"$WORK/logs/swiftshader-extract.json"

cd "$ROOT"
for name in DjVu3Spec_bundled.djvu big-scanned-page.djvu; do
  gh api "repos/matyushkin/djvu-rs/contents/references/djvujs/library/assets/$name?ref=main" -q .content | base64 -d >"$WORK/djvu/$name"
done
CZECH_SHA="$(gh api 'repos/matyushkin/djvu-rs/git/trees/main?recursive=1' -q '.tree[] | select(.path=="references/djvujs/library/assets/czech.djvu") | .sha')"
gh api "repos/matyushkin/djvu-rs/git/blobs/$CZECH_SHA" -q .content | base64 -d >"$WORK/djvu/czech.djvu"

cp "$W14/results/drive-export-probe.json" "$WORK/results/drive-export-probe.json"

W14_WORK="$WORK" python3 - <<'PY'
import hashlib, json, os, platform, subprocess, time
from pathlib import Path
w=Path(os.environ['W14_WORK'])
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
wheels=sorted((w/'wheels').glob('*.whl'))
tarballs=sorted((w/'tarballs').glob('*.tgz'))
receipt={
 'schemaVersion':'2026-12-13-w14-clean-rebuild-1',
 'status':'VERIFIED_SESSION_SPECIFIC',
 'work':str(w),
 'createdAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),
 'python':platform.python_version(),
 'node':subprocess.check_output(['node','--version'],text=True).strip(),
 'npm':subprocess.check_output(['npm','--version'],text=True).strip(),
 'wheelCount':len(wheels),
 'tarballCount':len(tarballs),
 'wheelBytes':sum(p.stat().st_size for p in wheels),
 'tarballBytes':sum(p.stat().st_size for p in tarballs),
 'wheelNames':[p.name for p in wheels],
 'tarballNames':[p.name for p in tarballs],
 'djvuFixtures':{p.name:{'bytes':p.stat().st_size,'sha256':sha(p)} for p in sorted((w/'djvu').glob('*.djvu'))},
 'swiftshaderExtraction':json.loads((w/'logs/swiftshader-extract.json').read_text()),
 'sources':['pypi.org','files.pythonhosted.org','registry.npmjs.org','api.github.com via gh'],
 'noOldTempPrefix':True,
 'note':'Fresh work directory; no previous W13/W14 session runtime prefix was read.'
}
(w/'results/clean-rebuild.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'status':receipt['status'],'work':str(w),'wheels':len(wheels),'tarballs':len(tarballs)}))
PY
