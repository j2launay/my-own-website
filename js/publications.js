/**
 * Shared client-side publications loader & renderer for index.html and publications.html.
 * Consumes /.netlify/functions/publications with clean static fallback to ./data/publications.json.
 */
(function () {
  let cachedPayload = null;
  let activeTypeFilter = 'all';
  let activeYearFilter = 'all';
  let searchQuery = '';

  function t(key, fallback) {
    if (window.I18N && typeof window.I18N.t === 'function') {
      const val = window.I18N.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function computeHIndex(counts) {
    const sorted = [...counts].sort((a, b) => b - a);
    let h = 0;
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] >= i + 1) h = i + 1;
      else break;
    }
    return h;
  }

  async function fetchPublicationsData() {
    if (cachedPayload) return cachedPayload;

    const isFileProtocol = window.location.protocol === 'file:';
    if (!isFileProtocol) {
      try {
        const res = await fetch('/.netlify/functions/publications?v=2', { cache: 'default' });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.papers) && data.papers.length > 0) {
            cachedPayload = data;
            return cachedPayload;
          }
        }
      } catch (err) {
        console.warn('Publications function unavailable, falling back to local JSON:', err);
      }
    }

    const fallbackRes = await fetch('./data/publications.json', { cache: 'no-cache' });
    const rawPapers = await fallbackRes.json();
    const papers = rawPapers
      .map((p) => ({
        ...p,
        citationCount: typeof p.citationCount === 'number' ? p.citationCount : (p.fallbackCitations || 0),
        citationSource: 'Static'
      }))
      .sort((a, b) => (b.year || 0) - (a.year || 0));

    const counts = papers.map((p) => p.citationCount);
    cachedPayload = {
      metrics: {
        totalCitations: counts.reduce((s, n) => s + n, 0),
        hIndex: computeHIndex(counts),
        totalPapers: papers.length,
        source: 'Static cache',
        updatedAt: new Date().toISOString()
      },
      papers
    };
    return cachedPayload;
  }

  function renderMetricsStrip(container, metrics) {
    if (!container || !metrics) return;
    const sourceText = metrics.source === 'OpenAlex'
      ? t('pubs.source_live', 'Live via OpenAlex')
      : t('pubs.source_static', 'Cached metrics');

    container.innerHTML = `
      <div class="pub-metrics-grid">
        <div class="pub-metric-card">
          <span class="pub-metric-value">${escapeHtml(metrics.totalCitations)}</span>
          <span class="pub-metric-label">${escapeHtml(t('pubs.metric_citations', 'Total Citations'))}</span>
        </div>
        <div class="pub-metric-card">
          <span class="pub-metric-value">${escapeHtml(metrics.hIndex)}</span>
          <span class="pub-metric-label">${escapeHtml(t('pubs.metric_hindex', 'h-index'))}</span>
        </div>
        <div class="pub-metric-card">
          <span class="pub-metric-value">${escapeHtml(metrics.totalPapers)}</span>
          <span class="pub-metric-label">${escapeHtml(t('pubs.metric_papers', 'Publications'))}</span>
        </div>
      </div>
      <div class="pub-metrics-source">${escapeHtml(sourceText)}</div>
    `;
  }

  function renderAuthorsHtml(authors) {
    if (!Array.isArray(authors) || authors.length === 0) return 'Julien Delaunay';
    return authors
      .map((a) => {
        const isJulien = /julien delaunay/i.test(a.name);
        const safeName = escapeHtml(a.name);
        const inner = isJulien ? `<span class="author-self">${safeName}</span>` : safeName;
        if (a.url && !isJulien) {
          return `<a href="${escapeHtml(a.url)}" target="_blank" rel="noopener">${inner}</a>`;
        }
        return inner;
      })
      .join(', ');
  }

  function typeLabel(type) {
    const map = {
      preprint: t('pubs.filter_preprint', 'Preprint'),
      journal: t('pubs.filter_journal', 'Journal'),
      conference: t('pubs.filter_conference', 'Conference'),
      workshop: t('pubs.filter_workshop', 'Workshop'),
      thesis: t('pubs.filter_thesis', 'Thesis')
    };
    return map[type] || type;
  }

  function createPublicationCard(paper, mode) {
    const card = document.createElement('article');
    card.className = mode === 'full' ? 'pub-card pub-card-full' : 'auto-pub-item pub-card';
    card.dataset.type = paper.type;
    card.dataset.year = String(paper.year);

    const citeWord = paper.citationCount === 1
      ? t('pubs.citation_singular', 'citation')
      : t('pubs.citation_plural', 'citations');

    const imgHtml = mode === 'full' && paper.image
      ? `<img class="pub-thumb" src="${escapeHtml(paper.image)}" alt="${escapeHtml(paper.title)}" loading="lazy">`
      : '';

    const linksHtml = (paper.links || [])
      .map((lnk) => {
        const isInternal = !/^https?:/i.test(lnk.url);
        const attrs = isInternal ? '' : ' target="_blank" rel="noopener"';
        const kindCls = lnk.kind === 'demo' ? 'pub-action-btn pub-action-accent' : 'pub-action-btn';
        return `<a href="${escapeHtml(lnk.url)}" class="${kindCls}"${attrs}>${escapeHtml(lnk.label)}</a>`;
      })
      .join('');

    const hasAbstract = Boolean(paper.abstract && paper.abstract.trim());
    const abstractBtnHtml = hasAbstract
      ? `<button type="button" class="pub-action-btn pub-abstract-toggle" aria-expanded="false">${escapeHtml(t('pubs.abstract_btn', 'Abstract'))}</button>`
      : '';

    const bibtexBtnHtml = paper.bibtex
      ? `<button type="button" class="pub-action-btn pub-bibtex-btn">${escapeHtml(t('pubs.bibtex_btn', 'Copy BibTeX'))}</button>`
      : '';

    card.innerHTML = `
      ${imgHtml}
      <div class="pub-card-body">
        <div class="pub-meta-top">
          <span class="pub-type-badge pub-type-${escapeHtml(paper.type)}">${escapeHtml(typeLabel(paper.type))}</span>
          <span class="pub-venue-year">${escapeHtml(paper.venue)} · ${escapeHtml(paper.year)}</span>
          <span class="pub-cite-badge" title="${escapeHtml(paper.citationSource || 'OpenAlex')}">${escapeHtml(paper.citationCount)} ${escapeHtml(citeWord)}</span>
        </div>
        <h3 class="pub-title">${escapeHtml(paper.title)}</h3>
        <div class="pub-authors">${renderAuthorsHtml(paper.authors)}</div>
        <div class="pub-actions">
          ${linksHtml}
          ${abstractBtnHtml}
          ${bibtexBtnHtml}
        </div>
        ${hasAbstract ? `<div class="pub-abstract-panel" hidden><p>${escapeHtml(paper.abstract)}</p></div>` : ''}
      </div>
    `;

    const absBtn = card.querySelector('.pub-abstract-toggle');
    const absPanel = card.querySelector('.pub-abstract-panel');
    if (absBtn && absPanel) {
      absBtn.addEventListener('click', () => {
        const expanded = absBtn.getAttribute('aria-expanded') === 'true';
        absBtn.setAttribute('aria-expanded', String(!expanded));
        absPanel.hidden = expanded;
        absBtn.textContent = expanded
          ? t('pubs.abstract_btn', 'Abstract')
          : t('pubs.abstract_hide', 'Hide Abstract');
      });
    }

    const bibBtn = card.querySelector('.pub-bibtex-btn');
    if (bibBtn && paper.bibtex) {
      bibBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(paper.bibtex);
          bibBtn.textContent = t('pubs.copied', 'Copied!');
          bibBtn.classList.add('copied');
          if (typeof window.trackEvent === 'function') {
            window.trackEvent('bibtex_copy', paper.id);
          }
          setTimeout(() => {
            bibBtn.textContent = t('pubs.bibtex_btn', 'Copy BibTeX');
            bibBtn.classList.remove('copied');
          }, 2000);
        } catch {
          bibBtn.textContent = t('pubs.copy_failed', 'Copy failed');
          setTimeout(() => {
            bibBtn.textContent = t('pubs.bibtex_btn', 'Copy BibTeX');
          }, 2000);
        }
      });
    }

    return card;
  }

  function populateYearSelect(selectEl, papers) {
    if (!selectEl) return;
    const years = Array.from(new Set(papers.map((p) => p.year).filter(Boolean))).sort((a, b) => b - a);
    const currentVal = selectEl.value || 'all';
    selectEl.innerHTML = `<option value="all">${escapeHtml(t('pubs.all_years', 'All years'))}</option>`;
    years.forEach((y) => {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = String(y);
      selectEl.appendChild(opt);
    });
    if (years.some((y) => String(y) === currentVal)) {
      selectEl.value = currentVal;
    }
  }

  function renderPublicationsList(container, papers, mode) {
    if (!container) return;
    const q = searchQuery.trim().toLowerCase();
    const hasFeatured = papers.some((p) => Boolean(p.featured));
    const sourcePapers = mode === 'featured' && !hasFeatured ? papers.slice(0, 7) : papers;
    const filtered = sourcePapers.filter((p) => {
      if (mode === 'featured' && hasFeatured && !p.featured) return false;
      if (mode === 'full') {
        if (activeTypeFilter !== 'all' && p.type !== activeTypeFilter) return false;
        if (activeYearFilter !== 'all' && String(p.year) !== activeYearFilter) return false;
        if (q) {
          const hay = [
            p.title,
            p.venue,
            p.venueShort,
            p.abstract,
            (p.authors || []).map((a) => a.name).join(' ')
          ].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
      }
      return true;
    });

    container.innerHTML = '';
    if (filtered.length === 0) {
      container.innerHTML = `<p class="empty-state">${escapeHtml(t('pubs.no_results', 'No publications match your current filters.'))}</p>`;
      return;
    }

    filtered.forEach((paper) => {
      container.appendChild(createPublicationCard(paper, mode));
    });
  }

  async function initPublicationsPage() {
    const homeContainer = document.getElementById('publications-list');
    const fullContainer = document.getElementById('publication');
    const metricsContainer = document.getElementById('pub-metrics');
    if (!homeContainer && !fullContainer) return;

    try {
      const payload = await fetchPublicationsData();
      renderMetricsStrip(metricsContainer, payload.metrics);

      if (homeContainer) {
        renderPublicationsList(homeContainer, payload.papers, 'featured');
      }

      if (fullContainer) {
        const yearSelect = document.getElementById('pub-year-filter');
        const searchInput = document.getElementById('pub-search-input');
        const filterBtns = document.querySelectorAll('.publication-filters .filter-btn');

        populateYearSelect(yearSelect, payload.papers);
        renderPublicationsList(fullContainer, payload.papers, 'full');

        filterBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            activeTypeFilter = btn.dataset.filter || 'all';
            filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
            renderPublicationsList(fullContainer, payload.papers, 'full');
          });
        });

        if (yearSelect) {
          yearSelect.addEventListener('change', () => {
            activeYearFilter = yearSelect.value || 'all';
            renderPublicationsList(fullContainer, payload.papers, 'full');
          });
        }

        if (searchInput) {
          searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value;
            renderPublicationsList(fullContainer, payload.papers, 'full');
          });
        }
      }
    } catch (err) {
      console.error('Failed to initialize publications:', err);
      const target = homeContainer || fullContainer;
      if (target) {
        target.innerHTML = `<p class="empty-state">${escapeHtml(t('pubs.load_error', 'Unable to load publications right now.'))}</p>`;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', initPublicationsPage);
  document.addEventListener('langchange', () => {
    if (!cachedPayload) return;
    const metricsContainer = document.getElementById('pub-metrics');
    const homeContainer = document.getElementById('publications-list');
    const fullContainer = document.getElementById('publication');
    const yearSelect = document.getElementById('pub-year-filter');
    renderMetricsStrip(metricsContainer, cachedPayload.metrics);
    if (homeContainer) renderPublicationsList(homeContainer, cachedPayload.papers, 'featured');
    if (fullContainer) {
      populateYearSelect(yearSelect, cachedPayload.papers);
      renderPublicationsList(fullContainer, cachedPayload.papers, 'full');
    }
  });
})();
