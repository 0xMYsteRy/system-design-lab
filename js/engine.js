// Isometric diagram stage: blocks on an iso grid floor, label tags, arrows and animated packets.
import { ICONS } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
export const W = 1000, H = 600;
const PAD_T = 34, PAD_B = 46; // vertical padding so tall blocks and tags fit

export const KIND_LABEL = {
  req: 'request', res: 'response', write: 'write', read: 'read', async: 'async / background job',
  fail: 'failed request', hit: 'cache hit', miss: 'cache miss', data: 'replication / data', ctrl: 'control / heartbeat',
};

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const pts = (a) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
export const px = (x) => (x * W) / 100;
export const py = (y) => PAD_T + (y * (H - PAD_T - PAD_B)) / 100;

// block geometry
const BW = 40, BH = 20, BD = 20; // top rhombus half-width / half-height, side depth
const CAT = {
  server: 'compute', service: 'compute', worker: 'compute', gateway: 'compute', code: 'compute', gpu: 'compute',
  db: 'data', storage: 'data', disk: 'data', doc: 'data',
  cache: 'cache', queue: 'queue', stream: 'queue', mail: 'queue', bell: 'queue',
  lb: 'net', cdn: 'net', dns: 'net', cloud: 'net', map: 'net',
  browser: 'client', phone: 'client', user: 'client', users: 'client',
  shield: 'sec', lock: 'sec', key: 'sec', card: 'sec',
  chart: 'obs', clock: 'obs', search: 'obs',
};
const SHAPE = { db: 'cyl', storage: 'cyl', lb: 'hex', cdn: 'hex', queue: 'slab', stream: 'slab', users: 'crowd', user: 'person' };
const PEOPLE = ['#e07a5f', '#3d85c6', '#81b29a', '#f2cc8f', '#9b72cf', '#e8a0bf', '#5fa8a0'];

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
    for (const [id, cls] of [['ah', 'arrowhead'], ['ahh', 'arrowhead hot']]) {
      const m = el('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0 0L10 5L0 10z', class: cls }, m);
    }
    this.gFloor = el('g', { class: 'floor' }, svg);
    this.drawFloor();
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

  drawFloor() {
    const step = 46, k = Math.tan(Math.PI / 6); // 30° iso lines
    const d = [];
    for (let c = -W; c < W + H / k; c += step) {
      d.push(`M${c} 0L${c - H / k} ${H}`);
      d.push(`M${c - H / k} 0L${c} ${H}`);
    }
    el('path', { d: d.join(''), class: 'isogrid' }, this.gFloor);
  }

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
      const kind = t === 'zone' ? 'zone' : t === 'chip' ? 'chip' : t === 'dot' ? 'dot' : 'block';
      n._kind = kind;
      const x = px(n.x), y = py(n.y);
      if (kind === 'block') {
        const sh = SHAPE[t] || 'box';
        n._shape = sh;
        const hw = sh === 'crowd' ? 54 : sh === 'slab' ? 50 : sh === 'person' ? 26 : BW;
        const hh = sh === 'crowd' ? 27 : sh === 'person' ? 13 : BH;
        this.pos[id] = { x, y, fx: x, fy: y + 10, hw: hw + 4, hh: hh + 4, shape: 'rhombus' };
      } else if (kind === 'chip') {
        const w = n.w || Math.max(78, String(n.label ?? id).length * 8.2 + 26);
        const h = n.h || 36;
        n._w = w; n._h = h;
        this.pos[id] = { x, y, fx: x, fy: y, hw: w / 2, hh: h / 2, shape: 'rect' };
      } else if (kind === 'dot') {
        const w = n.w || 26;
        n._w = w;
        this.pos[id] = { x, y, fx: x, fy: y, hw: w / 2, hh: w / 2, shape: 'rect' };
      } else {
        n._w = n.w || 300; n._h = n.h || 200;
        this.pos[id] = { x, y, fx: x, fy: y, hw: n._w / 2, hh: n._h / 2, shape: 'rect' };
      }
    }

    // edges (explicit + implied by flows), with arrowheads in the directions that carry traffic
    const flows = (s.flows || []).map(normFlow).filter((f) => nodes[f.a] && nodes[f.b]);
    const ekeys = new Map();
    const keyOf = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
    const addEdge = (a, b, o = {}) => {
      if (!nodes[a] || !nodes[b]) return;
      const k = keyOf(a, b);
      const prev = ekeys.get(k) || { a, b, fwd: false, back: false };
      ekeys.set(k, { ...prev, ...o, a: prev.a, b: prev.b });
    };
    for (const e of s.edges || []) { const [a, b, o = {}] = e; addEdge(a, b, o); }
    for (const f of flows) {
      if (f.noEdge) continue;
      addEdge(f.a, f.b, f.kind === 'async' || f.kind === 'ctrl' ? { dash: true, ...(f.edge || {}) } : f.edge || {});
      const e = ekeys.get(keyOf(f.a, f.b));
      if (f.rate !== 0) { if (e.a === f.a) e.fwd = true; else e.back = true; }
    }
    for (const [, e] of ekeys) this.drawEdge(e);

    // paint back-to-front so nearer blocks overlap farther ones
    const order = Object.values(nodes).sort((a, b) => (a._kind === 'zone' ? -1 : 0) - (b._kind === 'zone' ? -1 : 0) || a.y - b.y || a.x - b.x);
    for (const n of order) this.drawNode(n);
    for (const n of s.notes || []) this.drawNote(n);

    const old = new Map(this.flows.map((f) => [f.key, f]));
    const pairCount = {};
    for (const f of flows) { const k = keyOf(f.a, f.b); pairCount[k] = (pairCount[k] || 0) + 1; }
    this.flows = flows.map((f, i) => {
      const key = `${f.a}>${f.b}:${f.kind}:${i}`;
      const both = pairCount[keyOf(f.a, f.b)] > 1;
      const o = old.get(key);
      return { ...f, key, off: both ? (f.a < f.b ? 6 : -6) : 0, acc: o && !resetPackets ? o.acc : 0.6 + Math.random() * 0.5 };
    });
    const keys = new Set(this.flows.map((f) => f.key));
    if (resetPackets) { this.packets.forEach((p) => p.el.remove()); this.packets = []; }
    else this.packets = this.packets.filter((p) => { if (keys.has(p.f.key)) return true; p.el.remove(); return false; });
    for (const p of this.packets) p.f = this.flows.find((f) => f.key === p.f.key);
  }

  // connection points on each node's footprint
  edgePts(a, b) {
    const A = this.pos[a], B = this.pos[b];
    const dx = B.fx - A.fx, dy = B.fy - A.fy;
    const clip = (P, sx, sy) => {
      let t;
      if (P.shape === 'rhombus') t = 1 / (Math.abs(sx) / P.hw + Math.abs(sy) / P.hh || 1e-6);
      else t = Math.min(P.hw / (Math.abs(sx) || 1e-6), P.hh / (Math.abs(sy) || 1e-6));
      t = Math.min(t, 0.45);
      return { x: P.fx + sx * t, y: P.fy + sy * t };
    };
    return [clip(A, dx, dy), clip(B, -dx, -dy)];
  }

  drawEdge(e) {
    const [p1, p2] = this.edgePts(e.a, e.b);
    const cls = 'edge' + (e.dash ? ' dash' : '') + (e.hot ? ' hot' : '') + (e.cut ? ' cut' : '');
    el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, class: cls, 'marker-end': e.fwd && !e.cut ? 'url(#ah)' : null, 'marker-start': e.back && !e.cut ? 'url(#ah)' : null }, this.gEdges);
    const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    if (e.cut) el('path', { d: `M${mx - 8} ${my - 8}L${mx + 8} ${my + 8}M${mx + 8} ${my - 8}L${mx - 8} ${my + 8}`, class: 'xmark' }, this.gEdges);
    if (e.label) {
      const w = String(e.label).length * 6.9 + 14;
      const g = el('g', { transform: `translate(${mx},${my - 14})`, class: 'elabel' }, this.gEdges);
      el('rect', { x: -w / 2, y: -10, width: w, height: 20, rx: 6 }, g);
      el('text', { y: 4, 'text-anchor': 'middle' }, g).textContent = e.label;
    }
  }

  drawNode(n) {
    const P = this.pos[n.id];
    const cat = CAT[n.t] || 'misc';
    const g = el('g', { class: `node k-${n._kind} t-${n.t || 'server'} cat-${cat} ${n.st ? 'st-' + n.st : ''} ${n.cls || ''}`, transform: `translate(${P.x},${P.y})` }, n._kind === 'zone' ? this.gZones : this.gNodes);
    if (n._kind === 'zone') return this.drawZone(g, n);
    if (n._kind === 'dot') {
      el('circle', { r: n._w / 2, class: 'dot' }, g);
      if (n.label) el('text', { y: n._w / 2 + 16, 'text-anchor': 'middle', class: 'sub' }, g).textContent = n.label;
      return;
    }
    if (n._kind === 'chip') return this.drawChip(g, n);

    // focus ring on the floor
    if (n.st === 'focus') el('ellipse', { cx: 0, cy: 10, rx: P.hw + 14, ry: P.hh + 8, class: 'ring' }, g);
    // soft shadow
    el('ellipse', { cx: 0, cy: 24, rx: P.hw - 2, ry: P.hh - 6, class: 'shadow' }, g);

    const sh = n._shape;
    let topY = -10; // y of top-face centre
    if (sh === 'box') this.box(g, 0, -10, BW, BH, BD);
    else if (sh === 'slab') { this.box(g, 0, 0, 50, 18, 12); topY = 0; for (let i = -2; i <= 2; i++) el('line', { x1: i * 14 - 9, y1: i * 7 - 4.5 + 0, x2: i * 14 + 9, y2: i * 7 + 4.5, class: 'stripe' }, g); }
    else if (sh === 'cyl') this.cyl(g, 0, -10, 34, 17, 26);
    else if (sh === 'hex') this.hex(g, 0, -10, 40, 22);
    else if (sh === 'crowd') { this.crowd(g, n); topY = null; }
    else if (sh === 'person') { el('ellipse', { cx: 0, cy: 12, rx: 24, ry: 12, class: 'tile' }, g); this.person(g, 0, 10, 1.6, PEOPLE[1]); topY = null; }

    // icon painted on the top face
    const icon = ICONS[n.t];
    if (icon && topY != null && sh !== 'slab') {
      const ig = el('g', { transform: `translate(0,${topY}) matrix(1,0.5,-1,0.5,0,0) scale(${sh === 'cyl' ? 1.05 : 1.15}) translate(-12,-12)`, class: 'icon' }, g);
      el('path', { d: icon, 'vector-effect': 'non-scaling-stroke' }, ig);
    }
    if (n.st === 'down') el('path', { d: 'M-12 -12L12 12M12 -12L-12 12', class: 'xmark', transform: 'translate(30,-24)' }, g);

    // label tag under the block
    const label = String(n.label ?? n.id);
    const hasSub = n.sub != null && n.sub !== '';
    const tw = Math.max(label.length * 7.7, hasSub ? String(n.sub).length * 6.4 : 0) + 20;
    const th = hasSub ? 34 : 22;
    const ty = sh === 'crowd' ? 44 : sh === 'person' ? 30 : sh === 'slab' ? 32 : 34;
    const tag = el('g', { class: 'ltag', transform: `translate(0,${ty})` }, g);
    el('rect', { x: -tw / 2, y: 0, width: tw, height: th, rx: 7 }, tag);
    el('text', { y: 15.5, 'text-anchor': 'middle', class: 'label' }, tag).textContent = label;
    if (hasSub) el('text', { y: 28.5, 'text-anchor': 'middle', class: 'sub' }, tag).textContent = n.sub;
    if (n.bar != null) {
      const v = Math.max(0, Math.min(1, n.bar));
      el('rect', { x: -tw / 2 + 6, y: th + 4, width: tw - 12, height: 5, rx: 2.5, class: 'barbg' }, tag);
      el('rect', { x: -tw / 2 + 6, y: th + 4, width: (tw - 12) * v, height: 5, rx: 2.5, class: 'barfg ' + (v > 0.85 ? 'bad' : v > 0.65 ? 'warn' : 'ok') }, tag);
    }
    if (n.badge != null) {
      const bw = Math.max(34, String(n.badge).length * 7 + 14);
      const by = sh === 'crowd' ? -40 : -44;
      const bg = el('g', { transform: `translate(${Math.min(P.hw, 30)},${by})`, class: 'badge ' + (n.badgeCls || '') }, g);
      el('rect', { x: -bw / 2, y: -10, width: bw, height: 20, rx: 10 }, bg);
      el('text', { y: 4, 'text-anchor': 'middle' }, bg).textContent = n.badge;
    }
  }

  box(g, cx, cy, hw, hh, d) {
    const top = [[cx, cy - hh], [cx + hw, cy], [cx, cy + hh], [cx - hw, cy]];
    el('polygon', { points: pts([[cx - hw, cy], [cx, cy + hh], [cx, cy + hh + d], [cx - hw, cy + d]]), class: 'f-left' }, g);
    el('polygon', { points: pts([[cx, cy + hh], [cx + hw, cy], [cx + hw, cy + d], [cx, cy + hh + d]]), class: 'f-right' }, g);
    el('polygon', { points: pts(top), class: 'f-top' }, g);
  }

  cyl(g, cx, cy, rx, ry, d) {
    el('path', { d: `M${cx - rx} ${cy}L${cx - rx} ${cy + d}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + d}L${cx + rx} ${cy}Z`, class: 'f-left' }, g);
    el('path', { d: `M${cx} ${cy + ry}L${cx} ${cy + ry + d}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + d}L${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}Z`, class: 'f-right' }, g);
    el('path', { d: `M${cx - rx} ${cy + d * 0.45}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + d * 0.45}`, class: 'ring-line' }, g);
    el('ellipse', { cx, cy, rx, ry, class: 'f-top' }, g);
  }

  hex(g, cx, cy, r, d) {
    const v = [0, 60, 120, 180, 240, 300].map((a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * 0.5 * Math.sin((a * Math.PI) / 180)]);
    const dn = (p) => [p[0], p[1] + d];
    // visible side faces: 0→60, 60→120, 120→180
    el('polygon', { points: pts([v[0], v[1], dn(v[1]), dn(v[0])]), class: 'f-right' }, g);
    el('polygon', { points: pts([v[1], v[2], dn(v[2]), dn(v[1])]), class: 'f-mid' }, g);
    el('polygon', { points: pts([v[2], v[3], dn(v[3]), dn(v[2])]), class: 'f-left' }, g);
    el('polygon', { points: pts(v), class: 'f-top' }, g);
  }

  person(g, x, y, s, color) {
    const pg = el('g', { transform: `translate(${x},${y}) scale(${s})`, class: 'person' }, g);
    el('path', { d: 'M-5 0 Q-5 -11 0 -11 Q5 -11 5 0 Z', fill: color }, pg);
    el('circle', { cx: 0, cy: -15, r: 4, class: 'head' }, pg);
    return pg;
  }

  crowd(g, n) {
    // platform tile
    this.box(g, 0, 4, 54, 27, 7);
    const spots = [[-26, 4], [-8, -5], [10, -12], [-10, 12], [8, 4], [26, -3], [-28, -6], [26, 12], [-2, 20]];
    spots.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => this.person(g, x, y + 2, 1, PEOPLE[i % PEOPLE.length]));
  }

  drawChip(g, n) {
    const w = n._w, h = n._h;
    if (n.st === 'focus') el('rect', { x: -w / 2 - 6, y: -h / 2 - 6, width: w + 12, height: h + 12, rx: 14, class: 'ring' }, g);
    // a little thickness so chips look like tokens on the floor
    el('rect', { x: -w / 2, y: -h / 2 + 4, width: w, height: h, rx: Math.min(h / 2, 12), class: 'chip-side' }, g);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: Math.min(h / 2, 12), class: 'card' }, g);
    el('text', { y: n.sub ? -2 : 5, 'text-anchor': 'middle', class: 'label' }, g).textContent = n.label ?? n.id;
    if (n.sub) el('text', { y: 13, 'text-anchor': 'middle', class: 'sub' }, g).textContent = n.sub;
    if (n.badge != null) {
      const bw = Math.max(34, String(n.badge).length * 7 + 14);
      const bg = el('g', { transform: `translate(${w / 2 - bw / 2 + 6},${-h / 2 - 6})`, class: 'badge ' + (n.badgeCls || '') }, g);
      el('rect', { x: -bw / 2, y: -10, width: bw, height: 20, rx: 10 }, bg);
      el('text', { y: 4, 'text-anchor': 'middle' }, bg).textContent = n.badge;
    }
  }

  drawZone(g, n) {
    const w = n._w, h = n._h;
    el('rect', { x: -w / 2, y: -h / 2 + 6, width: w, height: h, rx: 18, class: 'zone-side' }, g);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 18, class: 'zone' }, g);
    const lw = String(n.label || '').length * 7.4 + 18;
    const lg = el('g', { transform: `translate(${-w / 2 + 14},${-h / 2 - 11})`, class: 'zlabel' }, g);
    el('rect', { x: 0, y: 0, width: lw, height: 22, rx: 6 }, lg);
    el('text', { x: 9, y: 15 }, lg).textContent = n.label || '';
  }

  drawNote(n) {
    const lines = String(n.text).split('\n');
    // widen to fit the longest line (translations can run longer than the source text)
    const longest = Math.max(0, ...lines.map((l) => l.length));
    const w = Math.max(n.w || 230, longest * 7.3 + 26, n.title ? n.title.length * 7.8 + 26 : 0);
    const lh = 19;
    const h = lines.length * lh + 16 + (n.title ? 26 : 0);
    const g = el('g', { class: 'note ' + (n.cls || ''), transform: `translate(${px(n.x)},${py(n.y)})` }, this.gNotes);
    el('rect', { x: 2, y: 4, width: w, height: h, rx: 10, class: 'note-shadow' }, g);
    el('rect', { x: 0, y: 0, width: w, height: h, rx: 10 }, g);
    let y = 20;
    if (n.title) {
      el('text', { x: 12, y: 18, class: 'ntitle' }, g).textContent = n.title;
      el('line', { x1: 0, x2: w, y1: 27, y2: 27, class: 'nrule' }, g);
      y = 45;
    }
    for (const ln of lines) {
      el('text', { x: 12, y, class: 'ntext' }, g).textContent = ln;
      y += lh;
    }
  }

  spawn(f) {
    if (!this.pos[f.a] || !this.pos[f.b]) return;
    const c = el('circle', { r: f.size || 5.5, class: 'pk k-' + f.kind }, this.gPk);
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
      const t = (this.time - p.t0) / dur;
      const failAt = f.failAt ?? 0.58;
      const nx = -(p2.y - p1.y) / len, ny = (p2.x - p1.x) / len;
      if (p.fail && t >= failAt) {
        if (!p.dead) {
          p.dead = this.time;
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
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      p.el.setAttribute('cx', (p1.x + (p2.x - p1.x) * e + nx * f.off).toFixed(1));
      p.el.setAttribute('cy', (p1.y + (p2.y - p1.y) * e + ny * f.off).toFixed(1));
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
