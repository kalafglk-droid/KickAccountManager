'use strict';
// Runs before Kick's own scripts: its player reads sessionStorage.stream_quality.
const { ipcRenderer } = require('electron');
if (/(^|\.)kick\.com$/.test(location.hostname)) {
  const quality = ipcRenderer.sendSync('quality');
  try {
    if (quality) sessionStorage.setItem('stream_quality', quality);
    else sessionStorage.removeItem('stream_quality');
  } catch {}
}
