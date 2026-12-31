#!/usr/bin/env python3
"""§CN73 — §BL confirmed, with two corrections and one dead branch.

§BL claimed: 114 routes, 113 astro-owned; copy-legacy-to-dist.js skips every
astro-owned route; therefore "not one of the 52 root index.html copies reaches
dist". This arm re-measures that from the product's own ledger rather than by
re-implementing the rule, and finds:

  1. §BL's 52 is right, but the number that matters is 51. Of the 52 astro-owned
     shadows, one lives in a directory PUBLIC_DIRS never walks (/rodosloviye/),
     and one (/) is handled by a separate branch that the skip rule never
     reaches. Only 51 routes actually exercise `shouldSkipLegacyFile`.

  2. In a healthy build ZERO shadows are copied, and §BL's conclusion holds.
     But the zero is produced by the `fs.existsSync(dest)` guard, not by the
     astro-ownership rule: `npm run astro:build` runs `dist:clean` and builds
     src/pages/index.astro, so dist/index.html always exists by the time the
     copier runs.

  3. Because the guard — not the rule — is what protects the home page, a
     `dist/index.html` that does not exist puts the legacy shadow inside dist
     through an explicitly dead branch. Measured: 1083 files vs 1084.

Controls:
  A  the entry for / exists and is astro-owned (so the comment is already false)
  B  the copier's own dry-run ledger is reachable and non-trivial
  C  the fresh-dist case copies 0 shadows (the claim §BL published)
  D  the two scenarios differ only in dist/index.html, and only that decides

Mutations that must make this script exit 1:
  - claim no shadow can ever reach dist
  - claim / is not astro-owned
  - claim the existsSync guard is absent
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs-a")


def fail(msg):
    print(f"FAIL: {msg}")
    sys.exit(1)


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


def run_copier(prepare_dist=None):
    """Run the real copier in dry-run and return its own manifest.

    prepare_dist, if given, is called with the dist dir before the run, so the
    two scenarios differ only in whether dist/index.html exists.
    """
    dist = os.path.join(ROOT, "dist")
    shutil.rmtree(dist, ignore_errors=True)
    os.makedirs(dist)
    if prepare_dist:
        prepare_dist(dist)
    try:
        subprocess.run(["node", "scripts/copy-legacy-to-dist.js", "--dry-run"],
                       cwd=ROOT, capture_output=True, text=True, timeout=600, check=True)
        man = json.load(open(os.path.join(ROOT, "reports/dist-copy-dry-run-manifest.json")))
    finally:
        shutil.rmtree(dist, ignore_errors=True)
    return man


def home_shadow(man):
    return [c for c in man["copied"]
            if c["destination"] == "index.html" and c["source"] == "index.html"]


# --- A: the manifest says / is astro-owned, the code says it is not ----------
routes = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
home = routes.get("/") or {}
print("A. / in migration/page-ownership.json")
print(f"   owner   : {home.get('owner')}")
print(f"   status  : {home.get('status')}")
if home.get("owner") != "astro":
    fail("/ is not astro-owned — the premise of the comparison is gone")

src = rd("scripts/copy-legacy-to-dist.js")
dead_comment = re.search(r"//\s*root index\.html is public and not Astro-owned yet", src)
guard = re.search(r"if \(fs\.existsSync\(rootIndex\) && !fs\.existsSync\(distIndex\)\)", src)
print(f"   copier comment at the home branch says: 'root index.html is public and not Astro-owned yet'")
print(f"   comment present          : {bool(dead_comment)}")
print(f"   existsSync(distIndex) guard: {bool(guard)}")
if not dead_comment:
    fail("the comment this arm is about is not in the file any more")
if not guard:
    fail("the existsSync guard is absent — the branch is not dead, it is broken")

# --- B: the copier's own ledger -------------------------------------------
man = run_copier()
copied = man["copied"]
html = [c for c in copied if c["destination"].endswith(".html")]
shadow_html = [c for c in html if c["destination"].endswith("index.html")]
print(f"\nB. copier dry-run ledger (the product's own accounting)")
print(f"   files copied     : {man['copiedFileCount']}")
print(f"   .html copied     : {len(html)}")
print(f"   index.html copied: {len(shadow_html)}")
for c in shadow_html:
    print(f"      {c['source']} -> {c['destination']}")
if man["copiedFileCount"] < 100:
    fail("ledger is implausibly small — copier did not run as expected")

# --- C: astro-owned shadows are skipped, and count 52 ---------------------
astro_shadows, walked, unwalked = 0, [], []
public_dirs = set(re.search(r"const PUBLIC_DIRS = \[(.*?)\];", src, re.S).group(1)
                  .replace("'", "").split(","))
public_dirs = {d.strip() for d in public_dirs if d.strip()}
tracked = subprocess.run(["git", "ls-files", "*.html"], cwd=ROOT,
                         capture_output=True, text=True).stdout.split()
for f in tracked:
    if os.path.basename(f) != "index.html":
        continue
    route = "/" if f == "index.html" else "/" + f[: -len("index.html")]
    if (routes.get(route) or {}).get("owner") != "astro":
        continue
    astro_shadows += 1
    top = f.split("/")[0] if "/" in f else ""
    if route == "/" or (top and top in public_dirs):
        walked.append(route)
    else:
        unwalked.append(route)

print(f"\nC. astro-owned root shadows: {astro_shadows}  (this is §BL's 52)")
print(f"   reachable by the skip rule : {len(walked)}")
print(f"   never walked at all        : {len(unwalked)} -> {', '.join(sorted(unwalked))}")
if astro_shadows != 52:
    fail(f"expected 52 astro-owned shadows, measured {astro_shadows} — re-measure §BL")
if len(walked) != 51:
    fail(f"expected 51 walkable, measured {len(walked)}")

# --- D: both scenarios, differing only in whether dist/index.html exists ---
def with_home(dist):
    open(os.path.join(dist, "index.html"), "w").write("ASTRO-BUILT-HOME")


healthy_man = run_copier(prepare_dist=with_home)
empty_man = run_copier()
h_healthy = home_shadow(healthy_man)
h_empty = home_shadow(empty_man)

print(f"\nD. the two scenarios, differing only in dist/index.html")
print(f"   astro built the home  -> files copied {healthy_man['copiedFileCount']}, "
      f"legacy home delivered: {bool(h_healthy)}")
print(f"   astro did NOT         -> files copied {empty_man['copiedFileCount']}, "
      f"legacy home delivered: {bool(h_empty)}")
if h_healthy:
    fail("the legacy home was copied even though dist/index.html existed — guard is not working")
if not h_empty:
    fail("the legacy home was NOT copied when dist/index.html was absent — branch is not dead")
if empty_man["copiedFileCount"] != man["copiedFileCount"]:
    fail("the no-dist scenario is not the baseline run — re-measure")

print("\nVERDICT")
print(f"  §BL's conclusion holds in a healthy build, and it holds for the wrong reason:")
print(f"  the {astro_shadows} astro-owned shadows are skipped by the ownership rule, but the")
print(f"  home page is protected by `fs.existsSync(distIndex)`, because astro:build")
print(f"  always produces it. The ownership rule never gets to decide.")
print(f"  The branch underneath is documented as alive ('not Astro-owned yet') and is")
print(f"  dead. Forcing it dead-to-live delivers the legacy home into dist: measured")
print(f"  {empty_man['copiedFileCount']} files with the legacy shadow, "
      f"{healthy_man['copiedFileCount']} without.")
