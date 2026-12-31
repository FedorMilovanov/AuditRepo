import json,re
_d=json.load(open('data/bible/public-domain-russyn.json'))
BOOKS=_d['_meta']['bookIds']  # id -> slug
ID={v.upper():k for k,v in BOOKS.items()}  # slug -> 3-letter ID
B=_d['books']
def norm(s):
    s=s.replace('ё','е').replace('Ё','Е')
    s=re.sub(r'[«»"“”„\u00a0]','"',s)
    s=re.sub(r'[–—−]','-',s)
    s=re.sub(r'[.,;:!?…()\[\]`ʼ‘’\'*]','',s)
    s=re.sub(r'\s+',' ',s)
    return s.strip().lower()
def verse(book_id,ch,v):
    b=B.get(book_id.upper())
    if not b: return None
    return b.get(f'{ch}:{v}')
def range_text(book_id,ch,v1,v2):
    parts=[verse(book_id,ch,v) for v in range(v1,v2+1)]
    if not any(parts): return None
    return ' '.join(p for p in parts if p)
def match(quote,text):
    parts=[p for p in re.split(r'\.\.\.|…',quote) if p.strip()]
    if not parts: return False
    t=norm(text)
    return all(norm(p) in t for p in parts)
