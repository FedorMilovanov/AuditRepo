#!/usr/bin/env node
/**
 * build-g09-ref09.mjs — wave 5 Prototype Lab visual-reference increment.
 *
 * VISUAL REFERENCE LOOP (#2520): REF09 is inspected first-hand; comparison includes
 * owner reference, pre-change L1 radial, and this candidate. Candidate is a lab
 * artifact only, NOT a Product increment/delivery; owner loop is not complete.
 *
 * Evidence rules (cross-checked against sibling #739/#737 and G09 v2):
 * - Leah/Rachel are real people with 8 reviewed mother edges (6 + 2).
 * - Layout strings «Валла»/«Зелфа» exist, but no corresponding people or maternal
 *   relations exist. Do NOT build four-mother groups from those strings. Keep the
 *   four sons in an explicitly unassigned «Без записи о матери» status group.
 * - Jacob↔Leah/Rachel are two reviewed spouse relations; glyphs sit on these edges.
 * - Dinah (Gen 30:21) is named in REF09/scripture but absent from curated persons;
 *   show a data-gap marker, never a fake person node.
 *
 * Outputs: specimen-l1-ref09.svg (candidate), comparison-ref09.svg (reference +
 * pre-change + candidate), comparison-ref09-gaps.txt, metrics-v5.json. Zero-dep.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const ORIG = path.join(ROOT, 'originals');
const OUT = path.join(ROOT, 'evidence');
const j = async f => JSON.parse(await readFile(path.join(ORIG, f), 'utf8'));
const persons = await j('persons.json');
const relations = await j('relations.json');
const L1 = await j('layout-l1-tribes-12.json');
const REF09_EXPECTED_SHA256 = '444872cb633dd8574f764893cd36bdc92e47a77bc2e971cc58e0258d770494a1';
const ref09Bytes = await readFile(path.join(ROOT, 'reference/ref09-original.webp'));
const ref09Sha256 = createHash('sha256').update(ref09Bytes).digest('hex');
const byId = new Map(persons.map(p => [p.id, p]));
const JACOB = L1.center.id;
const LEAH = 'leah--gen-29-16';
const RACHEL = 'rachel--gen-29-6';
const P = {
  bg: '#faf7f0', field: '#f2ead8', card: '#fffdf8', edge: '#e6dcc4',
  ink: '#2c2a25', inkSoft: '#6b6455', gold: '#b98a2f', goldSoft: '#d9b36a',
  olive: '#6d7a4f', blue: '#1e3a63', violet: '#6b5b8e', red: '#a2493c', gray: '#8a8474',
};
const esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const T = (x, y, size, fill, anchor, content, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${extra}>${esc(content)}</text>`;
const rect = (x, y, w, h, stroke, fill = P.card, dash = '', sw = 1.5, rx = 12) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const marriageGlyph = (cx, cy, color = P.gold, fill = P.bg) =>
  `<g fill="${fill}" stroke="${color}" stroke-width="2"><circle cx="${cx - 6}" cy="${cy}" r="7"/><circle cx="${cx + 6}" cy="${cy}" r="7"/></g>`;

// ── Relations are the only authority for edges ──────────────────────────────
const spouse = new Map();
for (const r of relations) {
  if (r.kind !== 'spouse') continue;
  if (r.from === JACOB) spouse.set(r.to, r.evidence?.refsStatus ?? 'unknown');
  if (r.to === JACOB) spouse.set(r.from, r.evidence?.refsStatus ?? 'unknown');
}
const motherByChild = new Map();
for (const r of relations) {
  if (r.kind === 'parent' && r.role === 'mother') {
    motherByChild.set(r.to, { motherId: r.from, status: r.evidence?.refsStatus ?? 'unknown' });
  }
}
const motherStatus = son => {
  const rel = motherByChild.get(son.id);
  if (!rel) return { label: 'мать не записана', color: P.gray, relation: false };
  if (rel.status === 'editorially-reviewed') return { label: 'мать: проверено', color: P.olive, relation: true };
  return { label: 'мать: на проверке', color: P.gray, relation: true };
};
const spouseStatus = id => spouse.get(id) ?? 'missing';
const jacob = byId.get(JACOB);
const leah = byId.get(LEAH);
const rachel = byId.get(RACHEL);
const isDinahAbsent = !persons.some(p => /dinah/i.test(p.id) || p.names?.ru === 'Дина' || Object.values(p.names ?? {}).some(n => /dinah/i.test(String(n))));
const reviewedMotherCount = L1.sons.filter(s => motherByChild.get(s.id)?.status === 'editorially-reviewed').length;
const unrecordedMotherSons = L1.sons.filter(s => !motherByChild.has(s.id));
const unrecordedMotherCount = unrecordedMotherSons.length;
const labelOnlySons = L1.sons.filter(s => ['Валла', 'Зелфа'].includes(s.mother));
const hasServantPersonRecord = persons.some(p => /bilhah|zilpah/i.test(p.id) || Object.values(p.names ?? {}).some(n => /^(Валла|Вилпа|Вилфа|Зелфа|Зилпа|Зилфа|Bilhah|Zilpah)$/i.test(String(n))));

// Two certified groups derive from explicit relation edges. The final status bucket
// is NOT a mother group: it is built from the absence of a relation, not layout text.
const groupDefs = [
  {
    key: 'leah', title: 'Сыны Лии', motherId: LEAH, refs: 'Быт 29:32–35; 30:18–20', color: P.olive,
    sons: L1.sons.filter(s => motherByChild.get(s.id)?.motherId === LEAH),
    note: 'Лия → проверенные материнские рёбра',
  },
  {
    key: 'rachel', title: 'Сыны Рахили', motherId: RACHEL, refs: 'Быт 30:22–24; 35:18', color: P.blue,
    sons: L1.sons.filter(s => motherByChild.get(s.id)?.motherId === RACHEL),
    note: 'Рахиль → проверенные материнские рёбра',
  },
  {
    key: 'no-mother-edge', title: 'Без записи о матери', motherId: null, refs: '4 персона · связи матери нет', color: P.gray,
    sons: unrecordedMotherSons,
    note: 'статус данных, не группировка по родственной связи',
  },
];

// ── Candidate: evidence-bounded L1 family view ───────────────────────────────
function specimen() {
  const W = 2000, H = 1000;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect width="${W}" height="${H}" fill="${P.field}"/>`;
  s += T(W / 2, 34, 22, P.gold, 'middle', 'L1 · семья Иакова: подтверждённые материнские связи · кандидат REF09 (НЕ product delivery)', ' font-weight="bold"');

  // Two reviewed spouse edges; connectors are drawn behind actual person cards.
  const cy = 145, jacCx = 1000, jacR = 70, wifeW = 300, wifeH = 96;
  const leftCx = 450, rightCx = 1550;
  const jacLeft = jacCx - jacR, jacRight = jacCx + jacR;
  const leftRight = leftCx + wifeW / 2, rightLeft = rightCx - wifeW / 2;
  const leftMid = (leftRight + jacLeft) / 2, rightMid = (jacRight + rightLeft) / 2;
  const connector = (x1, x2) => `<line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${P.gold}" stroke-width="1.8"/>`;
  s += connector(leftRight, leftMid - 14) + connector(leftMid + 14, jacLeft);
  s += connector(jacRight, rightMid - 14) + connector(rightMid + 14, rightLeft);
  s += marriageGlyph(leftMid, cy, P.gold, P.field) + marriageGlyph(rightMid, cy, P.gold, P.field);

  const personCard = (cx, person, color, caption) => {
    const x = cx - wifeW / 2, y = cy - wifeH / 2;
    const name = person?.names?.ru ?? 'person record missing';
    const ref = person?.firstRef?.ru ?? person?.ref?.ru ?? person?.ref ?? 'refs not supplied';
    return rect(x, y, wifeW, wifeH, color, P.card, '', 1.8)
      + T(cx, y + 34, 18, P.ink, 'middle', name, ' font-weight="bold"')
      + T(cx, y + 57, 10.5, P.inkSoft, 'middle', caption)
      + T(cx, y + 77, 9.5, color, 'middle', `брачная связь: ${spouseStatus(person?.id) === 'editorially-reviewed' ? 'проверена' : 'не проверена'}`)
      + T(cx, y + 91, 8.5, P.gray, 'middle', ref);
  };
  s += personCard(leftCx, leah, P.olive, 'персона G09 · Лия');
  s += personCard(rightCx, rachel, P.blue, 'персона G09 · Рахиль');
  s += `<circle cx="${jacCx}" cy="${cy}" r="${jacR}" fill="${P.card}" stroke="${P.goldSoft}" stroke-width="2.4"/>`;
  s += T(jacCx, cy - 4, 21, P.ink, 'middle', jacob?.names?.ru ?? 'Иаков', ' font-weight="bold"');
  s += T(jacCx, cy + 20, 11, P.inkSoft, 'middle', 'Израиль · персона G09');
  s += T(jacCx, cy + 38, 8.5, P.gold, 'middle', 'брачные связи проверены');
  s += T(leftMid, 216, 9.5, P.gold, 'middle', 'Брак · связь проверена');
  s += T(rightMid, 216, 9.5, P.gold, 'middle', 'Брак · связь проверена');

  // Strong negative finding: source labels are not admissible people/edges/groups.
  s += rect(36, 245, 1928, 82, P.gray, '#f6f4f0', '7 5', 1.4, 10);
  s += T(58, 273, 13, P.ink, 'start', 'Ограничение REF09: визуальный эталон группирует по четырём матерям; данные G09 подтверждают только Лию (6) и Рахиль (2).');
  s += T(58, 298, 11, P.inkSoft, 'start', '4 сына остаются без записи о матери. Текстовые подписи layout «Валла» / «Зелфа» не превращены в персоны, связи или группы.');

  // Two edge-backed maternal groups + one data-status bucket (not a family group).
  const groupY = 360, groupH = 282, widths = [760, 560, 600], gap = 22;
  let gx = (W - widths.reduce((a, b) => a + b, 0) - gap * (widths.length - 1)) / 2;
  for (const [i, g] of groupDefs.entries()) {
    const w = widths[i];
    const isStatusBucket = g.key === 'no-mother-edge';
    s += rect(gx, groupY, w, groupH, g.color, P.card, isStatusBucket ? '7 5' : '', isStatusBucket ? 1.7 : 2.0);
    s += T(gx + w / 2, groupY + 36, 18, P.ink, 'middle', g.title, ' font-weight="bold"');
    s += T(gx + w / 2, groupY + 59, 10.5, P.inkSoft, 'middle', g.refs);
    const headerStatus = isStatusBucket
      ? `${g.sons.length} сына · материнские рёбра в relations.json отсутствуют`
      : `${g.sons.length} материнских связей · редакционная проверка пройдена`;
    s += T(gx + w / 2, groupY + 83, 9.5, isStatusBucket ? P.gray : P.olive, 'middle', headerStatus);

    const n = g.sons.length;
    const chipGap = n > 3 ? 8 : 16;
    const maxChipW = n >= 4 ? 132 : 154;
    const chipW = Math.min(maxChipW, (w - 48 - chipGap * Math.max(0, n - 1)) / n);
    const total = n * chipW + Math.max(0, n - 1) * chipGap;
    const startX = gx + (w - total) / 2;
    const chipY = groupY + 111, chipH = 88;
    for (const [k, son] of g.sons.entries()) {
      const cx = startX + k * (chipW + chipGap);
      const st = motherStatus(son);
      s += rect(cx, chipY, chipW, chipH, st.color, '#fffefa', '', 1.3, 9);
      s += T(cx + chipW / 2, chipY + 19, 9, P.gray, 'middle', `№ ${son.order}`);
      s += T(cx + chipW / 2, chipY + 42, 11.5, P.ink, 'middle', son.name, ' font-weight="bold"');
      s += T(cx + chipW / 2, chipY + 66, 7.8, st.color, 'middle', st.label);
    }
    s += T(gx + w / 2, groupY + 236, 9.5, isStatusBucket ? P.gray : P.olive, 'middle', g.note);
    s += T(gx + w / 2, groupY + 257, 8.5, P.gray, 'middle', isStatusBucket ? 'не распределены по матерям' : 'только реальные персоны и рёбра «мать»');
    gx += w + gap;
  }

  // Dinah is not rendered as a person: a gap marker is not an entity node.
  s += rect(38, 680, 590, 104, P.red, '#fff8f6', '7 5', 1.5, 10);
  s += T(58, 709, 15, P.red, 'start', 'ПРОБЕЛ ДАННЫХ · Дина (Быт 30:21)', ' font-weight="bold"');
  s += T(58, 735, 10, P.inkSoft, 'start', 'В REF09 — отдельная персона; в наборе G09 запись в persons.json отсутствует.');
  s += T(58, 758, 9.5, P.gray, 'start', 'Здесь только маркер пробела — никакой выдуманной карточки или материнского ребра.');
  s += T(680, 708, 12, P.ink, 'start', 'Честное сравнение с REF09');
  s += T(680, 733, 10.5, P.inkSoft, 'start', 'Показаны только реальные G09-персоны и связи; портретов и данных о путешествиях в срезе нет.');
  s += T(680, 758, 10.5, P.inkSoft, 'start', 'REF09 задаёт арт-дирекшн; это не копия полного поколения и не поставка в Product.');

  // Legend
  s += marriageGlyph(92, 831, P.gold, P.field);
  s += T(116, 836, 10.5, P.inkSoft, 'start', 'брачная связь (проверена)');
  s += rect(320, 818, 27, 25, P.olive, P.card, '', 1.7, 6);
  s += T(358, 836, 10.5, P.inkSoft, 'start', 'персона + проверенное материнское ребро');
  s += rect(630, 818, 27, 25, P.gray, P.card, '5 4', 1.7, 6);
  s += T(668, 836, 10.5, P.inkSoft, 'start', 'статус «мать не записана»');
  s += rect(990, 818, 27, 25, P.red, '#fff8f6', '5 4', 1.4, 6);
  s += T(1028, 836, 10.5, P.inkSoft, 'start', 'маркер пробела данных, не узел');

  s += T(36, 936, 9.5, P.gray, 'start', 'Источники: originals/{persons,relations}.json + layout-l1-tribes-12.json · арт-дирекшн: REF09 · прежнее состояние: радиальный L1, волна 4');
  s += T(36, 960, 9, P.gray, 'start', '#739/#737 независимо подтверждают: проверены 8 материнских рёбер; схема четырёх матерей пока не воспроизводима.');
  return s + '</svg>';
}

const viewInfo = svg => {
  const match = svg.match(/viewBox="([^"]+)"/);
  if (!match) throw new Error('SVG viewBox missing');
  const [x, y, w, h] = match[1].split(/[ ,]+/).map(Number);
  const inner = svg.replace(/^.*?<svg[^>]*>/s, '').replace(/<\/svg>\s*$/, '');
  return { x, y, w, h, inner };
};

// ── Three-object visual-reference loop: owner ref / pre-change / candidate ──
async function comparison(candidateSvg) {
  const baselineSvg = await readFile(path.join(OUT, 'slice-states-l1.svg'), 'utf8');
  const baseline = viewInfo(baselineSvg);
  const candidate = viewInfo(candidateSvg);
  const W = 4040, H = 1010, panelW = 1280, panelY = 100, panelH = 680;
  const xs = [40, 1400, 2760];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  s += T(W / 2, 42, 24, P.gold, 'middle', 'VISUAL REFERENCE LOOP · REF09 · owner intent → pre-change → candidate (lab only, NOT product delivery)', ' font-weight="bold"');
  const titles = [
    'A · ЭТАЛОН ВЛАДЕЛЬЦА — оригинал REF09 (открыт, не выведен из имени)',
    'B · ДО КАНДИДАТА — G09 L1, 12 сыновей радиально (волна 4)',
    'C · КАНДИДАТ — группы только по подтверждённым рёбрам',
  ];
  for (let i = 0; i < 3; i++) {
    s += T(xs[i], 82, 13, P.ink, 'start', titles[i], ' font-weight="bold"');
    s += `<rect x="${xs[i]}" y="${panelY}" width="${panelW}" height="${panelH}" fill="${i === 0 ? P.bg : P.field}" stroke="${P.edge}" stroke-width="2"/>`;
  }
  // REF09 original, relative to evidence/: ../reference/ref09-original.webp.
  s += `<image href="../reference/ref09-original.webp" x="${xs[0]}" y="${panelY}" width="${panelW}" height="${panelH}" preserveAspectRatio="xMidYMid meet"/>`;
  const fit = (v, x, y, w, h) => {
    const scale = Math.min(w / v.w, h / v.h);
    return `translate(${x + (w - v.w * scale) / 2 - v.x * scale} ${y + (h - v.h * scale) / 2 - v.y * scale}) scale(${scale})`;
  };
  s += `<g transform="${fit(baseline, xs[1], panelY, panelW, panelH)}">${baseline.inner}</g>`;
  s += `<g transform="${fit(candidate, xs[2], panelY, panelW, panelH)}">${candidate.inner}</g>`;
  s += T(xs[0] + 8, 798, 9.5, P.gray, 'start', 'Оригинал: reference/ref09-original.webp (SHA-256 в metrics-v5.json); resvg-js не декодирует webp.');

  const deltas = [
    'ДЕЛЬТА: REF09 показывает 4 материнские коробки; текущие данные допускают только 2 группы (8/12: Лия + Рахиль).',
    'СИЛЬНЫЙ ОТРИЦАТЕЛЬНЫЙ РЕЗУЛЬТАТ: Дан, Неффалим, Гад, Асир остаются в статус-блоке «Без записи о матери»; строки layout «Валла»/«Зелфа» не становятся связями или группами.',
    'ПРОБЕЛ ДАННЫХ: REF09 показывает Дину (Быт 30:21); запись персоны отсутствует — кандидат отмечает пробел, не создаёт узел.',
    'ПРЕДЕЛ ЦИКЛА: оригинал, прежний радиал и кандидат сопоставлены; Product-инкремента, проверки в браузере и вердикта владельца нет — шаги 3/5/7 остаются HOLD.',
  ];
  let y = 838;
  for (const line of deltas) { s += T(40, y, 11.5, line.startsWith('ДЕЛЬТА') ? P.olive : P.inkSoft, 'start', line); y += 34; }
  return s + '</svg>';
}

// ── Build + invariant checks ────────────────────────────────────────────────
const svg = specimen();
const comparisonSvg = await comparison(svg);
await writeFile(path.join(OUT, 'specimen-l1-ref09.svg'), svg);
await writeFile(path.join(OUT, 'comparison-ref09.svg'), comparisonSvg);

const gaps = [
  'ДЕЛЬТА: 12 сыновей показаны как 2 группы по подтверждённым материнским рёбрам (Лия 6 / Рахиль 2) + 4 без записи о матери.',
  'СИЛЬНЫЙ ОТРИЦАТЕЛЬНЫЙ РЕЗУЛЬТАТ: схема REF09 по четырём матерям пока не воспроизводима. Четыре сына остаются без распределения; текстовые метки layout «Валла»/«Зелфа» не превращаются в персон, связи или группы.',
  'ПОДТВЕРЖДЕНО: 8 материнских связей имеют статус editorially-reviewed; 4 материнских связи отсутствуют; 2 брачные связи Иаков↔Лия/Рахиль проверены. Сверка коллег: #739/#737.',
  'ПРОБЕЛ ДАННЫХ: REF09 показывает Дину (Быт 30:21), но в curated-наборе нет записи персоны; кандидат использует маркер, а не вымышленный узел.',
  'ОГРАНИЧЕНИЕ: нет карточек служанок/персон, выведенных по догадке рёбер, портретов и карты странствий; полный состав REF09 вне среза. Кандидат лабораторный, не Product delivery.',
  'VISUAL LOOP: оригинал REF09, прежний радиал и кандидат сопоставлены. Product-инкремент, браузерная проверка и вердикт владельца остаются HOLD.',
].join('\n') + '\n';
await writeFile(path.join(OUT, 'comparison-ref09-gaps.txt'), gaps);

const groupCounts = Object.fromEntries(groupDefs.map(g => [g.key, g.sons.length]));
const metrics = {
  wave: 5,
  reference: { file: 'reference/ref09-original.webp', bytes: ref09Bytes.byteLength, sha256: ref09Sha256 },
  visualReferenceLoop: ['owner-intent/ref09-original', 'pre-change/evidence/slice-states-l1.svg', 'candidate/evidence/specimen-l1-ref09.svg'],
  groupsByEvidence: groupCounts,
  layoutTextMotherLabels: { Vallah: labelOnlySons.filter(s => s.mother === 'Валла').length, Zilpah: labelOnlySons.filter(s => s.mother === 'Зелфа').length },
  reviewedMotherEdgesFor12Sons: reviewedMotherCount,
  unrecordedMotherEdgesFor12Sons: unrecordedMotherCount,
  reviewedSpouseEdges: [LEAH, RACHEL].filter(id => spouseStatus(id) === 'editorially-reviewed').length,
  layoutTextOnlyLabelsNotUsedForGrouping: true,
  inventedPersonCards: 0,
  inventedMotherEdges: 0,
  dinahPersonAbsent: isDinahAbsent,
  nodeBudget: { specimen: (svg.match(/<[a-z]/g) ?? []).length, comparison: (comparisonSvg.match(/<[a-z]/g) ?? []).length, limit: 10000 },
};
await writeFile(path.join(OUT, 'metrics-v5.json'), JSON.stringify(metrics, null, 1) + '\n');

const failures = [];
if (L1.sons.length !== 12) failures.push(`sons=${L1.sons.length}`);
if (new Set(L1.sons.map(s => s.id)).size !== 12 || L1.sons.some(s => !byId.has(s.id))) failures.push('son-person-coverage');
if (groupCounts.leah !== 6 || groupCounts.rachel !== 2 || groupCounts['no-mother-edge'] !== 4) failures.push('evidence-groups');
if (groupDefs[2].sons.some(s => motherByChild.has(s.id))) failures.push('unrecorded-bucket-has-mother-edge');
if (reviewedMotherCount !== 8 || unrecordedMotherCount !== 4) failures.push(`mother-edge-counts=${reviewedMotherCount}/${unrecordedMotherCount}`);
if (spouseStatus(LEAH) !== 'editorially-reviewed' || spouseStatus(RACHEL) !== 'editorially-reviewed') failures.push('spouse-edges');
if (labelOnlySons.length !== 4) failures.push(`layout-text-label-count=${labelOnlySons.length}`);
if (hasServantPersonRecord) failures.push('unexpected-servant-person-record');
if (ref09Sha256 !== REF09_EXPECTED_SHA256 || ref09Bytes.byteLength !== 100518) failures.push('ref09-identity');
if (relations.some(r => r.kind === 'parent' && r.role === 'mother' && ['dan--gen-30-6', 'naphtali--gen-30-8', 'gad--gen-30-11', 'asher--gen-30-13'].includes(r.to))) failures.push('unexpected-servant-mother-edge');
if (groupDefs.some(g => /Валл|Зелф|Вилп|Зилп/.test(g.title))) failures.push('text-only-mother-label-became-group');
if (!isDinahAbsent) failures.push('dinah-presence-check');
if (!svg.includes('мать не записана') || !svg.includes('Без записи о матери')) failures.push('honest-labels');
if (metrics.nodeBudget.specimen >= metrics.nodeBudget.limit) failures.push('specimen-budget');
console.log('[ref09] groups:', JSON.stringify(groupCounts), '· mother edges:', `${reviewedMotherCount} reviewed / ${unrecordedMotherCount} absent`);
console.log('[ref09] spouse edges:', metrics.reviewedSpouseEdges, 'reviewed · Dinah absent:', isDinahAbsent, '· invented people/edges: 0/0');
console.log('[ref09] SVG budgets:', JSON.stringify(metrics.nodeBudget));
if (failures.length) { console.error('[ref09] FAIL:', failures.join(', ')); process.exit(1); }
console.log('[ref09] ALL EXPECTATIONS PASS');
