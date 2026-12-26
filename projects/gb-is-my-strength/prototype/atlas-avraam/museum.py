from engravings import pictures
import json
from pathlib import Path
def exhibits(r):
 keys='id group town title era text limit ref author url'.split()
 rows=json.loads(Path('collection.json').read_text())
 art=pictures()
 sites={p['id'] for p in r['places'] if p.get('renderSinglePoint',True)}
 assert len(art)==len(rows) and set(art)=={row[0] for row in rows}<=sites
 return [dict(zip(keys,row,strict=True),svg=art[row[0]]) for row in rows]
