import { pct, table, grade, hash32 } from '../util.js';
import { tx } from '../i18n.js';

const KEYS = Array.from({ length: 3000 }, (_, i) => 'user:' + i);
function moved(n1, n2) {
  let m = 0;
  for (const k of KEYS) if (hash32(k) % n1 !== hash32(k) % n2) m++;
  return m / KEYS.length;
}

const modulo = {
  id: 'modulo-hashing',
  title: 'The Problem with hash(key) % N',
  mins: 6,
  summary: 'Spreading keys over servers with a modulo works, until you add or remove a server.',
  learn: ['Hash-based distribution', 'Why % N remaps almost every key', 'What a remap costs a cache or database'],
  metrics: [{ id: 'n', label: 'Servers' }, { id: 'moved', label: 'Keys that move' }, { id: 'hit', label: 'Cache hit rate after change' }],
  nodes: {
    k: { t: 'key', x: 10, y: 50, label: 'key "user:42"', sub: 'hash → 2,917,342' },
    f: { t: 'code', x: 36, y: 50, label: 'hash % N' },
    s0: { t: 'cache', x: 66, y: 12, label: 'Cache 0' }, s1: { t: 'cache', x: 66, y: 31, label: 'Cache 1' }, s2: { t: 'cache', x: 66, y: 50, label: 'Cache 2' },
    s3: { t: 'cache', x: 66, y: 69, label: 'Cache 3' }, s4: { t: 'cache', x: 66, y: 88, label: 'Cache 4' },
    db: { t: 'db', x: 90, y: 50, label: 'Database' },
  },
  steps: [
    {
      title: 'Simple hashing', tag: 'Concept', show: ['k', 'f', 's0', 's1', 's2'],
      flows: [['k', 'f', 'req'], ['f', 's1', 'req']],
      m: { n: '3', moved: '—', hit: ['95%', 'good'] },
      notes: [{ x: 22, y: 76, text: '2,917,342 % 3 = 1  → Cache 1', w: 300 }],
      text: `To spread keys over N cache servers, hash the key to a number and take the remainder: **server = hash(key) % N**. Every app server computes the same answer, so no lookup table is needed.

Keys spread evenly and each key always lands on the same server, as long as N never changes.`,
    },
    {
      title: 'Lab: add one server', tag: 'Lab', notes: [],
      lab: {
        title: 'Change the cluster size',
        controls: [{ id: 'from', label: 'Servers before', min: 2, max: 4, step: 1, value: 3 }, { id: 'add', type: 'toggle', label: 'Add one more server', value: true }],
        run(v) {
          const n2 = v.add ? v.from + 1 : v.from;
          const mv = moved(v.from, n2);
          const ids = ['s0', 's1', 's2', 's3', 's4'].slice(0, n2);
          return {
            show: ['k', 'f', ...ids, 'db'],
            state: v.add ? { ['s' + v.from]: 'new', db: mv > 0.5 ? 'bad' : undefined } : {},
            flows: [['k', 'f', 'req'], ...ids.map((s) => ['f', s, 'req', { rate: 0.4 }]), ...(v.add ? ids.map((s) => [s, 'db', 'miss', { rate: mv * 1.2 }]) : [])],
            set: { f: { label: `hash % ${n2}` } },
            m: { n: String(n2), moved: [pct(mv), grade(mv, 0.3, 0.6)], hit: v.add ? [pct(0.95 * (1 - mv)), 'bad'] : ['95%', 'good'] },
            out: v.add ? tx(`Going from ${v.from} to ${n2} servers moves <b>${pct(mv)}</b> of keys. For an ideal scheme only <b>${pct(1 / n2)}</b> would need to move.`, `Đi từ ${v.from} lên ${n2} server làm <b>${pct(mv)}</b> số key đổi chỗ. Với cách lý tưởng chỉ <b>${pct(1 / n2)}</b> cần dời.`) : '',
          };
        },
      },
      text: `Go from 3 to 4 servers. With % N, about **75%** of keys suddenly map to a different server. For a cache, that means 75% misses at once and a flood of database queries.

Removing a failed server is just as bad. We need a scheme where adding a server moves only a fair share of keys.`,
      key: 'With modulo hashing, changing N remaps roughly (N−1)/N of all keys.',
    },
  ],
};

/* ---------- ring ---------- */
const CX = 50, CY = 52, R = 200;
const pos = (a, r = R) => ({ x: CX + (r * Math.cos(a)) / 10, y: CY + (r * Math.sin(a)) / 5.6 });
const SERVERS = ['A', 'B', 'C', 'D', 'E'];
const ringDots = Object.fromEntries(Array.from({ length: 72 }, (_, i) => { const p = pos((i / 72) * Math.PI * 2 - Math.PI / 2); return ['r' + i, { t: 'dot', w: 5, x: p.x, y: p.y, cls: 'ringd', label: '' }]; }));
const CARD_POS = [[13, 14], [87, 14], [87, 88], [13, 88], [50, 7]];
const ringNodes = {
  ...ringDots,
  ...Object.fromEntries(SERVERS.map((s, i) => ['srv' + s, { t: 'cache', x: CARD_POS[i][0], y: CARD_POS[i][1], label: 'Server ' + s, cls: 'c' + i }])),
};
for (let s = 0; s < 5; s++) for (let v = 0; v < 12; v++) ringNodes[`t${s}_${v}`] = { t: 'dot', w: 14, x: 50, y: 50, cls: 'c' + s, label: '' };
for (let i = 0; i < 6; i++) ringNodes['key' + i] = { t: 'dot', w: 8, x: 50, y: 50, cls: 'keyd', label: '' };

function ring(nServers, vnodes, removed = -1) {
  const tokens = [];
  for (let s = 0; s < nServers; s++) {
    if (s === removed) continue;
    for (let v = 0; v < vnodes; v++) tokens.push({ s, v, h: hash32(`${SERVERS[s]}#${v}`) / 4294967296 });
  }
  tokens.sort((a, b) => a.h - b.h);
  const owner = (h) => { for (const t of tokens) if (t.h >= h) return t.s; return tokens[0].s; };
  const load = Array(5).fill(0);
  const own = [];
  for (const k of KEYS) { const o = owner(hash32(k) / 4294967296); load[o]++; own.push(o); }
  return { tokens, load, own, owner };
}

function ringPatch(n, vn, removed = -1, compare = null) {
  const r = ring(n, vn, removed);
  const show = [...Object.keys(ringDots), ...SERVERS.slice(0, n).map((s) => 'srv' + s)];
  const nodes = {};
  for (const t of r.tokens) {
    const id = `t${t.s}_${t.v}`;
    const p = pos(t.h * Math.PI * 2 - Math.PI / 2);
    nodes[id] = { ...ringNodes[id], x: p.x, y: p.y };
    show.push(id);
  }
  const sample = ['user:7', 'user:42', 'user:99', 'user:1234', 'user:2024', 'user:2600'];
  const flows = [];
  sample.forEach((k, i) => {
    const h = hash32(k) / 4294967296;
    const p = pos(h * Math.PI * 2 - Math.PI / 2, R - 26);
    nodes['key' + i] = { ...ringNodes['key' + i], x: p.x, y: p.y };
    show.push('key' + i);
    flows.push(['key' + i, 'srv' + SERVERS[r.owner(h)], 'read', { rate: 0.35, noEdge: true }]);
  });
  const set = {};
  const alive = SERVERS.slice(0, n).filter((_, i) => i !== removed).length;
  SERVERS.slice(0, n).forEach((s, i) => { set['srv' + s] = { sub: i === removed ? 'down' : pct(r.load[i] / KEYS.length) + ' of keys', bar: (r.load[i] / KEYS.length) * alive / 2 }; });
  const state = removed >= 0 ? { ['srv' + SERVERS[removed]]: 'down' } : {};
  const maxShare = Math.max(...r.load) / KEYS.length;
  let movedShare = null;
  if (compare) { let m = 0; for (let i = 0; i < KEYS.length; i++) if (compare.own[i] !== r.own[i]) m++; movedShare = m / KEYS.length; }
  return { r, show, nodes, flows, set, state, maxShare, alive, movedShare };
}

// token and key positions depend only on their ids, so precompute them all once
Object.assign(ringNodes, ringPatch(5, 12).nodes);
const P2 = ringPatch(5, 1, -1, ring(4, 1));

const hashRing = {
  id: 'hash-ring',
  title: 'The Hash Ring & Virtual Nodes',
  mins: 10,
  summary: 'Put servers and keys on a circle. Adding a server now moves only its fair share of keys.',
  learn: ['The hash ring', 'Clockwise key assignment', 'Virtual nodes for balance', 'Where it’s used: DynamoDB, Cassandra, Memcached clients'],
  metrics: [{ id: 'n', label: 'Servers' }, { id: 'vn', label: 'Virtual nodes each' }, { id: 'max', label: 'Busiest server' }, { id: 'moved', label: 'Keys moved' }],
  legend: { read: 'key → owning server' },
  nodes: ringNodes,
  steps: [
    (() => { const p = ringPatch(4, 1); return {
      title: 'Servers on a circle', tag: 'Concept', show: p.show, set: p.set, flows: p.flows, state: p.state,
      m: { n: '4', vn: '1', max: [pct(p.maxShare), grade(p.maxShare, 0.35, 0.45)], moved: '—' },
      text: `Imagine the hash space (0 to 2³²) bent into a **ring**. Hash each server's name to place it on the ring (the coloured dots).

Hash each key onto the same ring (the small dark dots). A key belongs to the **first server clockwise** from it.`,
      _p: p,
    }; })(),
    {
      title: 'Adding a server moves few keys', tag: 'Concept', show: P2.show, set: P2.set, flows: P2.flows, state: { srvE: 'new' },
      m: { n: '5', vn: '1', max: [pct(P2.maxShare), grade(P2.maxShare * 5, 1.4, 1.9)], moved: [pct(P2.movedShare), 'good'] },
      text: `When a new server joins, it takes over only the keys between itself and the previous server counter-clockwise. Every other key stays put.

On average only **1/N** of keys move: the minimum possible. Removing a server hands only its keys to its clockwise neighbour.`,
      key: 'Consistent hashing: adding or removing one server moves about 1/N of the keys, not almost all of them.',
    },
    {
      title: 'Lab: virtual nodes', tag: 'Lab',
      lab: {
        title: 'Ring settings',
        controls: [
          { id: 'n', label: 'Servers', min: 2, max: 5, step: 1, value: 4 },
          { id: 'vn', label: 'Virtual nodes per server', min: 1, max: 12, step: 1, value: 1 },
          { id: 'add', type: 'toggle', label: 'Measure: add one more server', value: false },
          { id: 'kill', type: 'toggle', label: 'Server B fails', value: false },
        ],
        run(v) {
          const n = v.add ? Math.min(5, v.n + 1) : v.n;
          const before = v.add ? ring(v.n, v.vn) : v.kill ? ring(v.n, v.vn) : null;
          const p = ringPatch(n, v.vn, v.kill ? 1 : -1, before);
          if (v.add) p.state['srv' + SERVERS[n - 1]] = 'new';
          return {
            show: p.show, nodes: p.nodes, set: p.set, flows: p.flows, state: p.state,
            m: { n: String(p.alive), vn: String(v.vn), max: [pct(p.maxShare), grade(p.maxShare * p.alive, 1.4, 1.9)], moved: p.movedShare == null ? '—' : [pct(p.movedShare), grade(p.movedShare, 0.3, 0.6)] },
            out: table([[tx('Ideal share per server', 'Phần lý tưởng mỗi server'), pct(1 / p.alive)], [tx('Busiest server', 'Server bận nhất'), pct(p.maxShare)], [tx('Keys moved by the change', 'Key bị dời do thay đổi'), p.movedShare == null ? '—' : pct(p.movedShare)]]),
          };
        },
      },
      text: `With **one** position per server, the gaps between dots are uneven, so one server can own far more keys than another. Raise **virtual nodes** to 8–12: each server appears many times around the ring, and the load evens out.

Now add a server and compare the keys moved with the modulo lesson. Fail server B: its keys spread across all the others instead of dumping on one neighbour.`,
      key: 'Virtual nodes smooth out load and spread a failed server’s keys evenly. Real systems use 100–256 per server.',
    },
    {
      title: 'Real world & limits', tag: 'Practice', lab: null,
      notes: [{ x: 66, y: 34, title: 'Used by', text: 'Amazon Dynamo / DynamoDB\nApache Cassandra, Riak\nMemcached client libraries\nload balancers, CDNs', w: 260 }],
      text: `Consistent hashing is how DynamoDB and Cassandra place data, how Memcached clients pick a node, and how some load balancers keep cache affinity. **Replication** is natural: store each key on the next 2–3 distinct servers clockwise.

Limits: distribution is never perfectly uniform, **hot keys** still overload whichever node owns them, and weighted servers need more virtual nodes. Monitor key distribution and roll out ring changes gradually.`,
    },
  ],
};

export default {
  id: 'm08',
  title: 'Consistent Hashing',
  level: 2,
  blurb: 'Why modulo hashing breaks, the hash ring, and virtual nodes, all on a live ring.',
  lessons: [modulo, hashRing],
  quiz: [
    { q: 'With hash(key) % N, going from 4 to 5 servers moves roughly what share of keys?', o: ['20%', '50%', '80%', '0%'], a: 2, e: 'About (N−1)/N of keys land on a different server: ~80% when N becomes 5.' },
    { q: 'On a hash ring, which server owns a key?', o: ['The closest one counter-clockwise', 'The first one clockwise', 'A random one', 'The one with fewest keys'], a: 1, e: 'Walk clockwise from the key’s position; the first server you meet owns it.' },
    { q: 'What do virtual nodes improve?', o: ['Encryption', 'Load balance across servers and spreading a failed server’s keys', 'Write latency', 'DNS lookups'], a: 1, e: 'Many positions per server smooth out gaps and distribute takeover load.' },
    { q: 'Which problem does consistent hashing NOT solve?', o: ['Mass remapping when servers change', 'A single extremely hot key', 'Placing replicas', 'Deciding which node holds a key'], a: 1, e: 'One very popular key still lands on one node; that needs replication of the key or local caching.' },
  ],
};
