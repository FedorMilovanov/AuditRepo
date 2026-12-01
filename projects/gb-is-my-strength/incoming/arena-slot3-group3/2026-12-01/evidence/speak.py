import json,glob,re
# strip script/style, then test selectors as class/tag presence in markup only
def strip(s):
    s=re.sub(r'<script[\s\S]*?</script>',' ',s)
    s=re.sub(r'<style[\s\S]*?</style>',' ',s)
    return s
def count_sel(markup, sel):
    sel=sel.strip()
    if re.fullmatch(r'\.[A-Za-z0-9_-]+', sel):
        c=sel[1:]
        return len(re.findall(r'class="[^"]*(?<![\w-])'+re.escape(c)+r'(?![\w-])', markup))
    if re.fullmatch(r'#[A-Za-z0-9_-]+', sel):
        return len(re.findall(r'id="'+re.escape(sel[1:])+r'"', markup))
    if re.fullmatch(r'\[[A-Za-z0-9_-]+\]', sel):
        return len(re.findall(r'\s'+re.escape(sel[1:-1])+r'(?=[\s=>/])', markup))
    if re.fullmatch(r'[a-z0-9]+', sel):
        return len(re.findall(r'<'+sel+r'[\s>]', markup))
    return None
rows=[]
for f in sorted(glob.glob('dist/**/index.html',recursive=True)):
    route=f.replace('dist','').replace('/index.html','/')
    s=open(f,encoding='utf-8').read()
    sels=set()
    for b in re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>',s):
        for m in re.finditer(r'"cssSelector"\s*:\s*(\[[^\]]*\]|"[^"]*")', b):
            sels.update(re.findall(r'"([^"]+)"', m.group(1)))
    if not sels: continue
    mk=strip(s)
    detail={sel:count_sel(mk,sel) for sel in sels}
    rows.append((route,detail))
json.dump({r:d for r,d in rows}, open('/tmp/speak.json','w'), ensure_ascii=False, indent=1)
zero=[(r,[k for k,v in d.items() if v==0]) for r,d in rows]
zero=[z for z in zero if z[1]]
print('routes with speakable:',len(rows))
print('routes where >=1 declared selector matches NOTHING in markup:',len(zero))
from collections import Counter
c=Counter()
for r,z in zero:
    for x in z: c[x]+=1
print('\nzero-match selector frequency:',c.most_common())
print('\nper-route:')
for r,z in zero: print(f"  {r:52s} {z}")
