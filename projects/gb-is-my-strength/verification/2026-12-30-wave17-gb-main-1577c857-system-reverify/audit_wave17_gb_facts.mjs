#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GB_ROOT = process.env.GB_ROOT || '/tmp/gb-current';

function read(rel) {
  return readFileSync(join(GB_ROOT, rel), 'utf8');
}

const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: GB_ROOT, encoding: 'utf8' }).trim();

const tooltipsJs = read('src/runtime/article-tooltips.js');
const siteUtilsJs = read('js/site-utils.js');
const strategicMapJs = read('src/runtime/article-strategic-map.js');
const antisovetovBody = read('src/components/article-pilots/antisovetov/AntisovetovBody.astro');
const siteCss = read('css/site.css');
const readerExportCss = read('src/runtime/reader-export.css');
const readerProjectionJs = read('src/runtime/reader-projection.js');
const printGeomJs = read('src/runtime/print-pagination-geometry.js');
const teenBoundary = read('src/components/article-pilots/teen-series/TeenSeriesCorrectionBoundary.astro');
const apostasyBoundary = read('src/components/article-pilots/apostasy-series/ApostasySeriesCorrectionBoundary.astro');

const mapTriggerValues = [...antisovetovBody.matchAll(/map-trigger[^>]*data-tip="(\d+)"/g)].map((m) => Number(m[1]));

const facts = {
  generatedAtUtc: new Date().toISOString(),
  product: 'FedorMilovanov/gb-is-my-strength',
  mainSha: headSha,
  tooltipOwner: {
    version: Number(tooltipsJs.match(/const VERSION = (\d+);/)?.[1] || 0),
    owner: tooltipsJs.match(/const OWNER = '([^']+)';/)?.[1] || null,
    selector: tooltipsJs.match(/const SELECTOR = '([^']+)';/)?.[1] || null,
    legacyTooltipControllersCount: (siteUtilsJs.match(/_tooltipControllers/g) || []).length,
    usesBodyPortalAppend: tooltipsJs.includes('document.body.appendChild(tip)'),
    hasSetTipInert: tooltipsJs.includes('function setTipInert(tip, inert)'),
    hasOpenerTabBridge: tooltipsJs.includes("if (event.key === 'Tab' && !event.shiftKey && active?.anchor === anchor)"),
    hasLockedMobileTabCycle: tooltipsJs.includes('// Locked mobile sheet: cycle inside the popup'),
  },
  strategicMap: {
    antisovetovMapTriggerCount: mapTriggerValues.length,
    antisovetovUniqueTipIds: new Set(mapTriggerValues).size,
    antisovetovMinMaxTipId: [Math.min(...mapTriggerValues), Math.max(...mapTriggerValues)],
    runtimeLineCount: strategicMapJs.split('\n').length,
    siteCssFnMarkerZeroMinSizes: /min-width:0!important;min-height:unset/.test(siteCss),
    siteCssFnMarkerAfter44px: /\.fn-marker::after\{[^}]*width:44px;height:44px/.test(siteCss),
  },
  printExclusionAndAtomicity: {
    teenCorrectionBoundaryHasPrintInclude: teenBoundary.includes('data-reader-exclude') && teenBoundary.includes('data-print-policy="include"'),
    apostasyCorrectionBoundaryHasPrintInclude: apostasyBoundary.includes('data-reader-exclude') && apostasyBoundary.includes('data-print-policy="include"'),
    readerExportCssHidesExplicitExclude: readerExportCss.includes('html body [data-print-policy="exclude"]'),
    readerExportCssCollapsesNoimgHeroBox: /figure\.gbs2-hero\.gbs2-noimg\s*\{[\s\S]*?aspect-ratio:\s*auto;\s*height:\s*auto;\s*min-height:\s*0;/.test(readerExportCss),
    readerExportCssClearsNoimgPseudo: /figure\.gbs2-hero\.gbs2-noimg::before,\s*html body figure\.gbs2-hero\.gbs2-noimg::after\s*\{\s*content:\s*none;/.test(readerExportCss),
    readerExportCssExposesEditorialDisclosures: readerExportCss.includes('::details-content'),
    readerProjectionExplicitPrintPolicyOptIn: readerProjectionJs.includes("excluded.getAttribute('data-print-policy') !== 'include'"),
    printPaginationGeometryVersion: Number(printGeomJs.match(/const GEOMETRY_VERSION = (\d+);/)?.[1] || 0),
    siteCssNextCardBreakAvoidCount: (siteCss.match(/gbs2-next-card/g) || []).length,
  },
};

mkdirSync(join(__dirname, 'evidence'), { recursive: true });
writeFileSync(join(__dirname, 'evidence/wave17-gb-facts.json'), JSON.stringify(facts, null, 2) + '\n');
console.log(JSON.stringify(facts, null, 2));
