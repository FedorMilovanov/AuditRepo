import re,glob,os,json
NUM={'два':2,'две':2,'три':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,
     'одиннадцать':11,'двенадцать':12,'пятнадцать':15,'двадцать':20}
ORD=['Первая','Вторая','Третья','Четвёртая','Четвертая','Пятая','Шестая','Седьмая','Восьмая','Девятая','Десятая']
rows=[]
for f in sorted(glob.glob('dist/**/index.html',recursive=True)):
    if '/journal/' in f: continue
    s=open(f,encoding='utf-8').read()
    i=s.find('<article'); 
    if i<0: continue
    j=s.find('</article>',i); art=s[i:j] if j>i else s[i:]
    body=re.sub(r'<script[\s\S]*?</script>',' ',art)
    body=re.sub(r'<style[\s\S]*?</style>',' ',body)
    txt=re.sub(r'<[^>]+>','\n',body)
    lines=[l.strip() for l in txt.split('\n') if l.strip()]
    joined=' '.join(lines)
    for m in re.finditer(r'\b(два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|одиннадцать|двенадцать)\s+(ошибк|причин|вопрос|шаг|признак|позици|правил|урок|способ|модел|уровн)', joined, re.I):
        n=NUM[m.group(1).lower()]
        start=m.end()
        # region: until a sentence that starts a new topic — take next 9000 chars
        region=joined[start:start+9000]
        ords=[o for o in ORD[:n] if re.search(r'\b'+o+r'\b', region)]
        rows.append(dict(route=f.replace('dist','').replace('/index.html','/'),
                         claim=m.group(0), n=n, ords_found=len(ords),
                         ok=(len(ords)>=n) if ords else None))
seen=set(); out=[]
for r in rows:
    k=(r['route'],r['claim'])
    if k in seen: continue
    seen.add(k); out.append(r)
json.dump(out,open('/tmp/cardinality.json','w'),ensure_ascii=False,indent=1)
bad=[r for r in out if r['ok'] is False]
print('cardinality claims found:',len(out),'with ordinal enumeration check:',sum(1 for r in out if r['ok'] is not None))
print('MISMATCHES:',len(bad))
for r in bad: print('  ',r['route'],'|',r['claim'],f"(n={r['n']}, ordinals found={r['ords_found']})")
