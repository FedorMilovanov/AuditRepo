#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoDir = path.resolve(process.argv[2] || '/tmp/gb-product-main-tree');
const outFile = path.resolve(
  process.argv[3] || 'projects/gb-is-my-strength/verification/2026-12-30-wave16-gb-main-1577-chrome-label-recheck/evidence/wave16-gb-chrome-label.json',
);
const expectedHead = '1577c857191c0ca705576b20959d66cd4a7c59e0';
const sourcePath = 'js/site.js';
const source = fs.readFileSync(path.join(repoDir, sourcePath), 'utf8');
const lines = source.split(/\r?\n/);
const head = execFileSync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const sourceLine = lines[268] || '';
const handlerLines = lines.slice(348, 356).join('\n');
const currentMainDefect = {
  sourcePath,
  sourceLine: 269,
  sourceLineContainsSpeedControl: sourceLine.includes('gbx-tts-speed'),
  sourceLineContainsVisibleRateExpression: sourceLine.includes("'+rate+'") && sourceLine.includes('u00d7'),
  sourceLineContainsStaticAriaLabel: sourceLine.includes('aria-label') && sourceLine.includes('Скорость'),
  handlerStartsAtLine: 349,
  handlerContainsVisibleRateAssignment: handlerLines.includes('sB.textContent=rateLabel'),
  handlerContainsAriaSync: handlerLines.includes('aria-label') || handlerLines.includes('setAttribute'),
};
const candidateBoundary = {
  productPullRequest: 2633,
  candidateHead: 'ab501eb19dac4f12f4b83bdfac00243ec63fdc63',
  state: 'OPEN',
  isDraft: false,
  base: 'main',
  resultingMainRelation: 'not merged into Product main 1577c857',
  guardRun: 52717769661,
  guardConclusion: 'failure',
  candidateWorkflowRun: 52717769800,
  candidateWorkflowConclusion: 'failure',
  failedCandidateSteps: [
    'Verify source service worker generation against live release',
    'Candidate Merge Gate: Require proven candidate outcome',
  ],
  disposition: 'candidate-only; do not close the current-main row or promote the candidate contract claim',
};
const facts = {
  generatedAtUtc: new Date().toISOString(),
  productRepo: 'FedorMilovanov/gb-is-my-strength',
  productMain: head,
  exactHead: head === expectedHead,
  row: 'GBS-CHROME-LABEL-IN-NAME-MISMATCH',
  currentMainDefect,
  candidateBoundary,
  arithmetic: {
    direct: 41,
    improvements: 3,
    residual: 1,
    systems: 20,
    active: 65,
    changed: false,
  },
};
if (!facts.exactHead) throw new Error(`expected Product main ${expectedHead}, got ${head}`);
if (!currentMainDefect.sourceLineContainsSpeedControl
  || !currentMainDefect.sourceLineContainsVisibleRateExpression
  || !currentMainDefect.sourceLineContainsStaticAriaLabel
  || !currentMainDefect.handlerContainsVisibleRateAssignment
  || currentMainDefect.handlerContainsAriaSync) {
  throw new Error(`unexpected current-main source shape: ${JSON.stringify(currentMainDefect)}`);
}
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(facts, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(facts, null, 2));
