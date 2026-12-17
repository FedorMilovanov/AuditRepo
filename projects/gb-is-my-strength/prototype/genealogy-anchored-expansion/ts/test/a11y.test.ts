// CE-A counterexamples — A03 RISMER проход 14 (#2536, `eceb7e309`), measured
// signature of `#g09-spatial-search` used as fixture (attribution: RISMER).
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkComboboxAria, type ComboboxAria } from '../src/a11y.js';

// Measured on eceb7e309: input has no role/aria-*; listbox exists but has no
// id and its <li> children carry no role="option"; ArrowDown does not move
// active. Behaviour (Enter→L2, Escape→return) is correct — wiring is not.
const measuredBroken: ComboboxAria = {
  inputRole: null,
  ariaExpanded: null,
  ariaControls: null,
  listboxId: null,
  itemRoles: ['', ''],
  optionIds: [],
  ariaActiveDescendant: null,
  arrowDownMovesActive: false,
};

test('CE-A1: measured #g09-spatial-search signature fails with named defects', () => {
  const r = checkComboboxAria(measuredBroken);
  assert.equal(r.ok, false);
  for (const d of [
    'input[role=combobox]',
    'input[aria-expanded]',
    'input[aria-controls]',
    'listbox[id]',
    'items[0][role=option]',
    'items[1][role=option]',
    'input[aria-activedescendant]',
    'ArrowDown:activedescendant-advance',
  ]) {
    assert.equal(r.missing.includes(d), true, `must name: ${d}`);
  }
});

test('fully wired combobox passes', () => {
  const r = checkComboboxAria({
    inputRole: 'combobox',
    ariaExpanded: true,
    ariaControls: 'g09-search-list',
    listboxId: 'g09-search-list',
    itemRoles: ['option', 'option'],
    optionIds: ['opt-0', 'opt-1'],
    ariaActiveDescendant: 'opt-1',
    arrowDownMovesActive: true,
  });
  assert.deepEqual(r, { ok: true, missing: [] });
});

test('wiring drift is caught: wrong roles, mismatched ids, stale activedescendant', () => {
  const r = checkComboboxAria({
    inputRole: 'searchbox',
    ariaExpanded: false,
    ariaControls: 'other',
    listboxId: 'g09-search-list',
    itemRoles: ['listitem', 'option'],
    optionIds: ['opt-0'],
    ariaActiveDescendant: 'opt-9',
    arrowDownMovesActive: true,
  });
  assert.equal(r.ok, false);
  for (const d of [
    'input[role=combobox]',
    'aria-controls!=listbox[id]',
    'items[0][role=option]',
    'items[id]',
    'aria-activedescendant!=option[id]',
  ]) {
    assert.equal(r.missing.includes(d), true, `must name: ${d}`);
  }
});
