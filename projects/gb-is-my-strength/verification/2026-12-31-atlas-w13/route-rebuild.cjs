/**
 * node route-rebuild.cjs path/to/GB
 * Test the structural part of a rebuild against a read-only GB source.
 * Run the real extractor in a disposable directory. Never run promotion.
 * Rules resolving identities are applied before reading the catalog.
 */
'use strict';
const fs = require('node:fs');
const {join,resolve,dirname} = require('node:path');
const {tmpdir} = require('node:os');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const root = resolve(process.argv[2] || '.');
const atlas = 'data/atlas/';
const read = file => JSON.parse(fs.readFileSync(join(root,file),'utf8'));
const review = read(atlas+'review-decisions.json');
const mapping = read(atlas+'openbible-mapping.json');
const previous = read(atlas+'places-draft.json').places;
const {coordinateSpaces} = require(join(root,'scripts/lib/atlas-coordinate-spaces.js'));
const routes = coordinateSpaces.maps.slice().sort();
const work = fs.mkdtempSync(join(tmpdir(),'atlas-rebuild-'));
let fresh;
try {
  for (const file of ['scripts/atlas-extract-places.js','scripts/lib/atlas-coordinate-spaces.js',
    atlas+'coordinate-spaces.json',...routes.map(id=>'karty/'+id+'/route.json')]) {
    const dest = join(work,file);
    fs.mkdirSync(dirname(dest),{recursive:true});
    fs.copyFileSync(join(root,file),dest,fs.constants.COPYFILE_EXCL);
  }
  execFileSync(process.execPath,['scripts/atlas-extract-places.js'],{cwd:work});
  fresh = JSON.parse(fs.readFileSync(join(work,atlas+'places-draft.json'),'utf8')).places;
} finally {fs.rmSync(work,{force:true,recursive:true});}

const key = m => m.slug+':'+m.localId;
const ids = places => new Set(places.map(p=>p.id));
const bindings = places => new Set(places.flatMap(p=>p.maps.map(key)));
const missing = (a,b) => [...a].filter(id=>!b.has(id)).sort();
const stale = set => missing(new Set(Object.keys(set)),ids(fresh));
const fixes = [
  {from:'babylon--башня',to:'babylon',occurrence:'nachalo:babylon'},
  {from:'paran-region',to:'paran',occurrence:'avraam:paran-region'},
];
const result = {
  head:process.env.HEAD_SHA, maps:routes.length,
  previous:{draft:previous.length,occurrences:bindings(previous).size},
  fresh:{draft:fresh.length,occurrences:bindings(fresh).size},
  newOccurrences:missing(bindings(fresh),bindings(previous)),
  obsoleteOccurrences:missing(bindings(previous),bindings(fresh)),
  obsolete:{overrides:stale(mapping.overrides),noMatch:stale(mapping.noMatch),mergeInto:stale(review.mergeInto)},
  proposedNames:fixes
};
const positions = new Map();
for(const slug of routes){
  const family=coordinateSpaces.forMap(slug).family;
  for(const p of read('karty/'+slug+'/route.json').places){
    const occurrence=slug+':'+p.id;
    assert(!positions.has(occurrence),occurrence);
    positions.set(occurrence,{family,x:p.x,y:p.y});
  }
}
const projected = new Map();
const splits = new Map();
for(const split of review.splits){
  for(const m of split.moveMaps)splits.set(key(m),{from:split.from,id:split.newId});
}
const used=new Set();
for(const p of fresh)for(const m of p.maps){
  const occurrence=key(m);
  assert(!projected.has(occurrence),occurrence);
  const split=splits.get(occurrence);
  if(split)assert.equal(p.id,split.from);
  const fix=fixes.find(r=>r.from===p.id);
  if(fix){
    assert.equal(fix.occurrence,occurrence);
    used.add(fix.from);
  }
  const id=fix?.to || split?.id || review.mergeInto[p.id] || review.idRenames[p.id] || p.id;
  assert.match(id,/^[a-z0-9-]+$/u);
  projected.set(occurrence,id);
}
assert.equal(used.size,fixes.length);
assert.deepEqual(new Set(projected.keys()),new Set(positions.keys()));
const projectedIds=new Set(projected.values());
const frames=new Map();
for(const [occurrence,id] of projected){
  const {family,x,y}=positions.get(occurrence);
  const k=id+'@'+family;
  if(!frames.has(k))frames.set(k,new Set());
  frames.get(k).add(JSON.stringify([x,y]));
}
const folder=join(root,atlas,'places');
const cards=fs.readdirSync(folder).filter(n=>n.endsWith('.json')&&!n.startsWith('_'))
  .map(n=>read(atlas+'places/'+n));
const records = new Map();
const cardFrames = new Set(), conflicts=[], unmatched=[];
for(const p of cards){
  for(const m of p.maps){
    assert(!records.has(key(m)),key(m));
    records.set(key(m),p.id);
  }
  for(const [family,xy] of Object.entries(p.placements||{})){
    const k=p.id+'@'+family;
    cardFrames.add(k);
    const variants=frames.get(k);
    if(variants?.size>1)conflicts.push(k);
    if(!variants?.has(JSON.stringify([xy.x,xy.y])))unmatched.push(k);
  }
}
assert.deepEqual(projected,records);
assert.deepEqual(projectedIds,ids(cards));
assert.deepEqual(new Set(frames.keys()),cardFrames);
result.replay={ids:projectedIds.size,occurrences:projected.size,frames:frames.size,
  variants:conflicts,withoutExactRoutePoint:unmatched,
  exactRoutePoints:frames.size-unmatched.length};
result.editorial={ranked:cards.filter(p=>p.rank!==undefined).length,
  greekNames:cards.filter(p=>p.names.gr).length,
  greekInFreshHebrew:fresh.filter(p=>/\p{Script=Greek}/u.test(p.names.he||'')).map(p=>p.id),
  addedWithoutOpenBible:cards.filter(p=>!p.sameAs?.openbible&&!ids(previous).has(p.id)).map(p=>p.id)};
const sourceByOccurrence = new Map(fresh.flatMap(p=>p.maps.map(m=>[key(m),p])));
result.editorial.greekNotRecoverableByRelabeling = cards.filter(p =>
  p.names.gr && !p.maps.some(m=>sourceByOccurrence.get(key(m)).names.he===p.names.gr)
).map(p=>p.id);
if (process.argv[3]) {
  const backlog = fs.readFileSync(process.argv[3],'utf8');
  const groups = [...backlog.matchAll(/^\| (\d+) \| ([^|]+)\| (\d+) \|$/gmu)];
  const queued = new Map();
  for (const [,n,group,total] of groups) {
    const listed = [...group.matchAll(/`([-a-z0-9]+)`/gu)].map(m=>m[1]);
    assert.equal(listed.length,Number(total));
    for (const id of listed) {
      assert(!queued.has(id));
      queued.set(id,Number(n));
    }
  }
  assert.equal(queued.size,32,'Expected the reviewed Research #698 snapshot');
  const eligible = cards.filter(p=>p.identifications?.length>1||p.identifications?.some(i=>i.status!=='consensus'));
  const checkCard = id=>eligible.find(p=>p.id===id);
  const scope = {};
  let interpretations=0;
  for (const [id,count] of queued) {
    const p = checkCard(id);
    assert(p,id);
    assert.equal(p.identifications.length,count,id);
    interpretations+=count;
    for (const {slug} of p.maps) (scope[slug] ||= []).push(id);
  }
  result.research = {pr:698,commit:'c2db96e7d175af8fcf75963e1d106aa3cdab91fb',
    eligible:eligible.length,queued:queued.size,interpretations,scope,
    otherEligible:eligible.map(p=>p.id).filter(id=>!queued.has(id)),
    zoar:checkCard('zoar').identifications.map(i=>i.status)};
}
result.canPromote=false;
console.log(JSON.stringify(result,null,2));
