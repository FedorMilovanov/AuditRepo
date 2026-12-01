import re,json,glob,os
from html.parser import HTMLParser

class C(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.cls=set(); self.ids=set(); self.tags=set(); self.attrs=set()
    def handle_starttag(self,tag,attrs):
        self.tags.add(tag)
        for k,v in attrs:
            self.attrs.add(k)
            if k=='class' and v: self.cls.update(v.split())
            if k=='id' and v: self.ids.add(v)
    handle_startendtag=handle_starttag

def resolves(sel,c):
    sel=sel.strip()
    if sel.startswith('#'): return sel[1:] in c.ids
    if sel.startswith('.'): return sel[1:] in c.cls
    if sel.startswith('['): return sel.strip('[]').split('=')[0].strip('"\'') in c.attrs
    return sel.split('.')[0].split('[')[0] in c.tags

rows=[]
for f in sorted(glob.glob('dist/**/index.html',recursive=True)):
    s=open(f,encoding='utf-8').read()
    if 'SpeakableSpecification' not in s: continue
    route='/'+os.path.relpath(f,'dist').replace('\\','/').replace('index.html','')
    route=route.rstrip('/')+'/'
    body=re.sub(r'<script[\s\S]*?</script>',' ',s); body=re.sub(r'<style[\s\S]*?</style>',' ',body)
    c=C(); c.feed(body); c.close()
    lds=re.findall(r'<script[^>]*application/ld\+json[^>]*>([\s\S]*?)</script>',s)
    sels=[]
    for l in lds:
        for m in re.finditer(r'"cssSelector"\s*:\s*(\[[^\]]*\]|"[^"]*")',l):
            sels+=re.findall(r'"([^"]+)"',m.group(1))
    miss=[x for x in sels if not resolves(x,c)]
    rows.append({'route':route,'selectors':sels,'unmatched':miss})
bad=[r for r in rows if r['unmatched']]
print(f"routes with SpeakableSpecification: {len(rows)}")
print(f"  routes with >=1 declared selector that resolves to ZERO nodes: {len(bad)}\n")
from collections import Counter
c0=Counter()
for r in bad:
    for x in r['unmatched']: c0[x]+=1
print('dead selector frequency:',dict(c0))
print()
for r in bad:
    print(f"  {r['route']:50s} DEAD={r['unmatched']}")
json.dump(rows,open('/tmp/sp4.json','w'),ensure_ascii=False,indent=1)
