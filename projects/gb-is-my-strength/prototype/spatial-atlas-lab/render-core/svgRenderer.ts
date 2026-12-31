/**
 * Pure DOM-agnostic SVG serializer + lightweight DOM interaction binder.
 * No global state, works identically in Node SSR/tests and Chromium browser.
 */
import { renderCrestGlyph } from './themeTokens.ts';
import type { SceneEdge, SceneNode, SceneThemeTokens, SvgScene } from './types.ts';

function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
}

export function renderSceneDefs(tokens: SceneThemeTokens): string {
  return `<defs>
    <linearGradient id="gSpine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${tokens.goldBright}"/>
      <stop offset="50%" stop-color="${tokens.gold}"/>
      <stop offset="100%" stop-color="${tokens.goldBright}"/>
    </linearGradient>
    <radialGradient id="christGlow">
      <stop offset="0%" stop-color="${tokens.goldBright}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${tokens.goldBright}" stop-opacity="0"/>
    </radialGradient>
    <filter id="cardDrop" x="-8%" y="-10%" width="116%" height="126%">
      <feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="${tokens.shadowColor}"/>
    </filter>
  </defs>`;
}

export function renderSceneEdge(edge: SceneEdge): string {
  const dash = edge.dashed ? ' stroke-dasharray="5 4"' : '';
  const op = typeof edge.opacity === 'number' ? ` opacity="${edge.opacity}"` : '';
  const relAttr = edge.relationId ? ` data-relation-id="${esc(edge.relationId)}"` : '';
  const parAttr = edge.parentId ? ` data-parent-id="${esc(edge.parentId)}"` : '';
  const evAttr = edge.evidenceStatus ? ` data-evidence-status="${esc(edge.evidenceStatus)}"` : '';
  return `<path data-edge-id="${esc(edge.id)}" data-edge-kind="${esc(edge.kind)}"${relAttr}${parAttr}${evAttr} d="${esc(edge.path)}" fill="none" stroke="${esc(edge.stroke)}" stroke-width="${edge.strokeWidth}"${dash}${op} stroke-linecap="round"/>`;
}

function renderStatusPill(x: number, y: number, status: string | undefined, tokens: SceneThemeTokens): string {
  if (!status) return '';
  const isRev = status === 'editorially-reviewed';
  const isPend = status === 'relation-level-review-pending';
  const isMixed = status === 'mixed';
  const isDraft = status === 'unadmitted';
  const col = isRev ? tokens.reviewed : isDraft ? tokens.cain : tokens.pending;
  const label = isRev ? 'reviewed' : isPend ? 'pending' : isMixed ? 'mixed' : isDraft ? 'v2-draft' : 'unconfirmed';
  return `<g class="ev-pill" data-evidence-status="${esc(status)}">
    <rect x="${x - 62}" y="${y}" width="62" height="15" rx="7.5" fill="${tokens.bgCardAlt}" stroke="${col}" stroke-width="0.9"/>
    <text x="${x - 31}" y="${y + 10.5}" text-anchor="middle" font-size="8.2" font-weight="700" fill="${col}" font-family="system-ui, -apple-system, sans-serif">${label}</text>
  </g>`;
}

export function renderSceneNode(node: SceneNode, tokens: SceneThemeTokens): string {
  const interactive = Boolean(node.action && !node.disabled);
  const hitCls = interactive ? 'node-hit' : 'node-static';
  const spineCls = node.kind === 'spine' || node.kind === 'hero' ? ' l0-spine-card' : '';
  const fanCls = node.kind === 'fan-pill' ? ' fan-member' : node.kind === 'fan-toggle' ? ' fan-toggle' : node.kind === 'fan-more' ? ' fan-more' : '';
  const roleAttrs = interactive ? ` tabindex="0" role="button"` : '';
  const vtStyle = node.vtName ? ` style="view-transition-name:${esc(node.vtName)}"` : '';
  const dataAttrs = [
    `data-node-id="${esc(node.id)}"`,
    `data-node-kind="${esc(node.kind)}"`,
    node.personId ? `data-person-id="${esc(node.personId)}"` : '',
    node.clusterId ? `data-cluster-id="${esc(node.clusterId)}"` : '',
    node.action ? `data-action="${esc(node.action)}"` : '',
    node.jumpView ? `data-jump-view="${esc(node.jumpView)}"` : '',
    node.relationId ? `data-relation-id="${esc(node.relationId)}"` : '',
    node.evidenceStatus ? `data-evidence-status="${esc(node.evidenceStatus)}"` : '',
    node.kind === 'spine' || node.kind === 'hero' ? `data-spine-id="${esc(node.personId || node.id)}"` : '',
    `aria-label="${esc(node.ariaLabel)}"`,
  ].filter(Boolean).join(' ');

  const dash = node.dashed ? ' stroke-dasharray="5 3.5"' : '';
  const fill = node.fill ?? (node.hero ? tokens.bgCard : tokens.bgCard);

  // Fan toggle & fan more compact pills
  if (node.kind === 'fan-toggle' || node.kind === 'fan-more' || node.kind === 'fan-pill') {
    const isActiveToggle = node.kind === 'fan-toggle' && node.hero;
    const pillFill = isActiveToggle ? tokens.gold : node.kind === 'fan-more' ? tokens.goldSoft : tokens.bgCard;
    const textCol = isActiveToggle ? tokens.heroTextOnGold : tokens.ink;
    return `<g class="${hitCls}${fanCls}" ${dataAttrs}${roleAttrs}>
      <rect x="${node.x.toFixed(1)}" y="${node.y.toFixed(1)}" width="${node.w}" height="${node.h}" rx="${node.h / 2}" fill="${pillFill}" stroke="${node.stroke}" stroke-width="1.25"/>
      <text x="${(node.x + node.w / 2).toFixed(1)}" y="${(node.y + node.h * 0.68).toFixed(1)}" text-anchor="middle" font-size="9.8" font-weight="700" fill="${textCol}" font-family="system-ui, -apple-system, sans-serif">${esc(node.title)}</text>
    </g>`;
  }

  // Group box (REF09 maternal group container with real clickable subChips!)
  if (node.kind === 'group-box') {
    const chipsMarkup = (node.subChips ?? []).map((ch) => {
      const chRev = ch.refsStatus === 'editorially-reviewed';
      const chStatusLabel = chRev ? 'reviewed' : ch.refsStatus === 'relation-level-review-pending' ? 'pending' : ch.refsStatus === 'unadmitted' ? 'v2-draft' : 'unconfirmed';
      return `<g class="node-hit" data-action="select-person" data-person-id="${esc(ch.personId)}" data-evidence-status="${esc(ch.refsStatus)}" tabindex="0" role="button" aria-label="${esc(ch.label)} (${chStatusLabel})">
        <rect x="${ch.x.toFixed(1)}" y="${ch.y.toFixed(1)}" width="${ch.w}" height="${ch.h}" rx="10" fill="${tokens.bgCardAlt}" stroke="${node.stroke}" stroke-width="1.15" ${chRev ? '' : 'stroke-dasharray="3.5 2.5"'}/>
        <circle cx="${(ch.x + 12).toFixed(1)}" cy="${(ch.y + ch.h / 2).toFixed(1)}" r="3.4" fill="${chRev ? tokens.reviewed : 'none'}" stroke="${chRev ? tokens.reviewed : tokens.pending}" stroke-width="1.3"/>
        <text x="${(ch.x + 22).toFixed(1)}" y="${(ch.y + ch.h / 2 + 4).toFixed(1)}" font-size="12" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">${esc(ch.label)}</text>
      </g>`;
    }).join('');
    const extraY = node.y + node.h - 14;
    return `<g class="node-group" ${dataAttrs}>
      <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="14" fill="${fill}" stroke="${node.stroke}" stroke-width="1.8"${dash} filter="url(#cardDrop)"/>
      <g transform="translate(${node.x + 24},${node.y + 26})">${renderCrestGlyph(node.crest, node.stroke, tokens.bgCardAlt)}</g>
      <text x="${node.x + 44}" y="${node.y + 25}" font-size="14.5" font-weight="700" fill="${node.stroke}" font-family="Georgia, 'Times New Roman', serif">${esc(node.title)}</text>
      ${node.subtitle ? `<text x="${node.x + 44}" y="${node.y + 42}" font-size="10.5" fill="${tokens.inkSoft}" font-style="italic">${esc(node.subtitle)}</text>` : ''}
      ${chipsMarkup}
      ${node.badge ? `<text x="${node.x + node.w / 2}" y="${extraY}" text-anchor="middle" font-size="11" fill="${tokens.cain}" font-style="italic">${esc(node.badge)}</text>` : ''}
    </g>`;
  }

  // Tribe wheel card (REF06)
  if (node.kind === 'tribe') {
    return `<g class="${hitCls}" ${dataAttrs}${roleAttrs}${vtStyle}>
      <rect x="${node.x.toFixed(1)}" y="${node.y.toFixed(1)}" width="${node.w}" height="${node.h}" rx="12" fill="${fill}" stroke="${node.stroke}" stroke-width="1.7"${dash} filter="url(#cardDrop)"/>
      <circle cx="${(node.x + 17).toFixed(1)}" cy="${(node.y + 18).toFixed(1)}" r="10.5" fill="${node.stroke}"/>
      <text x="${(node.x + 17).toFixed(1)}" y="${(node.y + 22).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${node.orderNumber ?? ''}</text>
      <text x="${(node.x + node.w / 2 + 8).toFixed(1)}" y="${(node.y + 24).toFixed(1)}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">${esc(node.title)}</text>
      <text x="${(node.x + node.w / 2).toFixed(1)}" y="${(node.y + 44).toFixed(1)}" text-anchor="middle" font-size="10" fill="${tokens.inkSoft}">${esc(node.subtitle ?? '')}</text>
      ${node.badge ? `<text x="${(node.x + node.w / 2).toFixed(1)}" y="${(node.y + node.h + 15).toFixed(1)}" text-anchor="middle" font-size="10.2" font-style="italic" fill="${node.stroke}">${esc(node.badge)}</text>` : ''}
    </g>`;
  }

  // Standard editorial card (spine, hero, cluster, person, callout, gospel-step)
  const hasCrest = Boolean(node.crest) && node.h >= 56;
  const textLeft = hasCrest ? node.x + 48 : node.x + node.w / 2;
  const anchor = hasCrest ? 'start' : 'middle';
  const titleY = node.hebrew ? node.y + 24 : node.subtitle ? node.y + node.h * 0.43 : node.y + node.h * 0.57;
  const availPx = Math.max(60, node.w - (hasCrest ? 58 : 20));
  const maxSubChars = Math.max(16, Math.floor(availPx / 5.3));
  const rawSub = [node.subtitle, node.ref].filter(Boolean).join(' · ');
  const fittedSub = rawSub.length > maxSubChars ? `${rawSub.slice(0, maxSubChars - 1)}…` : rawSub;
  const fittedBadge = node.badge && node.badge.length > maxSubChars ? `${node.badge.slice(0, maxSubChars - 1)}…` : node.badge;

  return `<g class="${hitCls}${spineCls}" ${dataAttrs}${roleAttrs}${vtStyle}>
    <title>${esc([node.title, node.subtitle, node.ref].filter(Boolean).join(' — '))}</title>
    ${node.hero ? `<ellipse cx="${node.x + node.w / 2}" cy="${node.y + node.h / 2}" rx="${node.w * 0.72}" ry="${node.h * 1.15}" fill="url(#christGlow)"/>` : ''}
    <rect x="${node.x.toFixed(1)}" y="${node.y.toFixed(1)}" width="${node.w}" height="${node.h}" rx="${node.hero ? 16 : 12}" fill="${fill}" stroke="${node.stroke}" stroke-width="${node.hero ? 2.4 : 1.55}"${dash} filter="url(#cardDrop)"/>
    ${node.hero ? `<rect x="${(node.x + 4).toFixed(1)}" y="${(node.y + 4).toFixed(1)}" width="${node.w - 8}" height="${node.h - 8}" rx="12" fill="none" stroke="${tokens.gold}" stroke-width="0.9" opacity="0.7"/>` : ''}
    ${hasCrest ? `<g transform="translate(${(node.x + 24).toFixed(1)},${(node.y + node.h / 2).toFixed(1)})">${renderCrestGlyph(node.crest, node.stroke, tokens.bgCardAlt)}</g>` : ''}
    <text x="${textLeft.toFixed(1)}" y="${titleY.toFixed(1)}" text-anchor="${anchor}" font-size="${node.hero ? 16.5 : 13.8}" font-weight="700" fill="${tokens.ink}" font-family="Georgia, 'Times New Roman', serif">${esc(node.title)}</text>
    ${node.hebrew ? `<text x="${textLeft.toFixed(1)}" y="${(node.y + 41).toFixed(1)}" text-anchor="${anchor}" font-size="12" fill="${tokens.gold}" lang="he">${esc(node.hebrew)}</text>` : ''}
    ${fittedSub ? `<text x="${textLeft.toFixed(1)}" y="${(node.hebrew ? node.y + 58 : node.y + node.h * 0.74).toFixed(1)}" text-anchor="${anchor}" font-size="10.2" fill="${node.disabled ? tokens.cain : tokens.inkSoft}" font-style="italic">${esc(fittedSub)}</text>` : ''}
    ${fittedBadge && node.kind === 'callout' ? `<text x="${textLeft.toFixed(1)}" y="${(node.y + node.h - 18).toFixed(1)}" text-anchor="${anchor}" font-size="10.2" fill="${node.stroke}" font-weight="600">${esc(fittedBadge)}</text>` : ''}
    ${node.kind === 'person' && node.evidenceStatus ? renderStatusPill(node.x + node.w - 8, node.y + 7, node.evidenceStatus, tokens) : ''}
  </g>`;
}

export function renderSceneBodyMarkup(scene: SvgScene, tokens: SceneThemeTokens): string {
  const deco = scene.decorations.map((d) => d.markup).join('\n');
  const edges = scene.edges.map((e) => renderSceneEdge(e)).join('\n');
  const nodes = scene.nodes.map((n) => renderSceneNode(n, tokens)).join('\n');
  const footer = (scene.footerLinks ?? []).map((fl, i) =>
    `<a href="${esc(fl.href)}" class="carto-jump-link">
      <rect x="-265" y="${372 + i * 40}" width="390" height="34" rx="17" fill="${tokens.gold}"/>
      <text x="-70" y="${393 + i * 40}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${tokens.heroTextOnGold}" font-family="system-ui, sans-serif">${esc(fl.label)}</text>
    </a>`
  ).join('\n');

  return `<g data-layer="decorations">${deco}</g>
    <g data-layer="edges">${edges}</g>
    <g data-layer="nodes">${nodes}</g>
    ${footer ? `<g data-layer="footer">${footer}</g>` : ''}`;
}

export function renderFullSvgDocument(scene: SvgScene, tokens: SceneThemeTokens): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${scene.viewBox.join(' ')}" role="img" aria-label="${esc(scene.title)}">
    ${renderSceneDefs(tokens)}
    <rect x="${scene.viewBox[0]}" y="${scene.viewBox[1]}" width="${scene.viewBox[2]}" height="${scene.viewBox[3]}" fill="${tokens.bgCanvasCenter}"/>
    ${renderSceneBodyMarkup(scene, tokens)}
  </svg>`;
}
