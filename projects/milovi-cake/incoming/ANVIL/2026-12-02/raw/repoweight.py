import subprocess, sys, json, hashlib, collections, os, re

ref = sys.argv[1]
out = subprocess.run(['git','ls-tree','-r','-l','-z',ref],cwd='/home/user/AuditRepo',
                     capture_output=True,check=True).stdout.decode('utf-8','replace')
files=[]
for rec in out.split('\0'):
    if not rec.strip(): continue
    meta, path = rec.split('\t',1)
    mode,typ,sha,size = meta.split()
    if typ!='blob': continue
    files.append((path,int(size),sha))

total_bytes=sum(s for _,s,_ in files)
res={'ref':ref,'files':len(files),'totalMB':round(total_bytes/1048576,2)}

def area(p):
    parts=p.split('/')
    if parts[0]=='projects' and len(parts)>2: return f'projects/{parts[1]}/{parts[2]}'
    return parts[0]
byarea=collections.defaultdict(lambda:[0,0])
for p,s,_ in files:
    a=area(p); byarea[a][0]+=1; byarea[a][1]+=s
res['byArea']=[{'area':k,'files':v[0],'MB':round(v[1]/1048576,2)} for k,v in
               sorted(byarea.items(),key=lambda kv:-kv[1][1])][:10]

byproj=collections.defaultdict(lambda:[0,0])
for p,s,_ in files:
    if p.startswith('projects/'):
        pr=p.split('/')[1]; byproj[pr][0]+=1; byproj[pr][1]+=s
res['byProject']=[{'project':k,'files':v[0],'MB':round(v[1]/1048576,2),
                   'pct':round(100*v[1]/total_bytes,1)} for k,v in
                  sorted(byproj.items(),key=lambda kv:-kv[1][1])]

byext=collections.defaultdict(lambda:[0,0])
for p,s,_ in files:
    e=os.path.splitext(p)[1].lower() or '(none)'
    byext[e][0]+=1; byext[e][1]+=s
res['byExt']=[{'ext':k,'files':v[0],'MB':round(v[1]/1048576,2),
               'pct':round(100*v[1]/total_bytes,1)} for k,v in
              sorted(byext.items(),key=lambda kv:-kv[1][1])][:8]

# incoming folder census + month buckets
inc_folders=set(); inc_by_proj=collections.Counter()
month_files=collections.defaultdict(lambda:[0,0])
CUR_MONTH='2026-12'
old_files=0; old_bytes=0
for p,s,_ in files:
    m=re.match(r'^projects/([^/]+)/incoming/([^/]+)/(\d{4}-\d{2}-\d{2})/',p)
    if m:
        inc_by_proj[m.group(1)]+=1
        inc_folders.add((m.group(1),m.group(2),m.group(3)))
        if m.group(1)=='gb-is-my-strength':
            mon=m.group(3)[:7]
            month_files[mon][0]+=1; month_files[mon][1]+=s
            if mon<CUR_MONTH: old_files+=1; old_bytes+=s
res['incomingAgentDateFolders']=len(inc_folders)
res['incomingFoldersByProject']=dict(inc_by_proj)
res['gbIncomingByMonth']=[{'month':k,'files':v[0],'MB':round(v[1]/1048576,2)}
                          for k,v in sorted(month_files.items())]
res['gbIncomingOlderThanCurrentMonth']={'files':old_files,'MB':round(old_bytes/1048576,2)}

# sidecars + oversized binaries
sidecars=[p for p,_,_ in files if p.endswith('.artifact.json')]
res['artifactSidecars']={'count':len(sidecars),'paths':sidecars[:10]}
pngs=[(p,s) for p,s,_ in files if p.lower().endswith('.png')]
over1=sorted([x for x in pngs if x[1]>1048576],key=lambda x:-x[1])
over2=sorted([x for x in pngs if x[1]>2*1048576],key=lambda x:-x[1])
res['pngOver1MiB']={'count':len(over1),'MB':round(sum(s for _,s in over1)/1048576,2),
                    'withSidecar':sum(1 for p,_ in over1 if p+'.artifact.json' in sidecars or
                                      os.path.splitext(p)[0]+'.artifact.json' in sidecars)}
res['pngOver2MiB']=[{'path':p,'MB':round(s/1048576,2)} for p,s in over2]

# duplicate content by blob sha (git dedupes identical content -> same sha)
bysha=collections.defaultdict(list)
for p,s,sha in files:
    if s>=4096: bysha[sha].append((p,s))
dups={k:v for k,v in bysha.items() if len(v)>1}
redundant=sum(len(v)-1 for v in dups.values())
redundant_bytes=sum(sum(s for _,s in v)-v[0][1] for v in dups.values())
res['duplicates']={'groups':len(dups),'redundantFiles':redundant,
                   'redundantMB':round(redundant_bytes/1048576,2),
                   'pctOfTree':round(100*redundant_bytes/total_bytes,1)}

# archive sweeps
arch=collections.defaultdict(lambda:[0,0])
for p,s,_ in files:
    m=re.match(r'^projects/([^/]+)/archive/([^/]+)/',p)
    if m: arch[(m.group(1),m.group(2))][0]+=1; arch[(m.group(1),m.group(2))][1]+=s
res['archiveSweeps_named']=[{'dir':f'{k[0]}/archive/{k[1]}','files':v[0],'MB':round(v[1]/1048576,2)}
    for k,v in sorted(arch.items(),key=lambda kv:-kv[1][1])
    if 'stale' in k[1] or 'hygiene' in k[1] or 'consolidat' in k[1]]

print(json.dumps(res,ensure_ascii=False,indent=1))
