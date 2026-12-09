#!/usr/bin/env python3
"""§AV — a reading-time policy exists, is enforced by five scripts, and none of
them is in main.

origin/arena/4786e4e2-gb-is-my-strength adds:
    scripts/lib/reading-time-policy.js       the single place the 180 wpm rule lives
    scripts/lib/reader-main-words.cjs        word counting over reader-visible text
    scripts/native-route-reading-time.js     measures routes that have no MDX
    scripts/reading-time-audit.js            the audit
    scripts/reading-time-dist-crosscheck.js  measures the BUILT page, not the source

Its header states the rule as an owner decision (November 2026): 180 Russian
words per minute, round up, minimum 1, hidden text and fenced code excluded.

None of those five files exists in main. This arm applies the branch's OWN policy
functions to the pages main serves and asks how many declared reading times it
would call wrong.

Control: parts the policy AGREES with must be found, otherwise the arm is not
measuring agreement but asserting disagreement.
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
BRANCH = "origin/arena/4786e4e2-gb-is-my-strength"
POLICY = "scripts/lib/reading-time-policy.js"


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout


stranded = []
for f in (POLICY, "scripts/native-route-reading-time.js", "scripts/reading-time-audit.js",
          "scripts/reading-time-dist-crosscheck.js", "scripts/lib/reader-main-words.cjs"):
    in_main = subprocess.run(["git", "cat-file", "-e", f"origin/main:{f}"],
                             cwd=ROOT, capture_output=True).returncode == 0
    in_br = subprocess.run(["git", "cat-file", "-e", f"{BRANCH}:{f}"],
                           cwd=ROOT, capture_output=True).returncode == 0
    print(f"  {f:44s} main={'YES' if in_main else 'no ':3s}  branch={'YES' if in_br else 'no'}")
    # Assert, do not narrate: the claim is «five files, none in main, all in the
    # branch». If main ever gains one, this arm must fail rather than print a
    # reassuring table — a gate that only describes is the §AV defect itself.
    if not in_br:
        print(f"\nREFUSED: {f} is not in {BRANCH} — the premise moved, arm withholds")
        sys.exit(1)
    if not in_main:
        stranded.append(f)
if len(stranded) != 5:
    print(f"\nREFUSED: {5 - len(stranded)} of the five policy files are already in "
          f"origin/main — the finding is closed on main, this arm no longer holds")
    sys.exit(1)
print(f"\npolicy files absent from main: {len(stranded)} of 5 (asserted, not just printed)")

src = git("show", f"{BRANCH}:{POLICY}")
if not src:
    print("\nREFUSED: policy file not readable from the branch — arm withholds")
    sys.exit(1)
open("/tmp/rtp-av.cjs", "w", encoding="utf-8").write(src)

probe = r"""
const p=require('/tmp/rtp-av.cjs'),fs=require('fs');
const s=JSON.parse(fs.readFileSync('data/series.json','utf8'));
const out=[];
for(const [name,ser] of Object.entries(s.series||s)){
  for(const part of (ser.parts||[])){
    const f='articles/'+part.slug+'/index.html';
    if(!fs.existsSync(f)) continue;
    const w=p.readerWordCount(fs.readFileSync(f,'utf8'));
    const pol=p.minutesForWords(w);
    out.push({series:name,slug:part.slug,declared:part.readingTime,policy:pol,words:w});
  }
}
console.log(JSON.stringify(out));
"""
rows = json.loads(subprocess.run(["node", "-e", probe], cwd=ROOT,
                                 capture_output=True, text=True, check=True).stdout)

# §AW: the files below are tracked but NOT delivered — migration/page-ownership.json
# marks these routes owner=astro and copy-legacy-to-dist.js skips exactly those.
# So this table answers «what would the policy say about this artefact», not
# «what does the reader get». Check 29 measures the delivered page. Said here
# because a table printed without its scope is how §AV's own finding happened.
print("SCOPE: measured on articles/<slug>/index.html, which for astro-owned routes")
print("       is NOT copied into dist — see check 29 for the delivered page.")
print("\nseries parts with a page on disk: declared vs the branch's own policy")
print(f"{'series':14s} {'part':40s} {'decl':>5} {'policy':>7} {'words':>6} {'dev':>6}")
for r in sorted(rows, key=lambda x: -abs(x['declared'] - x['policy']) / x['policy']):
    dev = abs(r['declared'] - r['policy']) / r['policy']
    flag = "  <--" if dev > 0.2 else ""
    print(f"{r['series']:14s} {r['slug']:40s} {r['declared']:>5} {r['policy']:>7} "
          f"{r['words']:>6} {dev*100:>5.0f}%{flag}")

off = [r for r in rows if abs(r['declared'] - r['policy']) / r['policy'] > 0.2]
ok = [r for r in rows if abs(r['declared'] - r['policy']) / r['policy'] <= 0.2]
print(f"\nwithin 20% of the policy : {len(ok)}")
print(f"off by more than 20%     : {len(off)}  {[r['slug'] for r in off]}")

# Control A: the criterion must find both kinds, or it is not measuring agreement.
ctrl_a = len(ok) >= 1 and len(off) >= 1
print(f"control A — both kinds present      : {'OK' if ctrl_a else 'BROKEN — arm withholds'}")

# Control B: at least two parts must be off by more than 2x (the §AV claim is
# «up to 173%», and a single 2x case could be one page's typo). Stated as a
# separate arm so a weakening of the finding fails here rather than silently
# shrinking the table.
big = [r for r in off if abs(r['declared'] - r['policy']) / r['policy'] > 1.0]
ctrl_b = len(big) >= 2
print(f"control B — two or more parts >2x   : {'OK' if ctrl_b else 'BROKEN'} "
      f"({len(big)}: {[r['slug'] for r in big]})")

sys.exit(0 if (ctrl_a and ctrl_b) else 1)
