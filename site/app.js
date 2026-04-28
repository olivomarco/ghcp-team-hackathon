const state = {
  documents: [],
  documentMap: new Map(),
  roleFilter: 'all',
  query: ''
};

const elements = {
  heroSubtitle: document.querySelector('#hero-subtitle'),
  heroStats: document.querySelector('#hero-stats'),
  phaseRail: document.querySelector('#phase-rail'),
  roleFilters: document.querySelector('#role-filters'),
  docList: document.querySelector('#doc-list'),
  viewer: document.querySelector('#viewer'),
  viewerMeta: document.querySelector('#viewer-meta'),
  viewerBody: document.querySelector('#viewer-body'),
  search: document.querySelector('#library-search')
};

const roleTitles = {
  'product-owner': 'Product Owner',
  'backend-developer': 'Backend Developer',
  'frontend-developer': 'Frontend Developer',
  'qa-engineer': 'QA Engineer',
  'devops-engineer': 'DevOps Engineer',
  'business-analyst': 'Business Analyst'
};

function parseHash() {
  return window.location.hash.replace(/^#/, '') || 'challenge-overview';
}

function formatCategory(category) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function formatRole(role) {
  return role ? role.replace(/-/g, ' ') : '';
}

function formatRoleTitle(role) {
  return roleTitles[role] || formatRole(role).replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function escapeHtml(value) {
  const wrapper = document.createElement('span');
  wrapper.textContent = value;
  return wrapper.innerHTML;
}

function getDocumentLinkTitle(documentRecord) {
  if (documentRecord.category === 'role') {
    return `${formatRoleTitle(documentRecord.role)} Tasks`;
  }

  if (documentRecord.category === 'phase') {
    return 'Phase Overview';
  }

  return documentRecord.title;
}

function getDocumentTypeLabel(documentRecord) {
  if (documentRecord.category === 'role') {
    return 'Role task';
  }

  if (documentRecord.category === 'phase') {
    return 'Phase overview';
  }

  return formatCategory(documentRecord.category);
}

function getDocumentContext(documentRecord) {
  const parts = [];

  if (documentRecord.phaseNumber) {
    parts.push(`Phase ${documentRecord.phaseNumber}`);
  }

  if (documentRecord.role) {
    parts.push(formatRoleTitle(documentRecord.role));
  } else if (documentRecord.phaseNumber) {
    parts.push('Overview');
  }

  return parts.join(' / ');
}

function createDocumentLink(documentRecord, currentSlug) {
  const link = document.createElement('a');
  const isActive = documentRecord.slug === currentSlug;
  const phaseBadge = documentRecord.phaseNumber ? String(documentRecord.phaseNumber).padStart(2, '0') : null;
  const context = getDocumentContext(documentRecord);

  link.href = `#${documentRecord.slug}`;
  link.className = [
    'doc-link',
    `doc-link--${documentRecord.category}`,
    isActive ? 'is-active' : ''
  ]
    .filter(Boolean)
    .join(' ');

  if (isActive) {
    link.setAttribute('aria-current', 'page');
  }

  link.innerHTML = `
    <span class="doc-link__topline">
      ${phaseBadge ? `<span class="doc-link__badge">${phaseBadge}</span>` : ''}
      <span class="doc-link__kicker">${getDocumentTypeLabel(documentRecord)}</span>
    </span>
    <strong>${getDocumentLinkTitle(documentRecord)}</strong>
    ${context ? `<span class="doc-link__context">${context}</span>` : ''}
    <span class="doc-link__summary">${documentRecord.summary}</span>
  `;

  return link;
}

function groupDocuments(documents) {
  const groups = [];
  const resourceDocuments = documents.filter((documentRecord) => !documentRecord.phaseNumber);
  const phasedDocuments = documents.filter((documentRecord) => documentRecord.phaseNumber);

  if (resourceDocuments.length) {
    groups.push({ title: 'Resources', documents: resourceDocuments });
  }

  const phaseNumbers = [...new Set(phasedDocuments.map((documentRecord) => documentRecord.phaseNumber))];

  for (const phaseNumber of phaseNumbers) {
    const phaseDocuments = phasedDocuments
      .filter((documentRecord) => documentRecord.phaseNumber === phaseNumber)
      .sort((left, right) => {
        if (left.category === 'phase' && right.category !== 'phase') {
          return -1;
        }

        if (left.category !== 'phase' && right.category === 'phase') {
          return 1;
        }

        return left.order - right.order || left.title.localeCompare(right.title);
      });
    const phaseTitle = phaseDocuments[0]?.phaseTitle || `Phase ${phaseNumber}`;

    groups.push({
      title: `Phase ${phaseNumber}: ${phaseTitle}`,
      documents: phaseDocuments
    });
  }

  return groups;
}

function showViewerUpdate() {
  elements.viewer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  elements.viewer.classList.remove('is-updated');
  window.requestAnimationFrame(() => {
    elements.viewer.classList.add('is-updated');
    elements.viewer.focus({ preventScroll: true });
  });
}

function getPhaseRoleTask(documentRecord) {
  if (documentRecord.category !== 'phase' || state.roleFilter === 'all') {
    return null;
  }

  return state.documents.find((candidate) =>
    candidate.category === 'role' &&
    candidate.phaseNumber === documentRecord.phaseNumber &&
    candidate.role === state.roleFilter
  );
}

function createRoleFocusPanel(documentRecord, roleTask) {
  const panel = document.createElement('aside');
  const roleTitle = formatRoleTitle(state.roleFilter);

  panel.className = 'viewer-role-focus';
  panel.innerHTML = `
    <p class="viewer-role-focus__eyebrow">${escapeHtml(roleTitle)} path</p>
    <h4>${escapeHtml(documentRecord.phaseTitle)} is shared context for your role.</h4>
    <p>Review the phase goals here, then continue with the ${escapeHtml(roleTitle)} task list for the concrete work you own in this phase.</p>
    <a class="viewer-role-focus__link" href="#${roleTask.slug}">Open ${escapeHtml(roleTitle)} Tasks</a>
  `;

  return panel;
}

function applyRoleContextToPhase(documentRecord, roleTask) {
  if (!roleTask) {
    return;
  }

  elements.viewerBody.prepend(createRoleFocusPanel(documentRecord, roleTask));

  const roleJumpHeading = [...elements.viewerBody.querySelectorAll('h2, h3')]
    .find((heading) => /jump to your role/i.test(heading.textContent));

  if (roleJumpHeading) {
    roleJumpHeading.textContent = `Role paths for Phase ${documentRecord.phaseNumber}`;
  }

  const roleTaskLink = elements.viewerBody.querySelector(`table a[href="#${roleTask.slug}"]`);
  const activeRow = roleTaskLink?.closest('tr');

  if (activeRow) {
    activeRow.classList.add('is-selected-role');
  }
}

function createStat(label, value) {
  const wrapper = document.createElement('div');
  wrapper.className = 'stat';
  wrapper.innerHTML = `<span class="stat__value">${value}</span><span class="stat__label">${label}</span>`;
  return wrapper;
}

function renderHero(meta) {
  elements.heroSubtitle.textContent = meta.subtitle;
  elements.heroStats.replaceChildren(
    createStat('Duration', meta.duration),
    createStat('Team shape', meta.teamSize),
    createStat('Phases', meta.phases),
    createStat('Docs', meta.documents)
  );
}

function renderPhaseRail(phases) {
  elements.phaseRail.replaceChildren(
    ...phases.map((phase) => {
      const card = document.createElement('a');
      card.className = 'phase-card';
      card.href = `#${phase.slug}`;
      card.innerHTML = `
        <div class="phase-card__number">0${phase.number}</div>
        <div class="phase-card__body">
          <p class="phase-card__eyebrow">${phase.duration}</p>
          <h3>${phase.title}</h3>
          <p>${phase.summary}</p>
          <ul class="phase-card__roles">
            ${phase.roles
              .slice(0, 3)
              .map((role) => `<li>${role.title}</li>`)
              .join('')}
          </ul>
        </div>
      `;
      return card;
    })
  );
}

function renderRoleFilters(roles) {
  const filters = [
    { slug: 'all', title: 'All roles' },
    ...roles
  ];

  elements.roleFilters.replaceChildren(
    ...filters.map((role) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = role.slug === state.roleFilter ? 'role-chip is-active' : 'role-chip';
      button.setAttribute('aria-pressed', String(role.slug === state.roleFilter));
      button.textContent = role.title;
      button.addEventListener('click', () => {
        state.roleFilter = role.slug;
        syncRoleFilterState();

        const nextDocument = role.slug === 'all'
          ? state.documentMap.get('challenge-overview')
          : state.documents.find((documentRecord) => documentRecord.role === role.slug);

        if (nextDocument && parseHash() !== nextDocument.slug) {
          window.location.hash = nextDocument.slug;
          return;
        }

        renderLibrary({ scrollToViewer: true });
      });
      return button;
    })
  );
}

function syncRoleFilterState() {
  const buttons = elements.roleFilters.querySelectorAll('.role-chip');

  for (const button of buttons) {
    const isActive = button.textContent === 'All roles'
      ? state.roleFilter === 'all'
      : button.textContent.toLowerCase().replace(/\s+/g, '-') === state.roleFilter;

    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  }
}

function matchesFilters(documentRecord) {
  const matchesRole =
    state.roleFilter === 'all' ||
    documentRecord.role === state.roleFilter ||
    documentRecord.audience.some((audience) => audience === 'All Teams' || audience === 'All Roles');

  const haystack = [
    documentRecord.title,
    documentRecord.summary,
    documentRecord.phaseTitle,
    documentRecord.role,
    documentRecord.category
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const matchesQuery = haystack.includes(state.query.toLowerCase());

  return matchesRole && matchesQuery;
}

function renderLibrary({ scrollToViewer = false } = {}) {
  const currentSlug = parseHash();
  const currentDocument = state.documentMap.get(currentSlug);

  if (currentDocument?.role && state.roleFilter !== currentDocument.role) {
    state.roleFilter = currentDocument.role;
    syncRoleFilterState();
  }

  const filteredDocs = state.documents.filter(matchesFilters);
  const groups = groupDocuments(filteredDocs);

  elements.docList.replaceChildren(
    ...groups.map((group) => {
      const wrapper = document.createElement('section');
      wrapper.className = 'doc-group';
      wrapper.innerHTML = `<h4 class="doc-group__title">${group.title}</h4>`;
      wrapper.append(
        ...group.documents.map((documentRecord) => createDocumentLink(documentRecord, currentSlug))
      );
      return wrapper;
    })
  );

  if (!filteredDocs.find((documentRecord) => documentRecord.slug === currentSlug) && filteredDocs[0]) {
    window.location.hash = filteredDocs[0].slug;
    return;
  }

  renderViewer(currentSlug, { scrollToViewer });
}

function renderViewer(slug, { scrollToViewer = false } = {}) {
  const documentRecord = state.documentMap.get(slug) || state.documents[0];
  const phaseRoleTask = getPhaseRoleTask(documentRecord);
  const focusedRoleTitle = phaseRoleTask ? formatRoleTitle(state.roleFilter) : null;

  const breadcrumb = [
    documentRecord.phaseNumber ? `Phase ${documentRecord.phaseNumber}` : 'Guide',
    documentRecord.phaseTitle,
    focusedRoleTitle ? `${focusedRoleTitle} view` : null,
    documentRecord.role ? formatRoleTitle(documentRecord.role) : null,
    getDocumentTypeLabel(documentRecord)
  ].filter(Boolean);

  const metadata = [
    documentRecord.phaseTitle,
    focusedRoleTitle,
    documentRecord.role ? formatRoleTitle(documentRecord.role) : null,
    documentRecord.duration,
    formatCategory(documentRecord.category)
  ].filter(Boolean);

  elements.viewerMeta.innerHTML = `
    <div>
      <p class="viewer__breadcrumb">${breadcrumb.join(' / ')}</p>
      <h3>${documentRecord.title}</h3>
    </div>
    <div class="viewer__tags">
      ${metadata.map((item) => `<span>${item}</span>`).join('')}
    </div>
  `;
  elements.viewerBody.innerHTML = documentRecord.html;
  applyRoleContextToPhase(documentRecord, phaseRoleTask);

  if (scrollToViewer) {
    showViewerUpdate();
  }

  const internalLinks = elements.viewerBody.querySelectorAll('a[href^="#"]');
  for (const link of internalLinks) {
    link.addEventListener('click', () => {
      window.requestAnimationFrame(() => renderLibrary({ scrollToViewer: true }));
    });
  }
}

async function boot() {
  const response = await fetch('./content.json');
  const payload = await response.json();

  state.documents = payload.documents;
  state.documentMap = new Map(payload.documents.map((documentRecord) => [documentRecord.slug, documentRecord]));
  elements.viewer.setAttribute('tabindex', '-1');

  renderHero(payload.meta);
  renderPhaseRail(payload.phases);
  renderRoleFilters(payload.roles);
  renderLibrary();

  elements.search.addEventListener('input', (event) => {
    state.query = event.target.value.trim();
    renderLibrary();
  });

  window.addEventListener('hashchange', () => renderLibrary({ scrollToViewer: true }));
}

boot().catch((error) => {
  elements.viewerMeta.innerHTML = '<h3>Unable to load challenge content</h3>';
  elements.viewerBody.innerHTML = `<pre>${error.message}</pre>`;
});