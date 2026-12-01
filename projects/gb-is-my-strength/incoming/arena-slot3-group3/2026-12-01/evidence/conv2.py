import json,re,os
from datetime import datetime,timezone,timedelta
MSK=timezone(timedelta(hours=3))
recs=json.load(open('data/editorial-metadata.json'))['records']
MON={'января':1,'февраля':2,'марта':3,'апреля':4,'мая':5,'июня':6,'июля':7,'августа':8,'сентября':9,'октября':10,'ноября':11,'декабря':12}
def msk(x):
    dt=datetime.fromisoformat(x.replace('Z','+00:00'))
    if dt.tzinfo is None: dt=dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(MSK)
out=[]
for route,rec in recs.items():
    p='dist'+route+'index.html'
    if not os.path.exists(p): continue
    s=open(p,encoding='utf-8').read()
    ep=msk(rec['editorialPublishedAt']); em=msk(rec['editorialModifiedAt'])
    mp=re.search(r'article:published_time" content="([^"]+)"',s)
    mm=re.search(r'article:modified_time" content="([^"]+)"',s)
    jp=re.search(r'"datePublished":\s*"([^"]+)"',s); jm=re.search(r'"dateModified":\s*"([^"]+)"',s)
    # visible: first Russian date INSIDE .article-meta or byline region before <article
    head=s[:s.find('<article')] if '<article' in s else s
    v=re.search(r'(\d{1,2})\s+('+'|'.join(MON)+r')\s+(\d{4})',head)
    vis=datetime(int(v.group(3)),MON[v.group(2)],int(v.group(1)),tzinfo=MSK) if v else None
    pub=[msk(x.group(1)) for x in (mp,jp) if x]
    mod=[msk(x.group(1)) for x in (mm,jm) if x]
    out.append(dict(route=route,status=rec['reviewStatus'],ep=ep,em=em,
        pub_ok=all(x.date()==ep.date() for x in pub) if pub else None,
        mod_ok=all(x.date()==em.date() for x in mod) if mod else None,
        vis_ok=(vis.date()==ep.date()) if vis else None,
        vis=vis.date() if vis else None, exp=ep.date()))
print('records:',len(out))
full=[r for r in out if all(v is True for v in (r['pub_ok'],r['mod_ok'],r['vis_ok']) if v is not None)]
print('fully converged (published+modified+visible all == editorial, Moscow time):',len(full))
bad=[r for r in out if any(v is False for v in (r['pub_ok'],r['mod_ok'],r['vis_ok']) if v is not None)]
print('with at least one disagreement:',len(bad))
for r in bad:
    print(f"  {r['route']:58s} status={r['status']:26s} pub={r['pub_ok']} mod={r['mod_ok']} vis={r['vis_ok']} (visible {r['vis']} vs editorial {r['exp']})")
print('\nAPPROVED record verdict:')
for r in out:
    if r['status']=='approved':
        print(' ',r['route'],'pub',r['pub_ok'],'mod',r['mod_ok'],'vis',r['vis_ok'],'| visible',r['vis'],'editorial',r['exp'],'| modified editorial',r['em'].date())
