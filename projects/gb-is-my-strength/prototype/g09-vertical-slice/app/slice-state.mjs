// g09-vertical-slice state machine — pure, zero-dep.
// Один источник истины: импортируется node-тестом (research/test-slice-contract.mjs)
// и инлайнится в app/g09-slice.html (research/build-g09-slice.mjs).
//
// Контракт (owner loop шаг 5, #741 Gold-1):
//   L0 → expandToL1(anchor) → openPerson(personId) → back() → back() = исходное L0
//   Δ позиций сохранённых узлов = 0 на каждом шаге; статусы — честные (никаких
//   ложных рёбер); имена для View Transitions уникальны (спека: дубликат → abort).

export function initialState(scenes) {
  return { view: 'l0', anchorId: null, personId: null, history: [], scenes };
}

export function expandToL1(state, anchorId) {
  if (state.view !== 'l0') throw new Error('expandToL1: only from l0');
  if (!state.scenes.l1 || state.scenes.l1.center.id !== anchorId) throw new Error('expandToL1: unknown anchor ' + anchorId);
  return {
    ...state,
    view: 'l1',
    anchorId,
    history: [...state.history, { view: state.view, anchorId: state.anchorId, personId: state.personId }],
  };
}

export function openPerson(state, personId) {
  if (state.view !== 'l1') throw new Error('openPerson: only from l1');
  const l2 = state.scenes.l2 && state.scenes.l2[personId];
  if (!l2) throw new Error('openPerson: no l2 scene for ' + personId);
  return {
    ...state,
    view: 'l2',
    personId,
    history: [...state.history, { view: state.view, anchorId: state.anchorId, personId: state.personId }],
  };
}

export function back(state) {
  if (!state.history.length) throw new Error('back: no return point');
  const prev = state.history[state.history.length - 1];
  return {
    ...state,
    view: prev.view,
    anchorId: prev.anchorId,
    personId: prev.personId,
    history: state.history.slice(0, -1),
  };
}

// Максимальное |Δ| по x/y/w/h для сохранённых узлов между двумя наборами.
export function displacementDelta(nodesA, nodesB, preservedIds) {
  const mapA = new Map(nodesA.map(n => [n.id, n]));
  const mapB = new Map(nodesB.map(n => [n.id, n]));
  let max = 0, checked = 0;
  for (const id of preservedIds) {
    const a = mapA.get(id), b = mapB.get(id);
    if (!a || !b) continue;
    checked++;
    max = Math.max(max, Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h));
  }
  return { delta: max, checked };
}

// Возврат = полная идентичность исходному состоянию (кроме scenes).
export function returnIntegrity(initial, restored) {
  const strip = s => JSON.stringify({ view: s.view, anchorId: s.anchorId, personId: s.personId, history: s.history });
  return strip(initial) === strip(restored);
}

// Честные статусы: reviewed/pending по evidence.refsStatus; отсутствие связи —
// 'unrecorded' (не ложное ребро; #741 Gold-2).
export function motherStatus(relations, personId) {
  const rel = relations.find(r => r.to === personId && r.role === 'mother');
  if (!rel) return { status: 'unrecorded', layer: 'scripture-text', mother: null };
  return {
    status: rel.evidence && rel.evidence.refsStatus === 'editorially-reviewed' ? 'reviewed' : 'pending',
    layer: 'relation',
    mother: rel.from,
  };
}

export function fatherStatus(relations, fromId, toId) {
  const rel = relations.find(r => r.from === fromId && r.to === toId && r.role === 'father');
  return rel ? (rel.evidence && rel.evidence.refsStatus === 'editorially-reviewed' ? 'reviewed' : 'pending') : 'absent';
}

// Уникальное view-transition-name (спека CSS View Transitions L1: дубликат имени
// при живом снапшоте → transition abort, DOM-смена всё равно применяется).
export function transitionName(id) {
  return 'g09-' + String(id).replace(/[^a-zA-Z0-9_-]/g, '_');
}
