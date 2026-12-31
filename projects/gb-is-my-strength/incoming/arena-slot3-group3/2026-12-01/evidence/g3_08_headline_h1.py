"""G3-08: schema `headline` vs rendered <h1>.

Splits the 26 deviations into what they actually are:
  A = schema headline is the h1 plus a clarifying tail (defensible as a
      structured-data summary, but it should be a deliberate choice);
  B = schema headline states something the page does not say.

B is the filable part. Four Gill parts describe themselves as
"гигант библейского богословия" / "семь «универсальных» текстов" while the h1
does not, /nagornaya/chast-2 and /chast-3 carry a completely different title in
schema, and /articles/kod-da-vinchi poses a different question in schema
("мифы о Марии Магдалине и Никее") than the page does.
"""
import re, glob, os, json

DIST = 'dist'

def norm(x):
    return re.sub(r'\s+', ' ', x).strip().lower().replace('ё', 'е')

def headlines(html):
    out = []
    for m in re.finditer(r'<script[^>]*application/ld\+json[^>]*>([\s\S]*?)</script>', html):
        try:
            payload = json.loads(m.group(1))
        except Exception:
            continue
        def walk(v):
            if isinstance(v, dict):
                if isinstance(v.get('headline'), str):
                    out.append(v['headline'])
                for x in v.values():
                    walk(x)
            elif isinstance(v, list):
                for x in v:
                    walk(x)
        walk(payload)
    return out

cat = {'A': [], 'B': []}
for f in sorted(glob.glob(os.path.join(DIST, '**/index.html'), recursive=True)):
    route = '/' + os.path.relpath(f, DIST).replace('index.html', '')
    html = open(f, encoding='utf-8').read()
    h1 = re.search(r'<h1[^>]*>([\s\S]*?)</h1>', html)
    if not h1:
        continue
    h1t = norm(re.sub('<[^>]+>', '', h1.group(1)))
    heads = headlines(html)
    if not heads:
        continue
    hl = norm(heads[0])
    if hl == h1t:
        continue
    cat['A' if hl.startswith(h1t) else 'B'].append(route)

print(f"A (h1 + clarifying tail): {len(cat['A'])}")
print(f"B (different statement):  {len(cat['B'])}")
for r in cat['B']:
    print('   B:', r)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'g3_08_headline_h1.json')
json.dump(cat, open(OUT, 'w'), ensure_ascii=False, indent=1)
