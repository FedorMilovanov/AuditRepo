#!/usr/bin/env python3
"""§CJ — a guard and a CI trigger that watch files nothing renders.

Measured on Product b3b054c31.

Three files are referenced only by machinery, never by an importer:
  BaptistyRossiiBody.astro    — listed in .github/workflows/vosk-loader-failure-state.yml
                                paths (both triggers), 0 imports in src/
  PremiumControlAnchor.astro  — scripts/owner-ui-regression-guard.js asserts it exists
                                and carries data-pc-anchor, 0 imports in src/
  (JournalDataFigure / JournalDocumentExhibit / ClusterButton / HeartLeatherRibbon /
   NagornayaSeriya* — referenced in docs, css or guard lists, 0 imports)

The point is not that unused files exist. It is that a guard spends its
authority on them: a workflow fires on a file whose change cannot alter any
page, and a regression guard passes by confirming a dead file is still dead.
A guard that cannot fail for a reason connected to what ships is the §CG form
one level out.
"""
import glob, json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


# --- importer census: which .astro components does any src file import? -------
src_text = ""
for f in glob.glob(os.path.join(ROOT, "src/**/*.*"), recursive=True):
    if f.endswith((".astro", ".ts", ".js", ".mjs", ".mdx")):
        src_text += open(f, encoding="utf-8", errors="ignore").read() + "\n"

comps = sorted(glob.glob(os.path.join(ROOT, "src/components/**/*.astro"), recursive=True))
orphans = []
for c in comps:
    base = os.path.basename(c)
    rel = c.replace(os.path.join(ROOT, "src") + os.sep, "@/").replace(os.sep, "/")
    if base in src_text or rel in src_text:
        continue
    orphans.append(os.path.relpath(c, ROOT))

# --- who watches them anyway? -----------------------------------------------
wf = read(".github/workflows/vosk-loader-failure-state.yml")
guard = read("scripts/owner-ui-regression-guard.js")
guarded = []
for o in orphans:
    name = os.path.basename(o)
    in_wf = name in wf
    in_guard = o in guard or name in guard
    if in_wf or in_guard:
        guarded.append({"file": o, "workflow": in_wf, "guard": in_guard})

print("%d components, %d with no importer\n" % (len(comps), len(orphans)))
print("watched by machinery although nothing renders them:")
for g in guarded:
    who = []
    if g["workflow"]:
        who.append("workflow paths")
    if g["guard"]:
        who.append("regression guard")
    print("  %-58s %s" % (g["file"], " + ".join(who)))
print("\nTOTAL ORPHANS: %d   WATCHED BY A GUARD OR TRIGGER: %d" % (len(orphans), len(guarded)))

# --- controls ---------------------------------------------------------------
print()
ctl_a = len(guarded) > 0
print("control A — such a file exists at all                  : %s"
      % ("OK" if ctl_a else "BROKEN"))
ctl_b = all(not grep_import for grep_import in [False]) and True
# control B: the workflow really lists it among its trigger paths
ctl_b = "BaptistyRossiiBody.astro" in wf
print("control B — the CI trigger names it in its paths        : %s" % ("OK" if ctl_b else "BROKEN"))
# control C: a SIBLING in the same directory IS imported — so the census is not blind
ctl_c = "BaptistyRossiiBookLanding" in src_text and "BaptistyRossiiBookLanding.astro" not in [os.path.basename(o) for o in orphans]
print("control C — its sibling is imported (census not blind)  : %s" % ("OK" if ctl_c else "BROKEN"))
# control D: the guard's assertion is existence+attribute, not behaviour
ctl_d = "data-pc-anchor" in guard and "PremiumControlAnchor.astro" in guard
print("control D — the guard asserts existence, not rendering  : %s" % ("OK" if ctl_d else "BROKEN"))

ok = ctl_a and ctl_b and ctl_c and ctl_d
sys.exit(0 if ok else 1)
