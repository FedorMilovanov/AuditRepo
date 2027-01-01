/**
 * Compare the two Atlas registries with the specified OpenBible snapshot.
 * Usage: node regions.cjs <GB-before> <GB-after> <OpenBible/data/modern.jsonl>
 * Reads only. No package install, access to the network or catalog writes.
 */
const {readFileSync,readdirSync} = require('node:fs');
const {join} = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const [before,after,source] = process.argv.slice(2);
assert(before && after && source, 'Expected GB-before, GB-after and modern.jsonl');
const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const blob = value => createHash('sha1')
  .update('blob ' + Buffer.byteLength(value) + '\0').update(value).digest('hex');
const at = (base, file) => read(join(base, 'data','atlas', file));
const dir = base => readdirSync(join(base,'data','atlas','places')).sort();
const raw = read(source);
assert.equal(blob(raw),'9da83575127fc5aa1dab7aff61e01d4bc5ac9fdc','Different OpenBible snapshot');
const modern = new Map(raw.trim().split('\n').map(line => {
  const r = JSON.parse(line);
  return [r.url_slug,r];
}));
const deadSea = ['south-of-the-lisan','north-of-the-dead-sea'];
const expected = new Map(Object.entries({
  ur:['urartu'], sodom:deadSea, zoar:deadSea,
  pihahiroth:['plain-near-jabal-jinayfah','between-maghfar-and-lake-timsah']
}));
const change = item => {
  assert.equal(item.accuracyMeters,25000);
  assert(!Object.hasOwn(item,'precisionType'));
  delete item.accuracyMeters;
  item.precisionType='region';
};
function verify(places, updated) {
  const rows = [], summaries = [];
  for (const [id,slugs] of expected) {
    const place = places.find(p => p.id===id);
    for(const slug of slugs) {
      const ref = 'OpenBible.info geo: ' + place.sameAs.openbible + ' → ' + slug;
      const matches = place.identifications.filter(i => i.sources.some(s => s.ref===ref));
      assert.equal(matches.length,1,ref);
      const item = matches[0], row = modern.get(slug);
      assert.equal(row.precision.type,'region');
      assert.deepEqual(row.lonlat.split(',').map(Number),[item.lng,item.lat],ref);
      rows.push({place:id,source:row.id,slug,description:row.precision.description});
      change(item);
      if (item===place.identifications[0]) {
        assert.deepEqual([place.geo.lng,place.geo.lat],[item.lng,item.lat]);
        change(place.geo);
        summaries.push(id);
      }
    }
  }
  assert.deepEqual(summaries.sort(),['pihahiroth','sodom']);
  assert.deepEqual(places,updated,'Unexpected change in the place records');
  return {rows,summaries};
}
const oldDraft = at(before,'places-draft.json'), newDraft = at(after,'places-draft.json');
assert.equal(blob(oldDraft),'1f9a6c9cff8e566db61987593ee43769ada4fd63');
assert.equal(blob(newDraft),'ccc2b613676bea32afdd2dd04f936e56fdb17c72');
const oldData = JSON.parse(oldDraft), newData = JSON.parse(newDraft);
const draft = verify(oldData.places,newData.places);
assert.deepEqual(oldData,newData);
const files = dir(before);
assert.deepEqual(files,dir(after));
assert.equal(at(before,'places/_index.json'),at(after,'places/_index.json'));
const cards = base => files.filter(f => f!=='_index.json').map(f => JSON.parse(at(base,join('places',f))));
const current = cards(after);
assert.equal(current.length,123);
const catalog = verify(cards(before),current);
assert.deepEqual(draft,catalog);
console.log(JSON.stringify({openBibleBlob:blob(raw),oldDraft:blob(oldDraft),newDraft:blob(newDraft),
  draftPlaces:newData.places.length,canonicalPlaces:current.length,...catalog},null,2));
