#!/usr/bin/env bash
# Unified portable launcher for the ORIGINAL Playwright WebKit 2388 / 27.2.
#
# Place this file at the root of a clean install:
#   <install>/launcher.sh
#   <install>/browsers/webkit-2388/   (unmodified official ZIP)
#   <install>/libs/                   (prepared Debian 12 runtime bundle)
#   <install>/node/                   (playwright@1.65.2)
#
# Override any root with ARENA_WEBKIT_LIBS_ROOT / ARENA_WEBKIT_BROWSER_DIR /
# ARENA_WEBKIT_STATE_DIR. No sudo, no apt, no system library cache changes.
#
# The official pw_run.sh and minibrowser-wpe/MiniBrowser wrapper overwrite
# LD_LIBRARY_PATH, so this launcher execs the ORIGINAL
# minibrowser-wpe/bin/MiniBrowser directly with the runtime bundle prepended.
# It does NOT modify any file from the official archive.
#
# SECURITY NOTE: this launcher deliberately does NOT export
# WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS.  The official WPE build in this
# archive has NO usable internal OS process sandbox in Arena: the GTK build's
# WTF::shouldUseBubblewrap() is compiled to return false, the WPE build does
# not export it, Flatpak portal / flatpak-spawn are absent, and namespace
# measurements show MiniBrowser, WPEWebProcess and WPENetworkProcess share the
# launcher's user/pid/mnt/net/ipc namespaces.  An earlier bwrap-shim result
# was INCONCLUSIVE because the launcher prepends the bundle's usr/bin to PATH.
# A corrected shim + binary/namespace audit is recorded in the strict re-audit.
# For an external OS sandbox use ../sandbox-run.sh, which wraps the entire
# Playwright command; that is NOT WebKit's own browser sandbox.  See README.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIBS_ROOT="${ARENA_WEBKIT_LIBS_ROOT:-$ROOT/libs}"
BROWSER_DIR="${ARENA_WEBKIT_BROWSER_DIR:-$ROOT/browsers/webkit-2388}"
STATE_DIR="${ARENA_WEBKIT_STATE_DIR:-$ROOT/.cache}"
WPE="$BROWSER_DIR/minibrowser-wpe"
LIB="$LIBS_ROOT/usr/lib/x86_64-linux-gnu"
LIB2="$LIBS_ROOT/lib/x86_64-linux-gnu"

mkdir -p "$STATE_DIR/xdg-runtime" "$STATE_DIR/xdg-cache" "$STATE_DIR/fontconfig" "$STATE_DIR/tmp"
chmod 700 "$STATE_DIR/xdg-runtime" "$STATE_DIR/tmp"

# Keep all temporary files inside the install; never depend on a session /tmp.
export TMPDIR="$STATE_DIR/tmp"
export PATH="$LIBS_ROOT/usr/bin:$PATH"
export LD_LIBRARY_PATH="$LIB:$LIB2:$WPE/lib:$WPE/sys/lib"
export WEBKIT_EXEC_PATH="$WPE/bin"
export WEBKIT_INJECTED_BUNDLE_PATH="$WPE/lib"
export WEBKIT_INSPECTOR_RESOURCES_PATH="$WPE/share"
export WEBKIT_FORCE_COMPLEX_TEXT=1

export GST_PLUGIN_PATH="$LIB/gstreamer-1.0"
export GST_PLUGIN_SCANNER="$LIB/gstreamer1.0/gstreamer-1.0/gst-plugin-scanner"
export GST_REGISTRY="$STATE_DIR/gst-registry.bin"
export GIO_EXTRA_MODULES="$LIB/gio/modules"
export GSETTINGS_SCHEMA_DIR="$LIBS_ROOT/usr/share/glib-2.0/schemas"
export GDK_PIXBUF_MODULEDIR="$LIB/gdk-pixbuf-2.0/2.10.0/loaders"
export GDK_PIXBUF_MODULE_FILE="$LIB/gdk-pixbuf-2.0/2.10.0/loaders.cache"
export XDG_DATA_DIRS="$LIBS_ROOT/usr/share"
export XDG_CACHE_HOME="$STATE_DIR/xdg-cache"
export FONTCONFIG_PATH="$LIBS_ROOT/etc/fonts"
export FONTCONFIG_FILE="$LIBS_ROOT/etc/fonts/fonts.conf"
export LIBGL_ALWAYS_SOFTWARE=1
export LIBGL_DRIVERS_PATH="$LIB/dri"
export __EGL_VENDOR_LIBRARY_DIRS="$LIBS_ROOT/usr/share/glvnd/egl_vendor.d"
export EGL_PLATFORM=surfaceless
export XDG_RUNTIME_DIR="$STATE_DIR/xdg-runtime"

exec "$WPE/bin/MiniBrowser" "$@"
