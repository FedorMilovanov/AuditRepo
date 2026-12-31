#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MS_ROOT = process.env.MS_ROOT || '/tmp/ms-current';

function read(rel) {
  return readFileSync(join(MS_ROOT, rel), 'utf8');
}

function runPy(rel, args = []) {
  try {
    const out = execFileSync('python3', [join(MS_ROOT, rel), ...args], {
      cwd: MS_ROOT,
      encoding: 'utf8',
    });
    return { exitCode: 0, stdout: out.trim() };
  } catch (err) {
    return {
      exitCode: err.status ?? 1,
      stdout: String(err.stdout || '').trim(),
      stderr: String(err.stderr || '').trim(),
    };
  }
}

const headSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: MS_ROOT, encoding: 'utf8' }).trim();
const articlesTs = read('src/data/articles.ts');
const deepContentsTs = read('src/data/deepContents.ts');
const auditRenderedPy = read('scripts/audit_rendered_content.py');
const auditQuotesPy = read('scripts/audit_attributed_quotes.py');

const totalRecipeDataBlocks = (articlesTs.match(/\brecipeData\s*:/g) || []).length;
const recipeDataIds = [...articlesTs.matchAll(/id:\s*'([^']+)'[\s\S]{0,1500}?recipeData:\s*\{([\s\S]*?)\n\s*\}/g)].map((m) => ({
  id: m[1],
  raw: m[2].replace(/\s+/g, ' ').trim(),
}));

function countIngredients(recipeMatch) {
  if (!recipeMatch) return 0;
  const arr = recipeMatch[1].match(/ingredients:\s*\[([^\]]*)\]/);
  if (!arr) return 0;
  return [...arr[1].matchAll(/'[^']*'/g)].length;
}

const renderedCheckedRecipes = [...new Set(auditRenderedPy.match(/recipe-[a-z0-9-]+/g) || [])];

function extractArticleBlock(id) {
  const idx = articlesTs.indexOf(`id: '${id}'`);
  if (idx < 0) return null;
  const start = articlesTs.lastIndexOf('{', idx);
  const end = articlesTs.indexOf('\n  },', idx);
  return articlesTs.slice(start, end > 0 ? end + 4 : idx + 1500);
}

function extractDeepEntry(id) {
  const marker = `'${id}':`;
  const idx = deepContentsTs.indexOf(marker);
  if (idx < 0) return null;
  const end = deepContentsTs.indexOf('`,\n', idx);
  return deepContentsTs.slice(idx, end > 0 ? end + 1 : idx + 6000);
}

const painBlock = extractArticleBlock('recipe-pain-au-chocolat') || '';
const milleBlock = extractArticleBlock('recipe-millefeuille-inverser') || '';
const mousseBlock = extractArticleBlock('recipe-mousse-au-chocolat') || '';
const brigadeBlock = extractArticleBlock('cuisine-brigade') || '';

const painRecipeMatch = painBlock.match(/recipeData:\s*\{([\s\S]*?)\n\s*\}/);
const milleRecipeMatch = milleBlock.match(/recipeData:\s*\{([\s\S]*?)\n\s*\}/);
const brigadeDeep = extractDeepEntry('cuisine-brigade') || '';
const milleDeep = extractDeepEntry('recipe-millefeuille-inverser') || '';

const escoffierQuote = '«Кухня — это армия», — писал Эскоффер. — «Шеф-повар — это генерал. Его приказы должны выполняться быстро, без дискуссий, без исключений».';

const pyChecks = {
  audit_content: runPy('scripts/audit_content.py'),
  audit_article_depth: runPy('scripts/audit_article_depth.py'),
  audit_canon_articles: runPy('scripts/audit_canon_articles.py'),
  audit_editorial_quality: runPy('scripts/audit_editorial_quality.py'),
  audit_mixed_script: runPy('scripts/audit_mixed_script.py', ['--strict']),
  audit_attributed_quotes_strict: runPy('scripts/audit_attributed_quotes.py', ['--strict']),
  audit_source_links_selftest: runPy('scripts/audit_source_links.py', ['--selftest']),
};

const minQuoteMatch = auditQuotesPy.match(/MIN_QUOTE\s*=\s*(\d+)/);
const attrWindowMatch = auditQuotesPy.match(/ATTR_WINDOW\s*=\s*(\d+)/);

const facts = {
  generatedAtUtc: new Date().toISOString(),
  product: 'FedorMilovanov/Milovi_School',
  mainSha: headSha,
  recipeContractParity: {
    totalRecipeDataBlocks,
    articlesWithRecipeDataCount: recipeDataIds.length,
    renderedParityCheckedRecipes: renderedCheckedRecipes,
    uncheckedRecipeDataCount: totalRecipeDataBlocks - renderedCheckedRecipes.length,
    painAuChocolat: {
      hasUpdatedAt: /updatedAt\s*:/.test(painBlock),
      recipeDataLine: painRecipeMatch ? painRecipeMatch[1].replace(/\s+/g, ' ').trim() : null,
      prepTime: painBlock.match(/prepTime:\s*'([^']+)'/)?.[1] || null,
      cookTime: painBlock.match(/cookTime:\s*'([^']+)'/)?.[1] || null,
      yield: painBlock.match(/yield:\s*'([^']+)'/)?.[1] || null,
      ingredientCount: countIngredients(painRecipeMatch),
      mentions16Bars: /16\s*шт/.test(painBlock),
    },
    millefeuilleInverser: {
      hasUpdatedAt: /updatedAt\s*:/.test(milleBlock),
      author: milleBlock.match(/author:\s*'([^']+)'/)?.[1] || null,
      recipeDataLine: milleRecipeMatch ? milleRecipeMatch[1].replace(/\s+/g, ' ').trim() : null,
      prepTime: milleBlock.match(/prepTime:\s*'([^']+)'/)?.[1] || null,
      cookTime: milleBlock.match(/cookTime:\s*'([^']+)'/)?.[1] || null,
      yield: milleBlock.match(/yield:\s*'([^']+)'/)?.[1] || null,
      ingredientCount: countIngredients(milleRecipeMatch),
      claimsNoDeformationOrShrinkage: /не деформируется и не сжимается/i.test(milleDeep),
    },
  },
  seoMetadataAndQuotes: {
    mousseAuChocolat: {
      title: mousseBlock.match(/title:\s*'([^']+)'/)?.[1] || null,
      hasMousseCalqueInTitle: /Мусс о шокола/.test(mousseBlock),
    },
    cuisineBrigade: {
      title: brigadeBlock.match(/title:\s*'([^']+)'/)?.[1] || null,
      excerpt: brigadeBlock.match(/excerpt:\s*'([^']+)'/)?.[1] || null,
      claimsInventedByEscoffier: /придуманная Эскоффером/.test(brigadeBlock),
      hasUncitedEscoffierDirectQuote: brigadeDeep.includes(escoffierQuote),
      escoffierQuoteSnippet: escoffierQuote,
      quoteCheckerBlindSpot: {
        minQuoteChars: minQuoteMatch ? Number(minQuoteMatch[1]) : null,
        attrWindowAfterQuoteChars: attrWindowMatch ? Number(attrWindowMatch[1]) : null,
        firstClauseLengthChars: 'Кухня — это армия'.length,
        strictExitCodeOnMain: pyChecks.audit_attributed_quotes_strict.exitCode,
      },
    },
  },
  pythonChecksSummary: Object.fromEntries(
    Object.entries(pyChecks).map(([k, v]) => [k, { exitCode: v.exitCode, summary: v.stdout.split('\n').slice(-4).join(' | ') }])
  ),
};

mkdirSync(join(__dirname, 'evidence'), { recursive: true });
writeFileSync(join(__dirname, 'evidence/wave17-ms-facts.json'), JSON.stringify(facts, null, 2) + '\n');
console.log(JSON.stringify(facts, null, 2));
