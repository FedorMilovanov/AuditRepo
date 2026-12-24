#!/usr/bin/env bash
# Build a DIAGNOSTIC-ONLY libs root whose usr/bin shadows bwrap,
# xdg-dbus-proxy and flatpak-spawn with logging shims. The real install is
# never modified. Used only to measure which helper paths WPE requests.
set -euo pipefail
umask 077
INSTALL_RAW=""
OUT_RAW=""
RUNTIME_LIBS_ROOT=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --install) [[ $# -ge 2 ]] || { echo "--install requires a path" >&2; exit 2; }; INSTALL_RAW="$2"; shift 2;;
    --out) [[ $# -ge 2 ]] || { echo "--out requires a path" >&2; exit 2; }; OUT_RAW="$2"; shift 2;;
    --runtime-libs-root) [[ $# -ge 2 ]] || { echo "--runtime-libs-root requires a path" >&2; exit 2; }; RUNTIME_LIBS_ROOT="$2"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$INSTALL_RAW" && -n "$OUT_RAW" ]] || {
  echo "usage: $0 --install DIR --out DIR [--runtime-libs-root ABSOLUTE_IN_SANDBOX_PATH]" >&2; exit 2; }

assert_lexically_safe_path() {
  local raw="$1" label="$2" p cur part
  [[ "$raw" == /* ]] && p="$raw" || p="$PWD/$raw"
  IFS='/' read -r -a parts <<< "$p"
  cur=""
  for part in "${parts[@]}"; do
    [[ -z "$part" || "$part" == "." ]] && continue
    if [[ "$part" == ".." ]]; then
      echo "refusing parent traversal in $label path: $raw" >&2; exit 2
    fi
    cur="$cur/$part"
    if [[ -L "$cur" ]]; then
      echo "refusing symlink component in original $label path: $cur" >&2; exit 2
    fi
  done
}

assert_lexically_safe_path "$INSTALL_RAW" INSTALL
assert_lexically_safe_path "$OUT_RAW" OUT
INSTALL="$(realpath -e -- "$INSTALL_RAW")"
OUT="$(realpath -m -- "$OUT_RAW")"
REPO="$(realpath "$(dirname "$0")/../..")"
case "$INSTALL" in "$REPO"|"$REPO"/*) echo "refusing install inside repository: $INSTALL" >&2; exit 2;; esac
case "$OUT" in "$REPO"|"$REPO"/*|"$INSTALL"|"$INSTALL"/*) echo "refusing diagnostic output inside repository/install: $OUT" >&2; exit 2;; esac
[[ -d "$INSTALL" && ! -L "$INSTALL" ]] || { echo "invalid install directory: $INSTALL" >&2; exit 2; }
LIBS="$INSTALL/libs"
[[ -d "$LIBS" && ! -L "$LIBS" ]] || { echo "invalid bundled libraries directory: $LIBS" >&2; exit 2; }
[[ -d "$LIBS/usr/bin" && ! -L "$LIBS/usr/bin" ]] || { echo "missing real bundled usr/bin directory: $LIBS/usr/bin" >&2; exit 2; }
if [[ -z "$RUNTIME_LIBS_ROOT" ]]; then RUNTIME_LIBS_ROOT="$LIBS"; fi
[[ "$RUNTIME_LIBS_ROOT" =~ ^/[A-Za-z0-9._/-]+$ ]] || { echo "runtime libs root must be a simple absolute path: $RUNTIME_LIBS_ROOT" >&2; exit 2; }
case "$RUNTIME_LIBS_ROOT" in */../*|*/..) echo "runtime libs root may not contain parent traversal: $RUNTIME_LIBS_ROOT" >&2; exit 2;; esac

if [[ -e "$OUT" && ! -d "$OUT" ]]; then echo "refusing non-directory OUT=$OUT" >&2; exit 2; fi
if [[ -d "$OUT" && -n "$(find "$OUT" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "refusing non-empty OUT=$OUT; choose a fresh private dir" >&2; exit 2
fi
if [[ -e "$OUT" ]]; then rmdir -- "$OUT"; fi
mkdir -m 700 -p -- "$OUT/usr/bin"

# The diagnostic root uses paths as they will appear inside bwrap. Its links
# must not point back to the host's /tmp or /home/user install spelling.
for d in bin etc lib; do ln -s "$RUNTIME_LIBS_ROOT/$d" "$OUT/$d"; done
for d in lib sbin share; do ln -s "$RUNTIME_LIBS_ROOT/usr/$d" "$OUT/usr/$d"; done
shopt -s nullglob
for f in "$LIBS/usr/bin"/*; do
  n="$(basename "$f")"
  case "$n" in bwrap|xdg-dbus-proxy|flatpak-spawn) continue;; esac
  ln -s "$RUNTIME_LIBS_ROOT/usr/bin/$n" "$OUT/usr/bin/$n"
done

LIBS_RUNTIME_SH="$(printf '%q' "$RUNTIME_LIBS_ROOT")"
for n in bwrap xdg-dbus-proxy; do
  cat > "$OUT/usr/bin/$n" <<EOF
#!/bin/sh
printf '%s %s %s\\n' "\$(date -u +%Y-%m-%dT%H:%M:%SZ)" '$n' "\$*" >> "\${ARENA_WEBKIT_STATE_DIR:-/tmp}/shim-calls.log"
exec $LIBS_RUNTIME_SH/usr/bin/$n "\$@"
EOF
  chmod 700 "$OUT/usr/bin/$n"
done
cat > "$OUT/usr/bin/flatpak-spawn" <<'EOF'
#!/bin/sh
printf '%s %s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" 'flatpak-spawn' "$*" >> "${ARENA_WEBKIT_STATE_DIR:-/tmp}/shim-calls.log"
# Arena has no Flatpak portal; return failure exactly at the helper boundary.
exit 1
EOF
chmod 700 "$OUT/usr/bin/flatpak-spawn"

echo "diagnostic shim root: $OUT"
echo "  bwrap/xdg-dbus-proxy -> runtime-mounted real binaries, with logging"
echo "  flatpak-spawn -> logging shim, exit 1"
