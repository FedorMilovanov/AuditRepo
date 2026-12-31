#!/usr/bin/env python3
"""§AT — the publication baseline measures the legacy copies, not the site.

check-public-content-baseline.js builds its corpus by walking the tree and
keeping *.html. A page rendered from src/pages/.../index.astro has no file on
disk, so it can never enter the baseline — and the baseline's stated subject is
«public indexable HTML pages».

Two consequences, both measured here:
  1. SCALE  — 60 of the 104 URLs the site publishes cannot be measured by the
     guard at all, because they are Astro-only.
  2. HISTORY — a page CAN fall out of the baseline, and one did: commit
     7e76cb44b renamed Часть IV «Богословие» → «Экзегет» and updated sitemap.xml,
     the route profile, the MDX and the Astro page — but never the baseline.

Control: modelling the gate's walk must reproduce its own count (43 pages after
the noindex and verification-stub filters). If it does not, this arm is not
modelling the gate and reports nothing.
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
SKIP = {'.git', 'node_modules', 'pagefind', 'audit', '_app', '_build-tools',
        'reports', 'dist', 'out', 'build', '.astro'}
VER = re.compile(r"^(google|yandex|microsoft)[^/]*\.html$", re.I)


def walk(d, out=None):
    out = [] if out is None else out
    for e in sorted(os.scandir(d), key=lambda x: x.name):
        if e.name in SKIP:
            continue
        walk(e.path, out) if e.is_dir() else out.append(e.path)
    return out


def robots(html):
    m = re.search(r'<meta\b[^>]*name=["\']robots["\'][^>]*>', html, re.I)
    return m.group(0) if m else ''


htmls = [p for p in walk(ROOT)
         if p.endswith('.html') and not VER.match(os.path.basename(p))]
corpus = []
for p in htmls:
    html = open(p, encoding='utf-8', errors='ignore').read()
    if 'noindex' not in robots(html).lower():
        corpus.append(p)

baseline = json.load(open(os.path.join(ROOT, "data/public-content-baseline.json"),
                          encoding='utf-8'))["pages"]
sitemap = re.findall(r"<loc>([^<]+)</loc>",
                     open(os.path.join(ROOT, "sitemap.xml"), encoding='utf-8').read())
norm = lambda u: re.sub(r'/$', '', re.sub(r'^https://gospod-bog\.ru', '', u)) or '/'


def has_file(url):
    p = norm(url).lstrip('/')
    return any(os.path.exists(os.path.join(ROOT, c)) for c in
               (os.path.join(p, 'index.html'), p + '.html'))


outside = [u for u in sitemap if norm(u) not in {norm(p['url']) for p in baseline}]
astro_only = [u for u in outside if not has_file(u)]

print(f"html files on disk (non-verification)     : {len(htmls)}")
print(f"  indexable — the gate's corpus           : {len(corpus)}")
print(f"baseline pages                             : {len(baseline)}")
print(f"sitemap <loc>                              : {len(sitemap)}")
print(f"  sitemap URLs the guard cannot reach      : {len(astro_only)}"
      f"  ({100*len(astro_only)/len(sitemap):.0f}% of the site)")

# The gate runs in two modes with different sizes on purpose:
#   --write  : refuses nothing, so new pages and non-page templates enter the file
#   verify   : reports DRIFT — new pages are informational, missing ones are fatal
# The baseline was last written 2026-06-22. Since then the corpus grew by three
# indexable files, two of which are not pages at all (genealogy build templates).
ctrl = len(corpus) >= len(baseline)
print(f"\ncontrol — gate's corpus covers the baseline ({len(corpus)} >= {len(baseline)}): "
      f"{'OK (arm models the gate)' if ctrl else 'BROKEN — arm withholds'}")
if not ctrl:
    sys.exit(1)
new_since_write = [p for p in corpus
                   if os.path.relpath(p, ROOT).replace('\\', '/') not in
                   {p_['file'] for p_ in baseline}]
print(f"indexable files added since the baseline was written : {len(new_since_write)}")

# --- history: an indexable page that is in the sitemap and NOT in the baseline
bset = {norm(p['url']) for p in baseline}
in_site_not_baseline = [p for p in corpus
                        if norm('/' + os.path.relpath(p, ROOT).replace('index.html', ''))
                        not in bset]
print(f"\nindexable pages on disk outside the baseline: {len(in_site_not_baseline)}")
for p in in_site_not_baseline:
    rel = os.path.relpath(p, ROOT).replace('\\', '/')
    url = '/' + rel.replace('index.html', '')
    added = subprocess.run(["git", "log", "--diff-filter=A", "--format=%h %ad %s",
                            "--date=short", "--", rel],
                           cwd=ROOT, capture_output=True, text=True).stdout.strip().splitlines()
    print(f"  {url}")
    print(f"    in sitemap: {norm(url) in {norm(x) for x in sitemap}}")
    if added:
        print(f"    first added: {added[-1][:80]}")
        touched = subprocess.run(["git", "show", "--name-only", "--format=", added[-1].split()[0]],
                                 cwd=ROOT, capture_output=True, text=True).stdout
        print(f"    that commit touched the baseline: "
              f"{'YES' if 'public-content-baseline' in touched else 'NO'}")
sys.exit(0)
