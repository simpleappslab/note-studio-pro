/* Runs before first paint: decides whether to show the start page, and applies the saved theme so nothing flashes. */
(() => {
  'use strict';
  const root = document.documentElement;
  let workspace = null, pending = false, readable = true;
  try {
    workspace = JSON.parse(localStorage.getItem('notepad-workspace-v1') || 'null');
    pending = localStorage.getItem('note-studio-start') === 'pending';
  } catch { readable = false; }
  const theme = workspace?.settings?.theme;
  const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = ['light', 'dark', 'contrast', 'paper', 'ocean'].includes(theme) ? theme : dark ? 'dark' : 'light';

  const web = ['http:', 'https:'].includes(location.protocol);
  const installed = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  let transfer = false;
  try { transfer = Boolean(sessionStorage.getItem('allnote-ocr-transfer')); } catch {}
  // People with an existing workspace always land in their editor. #start opens this page on purpose; #editor skips it.
  const firstVisit = (readable && !workspace) || pending;
  const hash = location.hash;
  const show = web && !transfer && hash !== '#editor' && (hash === '#start' || (firstVisit && !installed));
  root.toggleAttribute('data-start', show);
})();
