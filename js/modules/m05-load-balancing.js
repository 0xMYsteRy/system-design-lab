import { num, ms, pct, table, grade, rng, hash32 } from '../util.js';
import { tx } from '../i18n.js';

const basics = {
  id: 'lb-basics',
  title: 'Load Balancer Basics',
  mins: 8,
  summary: 'Spread traffic, route around failures with health checks, and avoid making the balancer itself a single point of failure.',
  learn: ['What a load balancer does', 'Health checks', 'Active-passive vs active-active', 'Hardware vs software balancers'],
  metrics: [{ id: 'healthy', label: 'Healthy servers' }, { id: 'err', label: 'Error rate' }, { id: 'spof', label: 'Weakest point' }],
  nodes: {
    u: { t: 'users', x: 8, y: 50, label: 'Users' },
    dns: { t: 'dns', x: 8, y: 14, label: 'DNS', sub: 'shop.com → VIP' },
    lb: { t: 'lb', x: 34, y: 50, label: 'Load balancer' },
    lb2: { t: 'lb', x: 34, y: 82, label: 'Standby LB' },
    a: { t: 'server', x: 66, y: 18, label: 'Server 1' },
    b: { t: 'server', x: 66, y: 50, label: 'Server 2' },
    c: { t: 'server', x: 66, y: 82, label: 'Server 3' },
  },
  steps: [
    {
      title: 'The traffic cop', tag: 'Concept', show: ['u', 'lb', 'a', 'b', 'c'],
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'a', 'req', { rate: 0.8 }], ['lb', 'b', 'req', { rate: 0.8 }], ['lb', 'c', 'req', { rate: 0.8 }]],
      m: { healthy: '3 / 3', err: ['0%', 'good'], spof: ['The load balancer', 'warn'] },
      text: `A **load balancer** sits in front of a group of servers and gives each incoming request to one of them. Clients only know one address; the servers behind it can change freely.

It spreads load evenly, lets you add capacity, and hides failures, as long as it knows which servers are healthy.`,
    },
    {
      title: 'Health checks', tag: 'Mechanism', state: { b: 'down' },
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'a', 'req', { rate: 0.8 }], ['lb', 'b', 'fail', { rate: 0.8 }], ['lb', 'c', 'req', { rate: 0.8 }]],
      m: { healthy: ['2 / 3', 'warn'], err: ['33%', 'bad'] },
      notes: [{ x: 74, y: 40, text: 'GET /health\nevery 5 s', w: 120 }],
      text: `Server 2 crashes. Until the balancer notices, one in three requests fails.

The balancer polls each server with a **health check** (for example GET /health every 5 seconds). After a few failures in a row it marks the server unhealthy and stops sending it traffic.`,
    },
    {
      title: 'Routed around the failure', tag: 'Mechanism', notes: [],
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'a', 'req', { rate: 1.2 }], ['lb', 'c', 'req', { rate: 1.2 }], ['lb', 'b', 'ctrl', { rate: 0.3 }]],
      m: { err: ['0%', 'good'] },
      text: `Now all traffic goes to the two healthy servers, and the balancer keeps probing server 2 so it can return when it recovers.

A good health check tests what matters (can the app reach its database?) but stays cheap, so it can't overload anything itself.`,
      key: 'Health checks turn a dead server from an outage into a small loss of capacity.',
    },
    {
      title: 'Who balances the balancer?', tag: 'Problem', state: { lb: 'down' },
      flows: [['u', 'lb', 'fail', { rate: 2.4 }]],
      m: { healthy: '3 / 3', err: ['100%', 'bad'], spof: ['The load balancer!', 'bad'] },
      text: `Now the load balancer itself fails. Three healthy servers, and every request fails anyway.

The balancer is a single point of failure unless it is redundant too.`,
    },
    {
      title: 'Active-passive pair', tag: 'Fix', add: ['lb2'], state: { lb: 'down', lb2: 'ok' },
      flows: [['u', 'lb2', 'req', { rate: 2.4 }], ['lb2', 'a', 'req', { rate: 0.8 }], ['lb2', 'b', 'req', { rate: 0.8 }], ['lb2', 'c', 'req', { rate: 0.8 }], ['lb', 'lb2', 'ctrl', { rate: 0.3, noEdge: false }]],
      m: { err: ['0%', 'good'], spof: ['Under control', 'good'] },
      text: `Run two balancers that share a **virtual IP**. The standby sends heartbeats to the active one; when heartbeats stop, it takes over the IP within seconds.

**Active-active** goes further: both balancers carry traffic all the time (often via DNS returning both), so no capacity sits idle.`,
    },
    {
      title: 'Hardware, software, cloud', tag: 'Options', show: ['dns', 'u', 'lb', 'lb2', 'a', 'b', 'c'], state: {},
      flows: [['u', 'dns', 'req', { rate: 0.5 }], ['u', 'lb', 'req', { rate: 1.2 }], ['u', 'lb2', 'req', { rate: 1.2 }], ['lb', 'a', 'req', { rate: 0.6 }], ['lb', 'b', 'req', { rate: 0.6 }], ['lb2', 'b', 'req', { rate: 0.6 }], ['lb2', 'c', 'req', { rate: 0.6 }]],
      set: { lb2: { label: 'Load balancer 2' } },
      text: `**Hardware** balancers (F5, Citrix) are fast appliances, expensive and fixed in capacity. **Software** balancers (NGINX, HAProxy, Envoy) run on normal servers and scale out. **Cloud** balancers (AWS ALB/NLB, Google Cloud LB) are managed and redundant for you.

Large sites also balance at the DNS level, returning different balancer addresses to different users.`,
    },
  ],
};

/* ---------- algorithms lab ---------- */
const ALGOS = [['rr', 'Round robin'], ['wrr', 'Weighted round robin'], ['lc', 'Least connections'], ['lrt', 'Least response time'], ['ip', 'IP hash'], ['rand', 'Random']];
function simulate(algo, slow) {
  const speed = [1, slow ? 0.25 : 1, 2, 1]; // server 3 is a big box
  const weights = [1, 1, 2, 1];
  const wseq = weights.flatMap((w, i) => Array(w).fill(i));
  const R = rng(7);
  const ends = [[], [], [], []];
  const free = [0, 0, 0, 0];
  const ewma = [20, 20, 20, 20];
  const count = [0, 0, 0, 0];
  const lat = [];
  const latBy = [[], [], [], []];
  let t = 0, rr = 0;
  const clients = Array.from({ length: 60 }, (_, i) => 'ip-' + i);
  for (let k = 0; k < 600; k++) {
    t += -Math.log(1 - R()) * 4.2; // ms between arrivals (~240 req/s)
    for (let s = 0; s < 4; s++) ends[s] = ends[s].filter((e) => e > t);
    let s;
    if (algo === 'rr') s = rr++ % 4;
    else if (algo === 'wrr') s = wseq[rr++ % wseq.length];
    else if (algo === 'lc') { let best = 1e9; for (let i = 0; i < 4; i++) if (ends[i].length < best) { best = ends[i].length; s = i; } }
    else if (algo === 'lrt') { let best = 1e9; for (let i = 0; i < 4; i++) { const sc = (ends[i].length + 1) * ewma[i]; if (sc < best) { best = sc; s = i; } } }
    else if (algo === 'ip') { const zipf = Math.floor(Math.pow(R(), 2.2) * 60); s = hash32(clients[zipf]) % 4; }
    else s = Math.floor(R() * 4);
    const svc = (8 + R() * 16) / speed[s];
    const start = Math.max(t, free[s] - 30 * speed[s]); // small concurrency allowance
    const end = Math.max(start, free[s]) + svc;
    free[s] = end;
    const L = end - t;
    ewma[s] = ewma[s] * 0.8 + L * 0.2;
    ends[s].push(end);
    count[s]++;
    lat.push(L); latBy[s].push(L);
  }
  const p = (arr, q) => { const a = [...arr].sort((x, y) => x - y); return a.length ? a[Math.floor(q * (a.length - 1))] : 0; };
  return { count, p50: p(lat, 0.5), p99: p(lat, 0.99), p99By: latBy.map((a) => p(a, 0.99)) };
}

const algorithms = {
  id: 'lb-algorithms',
  title: 'Load Balancing Algorithms',
  mins: 9,
  summary: 'Round robin, weighted, least connections, least response time, IP hash and random, raced on the same traffic.',
  learn: ['How each algorithm picks a server', 'Why round robin struggles with uneven servers', 'Least connections and least response time', 'When IP hash is useful and when it hurts'],
  metrics: [{ id: 'algo', label: 'Algorithm' }, { id: 'p50', label: 'p50 latency' }, { id: 'p99', label: 'p99 latency' }, { id: 'spread', label: 'Busiest server share' }],
  nodes: {
    u: { t: 'users', x: 9, y: 50, label: '600 requests', sub: '60 clients' },
    lb: { t: 'lb', x: 34, y: 50, label: 'Load balancer' },
    s0: { t: 'server', x: 68, y: 13, label: 'Server 1', sub: 'normal' },
    s1: { t: 'server', x: 68, y: 38, label: 'Server 2', sub: 'normal' },
    s2: { t: 'server', x: 68, y: 63, label: 'Server 3', sub: '2× bigger' },
    s3: { t: 'server', x: 68, y: 88, label: 'Server 4', sub: 'normal' },
  },
  steps: [
    {
      title: 'Round robin', tag: 'Algorithm', show: ['u', 'lb', 's0', 's1', 's2', 's3'],
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 's0', 'req', { rate: 0.6 }], ['lb', 's1', 'req', { rate: 0.6 }], ['lb', 's2', 'req', { rate: 0.6 }], ['lb', 's3', 'req', { rate: 0.6 }]],
      m: { algo: 'Round robin' },
      text: `**Round robin** hands requests out in turn: 1, 2, 3, 4, 1, 2, 3, 4… It is simple and fair if every server and every request is the same.

But server 3 here is twice as big, so it sits half idle. And if one request takes 10× longer than others, round robin doesn't care.`,
    },
    {
      title: 'Weighted and dynamic algorithms', tag: 'Algorithm',
      notes: [{ x: 2, y: 4, title: 'The menu', text: 'weighted RR   bigger box gets more turns\nleast conn    fewest open requests\nleast resp.   connections × recent latency\nIP hash       same client → same server\nrandom        pick any (surprisingly OK)', w: 330 }],
      text: `**Weighted round robin** gives bigger servers more turns. **Least connections** sends each request to the server with the fewest in progress, so it adapts to slow requests. **Least response time** also weighs how fast each server has been recently.

**IP hash** always sends one client to the same server (useful for caches or sticky sessions). **Random** is simple and, with many servers, nearly as good as round robin.`,
    },
    {
      title: 'Lab: race the algorithms', tag: 'Lab', notes: [],
      lab: {
        title: 'Same 600 requests, different algorithm',
        controls: [
          { id: 'algo', type: 'select', label: 'Algorithm', options: ALGOS, value: 'rr' },
          { id: 'slow', type: 'toggle', label: 'Server 2 becomes 4× slower (noisy neighbour)', value: false },
        ],
        run(v) {
          const r = simulate(v.algo, v.slow);
          const max = Math.max(...r.count);
          const set = {};
          r.count.forEach((c, i) => { set['s' + i] = { badge: c + ' req', badgeCls: r.p99By[i] > 120 ? 'bad' : 'info', bar: c / 300, sub: (i === 1 && v.slow ? 'SLOW · ' : i === 2 ? '2× bigger · ' : '') + 'p99 ' + ms(r.p99By[i]) }; });
          return {
            set,
            state: { s1: v.slow ? 'hot' : undefined },
            flows: [['u', 'lb', 'req', { rate: 2.4 }], ...r.count.map((c, i) => ['lb', 's' + i, 'req', { rate: 2.4 * c / 600 }])],
            m: { algo: ALGOS.find((a) => a[0] === v.algo)[1], p50: ms(r.p50), p99: [ms(r.p99), grade(r.p99, 80, 200)], spread: [pct(max / 600), grade(max / 600, 0.34, 0.45)] },
            out: table(r.count.map((c, i) => [`Server ${i + 1}`, `${c} req · p99 ${ms(r.p99By[i])}`])),
          };
        },
      },
      text: `Every run uses the same 600 requests. Compare p99 latency across the algorithms. Then make server 2 slow and run them again.

Round robin and random keep feeding the slow server. Least connections and least response time notice it piling up and back off.`,
      key: 'When servers or requests differ, prefer an algorithm that **looks at the servers** (least connections / least response time) over one that just takes turns.',
    },
    {
      title: 'IP hash and hot clients', tag: 'Caveat', lab: {
        controls: [{ id: 'algo', type: 'select', label: 'Algorithm', options: [['ip', 'IP hash'], ['lc', 'Least connections']], value: 'ip' }, { id: 'slow', type: 'toggle', label: 'Server 2 slow', value: false }],
        run(v) { return algorithms.steps[2].lab.run(v); },
      },
      text: `With IP hash, a few very busy clients (a big office behind one NAT address, or a partner calling your API) always land on the same server. That server runs hot while others idle.

Use hashing only when you need **affinity** (for example, to hit a warm per-server cache), and hash on something more even than IP when you can.`,
    },
  ],
};

const l4l7 = {
  id: 'l4-vs-l7',
  title: 'Layer 4 vs Layer 7, TLS & Draining',
  mins: 7,
  summary: 'Balancing on connections versus on HTTP requests, terminating TLS, and removing servers without dropping users.',
  learn: ['L4 (TCP) vs L7 (HTTP) balancing', 'Path- and header-based routing', 'TLS termination', 'Connection draining'],
  metrics: [{ id: 'mode', label: 'Mode' }, { id: 'sees', label: 'Balancer can see' }, { id: 'dropped', label: 'Dropped requests' }],
  nodes: {
    u: { t: 'users', x: 9, y: 50, label: 'Users' },
    lb: { t: 'lb', x: 34, y: 50, label: 'Load balancer' },
    api: { t: 'server', x: 68, y: 18, label: 'API servers', sub: '/api/*' },
    web: { t: 'server', x: 68, y: 50, label: 'Web servers', sub: '/*' },
    img: { t: 'storage', x: 68, y: 82, label: 'Image service', sub: '/img/*' },
  },
  steps: [
    {
      title: 'Lab: L4 or L7?', tag: 'Lab', show: ['u', 'lb', 'api', 'web', 'img'],
      lab: {
        title: 'Balancer type',
        controls: [{ id: 'mode', type: 'select', label: 'Mode', options: [['l4', 'Layer 4 (TCP / UDP)'], ['l7', 'Layer 7 (HTTP)']], value: 'l4' }, { id: 'tls', type: 'toggle', label: 'Terminate TLS at the balancer', value: false }],
        run(v) {
          if (v.mode === 'l4') {
            return {
              set: { api: { sub: 'any traffic' }, web: { sub: 'any traffic' }, img: { sub: 'any traffic' } },
              flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'api', 'req', { rate: 0.8 }], ['lb', 'web', 'req', { rate: 0.8 }], ['lb', 'img', 'req', { rate: 0.8 }]],
              m: { mode: 'Layer 4', sees: 'IP + port only', dropped: '—' },
              out: tx('Forwards whole TCP connections. Very fast and protocol-agnostic, but it cannot route by URL, and TLS stays end-to-end.', 'Chuyển tiếp nguyên kết nối TCP. Rất nhanh và không phụ thuộc giao thức, nhưng không định tuyến theo URL được, và TLS vẫn đi xuyên suốt.'),
            };
          }
          return {
            set: { api: { sub: '/api/*' }, web: { sub: '/*' }, img: { sub: '/img/*' } },
            flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'api', 'req', { rate: 1.2, edge: { label: '/api' } }], ['lb', 'web', 'req', { rate: 0.8 }], ['lb', 'img', 'read', { rate: 0.5, edge: { label: '/img' } }]],
            m: { mode: 'Layer 7', sees: v.tls ? 'URL, headers, cookies' : ['Needs TLS terminated', 'warn'], dropped: '—' },
            out: v.tls ? tx('Reads each HTTP request: route by path, host or header, add auth checks, retries, compression and caching.', 'Đọc từng request HTTP: định tuyến theo path, host hoặc header, thêm kiểm tra xác thực, retry, nén và cache.') : tx('To read HTTP inside HTTPS, an L7 balancer must decrypt it: turn on TLS termination.', 'Để đọc HTTP bên trong HTTPS, load balancer L7 phải giải mã nó: hãy bật TLS termination.'),
          };
        },
      },
      text: `A **Layer 4** balancer works on TCP connections: it sees only IP addresses and ports. A **Layer 7** balancer understands HTTP: it can route **/api** to API servers and **/img** to the image service.

Switch modes. Then turn on **TLS termination**, which L7 needs to read encrypted requests.`,
      key: 'L4: faster and simpler. L7: smarter routing. Many systems use an L4 balancer in front of L7 proxies.',
    },
    {
      title: 'TLS termination', tag: 'Practice', lab: null,
      flows: [['u', 'lb', 'req', { rate: 2.4, edge: { label: 'HTTPS' } }], ['lb', 'api', 'req', { rate: 0.8 }], ['lb', 'web', 'req', { rate: 0.8 }], ['lb', 'img', 'req', { rate: 0.8 }]],
      m: { mode: 'Layer 7', sees: 'URL, headers, cookies' },
      text: `Decrypting TLS at the balancer means certificates live in one place and app servers skip the crypto work. Traffic behind the balancer is then plain HTTP, or re-encrypted if your security rules require encryption everywhere (common in zero-trust networks).

The balancer becomes a sensitive component: it holds the private keys.`,
    },
    {
      title: 'Connection draining', tag: 'Practice', state: { web: 'hot' }, set: { web: { badge: 'draining', badgeCls: 'warn' } },
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'api', 'req', { rate: 1.2 }], ['lb', 'img', 'req', { rate: 1.2 }], ['web', 'lb', 'res', { rate: 0.4 }]],
      m: { dropped: ['0', 'good'] },
      text: `To deploy or scale down, you remove a server from the pool. If you kill it instantly, requests in progress fail.

**Connection draining** stops sending **new** requests to it but lets current ones finish (with a timeout, say 30 s), and only then shuts it down. Deploys become invisible to users.`,
      key: 'Also log and monitor at the balancer: it sees every request, so it is the best place for latency and error metrics.',
    },
  ],
};

export default {
  id: 'm05',
  title: 'Load Balancing',
  level: 1,
  blurb: 'Health checks, redundant balancers, six algorithms raced head to head, L4 vs L7.',
  lessons: [basics, algorithms, l4l7],
  quiz: [
    { q: 'How does a load balancer avoid sending traffic to a crashed server?', o: ['DNS TTL', 'Periodic health checks', 'Sticky sessions', 'TLS termination'], a: 1, e: 'It probes each server and removes ones that fail several checks in a row.' },
    { q: 'One server is much slower than the rest. Which algorithm adapts best?', o: ['Round robin', 'Random', 'Least connections / least response time', 'IP hash'], a: 2, e: 'They look at outstanding requests or latency, so the slow server automatically gets less traffic.' },
    { q: 'Routing /api/* and /img/* to different server pools needs…', o: ['A Layer 4 balancer', 'A Layer 7 balancer', 'Round robin DNS', 'RAID 10'], a: 1, e: 'Only an L7 balancer understands HTTP paths and headers.' },
    { q: 'What does connection draining do?', o: ['Closes all connections at once', 'Stops new requests to a server while letting in-flight ones finish', 'Compresses responses', 'Moves sessions to Redis'], a: 1, e: 'It makes removing a server for deploys or scale-down invisible to users.' },
    { q: 'How do you stop the load balancer being a single point of failure?', o: ['Use a bigger balancer', 'Run a redundant pair (active-passive with a virtual IP, or active-active)', 'Add more app servers', 'Use IP hash'], a: 1, e: 'A standby takes over the virtual IP when heartbeats stop, or both run active behind DNS.' },
  ],
};
