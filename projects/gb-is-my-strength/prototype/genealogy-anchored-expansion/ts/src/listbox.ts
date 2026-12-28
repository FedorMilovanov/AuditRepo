// Standalone listbox wiring contract — GRANDMASTER wave 25 (mandate A).
//
// Generalises checkComboboxAria() (a11y.ts) to the listbox half on its own:
// results lists, level pickers, navigation lists. Pure descriptor in →
// named missing[] out; no DOM required. Behaviour flags capture the keyboard
// contract (ArrowUp/Down move the active option, Home/End jump, Enter/Space
// activate, Escape closes) the way a screen reader expects to hear it.

export interface ListboxAria {
  /** role of the list container; must be 'listbox'. */
  listboxRole: string | null;
  /** id of the list container (for aria-controls targets). */
  listboxId: string | null;
  /** accessible name: aria-label or aria-labelledby content present. */
  accessibleName: string | null;
  /** role of every item; each must be 'option'. */
  itemRoles: string[];
  /** id of every item (activedescendant targets). */
  itemIds: string[];
  /** aria-selected state per item (single-select: at most one true). */
  selectedStates: boolean[];
  /** multi-select listboxes may select many; single-select at most one. */
  multiSelect: boolean;
  /** aria-activedescendant of the controlling input or of the listbox. */
  ariaActiveDescendant: string | null;
  /** keyboard behaviour actually wired. */
  arrowMovesActive: boolean;
  homeEndJumps: boolean;
  enterActivates: boolean;
  escapeCloses: boolean;
}

export interface ListboxCheck {
  ok: boolean;
  missing: string[];
}

export function checkListboxAria(a: ListboxAria): ListboxCheck {
  const missing: string[] = [];
  if (a.listboxRole !== 'listbox') missing.push('listbox[role=listbox]');
  if (a.listboxId == null) missing.push('listbox[id]');
  if (!a.accessibleName || !a.accessibleName.trim()) missing.push('listbox[accessible-name]');
  if (a.itemRoles.length === 0) missing.push('items[role=option]');
  a.itemRoles.forEach((r, i) => {
    if (r !== 'option') missing.push(`items[${i}][role=option]`);
  });
  if (a.itemIds.length !== a.itemRoles.length) missing.push('items[id]');
  const selectedTrue = a.selectedStates.filter(Boolean).length;
  if (!a.multiSelect && selectedTrue > 1) missing.push('single-select:<=1[aria-selected=true]');
  if (a.selectedStates.length !== a.itemRoles.length) missing.push('items[aria-selected]');
  if (a.ariaActiveDescendant != null && a.itemIds.length > 0 && !a.itemIds.includes(a.ariaActiveDescendant)) {
    missing.push('activedescendant!=option[id]');
  }
  if (!a.arrowMovesActive) missing.push('ArrowUp/Down:move-active');
  if (!a.homeEndJumps) missing.push('Home/End:jump');
  if (!a.enterActivates) missing.push('Enter/Space:activate');
  if (!a.escapeCloses) missing.push('Escape:close');
  return { ok: missing.length === 0, missing };
}
