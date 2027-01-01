#!/usr/bin/env node
/**
 * parity-g09-clusters.mjs — narrow exact-set parity contract (MAX ATLAS disposition P2).
 * Compares a candidate spatialScene.ts `curatedV1Members` cluster layer against the
 * canonical draft `groups.json` intersected with publishable persons (the W420A seam:
 * 2,119 raw memberships -> 355 admitted occurrences / 143 published people, 4 empty groups).
 *
 * NOT a Product gate: a reference implementation the sole UI writer can transcribe into
 * `scripts/genealogy-spatial-contract.mjs` (or its successor) as the SSOT parity check.
 *
 * Usage:
 *   node parity-g09-clusters.mjs --persons persons.json --groups groups.json --scene spatialScene.ts
 * Exit 0 iff every non-empty candidate set equals its canonical admitted set.
 */
import fs from 'node:fs';

const args = process.argv.slice(2);
const get = name => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : null;
};
const personsPath = get('persons');
const groupsPath = get('groups');
const scenePath = get('scene');
if (!personsPath || !groupsPath || !scenePath) {
  console.error('usage: node parity-g09-clusters.mjs --persons <persons.json> --groups <groups.json> --scene <spatialScene.ts>');
  process.exit(2);
}

const persons = JSON.parse(fs.readFileSync(personsPath, 'utf8'));
const groupsDoc = JSON.parse(fs.readFileSync(groupsPath, 'utf8'));
const scene = fs.readFileSync(scenePath, 'utf8');

const raw2v1 = new Map(persons.map(p => [p.id, p.v1Id]));
const clusters = groupsDoc.clusters ?? [];
const canon = new Map();
for (const g of clusters) {
  const admitted = new Set((g.members ?? []).filter(m => raw2v1.has(m)).map(m => raw2v1.get(m)));
  canon.set(g.id, admitted);
}

// Pinned known rename (observed at candidate head 8524d886): canonical id -> candidate id.
const ID_ALIASES = new Map([['antediluvian-patriarchs', 'creation']]);

const defs = [];
const re = /id: '([a-z0-9-]+)',[\s\S]*?curatedV1Members: \[([^\]]*)\]/g;
let m;
while ((m = re.exec(scene)) !== null) {
  const ids = new Set([...m[2].matchAll(/'([a-z0-9_]+)'/g)].map(x => x[1]));
  defs.push([m[1], ids]);
}

let failures = 0;
let admittedOccurrences = 0;
const union = new Set();
console.log(`candidate defs: ${defs.length}; canonical groups: ${canon.size}`);

for (const [cid, ids] of defs) {
  for (const id of ids) union.add(id);
  let canonId = cid;
  let aliased = false;
  for (const [canonName, candName] of ID_ALIASES) {
    if (candName === cid && canon.has(canonName)) { canonId = canonName; aliased = true; }
  }
  const c = canon.get(canonId);
  if (!c) {
    console.log(`FAIL ${cid}: no canonical group '${canonId}'`);
    failures++;
    continue;
  }
  if (aliased) console.log(`note ${cid}: pinned rename of canonical '${canonId}'`);
  const eq = ids.size === c.size && [...ids].every(x => c.has(x));
  admittedOccurrences += ids.size;
  if (eq) {
    console.log(`PASS ${cid}: cand=${ids.size} canon=${c.size} EQUAL`);
  } else {
    const onlyCand = [...ids].filter(x => !c.has(x));
    const onlyCanon = [...c].filter(x => !ids.has(x));
    console.log(`FAIL ${cid}: cand=${ids.size} canon=${c.size} only-cand=${onlyCand} only-canon=${onlyCanon}`);
    failures++;
  }
}

const canonNonEmpty = [...canon.entries()].filter(([, v]) => v.size > 0).map(([k]) => k);
const covered = new Set(defs.map(([cid]) => {
  for (const [canonName, candName] of ID_ALIASES) if (candName === cid) return canonName;
  return cid;
}));
const missing = canonNonEmpty.filter(k => !covered.has(k));
if (missing.length) {
  console.log(`FAIL canonical non-empty groups absent from candidate: ${missing}`);
  failures++;
}

console.log(`unique candidate members: ${union.size} (canonical seam: 143 published people)`);
console.log(`admitted membership occurrences: ${admittedOccurrences} (canonical seam: 355)`);
if (union.size !== 143) { console.log('FAIL unique members != 143'); failures++; }
if (admittedOccurrences !== 355) { console.log('FAIL occurrences != 355'); failures++; }

console.log(failures === 0 ? 'PARITY: PASS' : `PARITY: FAIL (${failures})`);
process.exit(failures === 0 ? 0 : 1);
