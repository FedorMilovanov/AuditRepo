/**
 * Pure label-ordering seam for MapEngine's existing declutter pass.
 *
 * This module chooses which already-rendered label gets first refusal on space.
 * It deliberately does not render, measure, mirror, hide, or move SVG labels.
 * The MapEngine remains the sole owner of those operations.
 */

const PLACE_ROLE_RANK = Object.freeze({
  focus: 0,
  context: 1,
});

const NON_PLACE_RANK = Object.freeze({
  waypoint: 3,
  annotation: 4,
});

/**
 * MapEngine-compatible hierarchy: active dossier is handled by the comparator;
 * within rank, focus places, context places, other places, waypoints, then annotations.
 *
 * @param {{kind?: 'place'|'waypoint'|'annotation', role?: string}} item
 * @returns {number}
 */
export function labelRank({ kind = 'place', role, storyRole } = {}) {
  if (kind === 'waypoint') return NON_PLACE_RANK.waypoint;
  if (kind === 'annotation') return NON_PLACE_RANK.annotation;
  if (kind !== 'place') throw new TypeError(`Unknown label kind: ${kind}`);
  const resolvedRole = role ?? storyRole ?? '';
  return Object.hasOwn(PLACE_ROLE_RANK, resolvedRole) ? PLACE_ROLE_RANK[resolvedRole] : 2;
}

function activeOrder(item) {
  const active = item.isActive ?? item.active;
  return active === true || active === 0 ? 0 : 1;
}

function rankOrder(item) {
  return Number.isFinite(item.rank) ? item.rank : labelRank(item);
}

/**
 * Stable comparator for already measured label candidates. It accepts the
 * MapEngine's current `isActive`, `rank`, and `area` fields directly; `active`,
 * `kind`, and `role`/`storyRole` are available for standalone callers/fixtures.
 * Lower active/rank values win; among equal tiers, larger painted boxes go first.
 * Exact ties return zero so the caller's stable sort retains authored/source order.
 *
 * @param {{active?: boolean|0|1, isActive?: 0|1, kind?: string, role?: string, storyRole?: string, rank?: number, area?: number}} a
 * @param {{active?: boolean|0|1, isActive?: 0|1, kind?: string, role?: string, storyRole?: string, rank?: number, area?: number}} b
 * @returns {number}
 */
export function compareLabelPriority(a, b) {
  const activeDelta = activeOrder(a) - activeOrder(b);
  if (activeDelta) return activeDelta;

  const rankDelta = rankOrder(a) - rankOrder(b);
  if (rankDelta) return rankDelta;

  const areaA = Number.isFinite(a.area) ? a.area : 0;
  const areaB = Number.isFinite(b.area) ? b.area : 0;
  return areaB - areaA;
}

/** Return a sorted copy; source order is preserved for exact ties. */
export function orderLabelCandidates(items) {
  return [...items].sort(compareLabelPriority);
}
