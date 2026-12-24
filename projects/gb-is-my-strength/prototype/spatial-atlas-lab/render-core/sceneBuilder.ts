/**
 * Pure deterministic SVG scene graph builders (L0, Tribes-12, REF09 Family, Gospels TimeNet, L2 Dual-Tree).
 * Zero DOM access, zero global state, zero silent truncation.
 */
import {
  getClusterFanSlice,
  getIndependentParentalEvidence,
  resolveBoundaryPersonId,
} from './sceneAdapter.ts';
import type {
  NormalizedGenealogySceneData,
  SceneDecoration,
  SceneEdge,
  SceneNode,
  ScenePerson,
  SceneRenderOptions,
  SceneThemeTokens,
  SvgScene,
} from './types.ts';

function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));
}

function truncate(s: string | null | undefined, max: number): string {
  const str = String(s ?? '').trim();
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

function resolvePerson(data: NormalizedGenealogySceneData, idOrPub: string | undefined): ScenePerson {
  const v1 = resolveBoundaryPersonId(idOrPub, data.publishableToV1Id, data.personById);
  if (v1 && data.personById.has(v1)) return data.personById.get(v1)!;
  throw new Error(`RenderCore resolvePerson failed for boundary id "${String(idOrPub)}"`);
}

// ── L0 Overview (REF04 editorial composition) ─────────────────────────────────
export function buildL0OverviewScene(
  data: NormalizedGenealogySceneData,
  options: SceneRenderOptions,
  tokens: SceneThemeTokens,
): SvgScene {
  const expanded = options.expandedFans instanceof Set
    ? options.expandedFans
    : new Set(options.expandedFans ?? []);
  const fanLimits = options.fanLimits ?? {};
  const decorations: SceneDecoration[] = [];
  const edges: SceneEdge[] = [];
  const nodes: SceneNode[] = [];

  const viewBox: [number, number, number, number] = [-790, -108, 1580, 1640];

  decorations.push(
    { kind: 'title', markup: `<text x="0" y="-66" text-anchor="middle" font-size="30" font-weight="700" letter-spacing="0.4" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">От Адама до Иисуса Христа</text>` },
    { kind: 'subtitle', markup: `<text x="0" y="-41" text-anchor="middle" font-size="13.5" fill="${tokens.gold}" font-style="italic" font-family="Georgia, 'Times New Roman', serif">Библейский атлас родословий · обзор L0 (REF04) · «Веер» раскрывает персон без сдвига хребта</text>` },
  );

  // Subtle editorial era bands from layout-l0.json
  const eraBands = data.layoutL0.eraBands ?? [
    { id: 'creation', label: 'Сотворение', y0: -14, y1: 105 },
    { id: 'antediluvian', label: 'Допотопный мир', y0: 120, y1: 248 },
    { id: 'postdiluvian', label: 'Послепотопный мир', y0: 264, y1: 355 },
    { id: 'patriarchs', label: 'Патриархи', y0: 372, y1: 875 },
    { id: 'kings', label: 'Царства', y0: 892, y1: 1140 },
    { id: 'incarnation', label: 'Воплощение', y0: 1156, y1: 1320 },
  ];
  for (const band of eraBands) {
    const h = band.y1 - band.y0;
    decorations.push({
      kind: 'era-band',
      markup: `<rect x="-740" y="${band.y0}" width="1480" height="${h}" rx="16" fill="${tokens.bgCardAlt}" opacity="${tokens.mode === 'dark' ? '0.28' : '0.35'}" stroke="${tokens.border}" stroke-width="0.6" stroke-dasharray="3 6"/>
        <text x="-722" y="${band.y0 + 20}" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="${tokens.inkMuted}" style="text-transform:uppercase">${esc(band.label)}</text>`,
    });
  }

  // Spine anchors mapped cleanly from publishableToV1Id
  const spineSpec: Array<{ pubId: string; y: number; sub: string; crest: string; hero?: boolean; w?: number; vt?: string }> = [
    { pubId: 'adam--gen-2-19', y: 42, sub: 'образ Божий', crest: 'tree' },
    { pubId: 'noah--gen-5-29', y: 178, sub: 'потоп и завет', crest: 'ark' },
    { pubId: 'shem--gen-5-32', y: 304, sub: 'родоначальник Симитов', crest: 'patriarch' },
    { pubId: 'abraham--gen-11-26', y: 438, sub: 'отец верующих', crest: 'star', vt: 'vt-anchor-abraham' },
    { pubId: 'isaac--gen-17-19', y: 572, sub: 'сын обетования', crest: 'patriarch' },
    { pubId: 'israel--gen-25-26', y: 712, sub: 'патриарх 12 колен', crest: 'ladder', w: 256, vt: 'vt-anchor-jacob' },
    { pubId: 'judah--gen-29-35', y: 848, sub: 'царское колено', crest: 'crown', vt: 'vt-anchor-judah' },
    { pubId: 'david--rut-4-17', y: 982, sub: 'царь Израиля', crest: 'crown', vt: 'vt-anchor-david' },
    { pubId: 'solomon--2sa-5-14', y: 1112, sub: 'строитель Храма', crest: 'crown' },
    { pubId: 'jesus--isa-7-14', y: 1255, sub: 'Мессия, Сын Давидов', crest: 'cross', hero: true, w: 280, vt: 'vt-anchor-jesus' },
  ];

  // Spine thematic route segments (0..7 messianic summary segments; final Solomon->Jesus link explicitly distinguishes legal-parent via Joseph)
  const legalRel = data.relations.find((r) => r.kind === 'legal-parent' || r.evidence.legal);
  const spineResolved = spineSpec.map((sp) => ({ ...sp, person: resolvePerson(data, sp.pubId) }));

  decorations.push({
    kind: 'spine-rail',
    markup: `<line x1="0" y1="42" x2="0" y2="1112" stroke="${tokens.goldSoft}" stroke-width="11" stroke-linecap="round" opacity="0.58"/>`,
  });

  for (let i = 0; i < spineResolved.length - 1; i++) {
    const cur = spineResolved[i];
    const nxt = spineResolved[i + 1];
    const y1 = cur.y + (cur.hero ? 38 : 31);
    const y2 = nxt.y - (nxt.hero ? 38 : 31);
    const isFinalLegal = i === spineResolved.length - 2;
    const midY = (y1 + y2) / 2;
    edges.push({
      id: `spine-seg:${cur.person.id}->${nxt.person.id}`,
      kind: isFinalLegal ? 'legal-parent' : 'golden-spine',
      fromId: `spine:${cur.person.id}`,
      toId: `spine:${nxt.person.id}`,
      path: isFinalLegal ? `M0,${y1} L0,${(midY - 10).toFixed(1)} M0,${(midY + 10).toFixed(1)} L0,${y2}` : `M0,${y1} L0,${y2}`,
      stroke: isFinalLegal ? tokens.cain : tokens.gold,
      strokeWidth: isFinalLegal ? 2.6 : 4.2,
      dashed: isFinalLegal,
      opacity: isFinalLegal ? 0.92 : 0.88,
      relationId: isFinalLegal ? legalRel?.id : undefined,
      evidenceStatus: isFinalLegal ? (legalRel?.evidence.refsStatus ?? 'editorially-reviewed') : 'editorially-reviewed',
      role: isFinalLegal ? 'legal' : undefined,
    });
    if (isFinalLegal) {
      decorations.push({
        kind: 'legend-pill',
        markup: `<rect x="-108" y="${(midY - 10).toFixed(1)}" width="216" height="20" rx="10" fill="${tokens.bgCardAlt}" stroke="${tokens.cain}" stroke-width="1.15"/>
          <text x="0" y="${(midY + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${tokens.cain}">по закону · Иосиф → Иисус (Мф 1:16)</text>`,
      });
    }
  }

  // Side thematic clusters anchored along the spine (matching REF04 cadence)
  const clusterSpecs: Array<{
    id: string; x: number; y: number; ay: number; title: string;
    col: string; crest: string; jumpView?: SvgScene['view']; pid?: string; disabled?: boolean;
  }> = [
    { id: 'antediluvian-patriarchs', x: -425, y: 10, ay: 42, title: 'Допотопные патриархи', col: tokens.accent, crest: 'tree', jumpView: 'dualtree', pid: 'enoch--gen-5-18' },
    { id: 'nations-of-noah', x: 425, y: 146, ay: 178, title: 'Народы от Ноя (Быт 10)', col: tokens.lk, crest: 'ark', jumpView: 'dualtree', pid: 'noah--gen-5-29' },
    { id: 'abraham-descendants', x: -425, y: 406, ay: 438, title: 'Потомки Авраама (REF09)', col: tokens.gold, crest: 'star', jumpView: 'family' },
    { id: 'ishmaelites', x: 425, y: 406, ay: 438, title: 'Измаильтяне (вне среза)', col: tokens.pending, crest: 'patriarch', disabled: true },
    { id: 'esau-edom', x: 425, y: 540, ay: 572, title: 'Исав / Едом', col: tokens.cain, crest: 'patriarch', jumpView: 'family' },
    { id: 'tribes-12', x: -425, y: 680, ay: 712, title: '12 колен Израиля (REF06)', col: tokens.accent, crest: 'grid', jumpView: 'tribes' },
    { id: 'levites', x: 425, y: 680, ay: 712, title: 'Левиты и священство', col: tokens.priest, crest: 'priest', jumpView: 'tribes' },
    { id: 'priests', x: -425, y: 950, ay: 982, title: 'Священники Завета', col: tokens.priest, crest: 'priest', jumpView: 'dualtree', pid: 'aaron--exo-4-14' },
    { id: 'house-of-david', x: 425, y: 950, ay: 982, title: 'Дом Давида', col: tokens.cain, crest: 'crown', jumpView: 'dualtree', pid: 'david--rut-4-17' },
    { id: 'matthew-1', x: -425, y: 1218, ay: 1255, title: 'Евангелие от Матфея 1', col: tokens.mt, crest: 'book', jumpView: 'gospels' },
    { id: 'luke-3', x: 425, y: 1218, ay: 1255, title: 'Евангелие от Луки 3', col: tokens.lk, crest: 'scroll', jumpView: 'gospels' },
  ];

  const expandedClusters: string[] = [];

  for (const cs of clusterSpecs) {
    const clusterState = data.clusterById.get(cs.id);
    const v2Count = clusterState?.v2Count ?? 0;
    const admittedCount = clusterState?.admittedCount ?? 0;
    const sx = cs.x < 0 ? cs.x + 132 : cs.x - 132;
    const outerX = cs.x < 0 ? cs.x - 132 : cs.x + 132;
    const dir = cs.x < 0 ? -1 : 1;
    const mx = sx * 0.48;

    edges.push({
      id: `l0-link:${cs.id}`,
      kind: 'cluster-link',
      fromId: 'spine',
      toId: `cluster:${cs.id}`,
      path: `M0,${cs.ay} C${mx},${cs.ay} ${mx},${cs.y + 32} ${sx},${cs.y + 32}`,
      stroke: cs.col,
      strokeWidth: 1.9,
      dashed: true,
      opacity: cs.disabled ? 0.42 : 0.78,
    });

    const isExpanded = expanded.has(cs.id) && admittedCount > 0;
    const limit = fanLimits[cs.id] ?? 10;
    const slice = getClusterFanSlice(data, cs.id, limit);

    if (admittedCount > 0 && !isExpanded) {
      // Multi-filament organic fan indicator (REF04 peripheral dots — purely decorative count preview)
      const nRays = Math.min(11, Math.max(4, admittedCount));
      for (let i = 0; i < nRays; i++) {
        const t = nRays === 1 ? 0 : i / (nRays - 1) - 0.5;
        const ang = t * 1.35;
        const rLen = 34 + (i % 3) * 14;
        const dx = outerX + dir * Math.cos(ang) * rLen;
        const dy = cs.y + 32 + Math.sin(ang) * (rLen * 0.95);
        edges.push({
          id: `fan-stub:${cs.id}:${i}`,
          kind: 'fan-branch',
          fromId: `cluster:${cs.id}`,
          toId: `fan-stub:${cs.id}:${i}`,
          path: `M${outerX},${cs.y + 32} Q${(outerX + dir * 18).toFixed(1)},${cs.y + 32} ${dx.toFixed(1)},${dy.toFixed(1)}`,
          stroke: cs.col,
          strokeWidth: 1.05,
          opacity: 0.48,
        });
        decorations.push({
          kind: 'legend-pill',
          markup: `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${i % 2 === 0 ? 3.2 : 2.3}" fill="${cs.col}" opacity="0.72"/>`,
        });
      }
    } else if (isExpanded) {
      expandedClusters.push(cs.id);
      const nPills = slice.shownIds.length;
      const cols = nPills <= 10 ? 1 : nPills <= 26 ? 2 : 3;
      const rowsPerCol = Math.ceil(nPills / cols);
      const pillW = cols === 1 ? 104 : cols === 2 ? 96 : 68;
      const pillH = 20;
      const rowStep = 23;
      const colStep = pillW + 6;
      const startOffset = cols === 1 ? 36 : cols === 2 ? 20 : 12;
      const colHeight = (rowsPerCol - 1) * rowStep;
      const topCenter = Math.max(36, Math.min(1340 - colHeight, cs.y + 32 - colHeight / 2));

      slice.shownIds.forEach((v1Id, idx) => {
        const person = data.personById.get(v1Id);
        if (!person) return;
        const colIdx = Math.floor(idx / rowsPerCol);
        const rowIdx = idx % rowsPerCol;
        const distFromOuter = startOffset + colIdx * colStep;
        const px = outerX + dir * distFromOuter;
        const py = topCenter + rowIdx * rowStep;
        const pillX = dir < 0 ? px - pillW : px;
        edges.push({
          id: `fan-edge:${cs.id}:${v1Id}`,
          kind: 'fan-branch',
          fromId: `cluster:${cs.id}`,
          toId: `fan-pill:${cs.id}:${v1Id}`,
          path: `M${outerX},${cs.y + 32} C${outerX + dir * 20},${cs.y + 32} ${(px - dir * 16).toFixed(1)},${py.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)}`,
          stroke: cs.col,
          strokeWidth: 1.25,
          opacity: 0.72,
        });
        nodes.push({
          id: `fan-pill:${cs.id}:${v1Id}`,
          kind: 'fan-pill',
          personId: v1Id,
          clusterId: cs.id,
          action: 'select-person',
          x: pillX,
          y: py - pillH / 2,
          w: pillW,
          h: pillH,
          title: truncate(person.name.ru, cols === 1 ? 14 : cols === 2 ? 12 : 8),
          stroke: cs.col,
          ariaLabel: `${person.name.ru} (${cs.title})`,
        });
      });

      // Explicit progressive reveal pill when admittedCount > shownIds.length (Fixes Finding #3!)
      if (slice.hasMore) {
        const moreY = Math.min(1375, topCenter + colHeight + 22);
        const moreW = 128;
        const moreX = dir < 0 ? outerX - startOffset - moreW : outerX + startOffset;
        nodes.push({
          id: `fan-more:${cs.id}`,
          kind: 'fan-more',
          clusterId: cs.id,
          action: 'fan-more',
          x: moreX,
          y: moreY,
          w: moreW,
          h: 22,
          title: `+ ещё ${slice.remainingCount} (все ${slice.totalAdmitted})`,
          stroke: tokens.gold,
          ariaLabel: `Показать остальных участников кластера ${cs.title}: осталось ${slice.remainingCount} из ${slice.totalAdmitted}`,
        });
      }
    }

    const subText = cs.disabled
      ? `${v2Count} в v2 · 0 в publishable`
      : cs.id === 'matthew-1'
        ? `${data.matthew.length} шагов · царская линия`
        : cs.id === 'luke-3'
          ? `${data.luke.length} шагов · до Адама`
          : `${admittedCount} в publishable · ${v2Count} в v2`;

    nodes.push({
      id: `cluster:${cs.id}`,
      kind: 'cluster',
      clusterId: cs.id,
      personId: cs.pid ? (resolveBoundaryPersonId(cs.pid, data.publishableToV1Id, data.personById) ?? undefined) : undefined,
      jumpView: cs.jumpView,
      action: cs.disabled ? undefined : 'jump-view',
      x: cs.x - 132,
      y: cs.y,
      w: 264,
      h: 64,
      title: cs.title,
      subtitle: subText,
      crest: cs.crest,
      stroke: cs.col,
      dashed: cs.disabled,
      disabled: cs.disabled,
      evidenceStatus: cs.disabled ? 'unadmitted' : 'editorially-reviewed',
      ariaLabel: `${cs.title}: ${subText}`,
    });

    if (admittedCount > 0) {
      const toggleX = cs.x < 0 ? cs.x - 126 : cs.x + 18;
      const toggleLabel = isExpanded
        ? `Свернуть (${slice.shownIds.length}/${admittedCount})`
        : `Веер · ${admittedCount}`;
      nodes.push({
        id: `fan-toggle:${cs.id}`,
        kind: 'fan-toggle',
        clusterId: cs.id,
        action: 'toggle-fan',
        x: toggleX,
        y: cs.y - 13,
        w: 108,
        h: 20,
        title: toggleLabel,
        stroke: cs.col,
        hero: isExpanded,
        ariaLabel: `${isExpanded ? 'Свернуть' : 'Раскрыть'} веер ${cs.title} (${admittedCount} персон)`,
      });
    }
  }

  // Render golden spine nodes LAST so spine stays centered and unobscured
  for (const sp of spineSpec) {
    const person = resolvePerson(data, sp.pubId);
    const w = sp.w ?? 226;
    const h = sp.hero ? 76 : 62;
    nodes.push({
      id: `spine:${person.id}`,
      kind: sp.hero ? 'hero' : 'spine',
      personId: person.id,
      action: 'select-person',
      x: -w / 2,
      y: sp.y - h / 2,
      w,
      h,
      title: person.name.ru,
      subtitle: sp.sub,
      hebrew: person.name.he ?? null,
      ref: person.ref ?? undefined,
      crest: sp.crest,
      stroke: tokens.gold,
      hero: Boolean(sp.hero),
      vtName: sp.vt,
      evidenceStatus: 'editorially-reviewed',
      ariaLabel: `${person.name.ru} — ${sp.sub}`,
    });
  }

  // Make all 11 outside-cluster persons explicitly discoverable at the bottom of L0 (MAX ATLAS seam requirement!)
  if (data.outsideClusterIds.length > 0) {
    const trayY = 1338;
    const cols = 6;
    const chipW = 112;
    const gap = 10;
    const totalW = cols * chipW + (cols - 1) * gap;
    decorations.push({
      kind: 'outside-tray',
      markup: `<rect x="-430" y="${trayY}" width="860" height="84" rx="14" fill="${tokens.bgPanel}" stroke="${tokens.borderStrong}" stroke-width="1" stroke-dasharray="4 3"/>
        <text x="0" y="${trayY + 19}" text-anchor="middle" font-size="11" font-weight="700" fill="${tokens.gold}">Вне 14 кластеров (${data.outsideClusterIds.length} персон publishable — прямая навигация)</text>`,
    });
    data.outsideClusterIds.forEach((v1Id, idx) => {
      const p = data.personById.get(v1Id);
      if (!p) return;
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const rowCount = row === 0 ? Math.min(cols, data.outsideClusterIds.length) : data.outsideClusterIds.length - cols;
      const rowStartX = -((rowCount * chipW + (rowCount - 1) * gap) / 2);
      const cx = rowStartX + col * (chipW + gap);
      const cy = trayY + 28 + row * 25;
      nodes.push({
        id: `outside:${v1Id}`,
        kind: 'fan-pill',
        personId: v1Id,
        action: 'navigate-outside',
        x: cx,
        y: cy,
        w: chipW,
        h: 21,
        title: truncate(p.name.ru, 14),
        stroke: tokens.borderStrong,
        ariaLabel: `${p.name.ru} (вне кластеров)`,
      });
    });
  }

  return {
    view: 'l0',
    title: 'Библейский атлас родословий',
    subtitle: `${data.stats.publishablePersons} персон publishable · ${data.outsideClusterIds.length} вне кластеров`,
    viewBox,
    decorations,
    edges,
    nodes,
    meta: {
      focusPersonId: resolvePerson(data, options.focusPersonId ?? 'david').id,
      truncatedCount: 0,
      expandedClusters,
    },
  };
}

// ── L1: 12 Tribes Radial Wheel (REF06, independent paternal vs maternal status) ──
export function buildTribes12Scene(
  data: NormalizedGenealogySceneData,
  options: SceneRenderOptions,
  tokens: SceneThemeTokens,
): SvgScene {
  const jacob = resolvePerson(data, data.layoutTribes12.center.id);
  const viewBox: [number, number, number, number] = [-620, -455, 1340, 910];
  const decorations: SceneDecoration[] = [];
  const edges: SceneEdge[] = [];
  const nodes: SceneNode[] = [];
  const R = 295;

  const motherColorMap: Record<string, string> = {
    'Лия': '#6f8442',
    'Рахиль': '#8f5e84',
    'Валла': '#4f8295',
    'Зелфа': '#a67449',
  };

  // Compute independent counts
  let fatherReviewed = 0;
  let fatherPending = 0;
  let motherAdmitted = 0;
  for (const sonRaw of data.layoutTribes12.sons) {
    const son = resolvePerson(data, sonRaw.id);
    const ev = getIndependentParentalEvidence(data, son.id);
    if (ev.fatherStatus === 'editorially-reviewed') fatherReviewed++;
    else fatherPending++;
    if (ev.motherAdmitted) motherAdmitted++;
  }

  decorations.push(
    { kind: 'title', markup: `<text x="-70" y="-402" text-anchor="middle" font-size="27" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">12 колен Израиля (REF06)</text>` },
    { kind: 'subtitle', markup: `<text x="-70" y="-376" text-anchor="middle" font-size="12.5" fill="${tokens.gold}" font-style="italic">Связь отца: ${fatherReviewed} reviewed / ${fatherPending} pending (независимо от матери: ${motherAdmitted}/12 в publishable)</text>` },
    { kind: 'ring', markup: `<circle cx="-70" cy="0" r="${R}" fill="none" stroke="${tokens.gold}" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.48"/>
      <circle cx="-70" cy="0" r="142" fill="none" stroke="${tokens.border}" stroke-width="0.9" opacity="0.5"/>` },
  );

  const cx0 = -70;
  const cy0 = 0;

  data.layoutTribes12.sons.forEach((sonRaw, idx) => {
    const son = resolvePerson(data, sonRaw.id);
    const ev = getIndependentParentalEvidence(data, son.id);
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 12;
    const sx = cx0 + Math.cos(ang) * R;
    const sy = cy0 + Math.sin(ang) * R;

    const isMessianic = Boolean(sonRaw.messianic);
    const isPriestly = Boolean(sonRaw.priestly);
    const spokeColor = isMessianic ? tokens.cain : isPriestly ? tokens.mt : tokens.accent;
    // Finding #4 fix: radial line style reflects ACTUAL father relation status, NOT mother admission!
    const fatherIsReviewed = ev.fatherStatus === 'editorially-reviewed';
    edges.push({
      id: `tribe-spoke:${son.id}`,
      relationId: ev.fatherRel?.id,
      kind: 'tribe-spoke',
      fromId: `tribe-center:${jacob.id}`,
      toId: `tribe:${son.id}`,
      path: `M${cx0},${cy0} L${sx.toFixed(1)},${sy.toFixed(1)}`,
      stroke: spokeColor,
      strokeWidth: isMessianic || isPriestly ? 2.6 : 1.6,
      dashed: !fatherIsReviewed,
      opacity: fatherIsReviewed ? 0.9 : 0.68,
      evidenceStatus: ev.fatherStatus,
      role: 'father',
    });

    const momLabel = ev.motherAdmitted && ev.motherPerson
      ? ev.motherPerson.name.ru
      : `${sonRaw.mother} (pending)`;
    const momCol = motherColorMap[sonRaw.mother] ?? tokens.inkMuted;
    const badgeText = isMessianic
      ? `→ Мессия · отец: ${fatherIsReviewed ? 'reviewed' : 'pending'}`
      : isPriestly
        ? `священство · отец: ${fatherIsReviewed ? 'reviewed' : 'pending'}`
        : `отец: ${fatherIsReviewed ? 'reviewed' : 'pending'}`;

    nodes.push({
      id: `tribe:${son.id}`,
      kind: 'tribe',
      personId: son.id,
      action: 'select-person',
      x: sx - 78,
      y: sy - 31,
      w: 156,
      h: 62,
      title: son.name.ru,
      subtitle: `${momLabel} · ${sonRaw.ref}`,
      badge: badgeText,
      orderNumber: sonRaw.order,
      stroke: spokeColor,
      dashed: !fatherIsReviewed,
      evidenceStatus: ev.fatherStatus,
      relationId: ev.fatherRel?.id,
      vtName: isMessianic ? 'vt-anchor-judah' : undefined,
      ariaLabel: `${sonRaw.order}. ${son.name.ru} — мать: ${momLabel}, отец: ${ev.fatherStatus}`,
    });
  });

  nodes.push({
    id: `tribe-center:${jacob.id}`,
    kind: 'hero',
    personId: jacob.id,
    action: 'select-person',
    x: cx0 - 112,
    y: cy0 - 40,
    w: 224,
    h: 80,
    title: 'Иаков (Израиль)',
    subtitle: '12 родоначальников',
    hebrew: jacob.name.he ?? null,
    ref: jacob.ref ?? 'Быт 35:10',
    crest: 'ladder',
    stroke: tokens.gold,
    hero: true,
    vtName: 'vt-anchor-jacob',
    ariaLabel: 'Иаков (Израиль), центр 12 колен',
  });

  // Right-side REF06 editorial callouts: Levi priesthood & Judah Messianic chain
  nodes.push({
    id: 'callout:priestly',
    kind: 'callout',
    personId: resolvePerson(data, 'levi--gen-29-34').id,
    action: 'select-person',
    x: 345,
    y: -210,
    w: 295,
    h: 132,
    title: 'Священническая линия (Левий)',
    subtitle: 'Чис 3:5–10 · связь с Иаковом: reviewed',
    badge: 'Гирсониты · Каафиты · Мерариты',
    crest: 'priest',
    stroke: tokens.mt,
    ariaLabel: 'Священническая линия от Левия',
  });

  nodes.push({
    id: 'callout:messianic',
    kind: 'callout',
    personId: resolvePerson(data, 'judah--gen-29-35').id,
    action: 'select-person',
    x: 345,
    y: 10,
    w: 295,
    h: 168,
    title: 'Мессианская линия (Иуда)',
    subtitle: 'Быт 49:10 · Лк 3:33 · Мф 1:3',
    badge: 'Фарес → Есром → Арам → … → Иисус Христос',
    crest: 'crown',
    stroke: tokens.cain,
    ariaLabel: 'Мессианская линия от Иуды',
  });

  return {
    view: 'tribes',
    title: '12 колен Израиля (REF06)',
    subtitle: `Отец (Иаков): ${fatherReviewed} reviewed, ${fatherPending} pending · Матери: ${motherAdmitted}/12 admitted`,
    viewBox,
    decorations,
    edges,
    nodes,
    footerLinks: [
      { label: 'Открыть карту уделов 12 колен (Shvatim) →', href: './cartography-atlas.html#route=shvatim&tribe=judah' },
    ],
    meta: {
      focusPersonId: jacob.id,
      childTotalCount: data.layoutTribes12.sons.length,
      truncatedCount: 0,
      expandedClusters: [],
    },
  };
}

// ── L1: REF09 Editorial Family Specimen (Abraham → Isaac → Jacob & 4 Wives → 12 Sons) ──
export function buildFamilySpecimenScene(
  data: NormalizedGenealogySceneData,
  options: SceneRenderOptions,
  tokens: SceneThemeTokens,
): SvgScene {
  const viewBox: [number, number, number, number] = [-630, -88, 1260, 880];
  const decorations: SceneDecoration[] = [];
  const edges: SceneEdge[] = [];
  const nodes: SceneNode[] = [];

  const abraham = resolvePerson(data, 'abraham--gen-11-26');
  const sarah = resolvePerson(data, 'sarah--gen-11-29');
  const isaac = resolvePerson(data, 'isaac--gen-17-19');
  const rebekah = resolvePerson(data, 'rebekah--gen-22-23');
  const jacob = resolvePerson(data, 'israel--gen-25-26');
  const leah = resolvePerson(data, 'leah--gen-29-16');
  const rachel = resolvePerson(data, 'rachel--gen-29-6');

  decorations.push(
    { kind: 'title', markup: `<text x="0" y="-48" text-anchor="middle" font-size="28" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">Авраам и его семья (REF09 · честный срез)</text>` },
    { kind: 'subtitle', markup: `<text x="0" y="-22" text-anchor="middle" font-size="12.5" fill="${tokens.gold}" font-style="italic">Полные 12 сыновей Иакова кликабельны · символические гербы без вымышленных портретов · пунктир = v2-draft / pending</text>` },
  );

  // Generation 1: Abraham + Sarah
  nodes.push({
    id: `fam:${abraham.id}`,
    kind: 'hero',
    personId: abraham.id,
    action: 'select-person',
    x: -290,
    y: 12,
    w: 245,
    h: 92,
    title: abraham.name.ru,
    subtitle: 'Патриарх, друг Божий',
    hebrew: abraham.name.he ?? null,
    ref: abraham.ref ?? 'Быт 12:1–25:11',
    badge: 'reviewed',
    crest: 'star',
    stroke: tokens.gold,
    hero: true,
    vtName: 'vt-anchor-abraham',
    evidenceStatus: 'editorially-reviewed',
    ariaLabel: `${abraham.name.ru} — патриарх`,
  });
  nodes.push({
    id: `fam:${sarah.id}`,
    kind: 'person',
    personId: sarah.id,
    action: 'select-person',
    x: 45,
    y: 12,
    w: 235,
    h: 92,
    title: `${sarah.name.ru} (Сара)`,
    subtitle: 'Жена Авраама, мать Исаака',
    hebrew: sarah.name.he ?? null,
    ref: sarah.ref ?? 'Быт 17:15–19',
    badge: 'reviewed',
    crest: 'matriarch',
    stroke: tokens.gold,
    evidenceStatus: 'editorially-reviewed',
    ariaLabel: `${sarah.name.ru} — жена завета`,
  });
  // Marriage double-ring connector Abraham <-> Sarah
  edges.push({
    id: 'fam-spouse:abraham-sarah',
    kind: 'spouse',
    fromId: `fam:${abraham.id}`,
    toId: `fam:${sarah.id}`,
    path: 'M-45,58 L45,58 M0,58 L0,148 M0,148 L-152,148 L-152,184',
    stroke: tokens.gold,
    strokeWidth: 2.2,
    opacity: 0.85,
  });
  decorations.push({
    kind: 'marriage-glyph',
    markup: `<circle cx="-6" cy="58" r="6.5" fill="${tokens.bgCard}" stroke="${tokens.gold}" stroke-width="1.5"/>
      <circle cx="6" cy="58" r="6.5" fill="none" stroke="${tokens.gold}" stroke-width="1.5"/>`,
  });

  // Side v2-draft branches: Hagar -> Ishmael, Keturah
  edges.push(
    {
      id: 'fam-draft:hagar',
      kind: 'spouse',
      fromId: `fam:${abraham.id}`,
      toId: 'fam-draft:hagar',
      path: 'M-290,58 C-395,58 -455,112 -455,184',
      stroke: tokens.cain,
      strokeWidth: 1.6,
      dashed: true,
      opacity: 0.72,
      evidenceStatus: 'unadmitted',
    },
    {
      id: 'fam-draft:keturah',
      kind: 'spouse',
      fromId: `fam:${abraham.id}`,
      toId: 'fam-draft:keturah',
      path: 'M280,58 C395,58 455,112 455,184',
      stroke: tokens.pending,
      strokeWidth: 1.6,
      dashed: true,
      opacity: 0.72,
      evidenceStatus: 'unadmitted',
    },
  );
  nodes.push({
    id: 'fam-draft:hagar',
    kind: 'person',
    x: -575,
    y: 184,
    w: 225,
    h: 82,
    title: 'Агарь → Измаил',
    subtitle: '12 князей (вне publishable)',
    ref: 'Быт 16:1–16',
    badge: 'v2-draft',
    crest: 'matriarch',
    stroke: tokens.cain,
    dashed: true,
    disabled: true,
    evidenceStatus: 'unadmitted',
    ariaLabel: 'Агарь и Измаил — в черновике v2-draft',
  });
  nodes.push({
    id: 'fam-draft:keturah',
    kind: 'person',
    x: 350,
    y: 184,
    w: 225,
    h: 82,
    title: 'Хеттура → Мадиам',
    subtitle: 'сыновья от Хеттуры (v2-draft)',
    ref: 'Быт 25:1–4',
    badge: 'v2-draft',
    crest: 'matriarch',
    stroke: tokens.pending,
    dashed: true,
    disabled: true,
    evidenceStatus: 'unadmitted',
    ariaLabel: 'Хеттура — в черновике v2-draft',
  });

  // Generation 2: Isaac + Rebekah (both in publishable!)
  nodes.push({
    id: `fam:${isaac.id}`,
    kind: 'person',
    personId: isaac.id,
    action: 'select-person',
    x: -270,
    y: 184,
    w: 235,
    h: 90,
    title: isaac.name.ru,
    subtitle: 'Сын обетования',
    hebrew: isaac.name.he ?? null,
    ref: isaac.ref ?? 'Быт 21:1–7',
    badge: 'reviewed',
    crest: 'patriarch',
    stroke: tokens.gold,
    evidenceStatus: 'editorially-reviewed',
    ariaLabel: `${isaac.name.ru} — сын обетования`,
  });
  nodes.push({
    id: `fam:${rebekah.id}`,
    kind: 'person',
    personId: rebekah.id,
    action: 'select-person',
    x: 35,
    y: 184,
    w: 235,
    h: 90,
    title: rebekah.name.ru,
    subtitle: 'Жена Исаака (вне кластеров)',
    hebrew: rebekah.name.he ?? null,
    ref: rebekah.ref ?? 'Быт 24:15–67',
    badge: 'reviewed',
    crest: 'matriarch',
    stroke: tokens.accent,
    evidenceStatus: 'editorially-reviewed',
    ariaLabel: `${rebekah.name.ru} — жена Исаака`,
  });
  edges.push({
    id: 'fam-spouse:isaac-rebekah',
    kind: 'spouse',
    fromId: `fam:${isaac.id}`,
    toId: `fam:${rebekah.id}`,
    path: 'M-35,229 L35,229 M0,229 L0,334',
    stroke: tokens.gold,
    strokeWidth: 2.2,
    opacity: 0.85,
  });
  decorations.push({
    kind: 'marriage-glyph',
    markup: `<circle cx="-6" cy="229" r="6.5" fill="${tokens.bgCard}" stroke="${tokens.gold}" stroke-width="1.5"/>
      <circle cx="6" cy="229" r="6.5" fill="none" stroke="${tokens.gold}" stroke-width="1.5"/>`,
  });

  // Generation 3: Jacob (Israel) + Esau badge
  const esau = resolvePerson(data, 'esau--gen-25-25');
  edges.push({
    id: 'fam-parent:isaac-esau',
    kind: 'parent',
    fromId: `fam:${isaac.id}`,
    toId: `fam:${esau.id}`,
    path: 'M0,305 L285,305 L285,334',
    stroke: tokens.cain,
    strokeWidth: 1.5,
    dashed: true,
    opacity: 0.72,
  });
  nodes.push({
    id: `fam:${esau.id}`,
    kind: 'person',
    personId: esau.id,
    action: 'select-person',
    x: 185,
    y: 334,
    w: 205,
    h: 78,
    title: `${esau.name.ru} (Едом)`,
    subtitle: 'Брат-близнец Иакова',
    hebrew: esau.name.he ?? null,
    ref: esau.ref ?? 'Быт 25:25',
    badge: 'pending',
    crest: 'patriarch',
    stroke: tokens.cain,
    dashed: true,
    evidenceStatus: 'relation-level-review-pending',
    ariaLabel: `${esau.name.ru} — родоначальник Едома`,
  });

  nodes.push({
    id: `fam:${jacob.id}`,
    kind: 'hero',
    personId: jacob.id,
    action: 'select-person',
    x: -140,
    y: 330,
    w: 280,
    h: 92,
    title: 'Иаков (Израиль)',
    subtitle: 'Отец 12 колен · 2 жены pub · 2 draft',
    hebrew: jacob.name.he ?? null,
    ref: jacob.ref ?? 'Быт 25:26–49',
    badge: '12/12 сыновей',
    crest: 'ladder',
    stroke: tokens.gold,
    hero: true,
    vtName: 'vt-anchor-jacob',
    evidenceStatus: 'editorially-reviewed',
    ariaLabel: 'Иаков (Израиль) — все 12 сыновей',
  });

  // Generation 4: 4 Maternal Group Containers (REF09 layout) with clickable real son chips!
  const maternalGroups = [
    {
      id: 'leah',
      title: leah.name.ru,
      sub: 'Первая жена · Быт 29:16',
      personId: leah.id,
      draft: false,
      x: -580,
      w: 310,
      col: '#6f8442',
      sons: ['reuben--gen-29-32', 'simeon--gen-29-33', 'levi--gen-29-34', 'judah--gen-29-35', 'issachar--gen-30-18', 'zebulun--gen-30-20'],
      extraDraft: 'Дина (Быт 34 · v2-draft)',
    },
    {
      id: 'rachel',
      title: rachel.name.ru,
      sub: 'Возлюбленная жена · Быт 29:18',
      personId: rachel.id,
      draft: false,
      x: -245,
      w: 230,
      col: '#8f5e84',
      sons: ['joseph--gen-30-24', 'benjamin--gen-35-18'],
    },
    {
      id: 'bilhah',
      title: 'Валла (v2-draft)',
      sub: 'Служанка Рахили · Быт 30:3',
      personId: undefined,
      draft: true,
      x: 10,
      w: 265,
      col: '#4f8295',
      sons: ['dan--gen-30-6', 'naphtali--gen-30-8'],
    },
    {
      id: 'zilpah',
      title: 'Зелфа (v2-draft)',
      sub: 'Служанка Лии · Быт 30:9',
      personId: undefined,
      draft: true,
      x: 300,
      w: 265,
      col: '#a67449',
      sons: ['gad--gen-30-11', 'asher--gen-30-13'],
    },
  ];

  for (const grp of maternalGroups) {
    const gxCenter = grp.x + grp.w / 2;
    edges.push({
      id: `fam-mat:${grp.id}`,
      kind: 'parent',
      fromId: `fam:${jacob.id}`,
      toId: `fam-group:${grp.id}`,
      path: `M0,422 L0,455 L${gxCenter.toFixed(1)},455 L${gxCenter.toFixed(1)},486`,
      stroke: grp.col,
      strokeWidth: grp.draft ? 1.6 : 2.1,
      dashed: grp.draft,
      opacity: grp.draft ? 0.72 : 0.88,
      evidenceStatus: grp.draft ? 'unadmitted' : 'editorially-reviewed',
    });

    const cols = grp.sons.length >= 4 ? 2 : 1;
    const rows = Math.ceil(grp.sons.length / cols);
    const chipW = cols === 2 ? 136 : grp.w - 28;
    const chipH = 32;
    const boxH = 82 + rows * (chipH + 8) + (grp.extraDraft ? 28 : 0);

    const subChips = grp.sons.map((pubId, idx) => {
      const son = resolvePerson(data, pubId);
      const ev = getIndependentParentalEvidence(data, son.id);
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const sx = grp.x + 14 + c * (chipW + 10);
      const sy = 556 + r * (chipH + 8);
      return {
        personId: son.id,
        label: son.name.ru,
        refsStatus: ev.fatherStatus,
        x: sx,
        y: sy,
        w: chipW,
        h: chipH,
      };
    });

    nodes.push({
      id: `fam-group:${grp.id}`,
      kind: 'group-box',
      personId: grp.personId,
      action: grp.personId ? 'select-person' : undefined,
      x: grp.x,
      y: 486,
      w: grp.w,
      h: boxH,
      title: grp.title,
      subtitle: grp.sub,
      badge: grp.extraDraft,
      crest: 'matriarch',
      stroke: grp.col,
      dashed: grp.draft,
      evidenceStatus: grp.draft ? 'unadmitted' : 'editorially-reviewed',
      subChips,
      ariaLabel: `${grp.title}: ${grp.sons.length} сыновей`,
    });
  }

  return {
    view: 'family',
    title: 'Семья Авраама (REF09 · честный срез)',
    subtitle: 'Все 12 сыновей Иакова с реальной доказательностью',
    viewBox,
    decorations,
    edges,
    nodes,
    meta: {
      focusPersonId: jacob.id,
      childTotalCount: 12,
      truncatedCount: 0,
      expandedClusters: [],
    },
  };
}

// ── L1: Gospels TimeNet Synchronization (Matthew 42 ↔ Luke 76) ───────────────
export function buildGospelsSyncScene(
  data: NormalizedGenealogySceneData,
  options: SceneRenderOptions,
  tokens: SceneThemeTokens,
): SvgScene {
  const viewBox: [number, number, number, number] = [-530, -82, 1060, 825];
  const decorations: SceneDecoration[] = [];
  const edges: SceneEdge[] = [];
  const nodes: SceneNode[] = [];

  const mtSet = new Set(data.matthew.map((m) => m.personId).filter(Boolean));
  const sharedCount = new Set(data.luke.filter((l) => l.personId && mtSet.has(l.personId)).map((l) => l.personId)).size;

  decorations.push(
    { kind: 'title', markup: `<text x="0" y="-42" text-anchor="middle" font-size="25" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">Синхронизация Мф 1 (${data.matthew.length}) и Лк 3 (${data.luke.length})</text>` },
    { kind: 'subtitle', markup: `<text x="0" y="-16" text-anchor="middle" font-size="12.5" fill="${tokens.gold}" font-style="italic">${sharedCount} общих ID · без автосклейки омонимов · 2/116 текстовых развилок (Илий, Каинан LXX)</text>` },
    { kind: 'legend-pill', markup: `<text x="-275" y="18" text-anchor="middle" font-size="14.5" font-weight="700" fill="${tokens.mt}">Матфей 1:1–17 (${data.matthew.length} шагов)</text>
      <text x="275" y="18" text-anchor="middle" font-size="14.5" font-weight="700" fill="${tokens.lk}">Лука 3:23–38 (${data.luke.length} шагов)</text>` },
  );

  const rows = [
    { mLabel: '— (до Авраама не приводится)', mId: '', lLabel: 'Адам → … → Фарра (20 шагов · Быт 5/11)', lId: 'adam--gen-2-19', bridge: 'luke-only' },
    { mLabel: '1. Авраам → Исаак → Иаков → Иуда', mId: 'abraham--gen-11-26', lLabel: 'Авраам → Исаак → Иаков → Иуда', lId: 'abraham--gen-11-26', bridge: 'shared', tag: '14 общих якорей' },
    { mLabel: 'Фарес → … → Вооз → Овид → Иессей', mId: 'perez--gen-38-29', lLabel: 'Фарес → … → Вооз → Овид → Иессей', lId: 'perez--gen-38-29', bridge: 'shared' },
    { mLabel: '14. Давид (царь)', mId: 'david--rut-4-17', lLabel: 'Давид (царь)', lId: 'david--rut-4-17', bridge: 'shared', hero: true },
    { mLabel: '15. Соломон → цари Иудеи (14 имён)', mId: 'solomon--2sa-5-14', lLabel: 'Нафан → потомки вне трона (20 имён)', lId: 'nathan--2sa-5-14', bridge: 'fork', tag: 'ветвление от Давида' },
    { mLabel: 'Иехония → Салафииль → Зоровавель (Мф)', mId: 'shealtiel--1ch-3-17', lLabel: 'Нирий → Салафииль → Зоровавель (Лк)', lId: '', bridge: 'homonym', tag: 'не склеено (омонимы)' },
    { mLabel: 'Авиуд → … → Елеазар → Матфан (9 имён)', mId: 'matthan--mat-1-15', lLabel: 'Риса → … → Мелхий → Матфат (17 имён)', lId: '', bridge: 'fork' },
    { mLabel: '40. Иаков (отец Иосифа)', mId: 'jacob--mat-1-15', lLabel: 'Илий (no-publishable-relation)', lId: 'heli--luk-3-23', bridge: 'cain', tag: 'текстовая развилка (Лк 3:23)' },
    { mLabel: '41. Иосиф (legal-parent)', mId: 'joseph--mat-1-16', lLabel: 'Иосиф («как думали»)', lId: 'joseph--mat-1-16', bridge: 'shared' },
    { mLabel: '42. Иисус Христос (Мессия)', mId: 'jesus--isa-7-14', lLabel: 'Иисус Христос', lId: 'jesus--isa-7-14', bridge: 'shared', hero: true },
  ];

  rows.forEach((rw, idx) => {
    const y = 38 + idx * 61;
    const mV1 = rw.mId ? (resolveBoundaryPersonId(rw.mId, data.publishableToV1Id, data.personById) ?? undefined) : undefined;
    const lV1 = rw.lId ? (resolveBoundaryPersonId(rw.lId, data.publishableToV1Id, data.personById) ?? undefined) : undefined;

    if (rw.bridge === 'shared' || rw.bridge === 'cain' || rw.bridge === 'homonym') {
      const col = rw.bridge === 'shared' ? tokens.gold : tokens.cain;
      edges.push({
        id: `gospel-bridge:${idx}`,
        kind: 'gospel-bridge',
        fromId: `mt:${idx}`,
        toId: `lk:${idx}`,
        path: rw.tag
          ? `M-112,${y + 23} L-94,${y + 23} M94,${y + 23} L112,${y + 23}`
          : `M-112,${y + 24} C-40,${y + 24} 40,${y + 24} 112,${y + 24}`,
        stroke: col,
        strokeWidth: rw.hero ? 2.8 : 1.9,
        dashed: rw.bridge !== 'shared',
        opacity: 0.85,
      });
    }
    if (rw.tag) {
      const col = rw.bridge === 'shared' ? tokens.gold : tokens.cain;
      decorations.push({
        kind: 'legend-pill',
        markup: `<rect x="-94" y="${y + 12}" width="188" height="22" rx="11" fill="${tokens.bgCardAlt}" stroke="${col}" stroke-width="1"/>
          <text x="0" y="${y + 26.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${col}">${esc(rw.tag)}</text>`,
      });
    }
    nodes.push({
      id: `mt:${idx}`,
      kind: 'gospel-step',
      personId: mV1,
      action: mV1 ? 'select-person' : undefined,
      x: -440,
      y,
      w: 328,
      h: 48,
      title: rw.mLabel,
      subtitle: mV1 ? 'Матфей 1' : undefined,
      stroke: tokens.mt,
      hero: rw.hero,
      disabled: !mV1,
      ariaLabel: rw.mLabel,
    });
    nodes.push({
      id: `lk:${idx}`,
      kind: 'gospel-step',
      personId: lV1,
      action: lV1 ? 'select-person' : undefined,
      x: 112,
      y,
      w: 328,
      h: 48,
      title: rw.lLabel,
      subtitle: lV1 ? 'Лука 3' : 'без ID в Мф',
      stroke: rw.bridge === 'cain' ? tokens.cain : tokens.lk,
      hero: rw.hero,
      dashed: rw.bridge === 'cain',
      disabled: !lV1,
      evidenceStatus: rw.bridge === 'cain' ? 'unadmitted' : undefined,
      ariaLabel: rw.lLabel,
    });
  });

  decorations.push({
    kind: 'banner',
    markup: `<rect x="-440" y="656" width="880" height="32" rx="10" fill="${tokens.bgCardAlt}" stroke="${tokens.cain}" stroke-width="1" stroke-dasharray="4 3"/>
      <text x="0" y="676" text-anchor="middle" font-size="11.5" fill="${tokens.cain}">Текстовые утверждения без пары в publishable (2/116): Лк 3:23 (Иосиф ↔ Илий) и Лк 3:36 (Сала ↔ Каинан LXX)</text>`,
  });

  return {
    view: 'gospels',
    title: 'Синхронизация Мф 1 и Лк 3 (TimeNet)',
    subtitle: `${sharedCount} общих якорей · 2/116 несопоставленных развилок`,
    viewBox,
    decorations,
    edges,
    nodes,
    meta: {
      focusPersonId: resolvePerson(data, options.focusPersonId ?? 'david').id,
      truncatedCount: 0,
      expandedClusters: [],
    },
  };
}

// ── L2: Dual-Tree A(x) ∪ D(x) (Fixes Finding #2: NO 8-child cap + parent-aware grandparent links!) ──
export function buildDualTreeScene(
  data: NormalizedGenealogySceneData,
  options: SceneRenderOptions,
  tokens: SceneThemeTokens,
): SvgScene {
  const center = resolvePerson(data, options.focusPersonId ?? 'david');
  const parentRels = (data.parentsByChild.get(center.id) ?? []).filter((r) => data.personById.has(r.from));
  const childRels = (data.childrenByParent.get(center.id) ?? []).filter((r) => data.personById.has(r.to));
  const spouseRels = (data.spousesByPerson.get(center.id) ?? []).filter((r) => {
    const otherId = r.from === center.id ? r.to : r.from;
    return data.personById.has(otherId);
  });

  // Derive grandparent edges preserving exact parent identity (NO blind convergence on (0,145)!)
  const gpPairs: Array<{ gp: ScenePerson; parent: ScenePerson; rel: (typeof parentRels)[number] }> = [];
  const seenGpPerParent = new Set<string>();
  for (const pRel of parentRels) {
    const parent = data.personById.get(pRel.from);
    if (!parent) continue;
    for (const gpRel of data.parentsByChild.get(parent.id) ?? []) {
      const gp = data.personById.get(gpRel.from);
      if (!gp) continue;
      const key = `${gp.id}->${parent.id}`;
      if (!seenGpPerParent.has(key)) {
        seenGpPerParent.add(key);
        gpPairs.push({ gp, parent, rel: gpRel });
      }
    }
  }

  // Multi-row layout for children when > 6 so ALL children (e.g. Jacob's 12/12!) render with 0 truncation & 0 overlap
  const childCols = childRels.length > 6 ? 6 : Math.max(1, childRels.length);
  const childRows = Math.max(1, Math.ceil(childRels.length / childCols));
  const totalHeight = 620 + (childRows - 1) * 76;
  const viewBox: [number, number, number, number] = [-600, -140, 1200, totalHeight];
  const decorations: SceneDecoration[] = [];
  const edges: SceneEdge[] = [];
  const nodes: SceneNode[] = [];

  decorations.push(
    { kind: 'title', markup: `<text x="0" y="-92" text-anchor="middle" font-size="25" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">L2 Двойное дерево A(x) ∪ D(x): ${esc(center.name.ru)}</text>` },
    { kind: 'subtitle', markup: `<text x="0" y="-66" text-anchor="middle" font-size="12.5" fill="${tokens.gold}" font-style="italic">Предки сверху (с сохранением родителя) · Дети снизу (${childRels.length}/${childRels.length}, без обрезки) · Супруги сбоку</text>` },
  );

  // Place parents cleanly
  const pGap = Math.min(240, 760 / Math.max(1, parentRels.length));
  const pStartX = -((parentRels.length - 1) * pGap) / 2;
  const parentPos = new Map<string, { x: number; y: number }>();

  parentRels.forEach((rel, idx) => {
    const p = data.personById.get(rel.from)!;
    const x = pStartX + idx * pGap;
    const y = 135;
    parentPos.set(p.id, { x, y });
    const isLegal = rel.kind === 'legal-parent';
    const isReviewed = rel.evidence?.refsStatus === 'editorially-reviewed';
    const col = isLegal ? tokens.cain : rel.role === 'mother' ? tokens.accent : tokens.gold;
    edges.push({
      id: `l2-par:${rel.id}`,
      relationId: rel.id,
      kind: isLegal ? 'legal-parent' : 'parent',
      fromId: `l2-p:${p.id}`,
      toId: `l2-center:${center.id}`,
      path: `M${x},${y + 54} C${x},${y + 92} 0,${y + 92} 0,256`,
      stroke: col,
      strokeWidth: isLegal || !isReviewed ? 1.8 : 2.3,
      dashed: isLegal || !isReviewed,
      opacity: 0.85,
      evidenceStatus: rel.evidence?.refsStatus,
      role: rel.role,
    });
    nodes.push({
      id: `l2-p:${p.id}`,
      kind: 'person',
      personId: p.id,
      action: 'select-person',
      x: x - 86,
      y,
      w: 172,
      h: 54,
      title: p.name.ru,
      subtitle: `${isLegal ? 'юрид. отец' : rel.role === 'mother' ? 'мать' : 'отец'} · ${isReviewed ? 'reviewed' : 'pending'}`,
      ref: p.ref ?? undefined,
      stroke: col,
      dashed: isLegal || !isReviewed,
      evidenceStatus: rel.evidence?.refsStatus,
      relationId: rel.id,
      ariaLabel: `${p.name.ru} (${rel.role ?? rel.kind})`,
    });
  });

  // Place grandparents with EXACT parent-identity edge targeting `parentPos.get(pair.parent.id)`!
  const gpGap = Math.min(185, 1020 / Math.max(1, gpPairs.length));
  const gpStartX = -((gpPairs.length - 1) * gpGap) / 2;
  gpPairs.forEach((pair, idx) => {
    const gx = gpStartX + idx * gpGap;
    const gy = 8;
    const pAnchor = parentPos.get(pair.parent.id) ?? { x: 0, y: 135 };
    const isReviewed = pair.rel.evidence?.refsStatus === 'editorially-reviewed';
    const col = pair.rel.role === 'mother' ? tokens.accent : tokens.lk;
    edges.push({
      id: `l2-gp:${pair.rel.id}:${pair.parent.id}`,
      relationId: pair.rel.id,
      kind: 'grandparent-link',
      parentId: pair.parent.id,
      fromId: `l2-gp:${pair.gp.id}:${idx}`,
      toId: `l2-p:${pair.parent.id}`,
      path: `M${gx},${gy + 50} C${gx},${gy + 88} ${pAnchor.x},${pAnchor.y - 36} ${pAnchor.x},${pAnchor.y}`,
      stroke: col,
      strokeWidth: 1.5,
      dashed: !isReviewed,
      opacity: 0.72,
      evidenceStatus: pair.rel.evidence?.refsStatus,
      role: pair.rel.role,
    });
    nodes.push({
      id: `l2-gp:${pair.gp.id}:${idx}`,
      kind: 'person',
      personId: pair.gp.id,
      action: 'select-person',
      x: gx - 80,
      y: gy,
      w: 160,
      h: 50,
      title: pair.gp.name.ru,
      subtitle: `${pair.rel.role === 'mother' ? 'бабушка' : 'дед'} (${pair.parent.name.ru})`,
      stroke: col,
      dashed: !isReviewed,
      evidenceStatus: pair.rel.evidence?.refsStatus,
      relationId: pair.rel.id,
      ariaLabel: `${pair.gp.name.ru} — родитель ${pair.parent.name.ru}`,
    });
  });

  // Spouses right of center
  spouseRels.forEach((rel, idx) => {
    const oid = rel.from === center.id ? rel.to : rel.from;
    const sp = data.personById.get(oid)!;
    const sx = 195 + idx * 175;
    const sy = 264;
    edges.push({
      id: `l2-sp:${rel.id}`,
      relationId: rel.id,
      kind: 'spouse',
      fromId: `l2-center:${center.id}`,
      toId: `l2-sp:${sp.id}`,
      path: `M130,295 L${sx},295`,
      stroke: tokens.cain,
      strokeWidth: 1.8,
      dashed: true,
      opacity: 0.85,
      evidenceStatus: rel.evidence?.refsStatus,
    });
    nodes.push({
      id: `l2-sp:${sp.id}`,
      kind: 'person',
      personId: sp.id,
      action: 'select-person',
      x: sx,
      y: sy,
      w: 158,
      h: 62,
      title: sp.name.ru,
      subtitle: `супруг(а) · ${rel.evidence?.refsStatus === 'editorially-reviewed' ? 'reviewed' : 'pending'}`,
      ref: sp.ref ?? undefined,
      crest: 'matriarch',
      stroke: tokens.cain,
      evidenceStatus: rel.evidence?.refsStatus,
      relationId: rel.id,
      ariaLabel: `${sp.name.ru} (супруг/а)`,
    });
  });

  // ALL children rendered cleanly (0 silent cap!)
  const cellW = 176;
  const colGap = 14;
  childRels.forEach((rel, idx) => {
    const ch = data.personById.get(rel.to)!;
    const row = Math.floor(idx / childCols);
    const col = idx % childCols;
    const itemsInRow = row === childRows - 1 ? childRels.length - row * childCols : childCols;
    const rowWidth = itemsInRow * cellW + (itemsInRow - 1) * colGap;
    const cx = -rowWidth / 2 + col * (cellW + colGap) + cellW / 2;
    const cy = 408 + row * 74;
    const isLegal = rel.kind === 'legal-parent';
    const isReviewed = rel.evidence?.refsStatus === 'editorially-reviewed';
    const stroke = isLegal ? tokens.cain : tokens.accent;

    edges.push({
      id: `l2-ch:${rel.id}`,
      relationId: rel.id,
      kind: isLegal ? 'legal-parent' : 'parent',
      fromId: `l2-center:${center.id}`,
      toId: `l2-ch:${ch.id}`,
      path: `M0,334 C0,368 ${cx},${cy - 26} ${cx},${cy}`,
      stroke,
      strokeWidth: isReviewed ? 2.1 : 1.5,
      dashed: isLegal || !isReviewed,
      opacity: 0.78,
      evidenceStatus: rel.evidence?.refsStatus,
      role: rel.role,
    });
    nodes.push({
      id: `l2-ch:${ch.id}`,
      kind: 'person',
      personId: ch.id,
      action: 'select-person',
      x: cx - cellW / 2,
      y: cy,
      w: cellW,
      h: 54,
      title: ch.name.ru,
      subtitle: `${isLegal ? 'юрид.' : (rel.role ?? 'потомок')} · ${isReviewed ? 'reviewed' : 'pending'}`,
      ref: ch.ref ?? undefined,
      stroke,
      dashed: isLegal || !isReviewed,
      evidenceStatus: rel.evidence?.refsStatus,
      relationId: rel.id,
      ariaLabel: `${ch.name.ru} (${isReviewed ? 'reviewed' : 'pending'})`,
    });
  });

  // Center focus hero node
  nodes.push({
    id: `l2-center:${center.id}`,
    kind: 'hero',
    personId: center.id,
    action: 'select-person',
    x: -130,
    y: 256,
    w: 260,
    h: 78,
    title: center.name.ru,
    subtitle: `${center.ref ?? 'фокус'} · детей: ${childRels.length}`,
    hebrew: center.name.he ?? null,
    crest: 'star',
    stroke: tokens.gold,
    hero: true,
    evidenceStatus: 'editorially-reviewed',
    ariaLabel: `${center.name.ru} — центральный узел`,
  });

  return {
    view: 'dualtree',
    title: `L2 Двойное дерево: ${center.name.ru}`,
    subtitle: `${parentRels.length} предков · ${childRels.length} детей (без усечения)`,
    viewBox,
    decorations,
    edges,
    nodes,
    meta: {
      focusPersonId: center.id,
      childTotalCount: childRels.length,
      truncatedCount: 0,
      expandedClusters: [],
    },
  };
}

export function buildGenealogyScene(
  data: NormalizedGenealogySceneData,
  options: SceneRenderOptions,
  tokens: SceneThemeTokens,
): SvgScene {
  switch (options.view) {
    case 'l0': return buildL0OverviewScene(data, options, tokens);
    case 'tribes': return buildTribes12Scene(data, options, tokens);
    case 'family': return buildFamilySpecimenScene(data, options, tokens);
    case 'gospels': return buildGospelsSyncScene(data, options, tokens);
    case 'dualtree': return buildDualTreeScene(data, options, tokens);
  }
}

/** Pure miniature SVG markup for the real graph minimap (no more empty beige box!). */
export function buildMinimapContent(scene: SvgScene, tokens: SceneThemeTokens): string {
  const edgePaths = scene.edges.slice(0, 60).map((e) =>
    `<path d="${e.path}" fill="none" stroke="${e.stroke}" stroke-width="4" opacity="0.4"/>`
  ).join('');
  const nodeRects = scene.nodes.map((n) =>
    `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12" fill="${n.hero ? tokens.goldBright : n.stroke}" opacity="${n.hero ? '0.9' : '0.55'}"/>`
  ).join('');
  return `${edgePaths}${nodeRects}`;
}
