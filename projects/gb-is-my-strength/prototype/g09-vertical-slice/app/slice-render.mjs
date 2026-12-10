// g09-vertical-slice renderers — pure, zero-dep: state + scenes → SVG string.
// Инлайнится в app/g09-slice.html (research/build-g09-slice.mjs) и используется
// build-скриптом для evidence/slice-states-*.svg (визуальный контроль).
// Без DOM и кросс-импортов: transitionName передаётся параметром.

export const PAL = { bg: '#faf7f0', field: '#f2ead8', card: '#fffdf8', edge: '#e6dcc4', ink: '#2c2a25', inkSoft: '#6b6455', gold: '#b98a2f', goldSoft: '#d9b36a', olive: '#6d7a4f', blue: '#1e3a63', violet: '#6b5b8e', red: '#a2493c', gray: '#8a8474' };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, size, fill, anchor, txt, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${extra}>${esc(txt)}</text>`;
const box = (x, y, w, h, stroke, extra = '', sw = 1.6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${PAL.card}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;

const FRAME = { minX: -760, minY: -80, maxX: 1500, maxY: 1608 };
const frameSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${FRAME.minX} ${FRAME.minY} ${FRAME.maxX - FRAME.minX} ${FRAME.maxY - FRAME.minY}" font-family="Georgia, 'Times New Roman', serif"><rect x="${FRAME.minX}" y="${FRAME.minY}" width="${FRAME.maxX - FRAME.minX}" height="${FRAME.maxY - FRAME.minY}" fill="${PAL.field}"/>`;

export function motherStatusLabel(motherStatus, son) {
  if (motherStatus.status === 'unrecorded') {
    let s = T(son.x + son.w / 2, son.y + son.h + 15, 9.5, PAL.violet, 'middle', 'мать не записана в связях ⚠', ' font-style="italic"');
    if (son.motherLabel) s += T(son.x + son.w / 2, son.y + son.h + 28, 8.5, PAL.gray, 'middle', `Писание: ${son.motherLabel} · текст, не ребро`);
    return s;
  }
  return T(son.x + son.w / 2, son.y + son.h + 15, 9.5, PAL.olive, 'middle', `мать: ${son.motherLabel ?? motherStatus.mother} · связь reviewed`);
}

export function renderL0(scenes) {
  const D = scenes.l0;
  let s = frameSvg();
  s += '<g fill="none" opacity="0.75">';
  for (const f of D.fanCurves) s += `<path d="${f.d}" stroke="${PAL.goldSoft}" stroke-width="1.2"/>`;
  s += '</g>';
  for (const c of D.clusters) {
    const stroke = c.empty ? PAL.gray : (c.side === 'left' ? PAL.olive : PAL.blue);
    s += box(c.x, c.y, c.w, c.h, stroke, c.empty ? ' stroke-dasharray="6 5"' : '');
    s += T(c.x + c.w / 2, c.y + 42, 20, PAL.ink, 'middle', c.label, ' font-weight="bold"');
    s += T(c.x + c.w / 2, c.y + 72, 12, c.empty ? PAL.violet : PAL.inkSoft, 'middle', c.badge + (c.empty ? ' · не навигация' : ''));
    s += T(c.x + c.w / 2, c.y + 98, 11, PAL.gray, 'middle', c.corpus === 'outside' ? 'вне корпуса' : 'корпус');
  }
  for (const a of D.anchors) {
    const isAnchor = a.id === scenes.l1.center.id;
    const stroke = isAnchor ? PAL.gold : PAL.goldSoft;
    s += `<g${isAnchor ? ' class="hit" data-anchor="' + a.id + '"' : ''}>`;
    s += box(a.x, a.y, a.w, a.h, stroke, '', a.golden ? 3 : 1.6);
    s += T(a.x + a.w / 2, a.y + 30, 21, PAL.ink, 'middle', a.label, ' font-weight="bold"');
    s += T(a.x + a.w / 2, a.y + 54, 11, a.messiah ? PAL.red : PAL.inkSoft, 'middle', a.messiah ? 'мессианская линия' : (a.admitted ? 'в корпусе' : 'вне корпуса'));
    s += '</g>';
  }
  s += T(-700, 1560, 13, PAL.inkSoft, 'start', 'L0 обзор · кликните золотой якорь «Иаков» — раскрытие на месте (Δ=0)');
  return s + '</svg>';
}

export function renderL1(scenes, relations, motherStatus, tn) {
  const D = scenes.l1;
  let s = frameSvg();
  s += '<g opacity="0.28">';
  for (const n of D.preservedL0) s += box(n.x, n.y, n.w, n.h, PAL.gray);
  s += '</g>';
  const cx = D.center.x + 122, cy = D.center.y + 34;
  s += '<g fill="none">';
  for (const e of D.statusEdges) {
    const son = D.sons.find(x => x.id === e.to);
    s += `<line x1="${cx}" y1="${cy}" x2="${son.x + son.w / 2}" y2="${son.y + son.h / 2}" stroke="${e.status === 'editorially-reviewed' ? PAL.gold : PAL.gray}" stroke-width="${e.status === 'editorially-reviewed' ? 2.6 : 1.5}"${e.status === 'editorially-reviewed' ? '' : ' stroke-dasharray="6 5"'}/>`;
  }
  s += '</g>';
  s += `<circle cx="${cx}" cy="${cy}" r="104" fill="${PAL.card}" stroke="${PAL.goldSoft}" stroke-width="2.4"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="${PAL.gold}" stroke-width="1" stroke-dasharray="3 5" opacity="0.8"/>`;
  s += T(cx, cy - 8, 27, PAL.ink, 'middle', D.center.label, ' font-weight="bold"');
  s += T(cx, cy + 18, 13, PAL.inkSoft, 'middle', D.center.subtitle);
  s += T(cx, cy + 40, 10, PAL.gold, 'middle', 'позиция сохранена (Δ=0)');
  for (const son of D.sons) {
    const hasL2 = !!scenes.l2[son.id];
    const vtStyle = hasL2 && tn ? ` style="view-transition-name:${tn(son.id)}-card"` : '';
    s += `<g${hasL2 ? ' class="hit" data-person="' + son.id + '"' : ''}${vtStyle}>`;
    s += box(son.x, son.y, son.w, son.h, son.messianic ? PAL.red : (son.priestly ? PAL.blue : PAL.olive));
    s += T(son.x + son.w / 2, son.y + 28, 15, PAL.ink, 'middle', `${son.order}. ${son.name}`, ' font-weight="bold"');
    s += T(son.x + son.w / 2, son.y + 48, 10.5, PAL.inkSoft, 'middle', son.ref);
    s += '</g>';
    s += motherStatusLabel(motherStatus(relations, son.id), son);
    if (son.messianic) s += T(son.x + son.w / 2, son.y - 8, 10, PAL.red, 'middle', 'мессианская линия');
    if (son.priestly) s += T(son.x + son.w / 2, son.y - 8, 10, PAL.blue, 'middle', 'священство');
  }
  let ny = 1500;
  for (const n of D.notes) { s += T(-700, ny, 12, n.kind === 'warn' ? PAL.violet : PAL.inkSoft, 'start', n.text); ny += 22; }
  return s + '</svg>';
}

export function renderL2(scenes, tn) {
  const C = scenes.l2[Object.keys(scenes.l2)[0]];
  const x = 90, y = 120, w = 560, relH = 30 + C.relations.length * 24;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 ${240 + relH}" font-family="Georgia, 'Times New Roman', serif">`;
  s += `<rect width="760" height="${240 + relH}" fill="${PAL.field}"/>`;
  s += `<g${tn ? ' style="view-transition-name:' + tn(C.person) + '-card"' : ''}>`;
  s += box(x, y, w, 150 + relH, PAL.gold);
  s += T(x + 24, y + 42, 26, PAL.ink, 'start', C.name, ' font-weight="bold"');
  if (C.nameHe) s += T(x + w - 24, y + 42, 18, PAL.inkSoft, 'end', C.nameHe);
  s += T(x + 24, y + 68, 12, PAL.inkSoft, 'start', `${C.role === 'patriarch' ? 'Патриарх' : C.role} · ${C.lineage === 'messianic' ? 'мессианская линия' : C.lineage}`);
  s += T(x + 24, y + 92, 11, PAL.gold, 'start', `${C.firstRef ?? ''} · ${C.ref}`);
  s += T(x + 24, y + 120, 11.5, PAL.ink, 'start', C.significance);
  s += T(x + 24, y + 150, 10.5, PAL.inkSoft, 'start', 'Связи и evidence:');
  let ry = y + 172;
  for (const r of C.relations) {
    s += T(x + 24, ry, 10.5, PAL.inkSoft, 'start', `${r.dir === 'out' ? '→' : '←'} ${r.name} · ${r.role}`);
    s += T(x + w - 24, ry, 10.5, r.status === 'reviewed' ? PAL.gold : PAL.gray, 'end', r.status);
    ry += 24;
  }
  s += T(x + 24, y + 150 + relH, 10, PAL.gray, 'start', C.returnContract);
  s += '</g></svg>';
  return s;
}
