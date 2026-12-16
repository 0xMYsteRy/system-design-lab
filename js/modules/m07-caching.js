import { ms, num, pct, bytes, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const why = {
  id: 'why-cache',
  title: 'Why Cache? Hit Rates & the 80/20 Rule',
  mins: 8,
  summary: 'Keep hot data in memory close to the code. A good hit rate makes pages fast and the database calm.',
  learn: ['What a cache is', 'The 80/20 rule of access', 'The cache hierarchy, client to database', 'How hit rate drives latency and DB load'],
  metrics: [{ id: 'hit', label: 'Hit rate' }, { id: 'lat', label: 'Avg read latency' }, { id: 'db', label: 'DB load' }],
  legend: { hit: 'cache hit', miss: 'miss → database' },
  nodes: {
    u: { t: 'users', x: 9, y: 50, label: 'Users' },
    app: { t: 'server', x: 34, y: 50, label: 'App server' },
    c: { t: 'cache', x: 62, y: 22, label: 'Cache', sub: 'RAM · 0.5 ms' },
    db: { t: 'db', x: 62, y: 78, label: 'Database', sub: 'disk · 20 ms' },
  },
  steps: [
    {
      title: 'Every read hits the database', tag: 'Problem', show: ['u', 'app', 'db'],
      flows: [['u', 'app', 'req', { rate: 2.5 }], ['app', 'db', 'read', { rate: 2.5 }], ['db', 'app', 'res', { rate: 2.5 }]],
      state: { db: 'hot' }, set: { db: { bar: 0.92 } },
      m: { hit: '—', lat: ['20 ms', 'warn'], db: ['92%', 'bad'] },
      text: `Product pages are read thousands of times a second, and each read runs the same database query for data that rarely changes.

The database does identical work over and over, and it is the hardest part of the system to scale.`,
    },
    {
      title: 'Add a cache', tag: 'Concept', add: ['c'], state: {}, set: { db: { bar: 0.15 } },
      flows: [['u', 'app', 'req', { rate: 2.5 }], ['app', 'c', 'hit', { rate: 2.2 }], ['app', 'db', 'miss', { rate: 0.3 }], ['db', 'c', 'write', { rate: 0.3 }]],
      m: { hit: ['90%', 'good'], lat: ['2.5 ms', 'good'], db: ['15%', 'good'] },
      text: `A **cache** keeps recent results in memory. The app checks the cache first: a **hit** returns in under a millisecond; a **miss** goes to the database and stores the result for next time.

Caching works because access is uneven: roughly **80% of reads touch 20% of the data**. Cache that hot 20% and most reads never reach the database.`,
      key: 'A cache trades a little memory and some staleness for a lot of speed and a much lighter database.',
    },
    {
      title: 'Lab: the power of hit rate', tag: 'Lab',
      lab: {
        title: 'Hit rate',
        controls: [{ id: 'h', label: 'Cache hit rate', min: 0, max: 99, step: 1, value: 80, fmt: (v) => v + '%' }],
        run(v) {
          const h = v.h / 100;
          const lat = h * 0.5 + (1 - h) * 20.5;
          const load = 0.92 * (1 - h);
          return {
            flows: [['u', 'app', 'req', { rate: 2.5 }], ['app', 'c', 'hit', { rate: 2.5 * h + 0.05 }], ['app', 'db', 'miss', { rate: 2.5 * (1 - h) + 0.05 }], ['db', 'c', 'write', { rate: 2.5 * (1 - h) + 0.05 }]],
            set: { db: { bar: load } }, state: { db: load > 0.7 ? 'hot' : undefined },
            m: { hit: pct(h), lat: [ms(lat).replace(' ms', '') + ' ms', grade(lat, 5, 12)], db: [pct(load), grade(load, 0.5, 0.8)] },
            out: tx(`Going from 90% to 99% sounds small, but misses drop from 10 to 1 in 100: the database load falls <b>10×</b>.`, `Từ 90% lên 99% nghe nhỏ, nhưng miss giảm từ 10 xuống 1 trên 100: tải database giảm <b>10 lần</b>.`),
          };
        },
      },
      text: `Slide the hit rate from 0% to 99%. Notice the last few percent matter most: from 90% to 99%, database traffic drops tenfold.

That is why teams obsess over hit rate and monitor it constantly.`,
    },
    {
      title: 'Caches everywhere', tag: 'Hierarchy', lab: null, show: [],
      notes: [{ x: 18, y: 8, title: 'The cache hierarchy (fast → slow)', text: 'browser cache     on the device, 0 ms\nCDN edge          near the user, ~10 ms\napp memory        inside the process\ndistributed cache Redis / Memcached, ~0.5 ms\ndatabase buffer   DB keeps hot pages in RAM\ndisk              the source of truth', w: 520 }],
      m: { hit: '—', lat: '—', db: '—' },
      text: `Caching happens at every layer: the browser, the CDN, the app's own memory, a shared cache cluster, and the database's buffer pool.

Each layer catches what the one above missed. The closer to the user a hit happens, the cheaper and faster it is.`,
    },
  ],
};

const POL = {
  through: { name: 'Write-through', lat: '25 ms (cache + DB)', loss: ['None', 'good'], fresh: ['Always fresh', 'good'], flows: [['app', 'c', 'write'], ['c', 'db', 'write']] },
  around: { name: 'Write-around', lat: '20 ms (DB only)', loss: ['None', 'good'], fresh: ['First read misses', 'warn'], flows: [['app', 'db', 'write'], ['app', 'c', 'ctrl', { rate: 0.4, edge: { label: 'invalidate' } }]] },
  back: { name: 'Write-back', lat: ['0.5 ms (cache only)', 'good'], loss: ['If cache dies before flush', 'bad'], fresh: ['Fresh in cache', 'good'], flows: [['app', 'c', 'write'], ['c', 'db', 'async', { rate: 0.35, edge: { label: 'flush later' } }]] },
};
const writes = {
  id: 'write-policies',
  title: 'Write Policies: Through, Around, Back',
  mins: 7,
  summary: 'When data changes, who gets written first, the cache or the database, decides speed, freshness and safety.',
  learn: ['Write-through', 'Write-around', 'Write-back (write-behind)', 'Choosing by workload'],
  metrics: [{ id: 'pol', label: 'Policy' }, { id: 'lat', label: 'Write latency' }, { id: 'loss', label: 'Data-loss risk' }, { id: 'fresh', label: 'Next read' }],
  nodes: {
    app: { t: 'server', x: 14, y: 50, label: 'App server' },
    c: { t: 'cache', x: 50, y: 22, label: 'Cache' },
    db: { t: 'db', x: 82, y: 50, label: 'Database' },
  },
  steps: [
    ...['through', 'around', 'back'].map((k, i) => ({
      title: POL[k].name, tag: 'Policy ' + (i + 1), show: ['app', 'c', 'db'], flows: POL[k].flows,
      m: { pol: POL[k].name, lat: POL[k].lat, loss: POL[k].loss, fresh: POL[k].fresh },
      text: {
        through: `Every write goes to the cache **and** the database before the app gets "OK". The cache is always up to date, so the next read is a hit.

The cost is slower writes (two systems) and caching data that may never be read again.`,
        around: `Writes go straight to the database. The cache entry is deleted (or simply left to expire). The next read misses and loads the fresh value.

Good when written data is rarely re-read soon, such as logs or bulk imports, because the cache isn't filled with cold data.`,
        back: `Writes go only to the cache and return immediately. The cache flushes changes to the database later, in batches.

Very fast and great for write-heavy counters (views, likes), but if the cache node dies before flushing, those writes are **lost**.`,
      }[k],
      key: k === 'back' ? 'Write-back buys speed with durability. Use it only for data you can afford to lose or rebuild.' : undefined,
    })),
    {
      title: 'Lab: pick for the workload', tag: 'Lab',
      lab: {
        title: 'Choose a policy',
        controls: [{ id: 'p', type: 'select', label: 'Write policy', options: [['through', 'Write-through'], ['around', 'Write-around'], ['back', 'Write-back']], value: 'through' }, { id: 'crash', type: 'toggle', label: 'Cache node crashes', value: false }],
        run(v) {
          const P = POL[v.p];
          const lost = v.crash && v.p === 'back';
          return {
            flows: v.crash ? [['app', 'db', v.p === 'back' ? 'fail' : 'write'], ['app', 'c', 'fail', { rate: 0.5 }]] : P.flows,
            state: { c: v.crash ? 'down' : undefined }, set: { db: { badge: lost ? 'writes lost!' : null, badgeCls: 'bad' } },
            m: { pol: P.name, lat: P.lat, loss: lost ? ['Unflushed writes gone', 'bad'] : P.loss, fresh: P.fresh },
            out: tx('Rule of thumb: <b>user profile edits</b> → write-through or cache-aside with invalidation. <b>Bulk imports</b> → write-around. <b>View counters</b> → write-back.', 'Quy tắc kinh nghiệm: <b>sửa hồ sơ người dùng</b> → write-through hoặc cache-aside kèm invalidation. <b>Import hàng loạt</b> → write-around. <b>Bộ đếm lượt xem</b> → write-back.'),
          };
        },
      },
      text: `Switch policies, then crash the cache node. Write-through and write-around lose nothing because the database already has every write. Write-back loses whatever wasn't flushed yet.`,
    },
  ],
};

/* ---------- eviction simulator ---------- */
const SEQ = ['A', 'B', 'C', 'D', 'A', 'B', 'E', 'A', 'B', 'C', 'D', 'E', 'A', 'B', 'F', 'A'];
function evict(policy, upto) {
  const cap = 4;
  let slots = []; // {k, last, freq, born}
  let hits = 0, misses = 0, lastEvent = null;
  const R = (() => { let s = 3; return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); })();
  for (let t = 0; t < upto; t++) {
    const k = SEQ[t];
    const e = slots.find((s) => s.k === k);
    if (e) { hits++; e.last = t; e.freq++; lastEvent = { t, k, hit: true }; continue; }
    misses++;
    let victim = null;
    if (slots.length >= cap) {
      const by = (f) => slots.reduce((a, b) => (f(b) < f(a) ? b : a));
      if (policy === 'lru') victim = by((s) => s.last);
      else if (policy === 'mru') victim = by((s) => -s.last);
      else if (policy === 'lfu') victim = by((s) => s.freq * 100 + s.last);
      else if (policy === 'fifo') victim = by((s) => s.born);
      else if (policy === 'lifo') victim = by((s) => -s.born);
      else victim = slots[Math.floor(R() * slots.length)];
      slots = slots.filter((s) => s !== victim);
    }
    slots.push({ k, last: t, freq: 1, born: t });
    lastEvent = { t, k, hit: false, victim: victim?.k };
  }
  return { slots, hits, misses, lastEvent };
}
const EVP = [['lru', 'LRU – least recently used'], ['lfu', 'LFU – least frequently used'], ['fifo', 'FIFO – first in, first out'], ['mru', 'MRU – most recently used'], ['rand', 'Random replacement'], ['lifo', 'LIFO – last in, first out']];
const eviction = {
  id: 'cache-eviction',
  title: 'Eviction Policies: LRU, LFU & Friends',
  mins: 8,
  summary: 'The cache is full and a new key arrives. Which old key gets thrown out? Watch six policies on the same access stream.',
  learn: ['Why caches must evict', 'LRU, LFU, FIFO', 'MRU, LIFO and random', 'Matching the policy to access patterns'],
  metrics: [{ id: 'now', label: 'Request' }, { id: 'res', label: 'Result' }, { id: 'hits', label: 'Hits / misses' }, { id: 'rate', label: 'Hit rate' }],
  nodes: {
    req: { t: 'user', x: 10, y: 50, label: 'Next request' },
    c: { t: 'zone', x: 54, y: 50, w: 520, h: 230, label: 'Cache: 4 slots' },
    k0: { t: 'chip', x: 39, y: 50, label: '·', w: 76, h: 76 },
    k1: { t: 'chip', x: 49, y: 50, label: '·', w: 76, h: 76 },
    k2: { t: 'chip', x: 59, y: 50, label: '·', w: 76, h: 76 },
    k3: { t: 'chip', x: 69, y: 50, label: '·', w: 76, h: 76 },
    db: { t: 'db', x: 90, y: 50, label: 'Database' },
    out: { t: 'chip', x: 54, y: 88, label: 'evicted: —', w: 150 },
  },
  steps: [
    {
      title: 'The cache is full', tag: 'Concept', show: ['req', 'c', 'k0', 'k1', 'k2', 'k3', 'db'],
      set: { k0: { label: 'A' }, k1: { label: 'B' }, k2: { label: 'C' }, k3: { label: 'D' }, req: { sub: 'wants E' } },
      flows: [['req', 'c', 'req'], ['c', 'db', 'miss', { rate: 0.6 }]],
      m: { now: 'E', res: ['Miss', 'warn'], hits: '—', rate: '—' },
      text: `Memory is limited. When the cache is full and a new key **E** must be stored, something has to go. The rule that picks the victim is the **eviction policy**.

A good policy keeps the keys that will be needed again soon. Nobody knows the future, so each policy uses a different clue from the past.`,
    },
    {
      title: 'The common policies', tag: 'Concept',
      notes: [{ x: 2, y: 4, title: 'Who gets evicted?', text: 'LRU   the one unused for longest\nLFU   the one used least often\nFIFO  the oldest arrival\nMRU   the one used most recently\nLIFO  the newest arrival\nRandom  any one', w: 330 }],
      text: `**LRU** is the default almost everywhere (Redis, Memcached, CPU caches): recently used data tends to be used again. **LFU** protects keys that are popular over time, even if not touched in the last second.

**FIFO** is simple but ignores usage. **MRU** helps for scans where the item just used won't be needed again. **Random** is cheap and surprisingly decent.`,
    },
    {
      title: 'Lab: step through the stream', tag: 'Lab', notes: [],
      lab: {
        title: 'Access stream: ' + SEQ.join(' '),
        controls: [
          { id: 'p', type: 'select', label: 'Policy', options: EVP, value: 'lru' },
          { id: 't', label: 'Requests processed', min: 1, max: SEQ.length, step: 1, value: 7 },
        ],
        run(v) {
          const r = evict(v.p, v.t);
          const set = {};
          for (let i = 0; i < 4; i++) {
            const s = r.slots[i];
            set['k' + i] = { label: s ? s.k : '·', sub: null, badge: s ? (v.p === 'lfu' ? '×' + s.freq : v.p === 'fifo' || v.p === 'lifo' ? 'in@' + (s.born + 1) : 'used@' + (s.last + 1)) : null };
          }
          const st = {};
          r.slots.forEach((s, i) => { if (s.k === r.lastEvent.k) st['k' + i] = r.lastEvent.hit ? 'ok' : 'hot'; });
          set.req = { sub: 'wants ' + r.lastEvent.k };
          set.out = { label: 'evicted: ' + (r.lastEvent.victim || '—') };
          return {
            set, state: { ...st, out: r.lastEvent.victim ? 'bad' : undefined }, add: ['out'],
            flows: r.lastEvent.hit ? [['req', 'c', 'hit']] : [['req', 'c', 'req'], ['c', 'db', 'miss', { rate: 0.6 }]],
            m: { now: `#${v.t}: ${r.lastEvent.k}`, res: r.lastEvent.hit ? ['Hit', 'good'] : ['Miss', 'warn'], hits: `${r.hits} / ${r.misses}`, rate: pct(r.hits / v.t) },
            out: tx(`Stream so far: <code>${SEQ.slice(0, v.t).join(' ')}</code>`, `Luồng tới lúc này: <code>${SEQ.slice(0, v.t).join(' ')}</code>`),
          };
        },
      },
      text: `Drag **requests processed** from 1 to 16 and watch the slots. Green is a hit, amber is a new key; the chip below shows who was evicted.

Then switch policy and compare final hit rates on the same stream. A, B are popular; C, D, E come and go.`,
      key: 'Start with LRU. Consider LFU when a stable set of keys is popular all day, and add TTLs so stale data leaves even if it’s popular.',
    },
  ],
};

const PATTERNS = {
  aside: { name: 'Cache-aside (lazy loading)', flows: [['app', 'c', 'read'], ['c', 'app', 'miss', { rate: 0.4 }], ['app', 'db', 'read', { rate: 0.4 }], ['app', 'c', 'write', { rate: 0.4 }]], who: 'App', note: 'App checks cache; on miss reads DB and fills cache. Most common. Cache failure = slower, not broken.' },
  through: { name: 'Read-through', flows: [['app', 'c', 'read'], ['c', 'db', 'read', { rate: 0.4 }], ['c', 'app', 'hit']], who: 'Cache library', note: 'App only talks to the cache; the cache loads from DB on a miss. Simpler app code, cache must know the DB.' },
  ahead: { name: 'Refresh-ahead', flows: [['app', 'c', 'read'], ['c', 'app', 'hit'], ['c', 'db', 'async', { rate: 0.4, edge: { label: 'refresh before expiry' } }]], who: 'Cache', note: 'Hot keys are reloaded shortly before their TTL ends, so users rarely see a miss. Wastes work on keys that cool down.' },
};
const PATTERNS_VI = {
  aside: ['App', 'App kiểm tra cache; khi miss thì đọc DB và lấp cache. Phổ biến nhất. Cache hỏng = chậm hơn, không phải sập.'],
  through: ['Thư viện cache', 'App chỉ nói chuyện với cache; cache tự nạp từ DB khi miss. Code app đơn giản hơn, cache phải biết DB.'],
  ahead: ['Cache', 'Key nóng được nạp lại ngay trước khi TTL hết, nên người dùng hiếm khi gặp miss. Tốn công cho những key đã nguội.'],
};
const patterns = {
  id: 'cache-patterns',
  title: 'Cache Patterns & Invalidation',
  mins: 8,
  summary: 'Who loads the cache, and how stale data gets removed: TTLs, events and tags.',
  learn: ['Cache-aside, read-through, refresh-ahead', 'TTL-based expiry', 'Event-based invalidation', 'Cache tags and consistent keys'],
  metrics: [{ id: 'pat', label: 'Pattern' }, { id: 'who', label: 'Loads on miss' }, { id: 'stale', label: 'Stale window' }],
  nodes: {
    app: { t: 'server', x: 14, y: 50, label: 'App server' },
    c: { t: 'cache', x: 50, y: 22, label: 'Cache' },
    db: { t: 'db', x: 84, y: 50, label: 'Database' },
    bus: { t: 'stream', x: 50, y: 84, label: 'Change events', sub: 'CDC / pub-sub' },
  },
  steps: [
    {
      title: 'Lab: three ways to load', tag: 'Lab', show: ['app', 'c', 'db'],
      lab: {
        title: 'Loading pattern',
        controls: [{ id: 'p', type: 'select', label: 'Pattern', options: Object.entries(PATTERNS).map(([k, v]) => [k, v.name]), value: 'aside' }],
        run(v) { const P = PATTERNS[v.p]; return { flows: P.flows, m: { pat: P.name, who: tx(P.who, PATTERNS_VI[v.p][0]), stale: tx('Until TTL', 'Tới khi hết TTL') }, out: tx(P.note, PATTERNS_VI[v.p][1]) }; },
      },
      text: `**Cache-aside** is the workhorse: the app reads the cache, and on a miss reads the database and writes the result into the cache. **Read-through** moves that logic into the cache layer. **Refresh-ahead** reloads hot keys before they expire.

Switch between them and watch who talks to the database.`,
    },
    {
      title: 'Invalidation: the hard part', tag: 'Concept', lab: null,
      flows: [['app', 'db', 'write', { edge: { label: 'price = 90' } }], ['app', 'c', 'read', { rate: 0.8 }], ['c', 'app', 'hit', { rate: 0.8, edge: { label: 'price = 100 (stale!)' } }]],
      state: { c: 'bad' }, m: { pat: 'Cache-aside', who: 'App', stale: ['Until TTL expires', 'bad'] },
      text: `The price changes in the database, but the cache still holds the old value. Users see 100 when the real price is 90.

"There are only two hard things in computer science: cache invalidation and naming things." There are three main tools.`,
    },
    {
      title: 'TTL, events and tags', tag: 'Tools', add: ['bus'], state: {},
      flows: [['app', 'db', 'write'], ['db', 'bus', 'async'], ['bus', 'c', 'ctrl', { edge: { label: 'delete product:42' } }], ['app', 'c', 'read', { rate: 0.6 }]],
      m: { stale: ['~100 ms', 'good'] },
      notes: [{ x: 2, y: 4, title: 'Invalidation tools', text: 'TTL     expire after N seconds (simple)\nevent   delete key when data changes\ntags    purge all keys tagged "product:42"', w: 340 }],
      text: `**TTL**: every key expires after a time, bounding how stale it can be. Always set one. **Event-based**: when data changes, delete the cache key (from the app, or from a change-data-capture stream). **Tags**: label keys so you can purge a whole group at once.

Prefer **deleting** a key over updating it, which avoids race conditions between two writers.`,
      key: 'Use consistent, versioned key names (e.g. `v2:product:42`). Inconsistent keys are a classic cause of "cache doesn’t work".',
    },
  ],
};

const stampede = {
  id: 'cache-stampede',
  title: 'Stampedes, Hot Keys & Cache Sizing',
  mins: 8,
  summary: 'When a popular key expires, thousands of requests rush the database at once. How to prevent it, and how big a cache should be.',
  learn: ['The thundering herd problem', 'Request coalescing and locks', 'Stale-while-revalidate and jittered TTLs', 'Estimating cache size'],
  metrics: [{ id: 'dbq', label: 'DB queries for one key' }, { id: 'db', label: 'Database' }],
  nodes: {
    u: { t: 'users', x: 9, y: 50, label: '10K users / s', sub: 'homepage' },
    a1: { t: 'server', x: 34, y: 22, label: 'App 1' }, a2: { t: 'server', x: 34, y: 50, label: 'App 2' }, a3: { t: 'server', x: 34, y: 78, label: 'App 3' },
    c: { t: 'cache', x: 62, y: 22, label: 'Cache', sub: 'homepage key' },
    db: { t: 'db', x: 84, y: 66, label: 'Database' },
  },
  steps: [
    {
      title: 'A hot key expires', tag: 'Problem', show: ['u', 'a1', 'a2', 'a3', 'c', 'db'],
      flows: [['u', 'a1', 'req', { rate: 1.5 }], ['u', 'a2', 'req', { rate: 1.5 }], ['u', 'a3', 'req', { rate: 1.5 }], ['a1', 'db', 'miss', { rate: 2 }], ['a2', 'db', 'miss', { rate: 2 }], ['a3', 'db', 'miss', { rate: 2 }]],
      state: { db: 'bad', c: 'hot' }, set: { c: { sub: 'EXPIRED' }, db: { badge: '100% CPU', badgeCls: 'bad' } },
      m: { dbq: ['3,000', 'bad'], db: ['Overloaded', 'bad'] },
      text: `The homepage key expires. In the next 200 ms, thousands of requests miss at the same moment, and every one of them runs the same expensive query.

The database is flattened by identical work: a **cache stampede** (thundering herd).`,
    },
    {
      title: 'Lab: stop the stampede', tag: 'Lab',
      lab: {
        title: 'Defences',
        controls: [
          { id: 'lock', type: 'toggle', label: 'Request coalescing (one rebuild, others wait)', value: false },
          { id: 'swr', type: 'toggle', label: 'Serve stale while revalidating', value: false },
          { id: 'jit', type: 'toggle', label: 'Jitter TTLs (keys expire at random times)', value: false },
        ],
        run(v) {
          let q = 3000;
          if (v.jit) q = Math.round(q / 5);
          if (v.lock) q = Math.min(q, 3);
          if (v.swr) q = Math.min(q, 1);
          const bad = q > 100;
          const f = [['u', 'a1', 'req', { rate: 1.5 }], ['u', 'a2', 'req', { rate: 1.5 }], ['u', 'a3', 'req', { rate: 1.5 }]];
          if (bad) f.push(['a1', 'db', 'miss', { rate: 2 * q / 3000 }], ['a2', 'db', 'miss', { rate: 2 * q / 3000 }], ['a3', 'db', 'miss', { rate: 2 * q / 3000 }]);
          else f.push(['a1', 'c', 'hit'], ['a2', 'c', 'hit'], ['a3', 'c', 'hit'], ['a1', 'db', 'miss', { rate: 0.3 }], ['db', 'c', 'write', { rate: 0.3 }]);
          return {
            flows: f, state: { db: bad ? 'bad' : undefined, c: bad ? 'hot' : undefined },
            set: { c: { sub: v.swr ? 'stale copy served' : bad ? 'EXPIRED' : 'rebuilding once' }, db: { badge: bad ? (q > 1000 ? '100% CPU' : 'busy') : null } },
            m: { dbq: [num(q), grade(q, 10, 100)], db: bad ? ['Overloaded', 'bad'] : ['Calm', 'good'] },
          };
        },
      },
      text: `Turn on each defence. **Coalescing** (a lock or "single flight") lets one request rebuild the value while the others wait for it. **Stale-while-revalidate** keeps serving the old value while one background refresh runs. **Jitter** spreads expirations so many keys don't expire together.

Also handle cache **failure** gracefully: if the cache is down, fall back carefully, with limits, rather than sending everything to the database.`,
    },
    {
      title: 'Hot keys', tag: 'Problem', lab: null, show: ['u', 'a1', 'a2', 'a3', 'c'],
      flows: [['a1', 'c', 'read', { rate: 2 }], ['a2', 'c', 'read', { rate: 2 }], ['a3', 'c', 'read', { rate: 2 }]],
      state: { c: 'hot' }, set: { c: { sub: 'one node, one key', badge: '500K reads/s', badgeCls: 'bad' }, db: { badge: null } },
      m: { dbq: '0', db: 'Calm' },
      text: `Even with a perfect hit rate, one key can be too popular for a single cache node (a celebrity's profile, a flash-sale item).

Fixes: keep a tiny **local in-process cache** for the hottest keys, or **replicate** the key across several nodes (key#1…key#8) and read a random copy.`,
    },
    {
      title: 'Lab: how big should the cache be?', tag: 'Lab', show: ['c'], state: {}, set: { c: { badge: null, sub: '' } },
      lab: {
        title: 'Cache sizing',
        controls: [
          { id: 'items', label: 'Items read per day', min: 1, max: 1000, step: 1, value: 100, fmt: (v) => num(v * 1e6) },
          { id: 'size', label: 'Average item size', min: 1, max: 100, step: 1, value: 5, fmt: (v) => v + ' KB' },
          { id: 'hot', label: 'Share that is “hot”', min: 5, max: 50, step: 5, value: 20, fmt: (v) => v + '%' },
        ],
        run(v) {
          const total = v.items * 1e6 * v.size * 1000;
          const hot = total * v.hot / 100;
          const withOverhead = hot * 1.3;
          const nodes = Math.max(1, Math.ceil(withOverhead / 50e9));
          return {
            set: { c: { sub: bytes(withOverhead) + ' RAM', badge: nodes + (nodes > 1 ? ' nodes' : ' node'), badgeCls: 'info' } },
            m: { dbq: '—', db: '—' },
            out: table([[tx('All items', 'Toàn bộ dữ liệu'), bytes(total)], [tx('Hot set (80/20)', 'Tập nóng (80/20)'), bytes(hot)], [tx('+30% overhead', '+30% phần phụ'), bytes(withOverhead)], [tx('50 GB cache nodes', 'Số node cache 50 GB'), nodes]]),
          };
        },
      },
      text: `Size the cache from the **hot set**, not the whole dataset. By the 80/20 rule, caching the hottest 20% captures most reads. Add overhead for keys, pointers and fragmentation.

Then watch the hit rate in production and grow the cache until extra memory stops improving it.`,
      key: 'Cache what is hot, give everything a TTL, protect the database from herds, and monitor hit rate, memory and evictions.',
    },
  ],
};

export default {
  id: 'm07',
  title: 'Caching',
  level: 2,
  blurb: 'Hit rates, write policies, eviction simulators, invalidation, stampedes and sizing.',
  lessons: [why, writes, eviction, patterns, stampede],
  quiz: [
    { q: 'Hit rate improves from 90% to 99%. Database read load…', o: ['Drops about 9%', 'Drops about 10×', 'Stays the same', 'Doubles'], a: 1, e: 'Misses go from 10 in 100 to 1 in 100: ten times fewer database reads.' },
    { q: 'Which write policy can lose data if the cache node crashes?', o: ['Write-through', 'Write-around', 'Write-back', 'Cache-aside'], a: 2, e: 'Write-back acknowledges writes before they reach the database.' },
    { q: 'The most common default eviction policy is…', o: ['FIFO', 'LRU', 'MRU', 'LIFO'], a: 1, e: 'Recently used data is likely to be used again, so LRU fits most workloads.' },
    { q: 'A popular key expires and 5,000 requests hit the DB at once. Best fix?', o: ['Shorter TTL', 'Request coalescing or stale-while-revalidate', 'Bigger cache', 'Switch to LFU'], a: 1, e: 'Let one request rebuild the value while others wait or receive the stale copy.' },
    { q: 'When data changes, the safer cache action is usually…', o: ['Update the cache with the new value', 'Delete the cache key', 'Restart the cache', 'Do nothing; TTL will handle it'], a: 1, e: 'Deleting avoids races where two writers update the cache out of order; the next read reloads fresh data.' },
  ],
};
