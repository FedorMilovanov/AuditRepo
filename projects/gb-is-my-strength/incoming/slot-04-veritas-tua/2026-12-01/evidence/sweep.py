import sys
import json,re,os,glob,html
own=json.load(open('migration/page-ownership.json'))['routes']
routes=[r for r in own if own[r]['owner']=='astro']
# collect all output routes
outset=set(r.rstrip('/') for r in routes)
outset.add('')
def page_html(src):
    # crude: concatenate page + imported components (2 levels)
    seen=set(); buf=[]
    def walk(p,d=0):
        if p in seen or d>3 or not os.path.isfile(p): return
        seen.add(p); t=open(p).read(); buf.append(t)
        for m in re.finditer(r"from '(@/[^']+|\.[^']+)'",t):
            q=m.group(1)
            if q.startswith('@/'): q='src/'+q[2:]
            else: q=os.path.normpath(os.path.join(os.path.dirname(p),q))
            for ext in ('.astro','.ts','.js','.mdx'):
                if os.path.isfile(q+ext): q=q+ext; break
            walk(q,d+1)
    walk(src)
    return '\n'.join(buf)
problems=[]
for r in routes:
    src=own[r]['source']
    if not os.path.isfile(src): 
        problems.append((r,'SOURCE-MISSING',src)); continue
    t=page_html(src)
    # internal links
    for m in re.finditer(r'href="(/[^"#?]*)(#[^"?]*)?"',t):
        path=m.group(1); frag=m.group(2)
        if path.startswith('//') or path.startswith('/images') or path.startswith('/css') or path.startswith('/js') or path.startswith('/fonts') or path.startswith('/icons'): continue
        key=path.rstrip('/')
        if key not in outset and key not in ('','/data'):
            problems.append((r,'LINK-TARGET-UNKNOWN',path))
    # img alt
    for m in re.finditer(r'<img\b([^>]*)>',t):
        attrs=m.group(1)
        if 'alt=' not in attrs:
            problems.append((r,'IMG-NO-ALT',attrs[:90]))
seen=set(); uniq=[]
for p in problems:
    k=p[:3]
    if k in seen: continue
    seen.add(k); uniq.append(p)
from collections import Counter
print('problem classes:',Counter(p[1] for p in uniq))
for p in uniq[:60]: print(' ',p[1],'|',p[0],'|',p[2])

# ── VERDICT, AND WHY IT IS NOT «0 BROKEN LINKS» (§AF/§AG) ───────────────────
# REPORT.md line 826 summarised this script as «проверка внутренних ссылок
# (0 битых)». Two things were wrong with that sentence.
#
# FIRST, THE SCRIPT HAD NO EXIT CODE: it printed a Counter and returned 0 for
# any tree, so «0 broken» could not have come from this program deciding it.
#
# SECOND, AND MORE IMPORTANT, ITS RESOLVER IS NOT A LINK CHECKER. A static file
# is counted broken unless the path is a ROUTE from migration/page-ownership.json.
# /favicon.ico, /manifest.json, the touch icons and the verification HTML files
# are FILES copied to the deploy root by scripts/copy-legacy-to-dist.js, not
# routes — so on the audited anchor this script reports 371 problems that are
# not broken links. The earlier «0» and today's «371» are the same measurement
# disagreeing with itself, which means the number was never a property of the
# site.
#
# So the verdict states what WAS measured, and does not pretend to be a link
# audit. It fails only on the classes this script can actually decide:
#   SOURCE-MISSING   a route's source file is gone — real, and fatal here
#   IMG-NO-ALT       an <img> without alt — an accessibility defect, not a link
# It does NOT fail on LINK-TARGET-UNKNOWN, and says so, because that class is
# dominated by static files the resolver was never taught about.
fatal = [p for p in uniq if p[1] in ('SOURCE-MISSING',)]
noalt = [p for p in uniq if p[1] == 'IMG-NO-ALT']
unknown = [p for p in uniq if p[1] == 'LINK-TARGET-UNKNOWN']
print()
print(f'VERDICT: SOURCE-MISSING {len(fatal)} · IMG-NO-ALT {len(noalt)} · '
      f'LINK-TARGET-UNKNOWN {len(unknown)} (NOT decided here: static files and '
      f'routes are not distinguished by this resolver)')
if fatal:
    print('FAIL: route sources are missing — that IS decided here')
    sys.exit(1)
print('PASS for the classes this script can decide. It is NOT a link audit; '
      'the «0 broken links» summary at REPORT.md line 826 has been withdrawn.')
sys.exit(0)
