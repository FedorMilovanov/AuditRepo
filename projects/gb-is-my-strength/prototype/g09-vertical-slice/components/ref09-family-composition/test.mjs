#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFamilyModel, loadSources, renderPage } from './build.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(HERE, 'index.html');
const cssPath = path.join(HERE, 'specimen.css');
const sources = await loadSources();
const model = createFamilyModel(sources);
const expectedHtml = renderPage(model);
const actualHtml = await readFile(htmlPath, 'utf8');
const css = await readFile(cssPath, 'utf8');

assert.equal(model.metrics.personRecords, 12);
assert.equal(model.metrics.motherReviewed, 8);
assert.equal(model.metrics.motherAbsent, 4);
assert.equal(model.metrics.fatherReviewed, 1);
assert.equal(model.metrics.fatherPending, 11);
assert.equal(model.metrics.spouseReviewed, 2);
assert.deepEqual(model.families.map(family => [family.key, family.children.length]), [['leah', 6], ['rachel', 2]]);
assert.equal(model.status.children.length, 4);
const mutatedLayoutLabels = {
  ...sources,
  layout: { ...sources.layout, sons: sources.layout.sons.map(son => ({ ...son, mother: 'NOT-A-PERSON' })) },
};
const labelNegativeControl = createFamilyModel(mutatedLayoutLabels);
assert.deepEqual(
  labelNegativeControl.families.map(family => family.children.map(child => child.id)),
  model.families.map(family => family.children.map(child => child.id)),
  'Mother group membership must not depend on layout label text.',
);
assert.equal(actualHtml, expectedHtml, 'Generated specimen is stale; rerun build.mjs.');

const children = [...model.families.flatMap(family => family.children), ...model.status.children];
assert.ok(children.every(child => !child.mother?.relationId && !child.father.relationId), 'The raw snapshot has no relation IDs; the fixture must not invent them.');
for (const child of children) {
  const marker = `data-person-id="${child.id}"`;
  assert.equal(actualHtml.split(marker).length - 1, 1, `${child.id} must render exactly once.`);
  assert.ok(actualHtml.includes(child.name), `Missing real person label ${child.name}.`);
}
assert.equal((actualHtml.match(/data-mother-status="reviewed"/g) ?? []).length, 8);
assert.equal((actualHtml.match(/data-mother-status="absent"/g) ?? []).length, 4);
assert.equal((actualHtml.match(/data-father-status="reviewed"/g) ?? []).length, 1);
assert.equal((actualHtml.match(/data-father-status="pending"/g) ?? []).length, 11);
assert.equal((actualHtml.match(/data-group-kind="reviewed-mother"/g) ?? []).length, 2);
assert.equal((actualHtml.match(/data-group-kind="data-status"/g) ?? []).length, 1);
assert.ok(actualHtml.includes('Материнского ребра нет'));
assert.ok(actualHtml.includes('43fc2d9af2229fcc2e4fcf87094b7977142d3179'), 'The current Product main blob recheck must be visible.');
assert.ok(actualHtml.includes('relation-level-review-pending'));
assert.ok(actualHtml.includes('не доказывает непосредственного отцовства'));
assert.ok(actualHtml.includes('Валла') && actualHtml.includes('Зелфа'), 'Layout labels appear only in the limitation note.');
assert.ok(!/data-person-id="[^"]*(?:dinah|bilhah|zilpah|валла|зелфа)/i.test(actualHtml));
assert.ok(!/<(?:script|link)[^>]+(?:https?:)?\/\//i.test(actualHtml), 'The specimen must not load external runtime assets.');
assert.ok(actualHtml.includes('aria-label="Переключить цветовую тему"'));
assert.ok(actualHtml.includes('<details class="evidence-details">'));
assert.ok(css.includes('@media (max-width: 640px)'));
assert.ok(css.includes('@media (max-height: 560px) and (orientation: landscape)'));
assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
assert.ok(css.includes('body[data-theme="dark"]'));

console.log('G09 family composition: PASS');
console.log('  person IDs rendered exactly once: 12/12');
console.log('  mother relations: 8 reviewed / 4 absent; changing layout labels leaves grouping unchanged');
console.log('  father relations: 1 reviewed textual genealogy / 11 pending');
console.log('  spouse relations: 2 reviewed; source refs retained');
console.log('  responsive breakpoints, dark theme, reduced-motion, accessible details: present');
