#!/usr/bin/env bash
# Portable, non-root launcher for the ORIGINAL Playwright WebKit 2388 WPE MiniBrowser.
# It does not modify the official archive: it only supplies a self-contained
# Debian 12 runtime via environment variables and execs the original binary.
set -euo pipefail
LIBS_ROOT="${ARENA_WEBKIT_LIBS_ROOT:?ARENA_WEBKIT_LIBS_ROOT must be set}"
BROWSER_DIR="${ARENA_WEBKIT_BROWSER_DIR:?ARENA_WEBKIT_BROWSER_DIR must be set}"
WPE="$BROWSER_DIR/minibrowser-wpe"
LIB="$LIBS_ROOT/usr/lib/x86_64-linux-gnu"
LIB2="$LIBS_ROOT/lib/x86_64-linux-gnu"

export LD_LIBRARY_PATH="$LIB:$LIB2:$WPE/lib:$WPE/sys/lib"
export WEBKIT_EXEC_PATH="$WPE/bin"
export WEBKIT_INJECTED_BUNDLE_PATH="$WPE/lib"
export WEBKIT_INSPECTOR_RESOURCES_PATH="$WPE/share"
export WEBKIT_FORCE_COMPLEX_TEXT=1
export WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1

export GST_PLUGIN_PATH="$LIB/gstreamer-1.0"
export GST_PLUGIN_SCANNER="$LIB/gstreamer1.0/gstreamer-1.0/gst-plugin-scanner"
export GST_REGISTRY="${ARENA_WEBKIT_GST_REGISTRY:-/tmp/arena-webkit-gst-registry.bin}"
export GIO_EXTRA_MODULES="$LIB/gio/modules"
export GSETTINGS_SCHEMA_DIR="$LIBS_ROOT/usr/share/glib-2.0/schemas"
export GDK_PIXBUF_MODULEDIR="$LIB/gdk-pixbuf-2.0/2.10.0/loaders"
export GDK_PIXBUF_MODULE_FILE="$LIB/gdk-pixbuf-2.0/2.10.0/loaders.cache"
export XDG_DATA_DIRS="$LIBS_ROOT/usr/share"
export FONTCONFIG_PATH="$LIBS_ROOT/etc/fonts"
export FONTCONFIG_FILE="$LIBS_ROOT/etc/fonts/fonts.conf"
export LIBGL_ALWAYS_SOFTWARE=1
export LIBGL_DRIVERS_PATH="$LIB/dri"
export __EGL_VENDOR_LIBRARY_DIRS="$LIBS_ROOT/usr/share/glvnd/egl_vendor.d"
export EGL_PLATFORM=surfaceless
export XDG_RUNTIME_DIR="${ARENA_WEBKIT_XDG_RUNTIME_DIR:-/tmp/arena-webkit-xdg-runtime}"
mkdir -p "$XDG_RUNTIME_DIR" && chmod 700 "$XDG_RUNTIME_DIR"

exec "$WPE/bin/MiniBrowser" "$@"
