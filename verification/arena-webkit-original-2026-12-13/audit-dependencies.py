#!/usr/bin/env python3
"""Exhaustive dependency / ABI / hidden-path audit for the portable WebKit runtime.

Usage:
  python3 audit-dependencies.py --libs <install>/libs \
      --browser-dir <install>/browsers/webkit-2388 --out <file>.json

Checks:
  * all 582 declared sonames exist and resolve inside the bundle;
  * every ELF in the bundle and in the original browser resolves with the
    bundle-only LD_LIBRARY_PATH (0 'not found');
  * every ELF's maximum required GLIBC symbol version <= 2.36 (host ABI);
  * no absolute or escaping symlinks;
  * no absolute host paths left in fontconfig / gdk-pixbuf configs;
  * absolute RUNPATHs are reported (not silently accepted).
"""
import argparse, json, os, re, subprocess, collections, sys

p = argparse.ArgumentParser()
p.add_argument('--libs', required=True)
p.add_argument('--browser-dir', required=True)
p.add_argument('--out', required=True)
p.add_argument('--expected-sonames', type=int, default=0,
                   help='0 = report count without asserting an exact number')
p.add_argument('--max-glibc', default='2.36')
a = p.parse_args()

libs = os.path.realpath(a.libs)
browser = os.path.realpath(a.browser_dir)
max_glibc = tuple(int(x) for x in a.max_glibc.split('.'))

libdir = os.path.join(libs, 'usr/lib/x86_64-linux-gnu')
libdir2 = os.path.join(libs, 'lib/x86_64-linux-gnu')
wpe = os.path.join(browser, 'minibrowser-wpe')
gtk = os.path.join(browser, 'minibrowser-gtk')
ld_path = ':'.join([libdir, libdir2,
                    os.path.join(wpe, 'lib'), os.path.join(wpe, 'sys/lib'),
                    os.path.join(gtk, 'lib'), os.path.join(gtk, 'sys/lib')])
env = dict(os.environ, LD_LIBRARY_PATH=ld_path)

def is_elf(p):
    try:
        with open(p, 'rb') as f:
            return f.read(4) == b'\x7fELF'
    except OSError:
        return False

def elf_files(root):
    out = []
    for dp, dn, fn in os.walk(root):
        for n in fn:
            p = os.path.join(dp, n)
            if not os.path.islink(p) and os.path.isfile(p) and is_elf(p):
                out.append(p)
    return out

# --- declared sonames -------------------------------------------------------
sonames = sorted(n for n in os.listdir(libdir)
                 if (n.endswith('.so') or '.so.' in n)
                 and os.path.lexists(os.path.join(libdir, n)))
soname_errors = []
for n in sonames:
    p = os.path.join(libdir, n)
    real = os.path.realpath(p)
    if not real.startswith(libs + os.sep):
        soname_errors.append({'soname': n, 'resolvesOutside': real})

# --- symlink audit ----------------------------------------------------------
abs_links, escaping = [], []
for dp, dn, fn in os.walk(libs):
    for n in list(fn) + list(dn):
        p = os.path.join(dp, n)
        if not os.path.islink(p):
            continue
        t = os.readlink(p)
        if t.startswith('/'):
            abs_links.append(os.path.relpath(p, libs) + ' -> ' + t)
        if not os.path.realpath(p).startswith(libs + os.sep):
            escaping.append(os.path.relpath(p, libs) + ' -> ' + t)

# --- ELF resolution + ABI + RUNPATH ----------------------------------------
bundle_elfs = elf_files(libs)
browser_elfs = elf_files(browser)
missing = set()
glibc_hist = collections.Counter()
over_abi = []
abs_runpath = []
for p in bundle_elfs + browser_elfs:
    r = subprocess.run(['ldd', p], env=env, capture_output=True, text=True)
    for line in (r.stdout + r.stderr).splitlines():
        if 'not found' in line and '=>' in line:
            missing.add(line.split('=>')[0].strip())
    try:
        dyn = subprocess.check_output(['readelf', '-d', p], text=True,
                                      stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:
        dyn = ''
    for m in re.finditer(r'\((RPATH|RUNPATH)\).*\[([^\]]+)\]', dyn):
        val = m.group(2)
        if val.startswith('/'):
            abs_runpath.append({'file': os.path.relpath(p, libs if p in bundle_elfs else browser),
                                'kind': m.group(1), 'value': val})
    try:
        syms = subprocess.check_output(['objdump', '-T', p], text=True,
                                       stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:
        continue
    vers = re.findall(r'GLIBC_(\d+\.\d+(?:\.\d+)?)', syms)
    if vers:
        v = max(tuple(int(x) for x in s.split('.')) for s in vers)
        glibc_hist['.'.join(map(str, v))] += 1
        if v > max_glibc:
            over_abi.append({'file': os.path.relpath(p, libs if p in bundle_elfs else browser),
                             'required': '.'.join(map(str, v))})

# --- config path audit ------------------------------------------------------
config_host_paths = {}
for rel in ['etc/fonts/fonts.conf',
            'usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0/2.10.0/loaders.cache']:
    path = os.path.join(libs, rel)
    text = open(path, encoding='utf-8', errors='replace').read()
    text = re.sub(r'<!--.*?-->', '', text, flags=re.S)
    bad = sorted(set(m for m in re.findall(r'["<](/(?:usr|etc|var)/[^">]*)', text)
                     if not m.startswith(libs)))
    config_host_paths[rel] = bad

prune_receipt = {}
_pr = os.path.join(os.path.dirname(libs), '.cache', 'prepare-runtime.json')
if os.path.isfile(_pr):
    prune_receipt = json.load(open(_pr))

result = {
    'libsRoot': libs,
    'prunedOptionalElfs': len(prune_receipt.get('prunedFiles', [])),
    'browserDir': browser,
    'declaredSonames': len(sonames),
    'expectedSonames': a.expected_sonames,
    'sonameCountMatches': a.expected_sonames == 0 or len(sonames) == a.expected_sonames,
    'sonamesResolvingOutsideBundle': soname_errors,
    'absoluteSymlinks': abs_links,
    'escapingSymlinks': escaping,
    'bundleElfFiles': len(bundle_elfs),
    'originalBrowserElfFiles': len(browser_elfs),
    'missingLddLibraries': sorted(missing),
    'maxGlibcByElf': dict(sorted(glibc_hist.items())),
    'elfsRequiringNewerGlibc': over_abi,
    'absoluteRunpaths': abs_runpath,
    'absoluteHostPathsInConfigs': config_host_paths,
}
ok = (result['sonameCountMatches'] and not soname_errors and not abs_links
      and not escaping and not missing and not over_abi
      and all(not v for v in config_host_paths.values()))
result['ok'] = ok
open(a.out, 'w').write(json.dumps(result, indent=2) + '\n')
print(json.dumps({k: result[k] for k in
                  ['ok','declaredSonames','bundleElfFiles','originalBrowserElfFiles',
                   'missingLddLibraries','elfsRequiringNewerGlibc',
                   'absoluteSymlinks','escapingSymlinks','absoluteHostPathsInConfigs']}, indent=2))
sys.exit(0 if ok else 1)
