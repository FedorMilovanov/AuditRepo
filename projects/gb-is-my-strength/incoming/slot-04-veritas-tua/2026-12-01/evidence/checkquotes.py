import re,sys,os
sys.path.insert(0,'/tmp/gbs-audit')
from synodal import *
BOOKREF={
'Быт':'GEN','Исх':'EXO','Лев':'LEV','Числ':'NUM','Втор':'DEU','Нав':'JOS','Суд':'JDG','Руфь':'RUT',
'1 Цар':'1SA','2 Цар':'2SA','3 Цар':'1KI','4 Цар':'2KI','1 Пар':'1CH','2 Пар':'2CH','Езд':'EZR','Неем':'NEH','Есф':'EST',
'Иов':'JOB','Пс':'PSA','Прит':'PRO','Притч':'PRO','Еккл':'ECC','Песн':'SNG','Ис':'ISA','Иер':'JER','Плач':'LAM',
'Иез':'EZK','Дан':'DAN','Ос':'HOS','Иоил':'JOL','Ам':'AMO','Авд':'OBA','Ион':'JON','Мих':'MIC','Наум':'NAM',
'Авв':'HAB','Соф':'ZEP','Агг':'HAG','Зах':'ZEC','Мал':'MAL','Мф':'MAT','Мк':'MRK','Лк':'LUK','Ин':'JHN',
'Деян':'ACT','Иак':'JAS','1 Пет':'1PE','2 Пет':'2PE','1 Ин':'1JN','2 Ин':'2JN','3 Ин':'3JN','Иуд':'JUD',
'Рим':'ROM','1 Кор':'1CO','2 Кор':'2CO','Гал':'GAL','Еф':'EPH','Флп':'PHP','Кол':'COL','1 Фес':'1TH','2 Фес':'2TH',
'1 Тим':'1TI','2 Тим':'2TI','Тит':'TIT','Флм':'PHM','Евр':'HEB','Откр':'REV','Отк':'REV',
}
def refparse(s):
    m=re.match(r'^\s*(?:ср\.\s*)?((?:\d\s*)?[А-Яа-яЁё][А-Яа-яЁё]*\.?)\s*(\d+):(\d+)(?:\s*[–-]\s*(\d+))?',s)
    if not m: return None
    raw=m.group(1).rstrip('.').strip()
    raw=re.sub(r'\s+',' ',raw)
    key=BOOKREF.get(raw)
    if not key:
        alt=raw.replace(' ','')
        for k,v in BOOKREF.items():
            if k.replace(' ','')==alt: key=v;break
    if not key: return None
    return (key,int(m.group(2)),int(m.group(3)),int(m.group(4) or m.group(3)))
def quotes(t):
    for m in re.finditer(r'[«"]([^«»"]{20,500})[»"]\s*\(([^)]{3,60})\)',t):
        yield m.group(1).strip(), m.group(2).strip()
if __name__=='__main__':
    tot=ok_=fail=miss=0
    for f in sys.argv[1:]:
        t=open(f).read(); print('=====',os.path.basename(f))
        for q,ref in quotes(t):
            rs=[refparse(x) for x in re.split(r';',ref)]
            rs=[r for r in rs if r]
            if not rs: print(f'  [ref?] ({ref}) «{q[:60]}…»'); continue
            tot+=1
            good=False; texts=[]
            for key,ch,v1,v2 in rs:
                tx=range_text(key,ch,v1,v2)
                if tx: texts.append((f'{key} {ch}:{v1}-{v2}',tx))
                if tx and match(q,tx): good=True
            if good: ok_+=1; print(f'  OK    [{ref}] «{q[:70]}»')
            elif texts: fail+=1; print(f'  FAIL  [{ref}] «{q[:110]}»'); print(f'        SYNO: {texts[0][1][:260]}')
            else: miss+=1; print(f'  [no-data] [{ref}] «{q[:70]}»')
    print(f'\nTOTAL {tot}  OK {ok_}  FAIL {fail}  NODATA {miss}')
