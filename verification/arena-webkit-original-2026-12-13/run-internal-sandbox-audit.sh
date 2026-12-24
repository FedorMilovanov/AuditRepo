#!/usr/bin/env bash
# Reproduce baseline and forced-portal diagnostics for WebKit's OWN process
# sandbox. The install is mounted read-only; only a fresh private state overlay
# and a new, run-owned results directory are writable inside the namespace.
# This does NOT establish WebKit's internal sandbox; it probes for helper use.
set -euo pipefail
umask 077
SCRIPTS="$(cd "$(dirname "$0")" && pwd -P)"
REPO="$(realpath "$SCRIPTS/../..")"
INSTALL_RAW="${1:-}"
[[ -n "$INSTALL_RAW" ]] || { echo "usage: $0 <WebKit install outside the repository>" >&2; exit 2; }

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
INSTALL="$(realpath -e -- "$INSTALL_RAW")"
case "$INSTALL" in
  "$REPO"|"$REPO"/*) echo "refusing WebKit install inside repository: $INSTALL" >&2; exit 2;;
esac
[[ -d "$INSTALL" && ! -L "$INSTALL" ]] || { echo "invalid WebKit install: $INSTALL" >&2; exit 2; }
for p in "$INSTALL/libs/usr/bin/bwrap" "$INSTALL/node/node_modules" "$INSTALL/browsers/webkit-2388" "$INSTALL/.cache" "$INSTALL/results"; do
  assert_lexically_safe_path "$p" "WebKit runtime component"
done
BWRAP="$INSTALL/libs/usr/bin/bwrap"
[[ -f "$BWRAP" && -x "$BWRAP" && ! -L "$BWRAP" ]] || { echo "missing reviewed regular bwrap binary: $BWRAP" >&2; exit 2; }
for d in "$INSTALL/node/node_modules" "$INSTALL/browsers/webkit-2388" "$INSTALL/.cache" "$INSTALL/results"; do
  [[ -d "$d" && ! -L "$d" ]] || { echo "missing or unsafe WebKit runtime directory: $d" >&2; exit 2; }
done
[[ -w "$INSTALL/results" ]] || { echo "install results directory is not writable: $INSTALL/results" >&2; exit 2; }
RESULTS_ROOT="$INSTALL/results"
RESULTS="$(mktemp -d "$RESULTS_ROOT/internal-sandbox-audit.XXXXXXXX")"
chmod 700 "$RESULTS"

WORK="$(mktemp -d /tmp/arena-webkit-internal-audit.XXXXXXXX)"
DIAG="$WORK/diagnostic-libs"
STATE="$WORK/state"
FAKE_FLATPAK_INFO="$WORK/fake-flatpak-info"
mkdir -m 700 "$STATE" "$STATE/home" "$STATE/tmp"
cleanup() {
  case "$WORK" in /tmp/arena-webkit-internal-audit.*) rm -rf -- "$WORK";; esac
}
trap cleanup EXIT

# Diagnostic shims resolve the real helper paths through the read-only mount
# spelling visible inside the namespace, not the host's /tmp install path.
"$SCRIPTS/make-sandbox-shim-root.sh" \
  --install "$INSTALL" --out "$DIAG" --runtime-libs-root /arena/install/libs

cat > "$FAKE_FLATPAK_INFO" <<'EOF'
[Application]
name=arena-webkit-audit
runtime=org.freedesktop.Platform/x86_64/23.08
EOF
chmod 600 "$FAKE_FLATPAK_INFO"

run_probe() {
  local mode="$1" outfile="$2" logfile="$3" extra=()
  [[ ! -e "$RESULTS/$outfile" && ! -L "$RESULTS/$outfile" && ! -e "$RESULTS/$logfile" && ! -L "$RESULTS/$logfile" ]] || {
    echo "refusing to overwrite an audit output: $RESULTS/$outfile or $RESULTS/$logfile" >&2; return 2; }
  rm -f -- "$STATE/shim-calls.log"
  if [[ "$mode" == forced-flatpak-info ]]; then
    extra=(--ro-bind "$FAKE_FLATPAK_INFO" /.flatpak-info)
  fi
  "$BWRAP" \
    --die-with-parent --new-session --unshare-all \
    --hostname arena-webkit-portal-probe --clearenv \
    --setenv PATH "/arena/diag/usr/bin:/usr/local/bin:/usr/bin:/bin" \
    --setenv HOME /arena/install/.cache/home \
    --setenv TMPDIR /arena/install/.cache/tmp \
    --setenv LANG C.UTF-8 --setenv LC_ALL C.UTF-8 \
    --setenv NODE_PATH /arena/install/node/node_modules \
    --setenv PLAYWRIGHT_BROWSERS_PATH /arena/install/browsers \
    --setenv ARENA_WEBKIT_INSTALL /arena/install \
    --setenv ARENA_WEBKIT_DIAG_LIBS /arena/diag \
    --setenv ARENA_WEBKIT_STATE_DIR /arena/install/.cache \
    --setenv WEBKIT_USE_PORTAL 1 \
    --setenv G_MESSAGES_DEBUG all --setenv DEBUG pw:browser \
    --setenv ARENA_PORTAL_PROBE "$mode" \
    --setenv ARENA_SANDBOX_AUDIT_OUT "$outfile" \
    --ro-bind /usr /usr --ro-bind /usr/local /usr/local \
    --ro-bind /etc /etc --ro-bind /sys /sys \
    --symlink usr/bin /bin --symlink usr/lib /lib \
    --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin \
    --proc /proc --dev /dev --tmpfs /dev/shm --tmpfs /tmp \
    --dir /arena \
    --ro-bind "$INSTALL" /arena/install \
    --bind "$STATE" /arena/install/.cache \
    --bind "$RESULTS" /arena/install/results \
    --ro-bind "$DIAG" /arena/diag \
    --ro-bind "$SCRIPTS" /arena/webkit-scripts \
    "${extra[@]}" --chdir /arena/install \
    -- node /arena/webkit-scripts/internal-sandbox-audit.cjs \
    > "$RESULTS/$logfile" 2>&1
  echo "  $mode -> $RESULTS/$logfile"
  if [[ -f "$STATE/shim-calls.log" ]]; then
    echo "  shim calls:"; sed 's/^/    /' "$STATE/shim-calls.log"
  fi
  grep -iE 'flatpak-spawn --sandbox is not usable|Unknown logging channel|conclusion=' "$RESULTS/$logfile" | tail -5 || true
}

echo "== baseline (no /.flatpak-info, WEBKIT_USE_PORTAL=1) =="
run_probe baseline internal-sandbox-audit-baseline.json internal-sandbox-baseline.log
echo "== forced fake Flatpak marker (portal path attempted) =="
run_probe forced-flatpak-info internal-sandbox-audit-forced-portal.json internal-sandbox-forced-portal.log
echo "done; fresh receipts are in $RESULTS"
