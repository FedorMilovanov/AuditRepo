#!/usr/bin/env python3
"""§AU — the fix for the Gill reading times exists, is correct, and is not merged.

Three facts, each checked here:

  1. gill-reading-time-canonical-audit.js takes its canonical from MDX
     frontmatter and cross-checks five consumers (series.json, search-manifest,
     links-graph, legacy pages). It never counts a word. So it can only prove
     the number is propagated, never that it is true.

  2. The numbers are false for one part. Part III («Экзегет») declares 71 min;
     the page the reader is served contains 4 186 words ≈ 23 min. The other
     five parts sit within 0.94–1.39x of 180 wpm.

  3. Commit 20f1d8b73 «fix(reading-time): align the Gill series with the body
     actually on the page» (2026-11-13) fixes exactly this — 71 -> 23, and
     adjusts the audit's own expectations. It lives on
     remotes/origin/arena/4786e4e2-gb-is-my-strength and is NOT an ancestor of
     main. Its merge-base with this Product is 9618e8240 (2026-11-11).

Control: parts that already agree must be found, otherwise the measurement is
not measuring. Product is read-only; git queries only.
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout


def words(html):
    body = re.search(r"<body[^>]*>([\s\S]*)</body>", html)
    body = body.group(1) if body else html
    body = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", " ", body, flags=re.I)
    return len(re.findall(r"[A-Za-zА-Яа-яЁё0-9]{2,}", re.sub(r"<[^>]+>", " ", body)))


series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
gill = (series.get("series") or series)["dzhon-gill"]

print("A — declared minutes vs the page served")
rows = []
for p in gill["parts"]:
    page = os.path.join(ROOT, "articles", p["slug"], "index.html")
    if not os.path.exists(page):
        continue
    w = words(open(page, encoding="utf-8").read())
    rows.append((p["slug"], p["readingTime"], w, p["readingTime"] / (w / 180)))
for slug, rt, w, ratio in rows:
    flag = "  <-- off by >2x" if ratio > 2 or ratio < 0.5 else ""
    print(f"  {slug:30s} {rt:>3} min · {w:>5} words ≈ {w/180:>4.0f} min · {ratio:>4.2f}x{flag}")

outliers = [r for r in rows if r[3] > 2 or r[3] < 0.5]
consistent = [r for r in rows if 0.5 <= r[3] <= 2]
ctrl = len(consistent) >= 4 and len(outliers) >= 1
print(f"\n  consistent {len(consistent)} · outliers {len(outliers)}")
print(f"  control (both kinds present): {'OK' if ctrl else 'BROKEN — arm withholds'}")
if not ctrl:
    sys.exit(1)

audit = open(os.path.join(ROOT, "scripts/gill-reading-time-canonical-audit.js"),
             encoding="utf-8").read()
measures = bool(re.search(r"wordCount|/ ?180|\bwpm\b", audit))
print(f"\nB — the audit counts words: {measures}"
      f"   (canonical source: {re.search(r'Canonical source: .*', audit).group(0)[:60] if re.search(r'Canonical source: .*', audit) else '?'})")
r = subprocess.run(["node", "scripts/gill-reading-time-canonical-audit.js"],
                   cwd=ROOT, capture_output=True, text=True)
print(f"    verdict on a tree with 71 for a 23-minute page: exit {r.returncode}")

print("\nC — the fix that exists and is not in main")
FIX = "20f1d8b73"
print(f"    {FIX}  {git('log','-1','--format=%ad %s','--date=short',FIX).strip()[:66]}")
print(f"    changes part III: {git('show',FIX+'^:'+'src/content/articles/dzhon-gill-chast-4-ekzeget.mdx').count('readingTime: 71')} -> "
      f"{'23' if 'readingTime: 23' in git('show',FIX+':'+'src/content/articles/dzhon-gill-chast-4-ekzeget.mdx') else '?'}")
merged = subprocess.run(["git", "merge-base", "--is-ancestor", FIX, "HEAD"], cwd=ROOT).returncode == 0
branches = git("branch", "-a", "--contains", FIX).strip().replace("*", "").strip()
print(f"    ancestor of HEAD: {merged}")
print(f"    lives on        : {branches or '(no local ref)'}")
print(f"    merge-base      : {git('merge-base','HEAD',FIX).strip()[:7]} "
      f"{git('log','-1','--format=%ad','--date=short',git('merge-base','HEAD',FIX).strip()).strip()}")

on_remote = "arena/4786e4e2-gb-is-my-strength" in git("ls-remote", "--heads", "origin")
print(f"    branch still present on origin : {on_remote}")
per_day = git("log", "--format=%ad", "--date=short", "--since=2026-11-11",
              "--until=2026-11-16", "origin/main").split()
print(f"    main commits 11–16 Nov 2026    : {len(per_day)}")
sys.exit(0)
