/**
 * Notes & Blog engine: loads ./data/posts.json and renders either the index or a Markdown post.
 */
(function () {
  let postsCache = [];
  let activeTag = 'all';
  let searchTerm = '';

  function getLang() {
    return (window.I18N && window.I18N.getLang()) || localStorage.getItem('lang') || 'en';
  }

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

  function localizedField(field, lang) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[lang] || field.en || Object.values(field)[0] || '';
  }

  function renderInlineMarkdown(escapedText) {
    // Handle inline code first so formatting inside backticks is preserved
    const codeSpans = [];
    let text = escapedText.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeSpans.length;
      codeSpans.push(`<code>${code}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    // Links: [label](url) - allow http/https and safe relative links
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawUrl) => {
      const url = rawUrl.trim();
      const safe = /^(https?:\/\/|[a-z0-9._/-]+\.html|\.?\/)/i.test(url) ? url : '#';
      const external = /^https?:\/\//i.test(safe) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${safe}"${external}>${label}</a>`;
    });

    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)] || '');
    return text;
  }

  function markdownToHtml(md) {
    const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (line.startsWith('```')) {
        const lang = escapeHtml(line.slice(3).trim());
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) {
          codeLines.push(escapeHtml(lines[i]));
          i++;
        }
        i++;
        out.push(`<pre><code class="language-${lang}">${codeLines.join('\n')}</code></pre>`);
        continue;
      }

      if (!line.trim()) {
        i++;
        continue;
      }

      const hMatch = line.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        out.push(`<h${level}>${renderInlineMarkdown(escapeHtml(hMatch[2].trim()))}</h${level}>`);
        i++;
        continue;
      }

      if (line.startsWith('>')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].startsWith('>')) {
          quoteLines.push(renderInlineMarkdown(escapeHtml(lines[i].replace(/^>\s?/, ''))));
          i++;
        }
        out.push(`<blockquote>${quoteLines.join('<br>')}</blockquote>`);
        continue;
      }

      if (/^[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
          items.push(`<li>${renderInlineMarkdown(escapeHtml(lines[i].replace(/^[-*]\s+/, '')))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${renderInlineMarkdown(escapeHtml(lines[i].replace(/^\d+\.\s+/, '')))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].startsWith('#') &&
        !lines[i].startsWith('```') &&
        !lines[i].startsWith('>') &&
        !/^[-*]\s+/.test(lines[i]) &&
        !/^\d+\.\s+/.test(lines[i])
      ) {
        paraLines.push(renderInlineMarkdown(escapeHtml(lines[i].trim())));
        i++;
      }
      out.push(`<p>${paraLines.join(' ')}</p>`);
    }

    return out.join('\n');
  }

  function formatDate(dateStr, lang) {
    try {
      const d = new Date(`${dateStr}T00:00:00`);
      const locale = lang === 'fr' ? 'fr-FR' : (lang === 'es' ? 'es-ES' : 'en-US');
      return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
    } catch {
      return dateStr;
    }
  }

  function renderTagFilters(posts) {
    const container = document.getElementById('blog-tag-filters');
    if (!container) return;
    const tags = Array.from(new Set(posts.flatMap((p) => p.tags || [])));
    const buttons = [
      `<button type="button" class="filter-btn ${activeTag === 'all' ? 'active' : ''}" data-tag="all">${escapeHtml(t('blog.all_tags', 'All'))}</button>`,
      ...tags.map((tag) => `<button type="button" class="filter-btn ${activeTag === tag ? 'active' : ''}" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`)
    ];
    container.innerHTML = buttons.join('');

    container.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTag = btn.dataset.tag || 'all';
        renderTagFilters(postsCache);
        renderIndex(postsCache);
      });
    });
  }

  function renderIndex(posts) {
    const listEl = document.getElementById('blog-posts-list');
    if (!listEl) return;
    const lang = getLang();
    const q = searchTerm.trim().toLowerCase();

    const filtered = posts.filter((p) => {
      if (activeTag !== 'all' && !(p.tags || []).includes(activeTag)) return false;
      if (q) {
        const hay = [
          localizedField(p.title, lang),
          localizedField(p.excerpt, lang),
          (p.tags || []).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<p class="empty-state">${escapeHtml(t('blog.no_results', 'No notes match your search.'))}</p>`;
      return;
    }

    const minRead = t('blog.min_read', 'min read');
    const readMore = t('blog.read_more', 'Read Note →');

    listEl.innerHTML = filtered.map((p) => {
      const title = localizedField(p.title, lang);
      const excerpt = localizedField(p.excerpt, lang);
      const tagsHtml = (p.tags || []).map((tg) => `<span class="pub-type-badge pub-type-workshop">${escapeHtml(tg)}</span>`).join('');
      return `
        <article class="presentation blog-card">
          <div class="blog-meta-row">
            <span>${escapeHtml(formatDate(p.date, lang))}</span>
            <span>·</span>
            <span>${escapeHtml(p.readingTimeMin)} ${escapeHtml(minRead)}</span>
          </div>
          <h2 class="blog-card-title">
            <a href="blog.html?post=${encodeURIComponent(p.slug)}">${escapeHtml(title)}</a>
          </h2>
          <p class="blog-card-excerpt">${escapeHtml(excerpt)}</p>
          <div class="blog-card-footer">
            <div class="blog-tags-wrap">${tagsHtml}</div>
            <a href="blog.html?post=${encodeURIComponent(p.slug)}" class="pub-action-btn pub-action-accent">${escapeHtml(readMore)}</a>
          </div>
        </article>
      `;
    }).join('');
  }

  async function renderArticle(post) {
    const indexView = document.getElementById('blog-index-view');
    const articleView = document.getElementById('blog-article-view');
    const metaEl = document.getElementById('blog-article-meta');
    const linksEl = document.getElementById('blog-article-links');
    const bodyEl = document.getElementById('blog-article-body');

    indexView.hidden = true;
    articleView.hidden = false;

    const lang = getLang();
    const minRead = t('blog.min_read', 'min read');
    const title = localizedField(post.title, lang);
    document.title = `${title} | Julien Delaunay`;

    const tagsHtml = (post.tags || []).map((tg) => `<span class="pub-type-badge pub-type-workshop">${escapeHtml(tg)}</span>`).join('');
    metaEl.innerHTML = `
      <span>${escapeHtml(formatDate(post.date, lang))}</span>
      <span>·</span>
      <span>${escapeHtml(post.readingTimeMin)} ${escapeHtml(minRead)}</span>
      ${tagsHtml}
    `;

    linksEl.innerHTML = (post.relatedLinks || []).map((lnk) => {
      const ext = /^https?:\/\//i.test(lnk.url) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${escapeHtml(lnk.url)}" class="pub-action-btn"${ext}>${escapeHtml(lnk.label)}</a>`;
    }).join('');

    try {
      const res = await fetch(`./${post.file}`, { cache: 'default' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const md = await res.text();
      bodyEl.innerHTML = markdownToHtml(md);
    } catch (err) {
      bodyEl.innerHTML = `<p class="empty-state">Unable to load article (${escapeHtml(err.message)}).</p>`;
    }
  }

  async function initBlog() {
    const listEl = document.getElementById('blog-posts-list');
    const homeNotesEl = document.getElementById('home-notes-list');
    if (!listEl && !homeNotesEl) return;

    try {
      const res = await fetch('./data/posts.json', { cache: 'no-cache' });
      const posts = await res.json();
      postsCache = posts.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      if (homeNotesEl) {
        renderHomePreview(homeNotesEl, postsCache);
      }

      if (listEl) {
        const params = new URLSearchParams(window.location.search);
        const slug = params.get('post');
        const matched = slug ? postsCache.find((p) => p.slug === slug) : null;

        if (matched) {
          await renderArticle(matched);
        } else {
          renderTagFilters(postsCache);
          renderIndex(postsCache);
        }

        const searchInput = document.getElementById('blog-search-input');
        if (searchInput) {
          searchInput.addEventListener('input', () => {
            searchTerm = searchInput.value;
            renderIndex(postsCache);
          });
        }

        const copyLinkBtn = document.getElementById('blog-copy-link');
        if (copyLinkBtn) {
          copyLinkBtn.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              copyLinkBtn.textContent = t('pubs.copied', 'Copied!');
              setTimeout(() => {
                copyLinkBtn.textContent = t('blog.copy_link', 'Copy Link');
              }, 2000);
            } catch {
              // ignore
            }
          });
        }
      }
    } catch (err) {
      if (listEl) listEl.innerHTML = `<p class="empty-state">Failed to load notes (${escapeHtml(err.message)}).</p>`;
      if (homeNotesEl) homeNotesEl.innerHTML = '';
    }
  }

  function renderHomePreview(container, posts) {
    const lang = getLang();
    const minRead = t('blog.min_read', 'min read');
    const readMore = t('blog.read_more', 'Read Note →');
    container.innerHTML = posts.slice(0, 3).map((p) => `
      <div class="auto-pub-item note-preview-item">
        <div class="blog-meta-row" style="margin-bottom: 0.35rem;">
          <span>${escapeHtml(formatDate(p.date, lang))}</span>
          <span>·</span>
          <span>${escapeHtml(p.readingTimeMin)} ${escapeHtml(minRead)}</span>
        </div>
        <strong style="margin-bottom: 0.4rem;">
          <a href="blog.html?post=${encodeURIComponent(p.slug)}">${escapeHtml(localizedField(p.title, lang))}</a>
        </strong>
        <p style="margin: 0 0 0.75rem; font-size: 0.92rem; color: var(--text-muted);">${escapeHtml(localizedField(p.excerpt, lang))}</p>
        <a href="blog.html?post=${encodeURIComponent(p.slug)}" class="pub-action-btn pub-action-accent">${escapeHtml(readMore)}</a>
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', initBlog);
  document.addEventListener('langchange', () => {
    if (!postsCache.length) return;
    const homeNotesEl = document.getElementById('home-notes-list');
    if (homeNotesEl) renderHomePreview(homeNotesEl, postsCache);

    const listEl = document.getElementById('blog-posts-list');
    const articleView = document.getElementById('blog-article-view');
    if (listEl && articleView && articleView.hidden) {
      renderTagFilters(postsCache);
      renderIndex(postsCache);
    } else if (articleView && !articleView.hidden) {
      const slug = new URLSearchParams(window.location.search).get('post');
      const matched = postsCache.find((p) => p.slug === slug);
      if (matched) renderArticle(matched);
    }
  });
})();
