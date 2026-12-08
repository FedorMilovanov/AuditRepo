import json,re,os
d=json.load(open('data/editorial-metadata.json'))
recs=d['records']
print('policy:', json.dumps(d.get('policy'),ensure_ascii=False)[:300])
print('sourceCommit:', d.get('sourceCommit'))
print('records:',len(recs))
mismatch=[]; missing=[]
for route,rec in recs.items():
    p='dist'+route+'index.html'
    if not os.path.exists(p):
        missing.append(route); continue
    s=open(p,encoding='utf-8').read()
    obs=rec.get('observations') or {}
    live={}
    m=re.search(r'<meta property="article:published_time" content="([^"]+)"',s)
    live['metaPublishedAt']=m.group(1) if m else None
    m=re.search(r'<meta property="article:modified_time" content="([^"]+)"',s)
    live['metaModifiedAt']=m.group(1) if m else None
    # jsonld
    jp=re.search(r'"datePublished":\s*"([^"]+)"',s); jm=re.search(r'"dateModified":\s*"([^"]+)"',s)
    live['jsonLdPublishedAt']=jp.group(1) if jp else None
    live['jsonLdModifiedAt']=jm.group(1) if jm else None
    # visible: find .article-meta or article-byline date span with a Russian date
    MONTHS='января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря'
    vis=re.findall(r'(\d{1,2}\s+(?:'+MONTHS+r')\s+\d{4})', s)
    live['visiblePublishedAt']=vis[0] if vis else None
    diffs={k:(obs.get(k),live.get(k)) for k in live if k in obs and obs.get(k)!=live.get(k)}
    if diffs: mismatch.append((route,diffs))
print('\nrecords where current dist differs from recorded observation:',len(mismatch))
for r,diffs in mismatch:
    print(f"\n  {r}")
    for k,(o,l) in diffs.items(): print(f"     {k}: recorded={o!r}  current={l!r}")
if missing: print('\nrecords with no dist page:',missing)
