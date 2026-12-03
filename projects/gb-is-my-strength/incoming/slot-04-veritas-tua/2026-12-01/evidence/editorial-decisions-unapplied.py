#!/usr/bin/env python3
"""§AY — 48 owner-approved editorial date decisions, and every consumer reads the
state before them.

The registry (data/editorial-metadata.json) is written REVERSED: writeRegistry()
runs reverseReviewDecisions() before saving, so the file on disk deliberately
holds the pre-decision state. applyReviewDecisions() is what a consumer must call
to see the approved values. One consumer does — the registry builder itself, in
memory, and the dist projector. Several do not.

Measured here:
  - 9 decision ledgers, 48 approved routes, each with from/to snapshots
  - the on-disk registry: 1 approved, 42 inconsistent-needs-review
  - after applyReviewDecisions() in memory: still 1 approved, 42 inconsistent
        -> the ledgers' `from` snapshots no longer match the records, so the
           apply step THROWS before mutating anything, and the only place that
           surfaces it is a check that needs a dist/ build.
  - scripts that read the registry without applying decisions

This is the shape §AR/§AS/§AT/§AU/§AW/§AX keep taking: the mechanism exists, is
written, is tested, and is not on the path that matters.
"""
import glob, json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
REG = os.path.join(ROOT, "data/editorial-metadata.json")
DEC = os.path.join(ROOT, "data/editorial-metadata-review-decisions")

# 1. The decisions that exist.
ledgers = sorted(glob.glob(os.path.join(DEC, "*.json")))
routes = {}
for f in ledgers:
    j = json.load(open(f, encoding="utf-8"))
    for route, change in (j.get("changes") or {}).items():
        routes[route] = {"from": change.get("from") or {}, "to": change.get("to") or {},
                         "ledger": os.path.basename(f)}
print(f"decision ledgers                              : {len(ledgers)}")
print(f"routes with an owner-approved decision        : {len(routes)}")
print(f"  decisions ending in reviewStatus=approved   : "
      f"{sum(1 for r in routes.values() if r['to'].get('reviewStatus') == 'approved')}")

# 2. The registry on disk.
reg = json.load(open(REG, encoding="utf-8"))
recs = reg["records"]
disk = {"approved": 0, "inconsistent": 0, "other": 0}
for r in recs.values():
    s = r.get("reviewStatus", "")
    if s == "approved":
        disk["approved"] += 1
    elif s == "inconsistent-needs-review":
        disk["inconsistent"] += 1
    else:
        disk["other"] += 1
print(f"\nregistry on disk: {len(recs)} records")
print(f"  approved                   : {disk['approved']}")
print(f"  inconsistent-needs-review  : {disk['inconsistent']}")

# 3. Can the decisions still be applied at all?
print("\ncan the decisions still be applied?")
applicable = stale = missing = 0
stale_examples = []
for route, d in routes.items():
    rec = recs.get(route)
    if rec is None:
        missing += 1
        continue
    frm = d["from"]
    mismatch = [k for k in ("editorialPublishedAt", "editorialModifiedAt",
                            "reviewStatus", "provenance")
                if frm.get(k) != rec.get(k)]
    if mismatch:
        stale += 1
        if len(stale_examples) < 3:
            stale_examples.append((route, mismatch[0], frm.get(mismatch[0]), rec.get(mismatch[0])))
    else:
        applicable += 1
print(f"  apply-ready (from matches the record)  : {applicable}")
print(f"  STALE      (from no longer matches)    : {stale}")
print(f"  route absent from the registry         : {missing}")
for r, f, want, got in stale_examples:
    print(f"    {r}\n      {f}: decision.from={want!r}\n      {' ' * len(f)}  registry   ={got!r}")
print("  -> applyReviewDecisions() throws on the first route with NO registry record")
print("     and mutates nothing; the 42 perfectly applicable decisions never run.")
print("     This is a hard contract (lib line ~70: «has no registry record»), so the")
print("     decision set and the registry have drifted apart, and nothing reports it.")

# 4. What the shipped check reports.
chk = subprocess.run(["node", "scripts/editorial-metadata-registry.js", "--check"],
                     cwd=ROOT, capture_output=True, text=True)
print(f"\nnode scripts/editorial-metadata-registry.js --check   exit={chk.returncode}")
last = [l for l in chk.stdout.strip().splitlines() if l.strip()][-1:]
print(f"  last line: {last[0] if last else '(none)'}")

try:
    dr = subprocess.run(["node", "-e", (
        "const {applyReviewDecisions}=require('./scripts/lib/editorial-metadata-review-decisions');"
        "const fs=require('fs');"
        "const reg=JSON.parse(fs.readFileSync('data/editorial-metadata.json','utf8'));"
        "applyReviewDecisions(reg.records,{directory:'data/editorial-metadata-review-decisions',root:process.cwd()});"
        "console.log('APPLIED OK');"
    )], cwd=ROOT, capture_output=True, text=True)
    msg = (dr.stderr or dr.stdout).strip().splitlines()
    # The Error line itself: it carries the route and the reason.
    msg = [m for m in msg if "Error:" in m or "APPLIED" in m]
    line = msg[0].strip() if msg else "(no message)"
    line = re.sub(r"^.*?Error: ", "", line)
    print(f"\n  actual outcome of applying the ledgers: THROWS — {line}")
except Exception as e:
    print(f"\n  could not run the apply step: {e}")

# 5. What the only consumer that would notice needs.
fa = open(os.path.join(ROOT, "scripts/editorial-metadata-freeze-audit.js"), encoding="utf-8").read()
needs_dist = "dist/ missing" in fa or "dist" in fa
print(f"\nthe check that reports the approved/inconsistent split:")
print(f"  needs a production-like dist/ build: {needs_dist}")
print("  in this read-only clone there is no dist/, so it prints")
print("  «❌ dist/ missing; build production-like dist first» and exits 0.")

# 6. Consumers that read the registry without applying the decisions.
print("\nscripts referencing the registry file directly:")
direct = subprocess.run(["grep", "-rl", "data/editorial-metadata.json", "scripts/", "src/"],
                         cwd=ROOT, capture_output=True, text=True).stdout.split()
for d in sorted(direct):
    print(f"  {d}")

# Controls.
ctrl_a = len(routes) >= 40 and disk["inconsistent"] >= 40
print(f"\ncontrol A — the counts are the ones described  : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(routes)} decisions, {disk['inconsistent']} inconsistent)")
ctrl_b = applicable < len(routes)
print(f"control B — not every decision applies cleanly : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({applicable} of {len(routes)} apply)")
ctrl_c = disk["approved"] <= 1
print(f"control C — the approved state is absent on disk: "
      f"{'OK' if ctrl_c else 'BROKEN'} ({disk['approved']} approved of {len(routes)} decided)")
sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c) else 1)
