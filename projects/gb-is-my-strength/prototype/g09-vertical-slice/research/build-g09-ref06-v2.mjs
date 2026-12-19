#!/usr/bin/env node
/**
 * build-g09-ref06-v2.mjs — волна 3 Prototype Lab «g09-vertical-slice» (arena-bf3d809e).
 *
 * VISUAL REFERENCE LOOP по решению владельца (2026-12-10, issue #2520):
 *   Reference baseline — REF06 (12 колен, радиальный вид), оригинал в reference/.
 *   Gap statement/delta — research/REPORT-wave3.md.
 *   Increment (лабораторный кандидат для G09-writer'а, НЕ product delivery):
 *     - медальон-кольцо центра, эмблемы установленной семантики (RECOVER icons.mjs),
 *     - боковые панели-линии по REF06 (Священническая → Левитские роды; Мессианская цепь),
 *     - честный маркер «мать не записана» для сыновей без сертифицированной матери
 *       (по #741 Gold-2 / Tores–Barillot mating-unit: никаких ложных рёбер),
 *     - L2 карточка персоны (Иуда) с evidence-статусами,
 *     - мини-карта настоящего графа (L0 thumbnail + viewport-прямоугольник),
 *     - сравнительный лист candidate|REF06 и flow-лист пути L0→L1→L2→возврат.
 *
 * Выход: evidence/{specimen-l1-v2,specimen-l2-person,specimen-minimap-flow,
 *        comparison-ref06}.svg + metrics-v2.json. Exit != 0 при нарушении ожиданий.
 * Zero-dep. Данные — originals/ (provenance/SOURCES.md).
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const ORIG = path.join(ROOT, 'originals');
const OUT = path.join(ROOT, 'evidence');
const j = async f => JSON.parse(await readFile(path.join(ORIG, f), 'utf8'));

const persons = await j('persons.json');
const relations = await j('relations.json');
const L0 = await j('layout-l0.json');
const L1T = await j('layout-l1-tribes-12.json');
const byId = new Map(persons.map(p => [p.id, p]));

const P = { bg: '#faf7f0', field: '#f2ead8', card: '#fffdf8', edge: '#e6dcc4', ink: '#2c2a25', inkSoft: '#6b6455', gold: '#b98a2f', goldSoft: '#d9b36a', olive: '#6d7a4f', blue: '#1e3a63', blueSoft: '#8fb0cf', violet: '#6b5b8e', red: '#a2493c', gray: '#8a8474' };

// Эмблемы RECOVER из scripts/genealogy-build/lib/icons.mjs (Product 850a1ca48…;
// тонкая золотая линия, система 0 0 24 24, currentColor). Только установленная
// семантика: лев Иуды, менора Левия, корона первенца, древо Иосифа.
const ICONS = {
  lion: '<path d="M16.62 10.09 Q19 12 16.62 13.91 Q16.95 16.95 13.91 16.62 Q12 19 10.09 16.62 Q7.05 16.95 7.38 13.91 Q5 12 7.38 10.09 Q7.05 7.05 10.09 7.38 Q12 5 13.91 7.38 Q16.95 7.05 16.62 10.09 Z"/><circle cx="12" cy="12.3" r="3.5"/><circle cx="10.7" cy="11.7" r=".55" fill="currentColor" stroke="none"/><circle cx="13.3" cy="11.7" r=".55" fill="currentColor" stroke="none"/>',
  menorah: '<path d="M12 16.5V7"/><path d="M12 12.4c0-2.1-1-3.4-2.9-3.4M9.1 9V7"/><path d="M12 13.1c0-2.9-1.8-4.6-4.4-4.6M7.6 8.5V7"/><path d="M12 13.8c0-3.7-2.6-5.8-5.9-5.8M6.1 8V7"/><path d="M12 12.4c0-2.1 1-3.4 2.9-3.4M14.9 9V7"/><path d="M12 13.1c0-2.9 1.8-4.6 4.4-4.6M16.4 8.5V7"/><path d="M12 13.8c0-3.7 2.6-5.8 5.9-5.8M17.9 8V7"/><path d="M9.5 16.5h5M10.7 18.6h2.6M12 16.5v2.1"/>',
  crown: '<path d="M4 16.5 3 7l5 4 4-6.5 4 6.5 5-4-1 9.5z"/><path d="M4 16.5h16"/>',
  tree: '<path d="M12 21v-6.4"/><path d="M9.2 15c-2.3 0-4-1.6-4-3.7 0-1.4.8-2.6 2-3.2-.1-.3-.1-.5-.1-.8 0-1.9 1.5-3.4 3.4-3.4 1.2 0 2.3.6 2.9 1.6.5-.3 1.1-.5 1.7-.5 1.9 0 3.4 1.5 3.4 3.4 0 .3 0 .5-.1.8 1.1.5 1.9 1.7 1.9 3.1 0 2.1-1.7 3.7-4 3.7z"/><path d="M12 15.2 9.9 13M12 12.6l2-2"/>',
};
const EMBLEM = { 'judah--gen-29-35': 'lion', 'levi--gen-29-34': 'menorah', 'reuben--gen-29-32': 'crown', 'joseph--gen-30-24': 'tree' };

const T = (x, y, size, fill, anchor, content, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor || 'start'}"${extra}>${content}</text>`;
const card = (x, y, w, h, stroke, dash) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${P.card}" stroke="${stroke}" stroke-width="1.4"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const emblem = (id, cx, cy, r, color) => {
  const ic = ICONS[id];
  if (!ic) return '';
  return `<g transform="translate(${cx - r} ${cy - r}) scale(${(2 * r) / 24})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" color="${color}">${ic}</g>`;
};

// ── L1 v2: радиал Иакова (геометрия KEEP) + fidelity-слои REF06 ─────────────
function l1v2Inner(cx, cy, opts = {}) {
  const showContext = opts.context !== false;
  let s = '';
  if (showContext) {
    s += '<g opacity="0.25">';
    for (const n of L0.nodes) {
      if (n.id === L1T.center.id) continue;
      s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="none" stroke="${P.gray}" stroke-width="1"/>`;
    }
    s += '</g>';
  }
  // статусные радиальные связи
  s += '<g fill="none">';
  for (const son of L1T.sons) {
    const rel = relations.find(r => r.from === L1T.center.id && r.to === son.id && r.role === 'father');
    const reviewed = rel?.evidence.refsStatus === 'editorially-reviewed';
    s += `<line x1="${cx}" y1="${cy}" x2="${cx + son.cx}" y2="${cy + son.cy}" stroke="${reviewed ? P.gold : P.gray}" stroke-width="${reviewed ? 2.6 : 1.5}"${reviewed ? '' : ' stroke-dasharray="6 5"'}/>`;
  }
  s += '</g>';
  // медальон-кольцо центра (REF06: доминирующий центр)
  s += `<circle cx="${cx}" cy="${cy}" r="104" fill="${P.card}" stroke="${P.goldSoft}" stroke-width="2.4"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="${P.gold}" stroke-width="1" stroke-dasharray="3 5" opacity="0.8"/>`;
  s += T(cx, cy - 12, 27, P.ink, 'middle', 'Иаков', ' font-weight="bold"');
  s += T(cx, cy + 16, 13, P.inkSoft, 'middle', 'Израиль');
  s += T(cx, cy + 38, 10, P.gold, 'middle', 'позиция хребта сохранена');
  // сыновья
  for (const son of L1T.sons) {
    const sx = cx + son.cx, sy = cy + son.cy, w = 172, h = 64;
    const relM = relations.find(r => r.to === son.id && r.role === 'mother');
    const certified = relM?.evidence.refsStatus === 'editorially-reviewed';
    const stroke = son.messianic ? P.red : (son.priestly ? P.blue : P.olive);
    s += card(sx - w / 2, sy - h / 2, w, h, stroke);
    const em = EMBLEM[son.id];
    if (em) s += emblem(em, sx - w / 2 + 22, sy, 15, stroke);
    const tx = em ? sx - w / 2 + 44 : sx;
    const anchor = em ? 'start' : 'middle';
    s += T(tx, sy - 8, 14.5, P.ink, anchor, `${son.order}. ${son.name}`, ' font-weight="bold"');
    s += T(tx, sy + 13, 10, P.inkSoft, anchor, son.ref);
    if (son.messianic) s += T(sx, sy - h / 2 - 8, 10, P.red, 'middle', 'мессианская линия');
    if (son.priestly) s += T(sx, sy - h / 2 - 8, 10, P.blue, 'middle', 'священство');
    if (son.order === 1) s += T(sx + w / 2 - 8, sy - h / 2 + 14, 9, P.gold, 'end', 'первенец');
    // честный статус матери (#741 Gold-2: «мать не записана», не ложное ребро)
    if (certified) {
      s += T(sx, sy + h / 2 + 13, 9, P.olive, 'middle', `мать: ${son.mother} · связь reviewed`);
      if (son.motherRef) s += T(sx, sy + h / 2 + 25, 8.5, P.gray, 'middle', son.motherRef);
    } else {
      s += T(sx, sy + h / 2 + 13, 9, P.violet, 'middle', 'мать не записана в связях ⚠', ' font-style="italic"');
      if (son.mother) s += T(sx, sy + h / 2 + 25, 8.5, P.gray, 'middle', `Писание: ${son.mother} · ${son.motherRef ?? ''} · текст, не ребро`);
    }
  }
  // боковые панели-линии (REF06) — текстовый слой с точными стихами, не рёбра
  // Священническая линия (к Левию)
  const levi = L1T.sons.find(x => x.id.startsWith('levi'));
  const lpx = cx + levi.cx + 190, lpy = cy + levi.cy - 96;
  s += card(lpx, lpy, 330, 118, P.blueSoft, '5 4');
  s += T(lpx + 12, lpy + 22, 12.5, P.blue, 'start', 'Священническая линия', ' font-weight="bold"');
  s += T(lpx + 12, lpy + 42, 10, P.inkSoft, 'start', 'Левий отделён для служения (Числ 3:5–10)');
  s += T(lpx + 12, lpy + 62, 10, P.inkSoft, 'start', 'Левитские роды: Гирсониты · Каафиты · Мерариты');
  s += T(lpx + 12, lpy + 82, 10, P.inkSoft, 'start', '(Исх 6:16–19 · Числ 3:17–20) — текстовый слой');
  s += T(lpx + 12, lpy + 102, 9.5, P.gray, 'start', 'к панели, не к персоне — как на REF06');
  // Мессианская цепь (к Иуде)
  const judah = L1T.sons.find(x => x.id.startsWith('judah'));
  const jpx = cx + judah.cx + 190, jpy = cy + judah.cy - 60;
  s += card(jpx, jpy, 330, 132, P.red, '5 4');
  s += T(jpx + 12, jpy + 22, 12.5, P.red, 'start', 'Мессианская линия', ' font-weight="bold"');
  s += T(jpx + 12, jpy + 42, 10, P.inkSoft, 'start', 'Через Иуду произойдёт Мессия (Быт 49:10; Лк 3:33)');
  s += T(jpx + 12, jpy + 62, 10, P.ink, 'start', 'Фарес → Есром → Арам → Аминадв → Наассон → Салмон…');
  s += T(jpx + 12, jpy + 82, 10, P.inkSoft, 'start', '…→ Давид → … → Иосиф → Иисус Христос (Мф 1:3–16)');
  s += T(jpx + 12, jpy + 102, 9.5, P.gray, 'start', 'цепь — Писание (Мф 1); пунктир = пропуски поколений');
  s += T(jpx + 12, jpy + 122, 9.5, P.gray, 'start', 'интерпретация «через Марию и Илию» — помечается отдельно (G03)');
  return s;
}

// ── L2 карточка персоны (Иуда) ──────────────────────────────────────────────
function l2Inner(px, py, personId) {
  const p = byId.get(personId);
  const rels = relations.filter(r => r.from === personId || r.to === personId);
  const w = 560;
  const rowH = 22;
  const h = 216 + Math.min(rels.length, 8) * rowH;
  let s = card(px, py, w, h, P.gold);
  s += T(px + 24, py + 40, 24, P.ink, 'start', p.names.ru, ' font-weight="bold"');
  s += T(px + 24, py + 64, 12, P.inkSoft, 'start', `${p.role === 'patriarch' ? 'Патриарх' : p.role} · ${p.lineage === 'messianic' ? 'мессианская линия' : p.lineage}`);
  s += T(px + 24, py + 88, 11, P.gold, 'start', `${p.firstRef?.ru ?? ''} · ${p.ref}`);
  if (p.names.he) s += T(px + w - 24, py + 40, 18, P.inkSoft, 'end', p.names.he);
  s += T(px + 24, py + 116, 11, P.ink, 'start', (p.significance ?? '').slice(0, 92));
  s += T(px + 24, py + 134, 11, P.ink, 'start', (p.significance ?? '').slice(92, 184));
  const mt = p.chronology?.mt;
  if (mt) s += T(px + 24, py + 158, 10.5, P.inkSoft, 'start', `MT: рождение AM ${mt.birthAM ?? '—'} · отцовство в ${mt.ageAtSon ?? '—'} · lifespan ${mt.lifespan ?? '—'}`);
  s += T(px + 24, py + 178, 10.5, P.gray, 'start', 'Связи и evidence (статус):');
  let ry = py + 198;
  for (const r of rels.slice(0, 8)) {
    const other = byId.get(r.from === personId ? r.to : r.from);
    const dir = r.from === personId ? '→' : '←';
    const st = r.evidence.refsStatus === 'editorially-reviewed' ? 'reviewed' : 'pending';
    s += T(px + 24, ry, 10, P.inkSoft, 'start', `${dir} ${other?.names.ru ?? r.to} · ${r.role}`);
    s += T(px + w - 24, ry, 10, st === 'reviewed' ? P.gold : P.gray, 'end', st);
    ry += rowH;
  }
  s += T(px + 24, py + h - 16, 9.5, P.gray, 'start', 'возврат к предыдущему виду с сохранением контекста (Δ=0, метрика metrics.json)');
  return { svg: s, w, h };
}

// ── сборка специменов ───────────────────────────────────────────────────────
const jacob = L0.nodes.find(n => n.id === L1T.center.id);
const JCX = jacob.x + jacob.w / 2, JCY = jacob.y + jacob.h / 2;

// specimen-l1-v2
{
  const minX = JCX - 700, minY = JCY - 560, maxX = JCX + 1300, maxY = JCY + 640;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" fill="${P.field}"/>`;
  s += T((minX + maxX) / 2, minY + 40, 25, P.gold, 'middle', 'L1 — семья Иакова · проход к REF06 (кандидат волны 3)', ' font-weight="bold"');
  s += l1v2Inner(JCX, JCY);
  s += '</svg>';
  await writeFile(path.join(OUT, 'specimen-l1-v2.svg'), s);
}

// specimen-l2-person
{
  const w = 760, h = 620;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect width="${w}" height="${h}" fill="${P.field}"/>`;
  s += T(w / 2, 36, 22, P.gold, 'middle', 'L2 — карточка персоны с evidence (кандидат)', ' font-weight="bold"');
  s += l2Inner(60, 60, 'judah--gen-29-35').svg;
  s += '</svg>';
  await writeFile(path.join(OUT, 'specimen-l2-person.svg'), s);
}

// specimen-minimap-flow — мини-карта настоящего графа + 4 шага пути
{
  const W = 1900, H = 980;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  s += T(W / 2, 40, 22, P.gold, 'middle', 'Путь G09: L0 → раскрытие Иакова → персона → возврат (Δ=0)', ' font-weight="bold"');

  // панель 1 — L0 (масштабированный оригинал сцены с веерами)
  {
    const x0 = 30, y0 = 70, sc = 0.32;
    const l0minX = -760, l0minY = -80;
    const tx = x0 + (1160 - 2260 * sc) / 2 + 760 * sc, ty = y0 + 30 + (840 - 1688 * sc) / 2 + 80 * sc;
    s += `<rect x="${x0}" y="${y0}" width="1160" height="880" fill="${P.field}" stroke="${P.edge}"/>`;
    s += T(x0 + 16, y0 + 28, 15, P.ink, 'start', '1 · L0 обзор (реальные веера, двойные счётчики)', ' font-weight="bold"');
    s += `<g transform="translate(${tx} ${ty}) scale(${sc})">`;
    // сжатая L0-сцена: хребет + кластеры + веера-точки
    for (const n of L0.nodes) {
      if (n.kind === 'spine') s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${P.card}" stroke="${P.gold}" stroke-width="6"/>`;
      else s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${P.card}" stroke="${n.side === 'left' ? P.olive : P.blue}" stroke-width="6"/>`;
    }
    s += '</g>';
    // viewport-прямоугольник мини-карты — область Иакова
    const vx = tx + (JCX - 420) * sc, vy = ty + (JCY - 360) * sc;
    s += `<rect x="${vx}" y="${vy}" width="${840 * sc}" height="${720 * sc}" fill="none" stroke="${P.red}" stroke-width="3"/>`;
    s += T(x0 + 16, y0 + 862, 11, P.red, 'start', 'красный прямоугольник = текущая область L1-раскрытия (мини-карта настоящего графа)');
  }

  // панель 2 — L1 радиал
  {
    const x0 = 1220, y0 = 70;
    s += `<rect x="${x0}" y="${y0}" width="650" height="420" fill="${P.field}" stroke="${P.edge}"/>`;
    s += T(x0 + 16, y0 + 28, 15, P.ink, 'start', '2 · L1 раскрытие на месте', ' font-weight="bold"');
    const sc = 0.30;
    s += `<g transform="translate(${x0 + 325 - JCX * sc} ${y0 + 250 - JCY * sc}) scale(${sc})">`;
    s += l1v2Inner(JCX, JCY, { context: false });
    s += '</g>';
  }

  // панель 3 — L2 карточка
  {
    const x0 = 1220, y0 = 510;
    s += `<rect x="${x0}" y="${y0}" width="650" height="440" fill="${P.field}" stroke="${P.edge}"/>`;
    s += T(x0 + 16, y0 + 28, 15, P.ink, 'start', '3 · L2 персона + evidence → возврат Δ=0', ' font-weight="bold"');
    const l2 = l2Inner(x0 + 45, y0 + 46, 'judah--gen-29-35');
    s += `<g transform="translate(${x0 + 45},${y0 + 46}) scale(${Math.min(560 / 560, 380 / l2.h)})">`;
    s += l2Inner(0, 0, 'judah--gen-29-35').svg;
    s += '</g>';
    s += T(x0 + 16, y0 + 422, 11, P.gold, 'start', '4 · возврат к L0: позиции 143 узлов не изменены (metrics.json Δ=0)');
  }
  s += '</svg>';
  await writeFile(path.join(OUT, 'specimen-minimap-flow.svg'), s);
}

// comparison-ref06 — сравнительный лист (формат владельца: тот же масштаб/область)
{
  const W = 3320, H = 1140;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  s += T(W / 2, 44, 26, P.gold, 'middle', 'VISUAL REFERENCE LOOP · REF06 ⟷ кандидат волны 3 (лабораторный, НЕ product delivery)', ' font-weight="bold"');
  // левая панель — оригинал REF06
  s += T(40, 84, 17, P.ink, 'start', 'A · ОРИГИНАЛ REF06 (reference/ref06-original.webp, blob d39cacb9…)', ' font-weight="bold"');
  s += `<image href="reference/ref06-original.webp" x="40" y="100" width="1500" height="835"/>`;
  s += `<rect x="40" y="100" width="1500" height="835" fill="none" stroke="${P.edge}" stroke-width="2"/>`;
  s += T(44, 926, 11, P.gray, 'start', 'оригинал webp отображается при открытии SVG в браузере; resvg-js webp не декодирует — при растеризации панель A остаётся пустой');
  // правая панель — кандидат (тот же масштаб области)
  s += T(1700, 84, 17, P.ink, 'start', 'B · КАНДИДАТ g09-vertical-slice v2 (сцена 848×1200 → вписана в тот же кадр)', ' font-weight="bold"');
  s += `<rect x="1700" y="100" width="1500" height="835" fill="${P.field}" stroke="${P.edge}" stroke-width="2"/>`;
  const sc = 835 / 1200;
  s += `<g transform="translate(${1700 + 750 - JCX * sc} ${100 + 40 - (JCY - 560) * sc}) scale(${sc})">`;
  s += l1v2Inner(JCX, JCY, { context: false });
  s += '</g>';
  // gap-выноски между панелями
  const gaps = [
    'GAP 1 · эмблемы: у кандидата 4 установленные (лев/менора/корона/древо) из 12 — остальные решает дизайнер (RECOVER-инвентарь 17 глифов готов)',
    'GAP 2 · иллюстрированный медальон Иакова: у кандидата кольцо-контур без портрета — иллюстрации по решению владельца, заглушки-аватары запрещены',
    'GAP 3 · плотность/воздух: композиция кандидата плотнее REF06; поля и типографская иерархия — на доводку writer’ом',
    'GAP 4 · правая «Карта расселения» REF06 — мини-карта настоящего графа реализована отдельно (specimen-minimap-flow), связка с картографией колен — будущая волна',
    'ЗАКРЫТО · радиальная геометрия, номера рождения, стихи узлов, статусы связей reviewed/pending, честные матери («мать не записана»), панели-линии Священническая/Мессианская',
  ];
  let gy = 968;
  for (const g of gaps) {
    s += T(40, gy, 12.5, g.startsWith('ЗАКРЫТО') ? P.olive : P.inkSoft, 'start', g);
    gy += 32;
  }
  s += '</svg>';
  await writeFile(path.join(OUT, 'comparison-ref06.svg'), s);
  // gap-текст отдельно (в кадр не влезает читаемо)
  await writeFile(path.join(OUT, 'comparison-ref06-gaps.txt'), gaps.join('\n') + '\n');
}

// ── метрики v2 ──────────────────────────────────────────────────────────────
const countEl = s => (s.match(/<[a-z]/g) ?? []).length;
const metrics2 = {
  wave: 3,
  reference: { file: 'reference/ref06-original.webp', sha256: '837d8a8cb28558d890b9edc9dc6801d3ff2d553259a94db7df43338c699dde5d', blob: 'd39cacb9a738d… (Product 850a1ca48…)' },
  l1v2: {
    emblemsUsed: Object.keys(EMBLEM).length,
    emblemsAllowedSemantics: ['lion=Иуда', 'menorah=Левий', 'crown=первенец Рувим', 'tree=Иосиф'],
    unrecordedMotherMarkers: L1T.sons.filter(s => !relations.find(r => r.to === s.id && r.role === 'mother')).length,
    sidePanels: ['Священническая линия + Левитские роды (текстовый слой)', 'Мессианская цепь Мф 1:3–16 (текстовый слой)'],
  },
  l2: { person: 'judah--gen-29-35', relationsShown: Math.min(relations.filter(r => r.from === 'judah--gen-29-35' || r.to === 'judah--gen-29-35').length, 8) },
  minimap: { kind: 'L0 thumbnail + viewport rect (настоящий граф, не декорация)' },
  budget: {},
};
{
  const f = await readFile(path.join(OUT, 'specimen-l1-v2.svg'), 'utf8');
  const f2 = await readFile(path.join(OUT, 'specimen-l2-person.svg'), 'utf8');
  const f3 = await readFile(path.join(OUT, 'specimen-minimap-flow.svg'), 'utf8');
  const f4 = await readFile(path.join(OUT, 'comparison-ref06.svg'), 'utf8');
  metrics2.budget = { l1v2: countEl(f), l2: countEl(f2), flow: countEl(f3), comparison: countEl(f4), limit: 10000 };
}
await writeFile(path.join(OUT, 'metrics-v2.json'), JSON.stringify(metrics2, null, 1) + '\n');

const failures = [];
if (metrics2.l1v2.unrecordedMotherMarkers !== 4) failures.push('unrecordedMotherMarkers!=4');
if (metrics2.budget.l1v2 >= 10000 || metrics2.budget.flow >= 10000) failures.push('budget');
if (Object.keys(EMBLEM).length !== 4) failures.push('emblems');
console.log('[ref06-v2] emblems:', metrics2.l1v2.emblemsUsed, 'unrecorded-mother markers:', metrics2.l1v2.unrecordedMotherMarkers, 'L2 rels:', metrics2.l2.relationsShown);
console.log('[ref06-v2] budget:', JSON.stringify(metrics2.budget));
if (failures.length) { console.error('[ref06-v2] FAIL:', failures.join(', ')); process.exit(1); }
console.log('[ref06-v2] ALL EXPECTATIONS PASS');
