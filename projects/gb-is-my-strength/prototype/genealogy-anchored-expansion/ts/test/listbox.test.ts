// CE-L counterexamples — fixtures from wave-24 runtime measurement of the
// G09 search listbox (original WebKit 27.2, exact SHA 1941df6ca) and the
// RISMER проход 13 focus/camera measurements (#2536).
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkListboxAria, type ListboxAria } from '../src/listbox.js';

// Runtime-measured listbox on 1941df6ca: id g09-spatial-search-results,
// role listbox, aria-label «Результаты поиска», options g09-search-opt-*,
// aria-selected wired to cursor, ArrowDown/ArrowUp/Escape/Enter handled —
// but the onKeyDown has NO Home/End handling.
const measured1941: ListboxAria = {
  listboxRole: 'listbox',
  listboxId: 'g09-spatial-search-results',
  accessibleName: 'Результаты поиска',
  itemRoles: ['option', 'option'],
  itemIds: ['g09-search-opt-abram', 'g09-search-opt-david'],
  selectedStates: [true, false],
  multiSelect: false,
  ariaActiveDescendant: 'g09-search-opt-abram',
  arrowMovesActive: true,
  homeEndJumps: false,
  enterActivates: true,
  escapeCloses: true,
};

test('CE-L1: measured 1941df6ca listbox is sound except Home/End', () => {
  const r = checkListboxAria(measured1941);
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['Home/End:jump']);
});

test('fully wired listbox passes', () => {
  const r = checkListboxAria({ ...measured1941, homeEndJumps: true });
  assert.deepEqual(r, { ok: true, missing: [] });
});

test('drift is named: wrong roles, dangling activedescendant, double selection', () => {
  const r = checkListboxAria({
    ...measured1941,
    itemRoles: ['listitem', 'option'],
    ariaActiveDescendant: 'g09-search-opt-ghost',
    selectedStates: [true, true],
  });
  assert.equal(r.ok, false);
  for (const d of ['items[0][role=option]', 'activedescendant!=option[id]', 'single-select:<=1[aria-selected=true]', 'Home/End:jump']) {
    assert.equal(r.missing.includes(d), true, `must name: ${d}`);
  }
});
