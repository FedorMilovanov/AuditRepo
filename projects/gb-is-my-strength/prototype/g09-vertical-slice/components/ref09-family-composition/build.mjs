#!/usr/bin/env node
/**
 * Build a bounded, dependency-free family-composition specimen from the pinned G09 snapshot.
 *
 * Presentation order comes from layout-l1-tribes-12.json. Mother grouping comes ONLY from
 * explicit kind=parent, role=mother relation IDs. The layout's textual mother labels are never
 * read or promoted to people/edges. This is a visual component fixture, not a Product adapter.
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderFamilyComposition } from './renderer.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SLICE = path.resolve(HERE, '../..');
const ORIGINALS = path.join(SLICE, 'originals');
const OUTPUT = path.join(HERE, 'index.html');
const PRODUCT_ANCHOR = 'FedorMilovanov/gb-is-my-strength@850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5';
// Read-only GitHub API recheck: current Product main at this audit's handoff.
// The three input Git blobs below matched the pinned snapshot exactly at this commit.
const CURRENT_PRODUCT_MAIN = 'FedorMilovanov/gb-is-my-strength@43fc2d9af2229fcc2e4fcf87094b7977142d3179';
const EXPECTED_SOURCE_SHA256 = {
  'persons.json': '573cca27f2ffce3f7f6c42561c6f6afcd68b2941a066cad4d38823753ed08022',
  'relations.json': '544901b8afc6709ba0e872a5124b6bf8d6d9688f65e40b6cb0c91aecfaf8e8e2',
  'layout-l1-tribes-12.json': '76d28ed2698e52119d70673fcedfdc2c65fd24d0defba4638d343e7f36559b9a',
};
const JACOB_ID = 'israel--gen-25-26';
const LEAH_ID = 'leah--gen-29-16';
const RACHEL_ID = 'rachel--gen-29-6';
const MOTHER_GROUPS = [
  { key: 'leah', id: LEAH_ID },
  { key: 'rachel', id: RACHEL_ID },
];

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const relationStatus = relation => relation?.evidence?.refsStatus ?? 'missing';
const normalizedStatus = relation => {
  const value = relationStatus(relation);
  if (value === 'editorially-reviewed') return 'reviewed';
  if (value === 'relation-level-review-pending') return 'pending';
  throw new Error(`Unexpected relation refsStatus: ${value}`);
};
const personName = person => person?.names?.ru ?? null;

export async function loadSources() {
  const [personsBytes, relationsBytes, layoutBytes] = await Promise.all([
    readFile(path.join(ORIGINALS, 'persons.json')),
    readFile(path.join(ORIGINALS, 'relations.json')),
    readFile(path.join(ORIGINALS, 'layout-l1-tribes-12.json')),
  ]);
  const bytes = {
    'persons.json': personsBytes,
    'relations.json': relationsBytes,
    'layout-l1-tribes-12.json': layoutBytes,
  };
  for (const [name, expected] of Object.entries(EXPECTED_SOURCE_SHA256)) {
    const actual = sha256(bytes[name]);
    assert(actual === expected, `${name} source snapshot SHA-256 drift: ${actual}`);
  }
  return {
    persons: JSON.parse(personsBytes.toString('utf8')),
    relations: JSON.parse(relationsBytes.toString('utf8')),
    layout: JSON.parse(layoutBytes.toString('utf8')),
  };
}

export function createFamilyModel({ persons, relations, layout }) {
  const byId = new Map(persons.map(person => [person.id, person]));
  assert(byId.size === persons.length, 'Person IDs are not unique in the pinned snapshot.');
  const anchorPerson = byId.get(JACOB_ID);
  assert(anchorPerson, `Missing Jacob anchor person ${JACOB_ID}.`);

  // Only layout id/order are presentation inputs. Do not read its `mother` text labels.
  const order = layout.sons.map(({ id, order: index }) => ({ id, order: index }));
  assert(order.length === 12, `Expected the pinned L1 order to list 12 person IDs; got ${order.length}.`);
  assert(new Set(order.map(item => item.id)).size === order.length, 'L1 order contains duplicate person IDs.');
  for (const item of order) assert(byId.has(item.id), `L1 person ID is not in persons.json: ${item.id}`);

  const childIds = new Set(order.map(item => item.id));
  const parentEdges = relations.filter(relation =>
    relation.kind === 'parent' && relation.from === JACOB_ID && childIds.has(relation.to));
  const fatherByChild = new Map(parentEdges.filter(relation => relation.role === 'father').map(relation => [relation.to, relation]));
  assert(fatherByChild.size === order.length, `Expected 12 explicit father-role relations to the L1 person set; got ${fatherByChild.size}.`);

  const motherEdges = relations.filter(relation =>
    relation.kind === 'parent' && relation.role === 'mother' && childIds.has(relation.to));
  const motherByChild = new Map();
  for (const relation of motherEdges) {
    assert(!motherByChild.has(relation.to), `More than one mother relation is present for ${relation.to}.`);
    motherByChild.set(relation.to, relation);
  }
  assert(motherEdges.length === 8, `Expected 8 explicit mother edges; got ${motherEdges.length}.`);
  assert([...motherEdges].every(relation => relationStatus(relation) === 'editorially-reviewed'), 'A mother edge is not editorially reviewed.');
  assert([...motherByChild.values()].every(relation => [LEAH_ID, RACHEL_ID].includes(relation.from)), 'A mother edge is outside the two evidence-backed groups.');

  const spouseEdges = relations.filter(relation =>
    relation.kind === 'spouse' && relation.from === JACOB_ID && [LEAH_ID, RACHEL_ID].includes(relation.to));
  assert(spouseEdges.length === 2, `Expected two explicit Jacob spouse relations; got ${spouseEdges.length}.`);
  assert(spouseEdges.every(relation => relationStatus(relation) === 'editorially-reviewed'), 'A spouse relation is not editorially reviewed.');

  const personLabels = persons.flatMap(person => [person.id, ...Object.values(person.names ?? {}).filter(Boolean)]).join(' ');
  assert(!/dinah|bilhah|zilpah|валла|зелфа|вилпа|зилпа/i.test(personLabels), 'A gap or layout-only servant label was promoted to a person record.');

  const children = order.map(({ id, order: index }) => {
    const person = byId.get(id);
    const fatherRelation = fatherByChild.get(id);
    const motherRelation = motherByChild.get(id) ?? null;
    const fatherState = normalizedStatus(fatherRelation);
    return {
      id,
      order: index,
      name: personName(person),
      firstRef: person.firstRef?.ru ?? person.ref,
      mother: motherRelation ? {
        personId: motherRelation.from,
        childId: motherRelation.to,
        relationId: motherRelation.id,
        state: normalizedStatus(motherRelation),
        statusLabel: 'editorially-reviewed',
        refs: motherRelation.evidence?.refs ?? [],
        note: motherRelation.note ?? '',
        authority: motherRelation.authority,
        provenanceClass: motherRelation.evidence?.provenanceClass ?? '',
        source: motherRelation.source ?? null,
      } : null,
      father: {
        parentPersonId: fatherRelation.from,
        childId: fatherRelation.to,
        relationId: fatherRelation.id,
        state: fatherState,
        statusLabel: fatherState === 'reviewed'
          ? 'editorially-reviewed · textual genealogy'
          : 'relation-level-review-pending',
        refs: fatherRelation.evidence?.refs ?? [],
        note: fatherRelation.note ?? '',
        authority: fatherRelation.authority,
        provenanceClass: fatherRelation.evidence?.provenanceClass ?? '',
        source: fatherRelation.source ?? null,
      },
    };
  });
  assert(children.every(child => child.name && child.firstRef), 'A child person record lacks a Russian name or first reference.');

  const mothersById = new Map(MOTHER_GROUPS.map(group => {
    const person = byId.get(group.id);
    assert(person, `Missing mother-group person record ${group.id}.`);
    return [group.id, { id: person.id, name: personName(person) }];
  }));
  const families = MOTHER_GROUPS.map(group => {
    const groupChildren = children.filter(child => child.mother?.personId === group.id);
    const refs = [...new Set(groupChildren.flatMap(child => child.mother.refs))];
    assert(groupChildren.length > 0, `Empty reviewed mother group: ${group.key}`);
    return {
      key: group.key,
      mother: mothersById.get(group.id),
      children: groupChildren,
      referenceSummary: refs.join(' · '),
    };
  });
  const unassigned = children.filter(child => child.mother === null);
  assert(families.reduce((sum, family) => sum + family.children.length, 0) === 8, 'Reviewed mother groups do not account for exactly eight edges.');
  assert(unassigned.length === 4, `Expected four person records with no mother edge; got ${unassigned.length}.`);

  const fatherReviewed = children.filter(child => child.father.state === 'reviewed');
  const fatherPending = children.filter(child => child.father.state === 'pending');
  assert(fatherReviewed.length === 1 && fatherPending.length === 11, `Father relation status drift: ${fatherReviewed.length} reviewed / ${fatherPending.length} pending.`);

  const spouses = spouseEdges.map(relation => {
    const person = byId.get(relation.to);
    assert(person, `Missing spouse person record ${relation.to}.`);
    return {
      person: { id: person.id, name: personName(person) },
      relationId: relation.id,
      state: normalizedStatus(relation),
      refs: relation.evidence.refs ?? [],
      note: relation.note ?? '',
      authority: relation.authority,
      provenanceClass: relation.evidence?.provenanceClass ?? '',
    };
  });
  const reviewedJudah = fatherReviewed.find(child => child.id === 'judah--gen-29-35');
  assert(reviewedJudah, 'Expected the one reviewed father-role relation to terminate at Judah in this snapshot.');

  return {
    anchor: {
      id: anchorPerson.id,
      v1Id: anchorPerson.identity?.v1Id ?? 'unmapped',
      name: personName(anchorPerson),
      altName: anchorPerson.names?.altName ?? '',
      caveat: reviewedJudah.father.note,
    },
    spouses,
    families,
    status: { children: unassigned },
    metrics: {
      personRecords: children.length,
      motherReviewed: motherEdges.length,
      motherAbsent: unassigned.length,
      fatherReviewed: fatherReviewed.length,
      fatherPending: fatherPending.length,
      spouseReviewed: spouseEdges.length,
    },
    scopeNote: 'REF09 shows four maternal groups, portraits, a travel map and Dinah. This component retains only the two groups supported by reviewed mother-edge IDs (Leah 6; Rachel 2), places four records without a mother edge in a visibly separate data-status area, and omits unsupported portraits, journeys and a Dinah person node. The layout-only labels «Валла» / «Зелфа» do not create people or relations. REF06 informs the editorial anchor-and-family hierarchy; neither image supplies relationship evidence.',
    sourceAnchor: `${PRODUCT_ANCHOR} · current main recheck ${CURRENT_PRODUCT_MAIN} (the 3 source blobs are identical) · originals/{persons,relations,layout-l1-tribes-12}.json`,
  };
}

export function renderPage(model) {
  const content = renderFamilyComposition(model);
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="description" content="Bounded, evidence-led SVG-friendly G09 family composition component specimen.">
  <title>Семья Иакова · G09 composition component</title>
  <link rel="stylesheet" href="./specimen.css">
</head>
<body>
${content}
<script>
  const themeButton = document.querySelector('.theme-toggle');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let dark = systemPrefersDark;
  const applyTheme = () => {
    document.body.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
  };
  applyTheme();
  themeButton.addEventListener('click', () => { dark = !dark; applyTheme(); });
</script>
</body>
</html>
`;
}

export async function buildSpecimen() {
  const sources = await loadSources();
  const model = createFamilyModel(sources);
  const html = renderPage(model);
  await writeFile(OUTPUT, html);
  console.log(`G09 family composition specimen written: ${path.relative(process.cwd(), OUTPUT)}`);
  console.log(`Counts: ${model.metrics.personRecords} person records; mothers ${model.metrics.motherReviewed} reviewed / ${model.metrics.motherAbsent} absent; fathers ${model.metrics.fatherReviewed} reviewed / ${model.metrics.fatherPending} pending; spouses ${model.metrics.spouseReviewed} reviewed.`);
  console.log(`Product source anchor: ${PRODUCT_ANCHOR}`);
  console.log(`Current main blob recheck: ${CURRENT_PRODUCT_MAIN} (same three input blobs).`);
  return { model, html, output: OUTPUT };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  await buildSpecimen();
}
