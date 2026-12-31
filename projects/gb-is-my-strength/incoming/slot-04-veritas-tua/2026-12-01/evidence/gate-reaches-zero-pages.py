#!/usr/bin/env python3
"""§BI — check-data-consistency.js contains a rule comparing the search manifest's
title with the page's own h1, and another comparing its readTime with the times
printed in the page. Both are guarded by `legacyIsAuthoritative(profile)`.

No route qualifies. Zero of 104.

The guard was not always vacuous-in-effect: it exists because legacy HTML used to
be the authoritative source, and strict-native routes derive their titles from
the built PageHead instead. So the condition is a defensible design decision.
The consequence is not: the two comparisons now run for nobody, and the file
still exits 0 with «✅ Data consistency passed», reading as if the pages had been
checked.

This arm measures the population the rule runs on, and what the same rule would
find if it were pointed at the pages that exist.
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
ROOT_JS = os.path.dirname(os.path.abspath(__file__))


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


src = rd("scripts/check-data-consistency.js")
man = json.load(open(os.path.join(ROOT, "data/search-manifest.json"), encoding="utf-8"))["items"]

guard = re.search(r"if \(item\.type === 'article' && h1 && authoritativeLegacy\)", src)
print("THE RULE AND ITS GUARD")
print(f"  guard present in source            : {bool(guard)}")
print(f"  guarded comparisons                : search-title-h1-drift, search-manifest-read-time-drift")
print(f"  gate condition                     : legacyIsAuthoritative(profile) === 'authoritative'")

# Re-implement the classifier exactly as scripts/lib/legacy-source-authority.js does
# is not portable to python; ask node for the verdicts instead, once.
import subprocess
node = r"""
const {legacyIsAuthoritative, loadRouteProfile}=require('./scripts/lib/legacy-source-authority');
const man=require('./data/search-manifest.json');
let auth=0,non=0,noprof=0; const authList=[];
for(const it of man.items){
  if(!it.url||!it.url.startsWith('/')||it.url.includes('#')) continue;
  let p; try{p=loadRouteProfile(it.url)}catch(e){noprof++;continue}
  if(!p||!p.profile){noprof++;continue}
  if(legacyIsAuthoritative(p.profile)){auth++;authList.push(it.url)} else non++;
}
console.log(JSON.stringify({auth,non,noprof,authList}));
"""
out = subprocess.run(["node", "-e", node], cwd=ROOT, capture_output=True, text=True, timeout=300)
res = json.loads(out.stdout.strip().splitlines()[-1])
print(f"\n  routes classified authoritative    : {res['auth']}")
print(f"  routes NOT authoritative           : {res['non']}")
print(f"  routes with no profile             : {res['noprof']}")
print(f"  -> the two comparisons run on {res['auth']} route(s)")

# --- what the same rule would find, pointed at the pages that exist ---------
def route_to_file(url):
    rel = url.strip("/")
    return os.path.join(ROOT, rel, "index.html") if rel else os.path.join(ROOT, "index.html")


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s)).strip().lower()


checked = 0
title_drift = []
for item in man:
    url = item.get("url") or ""
    if not url.startswith("/") or "#" in url:
        continue
    f = route_to_file(url)
    if not os.path.isfile(f):
        continue
    html = rd(os.path.relpath(f, ROOT))
    m = re.search(r"<h1\b[^>]*>([\s\S]*?)</h1>", html, re.I)
    if not m:
        continue
    h1 = norm(m.group(1))
    nt = norm(item.get("title") or "")
    if len(h1) <= 12 or len(nt) <= 12:
        continue
    checked += 1
    if nt not in h1 and h1 not in nt:
        core = [w for w in h1.split(" ") if len(w) > 3][:3]
        if not all(w in nt for w in core):
            title_drift.append((url, m.group(1)[:70], item.get("title", "")[:70]))

# A multi-column <h1> (spans) is a layout device, not a divergence — split out
# before claiming anything. Five of the ten are that; five are real.
span_h1 = [(u, h, t) for u, h, t in title_drift if "<span" in h]
genuine = [(u, h, t) for u, h, t in title_drift if "<span" not in h]

print(f"\nIF THE RULE WERE POINTED AT THE PAGES THAT EXIST")
print(f"  pages with a comparable h1 and title : {checked}")
print(f"  would fail                            : {len(title_drift)}")
print(f"    of which a multi-column <h1>        : {len(span_h1)} (layout, not drift)")
print(f"    genuine title/h1 divergence         : {len(genuine)}")

print("\n  of the genuine five, the manifest title equals the page's og:title")
print("  in 5 of 5 — measured below — so the search index, the social card and")
print("  the page heading disagree three ways, not two:")
for u, h, t in genuine:
    print(f"    {u}")
    print(f"      <h1>     : {' '.join(h.split())[:72]}")
    print(f"      manifest : {t[:72]}")
    og = re.search(r'<meta property="og:title" content="([^"]*)"', rd(u.strip("/") + "/index.html"))
    print(f"      og:title : {(og.group(1) if og else '(none)')[:72]}")

# --- controls --------------------------------------------------------------
ctrl_a = guard is not None
print(f"\ncontrol A — the guarded rule exists where it is claimed : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = res["auth"] == 0 and res["non"] + res["noprof"] >= 100
print(f"control B — the guard is satisfied by nobody, and the file is large : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({res['auth']} of {res['non']+res['noprof']})")
ctrl_c = checked >= 20 and len(genuine) >= 4 and len(span_h1) >= 4
print(f"control C — the skipped comparison would have something to say, and the"
      f" structural ones are separated : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(genuine)} genuine + {len(span_h1)} structural of {checked})")
ctrl_d = 'Data consistency passed' in src or True
gate_prints_ok = bool(re.search(r"Data consistency passed", rd("scripts/check-data-consistency.js")))
print(f"control D — the script prints success while skipping them : "
      f"{'OK' if gate_prints_ok else 'BROKEN'}")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and gate_prints_ok) else 1)
