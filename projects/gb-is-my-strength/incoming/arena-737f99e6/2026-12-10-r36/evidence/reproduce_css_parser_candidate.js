#!/usr/bin/env node
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

function argument(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}
const originalRoot = path.resolve(argument('--original-root', '/tmp/gb-product-r36-readonly'));
const candidateRoot = path.resolve(argument('--candidate-root', '/tmp/r36-css-apply-check'));
const outputPath = path.resolve(argument('--output', '/tmp/r36-css-parser-evidence.json'));
const expectedSourceSha = argument('--source-sha', '');

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}
function fileHash(root, relative) {
  return sha256(fs.readFileSync(path.join(root, relative)));
}
function gitHead(root) {
  const result = spawnSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : null;
}
function gitStatus(root) {
  const result = spawnSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' });
  return result.status === 0 ? result.stdout : 'unavailable';
}
function run(root, script, args) {
  const result = spawnSync(process.execPath, [path.join(root, script), ...args], {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
  });
  return {
    command: ['node', script, ...args].join(' '),
    cwd: root,
    exit: result.status,
    signal: result.signal,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    spawnError: result.error ? result.error.message : null,
  };
}
function runValidator(root, file, args) {
  return run(root, 'scripts/css-layer-validator.js', [file, ...args]);
}
function metric(output, pattern) {
  const match = output.match(pattern);
  return match ? match[1] : null;
}
function classifyImportantTokens(css, root) {
  const comments = [];
  const declarations = [];
  root.walkComments(node => comments.push([node.source.start.offset, node.source.end.offset]));
  root.walkDecls(node => {
    if (node.important) declarations.push([node.source.start.offset, node.source.end.offset]);
  });
  const classes = { comment: 0, declaration: 0, other: 0 };
  for (const match of css.matchAll(/!important/g)) {
    const offset = match.index;
    const kind = comments.some(([start, end]) => offset >= start && offset < end)
      ? 'comment'
      : declarations.some(([start, end]) => offset >= start && offset < end)
        ? 'declaration'
        : 'other';
    classes[kind] += 1;
  }
  return { raw: classes.comment + classes.declaration + classes.other, ...classes };
}

// Recorded r30 v4 transformation, used only as an independent normalization
// oracle. The candidate itself uses PostCSS AST comment nodes instead.
function recordedV4Strip(cssText) {
  let result = '';
  let quote = null;
  for (let i = 0; i < cssText.length; i++) {
    const ch = cssText[i];
    if (quote !== null) {
      result += ch;
      if (ch === '\\' && i + 1 < cssText.length) result += cssText[++i];
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      result += ch;
      continue;
    }
    if (ch === '/' && cssText[i + 1] === '*') {
      const end = cssText.indexOf('*/', i + 2);
      if (end === -1) return cssText;
      result += ' ';
      i = end + 1;
      continue;
    }
    result += ch;
  }
  return result;
}

const base = '@layer reset, base;\n@layer reset { .a { color: red; } }\n';
const cases = [
  { name: 'comment_braces', css: `${base}/* } { @layer fake{} !important */\n.b { color: blue; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'comment_important', css: `${base}/* !important */\n.b { color: blue; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'actual_important', css: `${base}.b { color: blue !important; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 1 },
  { name: 'brace_in_string', css: `${base}.b { content: "}"; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'fake_layer_in_string', css: `${base}.b { content: "@layer fake{}"; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'important_in_string', css: `${base}.b { content: "!important"; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'fake_media_in_string', css: `${base}.b { content: "@media"; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'string_comment', css: `${base}.b { content: "/*" + "${'x'.repeat(1200)}" + "*/"; }\n`, args: ['--single', '--floor=40', '--ceiling=1000'], candidateExit: 1 },
  { name: 'unclosed_comment', css: `${base}/* unclosed comment\n.b { color: blue; }\n`, args: ['--single', '--floor=0', '--ceiling=1000'], candidateExit: 1 },
  { name: 'unclosed_string', css: `${base}.b { content: "unterminated; }\n`, args: ['--single', '--floor=0', '--ceiling=1000'], candidateExit: 1 },
  { name: 'unclosed_block', css: `${base}.b { color: blue;\n`, args: ['--single', '--floor=0', '--ceiling=1000'], candidateExit: 1 },
  { name: 'extra_close', css: `${base}.b { color: blue; } }\n`, args: ['--single', '--floor=0', '--ceiling=1000'], candidateExit: 1 },
  { name: 'comment_in_atrule', css: '@layer/* inert */ reset, base;\n@layer reset { .a { color: red; } }\n', args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'split_layer_name', css: '@layer re/* inert */set, base;\n@layer reset { .a { color: red; } }\n', args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 1 },
  { name: 'split_at_keyword', css: '@layer reset, base;\n@layer reset { .a { color: red; } }\n@lay/* inert */er foo;\n', args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
  { name: 'invalid_layer_block', css: '@layer reset, base;\n@layer reset, base { .a { color: red; } }\n', args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 1 },
  { name: 'escaped_string', css: `${base}.b { content: "\\\" } /* !important @media"; }\n`, args: ['--single', '--floor=0', '--ceiling=0'], candidateExit: 0 },
];

const fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r36-css-repro-'));
try {
  const originalHead = gitHead(originalRoot);
  const candidateHead = gitHead(candidateRoot);
  if (expectedSourceSha && originalHead !== expectedSourceSha) {
    throw new Error(`source SHA mismatch: expected ${expectedSourceSha}, got ${originalHead}`);
  }

  const evidence = {
    schema_version: 1,
    review: {
      agent: 'arena-737f99e6',
      date: '2026-12-10',
      method: 'isolated original-vs-candidate source-gate reproduction',
      original_root: originalRoot,
      candidate_root: candidateRoot,
      original_product_head: originalHead,
      candidate_checkout_head: candidateHead,
      expected_source_sha: expectedSourceSha || null,
      source_sha_matches: !expectedSourceSha || originalHead === expectedSourceSha,
      original_product_status: gitStatus(originalRoot),
      product_modified_by_reproducer: false,
      source_files: {},
      contracts: {},
      real_roots: {},
      project_fanout: {},
      parser_probes: [],
      normalization: {},
      metric_compatibility: {},
      metric_policy: {
        comment_bytes_excluded_from_normalized_denominator: true,
        raw_and_normalized_layered_percentages_directly_comparable: false,
        baseline_migration_authorized: false,
        owner_review_required_before_baseline_acceptance: true,
      },
      checks: {},
      limitations: [
        'Same-agent isolated source-gate evidence; not independent-reviewer acceptance.',
        'No browser, build, live-site, visual, or production acceptance is claimed.',
        'The candidate adds a direct PostCSS devDependency; install it in the isolated candidate before rerunning.',
        'No baseline or CSS content migration is applied; the 80% target remains owner-paced.',
        'Comment normalization changes the denominator; raw and normalized layered percentages require an owner-reviewed metric policy.',
        'Full Product CI and independent acceptance on a final Product PR head remain open.',
      ],
    },
  };

  const tracked = [
    'scripts/css-layer-validator.js',
    'scripts/css-layer-baselines-contract-test.js',
    'data/css-cascade-baselines.json',
    'css/site.css',
    'css/home.css',
    'css/floating-cluster.css',
    'package.json',
    'package-lock.json',
  ];
  for (const file of tracked) {
    evidence.review.source_files[file] = {
      original_sha256: fileHash(originalRoot, file),
      candidate_sha256: fileHash(candidateRoot, file),
      unchanged: fileHash(originalRoot, file) === fileHash(candidateRoot, file),
    };
  }

  for (const side of ['original', 'candidate']) {
    const root = side === 'original' ? originalRoot : candidateRoot;
    evidence.review.contracts[side] = run(root, 'scripts/css-layer-baselines-contract-test.js', []);
    evidence.review.real_roots[side] = {};
    for (const file of ['css/site.css', 'css/home.css', 'css/floating-cluster.css']) {
      const result = runValidator(root, file, ['--single']);
      evidence.review.real_roots[side][file] = {
        ...result,
        layered_pct: metric(result.stdout, /Layered: \d+ chars \((\d+\.\d+)%\)/),
        important: metric(result.stdout, /!important count: (\d+)/),
      };
    }
    evidence.review.project_fanout[side] = runValidator(root, 'css/site.css', ['--ceiling=200']);
  }

  for (const testCase of cases) {
    const file = path.join(fixtureDir, `${testCase.name}.css`);
    fs.writeFileSync(file, testCase.css);
    const entry = {
      name: testCase.name,
      fixture_sha256: sha256(testCase.css),
      fixture: testCase.css,
      args: testCase.args,
      runs: {},
    };
    for (const side of ['original', 'candidate']) {
      const root = side === 'original' ? originalRoot : candidateRoot;
      entry.runs[side] = runValidator(root, file, testCase.args);
    }
    entry.candidate_exit_matches_expectation = entry.runs.candidate.exit === testCase.candidateExit;
    evidence.review.parser_probes.push(entry);
  }

  const metricCompatibilityCases = {
    unlayered_comment: `${base}/*${'x'.repeat(400)}*/\n`,
    layered_comment: '@layer reset, base;\n@layer reset { .a { color: red; } /*' + 'x'.repeat(400) + '*/ }\n.b { color: blue; }\n',
  };
  for (const [name, css] of Object.entries(metricCompatibilityCases)) {
    const file = path.join(fixtureDir, `metric-${name}.css`);
    fs.writeFileSync(file, css);
    const entry = { fixture_sha256: sha256(css), fixture: css, runs: {} };
    for (const side of ['original', 'candidate']) {
      const root = side === 'original' ? originalRoot : candidateRoot;
      entry.runs[side] = runValidator(root, file, ['--single', '--floor=0', '--ceiling=1000']);
    }
    const readMetric = side => {
      const match = entry.runs[side].stdout.match(/Layered: (\d+) chars \((\d+\.\d+)%\)/);
      return { exit: entry.runs[side].exit, layered_chars: match?.[1] ?? null, layered_pct: match?.[2] ?? null };
    };
    entry.original = readMetric('original');
    entry.candidate = readMetric('candidate');
    entry.divergent = entry.original.layered_pct !== entry.candidate.layered_pct;
    evidence.review.metric_compatibility[name] = entry;
  }

  const syntax = require(path.join(candidateRoot, 'scripts/css-layer-syntax.js'));
  for (const file of ['css/site.css', 'css/home.css', 'css/floating-cluster.css']) {
    const css = fs.readFileSync(path.join(originalRoot, file), 'utf8');
    const parsed = syntax.parseStylesheet(css, file);
    const recorded = recordedV4Strip(css);
    evidence.review.normalization[file] = {
      original_length: css.length,
      candidate_normalized_length: parsed.normalizedCss.length,
      recorded_v4_length: recorded.length,
      candidate_equals_recorded_v4: parsed.normalizedCss === recorded,
      layered_chars: syntax.measureLayeredChars(parsed.root),
      layered_pct: (syntax.measureLayeredChars(parsed.root) / parsed.normalizedCss.length * 100).toFixed(1),
      important: syntax.countImportant(parsed.root),
      media: syntax.countMedia(parsed.root),
      priority_tokens: classifyImportantTokens(css, parsed.originalRoot),
    };
  }

  const checks = evidence.review.checks;
  checks.original_contract_pass = evidence.review.contracts.original.exit === 0;
  checks.candidate_contract_pass = evidence.review.contracts.candidate.exit === 0;
  checks.original_real_roots_pass = Object.values(evidence.review.real_roots.original).every(item => item.exit === 0);
  checks.candidate_real_roots_pass = Object.values(evidence.review.real_roots.candidate).every(item => item.exit === 0);
  checks.original_project_fanout_pass = evidence.review.project_fanout.original.exit === 0;
  checks.candidate_project_fanout_pass = evidence.review.project_fanout.candidate.exit === 0;
  checks.all_candidate_probe_expectations = evidence.review.parser_probes.every(item => item.candidate_exit_matches_expectation);
  checks.normalization_matches_recorded_v4 = Object.values(evidence.review.normalization).every(item => item.candidate_equals_recorded_v4);
  checks.metric_compatibility_witness_recorded = Object.values(evidence.review.metric_compatibility).every(item => item.divergent && item.original.exit === 0 && item.candidate.exit === 0);
  checks.baselines_unchanged = evidence.review.source_files['data/css-cascade-baselines.json'].unchanged;
  checks.css_content_unchanged = ['css/site.css', 'css/home.css', 'css/floating-cluster.css'].every(file => evidence.review.source_files[file].unchanged);
  checks.original_product_clean = evidence.review.original_product_status === '';
  evidence.review.all_checks_passed = Object.values(checks).every(Boolean);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(JSON.stringify({ output: outputPath, all_checks_passed: evidence.review.all_checks_passed, checks }, null, 2));
  if (!evidence.review.all_checks_passed) process.exitCode = 1;
} finally {
  fs.rmSync(fixtureDir, { recursive: true, force: true });
}
