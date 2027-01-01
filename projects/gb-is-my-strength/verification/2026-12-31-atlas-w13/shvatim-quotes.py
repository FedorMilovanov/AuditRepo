"""Verify every Joshua excerpt in shvatim against the Product RUSSYN source."""
import json, re, sys, hashlib
from pathlib import Path

root = Path(sys.argv[1])
route = json.loads((root/'karty/shvatim/route.json').read_text(encoding='utf8'))
source = (root/'data/bible/public-domain-russyn.json').read_bytes()
text = json.loads(source)['books']['JOS']
checked = []
for place in route['places']:
    paragraph = place.get('bible_extra') or place['story']
    quote, verse = re.search(r'<p class="bib-note">«([^<>]+)» \(Нав (\d+:\d+)\)\.</p>$', paragraph).groups()
    ch, v = map(int, verse.split(':'))
    # Printed Synodal Nav 6:2–27 == RUSSYN JSON 6:1–26, per map-reference-bounds.js.
    key = f'{ch}:{v-1 if ch==6 else v}'
    assert quote in text[key], (place['id'],verse,key)
    checked.append(dict(place=place['id'],printed=verse,russyn=key,chars=len(quote)))
assert len(checked)==18
print(json.dumps(dict(sourceSHA256=hashlib.sha256(source).hexdigest(),verbatim=checked),indent=2))
