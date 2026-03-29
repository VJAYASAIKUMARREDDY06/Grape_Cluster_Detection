/* ════════════════════════════════════════════════
   main.js  —  Application bootstrap & event wiring
   ════════════════════════════════════════════════ */

(function () {

  /* ── STATE ── */
  let uploadedFiles = [];

  /* ── DOM REFS ── */
  const dropArea  = document.getElementById('drop-area');
  const fileInput = document.getElementById('file-input');
  const runBtn    = document.getElementById('run-btn');

  /* ════════════════════════════════════════════════
     UPLOAD HANDLING
  ════════════════════════════════════════════════ */

  /* Click on drop area → open file picker */
  dropArea.addEventListener('click', () => fileInput.click());

  /* File picker change */
  fileInput.addEventListener('change', e => {
    addFiles([...e.target.files]);
    fileInput.value = '';   // reset so same file can be re-selected
  });

  /* Drag events */
  dropArea.addEventListener('dragover', e => {
    e.preventDefault();
    dropArea.classList.add('dragover');
  });

  dropArea.addEventListener('dragleave', () => {
    dropArea.classList.remove('dragover');
  });

  dropArea.addEventListener('drop', e => {
    e.preventDefault();
    dropArea.classList.remove('dragover');
    const images = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    addFiles(images);
  });

  function addFiles(newFiles) {
    uploadedFiles = [...uploadedFiles, ...newFiles];
    refreshUploadUI();
  }

  function removeFile(index) {
    uploadedFiles.splice(index, 1);
    refreshUploadUI();
  }

  function refreshUploadUI() {
    UI.renderPreviews(uploadedFiles, removeFile);
    UI.updateFileBadge(uploadedFiles.length);
    UI.setRunEnabled(uploadedFiles.length > 0);
  }

  /* ════════════════════════════════════════════════
     RUN DETECTION
  ════════════════════════════════════════════════ */

  runBtn.addEventListener('click', async () => {
    if (!uploadedFiles.length) return;

    UI.setRunning(true);

    try {
      const results = await Detection.run(uploadedFiles);

      UI.renderResults(results);
      UI.renderSidebarCounts(results);
      UI.enableExports();

      const previewUrl = results[0]?.imageDataUrl ?? '';
      History.addSession(results, previewUrl);

      Utils.toast('✅  Detection complete!', 'success');
    } catch (err) {
      console.error('Detection error:', err);
      Utils.toast('❌  Detection failed. See console.', 'error');
    } finally {
      UI.setRunning(false);
    }
  });

  /* ════════════════════════════════════════════════
     EXPORT BUTTONS
  ════════════════════════════════════════════════ */

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const results = Detection.getResults();
    if (!results.length) return;
    // Use detailed CSV (per-cluster rows)
    Export.detailedCSV(results);
  });

  document.getElementById('export-img-btn').addEventListener('click', async () => {
    const results = Detection.getResults();
    if (!results.length) return;
    Utils.toast('🖼  Generating annotated images…');
    await Export.annotatedImages(results);
  });

  document.getElementById('export-rpt-btn').addEventListener('click', () => {
    const results = Detection.getResults();
    if (!results.length) return;
    Export.jsonReport(results);
  });

  /* ════════════════════════════════════════════════
     HISTORY TAB
  ════════════════════════════════════════════════ */

  document.getElementById('clear-history-btn').addEventListener('click', () => {
    if (!History.load().length) return;
    History.clearAll();
    History.render();
    Utils.toast('History cleared');
  });

  /* ════════════════════════════════════════════════
     INIT
  ════════════════════════════════════════════════ */

  UI.initModal();
  UI.initResultsTabs();
  History.render();   // pre-populate history count on load

})();
