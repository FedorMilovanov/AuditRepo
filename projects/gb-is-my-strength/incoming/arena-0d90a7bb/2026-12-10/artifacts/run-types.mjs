// REFINEMENT: my §5 run-telescoping fixes the AREA budget but the mobile render exposed
// a design problem — the longest run (40 rows) is the Luke 3 name list, which telescopes
// into a telephone directory. A telescoped run must be TYPED. Measure what the area
// budget is actually being spent on.
import fs from 'fs';
const P = '/tmp/gb/data/genealogy/v2/publishable/';
const persons = JSON.parse(fs.readFileSync(P + 'persons.json', 'utf8'));
const relations = JSON.parse(fs.readFileSync(P + 'relations.json', 'utf8'));
const byId = new Map(persons.map(p => [p.id, p]));
const import_ = collections => collections;
const C = (a) => a.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {});

console.log('lineage field distribution:', C(persons.map(p => p.lineage || 'none')));
console.log('role distribution:', C(persons.map(p => p.role || 'none')));
console.log('era distribution:', C(persons.map(p => p.era || 'none')));

// Every published person has "significance" and "role". A name-only filler has no
// significance text and role 'person'. Measure the real editorial weight per person.
const hasSig = p => !!(p.significance && p.significance.trim().length > 20);
const substantive = persons.filter(hasSig);
console.log(`\npersons with substantive significance text (>20 chars): ${substantive.length}/${persons.length}`);

// Cluster by ref book to see how much of the corpus is Matthew/Luke list material
const bookOf = p => (p.ref || '').trim().split(/\s+/)[0];
console.log('ref book distribution:', C(persons.map(bookOf)));

// persons that appear ONLY in the two Gospel columns (Мф/Лк) with no narrative ref
const gospelOnly = persons.filter(p => /^(Мф|Лк)\b/.test(p.ref || '') && !/Быт|Исх|Руф|1Цар|2Цар|3Цар|Пар|Езд|Неем|1Пар/.test(p.ref || ''));
console.log(`\nGospel-column-only persons: ${gospelOnly.length}/${persons.length}`);
console.log(`  of those, without substantive significance: ${gospelOnly.filter(p => !hasSig(p)).length}`);
console.log(`  of those, role='person': ${gospelOnly.filter(p => (p.role || 'person') === 'person').length}`);
const sample = gospelOnly.slice(0, 12).map(p => `${p.names.ru} (${p.ref})`);
console.log('  sample:', sample.join(', '));

// How much of a 40-row run is this material?
const patOf = new Map(), kids = new Map();
for (const r of relations) {
  if (r.kind !== 'parent') continue;
  if (r.authority === 'curated-v1-children-index') continue;
  if (!patOf.has(r.to)) patOf.set(r.to, []);
  patOf.get(r.to).push(r.from);
  kids.set(r.from, [...(kids.get(r.from) || []), r.to]);
}
const cc = id => (kids.get(id) || []).length, pc = id => (patOf.get(id) || []).length;
const isMid = id => cc(id) === 1 && pc(id) <= 1;
const runs = [], seen = new Set();
for (const p of persons) {
  if (seen.has(p.id) || !isMid(p.id)) continue;
  let head = p.id; const g = new Set();
  while (isMid(head) && pc(head) === 1 && !g.has(head)) { g.add(head); const par = patOf.get(head)[0]; if (!isMid(par) || seen.has(par)) break; head = par; }
  if (seen.has(head) || !isMid(head)) continue;
  const run = [head]; seen.add(head);
  let cur = head;
  while (cc(cur) === 1) { const ch = kids.get(cur)[0]; if (!isMid(ch) || seen.has(ch)) break; run.push(ch); seen.add(ch); cur = ch; }
  if (run.length >= 3) runs.push(run); else run.forEach(m => seen.delete(m));
}
console.log('\nRUN CLASSIFICATION');
let nDone = 0, nText = 0, nFiller = 0;
for (const run of runs.sort((a, b) => b.length - a.length)) {
  const members = run.map(m => byId.get(m));
  const gospel = members.filter(p => /^(Мф|Лк)\b/.test(p.ref || '')).length;
  const sig = members.filter(hasSig).length;
  const distinctRefs = new Set(members.map(p => (p.ref || '').replace(/[:–—-].*$/, ''))).size;
  const kind = gospel === members.length ? 'TEXTUAL-SEQUENCE' : (sig / members.length < 0.25 ? 'FILLER-HEAVY' : 'NARRATIVE');
  if (kind === 'NARRATIVE') nDone += members.length; else if (kind === 'TEXTUAL-SEQUENCE') nText += members.length; else nFiller += members.length;
  console.log(`  ${String(run.length).padStart(2)} rows  gospel=${gospel}/${members.length}  withSig=${sig}  -> ${kind}`);
  console.log(`     ${members.slice(0, 5).map(p => p.names.ru).join(', ')}${members.length > 5 ? ' …' : ''}`);
}
console.log(`\nTOTAL  narrative ${nDone} | textual-sequence ${nText} | filler-heavy ${nFiller}`);
console.log(`=> ${((nText + nFiller) / (nDone + nText + nFiller) * 100).toFixed(0)}% of telescoped rows are name-list material that an atlas should NOT spend area on.`);
