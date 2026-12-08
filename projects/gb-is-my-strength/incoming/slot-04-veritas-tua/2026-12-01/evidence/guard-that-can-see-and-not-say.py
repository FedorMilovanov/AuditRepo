#!/usr/bin/env python3
"""§CN82 — the only check that compares an og:image with the page's LCP candidate
writes its finding into a channel the verdict never reads.

§CF1-2: audit-pro.js G90 `ogImageHeroAlignmentGuard` builds a list of pages whose
og:image name is not among the fetchpriority="high" images, and then calls
    R.note(`og:image differs from LCP-priority image (consider aligning …)`);
R.note is defined as  note(msg) { this.info.push(msg); }  and the verdict is
    process.exit(R.errors.length ? 1 : 0);
so `info` is never read. The same object owns R.err -> this.errors. It is a choice,
not a limitation of the runner.

RE-MEASURED ON THE ANCHOR. §CF mentioned "G57"; the guard is G90 (its own header
comment says "G90. Heroes use the same image for OG-meta and on-page hero"). The
counts inside the same runner:
    R.note(...)  17 calls
    R.warn(...)  61 calls
    R.err(...)  168 calls
The verdict reads only `errors`. So 78 findings across 17 + 61 sites are structurally
unable to fail a run — this is not one guard with one blind channel, it is a
two-tier reporting system whose lower tier has no effect on the exit code.

CONTROLS
  A  R.note writes to `info`, and the exit code is a function of `errors` only
  B  G90 really compares two sets and really calls R.note on a mismatch (not dead code)
  C  the mismatch exists today, so the channel is not merely unused
  D  the same object has a channel that DOES fail (R.err -> errors)
  E  the guard's own wording is advisory ("consider"), so the finding is
     «a disagreement nobody ever decided on», not «6 broken pages»
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
AUDIT = os.path.join(ROOT, "scripts/audit-pro.js")

src = open(AUDIT, encoding="utf-8").read()

# ---- A: the channels
note_def = re.search(r"note\(msg\)\s*\{\s*this\.info\.push\(msg\);\s*\}", src)
err_def = re.search(r"err\(msg\)\s*\{\s*this\.errors\.push\(msg\);\s*\}", src)
warn_def = re.search(r"warn\(msg\)\s*\{\s*this\.warnings\.push\(msg\);\s*\}", src)
verdict = re.search(r"process\.exit\(R\.errors\.length\s*\?\s*1\s*:\s*0\)", src)

counts = {
    "R.note": len(re.findall(r"R\.note\(", src)),
    "R.warn": len(re.findall(r"R\.warn\(", src)),
    "R.err": len(re.findall(r"R\.err\(", src)),
}

# ---- B: G90 body
g90_start = src.find("G90. Heroes use the same image")
g90 = src[g90_start:src.find("ROUND 11", g90_start)] if g90_start >= 0 else ""
has_lcp = 'fetchpriority' in g90 and 'lcpCandidates' in g90
has_offenders = 'offenders.push' in g90
calls_note = 'R.note(' in g90
calls_err = 'R.err(' in g90
advisory = 'consider aligning' in g90

# ---- C: the mismatch today, measured on COMPONENTS (dist is not built)
comps = []
for base, _, files in os.walk(os.path.join(ROOT, "src")):
    for f in files:
        if not f.endswith(".astro"):
            continue
        p = os.path.join(base, f)
        t = open(p, encoding="utf-8", errors="ignore").read()
        if "og:image" not in t:
            continue
        comps.append((os.path.relpath(p, ROOT), t))

ALIGNED, MISMATCH, NO_SIGNAL = [], [], []
for path, t in comps:
    og = re.search(r'og:image["\']?\s+content=["\']([^"\']+)', t) or \
         re.search(r'content=["\']([^"\']+)["\'][^>]*og:image', t) or \
         re.search(r'og:image[^\n]{0,120}?(/images/[^\s"\'`)]+)', t)
    high = re.findall(r'([^\s"\'`)]+\.(?:webp|jpe?g|png))["\'][^>]{0,200}?fetchpriority=["\']high', t)
    high2 = re.findall(r'fetchpriority=["\']high["\'][^>]{0,200}?([^\s"\'`)]+\.(?:webp|jpe?g|png))', t)
    high = sorted(set(high + high2))
    if not og or not high:
        NO_SIGNAL.append(path)
        continue
    name = og.group(1).split("/")[-1]
    name = re.sub(r"-\d+w\.", ".", name)
    name = re.sub(r"\.(webp|jpe?g|png)$", "", name)
    hnames = {re.sub(r"\.(webp|jpe?g|png)$", "", re.sub(r"-\d+w\.", ".", h.split("/")[-1])) for h in high}
    (ALIGNED if name in hnames else MISMATCH).append((path, name, sorted(hnames)))

print("A. THE CHANNELS INSIDE ONE RUNNER")
print(f"   note() -> info      : {bool(note_def)}")
print(f"   warn() -> warnings  : {bool(warn_def)}")
print(f"   err()  -> errors    : {bool(err_def)}")
print(f"   verdict             : exit(R.errors.length ? 1 : 0) -> {bool(verdict)}")
print(f"   call sites          : {counts}")
print(f"   findings that cannot fail a run : {counts['R.note'] + counts['R.warn']}")
print()
print("B. G90, THE GUARD ITSELF")
print(f"   compares og:image with LCP candidates : {has_lcp}")
print(f"   collects offenders                    : {has_offenders}")
print(f"   reports via R.note                    : {calls_note}")
print(f"   reports via R.err (would fail)        : {calls_err}")
print(f"   wording is advisory                   : {advisory}")
print()
print("C. THE MISMATCH TODAY (components; dist is not built on this anchor)")
print(f"   components carrying og:image : {len(comps)}")
print(f"   with an LCP signal           : {len(ALIGNED) + len(MISMATCH)}")
print(f"   aligned                      : {len(ALIGNED)}")
print(f"   MISMATCH                     : {len(MISMATCH)}")
for path, name, hn in MISMATCH:
    print(f"     {os.path.basename(path):36s} og={name[:42]:44s} lcp={hn[:2]}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", bool(note_def) and bool(verdict) and "info" in (note_def.group(0) if note_def else ""),
        "R.note writes to info and the verdict reads only errors")
control("B", has_lcp and has_offenders and calls_note,
        "G90 compares two sets, collects offenders and reports them through R.note")
control("C", len(MISMATCH) > 0,
        f"the mismatch exists today ({len(MISMATCH)} components), so the channel is used")
control("D", bool(err_def) and "errors" in (err_def.group(0) if err_def else ""),
        "the same object owns R.err -> errors, so this is a choice, not a limit")
control("E", advisory, "the guard's own wording is «consider aligning», i.e. advice")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: {len(MISMATCH)} og/LCP disagreements are reported through a channel the")
print(f"         verdict never reads. {counts['R.note']} note- and {counts['R.warn']}-warn call sites")
print(f"         share that channel. Nobody can tell {len(MISMATCH)} decisions from {len(MISMATCH)} drifts.")
sys.exit(0)
