import json,re,glob,os
D=json.load(open('data/bible/public-domain-russyn.json'))
B=D['books']
ALIAS={'Быт':'GEN','Исх':'EXO','Лев':'LEV','Числ':'NUM','Чис':'NUM','Втор':'DEU','Нав':'JOS','Суд':'JDG',
'1 Цар':'1SA','2 Цар':'2SA','3 Цар':'1KI','4 Цар':'2KI','Пс':'PSA','Притч':'PRO','Прит':'PRO','Еккл':'ECC',
'Ис':'ISA','Иер':'JER','Плач':'LAM','Иез':'EZK','Дан':'DAN','Ос':'HOS','Иоил':'JOL','Ам':'AMO','Авд':'OBA',
'Ион':'JON','Мих':'MIC','Наум':'NAM','Авв':'HAB','Соф':'ZEP','Агг':'HAG','Зах':'ZEC','Мал':'MAL',
'Мф':'MAT','Мк':'MRK','Лк':'LUK','Ин':'JHN','Деян':'ACT','Иак':'JAS','1 Пет':'1PE','2 Пет':'2PE',
'1 Ин':'1JN','2 Ин':'2JN','3 Ин':'3JN','Иуд':'JUD','Отк':'REV','Откр':'REV','Рим':'ROM',
'1 Кор':'1CO','2 Кор':'2CO','Гал':'GAL','Еф':'EPH','Флп':'PHP','Кол':'COL','1 Фес':'1TH','2 Фес':'2TH',
'1 Тим':'1TI','2 Тим':'2TI','Тит':'TIT','Флм':'PHM','Евр':'HEB'}
def norm(s):
    s=s.lower().replace('ё','е')
    s=re.sub(r'[^а-яa-z0-9\s]',' ',s)
    return re.sub(r'\s+',' ',s).strip()
def get(bid,ch,v):
    b=B.get(bid,{})
    return b.get(f"{ch}:{v}") or b.get(f"{ch}:{v}–{v}")
REF=re.compile(r'([1-3]?\s?[А-ЯЁ][а-яё]*\.?)\s*(\d+)\s*[:.]\s*(\d+)(?:\s*[–\-—]\s*(\d+))?')
def pairs(text):
    out=[]
    for m in re.finditer(r'«([^»]{10,500})»\s*\(([^)]{3,60})\)', text):
        q=m.group(1); 
        for r2 in REF.finditer(m.group(2)):
            out.append((q, r2.group(1).strip(), int(r2.group(2)), int(r2.group(3)), int(r2.group(4)) if r2.group(4) else None))
    return out
rows=[]
for f in sorted(glob.glob('/tmp/slot3/*.txt')):
    t=open(f).read()
    for q,book,ch,v1,v2 in pairs(t):
        bid=ALIAS.get(book) or ALIAS.get(book.rstrip('.'))
        if not bid: continue
        txt=' '.join(x for x in (get(bid,ch,v) for v in range(v1,(v2 or v1)+1)) if x)
        if not txt: continue
        qw=[w for w in norm(q).replace('…',' ').split() if len(w)>1]
        if not qw: continue
        vw=set(norm(txt).split())
        cov=sum(1 for w in qw if w in vw)/len(qw)
        rows.append(dict(file=os.path.basename(f),ref=f"{book} {ch}:{v1}"+(f"-{v2}" if v2 else ""),cov=round(cov,2),n=len(qw),q=q,corpus=txt))
json.dump(rows,open('/tmp/scripture/rows2.json','w'),ensure_ascii=False,indent=1)
print('pairs',len(rows))
bad=[r for r in rows if r['cov']<0.8 and r['n']>=5]
print('low-cov substantial:',len(bad))
for r in sorted(bad,key=lambda x:x['cov']):
    print(f"\n[{r['cov']:.2f}] {r['file'][:36]:38s} {r['ref']:14s} n={r['n']}")
    print('  Q:',r['q'][:180])
    print('  C:',r['corpus'][:180])
