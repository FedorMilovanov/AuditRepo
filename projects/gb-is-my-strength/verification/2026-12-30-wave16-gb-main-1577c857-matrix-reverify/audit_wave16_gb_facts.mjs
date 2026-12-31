#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const gbRoot = process.argv[2] || '/tmp/gb-current';
const outFile = process.argv[3] || path.resolve('projects/gb-is-my-strength/verification/2026-12-30-wave16-gb-main-1577c857-matrix-reverify/evidence/wave16-gb-facts.json');

function read(rel) {
  return fs.readFileSync(path.join(gbRoot, rel), 'utf8');
}
function exists(rel) {
  return fs.existsSync(path.join(gbRoot, rel));
}
function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const headSha = execSync('git rev-parse HEAD', { cwd: gbRoot, encoding: 'utf8' }).trim();
const srcFiles = walk(path.join(gbRoot, 'src'));

// 1. SYS-READING-TIME-PROGRESS-AUTHORITY
const coreHeartSlugs = [
  'chto-bibliya-nazyvaet-serdcem',
  'krajne-li-isporcheno-serdce',
  'rimlyanam-7-veruyushchiy-ili-neveruyushchiy',
  'novoe-serdce',
  'serdce-i-duh',
  'serdce-spravochnik',
];
const coreWrappers = coreHeartSlugs.map((slug) => {
  const rel = `src/pages/articles/${slug}/index.astro`;
  const txt = read(rel);
  return {
    slug,
    usesHardTextsSeries: /HARD_TEXTS_SERIES/.test(txt),
    usesHeartProgress: /heartProgress/.test(txt),
  };
});
const heartProgressCallersInSrc = srcFiles
  .filter((f) => /heartProgress/.test(fs.readFileSync(f, 'utf8')))
  .map((f) => path.relative(gbRoot, f));

const hsc = read('src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts');
const extraDrifts = [];
const extraSlugs = [];
for (const m of hsc.matchAll(/\{\s*id:\s*'([^']+)',\s*slug:\s*'([^']+)',\s*minutes:\s*(\d+)/g)) {
  const [, , slug, cfgMin] = m;
  extraSlugs.push(slug);
  const mdxRel = `src/content/articles/${slug}.mdx`;
  if (exists(mdxRel)) {
    const rt = read(mdxRel).match(/readingTime:\s*(\d+)/);
    if (rt && rt[1] !== cfgMin) extraDrifts.push({ slug, cfgMin: Number(cfgMin), mdxMin: Number(rt[1]) });
  }
}
const gillHeroMinutes = read('src/components/article-pilots/gill-spravochnik/GillSpravochnikHeaderHero.astro').match(/\d+\s*мин/g) || [];
const dioDraftMinutes = read('src/components/article-pilots/diotrophes/DiotrophesDraft.astro').match(/\b\d+\s*мин/g) || [];
const dioHeadRt = read('src/components/article-pilots/diotrophes/DiotrophesPageHead.astro').match(/readingTime:\s*(\d+)/)?.[1];
const tmaMdxRt = read('src/content/articles/tma-na-serdce.mdx').match(/readingTime:\s*(\d+)/)?.[1];
const baptistLanding = read('src/components/baptisty-rossii/BaptistyRossiiBookLanding.astro');
const baptistBody = read('src/components/baptisty-rossii/BaptistyRossiiBody.astro');
const enhJs = read('js/enhancements.js');
const fccJs = read('js/floating-cluster-controller.js');

// 2. SYS-SCRIPTURE-EXACT-DESTINATION-REACHABILITY
const scIndex = JSON.parse(read('data/scripture-search-index.json'));
const scRefs = Object.values(scIndex.references || {});
let scOccurrences = 0;
let scUnanchored = 0;
let scFirstUnanchored = 0;
for (const r of scRefs) {
  const arr = Array.isArray(r) ? r : (r.occurrences || r.items || []);
  scOccurrences += arr.length;
  scUnanchored += arr.filter((o) => !o.anchor && !o.hash).length;
  if (arr.length && !arr[0].anchor && !arr[0].hash) scFirstUnanchored += 1;
}
const searchJs = read('js/search.js');

// 3. SYS-SERIES-DISCOVERY-CURRENT-AUTHORITY & SYS-CONTENT-AUTHORING-PUBLICATION-CONTRACT
const seriesJson = JSON.parse(read('data/series.json'));
const seriesPartCounts = Object.fromEntries(Object.entries(seriesJson).map(([k, v]) => [k, (v.parts || []).length]));
const feedPastorItems = (read('feed-pastor-series.xml').match(/<item>/g) || []).length;
const sitemapPastorUrls = (read('sitemap-pastor-series.xml').match(/<url>/g) || []).length;
const pastorCardsCount = (read('src/components/pastor-series/PastorSeriesCardsSection.astro').match(/href\s*[:=]\s*['"]\.\.\/articles\//g) || []).length;

// 4. SYS-READER-PRINT-ACTION-LABEL-SEMANTICS
const gillRailPrintBtn = read('src/components/article-pilots/gill-series/GillSeriesRail.astro')
  .split('\n')
  .find((l) => /<button[^>]*data-action="print"/.test(l))?.trim() || null;
const readerRailPrintBtn = read('src/components/article-pilots/_shared/ReaderRail.astro')
  .split('\n')
  .find((l) => /<button[^>]*data-action="print"/.test(l))?.trim() || null;
const readerActionsHasMenuLabels = /Скачать или распечатать/.test(read('src/runtime/reader-actions.js'));

// 5. GBS-CHROME-LABEL-IN-NAME-MISMATCH, GBS-LIBRARY-DAILY-QUOTE-SAME-PAGE-HANDOFF, GBS-BAPTIST-*
const siteJs = read('js/site.js');
const ttsSpeedButtonLine = siteJs.split('\n')[268] || '';
const libJs = read('js/reader-library-v3.js');
const dailyQuoteOpenSourceSnippet = libJs.split('\n').slice(593, 597).map((l) => l.trim());
const siteCss = read('css/site.css');
const max360Rules = [...siteCss.matchAll(/@media\s*\(max-width:\s*360px\)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g)].map((m) => m[0]);

// 6. Pure-Node contracts
const contractCommands = [
  'node scripts/gill-reading-time-canonical-audit.js',
  'node scripts/gill-series-data-consistency-audit.js',
  'node scripts/series-membership-contract.mjs',
  'node scripts/series-membership-contract-test.mjs',
  'node scripts/series-landing-discovery-seed-test.mjs',
  'node scripts/content-authoring-publication-contract.mjs',
  'node scripts/search-scripture-occurrence-card-contract.mjs',
  'node scripts/reader-print-preflight-contract.cjs',
];
const pureNodeContracts = {};
for (const cmd of contractCommands) {
  try {
    const out = execSync(cmd, { cwd: gbRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    pureNodeContracts[cmd] = { ok: true, tail: out.trim().split('\n').slice(-1)[0] || '' };
  } catch (err) {
    pureNodeContracts[cmd] = { ok: false, status: err.status ?? 1, tail: (err.stdout || err.stderr || '').trim().split('\n').slice(-2).join(' | ') };
  }
}

const facts = {
  verifiedAt: '2026-12-30',
  productHead: headSha,
  readingTimeAndProgress: {
    coreWrappers,
    heartProgressDefinitionAndCallersInSrc: heartProgressCallersInSrc,
    hardTextsConfigExtraCount: extraSlugs.length,
    hardTextsConfigVsMdxDrifts: extraDrifts,
    gillSpravochnikHeaderHeroMinutes: gillHeroMinutes,
    diotrophesDraftMinutes: dioDraftMinutes,
    diotrophesPageHeadReadingTime: dioHeadRt ? Number(dioHeadRt) : null,
    tmaMdxReadingTime: tmaMdxRt ? Number(tmaMdxRt) : null,
    baptistyDualWriterResidual: {
      landingLoadsEnhancements: /enhancements/.test(baptistLanding),
      landingLoadsFloatingClusterRuntime: /ReaderFloatingControlsRuntime/.test(baptistLanding),
      bodyLoadsEnhancements: /enhancements/.test(baptistBody),
      bodyLoadsFloatingClusterRuntime: /ReaderFloatingControlsRuntime/.test(baptistBody),
      enhancementsWritesGbs2Pct: /pctEl\.textContent=seriesPc/.test(enhJs),
      floatingClusterWritesGbs2Pct: /pctSidebar\.textContent\s*=\s*seriesPc/.test(fccJs),
    },
  },
  scriptureReachability: {
    references: scRefs.length,
    occurrences: scOccurrences,
    unanchoredOccurrences: scUnanchored,
    firstOccurrenceUnanchoredRefs: scFirstUnanchored,
    searchJsLegacyExactLabelPresent: /Точное вхождение/.test(searchJs),
    searchJsHonestLabelsPresent: /Переход к разделу/.test(searchJs) && /Упоминание в материале/.test(searchJs),
  },
  seriesDiscoveryAndContentAuthoring: {
    seriesJsonPartCounts: seriesPartCounts,
    pastorCardsInHub: pastorCardsCount,
    feedPastorItems,
    sitemapPastorUrls,
    workflowExists: exists('.github/workflows/content-authoring-publication.yml'),
  },
  printActionLabels: {
    readerActionsHasMenuSemantics: readerActionsHasMenuLabels,
    gillSeriesRailPrintButton: gillRailPrintBtn,
    readerRailPrintButton: readerRailPrintBtn,
  },
  chromeAndBaptistAndLibrary: {
    ttsSpeedHasNumericAriaLabelOnMain: /aria-label="Скорость"\s*>\s*\$\{?rate\}|aria-label="\$\{?rate\}|Скорость.*\$\{?rate\}|rate \+ ['"]×/.test(ttsSpeedButtonLine),
    ttsSpeedLine269ContainsLiteralAriaLabelSkorost: /aria-label="Скорость"/.test(ttsSpeedButtonLine),
    dailyQuoteOpenSourceLines594_597: dailyQuoteOpenSourceSnippet,
    max360RulesInSiteCss: max360Rules,
    reversibleCardsExcludedFromHeadingAnchors: /\.flip-card|\.error-flip-card|\.heart-flip-card/.test(read('src/runtime/article-heading-anchors.js')),
  },
  pureNodeContracts,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(facts, null, 2) + '\n');
console.log('Wrote', outFile);
