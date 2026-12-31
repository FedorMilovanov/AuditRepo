#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = process.argv[2] || '/tmp/gb-current';
const outFile = process.argv[3] || path.resolve(
  'projects/gb-is-my-strength/verification/2026-12-30-wave14-gb-main-22641143-source-link-audit/evidence/wave14-gb-source-links.json',
);

const headSha = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

const checks = [
  {
    id: 'biblegateway-col-1-23',
    url: 'https://www.biblegateway.com/resources/reformation-study-bible/Col.1.23',
    ciRun: 52635047477,
    ciFailure: 'HTTP 404',
    locations: [
      { file: 'src/content/articles/otstuplenie-ot-very-iuda-evreyam-6.mdx', line: 327 },
    ],
  },
  {
    id: 'lilys-ai-913688',
    url: 'https://lilys.ai/en/notes/913688',
    ciRun: 52635047477,
    ciFailure: 'HTTP 404',
    locations: [
      { file: 'src/components/article-pilots/lawson/sourceRegistry.ts', line: 190 },
    ],
  },
  {
    id: 'penelope-ammian-22',
    url: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/22%2A.html',
    ciRun: 52635047477,
    ciFailure: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
    locations: [
      { file: 'src/content/articles/otreklis-ot-hrista-istoriya-cerkvi.mdx', line: 284 },
    ],
  },
  {
    id: 'penelope-josephus-ant-4',
    url: 'https://penelope.uchicago.edu/josephus/ant-4.html',
    ciRun: 52635047477,
    ciFailure: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
    locations: [
      { file: 'src/components/article-pilots/kod-da-vinchi/KodDaVinchiSectionSummaryTitleAuto.astro', line: 46 },
      { file: 'src/content/articles/kod-da-vinchi.mdx', line: 308 },
    ],
  },
];

const results = checks.map((entry) => {
  const verifiedLocations = entry.locations.map((loc) => {
    const abs = path.join(repoDir, loc.file);
    const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
    const actualLine = lines[loc.line - 1] || '';
    const containsUrl = actualLine.includes(entry.url);
    return {
      ...loc,
      containsUrl,
      snippet: actualLine.trim().slice(0, 220),
    };
  });
  return {
    ...entry,
    allLocationsVerified: verifiedLocations.every((l) => l.containsUrl),
    verifiedLocations,
  };
});

const auditorPath = path.join(repoDir, 'scripts/source-link-audit.js');
const auditorLines = fs.readFileSync(auditorPath, 'utf8').split(/\r?\n/);
const transportLineIdx = auditorLines.findIndex((l) => l.includes('UNABLE_TO_VERIFY'));
const workflowPath = path.join(repoDir, '.github/workflows/source-links.yml');
const workflowText = fs.readFileSync(workflowPath, 'utf8');

const payload = {
  generated_at_utc: new Date().toISOString(),
  product_repo: 'FedorMilovanov/gb-is-my-strength',
  product_head_sha: headSha,
  ci_workflow: '.github/workflows/source-links.yml',
  ci_run_id: 52635047477,
  ci_conclusion: 'failure',
  workflow_triggers_on_main_push: /push:\s*\n\s*branches:\s*\n\s*-\s*main/.test(workflowText),
  auditor_transport_hard_rule: {
    file: 'scripts/source-link-audit.js',
    line: transportLineIdx >= 0 ? transportLineIdx + 1 : null,
    text: transportLineIdx >= 0 ? auditorLines[transportLineIdx].trim() : null,
  },
  failing_urls_count: results.length,
  all_source_locations_verified: results.every((r) => r.allLocationsVerified),
  failing_urls: results,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  product_head_sha: payload.product_head_sha,
  failing_urls_count: payload.failing_urls_count,
  all_source_locations_verified: payload.all_source_locations_verified,
  auditor_transport_hard_rule_line: payload.auditor_transport_hard_rule.line,
}, null, 2));
