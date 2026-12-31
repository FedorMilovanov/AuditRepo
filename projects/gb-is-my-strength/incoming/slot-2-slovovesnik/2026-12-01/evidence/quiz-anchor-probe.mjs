// Read-only source probe. Run with Node 22 from Product root:
// node --experimental-strip-types /path/to/quiz-anchor-probe.mjs pastor
// node /path/to/quiz-anchor-probe.mjs native
// Counts literal IDs only, not Astro-rendered DOM, and does not evaluate answer correctness.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

const idCounts = (body, target) => {
  if (!target || !target.startsWith('#')) return 'N/A';
  return [...body.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)]
    .filter((match) => match[1] === target.slice(1)).length;
};
const validIndex = (q) => Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length;
const mode = process.argv[2];
if (mode === 'pastor') {
  const file = path.resolve('src/data/pastor-series-quizzes.ts');
  const { PASTOR_SERIES_QUIZZES: quiz } = await import(pathToFileURL(file));
  const pages = {
    anatomiya: 'src/content/articles/anatomiya-padeniya-pyat-stadiy.mdx',
    'kogda-uhodit': 'src/content/articles/kogda-uhodit-kogda-ostavatsya.mdx',
  };
  console.log('pageId\tquestionId\ttarget\tcount\tcorrect_index_in_range');
  for (const [name, filePath] of Object.entries(pages)) {
    const body = fs.readFileSync(filePath, 'utf8');
    for (const q of quiz[name]) {
      console.log([name, q.id, q.sourceRef.href.slice(1), idCounts(body, q.sourceRef.href), validIndex(q)].join('\t'));
    }
  }
} else if (mode === 'native') {
  const pages = [
    ['gill-II', 'src/components/article-pilots/gill-part2/GillPart2PageHead.astro', 'src/components/article-pilots/gill-part2/GillPart2ArticleBody.astro'],
    ['nagornaya-II', 'src/components/nagornaya/chast-2/NagornayaChast2PageHead.astro', 'src/components/nagornaya/chast-2/NagornayaChast2MainShell.astro'],
    ['hermenevtika', 'src/components/article-pilots/hermenevtika/HermenevtikaPageHead.astro', 'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro'],
  ];
  console.log('page\tquestionId\ttarget\tcount_in_main_owner\tcorrect_index_in_range');
  for (const [name, headPath, bodyPath] of pages) {
    const head = fs.readFileSync(headPath, 'utf8');
    const start = head.indexOf('window.SITE_CONFIG =');
    const end = head.indexOf('</script>', start);
    if (start < 0 || end < 0) throw new Error(`Config not found in ${headPath}`);
    const sandbox = { window: {} };
    vm.runInNewContext(head.slice(start, end), sandbox, { timeout: 1000 });
    const body = fs.readFileSync(bodyPath, 'utf8');
    for (const q of sandbox.window.SITE_CONFIG.quiz.questions) {
      const href = q.sourceRef?.href || '';
      console.log([name, q.id, href || 'NONE', idCounts(body, href), validIndex(q)].join('\t'));
    }
  }
} else {
  throw new Error('Choose pastor or native');
}
