import re,glob,os,collections,html
LAT=set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')
CYR=set('абвгдеёжзийклмнопрстуфхцчшщъыьэюяАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ')
WORD=re.compile(r'[А-Яа-яЁёA-Za-z]+')
TWINS={'o','e','c','k','C','E','B','a','p','x','y','H','K','M','O','P','T','A','X','y'}
def visible(f,raw):
    s=raw
    s=re.sub(r'^---\s*\n.*?\n---\s*\n','',s,flags=re.S)          # frontmatter / astro fence
    s=re.sub(r'<script\b.*?</script>','',s,flags=re.S|re.I)
    s=re.sub(r'<style\b.*?</style>','',s,flags=re.S|re.I)
    s=re.sub(r'```.*?```','',s,flags=re.S)
    s=re.sub(r'`[^`\n]*`','',s)
    if f.endswith('.astro'):
        s=re.sub(r'\{[^{}]*\}','',s)                              # astro expressions
    out=[]
    for i,line in enumerate(s.split('\n'),1):
        line=re.sub(r'<[^>\n]*>',' ',line)                        # ALL tags, no length cap
        line=re.sub(r'(?:href|src|alt|title|class|id|data-[\w-]+)\s*=\s*(?:"[^"]*"|\'[^\']*\')',' ',line)
        out.append((i,html.unescape(line)))
    return out
files=sorted(glob.glob('src/content/articles/*.mdx'))+sorted(glob.glob('src/**/*.astro',recursive=True))
A=[];B=[]
for f in files:
    for i,line in visible(f,open(f,encoding='utf-8',errors='ignore').read()):
        for w in WORD.findall(line):
            if len(w)<3: continue
            lat=[c for c in w if c in LAT]; cyr=[c for c in w if c in CYR]
            if lat and cyr and len(cyr)>=2 and all(c in TWINS for c in lat):
                A.append((f,i,w,line.strip()[:90]))
        for m in re.finditer(r'(?<![A-Za-zА-Яа-яЁё0-9])([A-Za-z])(?![A-Za-zА-Яа-яЁё0-9])',line):
            if m.group(1) not in TWINS: continue
            l=line[:m.start()].rstrip(); r=line[m.end():].lstrip()
            if re.search(r'[А-Яа-яЁё][,.:;]?$',l) and re.match(r'[А-Яа-яЁё]',r):
                B.append((f,i,m.group(1),line[max(0,m.start()-45):m.start()+45].strip()))
print('=== surface scan v3 — visible text only, attributes stripped ===')
print('%d reader files: %d MDX articles + %d .astro'%(len(files),len(glob.glob('src/content/articles/*.mdx')),len(glob.glob('src/**/*.astro',recursive=True))))
print()
print('CLASS A  homoglyph inside a Cyrillic word: %d'%len(A))
for f,i,w,ln in A[:25]: print('   %s:%d «%s» %s'%(os.path.basename(f),i,w,ln))
print()
print('CLASS B  lone homoglyph flanked by Cyrillic words: %d'%len(B))
for f,i,ch,ctx in B[:25]: print('   %s:%d «%s» …%s…'%(os.path.basename(f),i,ch,ctx))
print()
# negative control: does the scanner find the KNOWN corpus damage when word list is fed directly?
import json
c=json.load(open('data/bible/public-domain-russyn.json',encoding='utf-8'))
print('--- positive control: same rule applied to data/bible/public-domain-russyn.json ---')
n=0
for code,vs in c['books'].items():
    for k,t in vs.items():
        for w in WORD.findall(t):
            if len(w)<3: continue
            lat=[x for x in w if x in LAT]; cyr=[x for x in w if x in CYR]
            if lat and cyr and len(cyr)>=2 and all(x in TWINS for x in lat): n+=1
print('  corpus hits with identical rule: %d  (scanner is not silently broken)'%n)
