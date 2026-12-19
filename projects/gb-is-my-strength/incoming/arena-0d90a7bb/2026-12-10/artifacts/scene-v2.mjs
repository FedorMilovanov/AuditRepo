/**
 * scene-v2.mjs — wave 5 prototype, second iteration + negative control.
 * arena-0d90a7bb.
 *
 * variant=candidate : authorised scene (Валла/Зелфа admitted, RU names signed)
 * variant=shipped   : the SAME scene built from shipped certified data only
 *                     (154 persons, no admission) -> the two groups whose mother
 *                     is excluded hang from nothing. That is the product defect,
 *                     rendered instead of argued.
 *
 * Reference: docs/design-references/selected/01_genealogy_references/
 *            09_genealogiya-semi-avraama.webp (owner's original intent, "A").
 */
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const P = process.argv[2] || '/tmp/gb4';
const OUT = process.argv[3] || '.';
const VARIANT = process.argv[4] || 'candidate';
const ADMIT = VARIANT === 'candidate';

const v1 = JSON.parse(fs.readFileSync(`${P}/data/genealogy/genealogy.json`, 'utf8'));
const v1ById = Object.fromEntries(v1.persons.map(p => [p.id, p]));

const W = 1500, H = 844;
const C = {
  bg: '#faf6ee', ink: '#3b3228', muted: '#7a6a55', gold: '#b8912f', goldSoft: '#e8d5a0',
  line: '#c9b48f', card: '#fffdf8', cardLine: '#d9c8a8', group: '#fdf6e6', groupLine: '#d9b96b',
  female: '#a0607a', male: '#8a6d4a',
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ── Scene ───────────────────────────────────────────────────────────────────
const CARD_W = 196, CARD_H = 104;
const GRP_H = 104;
const JACOB_W = 236, JACOB_H = 96;

const groups = [
  { id: 'sons-leah',   title: 'Сыны Лии',    mother: 'leah',   names: ['Рувим','Симеон','Левий','Иуда','Иссахар','Завулон'] },
  { id: 'sons-rachel', title: 'Сыны Рахили', mother: 'rachel', names: ['Иосиф','Вениамин'] },
  { id: 'sons-bilhah', title: 'Сыны Валлы',  mother: 'bilhah', names: ['Дан','Неффалим'] },
  { id: 'sons-zilpah', title: 'Сыны Зелфы',  mother: 'zilpah', names: ['Гад','Асир'] },
];
const wives = [
  { id: 'leah',   title: 'Лия',    sub: 'Первая жена Иакова', ref: 'Быт 29:16–30; 35', when: 'ок. 1990–1840 до н.э.' },
  { id: 'rachel', title: 'Рахиль', sub: 'Любимая жена Иакова', ref: 'Быт 29:18; 30:1–24', when: 'ок. 1990–1850 до н.э.' },
  { id: 'bilhah', title: 'Валла',  sub: 'Служанка Рахили',     ref: 'Быт 30:3–8; 35',     when: 'ок. ?—?', admitted: true },
  { id: 'zilpah', title: 'Зелфа',  sub: 'Служанка Лии',        ref: 'Быт 30:9–13; 46:15', when: 'ок. ?—?', admitted: true },
];

// Rows chosen to fill 844 the way ref09 does: tight rhythm, no dead valleys.
const ROW = { jacob: 96, wives: 252, groups: 462, dinah: 588 };
const nodes = [];
const edges = [];

const jx = W / 2 - JACOB_W / 2;
nodes.push({ id: 'israel', kind: 'card', x: jx, y: ROW.jacob, w: JACOB_W, h: JACOB_H,
  title: 'Иаков (Израиль)', sub: 'Патриарх, отец 12 колен', star: true,
  meta: 'Быт 25:19–36; 46–49' });

// One column grid for the whole scene: a mother card is centred over HER group
// (this is what reference 09 does, and it removes the v1 defect where a 336-wide
// group box at 220 pitch was overdrawn by its right neighbour, hiding 2 of the
// 6 "Сыны Лии" pills).
// The reference reserves a right-hand rail (map + «Быстрые ссылки»); the scene
// area therefore ends before it. Proving the rail is part of A's macro structure.
const RAIL = 268, MARGIN = 56, COLGAP = 16;
const SCENE_W = W - RAIL;
const COLW = Math.floor((SCENE_W - MARGIN * 1.4 - COLGAP * 3) / 4);
const colCentre = i => MARGIN * 0.7 + COLW / 2 + i * (COLW + COLGAP);
const wifePos = {};
wives.forEach((w, i) => {
  const present = ADMIT || !w.admitted;
  const x = colCentre(i) - CARD_W / 2;
  wifePos[w.id] = { x, y: ROW.wives, present };
  if (!present) return;
  nodes.push({ ...w, kind: 'card', x, y: ROW.wives, w: CARD_W, h: CARD_H });
  edges.push({ from: 'israel', to: w.id, kind: 'spouse' });
});

groups.forEach((g, i) => {
  const mp = wifePos[g.mother];
  const gx = colCentre(i) - COLW / 2;
  nodes.push({ id: g.id, kind: 'group', x: gx, y: ROW.groups, w: COLW, h: GRP_H,
    title: g.title, names: g.names, orphan: !mp.present });
  if (mp.present) edges.push({ from: g.mother, to: g.id, kind: 'children' });
});

// Дина is Leah's daughter in the reference: place her directly under Сыны Лии,
// not floating at the rim (v1 placed her far right and the dotted line crossed
// two group boxes — that was a defect, fixed here).
const dg = nodes.find(n => n.id === 'sons-leah');
nodes.push({ id: 'dinah', kind: 'card', x: dg.x + dg.w / 2 - 84, y: ROW.dinah, w: 168, h: 84,
  title: 'Дина', sub: 'Дочь Иакова от Лии', meta: 'Быт 30:21; 34' });
edges.push({ from: 'sons-leah', to: 'dinah', kind: 'other' });

// ── Measurement (before drawing) ────────────────────────────────────────────
const inkArea = nodes.reduce((s, n) => s + n.w * n.h, 0);
const bboxW = Math.max(...nodes.map(n => n.x + n.w)) - Math.min(...nodes.map(n => n.x));
const bboxH = Math.max(...nodes.map(n => n.y + n.h)) - Math.min(...nodes.map(n => n.y));
const rowsUsed = [...new Set(nodes.map(n => n.y))].sort((a, b) => a - b);
const orphans = nodes.filter(n => n.orphan).map(n => n.id);

// ── Draw ────────────────────────────────────────────────────────────────────
function card(n) {
  const accent = n.star ? C.gold : (n.id === 'leah' || n.id === 'rachel' || n.id === 'bilhah' || n.id === 'zilpah') ? C.female : C.male;
  const portraitH = 68;
  return `<g>
  <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="9" fill="${C.card}" stroke="${C.cardLine}" stroke-width="1.2"/>
  <rect x="${n.x}" y="${n.y}" width="3.5" height="${n.h}" rx="1.8" fill="${accent}"/>
  <rect x="${n.x + 12}" y="${n.y + 12}" width="46" height="${portraitH}" rx="4" fill="#efe6d5" stroke="${C.cardLine}" stroke-width="0.8"/>
  <circle cx="${n.x + 35}" cy="${n.y + 12 + portraitH * 0.42}" r="11" fill="#ded0b8"/>
  <path d="M${n.x + 18},${n.y + 12 + portraitH - 8} q17,-26 34,0" fill="#ded0b8"/>
  <text x="${n.x + 66}" y="${n.y + 30}" font-family="Georgia,serif" font-size="17" fill="${C.ink}">${esc(n.title)}${n.star ? ' ★' : ''}</text>
  <text x="${n.x + 66}" y="${n.y + 47}" font-family="system-ui,sans-serif" font-size="10.5" fill="${C.muted}">${esc(n.sub || '')}</text>
  <text x="${n.x + 66}" y="${n.y + 64}" font-family="system-ui,sans-serif" font-size="9.5" fill="#9a8a72">▤ ${esc(n.meta || n.ref || '')}</text>
  ${n.when ? `<text x="${n.x + 66}" y="${n.y + 80}" font-family="system-ui,sans-serif" font-size="9.5" fill="#9a8a72">◷ ${esc(n.when)}</text>` : ''}
  ${n.admitted ? `<rect x="${n.x + n.w - 58}" y="${n.y + 10}" width="46" height="15" rx="7.5" fill="${C.goldSoft}" opacity="0.55"/><text x="${n.x + n.w - 35}" y="${n.y + 21}" text-anchor="middle" font-family="system-ui" font-size="8.5" fill="#7d6220">ДОБАВЛЕНО</text>` : ''}
  </g>`;
}
function group(n) {
  const perRow = 3, pad = 12;
  const pw = Math.floor((n.w - pad * 2 - (perRow - 1) * 6) / perRow), ph = 23;
  const pills = n.names.map((nm, i) => {
    const col = i % perRow, row = Math.floor(i / perRow);
    const px = n.x + pad + col * (pw + 6), py = n.y + 40 + row * (ph + 6);
    return `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="11.5" fill="#fffdf8" stroke="${C.cardLine}" stroke-width="0.9"/>
    <text x="${px + pw / 2}" y="${py + 15.5}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="${C.ink}">${esc(nm)}</text>`;
  }).join('');
  const warn = n.orphan ? `<text x="${n.x + n.w - 14}" y="${n.y + 24}" text-anchor="end" font-family="system-ui" font-size="9" fill="#b4523a">мать вне корпуса</text>` : '';
  return `<g>
  <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="9" fill="${C.group}" stroke="${n.orphan ? '#d38b76' : C.groupLine}" stroke-width="1.3" ${n.orphan ? 'stroke-dasharray="5 4"' : ''}/>
  <text x="${n.x + 12}" y="${n.y + 25}" font-family="Georgia,serif" font-size="14" fill="${C.gold}">⚭ ${esc(n.title)}</text>
  ${warn}${pills}</g>`;
}
function edge(e) {
  const a = nodes.find(n => n.id === e.from), b = nodes.find(n => n.id === e.to);
  if (!a || !b) return '';
  if (e.kind === 'spouse') {
    const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y;
    const my = (y1 + y2) / 2;
    return `<path d="M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}" stroke="${C.line}" stroke-width="1.2" fill="none" opacity="0.85"/>
    <circle cx="${x2}" cy="${y2 - 14}" r="9" fill="${C.bg}" stroke="${C.line}" stroke-width="1"/>
    <text x="${x2}" y="${y2 - 10.5}" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" fill="${C.gold}">\u26AD</text>`;
  }
  if (e.kind === 'children') {
    const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y;
    const my = y1 + 34;
    return `<path d="M${x1},${y1} L${x1},${my} L${x2},${my} L${x2},${y2}" stroke="${C.line}" stroke-width="1.4" fill="none"/>`;
  }
  // «другие связи» — the reference's dotted idiom, used for a non-lineal link
  const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y;
  return `<path d="M${x1},${y1} L${x1},${y1 + 28} L${x2},${y1 + 28} L${x2},${y2}" stroke="${C.muted}" stroke-width="1.1" stroke-dasharray="2 4" fill="none" opacity="0.7"/>`;
}

// Legend row — the reference has one, and it earns the bottom band honestly
// instead of hiding dead space by rescaling the canvas.
function legend() {
  const item = (x, glyph, label) =>
    `${glyph}<text x="${x + 14}" y="7" font-family="system-ui" font-size="10.5" fill="${C.muted}">${label}</text>`;
  const dot = (x, c) => `<circle cx="${x}" cy="3" r="4.5" fill="${c}"/>`;
  const ring = x => `<circle cx="${x}" cy="3" r="7" fill="none" stroke="${C.line}"/><text x="${x}" y="6.5" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" fill="${C.gold}">\u26AD</text>`;
  const solid = x => `<path d="M${x - 10},3 L${x + 10},3" stroke="${C.line}" stroke-width="1.4"/>`;
  const dotted = x => `<path d="M${x - 10},3 L${x + 10},3" stroke="${C.muted}" stroke-width="1.1" stroke-dasharray="2 4"/>`;
  return [
    [0, item(0, dot(0, C.male), 'Мужчина')],
    [110, item(110, dot(110, C.female), 'Женщина')],
    [220, item(220, dot(220, C.female), 'Служанка')],
    [330, item(330, ring(330), 'Брак')],
    [420, item(420, solid(430), 'Родственная связь')],
    [560, item(560, dotted(570), 'Другие связи')],
  ].map(([, s]) => s).join('');
}

function rail() {
  const x0 = W - RAIL - 8, w = RAIL - 16;
  const cardBox = (y, h, title) => `
    <rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fffdf8" stroke="${C.cardLine}" stroke-width="1.1"/>
    <line x1="${x0 + 12}" y1="${y + 34}" x2="${x0 + w - 12}" y2="${y + 34}" stroke="${C.goldSoft}" stroke-width="1"/>
    <text x="${x0 + 14}" y="${y + 23}" font-family="Georgia,serif" font-size="12.5" fill="${C.gold}">${title}</text>`;
  // map sketch — honestly labelled as a scheme, not a data claim
  const mapY = 24, mapH = 200;
  const river = `M${x0 + 60},${mapY + 40} C${x0 + 110},${mapY + 90} ${x0 + 70},${mapY + 130} ${x0 + 130},${mapY + 190}`;
  const route = `M${x0 + 40},${mapY + 170} L${x0 + 95},${mapY + 120} L${x0 + 150},${mapY + 60} L${x0 + 205},${mapY + 30}`;
  return `${cardBox(mapY, mapH, 'Карта путешествий')}
    <rect x="${x0 + 10}" y="${mapY + 42}" width="${w - 20}" height="${mapH - 56}" rx="6" fill="#f2ece0"/>
    <path d="${river}" stroke="#a8c0cc" stroke-width="2.4" fill="none"/>
    <path d="${route}" stroke="#b8912f" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    ${[[40, 170], [95, 120], [150, 60], [205, 30]].map(([dx, dy]) =>
      `<circle cx="${x0 + dx}" cy="${mapY + dy}" r="3.2" fill="#fffdf8" stroke="#b8912f" stroke-width="1.2"/>`).join('')}
    ${[['Ур', 205, 26], ['Харан', 148, 56], ['Ханаан', 92, 116], ['Египет', 38, 166]].map(([t, dx, dy]) =>
      `<text x="${x0 + dx + 6}" y="${mapY + dy + 3}" font-family="system-ui" font-size="9" fill="${C.muted}">${t}</text>`).join('')}
    <text x="${x0 + 12}" y="${mapY + mapH - 8}" font-family="system-ui" font-size="9" fill="#a2927a">схема · не данные</text>

  ${cardBox(mapY + mapH + 16, 176, 'Быстрые ссылки')}
    ${[['Авраам', 'Быт 12:1–25:11'], ['Исаак', 'Быт 21:1–26:35'], ['Иаков (Израиль)', 'Быт 25:19–36:43'], ['12 колен Израилевых', 'Быт 49:1–28']].map(([t, ref], i) =>
      `<text x="${x0 + 16}" y="${mapY + mapH + 58 + i * 32}" font-family="system-ui" font-size="10.5" fill="${C.ink}">${t}</text>
       <text x="${x0 + 16}" y="${mapY + mapH + 70 + i * 24}" font-family="system-ui" font-size="8.5" fill="#a2927a">${ref}</text>`).join('')}

  ${cardBox(mapY + mapH + 212, 124, 'Изучить дальше')}
    ${['Родословная от Адама до Ноя', 'Потомки Исава (Эдома)', 'Потомки Измаила'].map((t, i) =>
      `<text x="${x0 + 16}" y="${mapY + mapH + 248 + i * 26}" font-family="system-ui" font-size="10.5" fill="${C.ink}">${t} ›</text>`).join('')}`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<text x="44" y="52" font-family="Georgia,serif" font-size="29" fill="${C.ink}">Иаков и его семья</text>
<text x="44" y="74" font-family="system-ui" font-size="11.5" fill="${C.muted}">${ADMIT ? 'Кандидат: 2 человека допущены (Валла, Зелфа), русские имена подписаны' : 'Контроль: те же данные, БЕЗ допущения — сертифицированный корпус как есть (154)'}</text>
<g font-family="system-ui,sans-serif" font-size="11.5" fill="${C.muted}">
${['Семья Иакова — двенадцать колен', 'Израилевых, четыре матери и одна', 'дочь. Сыновья сгруппированы по', 'матери, как в Быт 29–30.'].map((l, i) =>
  `<text x="44" y="${128 + i * 19}">${l}</text>`).join('')}
<text x="44" y="${128 + 4 * 19 + 10}" font-family="Georgia,serif" font-size="11.5" fill="${C.gold}">Бытие 29–30; 34; 46; 49</text>
</g>
${edges.map(edge).join('')}
${nodes.filter(n => n.kind === 'group').map(group).join('')}
${nodes.filter(n => n.kind === 'card').map(card).join('')}
${rail()}
<g transform="translate(44,${H - 46})">${legend()}</g>
<text x="44" y="${H - 20}" font-family="system-ui" font-size="10" fill="#a2927a">Прототип сцены · arena-0d90a7bb · данные: publishable: ${ADMIT ? '159 (сценарий)' : '154 (как есть)'} · референс 09</text>
</svg>`;
const tag = ADMIT ? 'candidate' : 'shipped';
fs.writeFileSync(`${OUT}/scene-${tag}.svg`, svg);
const r = new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: true } });
fs.writeFileSync(`${OUT}/scene-${tag}.png`, r.render().asPng());

console.log(JSON.stringify({
  variant: tag, nodes: nodes.length,
  bbox: { w: Math.round(bboxW), h: Math.round(bboxH) },
  aspect: +(bboxW / bboxH).toFixed(3),
  nodeCoveragePct: +(100 * inkArea / (W * H)).toFixed(1),
  canvasFillPct: +(100 * bboxW * bboxH / (W * H)).toFixed(1),
  rows: rowsUsed.length, orphans,
}, null, 0));
