import re,json,os
from html.parser import HTMLParser
own=json.load(open('migration/page-ownership.json'))['routes']

class Parse(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack=[]; self.skip=0; self.pfdepth=None
        self.tot=0; self.idx=0; self.regions=[]; self.cur=None; self.h1=0; self.h1_in=0
        self.heads_out=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','style','template'):
            self.skip+=1; self.stack.append((tag,1,False)); return
        hid = ('hidden' in a) or a.get('aria-hidden')=='true' or 'sr-only' in (a.get('class') or '')
        if hid: self.skip+=1
        pf='data-pagefind-body' in a
        self.stack.append((tag,1 if hid else 0,pf))
        if pf and self.pfdepth is None:
            self.pfdepth=self.skip; self.cur=0
        if tag=='h1': self.h1+=1
    def handle_endtag(self,tag):
        while self.stack:
            t,h,pf=self.stack.pop()
            if t==tag:
                if h and self.skip>0: self.skip-=1
                if pf and self.pfdepth is not None:
                    self.regions.append(self.cur or 0); self.cur=None; self.pfdepth=None
                break
    def handle_data(self,d):
        if self.skip: return
        w=len(d.split()); self.tot+=w
        if self.pfdepth is not None:
            self.idx+=w; self.cur=(self.cur or 0)+w

rows=[]
for r in own:
    p='dist'+r+'index.html'
    if not os.path.exists(p): continue
    s=open(p,encoding='utf-8').read()
    if 'data-pagefind-body' not in s: continue
    e=Parse(); e.feed(s); e.close()
    rows.append(dict(route=r,visible=e.tot,indexed=e.idx,regions=e.regions,h1=e.h1))
rows.sort(key=lambda x:(x['indexed']/x['visible'] if x['visible'] else 1))
low=[x for x in rows if x['visible'] and x['indexed']/x['visible']<0.95]
print(f"indexed routes: {len(rows)}   median coverage: {sorted(x['indexed']/x['visible'] for x in rows if x['visible'])[len(rows)//2]:.3f}")
print(f"routes below 95% coverage: {len(low)}\n")
print(f"{'route':46s} {'vis':>5s} {'idx':>5s} {'cov':>6s}  regions")
for x in low:
    print(f"{x['route']:46s} {x['visible']:5d} {x['indexed']:5d} {(x['indexed']/x['visible']):6.1%}  {x['regions']}")
json.dump(rows,open('/tmp/pf3.json','w'),ensure_ascii=False,indent=1)
