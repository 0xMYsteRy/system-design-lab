// Formatting helpers shared by lesson labs.
export function num(n, d = 1) {
  if (!isFinite(n)) return '∞';
  const a = Math.abs(n);
  if (a >= 1e12) return (n / 1e12).toFixed(d).replace(/\.0+$/, '') + 'T';
  if (a >= 1e9) return (n / 1e9).toFixed(d).replace(/\.0+$/, '') + 'B';
  if (a >= 1e6) return (n / 1e6).toFixed(d).replace(/\.0+$/, '') + 'M';
  if (a >= 1e3) return (n / 1e3).toFixed(d).replace(/\.0+$/, '') + 'K';
  if (a >= 10 || Number.isInteger(n)) return String(Math.round(n));
  return n.toFixed(d);
}
export function bytes(b) {
  if (!isFinite(b)) return '∞';
  const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
  let i = 0;
  while (Math.abs(b) >= 1000 && i < u.length - 1) { b /= 1000; i++; }
  return (b >= 100 || i === 0 ? Math.round(b) : b.toFixed(1)) + ' ' + u[i];
}
export function ms(x) {
  if (!isFinite(x)) return '∞';
  if (x >= 1000) return (x / 1000).toFixed(x >= 10000 ? 0 : 1) + ' s';
  if (x < 1) return (x * 1000).toFixed(0) + ' µs';
  return Math.round(x) + ' ms';
}
export const pct = (x, d = 0) => (x * 100).toFixed(d) + '%';
export function bps(b) { return bytes(b).replace('B', 'B/s'); }
export function gbps(bytesPerSec) { return (bytesPerSec * 8 / 1e9).toFixed(bytesPerSec * 8 / 1e9 >= 10 ? 0 : 2) + ' Gbps'; }
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const grade = (v, warn, bad) => (v >= bad ? 'bad' : v >= warn ? 'warn' : 'good');
export function table(rows) {
  return '<table>' + rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('') + '</table>';
}
// deterministic pseudo random for labs
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
