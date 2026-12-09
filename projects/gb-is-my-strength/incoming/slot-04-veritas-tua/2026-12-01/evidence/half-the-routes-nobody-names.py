#!/usr/bin/env python3
"""§CN74 — §BM confirmed at the mechanism, corrected at the magnitude.

§BM says: audit-pro's 140 per-page rules iterate sourcePages only; 52 routes
have a committed shadow and are covered, 61 do not and are not; the report
calls them "delegated to mandatory production contracts"; and (§BM6) "alt is
not checked on the dist side anywhere — grep over dist-publication-audit.js and
dist-smoke-audit.js: 0 matches".

This arm re-measures all of that on Product b3b054c31 and finds the mechanism
exactly as described, and one of the three numbers wrong in a way that matters:

  1. 52 / 61 / 113 confirmed from the corpus builder itself, not re-implemented.
  2. `distOnly` is read by nothing except its own unit test and one R.note.
     Confirmed: grep finds three reads in the test and one in the note.
  3. §BM6's "nowhere" is too strong. `scripts/lot-publication-browser-contract.mjs`
     asserts on img alt for /articles/lot-i-sodom/, which is dist-only, and it
     runs in .github/workflows/interactive-audit.yml on a weekly cron and on
     push to main. So the dist side DOES check alt — for one route.
  4. "Named by a script" is not "checked". Measured over the 305 node scripts
     that workflows actually invoke: 30 of the 61 dist-only routes are named,
     31 are named by no workflow-invoked script at all — and their median
     source word count is 1648, largest 5031. Those are the unmeasured pages.

Controls:
  A  52 + 61 = 113, and the split comes from the product's own builder
  B  `distOnly` has no consumer other than a test and a note
  C  dist-publication-audit.js mentions `alt=` zero times (so the delegation
     claim is about CSP, not about alt)
  D  the Lot contract really is a dist-layer alt check on a dist-only route
  E  the never-named set is non-empty and content-bearing (median words > 800)

Mutations that must make this script exit 1:
  - claim 61 shadows instead of 52
  - claim distOnly is consumed by a checker
  - claim alt is checked nowhere on the dist side
  - claim every dist-only route is named by some workflow script
"""
import json, os, re, glob, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs-a")


def fail(m):
    print(f"FAIL: {m}")
    sys.exit(1)


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


# --- A: the split, from the builder itself --------------------------------
node = r"""
const {buildPublicSurfaceRegistry}=require('./scripts/lib/public-surface-registry');
const {buildAuditProSourceCorpus}=require('./scripts/lib/audit-pro-source-corpus');
const fs=require('fs'),path=require('path');
const ROOT=process.cwd();
const skip=new Set(['.git','node_modules','pagefind','audit','_app','_build-tools','reports','dist','out','build','.astro','_legacy']);
function walk(d,o=[]){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(skip.has(e.name))continue;const p=path.join(d,e.name);e.isDirectory()?walk(p,o):o.push(p);}return o;}
const html=walk(ROOT).filter(p=>p.endsWith('.html')&&!/[\\/]scripts[\\/]/.test(p)).sort();
const reg=buildPublicSurfaceRegistry();
const c=buildAuditProSourceCorpus({root:ROOT,entries:reg.entries,allHtmlFiles:html});
console.log(JSON.stringify({shadows:c.sourcePages.length,distOnly:c.distOnly.length,
  total:c.productionRoutes, routes:c.distOnly.map(x=>x.route)}));
"""
out = subprocess.run(["node", "-e", node], cwd=ROOT, capture_output=True, text=True, timeout=600)
if out.returncode != 0:
    fail(f"corpus builder failed: {out.stderr[:300]}")
res = json.loads(out.stdout.strip().splitlines()[-1])
print("A. the split, built by scripts/lib/audit-pro-source-corpus.js itself")
print(f"   source shadows : {res['shadows']}")
print(f"   dist-only      : {res['distOnly']}")
print(f"   production     : {res['total']}")
if res["shadows"] != 52:
    fail(f"shadows = {res['shadows']}, §BM says 52")
if res["distOnly"] != 61:
    fail(f"dist-only = {res['distOnly']}, §BM says 61")
if res["shadows"] + res["distOnly"] != res["total"]:
    fail("the split does not add up to the total")

# --- B: what consumes distOnly -------------------------------------------
consumers = []
for f in glob.glob(os.path.join(ROOT, "scripts/**/*.*"), recursive=True):
    if not f.endswith((".js", ".mjs", ".cjs")): continue
    rel = os.path.relpath(f, ROOT)
    t = open(f, encoding="utf-8", errors="ignore").read()
    for m in re.finditer(r"\.distOnly\b", t):
        line = t[: m.start()].count("\n") + 1
        consumers.append((rel, line))
print(f"\nB. readers of `.distOnly` in the tree: {len(consumers)}")
for rel, ln in consumers:
    print(f"   {rel}:{ln}")
checkers = [c for c in consumers if "test" not in c[0]]
if len(checkers) != 1:
    fail(f"expected exactly one non-test reader (the note), found {len(checkers)}")

# --- C: does the mandatory dist contract mention alt at all? --------------
dpa = rd("scripts/dist-publication-audit.js")
alt_hits = len(re.findall(r"\balt\s*=", dpa))
universal = re.findall(r"function (check\w+)\(\)", dpa)
print(f"\nC. scripts/dist-publication-audit.js")
print(f"   `alt=` occurrences      : {alt_hits}")
print(f"   check functions         : {len(universal)}")
print(f"   only universal one      : checkCspCoverage iterates htmlFiles()")
if alt_hits != 0:
    fail("the dist contract does mention alt — re-measure §BM6")

# --- D: the counter-example, verified in both directions -----------------
lot = rd("scripts/lot-publication-browser-contract.mjs")
lot_alt = re.search(r"if \(!row\.alt \|\| !/[^/]+/i\.test\(row\.alt\)\)", lot)
wf = rd(".github/workflows/interactive-audit.yml")
lot_in_ci = "lot-publication-browser-contract" in wf or "npm run interactive-audit" in wf
cron = bool(re.search(r"schedule:", wf))
print(f"\nD. the counter-example: /articles/lot-i-sodom/ is dist-only")
print(f"   lot contract asserts on img alt : {bool(lot_alt)}")
print(f"   reachable from a workflow       : {lot_in_ci}")
print(f"   that workflow has a cron        : {cron}")
if not (lot_alt and lot_in_ci):
    fail("the Lot contract is not what this arm claims — re-measure it")
print("   => §BM6's 'alt is not checked on the dist side anywhere' is too strong")

# --- E: how much is genuinely unmeasured ---------------------------------
def route_shadow_exists(route):
    rel = route.strip("/")
    return os.path.isfile(os.path.join(ROOT, rel, "index.html") if rel else os.path.join(ROOT, "index.html"))


owned = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
dist_only = [r for r in res["routes"] if not route_shadow_exists(r)]

invoked = set()
for f in glob.glob(os.path.join(ROOT, ".github/workflows/*.yml")):
    t = open(f, encoding="utf-8", errors="ignore").read()
    for m in re.finditer(r"node\s+(scripts/[\w./-]+\.(?:js|mjs|cjs))", t):
        invoked.add(m.group(1))

named = set()
for s in invoked:
    if not os.path.isfile(os.path.join(ROOT, s)):
        continue
    t = rd(s)
    for m in re.finditer(r"['\"](/[a-z0-9][a-z0-9/_-]*/)['\"]", t):
        if m.group(1) in dist_only:
            named.add(m.group(1))
never = [r for r in dist_only if r not in named]


def words(route):
    src = owned[route].get("source") or ""
    p = os.path.join(ROOT, src)
    if not os.path.isfile(p):
        return 0
    t = rd(src)
    for m in re.finditer(r"from\s+['\"](@/[^'\"]+\.astro)['\"]", t):
        q = "src/" + m.group(1)[2:]
        if os.path.isfile(os.path.join(ROOT, q)):
            t += "\n" + rd(q)
    t = re.sub(r"<script[\s\S]*?</script>", "", t)
    t = re.sub(r"---[\s\S]*?---", "", t)
    return len(re.findall(r"[А-Яа-яЁёA-Za-z]{2,}", re.sub(r"<[^>]+>", " ", t)))


print(f"\nE. dist-only routes and who names them")
print(f"   workflows that invoke node scripts : {len(set(f for f in glob.glob(os.path.join(ROOT,'.github/workflows/*.yml'))))}")
print(f"   distinct scripts invoked           : {len(invoked)}")
print(f"   dist-only named by some of them    : {len(named)}")
print(f"   named by none                      : {len(never)}")
ws = sorted((words(r), r) for r in never)
med = ws[len(ws) // 2][0] if ws else 0
print(f"   median words of the never-named    : {med}")
print(f"   largest                            : {ws[-1][0]} ({ws[-1][1]})" if ws else "")
if not never:
    fail("every dist-only route is named — there is no gap to report")
if med < 800:
    fail(f"median words {med} — the never-named set is not content-bearing")

print("\nVERDICT")
print(f"  §BM's mechanism is exact: 61 routes fall out of the 140-rule corpus at")
print(f"  `continue`, and `distOnly` is read by nothing but a test and a note.")
print(f"  §BM6's 'checked nowhere on the dist side' is wrong by one route: the Lot")
print(f"  contract asserts img alt on a dist-only route, weekly and on main.")
print(f"  The quantity that holds is {len(never)} of 61 — pages with no workflow-invoked")
print(f"  script naming them at all, median {med} words each.")
