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
