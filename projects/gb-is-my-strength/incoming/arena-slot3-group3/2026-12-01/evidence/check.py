import json,re,glob,os,sys
D=json.load(open('data/bible/public-domain-russyn.json'))
BOOKS={k:v for k,v in D['books'].items()}
IDS=D['_meta']['bookIds']  # GEN->bytie
SLUG2ID={v:k for k,v in IDS.items()}

ALIAS={
 'Быт':'GEN','Бытие':'GEN','Исх':'EXO','Лев':'LEV','Числ':'NUM','Втор':'DEU','Втор.':'DEU',
 'Нав':'JOS','Суд':'JDG','1 Цар':'1SA','2 Цар':'2SA','3 Цар':'1KI','4 Цар':'2KI',
 'Пс':'PSA','Пс.':'PSA','Притч':'PRO','Прит':'PRO','Прит.':'PRO','Еккл':'ECC','Песн':'SNG',
 'Ис':'ISA','Ис.':'ISA','Иер':'JER','Иер.':'JER','Плач':'LAM','Иез':'EZK','Иез.':'EZK','Дан':'DAN','Дан.':'DAN',
 'Ос':'HOS','Иоил':'JOL','Ам':'AMO','Авд':'OBA','Ион':'JON','Мих':'MIC','Наум':'NAM','Авв':'HAB',
 'Соф':'ZEP','Агг':'HAG','Зах':'ZEC','Мал':'MAL',
 'Мф':'MAT','Мф.':'MAT','Мк':'MRK','Мк.':'MRK','Лк':'LUK','Лк.':'LUK','Ин':'JHN','Ин.':'JHN','Деян':'ACT',
 'Иак':'JAS','Иак.':'JAS','1 Пет':'1PE','1 Пет.':'1PE','2 Пет':'2PE','2 Пет.':'2PE',
 '1 Ин':'1JN','1 Ин.':'1JN','2 Ин':'2JN','3 Ин':'3JN','Иуд':'JUD','Отк':'REV','Откр':'REV','Отк.':'REV','Откр.':'REV',
 'Рим':'ROM','Рим.':'ROM','1 Кор':'1CO','1 Кор.':'1CO','2 Кор':'2CO','2 Кор.':'2CO','Гал':'GAL','Гал.':'GAL',
 'Еф':'EPH','Еф.':'EPH','Флп':'PHP','Флп.':'PHP','Кол':'COL','Кол.':'COL',
 '1 Фес':'1TH','1 Фес.':'1TH','2 Фес':'2TH','1 Тим':'1TI','1 Тим.':'1TI','2 Тим':'2TI','Тит':'TIT','Флм':'PHM',
 'Евр':'HEB','Евр.':'HEB',
}
def norm(s):
    s=s.lower().replace('ё','е')
    s=re.sub(r'[«»"„“”\'’(),;:!?—–\-\.\[\]]',' ',s)
    s=re.sub(r'[^а-яa-z0-9\s]',' ',s)
    return re.sub(r'\s+',' ',s).strip()

def verses(bid, ch, v1, v2=None):
    b=BOOKS.get(bid,{})
    out=[]
    if v2 is None: v2=v1
    for v in range(v1,v2+1):
        for key in (f"{ch}:{v}", f"{ch}:{v}–{v}", f"{ch}:{v}-{v}"):
            if key in b: out.append(b[key]); break
    return ' '.join(out)

REFRE=re.compile(r'^([1-3]?\s?[А-ЯЁа-яё][а-яёА-ЯЁ]*\.?)\s*(\d+)\s*[:.]\s*(\d+)(?:\s*[–\-—]\s*(\d+))?')

def check_file(path):
    t=open(path,encoding='utf-8').read()
    rows=[]
    for m in re.finditer(r'«([^»]{12,400})»\s*\(([^)]{3,30})\)', t):
        q,ref=m.group(1),m.group(2).strip()
        mm=REFRE.match(ref)
        if not mm: continue
        book=mm.group(1).strip()
        bid=ALIAS.get(book) or ALIAS.get(book.rstrip('.'))
        if not bid: continue
        ch=int(mm.group(2)); v1=int(mm.group(3)); v2=int(mm.group(4)) if mm.group(4) else None
        vtext=verses(bid,ch,v1,v2)
        if not vtext: continue
        qw=norm(q).split(); vw=set(norm(vtext).split())
        if not qw: continue
        covered=sum(1 for w in qw if w in vw)
        ratio=covered/len(qw)
        rows.append(dict(file=os.path.basename(path), ref=ref, book=book, bid=bid,
                         quote=q, corpus=vtext, coverage=round(ratio,3), nwords=len(qw)))
    return rows

if __name__=='__main__':
    allrows=[]
    for f in sorted(glob.glob('/tmp/slot3/*.txt'))+sorted(glob.glob('/tmp/review/*.txt')):
        allrows+=check_file(f)
    json.dump(allrows,open('/tmp/scripture/rows.json','w'),ensure_ascii=False,indent=1)
    print('quote/ref pairs matched to corpus:',len(allrows))
    bad=[r for r in allrows if r['coverage']<0.85]
    print('below 85% word coverage:',len(bad))
    for r in sorted(bad,key=lambda x:x['coverage'])[:40]:
        print(f"\n[{r['coverage']:.2f}] {r['file'][:40]} ({r['ref']})")
        print('  Q:',r['quote'][:150])
        print('  C:',r['corpus'][:150])
