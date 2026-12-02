// Shared data loading + helpers for all views.
export const TIER_LABEL = { S: 'CATASTROPHIC', A: 'CRITICAL', B: 'SEVERE', C: 'MAJOR' };
export const TIER_MIN = { S: 62, A: 52, B: 41, C: 0 };
export const DIMS = ['ECONOMIC', 'PHYSICAL', 'SCALE', 'SOCIETAL', 'STRATEGIC', 'NOVELTY'];
let cache;
export const loadData = () => (cache ??= fetch('/data.json').then((r) => r.json()));
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fmtUsd = (n) => n == null ? 'undisclosed'
  : n >= 999.5e6 ? '$' + (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B est.'
  : n >= 999.5e3 ? '$' + Math.round(n / 1e6) + 'M est.' : '$' + Math.round(n / 1e3) + 'K est.';
export const setStats = (A) => {
  const el = document.getElementById('stats');
  if (el) el.textContent = `${A.length} ATTACKS · 1988–2026 · ${A.filter((a) => a.t === 'S').length} CATASTROPHIC`;
};
