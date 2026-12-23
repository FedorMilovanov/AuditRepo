// ARIA combobox wiring contract — reaction to RISMER проход 14 (#2536, 2026-12-17).
//
// Their measurement of `#g09-spatial-search` on `eceb7e309`: the only input of
// the atlas has no role, no aria-expanded/controls/activedescendant; the
// results container is a role="listbox" whose <li> children carry no
// role="option" and the list has no id. Behaviour is correct (type → list →
// Enter → L2 panel → Escape → l0 + list closed) — the defect is purely the
// ARIA contract: a screen reader hears a listbox without options and an input
// not wired to it. This module is the ready checklist TACTILE can implement
// against: pure descriptor in → missing[] out, no DOM required.
//
// Keyboard/focus lane: ArrowDown must advance aria-activedescendant (roving
// focus for screen readers) even when DOM focus stays on the input.

export interface ComboboxAria {
  /** role of the search input; must be 'combobox'. */
  inputRole: string | null;
  /** aria-expanded on the input; must be present and false when closed. */
  ariaExpanded: boolean | null;
  /** aria-controls on the input; must equal the listbox id. */
  ariaControls: string | null;
  /** id of the results listbox container. */
  listboxId: string | null;
  /** role of each result item; every entry must be 'option'. */
  itemRoles: string[];
  /** id of each result item (for aria-activedescendant targets). */
  optionIds: string[];
  /** aria-activedescendant on the input while the list is open. */
  ariaActiveDescendant: string | null;
  /** behavioural: ArrowDown advances the active option and announces it. */
  arrowDownMovesActive: boolean;
}

export interface ComboboxCheck {
  ok: boolean;
  missing: string[];
}

/** Validate the combobox wiring; every defect is named for a direct fix. */
export function checkComboboxAria(a: ComboboxAria): ComboboxCheck {
  const missing: string[] = [];
  if (a.inputRole !== 'combobox') missing.push('input[role=combobox]');
  if (a.ariaExpanded == null) missing.push('input[aria-expanded]');
  if (a.ariaControls == null) missing.push('input[aria-controls]');
  if (a.listboxId == null) missing.push('listbox[id]');
  if (a.ariaControls != null && a.listboxId != null && a.ariaControls !== a.listboxId) {
    missing.push('aria-controls!=listbox[id]');
  }
  if (a.itemRoles.length === 0) missing.push('items[role=option]');
  a.itemRoles.forEach((r, i) => {
    if (r !== 'option') missing.push(`items[${i}][role=option]`);
  });
  if (a.optionIds.length !== a.itemRoles.length) missing.push('items[id]');
  if (a.ariaActiveDescendant == null) missing.push('input[aria-activedescendant]');
  if (
    a.ariaActiveDescendant != null &&
    a.optionIds.length > 0 &&
    !a.optionIds.includes(a.ariaActiveDescendant)
  ) {
    missing.push('aria-activedescendant!=option[id]');
  }
  if (!a.arrowDownMovesActive) missing.push('ArrowDown:activedescendant-advance');
  return { ok: missing.length === 0, missing };
}
