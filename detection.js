/* ════════════════════════════════════════════════
   detection.js  —  Detection pipeline
   ════════════════════════════════════════════════
   Replace the MOCK RESULT section with your real
   model API call. Everything else (progress UI,
   result rendering, history saving) is wired up.
   ════════════════════════════════════════════════ */

const Detection = (() => {

  /* ── PRIVATE STATE ── */
  let _results = [];

  /* ── PUBLIC GETTER ── */
  function getResults() {
    return _results;
  }

  /* ══════════════════════════════════════════════
     MAIN PIPELINE
     Call this with the array of File objects to
     process. Returns the array of result objects.
  ══════════════════════════════════════════════ */
  async function run(files) {
    _results = [];

    const progressWrap  = document.getElementById('progress-wrap');
    const progressFill  = document.getElementById('progress-fill');
    const progressLabel = document.getElementById('progress-label-text');
    const progressPct   = document.getElementById('progress-pct');

    progressWrap.classList.add('visible');
    progressFill.classList.add('active');   // shimmer animation

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const pct  = Math.round((i / files.length) * 100);

      progressFill.style.width    = pct + '%';
      progressPct.textContent     = pct + '%';
      progressLabel.textContent   = `Processing: ${file.name}`;

      /* ─────────────────────────────────────────
         MOCK RESULT
         Replace this block with your real API:

           const formData = new FormData();
           formData.append('image', file);
           const res  = await fetch('/api/detect', { method: 'POST', body: formData });
           const data = await res.json();
           // data should contain: count, clusters, confidence, detections[]

         detections[] items should follow the shape:
           { cluster_id, grape_count, confidence, bbox: [x, y, w, h] }
      ───────────────────────────────────────── */
      await Utils.sleep(500 + Math.random() * 900);

      const count      = Math.floor(Math.random() * 80) + 8;
      const clusters   = Math.max(1, Math.floor(count / (5 + Math.random() * 5)));
      const confidence = parseFloat((0.82 + Math.random() * 0.15).toFixed(2));

      const detections = Array.from({ length: clusters }, (_, ci) => ({
        cluster_id:  ci + 1,
        grape_count: ci === clusters - 1
          ? count - Math.floor(count / clusters) * (clusters - 1)
          : Math.floor(count / clusters),
        confidence:  parseFloat((confidence - Math.random() * 0.05).toFixed(2)),
        bbox: [
          Math.floor(Math.random() * 300),
          Math.floor(Math.random() * 200),
          Math.floor(Math.random() * 100) + 80,
          Math.floor(Math.random() * 100) + 80,
        ],
      }));
      /* ── END MOCK RESULT ── */

      const dataUrl = await Utils.fileToDataURL(file);

      _results.push({
        id:           Date.now() + i,
        filename:     file.name,
        imageDataUrl: dataUrl,
        count,
        clusters,
        confidence,
        detections,
        timestamp:    new Date().toISOString(),
      });
    }

    /* Finish progress */
    progressFill.style.width  = '100%';
    progressPct.textContent   = '100%';
    progressLabel.textContent = 'Complete!';
    progressFill.classList.remove('active');

    await Utils.sleep(350);

    return _results;
  }

  return { run, getResults };

})();
