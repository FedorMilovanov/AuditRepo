#!/usr/bin/env bash
# W13 continuation reproduction recipe. Approved hosts only; isolated /tmp prefix;
# no apt/sudo/system install, no TLS bypass, no unsafe browser flags, no new PR.
set -u
export WORK=${WORK:-/tmp/arena-w13-cont}
ROOT=$(cd "$(dirname "$0")/../../../.." && pwd)
PKG="$ROOT/verification/arena-w13-capability-discovery-2026-12-13/continuation"
SCRIPTS="$PKG/scripts"
W13_BASE=0efb1d3d126837c02f0d351f8d0d4d986bc3edfd
mkdir -p "$WORK"/{tarballs,wheelhouse,cpython,cext,djvu,webgpu,documents,java,rust/src,go-work/src/w13,go-cache,receipts}
export PYTHONPATH="$WORK/site-packages:/tmp/arena-w13-runtime/site-packages:/tmp/arena-w13-runtime/site-packages-w13"
export LD_LIBRARY_PATH=/tmp/arena-w13-smoke/browser/tmp
export VK_ICD_FILENAMES=/tmp/arena-w13-smoke/browser/tmp/vk_swiftshader_icd.json
export VK_DRIVER_FILES=/tmp/arena-w13-smoke/browser/tmp/vk_swiftshader_icd.json
export GOROOT="$WORK/go/go"
export GOPATH="$WORK/go-work"
export GOCACHE="$WORK/go-cache"
export GO111MODULE=off
export RUSTUP_HOME="$WORK/rustup-home"
export CARGO_HOME="$WORK/cargo-home"
export PATH="$WORK/rust/rust/bin:$GOROOT/bin:$PATH"

echo "== registry/package provenance =="
curl -sSL 'https://codeload.github.com/python/cpython/tar.gz/refs/tags/v3.11.2' -o "$WORK/cpython/cpython-3.11.2.tar.gz"
sha256sum "$WORK/cpython/cpython-3.11.2.tar.gz"
npm pack djvu-rs@0.46.0 --ignore-scripts --pack-destination "$WORK/tarballs"
npm pack webgpu@0.6.2 --ignore-scripts --pack-destination "$WORK/tarballs"
npm install --prefix "$WORK/npm" --ignore-scripts --no-audit --no-fund --save-exact \
  "$WORK/tarballs/djvu-rs-0.46.0.tgz" "$WORK/tarballs/webgpu-0.6.2.tgz"
python3 -m pip download --only-binary=:all: --no-cache-dir --disable-pip-version-check \
  --dest "$WORK/wheelhouse" -r "$SCRIPTS/requirements-w13-cont.txt"
python3 -m pip install --no-index --find-links "$WORK/wheelhouse" --target "$WORK/site-packages" \
  --ignore-installed --no-compile --disable-pip-version-check -r "$SCRIPTS/requirements-w13-cont.txt"
python3 -m pip install --no-index --find-links "$WORK/wheelhouse" --target "$WORK/dotnet" \
  --ignore-installed --no-compile --disable-pip-version-check pythonnet==3.2.1 clr-loader==0.3.1
python3 -m pip install --no-index --find-links "$WORK/wheelhouse" --target "$WORK/go" \
  --ignore-installed --no-compile --disable-pip-version-check go-bin==1.27.5
python3 -m pip install --no-index --find-links "$WORK/wheelhouse" --target "$WORK/rust" \
  --ignore-installed --no-compile --disable-pip-version-check rustc-bin==1.100.1

echo "== CPython source headers and C extension =="
tar -xzf "$WORK/cpython/cpython-3.11.2.tar.gz" -C "$WORK/cpython" --no-same-owner
SRC="$WORK/cpython/cpython-3.11.2"
(cd "$SRC" && ./configure --prefix="$WORK/cpython-install" --without-ensurepip)
gcc -O2 -fPIC -shared -I"$SRC/Include" -I"$SRC" "$SCRIPTS/w13_cext.c" \
  -o "$WORK/cext/w13_cext.cpython-311-x86_64-linux-gnu.so"
PYTHONPATH="$WORK/cext:$PYTHONPATH" python3 -c 'import w13_cext,sys; print(w13_cext.add(2,3),sys.version.split()[0])'
python3 "$SCRIPTS/cffi_smoke.py"

echo "== Zig C compiler (W11+ wheel, additive smoke) =="
ZIG=$(python3 -c 'import ziglang,os;print(os.path.join(os.path.dirname(ziglang.__file__),"zig"))')
"$ZIG" version
"$ZIG" cc "$SCRIPTS/zig_c_smoke.c" -o "$WORK/cext/zig_c_smoke" && "$WORK/cext/zig_c_smoke"

echo "== DjVu fixtures and WASM =="
for f in boy.djvu czech.djvu history.djvu DjVu3Spec_bundled.djvu; do
  gh api "repos/matyushkin/djvu-rs/contents/references/djvujs/library/assets/$f?ref=main" \
    -H 'Accept: application/vnd.github.raw' > "$WORK/djvu/$f"
done
sha256sum "$WORK"/djvu/*.djvu
node "$SCRIPTS/djvu_smoke.mjs"
python3 - <<PY
import sys,hashlib
sys.path.insert(0,'/tmp/arena-w13-runtime/site-packages')
from PIL import Image
im=Image.frombytes('RGBA',(192,256),open('$WORK/djvu/boy.rgba','rb').read())
p='$WORK/djvu/boy.png'; im.save(p)
print('png',p,im.size,sum(1 for r,g,b,a in im.getdata() if (r,g,b)!=(255,255,255)),hashlib.sha256(open(p,'rb').read()).hexdigest())
PY
node "$SCRIPTS/djvu_text_smoke.mjs"

echo "== Node Dawn WebGPU =="
env -u LD_LIBRARY_PATH -u VK_ICD_FILENAMES -u VK_DRIVER_FILES -u W13_BACKEND node "$SCRIPTS/webgpu_compute.mjs"
W13_BACKEND=null node "$SCRIPTS/webgpu_compute.mjs"
W13_BACKEND=vulkan node "$SCRIPTS/webgpu_compute.mjs"
node "$SCRIPTS/webgpu_texture.mjs"
node "$SCRIPTS/webgpu_adapter_info.mjs"

echo "== Documents =="
python3 "$SCRIPTS/documents_smoke.py"

echo "== Portable JVM, Go, Rust, .NET =="
JH=$(python3 -c 'import jdk4py;print(jdk4py.JAVA_HOME)')
"$JH/bin/java" -version
python3 "$SCRIPTS/make_java_class.py"
"$JH/bin/java" -cp "$WORK/java" W13
"$GOROOT/bin/go" version
cp "$SCRIPTS/go_main.go" "$GOPATH/src/w13/main.go"
"$GOROOT/bin/go" build -o "$GOPATH/src/w13/hello" w13 && "$GOPATH/src/w13/hello"
GOOS=js GOARCH=wasm "$GOROOT/bin/go" build -o "$GOPATH/src/w13/hello.wasm" w13
rustc --version
rustc -C linker=gcc -C link-self-contained=no "$SCRIPTS/rust_hello.rs" -o "$WORK/rust/src/hello" && "$WORK/rust/src/hello"
"$WORK/site-packages/bin/rustup" --version || true
PYTHONPATH="$WORK/dotnet" python3 "$SCRIPTS/dotnet_smoke.py"

echo "== Package checks and patch =="
python3 "$PKG/check_pr_intersections.py"
python3 "$PKG/build_manifest.py"
python3 "$PKG/verify_receipts.py"
python3 "$ROOT/verification/arena-w13-capability-discovery-2026-12-13/check_links.py"
git -C "$ROOT" diff --check "$W13_BASE" -- "$PKG" ":(exclude)$PKG/CONTINUATION_CHANGES.patch"
git -C "$ROOT" diff --binary --full-index "$W13_BASE" -- "$PKG" ":(exclude)$PKG/CONTINUATION_CHANGES.patch" > "$PKG/CONTINUATION_CHANGES.patch"
echo "patch bytes: $(wc -c < "$PKG/CONTINUATION_CHANGES.patch")"
