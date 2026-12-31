import re,sys,os
import os as _os
# THE IMPORT PATH WAS A SCRATCH DIRECTORY. `/tmp/gbs-audit` was where this run
# happened to keep synodal.py; it does not exist on any later machine, so this
# file could not be run by anyone but its author on the day it was written —
# while REPORT.md advertised `python3 checkquotes.py <extracts>` as the way to
# reproduce «134 -> 109/25/0». synodal.py is shipped beside this file; use it.
_HERE = _os.path.dirname(_os.path.abspath(__file__))
sys.path.insert(0, _HERE)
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
    # AN EMPTY INPUT IS NOT A CLEAN AUDIT (§AD, in the document layer). With no
    # arguments this loop ran zero times and printed
    #     TOTAL 0  OK 0  FAIL 0  NODATA 0
    # then exited 0 — indistinguishable from «every quotation checks out».
    # The count is right and the sentence is false; that is the whole family.
    # --extract: build the input this program needs, from the Product tree.
    # The published figures (134 -> 109/25/0) were computed from extract files
    # that were never shipped, so the instruction `python3 checkquotes.py
    # <extracts>` pointed at something the reader did not have. Rather than
    # restate a number nobody can re-run (§AG), the program can now PRODUCE its
    # own input from the audited slot articles.
    if sys.argv[1] == '--extract':
        out = sys.argv[2] if len(sys.argv) > 2 else 'extracts.txt'
        targets = []
        for root in ('src/content/articles', 'articles'):
            if _os.path.isdir(root):
                targets += [ _os.path.join(root, f) for f in sorted(_os.listdir(root))
                             if f.endswith(('.mdx', '.md', '.html')) ]
        n = 0
        with open(out, 'w', encoding='utf-8') as fh:
            for t in targets:
                try:
                    fh.write(open(t, encoding='utf-8', errors='ignore').read())
                    fh.write('\n')
                    n += 1
                except OSError:
                    pass
        print(f'extracted {n} article files -> {out}')
        if n == 0:
            print('REFUSED: no article sources found; run from the Product root.')
            sys.exit(2)
        sys.exit(0)
    if len(sys.argv) < 2:
        print('REFUSED: no extracts given, so nothing was audited.')
        print('  usage: python3 checkquotes.py <extracts-file> [...]')
        print('  For this package the published run used the slot extract files;')
        print('  without them this program cannot restate 134 -> 109/25/0, and it')
        print('  will not print a zero that reads like agreement.')
        sys.exit(2)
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
    # A FILE THAT YIELDED NO QUOTATIONS ALSO PROVES NOTHING. This is the same
    # emptiness question one level in: the argument was present, the content was
    # not.
    if tot == 0:
        print('REFUSED: the given files yielded zero quotations — nothing was '
              'compared. This is not a clean result.')
        sys.exit(2)
    # Failures are the point of the audit; they must reach the exit status.
    sys.exit(1 if fail else 0)
