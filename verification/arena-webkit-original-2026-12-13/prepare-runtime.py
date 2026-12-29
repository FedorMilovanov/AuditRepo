#!/usr/bin/env python3
"""Make the extracted Debian 12 runtime bundle self-contained and complete.

Two classes of defect were found in the pinned bundle produced on debian:12:

1. fontconfig / gdk-pixbuf caches contain ABSOLUTE SYSTEM PATHS.  In a
   portable non-root install those either do not exist or silently resolve to
   host files (a hidden session dependency).  Rewritten to install paths.

2. The bundle omits /usr/lib/x86_64-linux-gnu/pulseaudio/libpulsecommon-16.1.so
   while shipping libpulse.so.0 (RUNPATH=/usr/lib/x86_64-linux-gnu/pulseaudio),
   libpulse-simple, libSDL2, libfluidsynth and two GStreamer plugins.  ldd over
   ALL 885 bundle ELFs therefore reports 1 unresolved soname that the earlier
   25-ELF browser-only check missed.  These are OPTIONAL audio/MIDI components;
   headless WPE WebKit does not load them.  Rather than substitute a
   third-party binary, this script deterministically PRUNES the 10 affected
   ELFs and their soname symlinks, so the remaining bundle has ZERO unresolved
   ELF dependencies.  A proper fix (rebuild with the pulseaudio subdir) needs
   the owner's permission to repeat the documented Actions bridge.

Usage:
  python3 prepare-runtime.py --libs <install>/libs --state <install>/.cache

No official WebKit binary, no library soname alias, and no ELF is modified.
"""
import argparse
import json
import os
import re
import sys

p = argparse.ArgumentParser()
p.add_argument('--libs', required=True)
p.add_argument('--state', required=True)
p.add_argument('--keep-incomplete-pulse', action='store_true',
               help='do not prune; leaves 1 unresolved optional soname (diagnostic only)')
a = p.parse_args()
libs = os.path.realpath(a.libs)
state = os.path.realpath(a.state)

fonts_conf = os.path.join(libs, 'etc/fonts/fonts.conf')
loaders_cache = os.path.join(libs, 'usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0/2.10.0/loaders.cache')
changes = []

# --- 1. rewrite absolute host paths -----------------------------------------
if not os.path.isfile(fonts_conf):
    sys.exit('missing ' + fonts_conf)
s = open(fonts_conf, encoding='utf-8').read()
orig = s
s = s.replace('<dir>/usr/share/fonts</dir>', f'<dir>{libs}/usr/share/fonts</dir>')
s = s.replace('<dir>/usr/local/share/fonts</dir>', f'<dir>{libs}/usr/share/fonts</dir>')
s = re.sub(r'\s*<dir>~/\.fonts</dir>', '', s)
s = s.replace('<cachedir>/var/cache/fontconfig</cachedir>',
              f'<cachedir>{state}/fontconfig</cachedir>')
s = re.sub(r'\s*<cachedir>~/\.fontconfig</cachedir>', '', s)
if s != orig:
    open(fonts_conf, 'w', encoding='utf-8').write(s)
    changes.append('etc/fonts/fonts.conf: font dirs + cachedir rewritten to install paths')

if not os.path.isfile(loaders_cache):
    sys.exit('missing ' + loaders_cache)
s = open(loaders_cache, encoding='utf-8').read()
orig = s
s = s.replace('"/usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0',
              '"' + libs + '/usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0')
if s != orig:
    open(loaders_cache, 'w', encoding='utf-8').write(s)
    changes.append('gdk-pixbuf loaders.cache: absolute loader paths rewritten to install paths')

for path in (fonts_conf, loaders_cache):
    text = re.sub(r'<!--.*?-->', '', open(path, encoding='utf-8').read(), flags=re.S)
    leftovers = [m for m in re.findall(r'["<](/(?:usr|etc|var)/[^">]*)', text)
                 if not m.startswith(libs)]
    if leftovers:
        sys.exit('unrewritten host paths in %s: %r' % (path, leftovers[:5]))

# --- 2. prune incomplete optional pulseaudio component ----------------------
PRUNE_REL = [
    'usr/lib/x86_64-linux-gnu/libpulse.so.0',
    'usr/lib/x86_64-linux-gnu/libpulse.so.0.24.2',
    'usr/lib/x86_64-linux-gnu/libpulse-simple.so.0',
    'usr/lib/x86_64-linux-gnu/libpulse-simple.so.0.1.1',
    'usr/lib/x86_64-linux-gnu/libSDL2-2.0.so.0',
    'usr/lib/x86_64-linux-gnu/libSDL2-2.0.so.0.2600.5',
    'usr/lib/x86_64-linux-gnu/libfluidsynth.so.3',
    'usr/lib/x86_64-linux-gnu/libfluidsynth.so.3.1.4',
    'usr/lib/x86_64-linux-gnu/gstreamer-1.0/libgstpulseaudio.so',
    'usr/lib/x86_64-linux-gnu/gstreamer-1.0/libgstfluidsynthmidi.so',
    'lib/x86_64-linux-gnu/libpulse.so.0',
    'lib/x86_64-linux-gnu/libpulse.so.0.24.2',
    'lib/x86_64-linux-gnu/libpulse-simple.so.0',
    'lib/x86_64-linux-gnu/libpulse-simple.so.0.1.1',
    'lib/x86_64-linux-gnu/libSDL2-2.0.so.0',
    'lib/x86_64-linux-gnu/libSDL2-2.0.so.0.2600.5',
    'lib/x86_64-linux-gnu/libfluidsynth.so.3',
    'lib/x86_64-linux-gnu/libfluidsynth.so.3.1.4',
]
pruned = []
if not a.keep_incomplete_pulse:
    for rel in PRUNE_REL:
        p2 = os.path.join(libs, rel)
        if os.path.lexists(p2):
            os.unlink(p2)
            pruned.append(rel)
    changes.append('pruned %d optional pulseaudio/SDL/fluidsynth ELFs + symlinks '
                   '(missing libpulsecommon-16.1.so)' % len(pruned))

os.makedirs(state, exist_ok=True)
with open(os.path.join(state, 'prepare-runtime.json'), 'w') as f:
    json.dump({'libs': libs, 'state': state, 'changes': changes,
               'prunedFiles': pruned,
               'pruneReason': 'bundle omits libpulsecommon-16.1.so; optional audio component'},
              f, indent=2)

print('prepare-runtime: OK')
for c in changes:
    print('  -', c)
print('  libs  =', libs)
print('  state =', state)
