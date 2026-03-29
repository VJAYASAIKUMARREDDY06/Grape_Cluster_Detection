/* ════════════════════════════════════════════════
   export.js  —  CSV · JSON · Annotated images
   ════════════════════════════════════════════════ */

const Export = (() => {

  /* ── CSV FROM CURRENT SESSION ── */
  function sessionCSV(session) {
    const rows = [
      ['filename', 'grape_count', 'cluster_count', 'confidence', 'timestamp'],
      ...session.results.map(r => [
        r.filename,
        r.count,
        r.clusters,
        r.confidence,
        r.timestamp,
      ]),
    ];
    const csv = rows.map(row => row.join(',')).join('\n');
    Utils.downloadFile('grape_detection_report.csv', csv, 'text/csv;charset=utf-8;');
    Utils.toast('📊 CSV downloaded', 'success');
  }

  /* ── DETAILED CSV WITH PER-CLUSTER ROWS ── */
  function detailedCSV(results) {
    const rows = [
      ['image', 'cluster_id', 'grape_count', 'confidence', 'bbox_x', 'bbox_y', 'bbox_w', 'bbox_h', 'timestamp'],
    ];

    results.forEach(r => {
      r.detections.forEach(d => {
        rows.push([
          r.filename,
          d.cluster_id,
          d.grape_count,
          d.confidence,
          ...d.bbox,
          r.timestamp,
        ]);
      });
    });

    const csv = rows.map(row => row.join(',')).join('\n');
    Utils.downloadFile('grape_clusters_detailed.csv', csv, 'text/csv;charset=utf-8;');
    Utils.toast('📊 CSV downloaded', 'success');
  }

  /* ── FULL JSON REPORT ── */
  function jsonReport(results) {
    const report = {
      generated_at:  new Date().toISOString(),
      total_images:  results.length,
      total_grapes:  results.reduce((s, r) => s + r.count, 0),
      total_clusters: results.reduce((s, r) => s + r.clusters, 0),
      images: results.map(r => ({
        filename:    r.filename,
        grape_count: r.count,
        clusters:    r.clusters,
        confidence:  r.confidence,
        timestamp:   r.timestamp,
        detections:  r.detections,
      })),
    };

    Utils.downloadFile(
      'grape_detection_report.json',
      JSON.stringify(report, null, 2),
      'application/json',
    );
    Utils.toast('📋 JSON report downloaded', 'success');
  }

  /* ── ANNOTATED IMAGES (canvas-drawn bounding boxes) ── */
  async function annotatedImages(results) {
    for (const r of results) {
      await _drawAnnotated(r);
    }
    Utils.toast('🖼 Annotated images downloaded', 'success');
  }

  async function _drawAnnotated(result) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const canvas  = document.createElement('canvas');
        canvas.width  = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx     = canvas.getContext('2d');

        /* Draw base image */
        ctx.drawImage(img, 0, 0);

        /* Draw bounding boxes */
        result.detections.forEach((d, i) => {
          const [x, y, w, h] = d.bbox;
          const hue  = (i * 47) % 360;
          const color = `hsl(${hue},70%,55%)`;

          ctx.strokeStyle = color;
          ctx.lineWidth   = Math.max(2, img.naturalWidth / 300);
          ctx.strokeRect(x, y, w, h);

          /* Label */
          const label = `#${d.cluster_id}  ${d.grape_count} grapes`;
          const fs    = Math.max(12, img.naturalWidth / 60);
          ctx.font         = `bold ${fs}px Sora, sans-serif`;
          ctx.fillStyle    = color;
          const tw         = ctx.measureText(label).width;
          ctx.fillRect(x, y - fs - 6, tw + 10, fs + 8);
          ctx.fillStyle    = '#fff';
          ctx.fillText(label, x + 5, y - 5);
        });

        /* Trigger download */
        canvas.toBlob(blob => {
          const a    = document.createElement('a');
          a.href     = URL.createObjectURL(blob);
          a.download = `annotated_${result.filename}`;
          a.click();
          URL.revokeObjectURL(a.href);
          resolve();
        }, 'image/jpeg', 0.92);
      };
      img.src = result.imageDataUrl;
    });
  }

  return { sessionCSV, detailedCSV, jsonReport, annotatedImages };

})();
