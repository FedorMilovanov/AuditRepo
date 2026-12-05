#!/usr/bin/env python3
"""§CF — the one guard that compares a page's og:image with its LCP image reports
through a channel that cannot fail.

THE GUARD. scripts/audit-pro.js:3770 ogImageHeroAlignmentGuard compares, for every
built page, the basename of og:image against the basenames of images carrying
fetchpriority="high" (the LCP candidates). When they differ it calls

    R.note(`og:image differs from LCP-priority image …`)

and R.note is defined at :136 as

    note(msg) { this.info.push(msg); }

while the script's verdict is

    :4792  process.exit(R.errors.length ? 1 : 0);

So a divergence from this guard can NEVER fail a run: it lands in `info`, and `info`
is not consulted. Compare R.err (:133 -> this.errors), which does decide the exit code.

THE OFFENDERS. Replicating the guard's own comparison over the components that emit
og:image: 45 emit one, 25 also carry a fetchpriority="high" image, and 6 of those 25
disagree:

    AntisovetovPageHead      og=og-20-antisovetov-pastoru   lcp=mirror
    GillPart1PageHead        og=og-dzhon-gill-chast-1       lcp=gill-study-portrait
    GillSpravochnikPageHead  og=og-dzhon-gill-spravochnik   lcp=gill-five-volumes-shelf
    HermenevtikaPageHead     og=og-hermenevtika-…           lcp=hermenevtika-preview
    KodDaVinchiPageHead      og=og-kod-da-vinchi            lcp=hero-kod-da-vinchi
    KrajnePageHead           og=og-krajne-isporcheno        lcp=ieremia-judea-fall

WHY IT IS A DEFECT, AND WHY IT IS NOT INFLATED. An og image that differs from the LCP
image is not an error by itself — a page may legitimately use a portrait for a social
card and a different hero for the page. The audit's own text says «consider aligning»,
which is a suggestion, not a rule. The defect is therefore NOT «6 pages are wrong».
It is that a check was written, wired to find a real divergence, and connected to a
channel where its finding is inert — so no one can tell whether the six are decisions
or drift. §CB was an observer that never looks at the writer; this is an observer that
looks, sees, and cannot say.

Controls are chosen so the arm can fail:
  A  R.note really writes to `info`, and the exit code really is a function of
     `errors` alone — otherwise the channel would be load-bearing and there is no
     finding
  B  the guard really compares the two image sets and really calls R.note on a
     mismatch — it is not dead code
  C  a divergence really exists today (6 of 25 comparable pages), so the channel is
     not merely unused
  D  the same file has a channel that DOES fail (R.err -> errors) — so this is a
     choice within one script, not a limitation of the runner
  E  the guard's own wording is advisory («consider»), so the finding is «the
     divergence was never triaged», not «6 pages are broken»
"""
import os, re, sys, glob

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


apat = read("scripts/audit-pro.js")

print("THE CHANNELS")
ch = {}
for name in ["err", "warn", "ok", "note"]:
    m = re.search(name + r"\(msg\)\s*\{\s*this\.(\w+)\.push\(msg\)", apat)
    ch[name] = m.group(1) if m else "?"
    print(f"  R.{name:<5} -> this.{ch.get(name, '?'):<9} : {ch.get(name, '?')}")
exit_line = re.search(r"process\.exit\(R\.errors\.length \? 1 : 0\)", apat)
print(f"  verdict : process.exit(R.errors.length ? 1 : 0)  found={bool(exit_line)}")

i = apat.find("function ogImageHeroAlignmentGuard")
blk = apat[i:i + 3000] if i >= 0 else ""
calls = re.findall(r"R\.(note|err|warn|ok)\(", blk)
print(f"\nTHE GUARD (audit-pro.js:{apat[:i].count(chr(10)) + 1 if i >= 0 else '?'})")
print(f"  compares og:image with fetchpriority=high : "
      f"{'og:image' in blk and 'fetchpriority' in blk}")
print(f"  calls it makes                            : {sorted(set(calls))}")
print(f"  on a mismatch it calls R.note             : {'note' in calls}")

# replicate the comparison on source components
HIGH = 'fetchpriority="high"'


def strip(u):
    return re.sub(r"\.(webp|jpe?g|png)$", "", re.sub(r"-\d+w\.", ".", os.path.basename(u)))


comp_files = glob.glob(os.path.join(ROOT, "src/**/*.astro"), recursive=True)
emitting = comparable = 0
offenders = []
for f in comp_files:
    t = read(os.path.relpath(f, ROOT))
    og = re.search(r'property="og:image"[^>]*content="([^"]+)"', t) or \
         re.search(r'content="([^"]+)"[^>]*property="og:image"', t)
    if not og:
        continue
    emitting += 1
    if HIGH not in t:
        continue
    comparable += 1
    ogN = strip(og.group(1))
    lcp = [strip(m) for m in re.findall(r'(?:href|src)="([^"]+\.(?:webp|jpe?g|png))"[^>]*' + HIGH, t)]
    lcp += [strip(m) for m in re.findall(HIGH + r'[^>]*(?:href|src)="([^"]+\.(?:webp|jpe?g|png))"', t)]
    if lcp and ogN not in lcp:
        offenders.append((os.path.relpath(f, ROOT), ogN, sorted(set(lcp))[:2]))

print(f"\nTHE DIVERGENCE TODAY")
print(f"  components emitting og:image      : {emitting}")
print(f"  of those with an LCP-high image   : {comparable}")
print(f"  disagreeing                       : {len(offenders)}")
for r, o, l in offenders:
    print(f"      {r}")
    print(f"        og={o}  lcp={l}")

advisory = "consider aligning" in blk

# ---- controls --------------------------------------------------------------
print()
ctrl_a = ch.get("note") == "info" and ch.get("err") == "errors" and bool(exit_line)
print(f"control A — note is inert, err is load-bearing : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = "og:image" in blk and "fetchpriority" in blk and "note" in calls
print(f"control B — the guard compares and calls R.note : {'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = len(offenders) >= 1
print(f"control C — a divergence exists today : {'OK' if ctrl_c else 'BROKEN'} ({len(offenders)})")
ctrl_d = ch.get("err") == "errors" and "R.err(" in apat
print(f"control D — the same script has a failing channel : {'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = advisory
print(f"control E — the guard's wording is advisory, not a rule : {'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
