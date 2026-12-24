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
umask 077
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
if [[ -e "$TARGET" && ! -d "$TARGET" ]]; then
  echo "refusing TARGET that exists but is not a directory: $TARGET" >&2
  exit 2
fi
if [[ -d "$TARGET" && -n "$(find "$TARGET" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "refusing non-empty TARGET=$TARGET; choose a fresh private dir" >&2; exit 2
fi
case "$TARGET" in
  "$MATERIAL"|"$MATERIAL"/*|"$SCRIPTS"|"$SCRIPTS"/*|"$REPO_ROOT"|"$REPO_ROOT"/*)
    echo "refusing TARGET inside MATERIAL/SCRIPTS/REPO: $TARGET" >&2; exit 2;;
esac
case "$MATERIAL" in
  "$REPO_ROOT"|"$REPO_ROOT"/*) echo "refusing MATERIAL inside repository: $MATERIAL" >&2; exit 2;;
esac
case "$MATERIAL" in
  "$TARGET"|"$TARGET"/*) echo "refusing MATERIAL inside TARGET: $MATERIAL" >&2; exit 2;;
esac

# No archive extraction, target creation, registry request, or package-manager
# invocation is permitted until the immutable Contents-API Playwright source
# and package-tree pins have been independently reviewed.
echo "== 0. verify the WebKit-only immutable API package-source gate =="
python3 "$SCRIPTS/check-playwright-api-source.py" --material "$MATERIAL"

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

echo "== 5. copy pinned Playwright package trees from reviewed API-only material =="
mkdir -p "$TARGET/node/node_modules"
cp -a -- "$MATERIAL/playwright-api-node-modules/node_modules/playwright" "$TARGET/node/node_modules/"
cp -a -- "$MATERIAL/playwright-api-node-modules/node_modules/playwright-core" "$TARGET/node/node_modules/"
python3 "$SCRIPTS/check-playwright-api-source.py" --node-modules "$TARGET/node/node_modules"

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
import datetime, hashlib, json, os, pathlib, sys

target, material, start, end, s, e, size = sys.argv[1:]
target = pathlib.Path(target)
material = pathlib.Path(material)
res = target / 'results'
acc = json.loads((res / 'acceptance.json').read_text())
itr = json.loads((res / 'interactions-clean.json').read_text())
dep = json.loads((res / 'dependency-audit.json').read_text())
expected = {
  'webkit-debian-12.zip': ('b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba', 106290873),
  'webkit-debian12-libs.tar.gz': ('fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4', 198511693),
}
def sha_file(path):
  h = hashlib.sha256()
  with open(path, 'rb') as f:
    for block in iter(lambda: f.read(1024 * 1024), b''):
      h.update(block)
  return h.hexdigest()

if acc.get('ok') is not True or len(acc.get('parts', [])) != 10 or any(x.get('status') != 'PASS' for x in acc['parts']):
  raise SystemExit('refusing successful-install receipt: clean acceptance is not 10/10 PASS')
if itr.get('ok') is not True or len(itr.get('checks', [])) != 13 or any(x.get('status') != 'PASS' for x in itr['checks']):
  raise SystemExit('refusing successful-install receipt: interaction smoke is not 13/13 PASS')
if dep.get('ok') is not True or dep.get('missingLddLibraries') or dep.get('elfsRequiringNewerGlibc'):
  raise SystemExit('refusing successful-install receipt: complete dependency/ABI audit did not pass')
actual_archives = {}
for name, (digest, byte_count) in expected.items():
  p = material / name
  actual = sha_file(p)
  n = p.stat().st_size
  if actual != digest or n != byte_count:
    raise SystemExit(f'refusing successful-install receipt: archive pin mismatch {name} ({actual}, {n})')
  actual_archives[name] = {'sha256': actual, 'bytes': n}
mini = target / 'browsers/webkit-2388/minibrowser-wpe/bin/MiniBrowser'
mini_sha = sha_file(mini)
expected_mini_sha = '9dee6b7db29c45211044a850de213cb27fa4e7ba8b0f5ce7192d05a9135c3fbd'
if mini_sha != expected_mini_sha:
  raise SystemExit(f'refusing successful-install receipt: original MiniBrowser identity mismatch: {mini_sha}')
launcher_sha = sha_file(target / 'launcher.sh')
material_receipt_path = material / '.arena-webkit-material-ready.json'
source_status = 'NOT_TESTED'
material_receipt_sha = None
if material_receipt_path.is_file():
  material_receipt = json.loads(material_receipt_path.read_text())
  archives = material_receipt.get('archives', {})
  if material_receipt.get('status') != 'VERIFIED_SESSION_SPECIFIC' or material_receipt.get('sourceHost') != 'api.github.com' or material_receipt.get('redirectsFollowed') is not False:
    raise SystemExit('material source receipt exists but does not attest API-only, no-redirect retrieval')
  for name, (digest, byte_count) in expected.items():
    item = archives.get(name, {})
    if item.get('sha256') != digest or item.get('bytes') != byte_count:
      raise SystemExit(f'material source receipt archive identity mismatch: {name}')
  source_status = 'VERIFIED_SESSION_SPECIFIC'
  material_receipt_sha = sha_file(material_receipt_path)
else:
  print('WARNING: archive hashes pass, but material source route has no API-only provenance receipt', file=sys.stderr)

finished_at = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z')
out = {
  'startedAt': start, 'finishedAt': end, 'durationSeconds': round(float(e) - float(s), 3),
  'installBytes': int(size), 'installMiB': round(int(size) / 1048576, 1),
  'target': str(target), 'material': str(material),
  'materialSourceStatus': source_status, 'materialSourceReceiptSha256': material_receipt_sha,
  'commands': ['fetch-material-from-github.py --out <fresh material dir>', 'reinstall.sh --material <material> --target <fresh separate install dir>'],
  'versions': {'playwright': '1.65.2', 'webkitRevision': 2388, 'browserVersion': '27.2', 'glibc': '2.36', 'os': 'Debian 12 x86_64'},
  'archives': actual_archives, 'minibrowserSha256': mini_sha, 'launcherSha256': launcher_sha,
  'acceptanceOk': acc['ok'], 'acceptanceParts': len(acc['parts']),
  'interactionOk': itr['ok'], 'interactionChecks': len(itr['checks']),
  'dependencyAuditOk': dep['ok'], 'declaredSonamesAfterPrune': dep['declaredSonames'],
  'bundleElfFiles': dep['bundleElfFiles'], 'browserElfFiles': dep['originalBrowserElfFiles'],
  'limits': [
    'Headless WPE/software-Mesa only; no GPU, headful, physical-device or mobile-Safari claim.',
    'WebKit internal OS process sandbox NOT ESTABLISHED; external bwrap is separate and not run by reinstall.sh.',
    'Runtime bundle is a captured Debian 12 dependency set, not an official Playwright artifact.',
  ],
}
reinstall_path = res / 'reinstall.json'
reinstall_path.write_text(json.dumps(out, indent=2) + '\n')
ready_path = target / '.arena-webkit-ready.json'
if os.path.lexists(ready_path):
  raise SystemExit('refusing to overwrite an existing WebKit readiness receipt')
ready = {
  'schemaVersion': 1, 'generatedAt': finished_at,
  'status': 'VERIFIED_SESSION_SPECIFIC',
  'playwrightVersion': '1.65.2', 'webkitRevision': 2388, 'browserVersion': '27.2',
  'zipSha256': expected['webkit-debian-12.zip'][0],
  'libsSha256': expected['webkit-debian12-libs.tar.gz'][0],
  'minibrowserSha256': mini_sha, 'launcherSha256': launcher_sha,
  'dependencyAuditSha256': sha_file(res / 'dependency-audit.json'),
  'acceptanceSha256': sha_file(res / 'acceptance.json'),
  'interactionSmokeSha256': sha_file(res / 'interactions-clean.json'),
  'acceptanceParts': len(acc['parts']), 'interactionChecks': len(itr['checks']),
  'materialSourceStatus': source_status,
  'limits': out['limits'],
}
tmp = target / '.arena-webkit-ready.json.tmp'
with tmp.open('x') as f:
  json.dump(ready, f, indent=2, sort_keys=True)
  f.write('\n')
os.replace(tmp, ready_path)
print(json.dumps({k: out[k] for k in ['durationSeconds', 'installMiB', 'acceptanceOk', 'interactionOk', 'dependencyAuditOk', 'materialSourceStatus']}, indent=2))
PY

echo "== done: $TARGET =="
