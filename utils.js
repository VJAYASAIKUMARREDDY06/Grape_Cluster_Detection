/* ════════════════════════════════════════════════
   utils.js  —  Shared helper functions
   ════════════════════════════════════════════════ */

const Utils = (() => {

  /** Promise-based setTimeout */
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /** Read a File object as a base64 data URL */
  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('FileReader failed'));
      reader.readAsDataURL(file);
    });
  }

  /** Trigger a file download in the browser */
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /** Format an ISO timestamp to a readable local string */
  function formatDate(isoString) {
    return new Date(isoString).toLocaleString(undefined, {
      year:   'numeric',
      month:  'short',
      day:    'numeric',
      hour:   '2-digit',
      minute: '2-digit',
    });
  }

  /** Clamp a number between min and max */
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /** Show a toast notification (delegates to UI module) */
  function toast(message, type = '') {
    const container = document.getElementById('toast-container');
    const el        = document.createElement('div');
    el.className    = `toast${type ? ' ' + type : ''}`;
    el.textContent  = message;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('removing');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, 3000);
  }

  /** Escape HTML special characters */
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { sleep, fileToDataURL, downloadFile, formatDate, clamp, toast, escapeHTML };

})();
