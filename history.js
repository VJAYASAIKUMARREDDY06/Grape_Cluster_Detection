/* ════════════════════════════════════════════════
   history.js  —  Session persistence & rendering
   ════════════════════════════════════════════════ */

const History = (() => {

  const STORAGE_KEY = 'gv_history';
  const MAX_SESSIONS = 50;

  /* ── LOAD / SAVE ── */

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function save(sessions) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }

  /* ── ADD A NEW SESSION ── */

  /**
   * @param {Array}  results       - Array of detection result objects
   * @param {string} previewDataUrl - Data URL of first image (trimmed for storage)
   */
  function addSession(results, previewDataUrl) {
    const sessions = load();

    const entry = {
      id:            Date.now(),
      date:          new Date().toISOString(),
      imageCount:    results.length,
      totalCount:    results.reduce((sum, r) => sum + r.count, 0),
      previewDataUrl: previewDataUrl ? previewDataUrl.slice(0, 300) : '',
      results: results.map(r => ({
        filename:    r.filename,
        count:       r.count,
        clusters:    r.clusters,
        confidence:  r.confidence,
        timestamp:   r.timestamp,
        detections:  r.detections,
      })),
    };

    sessions.unshift(entry);
    if (sessions.length > MAX_SESSIONS) sessions.length = MAX_SESSIONS;
    save(sessions);
    return entry;
  }

  /* ── DELETE A SESSION ── */

  function deleteSession(id) {
    const sessions = load().filter(s => s.id !== id);
    save(sessions);
  }

  /* ── CLEAR ALL ── */

  function clearAll() {
    localStorage.removeItem(STORAGE_KEY);
  }

  /* ── RENDER TO DOM ── */

  function render() {
    const sessions     = load();
    const list         = document.getElementById('history-list');
    const countLabel   = document.getElementById('history-count-label');

    countLabel.textContent = sessions.length
      ? `${sessions.length} Session${sessions.length !== 1 ? 's' : ''}`
      : 'All Sessions';

    if (!sessions.length) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="es-icon">🕓</div>
          <p>No history yet. Run a detection to see results here.</p>
        </div>`;
      return;
    }

    list.innerHTML = sessions.map((s, idx) => `
      <div class="history-item" data-id="${s.id}">
        <div class="history-thumb">
          ${s.previewDataUrl
            ? `<img src="${Utils.escapeHTML(s.previewDataUrl)}" alt="Session preview">`
            : '🍇'}
        </div>
        <div class="history-info">
          <div class="h-name">Session — ${Utils.formatDate(s.date)}</div>
          <div class="h-meta">${s.imageCount} image${s.imageCount !== 1 ? 's' : ''} analyzed</div>
        </div>
        <div class="history-count">
          ${s.totalCount}
          <small>grapes</small>
        </div>
        <div class="history-actions">
          <button class="h-action-btn" title="Export CSV" data-action="csv" data-idx="${idx}">📊</button>
          <button class="h-action-btn" title="Delete session" data-action="delete" data-id="${s.id}">🗑</button>
        </div>
      </div>`).join('');

    /* Attach event listeners */
    list.querySelectorAll('.h-action-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const action = btn.dataset.action;

        if (action === 'delete') {
          deleteSession(Number(btn.dataset.id));
          render();
          Utils.toast('Session removed', 'success');
        }

        if (action === 'csv') {
          const idx     = Number(btn.dataset.idx);
          const session = load()[idx];
          if (session) Export.sessionCSV(session);
        }
      });
    });
  }

  return { load, save, addSession, deleteSession, clearAll, render };

})();
