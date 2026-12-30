#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const mcRoot = process.argv[2] || '/tmp/mc-current';
const outFile = process.argv[3] || path.resolve('projects/milovi-cake/verification/2026-12-30-wave16-mc-main-5db70778-reverify/evidence/wave16-mc-facts.json');

function read(rel) {
  return fs.readFileSync(path.join(mcRoot, rel), 'utf8');
}

const headSha = execSync('git rev-parse HEAD', { cwd: mcRoot, encoding: 'utf8' }).trim();
const ca = read('js/consent-analytics.js');
const originGuardLines = [];
ca.split('\n').forEach((line, i) => {
  if (/productionOrigin/.test(line)) {
    originGuardLines.push({ line: i + 1, code: line.trim() });
  }
});

const indexHtml = read('index.html');
const products = [];
for (const m of indexHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
  try {
    const obj = JSON.parse(m[1]);
    const list = obj['@graph'] || [obj];
    for (const item of list) {
      if (item['@type'] === 'ItemList' && Array.isArray(item.itemListElement)) {
        for (const el of item.itemListElement) {
          const p = el.item;
          if (p && p['@type'] === 'Product') {
            products.push({
              name: p.name,
              hasOffers: Boolean(p.offers),
              hasAggregateRating: Boolean(p.aggregateRating),
            });
          }
        }
      }
    }
  } catch {
    // ignore malformed json-ld block
  }
}

const auditCmds = [
  'npm run audit:js',
  'npm run audit:analytics',
  'npm run audit:a11y',
  'npm run audit:release',
  'npm run audit:ip-copy',
  'npm run audit:hero-assets',
  'npm run audit:video-schema',
  'npm run audit:video-sitemap',
  'npm run audit:prigorody',
  'npm run audit:prigorody-uniqueness',
  'npm run audit:prigorody-sitemap',
  'npm run audit:sitemap-lastmod',
  'npm run audit:security',
];

const staticAudits = {};
for (const cmd of auditCmds) {
  try {
    const out = execSync(cmd, { cwd: mcRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    staticAudits[cmd] = { ok: true, tail: out.trim().split('\n').slice(-1)[0] || '' };
  } catch (err) {
    staticAudits[cmd] = { ok: false, status: err.status ?? 1, tail: (err.stdout || err.stderr || '').trim().split('\n').slice(-2).join(' | ') };
  }
}

const pyTestsRes = execSync('python3 scripts/run_contract_tests.py 2>&1', { cwd: mcRoot, encoding: 'utf8' });
const pyTestsMatch = (pyTestsRes || '').match(/Ran (\d+) tests/) || [];

const nodeContractsOut = execSync('node --test tests/service-worker-cache.contract.cjs tests/precache-namespace.contract.cjs', { cwd: mcRoot, encoding: 'utf8' });
const nodePassMatch = nodeContractsOut.match(/# pass (\d+)/);
const nodeFailMatch = nodeContractsOut.match(/# fail (\d+)/);

const facts = {
  verifiedAt: '2026-12-30',
  productHead: headSha,
  analyticsOriginGuard: {
    file: 'js/consent-analytics.js',
    canonicalOrigin: 'https://milovicake.ru',
    lineCount: originGuardLines.length,
    lines: originGuardLines,
  },
  indexJsonLdProducts: {
    total: products.length,
    withOffers: products.filter((p) => p.hasOffers).length,
    withoutOffers: products.filter((p) => !p.hasOffers).length,
    withAggregateRating: products.filter((p) => p.hasAggregateRating).length,
    items: products,
  },
  staticAudits,
  contractTestsWithoutPlaywright: {
    pythonContractTestsRan: pyTestsMatch[1] ? Number(pyTestsMatch[1]) : null,
    nodeSwAndPrecachePass: nodePassMatch ? Number(nodePassMatch[1]) : null,
    nodeSwAndPrecacheFail: nodeFailMatch ? Number(nodeFailMatch[1]) : null,
  },
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(facts, null, 2) + '\n');
console.log('Wrote', outFile);
