#!/usr/bin/env bash
# Source-gated WebKit install + strict re-audit pipeline.
#
#   ./install-from-github.sh --material <fresh external dir> --target <fresh external dir>
#
# This driver currently fails closed BEFORE network access: the browser/runtime
# archives have immutable Contents-API pins, but Playwright 1.65.2/core do not.
# Do not fetch those packages from registry.npmjs.org. Once a separately
# reviewed immutable Contents-API source tree and independent tree hashes are
# pinned, this driver will fetch only approved API material and copy it offline.
set -euo pipefail
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
REPO="$(realpath "$SCRIPTS/../..")"
MATERIAL_RAW=""
TARGET_RAW=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --material) [[ $# -ge 2 ]] || { echo "--material requires a path" >&2; exit 2; }; MATERIAL_RAW="$2"; shift 2;;
    --target) [[ $# -ge 2 ]] || { echo "--target requires a path" >&2; exit 2; }; TARGET_RAW="$2"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$MATERIAL_RAW" && -n "$TARGET_RAW" ]] || {
  echo "usage: $0 --material <fresh external dir> --target <fresh external dir>" >&2; exit 2; }

# Validate the ORIGINAL spelling before realpath can erase a symlink. This is
# intentionally repeated by fetch-material-from-github.py and reinstall.sh.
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
assert_lexically_safe_path "$MATERIAL_RAW" MATERIAL
assert_lexically_safe_path "$TARGET_RAW" TARGET
MATERIAL="$(realpath -m -- "$MATERIAL_RAW")"
TARGET="$(realpath -m -- "$TARGET_RAW")"

# Fail before making any API call when the install target is not a fresh
# separate runtime, or when the material directory could overwrite caller or
# repository data. An existing empty target is allowed; reinstall.sh removes
# only that empty directory and still refuses all non-empty targets.
if [[ -e "$MATERIAL" || -L "$MATERIAL" ]]; then
  echo "refusing existing MATERIAL; choose a fresh private directory: $MATERIAL" >&2
  exit 2
fi
if [[ -e "$TARGET" && ! -d "$TARGET" ]]; then
  echo "refusing TARGET that exists but is not a directory: $TARGET" >&2
  exit 2
fi
if [[ -d "$TARGET" && -n "$(find "$TARGET" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "refusing non-empty TARGET before network access: $TARGET" >&2
  exit 2
fi
case "$MATERIAL" in
  "$REPO"|"$REPO"/*|"$SCRIPTS"|"$SCRIPTS"/*)
    echo "refusing MATERIAL inside repository/scripts: $MATERIAL" >&2; exit 2;;
esac
case "$TARGET" in
  "$REPO"|"$REPO"/*|"$SCRIPTS"|"$SCRIPTS"/*|"$MATERIAL"|"$MATERIAL"/*)
    echo "refusing TARGET inside repository/scripts/material: $TARGET" >&2; exit 2;;
esac
case "$MATERIAL" in
  "$TARGET"|"$TARGET"/*) echo "refusing MATERIAL inside TARGET: $MATERIAL" >&2; exit 2;;
esac

printf '%s\n' '== 0. check immutable GitHub Contents API Playwright source policy =='
python3 "$SCRIPTS/check-playwright-api-source.py" --policy-only

printf '%s\n' '== 1. fetch pinned material from api.github.com only =='
python3 "$SCRIPTS/fetch-material-from-github.py" --out "$MATERIAL"

printf '%s\n' '== 2. clean install + 10-part acceptance + clean interaction smoke =='
"$SCRIPTS/reinstall.sh" --material "$MATERIAL" --target "$TARGET"

printf '%s\n' '== 3. external bwrap negative controls =='
"$SCRIPTS/sandbox-run.sh" --install "$TARGET" --material "$MATERIAL" -- \
  node /arena/repo/verification/arena-webkit-original-2026-12-13/sandbox-negative-controls.cjs

printf '%s\n' '== 4. external bwrap full interaction smoke =='
ARENA_INTERACTIONS_OUT=interactions-sandboxed.json \
  "$SCRIPTS/sandbox-run.sh" --install "$TARGET" --material "$MATERIAL" -- \
  node /arena/repo/verification/arena-webkit-original-2026-12-13/smoke.cjs

printf '%s\n' '== 5. internal WebKit sandbox diagnostics (baseline + forced portal) =='
"$SCRIPTS/run-internal-sandbox-audit.sh" "$TARGET"

printf '%s\n' '== 6. unchanged full project browser contract on WebKit =='
"$SCRIPTS/run-project-contract-webkit.sh" --install "$TARGET" --repo "$REPO"

printf '%s\n' '== 7. Chromium runtime + unchanged project contract compatibility =='
"$SCRIPTS/run-chromium-compatibility.sh" --install "$TARGET" --repo "$REPO"

printf '%s\n' '== 8. aggregate 10-point verdicts =='
python3 "$SCRIPTS/summarize-results.py" --install "$TARGET" \
  --out "$TARGET/results/strict-reaudit-results.json"

printf '== done: %s ==\n' "$TARGET"
