/**
 * Bounded native-friendly HTML/SVG family-card component.
 *
 * API: renderFamilyComposition(model) -> HTML fragment. `model` is a view-model with
 * anchor, reviewed spouse edges, reviewed mother groups, a separate no-mother-edge
 * status bucket, per-person mother/father evidence and summary counts. The renderer
 * does not inspect raw Product records, infer edges, normalize IDs or own camera/state;
 * callers map the canonical adapter once at their scene boundary and retain opaque
 * relation IDs/evidence refs. IDs in the view model must use one consistent namespace;
 * this pinned lab fixture uses publishable IDs, not Product runtime IDs. Runtime styles
 * are in specimen.css; no dependencies. Product should port nodes into its native renderer,
 * not inject this string with unsanitized innerHTML.
 */
const escapeHtml = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const icon = {
  reviewed: '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="m4 10 4 4 8-9"/></svg>',
  pending: '<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="10" r="6.5"/><path d="M10 3.5a6.5 6.5 0 0 1 6.5 6.5"/></svg>',
  absent: '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 4h8l4 4v8H4z"/><path d="M12 4v4h4"/></svg>',
  spouse: '<svg aria-hidden="true" viewBox="0 0 28 20"><circle cx="10" cy="10" r="6"/><circle cx="18" cy="10" r="6"/></svg>',
  spine: '<svg aria-hidden="true" viewBox="0 0 40 40"><path d="M20 4v32M20 11 11 7M20 18l9-5M20 27l-8 5M20 34l8 3"/><circle cx="20" cy="11" r="2"/><circle cx="20" cy="20" r="2"/><circle cx="20" cy="29" r="2"/></svg>',
};

function evidenceText(relation, absentLabel) {
  if (!relation) return `<span class="evidence-state evidence-state--absent">${escapeHtml(absentLabel)}</span>`;
  const refs = relation.refs?.length ? relation.refs.map(escapeHtml).join(' · ') : 'ссылки evidence отсутствуют';
  const note = relation.note ? `<p class="evidence-note">${escapeHtml(relation.note)}</p>` : '';
  const source = relation.source && typeof relation.source === 'object'
    ? Object.entries(relation.source).map(([key, value]) => `${key}=${value}`).join(' · ')
    : '';
  const metadata = [relation.authority, relation.provenanceClass, source].filter(Boolean)
    .map(value => `<small class="evidence-authority">${escapeHtml(value)}</small>`).join('');
  return `<span class="evidence-state evidence-state--${escapeHtml(relation.state)}">${escapeHtml(relation.statusLabel)}</span>
    <span class="evidence-refs">${refs}</span>${metadata}${note}`;
}

function renderChild(child) {
  const motherBadge = child.mother
    ? `<span class="relation-badge relation-badge--reviewed">${icon.reviewed}<span>Мать · проверено</span></span>`
    : `<span class="relation-badge relation-badge--absent">${icon.absent}<span>Материнского ребра нет</span></span>`;
  const fatherBadge = child.father.state === 'reviewed'
    ? `<span class="relation-badge relation-badge--reviewed">${icon.reviewed}<span>Отец · текстовая генеалогия</span></span>`
    : `<span class="relation-badge relation-badge--pending">${icon.pending}<span>Отец · ожидает проверки</span></span>`;
  const motherDetails = evidenceText(child.mother, 'В relations.json материнское ребро отсутствует; это не pending-связь.');
  const fatherDetails = evidenceText(child.father, '');
  const motherAttrs = child.mother
    ? `data-mother-person-id="${escapeHtml(child.mother.personId)}"${child.mother.relationId ? ` data-mother-relation-id="${escapeHtml(child.mother.relationId)}"` : ''}`
    : '';
  const fatherAttrs = child.father.relationId ? `data-father-relation-id="${escapeHtml(child.father.relationId)}"` : '';

  return `<article class="person-card" data-person-id="${escapeHtml(child.id)}" data-mother-status="${child.mother ? 'reviewed' : 'absent'}" data-father-status="${escapeHtml(child.father.state)}" ${motherAttrs} ${fatherAttrs}>
    <div class="person-card__top"><span class="order-index">${String(child.order).padStart(2, '0')}</span><span class="record-type">person record</span></div>
    <h4>${escapeHtml(child.name)}</h4>
    <p class="person-ref">${escapeHtml(child.firstRef)} <span>· запись персоны</span></p>
    <div class="relation-badges">${motherBadge}${fatherBadge}</div>
    <details class="evidence-details">
      <summary>Связи и источники</summary>
      <dl>
        <div><dt>Мать</dt><dd>${motherDetails}</dd></div>
        <div><dt>Отец</dt><dd>${fatherDetails}</dd></div>
      </dl>
    </details>
  </article>`;
}

function renderMotherFamily(family) {
  const children = family.children.map(renderChild).join('');
  return `<section class="family-card family-card--${escapeHtml(family.key)}" data-group-kind="reviewed-mother" data-mother-id="${escapeHtml(family.mother.id)}" aria-labelledby="family-${escapeHtml(family.key)}">
    <header class="family-card__header">
      <span class="family-card__mark" aria-hidden="true">${escapeHtml(family.mother.name.slice(0, 1))}</span>
      <div class="family-card__heading">
        <p class="eyebrow">Материнские связи · reviewed × ${family.children.length}</p>
        <h3 id="family-${escapeHtml(family.key)}">${escapeHtml(family.mother.name)}</h3>
        <p>${escapeHtml(family.mother.id)}</p>
      </div>
      <span class="family-card__count" aria-label="${family.children.length} проверенных материнских связей">${String(family.children.length).padStart(2, '0')}</span>
    </header>
    <p class="family-card__refs">${escapeHtml(family.referenceSummary)}</p>
    <div class="person-grid">${children}</div>
  </section>`;
}

function renderUnassignedStatus(status) {
  const children = status.children.map(renderChild).join('');
  return `<section class="status-card" data-group-kind="data-status" aria-labelledby="unassigned-heading">
    <header class="status-card__header">
      <span class="status-card__mark" aria-hidden="true">${icon.absent}</span>
      <div>
        <p class="eyebrow">Статус корпуса · не семейная группа</p>
        <h3 id="unassigned-heading">Материнская запись отсутствует</h3>
        <p>${status.children.length} записи без материнского relation edge</p>
      </div>
    </header>
    <p class="status-card__note">Отсутствие ребра не означает «ожидает проверки» и не позволяет вывести мать из layout-подписей.</p>
    <div class="person-grid person-grid--status">${children}</div>
  </section>`;
}

function renderSpouse(spouse) {
  const relationId = spouse.relationId ? ` data-relation-id="${escapeHtml(spouse.relationId)}"` : '';
  const note = spouse.note ? `<p class="evidence-note">${escapeHtml(spouse.note)}</p>` : '';
  const authority = [spouse.authority, spouse.provenanceClass].filter(Boolean)
    .map(value => `<small class="evidence-authority">${escapeHtml(value)}</small>`).join('');
  return `<article class="spouse-card" data-relation-kind="spouse" data-relation-status="${escapeHtml(spouse.state)}"${relationId}>
    <span class="spouse-card__glyph">${icon.spouse}</span>
    <div class="spouse-card__copy">
      <p class="eyebrow">Супружество · reviewed</p>
      <h3>${escapeHtml(spouse.person.name)}</h3>
      <p>${escapeHtml(spouse.refs.join(' · '))}</p>
      <details class="spouse-details"><summary>Source note</summary>${authority}${note}</details>
    </div>
  </article>`;
}

export function renderFamilyComposition(model) {
  const { anchor, spouses, families, status, metrics, scopeNote, sourceAnchor } = model;
  const familyMarkup = families.map(renderMotherFamily).join('');
  const childTotal = metrics.personRecords;
  const fatherReviewed = metrics.fatherReviewed;
  const fatherPending = metrics.fatherPending;
  const spousesMarkup = spouses.map(renderSpouse).join('');

  return `<div class="atlas-shell">
    <header class="atlas-topbar">
      <a class="wordmark" href="#content" aria-label="К началу композиции">
        <span class="wordmark__emblem">${icon.spine}</span>
        <span><strong>Библейский</strong><small>генеалогический атлас</small></span>
      </a>
      <nav class="breadcrumb" aria-label="Путь в атласе"><span>Бытие</span><span aria-hidden="true">/</span><span>Патриархи</span><span aria-hidden="true">/</span><strong>Семья Иакова</strong></nav>
      <div class="topbar-actions"><span class="lab-label">Prototype Lab · не Product</span><button class="theme-toggle" type="button" aria-label="Переключить цветовую тему" aria-pressed="false">Тёмная тема</button></div>
    </header>

    <main id="content" class="page-content">
      <section class="hero" aria-labelledby="page-title">
        <div class="hero-copy">
          <p class="eyebrow hero-kicker">G09 · исследовательский компонент · REF06 × REF09</p>
          <h1 id="page-title">Семья<br class="desktop-break"> Иакова</h1>
          <p class="hero-lead">Композиция из ${childTotal} реальных person-records. Статус каждого родственного ребра остаётся видимым — членство в layout не подменяет evidence.</p>
          <div class="hero-note"><span class="hero-note__line" aria-hidden="true"></span><p>Порядок карточек взят из закреплённого L1 layout; материнские группы построены только по ID-based <code>parent / mother</code> relations.</p></div>
        </div>
        <aside class="anchor-card" aria-labelledby="anchor-name">
          <div class="anchor-card__top"><span class="eyebrow">Опорная персона · source record</span><span class="anchor-card__emblem">${icon.spine}</span></div>
          <h2 id="anchor-name">${escapeHtml(anchor.name)} <em>${escapeHtml(anchor.altName)}</em></h2>
          <p class="anchor-id">${escapeHtml(anchor.id)} <span>· v1 ID ${escapeHtml(anchor.v1Id)}</span></p>
          <div class="anchor-ledger" role="group" aria-label="Состояние отцовских relations">
            <span class="anchor-ledger__number">${fatherReviewed}<small> / ${childTotal}</small></span>
            <span><strong>отцовская связь reviewed</strong><small>${fatherPending} relation-level review pending</small></span>
          </div>
          <details class="anchor-caveat"><summary>Пояснение статуса</summary><p>${escapeHtml(anchor.caveat)}</p></details>
        </aside>
      </section>

      <section class="metric-strip" aria-label="Сводка evidence">
        <div class="metric"><span class="metric__label">Person records</span><strong>${childTotal}</strong><small>в L1 fixture</small></div>
        <div class="metric metric--mother"><span class="metric__label">Mother edges</span><strong>${metrics.motherReviewed}<small> / ${childTotal}</small></strong><small>${metrics.motherAbsent} без mother edge в снимке</small></div>
        <div class="metric metric--father"><span class="metric__label">Father edges</span><strong>${fatherReviewed}<small> / ${childTotal}</small></strong><small>${fatherPending} ожидают проверки</small></div>
        <div class="metric metric--spouse"><span class="metric__label">Spouse edges</span><strong>${metrics.spouseReviewed}</strong><small>reviewed</small></div>
      </section>

      <section class="spouse-section" aria-labelledby="spouse-heading">
        <div class="section-heading section-heading--compact"><div><p class="eyebrow">Проверенные связи</p><h2 id="spouse-heading">Супружество</h2></div><p>Двойное кольцо — только для реального reviewed spouse edge.</p></div>
        <div class="spouse-grid">${spousesMarkup}</div>
      </section>

      <section class="children-section" aria-labelledby="children-heading">
        <div class="section-heading"><div><p class="eyebrow">L1 · персональные записи</p><h2 id="children-heading">Дети в сцене</h2></div><p>Группировка следует материнским relation IDs; отцовская evidence оценивается отдельно на каждой карточке.</p></div>
        <div class="family-layout">${familyMarkup}${renderUnassignedStatus(status)}</div>
      </section>

      <footer class="design-notes">
        <div class="legend" aria-label="Легенда статусов">
          <span class="relation-badge relation-badge--reviewed">${icon.reviewed}<span>Reviewed relation</span></span>
          <span class="relation-badge relation-badge--pending">${icon.pending}<span>Pending relation</span></span>
          <span class="relation-badge relation-badge--absent">${icon.absent}<span>Relation отсутствует</span></span>
        </div>
        <div class="design-notes__copy"><h2>Отличия от референса</h2><p>${escapeHtml(scopeNote)}</p><p class="source-line">Источник снимка: ${escapeHtml(sourceAnchor)} · REF06/REF09 задают арт-направление, не факты о связях. Панорама, портреты и незаписанная Дина в компонент не добавлены.</p></div>
      </footer>
      <p class="lab-disclaimer">Ограниченный визуальный компонент для передачи и peer review. Не Product delivery, не визуальная приёмка и не подтверждение полного маршрута G09.</p>
    </main>
  </div>`;
}
