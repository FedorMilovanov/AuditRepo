#!/usr/bin/env bash
# Reproduce both internal-sandbox diagnostics.  DIAGNOSTIC ONLY: this wrapper
# binds /home/user (including historical trees) into a bwrap namespace; it is
# not the clean-install proof and is not used for acceptance.
set -euo pipefail
INSTALL="$(realpath "${1:-/home/user/arena-webkit-clean3}")"
REPO="$(realpath "$(dirname "$0")/../..")"
SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
DIAG="$INSTALL/.cache/diagnostic-libs"
STATE="$INSTALL/.cache"
BWRAP="$INSTALL/libs/usr/bin/bwrap"

"$SCRIPTS/make-sandbox-shim-root.sh" --install "$INSTALL" --out "$DIAG"

run_probe() {
  local mode="$1" outfile="$2" logfile="$3" extra=()
  rm -f "$STATE/shim-calls.log"
  if [[ "$mode" == forced-flatpak-info ]]; then
    cat > /tmp/fake-flatpak-info <<'EOF'
[Application]
name=arena-webkit-audit
runtime=org.freedesktop.Platform/x86_64/23.08
EOF
    extra=(--bind /tmp/fake-flatpak-info /.flatpak-info)
  fi
  "$BWRAP" \
    --die-with-parent --new-session --unshare-all --share-net \
    --hostname arena-webkit-portal-probe --clearenv \
    --setenv PATH "/usr/local/bin:/usr/bin:/bin:$INSTALL/libs/usr/bin" \
    --setenv HOME "$INSTALL" --setenv TMPDIR "$INSTALL/.cache/tmp" \
    --setenv LANG C.UTF-8 --setenv LC_ALL C.UTF-8 \
    --setenv NODE_PATH "$INSTALL/node/node_modules" \
    --setenv PLAYWRIGHT_BROWSERS_PATH "$INSTALL/browsers" \
    --setenv ARENA_WEBKIT_INSTALL "$INSTALL" \
    --setenv ARENA_WEBKIT_DIAG_LIBS "$DIAG" \
    --setenv ARENA_WEBKIT_STATE_DIR "$STATE" \
    --setenv WEBKIT_USE_PORTAL 1 \
    --setenv G_MESSAGES_DEBUG all --setenv DEBUG pw:browser \
    --setenv ARENA_PORTAL_PROBE "$mode" \
    --setenv ARENA_SANDBOX_AUDIT_OUT "$outfile" \
    --ro-bind /usr /usr --ro-bind /usr/local /usr/local \
    --ro-bind /etc /etc --ro-bind /sys /sys \
    --symlink usr/bin /bin --symlink usr/lib /lib \
    --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin \
    --proc /proc --dev /dev --tmpfs /dev/shm \
    --tmpfs /tmp --tmpfs /run --bind /home/user /home/user \
    "${extra[@]}" --chdir "$INSTALL" \
    -- node "$SCRIPTS/internal-sandbox-audit.cjs" \
    > "$logfile" 2>&1
  echo "  $mode -> $logfile"
  if [[ -f "$STATE/shim-calls.log" ]]; then
    echo "  shim calls:"; sed 's/^/    /' "$STATE/shim-calls.log"
  fi
  grep -iE 'flatpak-spawn --sandbox is not usable|Unknown logging channel|conclusion=' "$logfile" | tail -5 || true
}

echo "== baseline (no /.flatpak-info, WEBKIT_USE_PORTAL=1) =="
run_probe baseline internal-sandbox-audit-baseline.json "$INSTALL/results/internal-sandbox-baseline.log"
echo "== forced fake Flatpak marker (portal path attempted) =="
run_probe forced-flatpak-info internal-sandbox-audit-forced-portal.json "$INSTALL/results/internal-sandbox-forced-portal.log"
echo "done"
