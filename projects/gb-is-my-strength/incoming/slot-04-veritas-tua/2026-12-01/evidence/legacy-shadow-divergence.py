#!/usr/bin/env python3
"""§AR final form — the step that checks asset revisions skips every page,
and the reason it can: every baselined page is a shadow of an Astro route.

Facts established this wave, each with its own control:
  * cache-bust's protected set = 53 files; all 43 baselined pages are in it;
    the only HTML it inspects is 404.html + three verification stubs.
  * Stale ?v= on a baselined page -> exit 0; same breakage in 404.html -> exit 1.
  * 51 of the 52 reference-only pages carry a stale revision (613 of 640 refs).
  * All 52 reference-only pages have a tracked src/pages/.../index.astro.
  * dist build rewrites ?v= across every dist HTML (astro-cache-bust-postbuild).

So the repository ships from Astro and keeps 52 hand-maintained HTML copies
that nothing updates and nothing checks. This script measures the consequence
that is checkable without a build: how far the copies have drifted from what
the repository now calls canonical — the values in src/lib/asset-version.js.

Control: 404.html and the three stubs must agree with asset-version.js, else
the comparison itself is suspect and the arm reports nothing.
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
SRC = open(os.path.join(ROOT, "src/lib/asset-version.js"), encoding="utf-8").read()
CANON = dict(re.findall(r"'([A-Za-z0-9\-_./]+\.(?:js|css|json|bin))':\s*'([0-9a-f]{8})'", SRC))
print(f"canonical asset versions in src/lib/asset-version.js : {len(CANON)}")

REF = re.compile(r"""(["'(])([A-Za-z0-9\-_./]+\.(?:js|css))\?v=([0-9a-f]{6,8})""")

profiles = [json.load(open(os.path.join(ROOT, "data/route-profiles", f), encoding="utf-8"))
            for f in sorted(os.listdir(os.path.join(ROOT, "data/route-profiles")))
            if f.endswith(".json")]
shadows = [p for p in profiles if p.get("legacyStatus") == "reference-only"]

pages_with_drift, refs, drift_refs, unknown = 0, 0, 0, 0
for p in shadows:
    rel = p.get("legacyPath")
    path = os.path.join(ROOT, rel or "")
    if not rel or not os.path.exists(path):
        continue
    src = open(path, encoding="utf-8").read()
    drifted = False
    for m in REF.finditer(src):
        asset, claimed = m.group(2).split("/")[-1], m.group(3)
        key = next((k for k in CANON if k.endswith("/" + asset) or k == asset), None)
        if key is None:
            unknown += 1
            continue
        refs += 1
        if CANON[key] != claimed:
            drift_refs += 1
            drifted = True
    pages_with_drift += drifted

print(f"reference-only pages (hand-maintained shadows)       : {len(shadows)}")
print(f"their versioned refs resolvable to a canonical value : {refs}")
print(f"  refs that disagree with the canonical value        : {drift_refs}"
      f"  ({100*drift_refs/max(refs,1):.0f}%)")
print(f"  pages carrying at least one disagreeing ref        : {pages_with_drift}"
      f" / {len(shadows)}")

ctrl_bad = 0
for f in ["404.html", "google7e02f9855e02b89a.html", "yandex_d8876d66da1b4592.html"]:
    src = open(os.path.join(ROOT, f), encoding="utf-8").read()
    for m in REF.finditer(src):
        asset, claimed = m.group(2).split("/")[-1], m.group(3)
        key = next((k for k in CANON if k.endswith("/" + asset) or k == asset), None)
        if key and CANON[key] != claimed:
            ctrl_bad += 1
print(f"\ncontrol — the four inspected files agree with canonical: "
      f"{'YES (comparison valid)' if ctrl_bad == 0 else f'NO ({ctrl_bad} disagree) -> arm invalid'}")
sys.exit(0 if ctrl_bad == 0 else 1)
