// Dump translatable lesson content of one module in the ::field format.
// Usage: node tools/i18n/dump.mjs m01 > tools/i18n/src/en/m01.txt
const id = process.argv[2];
const { MODULES } = await import(new URL('../../js/curriculum.js', import.meta.url));
const M = MODULES.find((m) => m.id === id);
const out = [];
const f = (k, v) => { if (v == null || v === '') return; out.push(String(v).includes('\n') ? `::${k}\n${v}` : `::${k} ${v}`); };
for (const L of M.lessons) {
  out.push(`@@ ${L.id}`);
  if (L.metrics?.length) f('metrics', L.metrics.map((m) => `${m.id}=${m.label}`).join(' | '));
  if (L.lab) { f('lab.title', L.lab.title); for (const c of L.lab.controls || []) { f(`lab.${c.id}`, c.label); for (const o of c.options || []) f(`lab.${c.id}.${o[0]}`, o[1]); } }
  L.steps.forEach((s, k) => {
    out.push(`## ${k + 1}`);
    f('title', s.title); f('text', s.text); f('key', s.key);
    (s.notes || []).forEach((n, j) => { f(`note${j + 1}.title`, n.title); f(`note${j + 1}.text`, n.text); });
    if (s.lab && s.lab !== true) { f('lab.title', s.lab.title); for (const c of s.lab.controls || []) { f(`lab.${c.id}`, c.label); for (const o of c.options || []) f(`lab.${c.id}.${o[0]}`, o[1]); } }
  });
}
out.push('@@ quiz');
for (const q of M.quiz || []) { f('q', q.q); f('o', q.o.join(' || ')); f('e', q.e); }
console.log(out.join('\n'));
