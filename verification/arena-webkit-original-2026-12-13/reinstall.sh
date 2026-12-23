#!/usr/bin/env bash
# Clean, documented, non-root reinstall of ORIGINAL Playwright WebKit 2388/27.2.
#
# Usage:
#   ./reinstall.sh --material <dir with the 2 pinned archives + SHA256SUMS.txt> \
#                  --target <fresh separate install dir>
#
# It deletes ONLY <target> (the experimental runtime), never the material,
# never the repo, never a shared cache. No sudo, no apt, no CDN.
set -euo pipefail
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
START_TS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
START_NS="$(date +%s.%N)"
MATERIAL_RAW=""
TARGET_RAW=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --material) MATERIAL_RAW="$2"; shift 2;;
    --target) TARGET_RAW="$2"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$MATERIAL_RAW" && -n "$TARGET_RAW" ]] || { echo "usage: $0 --material DIR --target DIR" >&2; exit 2; }

# W16-AUDIT-14/06: inspect the ORIGINAL target and every parent component
# before realpath -m removes a symlink. Dangling symlinks are rejected too.
assert_lexically_safe_path() {
  local raw="$1" label="$2" p cur part
  [[ "$raw" == /* ]] && p="$raw" || p="$PWD/$raw"
  IFS='/' read -r -a parts <<< "$p"
  cur=""
  for part in "${parts[@]}"; do
    [[ -z "$part" || "$part" == "." ]] && continue
    if [[ "$part" == ".." ]]; then
      echo "refusing parent traversal in $label: $raw" >&2
      exit 2
    fi
    cur="$cur/$part"
    if [[ -L "$cur" ]]; then
      echo "refusing symlink component in original $label path: $cur" >&2
      exit 2
    fi
  done
}
assert_lexically_safe_path "$TARGET_RAW" TARGET
assert_lexically_safe_path "$MATERIAL_RAW" MATERIAL
MATERIAL="$(realpath "$MATERIAL_RAW")"; TARGET="$(realpath -m "$TARGET_RAW")"
REPO_ROOT="$(realpath "$SCRIPTS/../..")"

# W16-AUDIT-14 / W16-IA-004 / W16-IA-005: reject unsafe target relationships
# before any deletion, and verify independent trusted pins (not the
# material-provided SHA256SUMS) before extraction or installer execution.
if [[ -L "$TARGET" ]]; then echo "refusing symlink TARGET=$TARGET" >&2; exit 2; fi
if [[ -e "$TARGET" && -n "$(find "$TARGET" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "refusing non-empty TARGET=$TARGET; choose a fresh private dir" >&2; exit 2
fi
case "$TARGET" in
  "$MATERIAL"|"$MATERIAL"/*|"$SCRIPTS"|"$SCRIPTS"/*|"$REPO_ROOT"|"$REPO_ROOT"/*)
    echo "refusing TARGET inside MATERIAL/SCRIPTS/REPO: $TARGET" >&2; exit 2;;
esac
case "$MATERIAL" in
  "$TARGET"|"$TARGET"/*) echo "refusing MATERIAL inside TARGET: $MATERIAL" >&2; exit 2;;
esac

EXPECTED_ZIP="b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba"
EXPECTED_LIBS="fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4"
echo "== 1. verify pinned archives against repository trust anchors =="
ACTUAL_ZIP="$(sha256sum "$MATERIAL/webkit-debian-12.zip" | cut -d' ' -f1)"
ACTUAL_LIBS="$(sha256sum "$MATERIAL/webkit-debian12-libs.tar.gz" | cut -d' ' -f1)"
[[ "$ACTUAL_ZIP" == "$EXPECTED_ZIP" ]] || { echo "ZIP SHA mismatch: $ACTUAL_ZIP" >&2; exit 2; }
[[ "$ACTUAL_LIBS" == "$EXPECTED_LIBS" ]] || { echo "LIBS SHA mismatch: $ACTUAL_LIBS" >&2; exit 2; }
unzip -tqq "$MATERIAL/webkit-debian-12.zip"

echo "== 2. create ONLY a fresh private experimental runtime dir =="
if [[ -e "$TARGET" ]]; then rmdir "$TARGET"; fi
mkdir -p "$TARGET/browsers/webkit-2388" "$TARGET/libs" "$TARGET/node" \
         "$TARGET/.cache" "$TARGET/results"

echo "== 3. extract official browser (unmodified) =="
unzip -q "$MATERIAL/webkit-debian-12.zip" -d "$TARGET/browsers/webkit-2388"
touch "$TARGET/browsers/webkit-2388/INSTALLATION_COMPLETE"
chmod +x "$TARGET/browsers/webkit-2388/pw_run.sh" \
         "$TARGET/browsers/webkit-2388/minibrowser-gtk/MiniBrowser" \
         "$TARGET/browsers/webkit-2388/minibrowser-wpe/MiniBrowser"

echo "== 4. extract runtime bundle and make it self-contained =="
tar -xzf "$MATERIAL/webkit-debian12-libs.tar.gz" -C "$TARGET/libs"
python3 "$SCRIPTS/prepare-runtime.py" --libs "$TARGET/libs" --state "$TARGET/.cache"

echo "== 5. install pinned Playwright (registry.npmjs.org only) =="
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
  npm install --prefix "$TARGET/node" --no-audit --no-fund playwright@1.65.2

echo "== 6. install unified launcher =="
cp "$SCRIPTS/launcher.sh" "$TARGET/launcher.sh"
chmod +x "$TARGET/launcher.sh"

echo "== 7. exhaustive dependency / ABI / hidden-path audit =="
python3 "$SCRIPTS/audit-dependencies.py" \
  --libs "$TARGET/libs" --browser-dir "$TARGET/browsers/webkit-2388" \
  --out "$TARGET/results/dependency-audit.json"

echo "== 8. 10-part acceptance =="
NODE_PATH="$TARGET/node/node_modules" \
ARENA_WEBKIT_INSTALL="$TARGET" ARENA_WEBKIT_MATERIAL="$MATERIAL" \
ARENA_AUDIT_REPO="$(cd "$SCRIPTS/../../.." && pwd)" \
  node "$SCRIPTS/acceptance.cjs"

echo "== 9. real-interaction smoke (mouse/pointer/touch/keyboard/nav/DOM/CSS/SVG/shot/trace) =="
NODE_PATH="$TARGET/node/node_modules" ARENA_WEBKIT_INSTALL="$TARGET" \
ARENA_INTERACTIONS_OUT=interactions-clean.json \
  node "$SCRIPTS/smoke.cjs"

echo "== 10. record reinstall receipt =="
END_NS="$(date +%s.%N)"
END_TS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
BYTES="$(du -sb "$TARGET" | cut -f1)"
python3 - "$TARGET" "$MATERIAL" "$START_TS" "$END_TS" "$START_NS" "$END_NS" "$BYTES" <<'PY'
import json, os, sys
target, material, start, end, s, e, size = sys.argv[1:]
res = os.path.join(target, 'results')
acc = json.load(open(os.path.join(res, 'acceptance.json')))
itr = json.load(open(os.path.join(res, 'interactions-clean.json')))
dep = json.load(open(os.path.join(res, 'dependency-audit.json')))
out = {
  'startedAt': start, 'finishedAt': end,
  'durationSeconds': round(float(e) - float(s), 3),
  'installBytes': int(size),
  'installMiB': round(int(size) / 1048576, 1),
  'target': target, 'material': material,
  'materialSource': 'api.github.com raw Contents API; immutable blobs in branch history; no new Actions run',
  'commands': [
    'python3 fetch-material-from-github.py --out <material>',
    './reinstall.sh --material <material> --target <fresh separate install dir>',
  ],
  'versions': {'playwright': '1.65.2', 'webkitRevision': 2388,
               'browserVersion': '27.2', 'glibc': '2.36', 'os': 'Debian 12 x86_64'},
  'checksums': {
    'webkit-debian-12.zip': 'b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba',
    'webkit-debian12-libs.tar.gz': 'fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4',
  },
  'acceptanceOk': acc['ok'], 'acceptanceParts': len(acc['parts']),
  'interactionOk': itr['ok'], 'interactionChecks': len(itr['checks']),
  'dependencyAuditOk': dep['ok'], 'declaredSonamesAfterPrune': dep['declaredSonames'],
  'bundleElfFiles': dep['bundleElfFiles'], 'browserElfFiles': dep['originalBrowserElfFiles'],
  'limits': [
    'Headless WPE/software-Mesa only; no GPU, headful, physical-device or mobile-Safari claim.',
    'WebKit internal OS process sandbox NOT available in this build; external bwrap wrapper is separate.',
    'Network namespace shared in external bwrap mode for localhost fixtures.',
    'Runtime bundle is a captured Debian 12 dependency set, not an official Playwright artifact.',
  ],
}
open(os.path.join(res, 'reinstall.json'), 'w').write(json.dumps(out, indent=2) + '\n')
print(json.dumps({k: out[k] for k in ['durationSeconds','installMiB','acceptanceOk','interactionOk','dependencyAuditOk']}, indent=2))
PY

echo "== done: $TARGET =="
