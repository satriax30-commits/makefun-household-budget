// format.js — money, dates and percentages, one job each.
// All formatting is fixed-locale so figures read the same everywhere.

export function money(amount) {
  const n = Number(amount) || 0;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return sign + '$' + abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function moneyWhole(amount) {
  const n = Number(amount) || 0;
  return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function prettyDate(iso) {
  const parts = String(iso).split('-');
  if (parts.length !== 3) return String(iso);
  const month = MONTHS[Number(parts[1]) - 1] || '';
  return month + ' ' + Number(parts[2]) + ', ' + parts[0];
}

export function shortDate(iso) {
  const parts = String(iso).split('-');
  if (parts.length !== 3) return String(iso);
  return MONTHS[Number(parts[1]) - 1].slice(0, 3) + ' ' + Number(parts[2]);
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
