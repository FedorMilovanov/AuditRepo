#!/usr/bin/env python3
"""Wave 4: the admission gap for the ref09 family scene.

Question: are Hagar/Ishmael/Bilhah/Zilpah/Dinah MISSING data, or EXCLUDED by the
projection? And what would a naive "broaden the projection" cost?
"""
import json, sys, collections

ROOT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/gb4'
P = f'{ROOT}/data/genealogy/'
raw = json.load(open(P + 'v2/persons.json'))
v1 = json.load(open(P + 'genealogy.json'))
pub = json.load(open(P + 'v2/publishable/persons.json'))
groups = json.load(open(P + 'v2/groups.json'))
l0 = json.load(open(P + 'v2/build/layout-l0.json'))

print('=== CORPUS TIERS ===')
print(f'raw v2 persons            : {len(raw)}')
print(f'  with skeleton.v1Id      : {sum(1 for p in raw if (p.get("skeleton") or {}).get("v1Id"))}')
print(f'  with TIPNR names[]      : {sum(1 for p in raw if p.get("names"))}')
print(f'  ru.review == False      : {sum(1 for p in raw if (p.get("ru") or {}).get("review") is False)}')
print(f'curated v1 persons        : {len(v1["persons"])}')
print(f'publishable projection    : {len(pub)}')
print()
print('Projection rule (lib/publishable-projection.mjs:139-146): only raw records')
print('carrying skeleton.v1Id enter; the 154 v1 ids must map 1:1. So the certified')
print('tier IS the v1 curated list, not a sample of raw.')

TARGETS = {'Hagar': 'Агарь', 'Ishmael': 'Измаил', 'Bilhah': 'Валла', 'Zilpah': 'Зелфа', 'Dinah': 'Дина'}
print('\n=== REF09 FAMILY-SCENE ADMISSION GAP ===')
print(f'{"en":9} {"raw id":22} {"en name":9} {"ru in raw":12} {"src":10} {"conf":5} {"review":6} in v1?  in pub?')
v1ids = {p['id'] for p in v1['persons']}
pubids = {p['v1Id'] for p in pub}
rows = []
for en, synodal in TARGETS.items():
    cand = [p for p in raw if (p.get('en') or '').lower() == en.lower()]
    if not cand:
        print(f'{en:9} {"<ABSENT FROM RAW>":22}')
        continue
    for p in cand:
        ru = (p.get('ru') or {})
        inm = (p.get('skeleton') or {}).get('v1Id')
        print(f'{en:9} {p["id"]:22} {p.get("en") or "":9} {ru.get("name") or "":12} '
              f'{ru.get("source") or "":10} {str(ru.get("confidence")):5} {str(ru.get("review")):6} '
              f'{"yes" if inm else "NO":7}  {"yes" if inm in pubids else "no"}')
        rows.append((en, synodal, p, ru))

print('\n=== NAME-QUALITY TRAP ===')
bad = [(en, s, ru) for en, s, p, ru in rows if (ru.get('name') or '') != s]
print(f'{len(bad)} of {len(rows)} targets carry a Russian name that differs from the Synodal form used by ref09:')
for en, synodal, ru in bad:
    print(f'  {en}: raw="{ru.get("name")}"  Synodal/ref09="{synodal}"  source={ru.get("source")} '
          f'confidence={ru.get("confidence")} review={ru.get("review")}')
print('\n=> A projection extended to raw records would publish machine transliterations')
print('   (source="translit", confidence 0.3, review=true) as certified display names.')

print('\n=== WHAT A NAIVE BROADENING WOULD ADD ===')
print(f'raw-not-v1 persons: {len(raw) - 154}')
rev = collections.Counter()
for p in raw:
    if (p.get('skeleton') or {}).get('v1Id'):
        continue
    ru = p.get('ru') or {}
    rev[(ru.get('source'), ru.get('review'))] += 1
for k, n in rev.most_common():
    print(f'  source={k[0]!s:12} review={k[1]!s:6} -> {n}')

print('\n=== REF09 SCENE AFTER ADMISSION (if the 5 are curated) ===')
print(f'present today: 20/25; after admitting 5 -> 25/25 (subject to relation evidence)')
print('\n=== MATRIARCH / CLUSTER GAP (corroborates #737 F3) ===')
matriarchs = ['Ева', 'Сарра', 'Ревекка', 'Лия', 'Рахиль', 'Вирсавия', 'Раав', 'Руфь', 'Фамарь']
pubru = {(p.get('names') or {}).get('ru') for p in pub}
print('matriarchs in publishable:', {m: (m in pubru) for m in matriarchs})
members = set()
for g in (groups.get('groups') or groups.get('clusters') or []):
    for m in (g.get('members') or []):
        members.add(m)
print(f'cluster member keys recorded: {len(members)}; groups: {len(groups.get("groups") or groups.get("clusters") or [])}')
