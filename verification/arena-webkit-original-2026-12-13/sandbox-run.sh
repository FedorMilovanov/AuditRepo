#!/usr/bin/env bash
# Run a WebKit Playwright command inside an EXTERNAL bubblewrap OS sandbox.
#
# This does NOT enable WebKit's own (unavailable) internal process sandbox.
# It isolates the whole Playwright + browser command in new user/pid/mnt/ipc/
# uts/cgroup namespaces and hides all original-session trees.  The network
# namespace is intentionally shared so localhost fixtures keep working.
#
# Usage:
#   ./sandbox-run.sh --install <install> --material <material> -- <command...>
#
# Inside the sandbox the paths are remapped to neutral /arena/* locations:
#   /arena/install, /arena/material, /arena/repo, /arena/home
# so a bind cannot accidentally re-expose the host /home/user tree.
set -euo pipefail

INSTALL=""
MATERIAL=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --install) INSTALL="$(realpath "$2")"; shift 2;;
    --material) MATERIAL="$(realpath "$2")"; shift 2;;
    --) shift; break;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done
[[ -n "$INSTALL" && -n "$MATERIAL" && $# -gt 0 ]] || {
  echo "usage: $0 --install DIR --material DIR -- CMD..." >&2; exit 2; }

REPO="$(realpath "$(dirname "$0")/../..")"
BWRAP="$INSTALL/libs/usr/bin/bwrap"
[[ -x "$BWRAP" ]] || { echo "missing bwrap: $BWRAP" >&2; exit 2; }
mkdir -p "$INSTALL/.cache/tmp"
chmod 700 "$INSTALL/.cache/tmp"

PARENT_NS="$(python3 - <<'PY'
import json, os
names = ['user','pid','mnt','net','ipc','uts','cgroup']
print(json.dumps({n: os.readlink('/proc/self/ns/' + n) for n in names}))
PY
)"
PASSTHROUGH=()
[[ -n "${ARENA_INTERACTIONS_OUT:-}" ]] && PASSTHROUGH+=(--setenv ARENA_INTERACTIONS_OUT "$ARENA_INTERACTIONS_OUT")
[[ -n "${ARENA_SANDBOX_AUDIT_OUT:-}" ]] && PASSTHROUGH+=(--setenv ARENA_SANDBOX_AUDIT_OUT "$ARENA_SANDBOX_AUDIT_OUT")

# W16-AUDIT-20: the active runner owns one unique host marker and one unique
# sandbox-internal marker path. The marker is passed through --clearenv, the
# negative control checks it is invisible inside, and the runner checks that
# the internal marker never became visible on the host. Only its own marker
# is removed, on every exit path.
HOST_MARKER="$(mktemp "${TMPDIR:-/tmp}/arena-host-marker.XXXXXXXX")"
INTERNAL_MARKER="$(mktemp -u "${TMPDIR:-/tmp}/arena-sandbox-internal-marker.XXXXXXXX")"
cleanup_own_marker() {
  if [[ -f "$HOST_MARKER" ]]; then rm -f -- "$HOST_MARKER"; fi
  return 0
}
trap cleanup_own_marker EXIT
printf 'private-host-marker\n' > "$HOST_MARKER"
[[ -f "$HOST_MARKER" ]] || { echo "failed to create host marker" >&2; exit 2; }
[[ ! -e "$INTERNAL_MARKER" ]] || { echo "internal marker path already exists on host" >&2; exit 2; }

# Bind all host sources BEFORE hiding /home/user with a tmpfs; otherwise bwrap
# resolves a source under the hidden tree and re-exposes the whole parent.
set +e
"$BWRAP" \
  --die-with-parent --new-session \
  --unshare-all --share-net \
  --hostname arena-webkit-sandbox \
  --clearenv \
  --setenv PATH "/usr/local/bin:/usr/bin:/bin:/arena/install/libs/usr/bin" \
  --setenv HOME /arena/home \
  --setenv TMPDIR /arena/install/.cache/tmp \
  --setenv LANG C.UTF-8 --setenv LC_ALL C.UTF-8 \
  --setenv NODE_PATH /arena/install/node/node_modules \
  --setenv ARENA_WEBKIT_INSTALL /arena/install \
  --setenv ARENA_WEBKIT_MATERIAL /arena/material \
  --setenv ARENA_AUDIT_REPO /arena/repo \
  --setenv ARENA_PARENT_NS "$PARENT_NS" \
  --setenv ARENA_HOST_PID "$$" \
  --setenv ARENA_HOST_MARKER "$HOST_MARKER" \
  --setenv ARENA_INTERNAL_MARKER "$INTERNAL_MARKER" \
  --setenv ARENA_SANDBOX_MODE external-bwrap \
  --ro-bind /usr /usr \
  --ro-bind /usr/local /usr/local \
  --ro-bind /etc /etc \
  --ro-bind /sys /sys \
  --symlink usr/bin /bin \
  --symlink usr/lib /lib \
  --symlink usr/lib64 /lib64 \
  --symlink usr/sbin /sbin \
  --proc /proc --dev /dev --tmpfs /dev/shm \
  --tmpfs /tmp --tmpfs /run \
  --dir /arena --dir /arena/install --dir /arena/material --dir /arena/repo --dir /arena/home \
  --bind "$INSTALL" /arena/install \
  --ro-bind "$MATERIAL" /arena/material \
  --ro-bind "$REPO" /arena/repo \
  --tmpfs /home/user \
  --chdir /arena/install \
  ${PASSTHROUGH[@]+"${PASSTHROUGH[@]}"} \
  -- "$@"
BWRAP_RC=$?
set -e
[[ -f "$HOST_MARKER" ]] || { echo "host marker disappeared during sandbox run" >&2; exit 2; }
if [[ -e "$INTERNAL_MARKER" ]]; then
  echo "sandbox internal marker leaked to host: $INTERNAL_MARKER" >&2
  exit 2
fi
exit "$BWRAP_RC"
