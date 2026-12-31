#!/usr/bin/env python3
"""Wave 65 — social/OG metadata consistency over all 114 owned routes.

Parses <meta> attributes order-independently. This matters: 31 of 39 meta tags
on a Gill page are written content-first (`<meta content="..." name="...">`), so
any regex that assumes `name=` precedes `content=` silently sees nothing.
My first pass did exactly that and reported 12 dangling twitter:title values
where the true number is 18.

Run from /home/user/product. Writes social_meta.json next to this script (not into the product tree).
"""
import re, glob, os, json

def parse_metas(html):
    out = {}
    for m in re.finditer(r'<meta\b([^>]*)>', html):
        attrs = dict(re.findall(r'([a-zA-Z:-]+)="([^"]*)"', m.group(1)))
        key = attrs.get('name') or attrs.get('property')
        if key and 'content' in attrs:
            out.setdefault(key, []).append(attrs['content'])
    return out

def get_title(html):
    m = re.search(r'<title[^>]*>([\s\S]*?)</title>', html)
    return re.sub(r'\s+', ' ', m.group(1)).strip() if m else None

BRAND = re.compile(r'\s*[|—]\s*Господь Бог(?:\s*—\s*Сила Моя)?\s*$')
def strip_brand(t):
    return BRAND.sub('', t or '').strip()
def has_brand(t):
    return bool(re.search(r'[|—]\s*Господь Бог', t or ''))

rows = []
for f in sorted(glob.glob('dist/**/index.html', recursive=True)):
    route = '/' + os.path.relpath(f, 'dist').replace('index.html', '')
    html = open(f, encoding='utf-8').read()
    M = parse_metas(html)
    g = lambda k: (M[k][0] if k in M else None)
    title = get_title(html)
    og, tw = g('og:title'), g('twitter:title')
    de, od, td = g('description'), g('og:description'), g('twitter:description')
    if tw == og:
        shape = 'equal'
    elif strip_brand(tw or '') == strip_brand(og or '') and tw != og:
        shape = 'brand-suffix-only'
    elif tw and strip_brand(og or '').startswith(strip_brand(tw)):
        shape = 'truncated-short-form'
    else:
        shape = 'different-wording'
    desc_shape = ('equal' if de == od
                  else 'prefix' if de and od and (de.startswith(od) or od.startswith(de))
                  else 'different-copy')
    rows.append({
        'route': route,
        'noindex': 'noindex' in html,
        'title': title, 'og_title': og, 'twitter_title': tw,
        'title_vs_og': 'equal' if og == title else
                       'brand-stripped' if og == strip_brand(title) else 'other',
        'twitter_shape': shape,
        'desc_len': len(de or ''), 'ogdesc_len': len(od or ''),
        'desc_shape': desc_shape,
        'desc_over_160': bool(de) and len(de) > 160,
        'duplicate_og_tags': [k for k, v in M.items() if len(v) > 1 and k.startswith(('og:', 'twitter:'))],
    })

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'social_meta.json')
json.dump(rows, open(OUT, 'w'), ensure_ascii=False, indent=1)

pub = [r for r in rows if not r['noindex']]
from collections import Counter
print(f'routes {len(rows)} | published {len(pub)} | noindex {len(rows) - len(pub)}')
print('missing og:title / twitter:title / description:',
      sum(1 for r in pub if not r['og_title']), '/',
      sum(1 for r in pub if not r['twitter_title']), '/',
      sum(1 for r in pub if not r['desc_len']))
print('title vs og:title:', dict(Counter(r['title_vs_og'] for r in pub)))
print('twitter:title shape:', dict(Counter(r['twitter_shape'] for r in pub)))
print('description shape:', dict(Counter(r['desc_shape'] for r in pub)))
print('meta description > 160 chars:', sum(1 for r in pub if r['desc_over_160']))
print('pages with duplicate og:/twitter: tags:', sum(1 for r in rows if r['duplicate_og_tags']))
