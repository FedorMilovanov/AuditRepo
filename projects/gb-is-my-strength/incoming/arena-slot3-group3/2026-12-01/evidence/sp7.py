import re,json,glob,os
from html.parser import HTMLParser

class C(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.cls=set(); self.ids=set(); self.tags=set(); self.attrs=set()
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

def take(node,out):
    raw=node.get('cssSelector')
    if raw is None: return
    out.extend([x for x in (raw if isinstance(raw,list) else [raw]) if isinstance(x,str) and x.strip()])

def walk(v,out):
    if isinstance(v,dict):
        if v.get('@type')=='SpeakableSpecification':
            take(v,out); return
        sp=v.get('speakable')
        if isinstance(sp,dict):
            take(sp,out); return
        for x in v.values(): walk(x,out)
    elif isinstance(v,list):
        for x in v: walk(x,out)

rows=[]
for f in sorted(glob.glob('dist/**/index.html',recursive=True)):
    s=open(f,encoding='utf-8').read()
    if 'SpeakableSpecification' not in s: continue
    route='/'+os.path.relpath(f,'dist').replace('\\','/').replace('index.html','')
    route=route.rstrip('/')+'/'
    body=re.sub(r'<script[\s\S]*?</script>',' ',s); body=re.sub(r'<style[\s\S]*?</style>',' ',body)
    c=C(); c.feed(body); c.close()
    sels=[]
    for m in re.finditer(r'<script[^>]*application/ld\+json[^>]*>([\s\S]*?)</script>',s):
        try: payload=json.loads(m.group(1))
        except Exception: continue
        walk(payload,sels)
    miss=[x for x in sels if not resolves(x,c)]
    rows.append({'route':route,'selectors':sels,'unmatched':miss})

print(f"routes with SpeakableSpecification: {len(rows)}")
print(f"  routes with >=1 selector resolving to ZERO nodes: {len([r for r in rows if r['unmatched']])}")
print(f"  total dead selector instances: {sum(len(r['unmatched']) for r in rows)}")
from collections import Counter
c1=Counter(x for r in rows if r['unmatched'] for x in r['unmatched'])
print(f"  dead selector frequency: {dict(c1)}")
c2=Counter(tuple(r['selectors']) for r in rows)
print(f"\ndistinct authored lists:")
for k,v in c2.most_common(): print(f"   {v:3d} × {list(k)}")
c3=Counter(tuple(r['unmatched']) for r in rows if r['unmatched'])
print(f"\ndistinct dead-sets:")
for k,v in c3.most_common(): print(f"   {v:3d} × {list(k)}")
json.dump(rows,open('/tmp/sp7.json','w'),ensure_ascii=False,indent=1)
print("\n--- routes with dead selectors ---")
for r in rows:
    if r['unmatched']: print(f"  {r['route']:52s} declared={r['selectors']} DEAD={r['unmatched']}")
