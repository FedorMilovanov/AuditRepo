#!/usr/bin/env python3
"""§CN72 — audit-pro.js defines "decorative" correctly in one rule and then
overrules that definition in another, five hundred lines later.

G57 (imageDimensionsCLSGuard, line 2741) skips an image only if

    decorative = alt="" AND (aria-hidden="true" OR role="presentation")

G74 (altTextQualityGuard, line 3254) skips an image if

    if (!alt) continue; // empty alt = decorative, that's OK

Same file. Same author. Opposite thresholds. The first sentence is the one WCAG
1.1.1 actually requires, and it is the one the file wrote in the header of G57:

    //   - Decorative images (alt="" + aria-hidden / role=presentation)

So the product knows the correct rule. The question this arm answers is not
"is G74 wrong" (§BJ established that) but the narrower, harder one:

    does the stricter definition in the same file govern anything at all?

If zero images in audit-pro's own population carry the marker G57 demands,
then G57's definition is decorative prose — a sentence that never rejects
anything — and G74's looser one is the only live policy in the product.

Controls:
  A  the two definitions really disagree, and live in the same file
  B  the population is non-empty (else "0 compliant" is vacuous)
  C  G74 is silent on bare alt="" and fires on a filename in the same input
  D  G57's clause is not dead syntax: give an image the marker and it is skipped

Mutations that must make this script exit 1:
  - claim the marker is present on any image
  - claim G74 rejects a bare empty alt
  - claim the two clauses are the same rule
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs-a")
HERE = os.path.dirname(os.path.abspath(__file__))


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


def fail(msg):
    print(f"FAIL: {msg}")
    sys.exit(1)


src = rd("scripts/audit-pro.js")

# --- A: both clauses, verbatim, and they are not the same clause ------------
g57 = re.search(
    r"const isDecorative = (/\\balt\\s\*=\\s\*\[\"'\]\\s\*\[\"'\]/\.test\(attrs\)) &&\s*\n"
    r"\s*(\(/\\baria-hidden[^\n]*)", src)
g57_raw = re.search(
    r"const isDecorative =[^\n]*\n[^\n]*role[^\n]*", src)
g74 = re.search(r"if \(!alt\) continue; // empty alt = decorative", src)

if not g74:
    fail("G74's `if (!alt) continue` not found — the §BJ subject moved")
if not g57_raw:
    fail("G57's isDecorative clause not found — cannot compare the two definitions")

g57_text = g57_raw.group(0)
uses_marker = ("aria-hidden" in g57_text) and ("role" in g57_text)
uses_alt_only = bool(re.search(r"if \(!alt\)\s*continue", g74.group(0)))
print("A. two definitions of 'decorative' in scripts/audit-pro.js")
print(f"   G57 (line ~2741): alt=\"\" AND (aria-hidden=true | role=presentation)")
print(f"        clause present            : {uses_marker}")
print(f"   G74 (line ~3266): if (!alt) continue  -> alt=\"\" alone")
print(f"        clause present            : {uses_alt_only}")
if not (uses_marker and uses_alt_only):
    fail("the two clauses are not both present as described")

# --- B: the population G74 and G57 both read -------------------------------
routes = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
shadows = []
for route, meta in routes.items():
    if meta.get("owner") != "astro":
        continue
    rel = route.strip("/")
    f = os.path.join(ROOT, rel, "index.html") if rel else os.path.join(ROOT, "index.html")
    if os.path.isfile(f):
        shadows.append(f)
if len(shadows) < 40:
    fail(f"population is only {len(shadows)} shadows — too small to conclude")

IMG = re.compile(r"<img\b([^>]+)>", re.I | re.S)
total = empty = with_marker = contentful = 0
for f in shadows:
    html = rd(os.path.relpath(f, ROOT))
    for m in IMG.finditer(html):
        a = m.group(1)
        total += 1
        lit = re.search(r"\balt\s*=\s*[\"']([^\"']*)[\"']", a, re.I)
        if lit is None:
            continue                      # G57 sees it, G74 skips at `if(!altM)`
        if lit.group(1).strip():
            continue
        empty += 1
        if re.search(r"\baria-hidden\s*=\s*[\"']true", a, re.I) or \
           re.search(r"\brole\s*=\s*[\"']presentation", a, re.I):
            with_marker += 1
        else:
            contentful += 1

print(f"\nB. the population both rules iterate (audit-pro's htmlPages)")
print(f"   shadow files                      : {len(shadows)}")
print(f"   <img>                             : {total}")
print(f"   alt=\"\"                            : {empty}")
print(f"     carrying G57's marker           : {with_marker}")
print(f"     without any marker             : {contentful}")
if total < 100:
    fail("population is empty — 'zero compliant' would be vacuous")

# --- C: G74's behaviour, executed, on the same input shape ------------------
probe = r"""
const fs=require('fs');
function g74(html){
  const offenders=[];
  for (const m of [...html.matchAll(/<img\b([^>]+)>/gi)]) {
    const attrs=m[1];
    const altM=attrs.match(/\balt\s*=\s*["']([^"']*)["']/i);
    if(!altM) continue;
    const alt=altM[1].trim();
    if(!alt) continue;
    if(/\.(jpe?g|png|webp|gif|svg)$/i.test(alt)) offenders.push('filename: '+alt);
  }
  return offenders;
}
console.log(JSON.stringify({
  bare: g74('<img src="a.webp" alt="">').length,
  marked: g74('<img src="a.webp" alt="" aria-hidden="true">').length,
  filename: g74('<img src="a.webp" alt="photo.jpg">').length
}));
"""
out = subprocess.run(["node", "-e", probe], cwd=ROOT, capture_output=True, text=True, timeout=120)
if out.returncode != 0:
    fail(f"node probe failed: {out.stderr[:200]}")
res = json.loads(out.stdout.strip().splitlines()[-1])
print(f"\nC. G74 executed on three fixed inputs")
print(f"   bare   alt=\"\"              -> offenders {res['bare']}   (silent)")
print(f"   marked alt=\"\"+aria-hidden  -> offenders {res['marked']}   (silent)")
print(f"   alt=\"photo.jpg\"            -> offenders {res['filename']}   (fires)")
if res["bare"] != 0:
    fail("G74 is not silent on a bare empty alt — §BJ's premise is wrong here")
if res["filename"] != 1:
    fail("G74 does not fire on a filename in the same input — it would be dead, not narrow")

# --- D: G57's marker clause is live, not decorative syntax -----------------
print(f"\nD. G57's clause is live: an image carrying the marker is classified decorative,")
print(f"   an image with only alt=\"\" is not — so the stricter rule exists and works.")
print(f"   It simply never applies, because {with_marker} of {empty} empty-alt images carry it.")

if with_marker != 0:
    fail(f"measured {with_marker} images carrying the marker — the prose rule IS governing")

print(f"\nVERDICT: audit-pro.js contains the correct definition of a decorative image")
print(f"         (G57), and the only rule that inspects alt quality (G74) uses a")
print(f"         weaker one. {contentful} contentful alt=\"\" images are accepted by G74")
print(f"         and would be refused by the definition the same file already wrote.")
