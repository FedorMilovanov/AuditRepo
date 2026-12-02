#!/usr/bin/env node
// quiz-ref-audit.mjs — SLOT 7 / УЗЗИЕЛЬ-7: validate every Scripture reference inside quiz-bearing files
// against the site's own bible-reference-core parser + registry (Product read-only).
import fs from 'node:fs';
import path from 'node:path';
import { loadBibleRegistry, parseBibleReference } from '/home/user/gb-is-my-strength/src/lib/bible-reference-core.mjs';

const ROOT = '/home/user/gb-is-my-strength';
const FILES = [
  'src/components/nagornaya/chast-1/NagornayaChast1SectionQuiz.astro',
  'src/components/nagornaya/chast-2/NagornayaChast2SectionQuiz.astro',
  'src/components/nagornaya/chast-3/NagornayaChast3SectionQuiz.astro',
  'src/components/nagornaya/chast-4/NagornayaChast4SectionQuiz.astro',
  'src/components/nagornaya/chast-5/NagornayaChast5SectionQuiz.astro',
  'src/data/pastor-series-quizzes.ts',
  'src/components/article-pilots/lot/lotQuiz.ts',
  'src/components/article-pilots/apostasy-series/apostasyLearningData.ts',
  'src/components/article-pilots/antisovetov/AntisovetovBody.astro',
  'src/components/baptisty-rossii/BaptistyRossiiGoneniyaISovestBody.astro',
  'src/components/article-pilots/gill-part1/GillPart1SectionQuizTail.astro',
  'src/components/article-pilots/gill-part1/GillPart1SectionOrdination1720.astro',
  'src/components/article-pilots/gill-part2/GillPart2ArticleBody.astro',
  'src/components/article-pilots/gill-part3/GillPart3ArticleBody.astro',
  'src/components/article-pilots/hermenevtika/HermenevtikaBody.astro',
  'src/components/article-pilots/_shared/series/genesis6SeriesConfig.ts',
];

const BOOKS = '(Быт|Исх|Лев|Чис|Втор|Нав|Суд|Руф|1 ?Цар|2 ?Цар|3 ?Цар|4 ?Цар|1 ?Пар|2 ?Пар|Езд|Неем|Есф|Иов|Пс|Прит|Притч|Еккл|Песн|Ис|Иер|Плак|Иез|Дан|Ос|Иоил|Ам|Авд|Ион|Мих|Наум|Авв|Соф|Агг|Зах|Мал|Мф|Марк?|Лк|Ин|Деян|Рим|1 ?Кор|2 ?Кор|Гал|Еф|Флп|Кол|1 ?Фес|2 ?Фес|1 ?Тим|2 ?Тим|Тит|Флм|Евр|Иак|1 ?Пет|2 ?Пет|1 ?Ин|2 ?Ин|3 ?Ин|Иуд|Отк)';
const REF_RE = new RegExp(`${BOOKS}\\.?\\s?\\d{1,3}:\\d{1,3}(?:\\s?[–—-]\\s?(?:\\d{1,3}:)?\\d{1,3})?`, 'g');

const registry = loadBibleRegistry(ROOT);
const rows = [];
for (const rel of FILES) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) { rows.push({ file: rel, ref: '(FILE MISSING)', state: 'MISSING' }); continue; }
  const text = fs.readFileSync(abs, 'utf8');
  const found = new Set(text.match(REF_RE) || []);
  for (const ref of found) {
    const norm = ref.replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim();
    let r = null;
    try {
      r = parseBibleReference(norm, registry);
    } catch (e) { /* parse error */ }
    const ok = !!(r && r.ok && r.book);
    rows.push({ file: rel, ref, norm, state: ok ? 'RESOLVED' : 'UNRESOLVED', reason: ok ? undefined : (r && r.reason) || 'exception' });
  }
}
const unresolved = rows.filter(r => r.state !== 'RESOLVED');
const byFile = {};
for (const r of rows) byFile[r.file] = (byFile[r.file] || 0) + 1;
console.log(JSON.stringify({
  filesScanned: FILES.length,
  totalRefs: rows.length,
  resolved: rows.length - unresolved.length,
  unresolved: unresolved.length,
  byFile,
  problems: unresolved,
}, null, 2));
