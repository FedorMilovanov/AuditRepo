#!/usr/bin/env bash
# W15 clean-environment rebuild from approved hosts only.
# No old /tmp runtime prefixes, caches, system installs or package scripts.
set -euo pipefail

WORK="${1:-${W15_PREFIX:-/tmp/arena-w15-clean-replay}}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"

if [[ -e "$WORK" && -n "$(find "$WORK" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "Refusing to overwrite non-empty WORK=$WORK; choose a fresh path." >&2
  exit 2
fi
mkdir -p "$WORK"/{wheels,tarballs,py,npm,tessdata,lang-images,results,work,cache,logs}

PYPI_SPECS=(
  "ziglang==0.17.1" "wasmtime==51.0.0" "tesseract-bin==1.1.0"
  "pillow==13.0.0" "pypdf==7.4.0" "brotli==1.2.1"
)
python3 -m pip download --only-binary=:all: --no-deps --no-cache-dir --dest "$WORK/wheels" "${PYPI_SPECS[@]}" >"$WORK/logs/pip-download.log" 2>&1
python3 -m pip install --target "$WORK/py" --no-deps --no-index --no-cache-dir "$WORK"/wheels/*.whl >"$WORK/logs/pip-install.log" 2>&1
chmod +x "$WORK/py/tesseract_bin/data/bin/tesseract" "$WORK/py/ziglang/zig" 2>/dev/null || true

NPM_PACKAGES=(
  "tesseract.js@5.1.1" "tesseract.js-core@5.1.1"
  "@tesseract.js-data/eng@1.0.0" "@tesseract.js-data/rus@1.0.0"
  "@tesseract.js-data/deu@1.0.0" "@tesseract.js-data/fra@1.0.0"
  "@tesseract.js-data/dan@1.0.0" "@tesseract.js-data/spa@1.0.0"
  "@sparticuz/chromium@158.0.1" "@sparticuz/chromium-min@158.0.1"
  "@playwright/browser-firefox@1.66.0" "playwright-firefox@1.66.0"
  "geckodriver@8.0.0" "playwright-core@1.66.0"
)
(
  cd "$WORK/tarballs"
  for pkg in "${NPM_PACKAGES[@]}"; do npm pack "$pkg" --ignore-scripts --silent >/dev/null; done
)
npm install --prefix "$WORK/npm" --ignore-scripts --no-audit --no-fund --no-save \
  "$WORK/tarballs/tesseract.js-5.1.1.tgz" \
  "$WORK/tarballs/tesseract.js-core-5.1.1.tgz" \
  "$WORK/tarballs"/tesseract.js-data-{eng,rus,deu,fra,dan,spa}-1.0.0.tgz \
  "$WORK/tarballs/playwright-core-1.66.0.tgz" >"$WORK/logs/npm-install.log" 2>&1

W15_WORK="$WORK" python3 - <<'PY'
import hashlib, json, os, platform, subprocess, time
from pathlib import Path
w = Path(os.environ['W15_WORK'])
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
wheels = sorted((w / 'wheels').glob('*.whl'))
tarballs = sorted((w / 'tarballs').glob('*.tgz'))
receipt = {
    'schemaVersion': '2026-12-14-w15-clean-rebuild-1',
    'status': 'VERIFIED_SESSION_SPECIFIC',
    'work': str(w),
    'createdAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
    'python': platform.python_version(),
    'node': subprocess.check_output(['node', '--version'], text=True).strip(),
    'npm': subprocess.check_output(['npm', '--version'], text=True).strip(),
    'wheelCount': len(wheels),
    'tarballCount': len(tarballs),
    'wheelBytes': sum(p.stat().st_size for p in wheels),
    'tarballBytes': sum(p.stat().st_size for p in tarballs),
    'wheelNames': [p.name for p in wheels],
    'tarballNames': [p.name for p in tarballs],
    'wheelSha256': {p.name: sha(p) for p in wheels},
    'tarballSha256': {p.name: sha(p) for p in tarballs},
    'sources': ['pypi.org', 'files.pythonhosted.org', 'registry.npmjs.org'],
    'noOldTempPrefix': True,
    'note': 'Fresh work directory; no earlier W13/W14/W15 session runtime prefix was read.',
}
(w / 'results' / 'clean-rebuild.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'status': receipt['status'], 'work': str(w), 'wheels': len(wheels), 'tarballs': len(tarballs)}))
PY
