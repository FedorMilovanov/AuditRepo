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
    return b.get(f"{ch}:{v}")
REF=re.compile(r'([1-3]\s?[А-ЯЁа-яё][а-яё]*\.?|[А-ЯЁ][а-яё]*\.?)\s*(\d+)\s*[:.]\s*(\d+)(?:\s*[–\-—]\s*(\d+))?')
rows=[]
for f in sorted(glob.glob('/tmp/slot3/*.txt')):
    t=open(f,encoding='utf-8').read()
    for m in re.finditer(r'«([^»]{12,600})»\s*\(([^)]{3,70})\)', t):
        q=m.group(1)
        for r2 in REF.finditer(m.group(2)):
            book=r2.group(1).strip()
            bid=ALIAS.get(book) or ALIAS.get(book.rstrip('.'))
            if not bid: continue
            ch=int(r2.group(2)); v1=int(r2.group(3)); v2=int(r2.group(4)) if r2.group(4) else v1
            if v2-v1>8: continue
            vs=[get(bid,ch,v) for v in range(v1,v2+1)]
            if not any(vs): continue
            corpus=' '.join(x for x in vs if x)
            qw=[w for w in norm(q.replace('…',' ')).split() if len(w)>2]
            if len(qw)<4: continue
            cw=set(norm(corpus).split())
            cov=sum(1 for w in qw if w in cw)/len(qw)
            rows.append(dict(file=os.path.basename(f),ref=f"{book} {ch}:{v1}"+(f"-{v2}" if v2!=v1 else ""),cov=round(cov,3),n=len(qw),q=q,corpus=corpus))
json.dump(rows,open('/tmp/scripture/slot3.json','w'),ensure_ascii=False,indent=1)
print('quote+ref pairs verified against RUSSYN corpus:',len(rows))
import statistics
print('coverage distribution: median',round(statistics.median([r['cov'] for r in rows]),3))
for thr in (0.95,0.9,0.8):
    print(f'  >= {thr}: {sum(1 for r in rows if r["cov"]>=thr)}/{len(rows)}')
print('\nBelow 0.70 (manual review):')
for r in sorted([x for x in rows if x['cov']<0.70],key=lambda x:x['cov']):
    print(f"\n[{r['cov']:.2f}] {r['file'][:38]:40s} {r['ref']}")
    print('   Q:',r['q'][:170])
    print('   C:',r['corpus'][:170])
