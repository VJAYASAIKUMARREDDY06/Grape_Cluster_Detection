/* ════════════════════════════════════════════════
   ui.js  —  DOM rendering & view management
   ════════════════════════════════════════════════ */

const UI = (() => {

  /* ══════════════════════════════════════════════
     TAB SWITCHER
  ══════════════════════════════════════════════ */
  function showTab(tabId) {
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.add('active');
    if (tabId === 'history') History.render();
  }

  /* ══════════════════════════════════════════════
     UPLOAD PREVIEW
  ══════════════════════════════════════════════ */
  function renderPreviews(files, onRemove) {
    const grid = document.getElementById('preview-grid');
    grid.innerHTML = '';

    files.forEach((file, i) => {
      const url   = URL.createObjectURL(file);
      const thumb = document.createElement('div');
      thumb.className = 'preview-thumb';
      thumb.innerHTML = `
        <img src="${url}" alt="${Utils.escapeHTML(file.name)}">
        <button class="remove-btn" aria-label="Remove ${Utils.escapeHTML(file.name)}">✕</button>`;
      thumb.querySelector('.remove-btn').addEventListener('click', () => onRemove(i));
      grid.appendChild(thumb);
    });

    grid.classList.toggle('has-files', files.length > 0);
  }

  function updateFileBadge(count) {
    document.getElementById('file-count-badge').textContent =
      count === 0 ? 'No files' : `${count} image${count > 1 ? 's' : ''}`;
  }

  /* ══════════════════════════════════════════════
     RUN BUTTON STATE
  ══════════════════════════════════════════════ */
  function setRunning(isRunning) {
    const btn     = document.getElementById('run-btn');
    const spinner = document.getElementById('spinner');
    const label   = document.getElementById('run-btn-text');

    btn.disabled = isRunning;
    spinner.classList.toggle('visible', isRunning);
    label.textContent = isRunning ? 'Detecting…' : '🔍 \u00A0Run Detection';
  }

  function setRunEnabled(enabled) {
    document.getElementById('run-btn').disabled = !enabled;
  }

  /* ══════════════════════════════════════════════
     RESULTS GRID
  ══════════════════════════════════════════════ */
  function renderResults(results) {
    const section = document.getElementById('results-section');
    const grid    = document.getElementById('results-grid');

    section.classList.add('visible');
    grid.innerHTML = '';

    results.forEach((r, i) => {
      const card = document.createElement('div');
      card.className = 'result-card';
      card.style.animationDelay = `${i * 0.06}s`;
      card.innerHTML = `
        <div class="result-img-wrap">
          <img src="${r.imageDataUrl}" alt="${Utils.escapeHTML(r.filename)}">
          <div class="result-count-badge">
            ${r.count}
            <small>grapes</small>
          </div>
        </div>
        <div class="result-info">
          <div class="result-filename">${Utils.escapeHTML(r.filename)}</div>
          <div class="result-meta">
            <div class="result-meta-item">Clusters: <strong>${r.clusters}</strong></div>
            <div class="result-meta-item">Conf: <strong>${(r.confidence * 100).toFixed(0)}%</strong></div>
          </div>
        </div>`;
      card.addEventListener('click', () => openModal(r));
      grid.appendChild(card);
    });
  }

  /* ══════════════════════════════════════════════
     SIDEBAR — VISUAL COUNT
  ══════════════════════════════════════════════ */
  function renderSidebarCounts(results) {
    const total    = results.reduce((s, r) => s + r.count, 0);
    const countEl  = document.getElementById('total-count');
    const barsEl   = document.getElementById('count-bars');
    const badge    = document.getElementById('session-badge');

    /* Animate the number in */
    countEl.classList.remove('pop');
    void countEl.offsetWidth;
    countEl.textContent = total;
    countEl.classList.add('pop');

    badge.textContent = `${results.length} img`;

    const maxCount = Math.max(...results.map(r => r.count), 1);
    barsEl.innerHTML = results.map(r => `
      <div class="count-bar-row">
        <div class="count-bar-label">${Utils.escapeHTML(r.filename.replace(/\.[^.]+$/, ''))}</div>
        <div class="count-bar-track">
          <div class="count-bar-fill" style="width:${Math.round((r.count / maxCount) * 100)}%"></div>
        </div>
        <div class="count-bar-val">${r.count}</div>
      </div>`).join('');
  }

  /* ══════════════════════════════════════════════
     EXPORTS PANEL
  ══════════════════════════════════════════════ */
  function enableExports() {
    ['export-csv-btn', 'export-img-btn', 'export-rpt-btn'].forEach(id => {
      document.getElementById(id).disabled = false;
    });
  }

  /* ══════════════════════════════════════════════
     RESULTS VIEW SWITCHER (grid / list)
  ══════════════════════════════════════════════ */
  function initResultsTabs() {
    document.querySelectorAll('.tab-bar .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.tab-bar .tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const grid = document.getElementById('results-grid');
        grid.classList.toggle('list-view', tab.dataset.view === 'list');
      });
    });
  }

  /* ══════════════════════════════════════════════
     MODAL
  ══════════════════════════════════════════════ */
  function openModal(result) {
    document.getElementById('modal-title').textContent  = result.filename;
    document.getElementById('modal-img').src            = result.imageDataUrl;
    document.getElementById('modal-img').alt            = result.filename;
    document.getElementById('modal-count').textContent  = result.count;
    document.getElementById('modal-conf').textContent   = (result.confidence * 100).toFixed(0) + '%';
    document.getElementById('modal-clusters').textContent = result.clusters;

    /* Detection table */
    const tableWrap = document.getElementById('modal-detections-table');
    tableWrap.innerHTML = `
      <table class="detection-table">
        <thead>
          <tr>
            <th>Cluster</th>
            <th>Grapes</th>
            <th>Confidence</th>
            <th>BBox (x, y, w, h)</th>
          </tr>
        </thead>
        <tbody>
          ${result.detections.map(d => `
            <tr>
              <td class="cluster-id">#${d.cluster_id}</td>
              <td class="count">${d.grape_count}</td>
              <td class="conf">${(d.confidence * 100).toFixed(0)}%</td>
              <td class="bbox">${d.bbox.join(', ')}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;

    document.getElementById('modal-overlay').classList.add('open');
  }

  function closeModal() {
    document.getElementById('modal-overlay').classList.remove('open');
  }

  function initModal() {
    const overlay = document.getElementById('modal-overlay');
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

  return {
    showTab,
    renderPreviews,
    updateFileBadge,
    setRunning,
    setRunEnabled,
    renderResults,
    renderSidebarCounts,
    enableExports,
    initResultsTabs,
    openModal,
    closeModal,
    initModal,
  };

})();
