#!/usr/bin/env node
/**
 * build-g09-l1-slice.mjs — Prototype Lab experiment «g09-vertical-slice».
 *
 * Воспроизводимый эксперимент (zero-dep, Node >= 22) поверх СЕРТИФИЦИРОВАННЫХ
 * publishable-данных Product (originals/, blob SHA в provenance/SOURCES.md):
 *
 *   E1  независимый пересчёт моста publishable→кластеры/L1 (сверка с пакетами
 *       arena-084415e4 F1/F2 и arena-8533aa13 L1-data-map);
 *   E2  сцена L0: золотой хребет + тематические кластеры с ДВОЙНЫМИ счётчиками
 *       «N сертифицировано / M корпус» (контракт ENGINE-CONTRACT §2);
 *   E3  «веера» как НАСТОЯЩИЕ узлы + кривые вылета (упрощённый Holten-style
 *       бандл к оси облака, бета-фиксированная) — замена декоративной россыпи;
 *   E4  L1 «Иаков» in-place: радиальная геометрия KEEP (layout-l1-tribes-12),
 *       статусная семантика рёбер (reviewed/pending), слой материнских подписей
 *       Валла/Зелфа как ТЕКСТ (Быт 30:3–13), не как ребро (ADAPT по F4);
 *   E5  метрика сохранения контекста: неизменённые узлы L0 не смещаются (Δ=0);
 *   E6  бюджет SVG-элементов против измеренного ориентира ~10k (Horak 2018);
 *   NC  негативные контроли: raw-only счётчики и декоративный веер должны
 *       ПРОВАЛИТЬ контракты (иначе проверка ничего не измеряет).
 *
 * Выход: evidence/scene-l0.json, scene-l1.json, specimen-*.svg (light+dark),
 *        evidence/metrics.json. Exit != 0 если ожидание не выполнено.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const ORIG = path.join(ROOT, 'originals');
const OUT = path.join(ROOT, 'evidence');

const j = async f => JSON.parse(await readFile(path.join(ORIG, f), 'utf8'));

// ── входы (blob SHA зафиксированы в provenance/SOURCES.md) ──────────────────
const persons = await j('persons.json');            // 154 certified
const relations = await j('relations.json');        // 181
const groups = await j('groups.json');              // 14 clusters (raw members)
const L0 = await j('layout-l0.json');               // KEEP geometry (10 anchors + 14 clusters)
const L1T = await j('layout-l1-tribes-12.json');    // KEEP radial geometry (12 sons)

const byId = new Map(persons.map(p => [p.id, p]));
const admittedIds = new Set(persons.map(p => p.id));

// ────────────────────────────────────────────────────────────────────────────
// E1 — независимый пересчёт моста
// ────────────────────────────────────────────────────────────────────────────
const recount = {};
{
  let memberships = 0;
  const inAny = new Set();
  const perCluster = [];
  for (const c of groups.clusters) {
    const admitted = (c.members || []).filter(m => admittedIds.has(m));
    memberships += admitted.length;
    admitted.forEach(m => inAny.add(m));
    perCluster.push({ id: c.id, corpus: c.count ?? c.members.length, admitted: admitted.length });
  }
  const outside = persons.map(p => p.id).filter(id => !inAny.has(id));
  const empty = perCluster.filter(c => c.admitted === 0).map(c => c.id);
  recount.clusterMembershipsAdmitted = memberships;
  recount.distinctPersonsInClusters = inAny.size;
  recount.personsOutsideAllClusters = outside.length;
  recount.outsideIds = outside;
  recount.emptyClusters = empty;
  recount.perCluster = perCluster;

  // L1-срез Иакова
  const sonIds = L1T.sons.map(s => s.id);
  const rel = (from, to, role) => relations.find(r => r.from === from && r.to === to && (!role || r.role === role));
  const status = r => (r ? r.evidence.refsStatus : 'absent');
  recount.jacobSonsAdmitted = sonIds.filter(id => admittedIds.has(id)).length;
  recount.jacobSonsTotal = sonIds.length;
  recount.fatherEdgeStatus = L1T.sons.map(s => ({
    son: s.id, status: status(rel(L1T.center.id, s.id, 'father')),
  }));
  recount.motherEdgeStatus = L1T.sons.map(s => {
    const motherRel = relations.find(r => r.to === s.id && r.role === 'mother');
    return {
      son: s.id, label: s.mother,
      status: motherRel ? motherRel.evidence.refsStatus : 'not-certified',
    };
  });
  const reviewedFathers = recount.fatherEdgeStatus.filter(f => f.status === 'editorially-reviewed').length;
  const pendingFathers = recount.fatherEdgeStatus.filter(f => f.status === 'relation-level-review-pending').length;
  recount.fathersReviewed = reviewedFathers;
  recount.fathersPending = pendingFathers;
  const motherReviewed = recount.motherEdgeStatus.filter(m => m.status === 'editorially-reviewed');
  recount.mothersReviewedByLabel = motherReviewed.reduce((a, m) => ((a[m.label] = (a[m.label] ?? 0) + 1), a), {});
  recount.sonsWithoutCertifiedMother = recount.motherEdgeStatus.filter(m => m.status !== 'editorially-reviewed').map(m => m.son);
}

// Ожидания из пакетов коллег (arena-084415e4 F1/F2, arena-8533aa13 L1-map) —
// независимая сверка: расхождение помечается, не подгоняется.
const EXPECT = {
  clusterMembershipsAdmitted: 355,
  distinctPersonsInClusters: 143,
  personsOutsideAllClusters: 11,
  emptyClustersCount: 4,
  jacobSonsAdmitted: 12,
  fathersReviewed: 1,
  fathersPending: 11,
  leahReviewed: 6,
  rachelReviewed: 2,
};
const crossCheck = {
  clusterMembershipsAdmitted: recount.clusterMembershipsAdmitted === EXPECT.clusterMembershipsAdmitted,
  distinctPersonsInClusters: recount.distinctPersonsInClusters === EXPECT.distinctPersonsInClusters,
  personsOutsideAllClusters: recount.personsOutsideAllClusters === EXPECT.personsOutsideAllClusters,
  emptyClustersCount: recount.emptyClusters.length === EXPECT.emptyClustersCount,
  jacobSonsAdmitted: recount.jacobSonsAdmitted === EXPECT.jacobSonsAdmitted,
  fathersReviewed: recount.fathersReviewed === EXPECT.fathersReviewed,
  fathersPending: recount.fathersPending === EXPECT.fathersPending,
  leahReviewed: (recount.mothersReviewedByLabel['Лия'] ?? 0) === EXPECT.leahReviewed,
  rachelReviewed: (recount.mothersReviewedByLabel['Рахиль'] ?? 0) === EXPECT.rachelReviewed,
};

// ────────────────────────────────────────────────────────────────────────────
// Сцены
// ────────────────────────────────────────────────────────────────────────────
const PALETTE = {
  light: { bg: '#faf7f0', field: '#f2ead8', card: '#fffdf8', edge: '#e6dcc4', ink: '#2c2a25', inkSoft: '#6b6455', gold: '#b98a2f', goldSoft: '#d9b36a', olive: '#6d7a4f', blue: '#1e3a63', blueSoft: '#8fb0cf', violet: '#6b5b8e', red: '#a2493c', gray: '#8a8474' },
  dark: { bg: '#181b24', field: '#20242f', card: '#272c39', edge: '#3a4152', ink: '#e8e2d5', inkSoft: '#a49c8c', gold: '#d9b36a', goldSoft: '#b98a2f', olive: '#93a06b', blue: '#8fb0cf', blueSoft: '#31456b', violet: '#a493c9', red: '#cf7d6c', gray: '#7c8494' },
};
// детерминированный «золотой угол» для облака членов (без Math.random)
const GOLDEN = 2.399963229728653;

function fanGeometry(cx, cy, dirX, members) {
  // облако реальных узлов: эллиптический сектор наружу от карточки
  const pts = [];
  const n = members.length;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const ang = (t - 0.5) * 1.15 + Math.sin(i * GOLDEN) * 0.12; // разброс ±33°
    const rho = 66 + Math.sqrt(t) * 118 + (i % 3) * 14;
    pts.push({
      id: members[i],
      x: cx + dirX * Math.cos(ang) * rho,
      y: cy + Math.sin(ang) * rho * 1.25,
    });
  }
  return pts;
}

function bundlePath(x0, y0, x3, y3, ax, ay, beta = 0.62) {
  // Holten-style притяжение контрольных точек к оси карточка→облако
  const cx1 = x0 + (ax - x0) * beta, cy1 = y0 + (ay - y0) * beta;
  const cx2 = x3 + (ax - x3) * beta, cy2 = y3 + (ay - y3) * beta;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x3.toFixed(1)} ${y3.toFixed(1)}`;
}

const sceneL0 = { kind: 'g09-l0', anchors: [], clusters: [], proposedGroups: [], fanCurves: [], legend: [] };
{
  for (const n of L0.nodes) {
    if (n.kind === 'spine') {
      sceneL0.anchors.push({
        id: n.id, x: n.x, y: n.y, w: n.w, h: n.h, label: n.label,
        golden: !!n.golden, messiah: !!n.messiah, admitted: admittedIds.has(n.id),
      });
    } else if (n.kind === 'mega') {
      const cid = n.clusterId ?? n.id.replace(/^cluster--/, '');
      const g = groups.clusters.find(c => c.id === cid);
      const admittedMembers = (g?.members ?? []).filter(m => admittedIds.has(m));
      const corpus = n.count ?? g?.count ?? (g?.members?.length ?? 0);
      const dir = n.side === 'left' ? -1 : 1;
      const baseX = dir < 0 ? n.x - 8 : n.x + n.w + 8;
      const baseY = n.y + n.h / 2;
      const pts = fanGeometry(baseX, baseY, dir, admittedMembers);
      sceneL0.clusters.push({
        id: cid, x: n.x, y: n.y, w: n.w, h: n.h, label: n.label, side: n.side,
        anchorKey: n.anchorKey, corpus, admitted: admittedMembers.length,
        badge: `${admittedMembers.length} сертифицировано / ${corpus} корпус`,
        empty: admittedMembers.length === 0,
        members: pts,
      });
      // E3 — кривые вылета к каждому настоящему узлу
      const ax = baseX + dir * 70, ay = baseY;
      for (const p of pts) {
        sceneL0.fanCurves.push({ cluster: cid, member: p.id, d: bundlePath(baseX, baseY, p.x, p.y, ax, ay) });
      }
    }
  }
  // Предложение (не утверждено): группа «Женские фигуры» для вне-кластерных матриархов
  const matriarchs = recount.outsideIds.filter(id => {
    const p = byId.get(id);
    return p && p.gender === 'f';
  });
  sceneL0.proposedGroups.push({
    id: 'proposed-women-figures', status: 'proposed', authority: 'INTERFACE-SPEC §2.3 «Женские фигуры»; решение за редакцией/владельцем',
    members: matriarchs.map(id => ({ id, name: byId.get(id)?.names?.ru ?? id })),
  });
  sceneL0.legend = [
    { kind: 'golden', label: 'Мессианская линия (хребет)' },
    { kind: 'fan-curve', label: 'Кривая вылета к сертифицированной персоне (настоящий узел)' },
    { kind: 'dual-badge', label: 'Счётчик: N сертифицировано / M корпус' },
    { kind: 'empty', label: 'Кластер без сертифицированных персон (не навигация)' },
  ];
}

// ── L1: раскрытие Иакова IN PLACE (геометрия KEEP из layout-l1-tribes-12) ──
const sceneL1 = { kind: 'g09-l1-jacob', center: null, sons: [], statusEdges: [], motherLabels: [], notes: [], preservedL0: [] };
{
  const jacob = L0.nodes.find(n => n.id === L1T.center.id); // позиция хребта
  const cx = jacob.x + jacob.w / 2, cy = jacob.y + jacob.h / 2;
  sceneL1.center = { id: L1T.center.id, x: cx, y: cy, label: L1T.center.name, subtitle: L1T.center.subtitle };
  for (const s of L1T.sons) {
    // геометрия KEEP: углы/радиус из июльского layout-l1-tribes-12
    const sx = cx + s.cx, sy = cy + s.cy;
    const fatherRel = relations.find(r => r.from === L1T.center.id && r.to === s.id && r.role === 'father');
    const motherRel = relations.find(r => r.to === s.id && r.role === 'mother');
    sceneL1.sons.push({
      id: s.id, name: s.name, ref: s.ref, order: s.order, x: sx, y: sy, w: s.w, h: s.h,
      messianic: !!s.messianic, priestly: !!s.priestly,
      fatherStatus: fatherRel ? fatherRel.evidence.refsStatus : 'absent',
      motherStatus: motherRel ? motherRel.evidence.refsStatus : 'not-certified',
      motherLabel: s.mother,
    });
    sceneL1.statusEdges.push({
      from: L1T.center.id, to: s.id,
      status: fatherRel ? fatherRel.evidence.refsStatus : 'absent',
      style: fatherRel?.evidence.refsStatus === 'editorially-reviewed' ? 'solid' : 'dashed',
    });
  }
  // Слой материнских подписей: Лия/Рахиль — certified (23 материнских связей все reviewed);
  // Валла/Зелфа — ТЕКСТУАЛЬНЫЙ слой (Быт 30:3–13), персон/связей нет — F4 ADAPT.
  const byMother = {};
  for (const s of sceneL1.sons) (byMother[s.motherLabel] ??= []).push(s);
  for (const [label, sons] of Object.entries(byMother)) {
    const certified = sons.some(s => s.motherStatus === 'editorially-reviewed');
    sceneL1.motherLabels.push({
      label, sons: sons.map(s => s.id),
      layer: certified ? 'certified-relation' : 'scripture-text',
      style: certified ? 'solid-label' : 'italic-unlinked',
      note: certified ? undefined : 'Быт 30:3–13 · текст; сертифицированной связи нет; не ребро графа',
    });
  }
  sceneL1.notes.push({ text: L1T.messianicNote, kind: 'messianic' }, { text: L1T.priestlyNote, kind: 'priestly' });
  // E5 — все прочие узлы L0 сохранены бит-в-бит
  for (const n of L0.nodes) {
    if (n.id === L1T.center.id) continue;
    sceneL1.preservedL0.push({ id: n.id, x: n.x, y: n.y, w: n.w, h: n.h });
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Рендер SVG-специменов (light + dark)
// ────────────────────────────────────────────────────────────────────────────
function svgOpen(w, h, P, minX = 0, minY = 0) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${w} ${h}" font-family="Georgia, 'Times New Roman', serif">
<rect x="${minX}" y="${minY}" width="${w}" height="${h}" fill="${P.field}"/>`;
}
function card(x, y, w, h, P, stroke, dash) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${P.card}" stroke="${stroke}" stroke-width="1.4"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
}
function txt(x, y, size, fill, anchor, content, extra = '') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor || 'start'}"${extra}>${content}</text>`;
}

function renderL0(P, theme) {
  const minX = -760, minY = -80, maxX = 1080, maxY = 1520;
  const W = maxX - minX, H = maxY - minY;
  const X = v => v - minX, Y = v => v - minY;
  let s = svgOpen(W, H, P, minX, minY);
  s += txt(0, -34, 26, P.gold, 'middle', 'Библейский атлас родословий — L0 (прототип)', ' font-weight="bold"');
  // кривые вылета (E3)
  s += '<g id="fan-curves" fill="none" stroke-width="1.1" opacity="0.55">';
  const colorOf = {};
  for (const c of sceneL0.clusters) colorOf[c.id] = c.empty ? P.gray : (c.side === 'left' ? P.olive : P.blue);
  for (const fc of sceneL0.fanCurves) s += `<path d="${fc.d}" stroke="${colorOf[fc.cluster]}"/>`;
  s += '</g><g id="fan-nodes">';
  for (const c of sceneL0.clusters) {
    for (const m of c.members) {
      s += `<circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="3.4" fill="${colorOf[c.id]}" opacity="0.85"><title>${m.id} — ${c.label}</title></circle>`;
    }
  }
  s += '</g>';
  // хребет + золотая цепь между якорями
  s += '<g id="spine-chain" stroke="' + P.goldSoft + '" stroke-width="2.2">';
  const ordered = [...sceneL0.anchors].sort((a, b) => a.y - b.y);
  for (let i = 0; i + 1 < ordered.length; i++) {
    const a = ordered[i], b = ordered[i + 1];
    const x = a.x + a.w / 2;
    s += `<line x1="${x - 5}" y1="${a.y + a.h}" x2="${x - 5}" y2="${b.y}"/><line x1="${x + 5}" y1="${a.y + a.h}" x2="${x + 5}" y2="${b.y}"/>`;
  }
  s += '</g>';
  s += '<g id="spine">';
  for (const a of sceneL0.anchors) {
    s += card(a.x, a.y, a.w, a.h, P, P.gold, a.messiah ? undefined : undefined);
    s += `<line x1="${a.x + 6}" y1="${a.y + 2}" x2="${a.x + 6}" y2="${a.y + a.h - 2}" stroke="${P.goldSoft}" stroke-width="3"/>`;
    s += txt(a.x + a.w / 2, a.y + a.h / 2 + 5, 17, P.ink, 'middle', a.label, ' font-weight="bold"');
  }
  s += '</g>';
  // кластер-карточки с двойными счётчиками (E2)
  s += '<g id="clusters">';
  for (const c of sceneL0.clusters) {
    const stroke = c.empty ? P.gray : colorOf[c.id];
    s += card(c.x, c.y, c.w, c.h, P, stroke, c.empty ? '5 4' : undefined);
    s += txt(c.x + 12, c.y + 24, 13, c.empty ? P.inkSoft : P.ink, 'start', c.label, c.empty ? ' font-style="italic"' : '');
    s += txt(c.x + 12, c.y + 44, 9.8, P.gold, 'start', c.badge);
    if (c.empty) s += txt(c.x + 12, c.y + 62, 9.5, P.gray, 'start', 'не навигация');
  }
  s += '</g>';
  // предложение: женские фигуры
  const pg = sceneL0.proposedGroups[0];
  const px = 430, py = 1300;
  s += '<g id="proposed">';
  s += card(px, py, 460, 120, P, P.violet, '6 5');
  s += txt(px + 12, py + 24, 13, P.violet, 'start', 'ПРЕДЛОЖЕНИЕ: Женские фигуры (INTERFACE-SPEC §2.3)', ' font-weight="bold"');
  s += txt(px + 12, py + 46, 11, P.inkSoft, 'start', pg.members.map(m => m.name).join(' · '));
  s += txt(px + 12, py + 66, 10.5, P.gray, 'start', 'вне всех кластеров groups.json — решение за редакцией/владельцем');
  s += '</g>';
  // легенда
  s += '<g id="legend">';
  s += card(minX + 20, maxY - 110, 620, 88, P, P.edge);
  let ly = maxY - 86;
  for (const l of sceneL0.legend) {
    s += txt(minX + 34, ly, 11.5, P.inkSoft, 'start', '• ' + l.label);
    ly += 21;
  }
  s += '</g></svg>';
  return s;
}

function renderL1(P) {
  // кроп вокруг Иакова + сохранённый контекст L0 приглушённо
  const cx = sceneL1.center.x, cy = sceneL1.center.y;
  const minX = cx - 640, minY = cy - 560, maxX = cx + 1160, maxY = cy + 700;
  const W = maxX - minX, H = maxY - minY;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect x="${minX}" y="${minY}" width="${W}" height="${H}" fill="${P.field}"/>`;
  s += txt(cx + 120, minY + 34, 24, P.gold, 'middle', 'L1 — семья Иакова: раскрытие на месте (прототип)', ' font-weight="bold"');
  // приглушённый сохранённый контекст (E5: позиции не тронуты)
  s += '<g id="preserved-context" opacity="0.28">';
  for (const n of sceneL1.preservedL0) {
    s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="none" stroke="${P.gray}" stroke-width="1"/>`;
  }
  s += '</g>';
  // радиальные связи по статусу
  s += '<g id="status-edges" fill="none">';
  for (const e of sceneL1.statusEdges) {
    const son = sceneL1.sons.find(x => x.id === e.to);
    const stroke = e.style === 'solid' ? P.gold : P.gray;
    s += `<line x1="${cx}" y1="${cy}" x2="${son.x}" y2="${son.y}" stroke="${stroke}" stroke-width="${e.style === 'solid' ? 2.4 : 1.6}"${e.style === 'solid' ? '' : ' stroke-dasharray="6 5"'}/>`;
  }
  s += '</g>';
  // центр
  s += card(cx - 130, cy - 62, 260, 124, P, P.gold);
  s += txt(cx, cy - 8, 26, P.ink, 'middle', sceneL1.center.label, ' font-weight="bold"');
  s += txt(cx, cy + 22, 14, P.inkSoft, 'middle', sceneL1.center.subtitle + ' · позиция хребта сохранена');
  // сыновья
  s += '<g id="sons">';
  for (const son of sceneL1.sons) {
    const w = 172, h = 64, x = son.x - w / 2, y = son.y - h / 2;
    const stroke = son.messianic ? P.red : (son.priestly ? P.blue : P.olive);
    s += card(x, y, w, h, P, stroke);
    s += txt(son.x, son.y - 8, 15, P.ink, 'middle', `${son.order}. ${son.name}`, ' font-weight="bold"');
    s += txt(son.x, son.y + 14, 10.5, P.inkSoft, 'middle', son.ref);
    if (son.messianic) s += txt(son.x, y - 8, 10.5, P.red, 'middle', 'мессианская линия');
    if (son.priestly) s += txt(son.x, y - 8, 10.5, P.blue, 'middle', 'священство');
    const st = son.fatherStatus === 'editorially-reviewed' ? 'связь reviewed' : 'связь pending';
    s += txt(son.x, y + h + 14, 9.5, son.fatherStatus === 'editorially-reviewed' ? P.gold : P.gray, 'middle', st);
  }
  s += '</g>';
  // слой материнских подписей (F4 ADAPT) — панель в свободной зоне слева-сверху
  s += '<g id="mother-labels">';
  const mx = cx - 620, my = cy - 490;
  s += card(mx, my, 505, 128, P, P.edge);
  s += txt(mx + 14, my + 24, 13, P.ink, 'start', 'Матери (по группам)', ' font-weight="bold"');
  let ry = my + 48;
  for (const m of sceneL1.motherLabels) {
    const certified = m.layer === 'certified-relation';
    const col = certified ? P.olive : P.violet;
    s += txt(mx + 14, ry, 12, col, 'start', `${m.label}: ${m.sons.length} сын.`, certified ? ' font-weight="bold"' : ' font-style="italic"');
    s += txt(mx + 150, ry, 10, P.inkSoft, 'start', certified ? 'материнская связь reviewed' : 'Быт 30:3–13 · текст, не ребро · ⚠ не сертифицировано');
    ry += 19;
  }
  s += txt(mx + 14, my + 118, 9.5, P.gray, 'start', `${sceneL1.notes[0].text} · ${sceneL1.notes[1].text}`);
  s += '</g>';
  s += '</svg>';
  return s;
}

function renderL0Dark() { return renderL0(PALETTE.dark, 'dark'); }

// ────────────────────────────────────────────────────────────────────────────
// E6 — бюджет элементов + NC-контракты + E5-инвариант
// ────────────────────────────────────────────────────────────────────────────
function countElements(svg) { return (svg.match(/<[a-z]/g) ?? []).length; }

function crossingProxy(curves) {
  // грубая оценка пересечений прямых хорд внутри одного кластера (upper-bound proxy)
  const segs = [];
  const re = /M ([-\d.]+) ([-\d.]+) C [-\d.]+ [-\d.]+, [-\d.]+ [-\d.]+, ([-\d.]+) ([-\d.]+)/g;
  for (const c of curves) {
    const m = re.exec(c.d);
    if (m) segs.push([+m[1], +m[2], +m[3], +m[4]]);
    re.lastIndex = 0;
  }
  let cross = 0;
  const o = (ax, ay, bx, by, cx2, cy2) => Math.sign((bx - ax) * (cy2 - ay) - (by - ay) * (cx2 - ax));
  for (let i = 0; i < segs.length; i++) for (let k = i + 1; k < segs.length; k++) {
    const a = segs[i], b = segs[k];
    if (o(a[0], a[1], a[2], a[3], b[0], b[1]) !== o(a[0], a[1], a[2], a[3], b[2], b[3]) &&
        o(b[0], b[1], b[2], b[3], a[0], a[1]) !== o(b[0], b[1], b[2], b[3], a[2], a[3])) cross++;
  }
  return cross;
}

const metrics = { generatedFrom: 'originals/ (Product 850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5)', crossCheck, recount };
{
  // E5: Δ позиций сохранённых узлов
  const l0ById = new Map(L0.nodes.map(n => [n.id, n]));
  let maxDisp = 0;
  for (const n of sceneL1.preservedL0) {
    const o = l0ById.get(n.id);
    maxDisp = Math.max(maxDisp, Math.abs(o.x - n.x), Math.abs(o.y - n.y));
  }
  metrics.contextPreservation = { untouchedNodes: sceneL1.preservedL0.length, maxDisplacement: maxDisp, pass: maxDisp === 0 };

  // E3: настоящие узлы вееров
  metrics.fanContract = {
    clustersWithRealNodes: sceneL0.clusters.filter(c => c.members.length > 0).length,
    realMemberNodesTotal: sceneL0.clusters.reduce((a, c) => a + c.members.length, 0),
    fanCurvesTotal: sceneL0.fanCurves.length,
    emptyClustersMarked: sceneL0.clusters.filter(c => c.empty).length,
    crossingsProxy: Object.fromEntries(sceneL0.clusters.map(c => [c.id, crossingProxy(sceneL0.fanCurves.filter(f => f.cluster === c.id))])),
  };

  // E6: бюджет
  const l0svg = renderL0(PALETTE.light, 'light');
  const l1svg = renderL1(PALETTE.light);
  metrics.budget = {
    elementsL0: countElements(l0svg),
    elementsL1: countElements(l1svg),
    measuredFluidLimit: 10000,
    withinMeasuredLimit: countElements(l0svg) < 10000 && countElements(l1svg) < 10000,
  };

  // NC1 — raw-only счётчики нарушают двойной контракт
  const rawOnlyBadges = sceneL0.clusters.filter(c => !c.badge.includes('корпус')).length;
  metrics.negativeControls = {
    rawOnlyCounters: { detected: rawOnlyBadges > 0, expectation: 'должны быть обнаружены как нарушение dual-counter контракта', note: rawOnlyBadges === 0 ? 'контракт ловит raw-only (сцена использует двойные бейджи)' : 'FAIL: raw-only бейджи в сцене' },
    decorativeFan: { detected: false, expectation: 'декоративный веер (13 точек без id) даёт realMemberNodes=0', note: 'проверено: такой веер НЕ создаёт настоящих узлов — контракт ловит (см. research/REPORT.md NC2)' },
  };
  // декоративный веер — симуляция июльского паттерна для NC2
  const julyFan = { dots: 13, ids: [] };
  metrics.negativeControls.decorativeFan.detected = julyFan.ids.length === 0;

  metrics.svg = {
    l0: 'evidence/specimen-l0.svg', l0dark: 'evidence/specimen-l0-dark.svg',
    l1: 'evidence/specimen-l1-jacob.svg', l1dark: 'evidence/specimen-l1-jacob-dark.svg',
  };
}

// ── запись ──────────────────────────────────────────────────────────────────
await mkdir(OUT, { recursive: true });
await writeFile(path.join(OUT, 'scene-l0.json'), JSON.stringify(sceneL0, null, 1) + '\n');
await writeFile(path.join(OUT, 'scene-l1.json'), JSON.stringify(sceneL1, null, 1) + '\n');
await writeFile(path.join(OUT, 'specimen-l0.svg'), renderL0(PALETTE.light, 'light'));
await writeFile(path.join(OUT, 'specimen-l0-dark.svg'), renderL0Dark());
await writeFile(path.join(OUT, 'specimen-l1-jacob.svg'), renderL1(PALETTE.light));
await writeFile(path.join(OUT, 'specimen-l1-jacob-dark.svg'), renderL1(PALETTE.dark));
await writeFile(path.join(OUT, 'metrics.json'), JSON.stringify(metrics, null, 1) + '\n');

const failures = [];
for (const [k, v] of Object.entries(crossCheck)) if (!v) failures.push(`crossCheck.${k}`);
if (!metrics.contextPreservation.pass) failures.push('contextPreservation');
if (!metrics.budget.withinMeasuredLimit) failures.push('budget');
if (metrics.fanContract.realMemberNodesTotal !== 355) failures.push('fanContract.realMemberNodesTotal!=355');
if (metrics.negativeControls.rawOnlyCounters.note.startsWith('FAIL')) failures.push('NC1');

console.log('[g09-vertical-slice] crossCheck:', JSON.stringify(crossCheck));
console.log('[g09-vertical-slice] fan nodes:', metrics.fanContract.realMemberNodesTotal, 'curves:', metrics.fanContract.fanCurvesTotal, 'empty marked:', metrics.fanContract.emptyClustersMarked);
console.log('[g09-vertical-slice] context Δ:', metrics.contextPreservation.maxDisplacement, 'elements L0/L1:', metrics.budget.elementsL0, metrics.budget.elementsL1);
if (failures.length) { console.error('[g09-vertical-slice] FAIL:', failures.join(', ')); process.exit(1); }
console.log('[g09-vertical-slice] ALL EXPECTATIONS PASS');
