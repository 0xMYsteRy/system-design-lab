// Diagram stage: renders nodes, edges, notes and animated packets in one SVG.
import { ICONS } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
export const W = 1000, H = 560;

export const KIND_LABEL = {
  req: 'request', res: 'response', write: 'write', read: 'read', async: 'async / background',
  fail: 'failed', hit: 'cache hit', miss: 'cache miss', data: 'data / replication', ctrl: 'control / heartbeat',
};

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const px = (x) => (x * W) / 100;
const py = (y) => (y * H) / 100;

const DEF_SIZE = {
  card: [148, 62], chip: [78, 36], note: [220, 0], zone: [300, 200], dot: [26, 26],
};

export function normFlow(f) {
  if (Array.isArray(f)) {
    const [a, b, kind = 'req', o = {}] = f;
    return { a, b, kind, ...o };
  }
  return { kind: 'req', ...f };
}

export class Stage {
  constructor(svg) {
    this.svg = svg;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'grid', width: 25, height: 25, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 1, cy: 1, r: 1.1, class: 'griddot' }, pat);
    const glow = el('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feGaussianBlur', { stdDeviation: 2.4, result: 'b' }, glow);
    const m = el('feMerge', {}, glow);
    el('feMergeNode', { in: 'b' }, m);
    el('feMergeNode', { in: 'SourceGraphic' }, m);
    el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#grid)' }, svg);
    this.gZones = el('g', {}, svg);
    this.gEdges = el('g', {}, svg);
    this.gNodes = el('g', {}, svg);
    this.gNotes = el('g', {}, svg);
    this.gPk = el('g', {}, svg);
    this.packets = [];
    this.flows = [];
    this.pos = {};
    this.paused = false;
    this.speed = 1;
    this.time = 0;
    this.last = null;
    this.alive = true;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  destroy() { this.alive = false; }

  // state: { nodes: {id:def}, show:[], edges:[], flows:[], set:{}, state:{}, notes:[] }
  render(s, { resetPackets = false } = {}) {
    this.gZones.innerHTML = '';
    this.gEdges.innerHTML = '';
    this.gNodes.innerHTML = '';
    this.gNotes.innerHTML = '';
    const nodes = {};
    for (const id of s.show) {
      const base = s.nodes[id];
      if (!base) { console.warn('missing node', id); continue; }
      nodes[id] = { id, ...base, ...(s.set[id] || {}), st: (s.state || {})[id] || (s.set[id] || {}).st || base.st };
    }
    this.nodes = nodes;
    this.pos = {};
    for (const id in nodes) {
      const n = nodes[id];
      const t = n.t || 'server';
      const kind = t === 'zone' ? 'zone' : t === 'chip' ? 'chip' : t === 'dot' ? 'dot' : 'card';
      const [dw, dh] = DEF_SIZE[kind];
      let autoW = dw;
      if (kind === 'card' || kind === 'chip') {
        const iconPad = kind === 'card' && ICONS[t] ? 56 : 28;
        const lw = String(n.label ?? id).length * 8.7;
        const sw = n.sub != null ? String(n.sub).length * 7.1 : 0;
        autoW = Math.max(kind === 'chip' ? dw : 120, Math.ceil(iconPad + Math.max(lw, sw)));
      }
      n._w = n.w || autoW; n._h = n.h || dh; n._kind = kind;
      this.pos[id] = { x: px(n.x), y: py(n.y), hw: n._w / 2, hh: n._h / 2 };
    }

    // edges (explicit + implied by flows)
    const flows = (s.flows || []).map(normFlow).filter((f) => nodes[f.a] && nodes[f.b]);
    const ekeys = new Map();
    const addEdge = (a, b, o = {}) => {
      if (!nodes[a] || !nodes[b]) return;
      const k = a < b ? a + '|' + b : b + '|' + a;
      const prev = ekeys.get(k) || {};
      ekeys.set(k, { a, b, ...prev, ...o });
    };
    for (const e of s.edges || []) {
      const [a, b, o = {}] = e;
      addEdge(a, b, o);
    }
    for (const f of flows) if (!f.noEdge) addEdge(f.a, f.b, f.kind === 'async' || f.kind === 'ctrl' ? { dash: true, ...(f.edge || {}) } : f.edge || {});
    for (const [, e] of ekeys) this.drawEdge(e);

    for (const id in nodes) this.drawNode(nodes[id]);
    for (const n of s.notes || []) this.drawNote(n);

    // flows: keep timers for flows that persist
    const old = new Map(this.flows.map((f) => [f.key, f]));
    const pairCount = {};
    for (const f of flows) {
      const k = f.a < f.b ? f.a + '|' + f.b : f.b + '|' + f.a;
      pairCount[k] = (pairCount[k] || 0) + 1;
    }
    this.flows = flows.map((f, i) => {
      const key = `${f.a}>${f.b}:${f.kind}:${i}`;
      const k = f.a < f.b ? f.a + '|' + f.b : f.b + '|' + f.a;
      const both = pairCount[k] > 1;
      const o = old.get(key);
      return { ...f, key, off: both ? (f.a < f.b ? 6 : -6) : 0, acc: o && !resetPackets ? o.acc : 0.6 + Math.random() * 0.5 };
    });
    const keys = new Set(this.flows.map((f) => f.key));
    if (resetPackets) { this.packets.forEach((p) => p.el.remove()); this.packets = []; }
    else this.packets = this.packets.filter((p) => { if (keys.has(p.f.key)) return true; p.el.remove(); return false; });
    for (const p of this.packets) p.f = this.flows.find((f) => f.key === p.f.key);
  }

  edgePts(a, b) {
    const A = this.pos[a], B = this.pos[b];
    const dx = B.x - A.x, dy = B.y - A.y;
    const clip = (P, sx, sy) => {
      const t = Math.min(P.hw / (Math.abs(sx) || 1e-6), P.hh / (Math.abs(sy) || 1e-6));
      return { x: P.x + sx * Math.min(t, 1), y: P.y + sy * Math.min(t, 1) };
    };
    const p1 = clip(A, dx, dy), p2 = clip(B, -dx, -dy);
    return [p1, p2];
  }

  drawEdge(e) {
    const [p1, p2] = this.edgePts(e.a, e.b);
    el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, class: 'edge' + (e.dash ? ' dash' : '') + (e.hot ? ' hot' : '') + (e.cut ? ' cut' : '') }, this.gEdges);
    if (e.cut) {
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      el('path', { d: `M${mx - 8} ${my - 8}L${mx + 8} ${my + 8}M${mx + 8} ${my - 8}L${mx - 8} ${my + 8}`, class: 'xmark' }, this.gEdges);
    }
    if (e.label) {
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      const t = el('text', { x: mx, y: my - 8, class: 'elabel', 'text-anchor': 'middle' }, this.gEdges);
      t.textContent = e.label;
    }
  }

  drawNode(n) {
    const P = this.pos[n.id];
    const g = el('g', { class: `node k-${n._kind} t-${n.t || 'server'} ${n.st ? 'st-' + n.st : ''} ${n.cls || ''}`, transform: `translate(${P.x},${P.y})` }, n._kind === 'zone' ? this.gZones : this.gNodes);
    const w = n._w, h = n._h;
    if (n._kind === 'zone') {
      el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 18, class: 'zone' }, g);
      const t = el('text', { x: -w / 2 + 14, y: -h / 2 + 22, class: 'zlabel' }, g);
      t.textContent = n.label || '';
      return;
    }
    if (n._kind === 'dot') {
      el('circle', { r: w / 2, class: 'dot' }, g);
      if (n.label) { const t = el('text', { y: w / 2 + 16, 'text-anchor': 'middle', class: 'sub' }, g); t.textContent = n.label; }
      return;
    }
    if (n.st === 'focus') el('rect', { x: -w / 2 - 6, y: -h / 2 - 6, width: w + 12, height: h + 12, rx: 16, class: 'ring' }, g);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: n._kind === 'chip' ? h / 2 : 12, class: 'card' }, g);
    const icon = ICONS[n.t] ?? '';
    const hasIcon = n._kind === 'card' && icon;
    if (hasIcon) {
      const ig = el('g', { transform: `translate(${-w / 2 + 12},${-12}) scale(1)`, class: 'icon' }, g);
      el('path', { d: icon }, ig);
    }
    const tx = hasIcon ? -w / 2 + 44 : 0;
    const anchor = hasIcon ? 'start' : 'middle';
    const hasSub = n.sub != null && n.sub !== '';
    const lab = el('text', { x: tx, y: hasSub ? -3 : 5, class: 'label', 'text-anchor': anchor }, g);
    lab.textContent = n.label ?? n.id;
    if (hasSub) {
      const sub = el('text', { x: tx, y: 15, class: 'sub', 'text-anchor': anchor }, g);
      sub.textContent = n.sub;
    }
    if (n.badge != null) {
      const bw = Math.max(34, String(n.badge).length * 7.4 + 14);
      const bg = el('g', { transform: `translate(${w / 2 - bw / 2 + 6},${-h / 2 - 4})`, class: 'badge ' + (n.badgeCls || '') }, g);
      el('rect', { x: -bw / 2, y: -11, width: bw, height: 22, rx: 11 }, bg);
      const bt = el('text', { y: 4, 'text-anchor': 'middle' }, bg);
      bt.textContent = n.badge;
    }
    if (n.bar != null) {
      const v = Math.max(0, Math.min(1, n.bar));
      el('rect', { x: -w / 2, y: h / 2 + 7, width: w, height: 7, rx: 3.5, class: 'barbg' }, g);
      el('rect', { x: -w / 2, y: h / 2 + 7, width: w * v, height: 7, rx: 3.5, class: 'barfg ' + (v > 0.85 ? 'bad' : v > 0.65 ? 'warn' : 'ok') }, g);
    }
    if (n.st === 'down') {
      el('path', { d: `M${-14} ${-14}L14 14M14 -14L-14 14`, class: 'xmark', transform: `translate(${w / 2 - 4},${h / 2 - 4}) scale(.7)` }, g);
    }
  }

  drawNote(n) {
    const lines = String(n.text).split('\n');
    const w = n.w || 230;
    const lh = 19;
    const h = lines.length * lh + 18 + (n.title ? 20 : 0);
    const g = el('g', { class: 'note ' + (n.cls || ''), transform: `translate(${px(n.x)},${py(n.y)})` }, this.gNotes);
    el('rect', { x: 0, y: 0, width: w, height: h, rx: 10 }, g);
    let y = 20;
    if (n.title) { const t = el('text', { x: 12, y, class: 'ntitle' }, g); t.textContent = n.title; y += 20; }
    for (const ln of lines) {
      const t = el('text', { x: 12, y, class: 'ntext' }, g);
      t.textContent = ln;
      y += lh;
    }
  }

  spawn(f) {
    if (!this.pos[f.a] || !this.pos[f.b]) return;
    const c = el('circle', { r: f.size || 5.5, class: 'pk k-' + f.kind, filter: 'url(#glow)' }, this.gPk);
    const fail = f.kind === 'fail' || (f.fail && Math.random() < f.fail);
    this.packets.push({ f, t0: this.time, el: c, fail, dead: null });
  }

  loop(ts) {
    if (!this.alive) return;
    const dt = this.last == null ? 0 : Math.min(0.05, (ts - this.last) / 1000);
    this.last = ts;
    if (!this.paused && document.visibilityState !== 'hidden') {
      const d = dt * this.speed;
      this.time += d;
      for (const f of this.flows) {
        if (f.rate === 0) continue;
        f.acc += d * (f.rate ?? 1);
        let guard = 0;
        while (f.acc >= 1 && guard++ < 6) { f.acc -= 1; this.spawn(f); }
      }
      this.updatePackets();
    }
    requestAnimationFrame(this.loop);
  }

  updatePackets() {
    const keep = [];
    for (const p of this.packets) {
      const f = p.f;
      if (!f || !this.pos[f.a] || !this.pos[f.b]) { p.el.remove(); continue; }
      const [p1, p2] = this.edgePts(f.a, f.b);
      const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const dur = f.dur || Math.max(0.55, len / (240 * (f.speed || 1)));
      let t = (this.time - p.t0) / dur;
      const failAt = f.failAt ?? 0.58;
      if (p.fail && t >= failAt) {
        if (!p.dead) {
          p.dead = this.time;
          const nx = -(p2.y - p1.y) / len, ny = (p2.x - p1.x) / len;
          const x = p1.x + (p2.x - p1.x) * failAt + nx * f.off, y = p1.y + (p2.y - p1.y) * failAt + ny * f.off;
          p.el.remove();
          p.el = el('path', { d: `M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}`, class: 'pkx' }, this.gPk);
        }
        const age = this.time - p.dead;
        if (age > 0.7) { p.el.remove(); continue; }
        p.el.setAttribute('opacity', String(1 - age / 0.7));
        keep.push(p);
        continue;
      }
      if (t >= 1) { p.el.remove(); continue; }
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out
      const nx = -(p2.y - p1.y) / len, ny = (p2.x - p1.x) / len;
      const x = p1.x + (p2.x - p1.x) * e + nx * f.off;
      const y = p1.y + (p2.y - p1.y) * e + ny * f.off;
      p.el.setAttribute('cx', x.toFixed(1));
      p.el.setAttribute('cy', y.toFixed(1));
      keep.push(p);
    }
    this.packets = keep;
  }

  replay() {
    this.packets.forEach((p) => p.el.remove());
    this.packets = [];
    for (const f of this.flows) f.acc = 0.9 + Math.random() * 0.1;
  }
}
