#!/usr/bin/env bash
# Build a DIAGNOSTIC-ONLY libs root whose usr/bin shadows bwrap,
# xdg-dbus-proxy and flatpak-spawn with logging shims.  The real install is
# never modified.  Used only to answer: does the original WPE WebKit build
# invoke any sandbox helper when WEBKIT_USE_PORTAL=1?
set -euo pipefail
INSTALL=""
OUT=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --install) INSTALL="$(realpath "$2")"; shift 2;;
    --out) OUT="$(realpath -m "$2")"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$INSTALL" && -n "$OUT" ]] || { echo "usage: $0 --install DIR --out DIR" >&2; exit 2; }
LIBS="$INSTALL/libs"
LIBS_SH="$(printf '%q' "$LIBS")"
if [[ -L "$OUT" ]]; then echo "refusing symlink OUT=$OUT" >&2; exit 2; fi
if [[ -e "$OUT" && -n "$(find "$OUT" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  echo "refusing non-empty OUT=$OUT; choose a fresh private dir" >&2; exit 2
fi
if [[ -e "$OUT" ]]; then rmdir "$OUT"; fi
mkdir -p "$OUT/usr/bin"

# Mirror the bundle tree with symlinks; override only usr/bin.
for d in bin etc lib; do ln -s "$LIBS/$d" "$OUT/$d"; done
for d in lib sbin share; do ln -s "$LIBS/usr/$d" "$OUT/usr/$d"; done
for f in "$LIBS/usr/bin"/*; do
  n="$(basename "$f")"
  case "$n" in bwrap|xdg-dbus-proxy|flatpak-spawn) continue;; esac
  ln -s "$f" "$OUT/usr/bin/$n"
done

for n in bwrap xdg-dbus-proxy; do
  cat > "$OUT/usr/bin/$n" <<EOF
#!/bin/sh
printf '%s %s %s\n' "\$(date -u +%Y-%m-%dT%H:%M:%SZ)" '$n' "\$*" >> "\${ARENA_WEBKIT_STATE_DIR:-/tmp}/shim-calls.log"
exec "$LIBS_SH/usr/bin/$n" "\$@"
EOF
  chmod +x "$OUT/usr/bin/$n"
done
cat > "$OUT/usr/bin/flatpak-spawn" <<'EOF'
#!/bin/sh
printf '%s %s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" 'flatpak-spawn' "$*" >> "${ARENA_WEBKIT_STATE_DIR:-/tmp}/shim-calls.log"
# No Flatpak portal exists in Arena; fail like the real missing helper.
exit 1
EOF
chmod +x "$OUT/usr/bin/flatpak-spawn"

echo "diagnostic shim root: $OUT"
echo "  bwrap/xdg-dbus-proxy -> real binaries, with logging"
echo "  flatpak-spawn -> logging shim, exit 1"
