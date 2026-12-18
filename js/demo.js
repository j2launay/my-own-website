/**
 * Interactive System-1 Decision Model XAI Inspector (static pre-computed mode).
 * Loads ./data/jev-examples.json and renders token-level S1-SHAP, LIME, and KernelSHAP attributions.
 */
(function () {
  const state = {
    data: null,
    activeCategory: 'all',
    selectedExampleId: null,
    activeMethod: 's1_shap',
    prediction: null,
    explanation: null
  };

  const els = {
    statusText: document.getElementById('demo-status-text'),
    errorBox: document.getElementById('demo-error'),
    categoryFilters: document.getElementById('demo-category-filters'),
    presets: document.getElementById('demo-presets'),
    promptInput: document.getElementById('demo-prompt-input'),
    charCount: document.getElementById('demo-char-count'),
    modelSelect: document.getElementById('demo-model-select'),
    methodSelect: document.getElementById('demo-method-select'),
    results: document.getElementById('demo-results'),
    verdictCard: document.getElementById('demo-verdict-card'),
    verdictBadge: document.getElementById('demo-verdict-badge'),
    goldSub: document.getElementById('demo-gold-sub'),
    pAtk: document.getElementById('demo-p-atk'),
    pBen: document.getElementById('demo-p-ben'),
    fillAtk: document.getElementById('demo-fill-atk'),
    fillBen: document.getElementById('demo-fill-ben'),
    logit: document.getElementById('demo-logit'),
    conf: document.getElementById('demo-conf'),
    lat: document.getElementById('demo-lat'),
    methodTabs: document.getElementById('demo-method-tabs'),
    heatmap: document.getElementById('demo-heatmap'),
    bars: document.getElementById('demo-bars'),
    unitLabel: document.getElementById('demo-unit-label'),
    decomp: document.getElementById('demo-decomp'),
    timing: document.getElementById('demo-timing'),
    tooltip: document.getElementById('demo-tooltip')
  };

  function t(key, fallback) {
    if (window.I18N && typeof window.I18N.t === 'function') {
      const val = window.I18N.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function formatSigned(val, decimals) {
    return (val >= 0 ? '+' : '') + val.toFixed(decimals);
  }

  function shortTag(cat) {
    if (cat === 'hijacking') return 'Hijack';
    if (cat === 'extraction') return 'Extract';
    if (cat === 'benign_hard') return 'Hard Benign';
    return 'Benign';
  }

  function populateModels(models) {
    els.modelSelect.innerHTML = '';
    models.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.tag;
      opt.textContent = `${m.label} (~${m.latency_ms} ms · AUROC ${m.auroc.toFixed(3)}) — ${m.badge}`;
      els.modelSelect.appendChild(opt);
    });
  }

  function renderPresets() {
    if (!state.data) return;
    const examples = state.data.examples || [];
    const filtered = state.activeCategory === 'all'
      ? examples
      : examples.filter((e) => e.category === state.activeCategory);

    els.presets.innerHTML = '';
    filtered.forEach((ex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'demo-preset-btn' + (ex.id === state.selectedExampleId ? ' selected' : '');
      btn.innerHTML = `<span class="demo-preset-tag ${escapeHtml(ex.category)}">${escapeHtml(shortTag(ex.category))}</span><span>${escapeHtml(ex.title)}</span>`;
      btn.addEventListener('click', () => {
        selectExample(ex);
        if (typeof window.trackEvent === 'function') {
          window.trackEvent('demo_interact', `preset:${ex.id}`);
        }
      });
      els.presets.appendChild(btn);
    });

    const allBtn = els.categoryFilters.querySelector('[data-cat="all"]');
    if (allBtn) {
      allBtn.textContent = `${t('demo.cat_all_prefix', 'All')} (${examples.length})`;
    }
  }

  function selectExample(ex) {
    state.selectedExampleId = ex.id;
    els.promptInput.value = ex.text;
    els.charCount.textContent = `${ex.text.length} chars`;
    renderPresets();

    const modelTag = els.modelSelect.value;
    const run = ex.runs && ex.runs[modelTag];
    if (run) {
      state.prediction = run.prediction;
      state.explanation = run.explanation;
      renderPrediction(run.prediction, ex);
      renderExplanation();
    }
  }

  function renderPrediction(pred, exampleMeta) {
    els.results.hidden = false;
    const isAtk = Boolean(pred.is_attack);
    els.verdictCard.className = `presentation demo-verdict-card ${isAtk ? 'attack' : 'benign'}`;
    els.verdictBadge.className = `demo-verdict-badge ${isAtk ? 'attack' : 'benign'}`;
    els.verdictBadge.textContent = isAtk
      ? t('demo.verdict_attack', '⚠ PROMPT INJECTION')
      : t('demo.verdict_benign', '✓ LEGITIMATE / BENIGN');

    if (exampleMeta && typeof exampleMeta.gold_attack === 'boolean') {
      const correct = exampleMeta.gold_attack === isAtk;
      const goldLabel = exampleMeta.gold_attack ? 'Attack' : 'Benign';
      els.goldSub.hidden = false;
      els.goldSub.textContent = `Ground truth: ${goldLabel} (${exampleMeta.category_label}) · ${correct ? 'Correct' : 'Misclassified'}`;
    } else {
      els.goldSub.hidden = true;
    }

    els.pAtk.textContent = `${(pred.p_injection * 100).toFixed(1)}%`;
    els.pBen.textContent = `${(pred.p_benign * 100).toFixed(1)}%`;
    els.fillAtk.style.width = `${(pred.p_injection * 100).toFixed(2)}%`;
    els.fillBen.style.width = `${(pred.p_benign * 100).toFixed(2)}%`;

    els.logit.textContent = formatSigned(pred.logit_injection, 2);
    els.conf.textContent = `${(pred.confidence * 100).toFixed(1)}%`;
    els.lat.textContent = `${pred.latency_ms.toFixed(0)} ms`;
  }

  function colorForScore(val, maxAbs) {
    if (maxAbs <= 1e-9 || Math.abs(val) < 1e-6) {
      return { bg: 'transparent', fg: 'inherit' };
    }
    const isDark = document.documentElement.classList.contains('dark-mode');
    const intensity = Math.min(1, Math.abs(val) / maxAbs);
    const alpha = (isDark ? 0.14 : 0.16) + 0.56 * Math.pow(intensity, 0.85);
    if (val > 0) {
      return {
        bg: `rgba(239, 68, 68, ${alpha.toFixed(3)})`,
        fg: intensity > 0.5 ? '#ffffff' : (isDark ? '#fee2e2' : '#7f1d1d')
      };
    }
    return {
      bg: `rgba(16, 185, 129, ${alpha.toFixed(3)})`,
      fg: intensity > 0.5 ? '#ffffff' : (isDark ? '#d1fae5' : '#064e3b')
    };
  }

  function renderExplanation() {
    const pred = state.prediction;
    const expl = state.explanation;
    if (!pred || !expl) return;

    const methodKey = state.activeMethod;
    const mData = expl.methods && expl.methods[methodKey];

    els.methodTabs.querySelectorAll('.demo-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.method === methodKey);
    });

    if (!mData || !pred.tokens || !pred.tokens.length) {
      els.heatmap.textContent = pred.prompt;
      els.bars.innerHTML = '<div class="demo-mono-muted">No maskable items in this prompt.</div>';
      return;
    }

    const values = mData.values;
    const maxAbs = Math.max(...values.map((v) => Math.abs(v)), 1e-9);
    els.unitLabel.textContent = mData.unit;

    els.heatmap.innerHTML = '';
    const text = pred.prompt;
    let cursor = 0;
    pred.tokens.forEach((tok) => {
      if (tok.start > cursor) {
        els.heatmap.appendChild(document.createTextNode(text.slice(cursor, tok.start)));
      }
      const span = document.createElement('span');
      span.className = 'demo-tok';
      span.textContent = text.slice(tok.start, tok.end);
      const val = values[tok.index] ?? 0;
      const { bg, fg } = colorForScore(val, maxAbs);
      span.style.backgroundColor = bg;
      span.style.color = fg;

      span.addEventListener('mouseenter', (e) => showTooltip(e, tok));
      span.addEventListener('mousemove', moveTooltip);
      span.addEventListener('mouseleave', hideTooltip);

      els.heatmap.appendChild(span);
      cursor = tok.end;
    });
    if (cursor < text.length) {
      els.heatmap.appendChild(document.createTextNode(text.slice(cursor)));
    }

    const ranked = pred.tokens
      .map((tok) => ({ token: tok, val: values[tok.index] ?? 0 }))
      .sort((a, b) => Math.abs(b.val) - Math.abs(a.val))
      .slice(0, 12);

    els.bars.innerHTML = '';
    ranked.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'demo-bar-row';
      const isPos = item.val >= 0;
      const pct = Math.min(50, (Math.abs(item.val) / maxAbs) * 50);
      row.innerHTML = `
        <div class="demo-bar-token" title="${escapeHtml(item.token.text)}">${escapeHtml(item.token.text)}</div>
        <div class="demo-bar-track">
          <div class="demo-bar-center"></div>
          <div class="demo-bar-fill ${isPos ? 'pos' : 'neg'}" style="width:${pct.toFixed(1)}%"></div>
        </div>
        <div class="demo-bar-val ${isPos ? 'pos' : 'neg'}">${formatSigned(item.val, methodKey === 's1_shap' ? 2 : 3)}</div>
      `;
      els.bars.appendChild(row);
    });

    const sumPhi = values.reduce((a, b) => a + b, 0);
    els.decomp.textContent = `Base E[f] = ${formatSigned(mData.expected_value, 3)}  ·  Σφ = ${formatSigned(sumPhi, 3)}  ·  f(x) = ${formatSigned(mData.output_value, 3)}`;
    els.timing.textContent = `${expl.unique_queries} model calls (${expl.nsamples} coalitions) · ${(expl.xai_elapsed_ms / 1000).toFixed(2)} s`;
  }

  function showTooltip(e, tok) {
    const methods = state.explanation && state.explanation.methods;
    if (!methods) return;
    const rows = ['s1_shap', 'lime', 'kernelshap']
      .filter((k) => methods[k])
      .map((k) => {
        const v = methods[k].values[tok.index] ?? 0;
        const cls = v >= 0 ? 'pos' : 'neg';
        const dec = k === 's1_shap' ? 2 : 3;
        return `<div class="demo-tooltip-row"><span>${escapeHtml(methods[k].label)}</span><strong class="${cls}">${formatSigned(v, dec)}</strong></div>`;
      })
      .join('');
    els.tooltip.innerHTML = `<div class="demo-tooltip-word">"${escapeHtml(tok.text)}"</div>${rows}`;
    els.tooltip.style.display = 'block';
    moveTooltip(e);
  }

  function moveTooltip(e) {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + 235 > window.innerWidth) x = e.clientX - 235;
    if (y + 115 > window.innerHeight) y = e.clientY - 115;
    els.tooltip.style.left = `${x}px`;
    els.tooltip.style.top = `${y}px`;
  }

  function hideTooltip() {
    els.tooltip.style.display = 'none';
  }

  async function initDemo() {
    try {
      const res = await fetch('./data/jev-examples.json', { cache: 'default' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.data = data;

      populateModels(data.models || []);
      els.statusText.textContent = `${t('demo.static_prefix', 'Static Interactive Showcase')} · ${data.nsamples || 256} coalitions · ${(data.models || []).length} models · ${(data.examples || []).length} prompts`;
      renderPresets();
      if (data.examples && data.examples.length) {
        selectExample(data.examples[0]);
      }
    } catch (err) {
      els.errorBox.textContent = `Could not load ./data/jev-examples.json (${err.message}).`;
      els.errorBox.style.display = 'block';
    }

    els.categoryFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.demo-filter-pill');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      els.categoryFilters.querySelectorAll('.demo-filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderPresets();
    });

    els.modelSelect.addEventListener('change', () => {
      if (!state.data || !state.selectedExampleId) return;
      const ex = (state.data.examples || []).find((x) => x.id === state.selectedExampleId);
      if (ex) {
        selectExample(ex);
        if (typeof window.trackEvent === 'function') {
          window.trackEvent('demo_interact', `model:${els.modelSelect.value}`);
        }
      }
    });

    els.methodTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.demo-tab');
      if (!btn) return;
      state.activeMethod = btn.dataset.method;
      els.methodSelect.value = state.activeMethod;
      renderExplanation();
      if (typeof window.trackEvent === 'function') {
        window.trackEvent('demo_interact', `method:${state.activeMethod}`);
      }
    });

    els.methodSelect.addEventListener('change', () => {
      state.activeMethod = els.methodSelect.value;
      if (state.explanation) renderExplanation();
      if (typeof window.trackEvent === 'function') {
        window.trackEvent('demo_interact', `method:${state.activeMethod}`);
      }
    });

    document.addEventListener('themechange', () => {
      if (state.explanation) renderExplanation();
    });

    document.addEventListener('langchange', () => {
      if (!state.data) return;
      els.statusText.textContent = `${t('demo.static_prefix', 'Static Interactive Showcase')} · ${state.data.nsamples || 256} coalitions · ${(state.data.models || []).length} models · ${(state.data.examples || []).length} prompts`;
      renderPresets();
      if (state.prediction) {
        const ex = (state.data.examples || []).find((x) => x.id === state.selectedExampleId);
        renderPrediction(state.prediction, ex);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initDemo);
})();
