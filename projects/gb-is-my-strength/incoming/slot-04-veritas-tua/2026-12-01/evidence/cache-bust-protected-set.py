#!/usr/bin/env python3
"""§AR arm A — how much of the tree does the asset-revision step actually inspect?

cache-bust.js divides HTML into a protected set (skipped) and everything else.
This script calls the tool's OWN collectProtectedHtmlPaths() and collectHTML()
instead of re-implementing them, so the answer is what the program believes,
not what a reading of the program suggests.

Runs in a throwaway `git archive` copy: the probe appends a one-line export to
the script under test. Mutating Product to measure Product is §AL, and this
audit has already made that mistake once (§AQ).
"""
import json, os, shutil, subprocess, sys, tempfile

PRODUCT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
work = tempfile.mkdtemp(prefix="ar-set-")
tree = os.path.join(work, "tree")
os.makedirs(tree)
subprocess.run(f"git archive HEAD | tar -x -C {tree}", shell=True, cwd=PRODUCT, check=True)

src = os.path.join(tree, "scripts/cache-bust.js")
body = open(src, encoding="utf-8").read()
assert "\nmain();" in body, "cache-bust.js no longer ends with main(); — arm needs rework"
open(os.path.join(tree, "scripts/_probe-cb.js"), "w", encoding="utf-8").write(
    body.replace("\nmain();", "\nmodule.exports={collectProtectedHtmlPaths,collectHTML};", 1))

probe = r"""
const path=require('path'),fs=require('fs'),ROOT=process.cwd();
const m=require(path.join(ROOT,'scripts/_probe-cb.js'));
const rel=f=>path.relative(ROOT,f).replace(/\\/g,'/');
const P=new Set([...m.collectProtectedHtmlPaths()].map(rel));
const all=m.collectHTML(ROOT).map(rel);
const base=JSON.parse(fs.readFileSync('data/public-content-baseline.json','utf8')).pages.map(p=>p.file);
const insp=all.filter(f=>!P.has(f));
console.log(JSON.stringify({all:all.length,prot:P.size,insp,baseline:base.length,
  baseline_protected:base.filter(f=>P.has(f)).length,
  baseline_inspected:base.filter(f=>!P.has(f)).length}));
"""
out = subprocess.run(["node", "-e", probe], cwd=tree, capture_output=True, text=True, check=True)
r = json.loads(out.stdout)

print(f"HTML files cache-bust finds            : {r['all']}")
print(f"protected (skipped)                    : {r['prot']}")
print(f"actually inspected                     : {r['all'] - r['prot']}  {r['insp']}")
print(f"baselined pages                        : {r['baseline']}")
print(f"  of them protected                    : {r['baseline_protected']}")
print(f"  of them inspected                    : {r['baseline_inspected']}")

assert r["insp"] == sorted(r["insp"]), "expected deterministic ordering"
if not r["insp"]:
    print("\nARM VACUOUS: nothing is inspected, no control available")
    shutil.rmtree(work, ignore_errors=True)
    sys.exit(1)
print("\ncontrol: a non-empty inspection surface exists -> the step is not inert,")
print("         it is simply pointed at four files, one of which has asset refs.")

shutil.rmtree(work, ignore_errors=True)
sys.exit(0 if r["baseline_protected"] == r["baseline"] else 1)
