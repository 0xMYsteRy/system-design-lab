import { num, pct, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const SIZES = ['2 vCPU', '4 vCPU', '8 vCPU', '16 vCPU', '32 vCPU', '64 vCPU', '128 vCPU'];
const SV = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
const srvNodes = (x0 = 58) => Object.fromEntries(SV.map((id, i) => [id, { t: 'server', x: x0 + (i % 2) * 24, y: 14 + Math.floor(i / 2) * 24, label: 'Server ' + (i + 1) }]));

const upOut = {
  id: 'vertical-horizontal',
  title: 'Vertical vs Horizontal Scaling',
  mins: 7,
  summary: 'Buy a bigger machine or add more machines: limits, costs and failure behaviour of each.',
  learn: ['Scaling up (vertical)', 'Scaling out (horizontal)', 'Why scale-out needs a load balancer', 'When each one is the right call'],
  metrics: [{ id: 'cap', label: 'Capacity' }, { id: 'cost', label: 'Cost / month' }, { id: 'spof', label: 'One failure =' }, { id: 'limit', label: 'Ceiling' }],
  nodes: {
    u: { t: 'users', x: 10, y: 50, label: 'Users' },
    big: { t: 'server', x: 46, y: 50, label: 'One server', sub: '2 vCPU' },
    lb: { t: 'lb', x: 34, y: 50, label: 'Load balancer' },
    ...srvNodes(),
  },
  steps: [
    {
      title: 'One server is full', tag: 'Problem', show: ['u', 'big'], flows: [['u', 'big', 'req', { rate: 2.5 }], ['big', 'u', 'res', { rate: 1.2 }]],
      state: { big: 'hot' }, set: { big: { bar: 0.97, badge: '97% CPU', badgeCls: 'bad' } },
      m: { cap: '1K req/s', cost: '$70', spof: ['Total outage', 'bad'], limit: '—' },
      text: `Your app runs on one server and traffic has grown until it is at 97% CPU. Pages are slow. You have two choices.

**Scale up**: replace it with a bigger machine. **Scale out**: add more machines and share the work.`,
    },
    {
      title: 'Scale up (vertical)', tag: 'Option A', state: { big: undefined }, set: { big: { sub: '32 vCPU · 256 GB', bar: 0.35, badge: null, label: 'Bigger server' } },
      flows: [['u', 'big', 'req', { rate: 2.5 }], ['big', 'u', 'res', { rate: 2.5 }]],
      m: { cap: '16K req/s', cost: '$1,900', spof: ['Total outage', 'bad'], limit: ['Largest machine sold', 'warn'] },
      text: `More CPU, RAM and faster disks in one box. **No code changes**, and no distributed-systems problems. That makes it the right first move surprisingly often, especially for databases.

But big machines cost disproportionately more, upgrades need downtime, there is a hard ceiling, and it is still **one point of failure**.`,
    },
    {
      title: 'Scale out (horizontal)', tag: 'Option B', show: ['u', 'lb', 's1', 's2', 's3', 's4'], state: {}, set: {},
      flows: [['u', 'lb', 'req', { rate: 2.5 }], ['lb', 's1', 'req', { rate: 0.6 }], ['lb', 's2', 'req', { rate: 0.6 }], ['lb', 's3', 'req', { rate: 0.6 }], ['lb', 's4', 'req', { rate: 0.6 }]],
      m: { cap: '4K req/s', cost: '$280', spof: ['Lose 25% capacity', 'good'], limit: ['Practically none', 'good'] },
      text: `Run several ordinary servers behind a **load balancer**. Need more capacity? Add another. One dies? The rest keep serving.

The price is complexity: servers must not keep important state locally, and you now have a distributed system to operate.`,
      key: 'Scale up until it hurts, then scale out. Stateless app servers are the easiest thing in the world to scale out.',
    },
    {
      title: 'Lab: compare the two', tag: 'Lab',
      lab: {
        title: 'Grow capacity',
        controls: [
          { id: 'mode', type: 'select', label: 'Strategy', options: [['up', 'Scale up: one bigger machine'], ['out', 'Scale out: more 4 vCPU machines']], value: 'out' },
          { id: 'n', label: 'Size / count', min: 1, max: 7, step: 1, value: 2 },
          { id: 'fail', type: 'toggle', label: 'One machine fails', value: false },
        ],
        run(v) {
          if (v.mode === 'up') {
            const cap = 500 * Math.pow(2, v.n - 1);
            const cost = Math.round(70 * Math.pow(2.25, v.n - 1));
            return {
              show: ['u', 'big'], set: { big: { label: 'One server', sub: SIZES[v.n - 1], bar: null, badge: null } }, state: { big: v.fail ? 'down' : undefined },
              flows: [['u', 'big', v.fail ? 'fail' : 'req', { rate: 2 }], ...(v.fail ? [] : [['big', 'u', 'res', { rate: 2 }]])],
              m: { cap: v.fail ? ['0 req/s', 'bad'] : num(cap) + ' req/s', cost: '$' + num(cost), spof: ['Total outage', 'bad'], limit: v.n >= 7 ? ['Reached!', 'bad'] : ['Largest machine sold', 'warn'] },
              out: tx(`Cost per 1K req/s: <b>$${num(cost / (cap / 1000))}</b>. Each doubling of size costs more than double.`, `Chi phí mỗi 1K req/s: <b>$${num(cost / (cap / 1000))}</b>. Mỗi lần gấp đôi kích thước tốn hơn gấp đôi tiền.`),
            };
          }
          const n = Math.min(8, v.n + 1);
          const ids = SV.slice(0, n);
          const alive = v.fail ? n - 1 : n;
          return {
            show: ['u', 'lb', ...ids], state: v.fail ? { s1: 'down' } : {}, set: {},
            flows: [['u', 'lb', 'req', { rate: 2.5 }], ...ids.map((s, i) => ['lb', s, v.fail && i === 0 ? 'fail' : 'req', { rate: v.fail && i === 0 ? 0.25 : 2.4 / alive }])],
            m: { cap: num(alive * 1000) + ' req/s', cost: '$' + num(n * 140 + 20), spof: [`Lose ${pct(1 / n)} capacity`, 'good'], limit: ['Practically none', 'good'] },
            out: tx(`Cost per 1K req/s stays flat: <b>$${num((n * 140 + 20) / n)}</b>.`, `Chi phí mỗi 1K req/s giữ nguyên: <b>$${num((n * 140 + 20) / n)}</b>.`),
          };
        },
      },
      text: `Grow capacity both ways and compare the cost per 1,000 requests per second. Then simulate a machine failure in each mode.

Scaling up is the clear winner at small sizes; scaling out wins on cost, ceiling and resilience as you grow.`,
    },
  ],
};

const stateless = {
  id: 'stateless-services',
  title: 'Stateless Services & Sessions',
  mins: 7,
  summary: 'Why app servers should forget everything between requests, and where sessions go instead.',
  learn: ['What “state” means for a server', 'Sticky sessions and their problems', 'Moving sessions to a shared store', 'Tokens as an alternative'],
  metrics: [{ id: 'login', label: 'User logged in?' }, { id: 'scale', label: 'Can add/remove servers?' }],
  nodes: {
    u: { t: 'user', x: 10, y: 50, label: 'Alice' },
    lb: { t: 'lb', x: 32, y: 50, label: 'Load balancer' },
    a: { t: 'server', x: 60, y: 24, label: 'Server A', sub: 'sessions in RAM' },
    b: { t: 'server', x: 60, y: 76, label: 'Server B', sub: 'sessions in RAM' },
    r: { t: 'cache', x: 88, y: 50, label: 'Session store', sub: 'Redis' },
  },
  steps: [
    {
      title: 'Session kept in memory', tag: 'Problem', show: ['u', 'lb', 'a', 'b'],
      flows: [['u', 'lb', 'req'], ['lb', 'a', 'req'], ['lb', 'b', 'req', { rate: 0.6 }]],
      set: { a: { badge: 'Alice ✓', badgeCls: 'ok' } },
      m: { login: ['Only on A', 'warn'], scale: ['Risky', 'warn'] },
      text: `Alice logs in and server A stores her session in its own memory. Her next request goes to server B, which has never heard of her. She looks logged out.

The server holds **state** that only it knows. That breaks the idea that any server can handle any request.`,
    },
    {
      title: 'Band-aid: sticky sessions', tag: 'Workaround',
      flows: [['u', 'lb', 'req'], ['lb', 'a', 'req', { edge: { label: 'always A' } }]],
      text: `The load balancer can pin each user to the same server, using a cookie or their IP. This is **sticky sessions**.

It works, but load becomes uneven (a few heavy users on one box), and scaling down or deploying means kicking users off.`,
    },
    {
      title: 'Server A dies', tag: 'Failure', state: { a: 'down' },
      flows: [['u', 'lb', 'req'], ['lb', 'a', 'fail'], ['lb', 'b', 'req', { rate: 0.6 }]],
      set: { a: { badge: 'sessions lost', badgeCls: 'bad' } },
      m: { login: ['Logged out!', 'bad'], scale: ['No', 'bad'] },
      text: `A crashes, or autoscaling removes it, or a deploy restarts it. Every session in its memory is gone. All its users are logged out and lose their carts.

The real fix is to make app servers **stateless**: keep nothing important in a server's memory between requests.`,
    },
    {
      title: 'Shared session store', tag: 'Fix', add: ['r'], state: {}, set: { a: { badge: null, sub: 'stateless' }, b: { sub: 'stateless' } },
      flows: [['u', 'lb', 'req'], ['lb', 'a', 'req'], ['lb', 'b', 'req'], ['a', 'r', 'read'], ['b', 'r', 'read']],
      m: { login: ['Yes, on any server', 'good'], scale: ['Freely', 'good'] },
      text: `Move sessions into a shared, fast store like **Redis**. Every server looks up the session by its ID from the cookie. Any server can serve any request, and servers can come and go.

Another option is a signed **token** (like a JWT) carried by the client, so there is nothing to look up at all.`,
      key: 'Stateless servers + state in shared stores (DB, cache, object storage) is the pattern that makes horizontal scaling and autoscaling possible.',
    },
  ],
};

function traffic(h) { return Math.round(800 + 5200 * Math.pow(Math.max(0, Math.sin(((h - 5) / 24) * Math.PI * 1.1)), 2.2)); }
const autoscale = {
  id: 'auto-scaling',
  title: 'Auto-scaling',
  mins: 7,
  summary: 'Let the number of servers follow traffic through the day, and the settings that make it safe.',
  learn: ['Scaling on a metric (CPU, requests)', 'Min and max fleet size', 'Scale-out lag and warm-up', 'Cost saved vs a fixed fleet'],
  metrics: [{ id: 'tr', label: 'Traffic' }, { id: 'n', label: 'Servers running' }, { id: 'util', label: 'Avg CPU' }, { id: 'cost', label: 'Cost vs fixed fleet' }],
  nodes: { u: { t: 'users', x: 10, y: 50, label: 'Users' }, lb: { t: 'lb', x: 32, y: 50, label: 'Load balancer' }, ...srvNodes() },
  steps: [
    {
      title: 'Traffic has a daily shape', tag: 'Concept', show: ['u', 'lb', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'],
      flows: [['u', 'lb', 'req', { rate: 0.8 }], ...SV.map((s) => ['lb', s, 'req', { rate: 0.1 }])],
      m: { tr: '800 req/s at 4am', n: '8 (fixed)', util: ['10%', 'warn'], cost: '100%' },
      text: `Most apps are quiet at night and busy in the evening, often 5–10× apart. A fixed fleet sized for the peak sits mostly idle at 4am, and you pay for every idle server.

**Auto-scaling** adds servers when load rises and removes them when it falls.`,
    },
    {
      title: 'Lab: run a day', tag: 'Lab',
      lab: {
        title: 'Hour of the day',
        controls: [
          { id: 'h', label: 'Time', min: 0, max: 23, step: 1, value: 4, fmt: (v) => String(v).padStart(2, '0') + ':00' },
          { id: 'auto', type: 'toggle', label: 'Auto-scaling on (target 60% CPU)', value: true },
          { id: 'min', label: 'Minimum servers', min: 1, max: 4, step: 1, value: 2 },
        ],
        run(v) {
          const t = traffic(v.h);
          const cap = 1000;
          const n = v.auto ? Math.min(8, Math.max(v.min, Math.ceil(t / (cap * 0.6)))) : 8;
          const util = Math.min(1, t / (n * cap));
          let costAuto = 0;
          for (let h = 0; h < 24; h++) costAuto += Math.min(8, Math.max(v.min, Math.ceil(traffic(h) / (cap * 0.6))));
          return {
            show: ['u', 'lb', ...SV.slice(0, n)],
            set: Object.fromEntries(SV.map((s) => [s, { bar: util }])),
            flows: [['u', 'lb', 'req', { rate: 0.5 + t / 1500 }], ...SV.slice(0, n).map((s) => ['lb', s, 'req', { rate: (0.5 + t / 1500) / n }])],
            m: { tr: num(t) + ' req/s', n: String(n), util: [pct(util), util > 0.85 ? 'bad' : util < 0.25 ? 'warn' : 'good'], cost: v.auto ? [pct(costAuto / (24 * 8)) + ' per day', 'good'] : '100%' },
            out: v.auto ? tx(`Over a full day this fleet runs <b>${costAuto}</b> server-hours instead of <b>192</b>.`, `Cả ngày, fleet này chạy <b>${costAuto}</b> giờ-server thay vì <b>192</b>.`) : tx('A fixed fleet of 8 is sized for the 20:00 peak and idles the rest of the day.', 'Fleet cố định 8 máy được tính cho đỉnh 20:00 và ngồi không phần còn lại của ngày.'),
          };
        },
      },
      text: `Drag the hour from 04:00 to 20:00 and watch servers appear. Then turn auto-scaling off to see the fixed fleet idling.

Keep a **minimum of two** so one failure never leaves you with zero.`,
    },
    {
      title: 'Scaling is not instant', tag: 'Caveat', lab: null,
      notes: [{ x: 4, y: 4, title: 'Timeline of a spike', text: '0:00  traffic doubles\n1:00  CPU alarm fires (avg over 1 min)\n1:30  new VM requested\n3:30  app booted + warm cache\n→ 3 minutes of overload', w: 330, cls: 'warn' }],
      text: `New servers take minutes to boot, pass health checks and warm up. A sudden spike can overwhelm you before help arrives.

Mitigations: keep **headroom** (target 50–60%, not 90%), scale on a **leading metric** like request rate, pre-scale for known events, and make startup fast (containers, pre-built images).`,
      key: 'Auto-scaling handles the daily curve. Headroom and rate limiting handle the sudden spike.',
    },
  ],
};

const components = {
  id: 'scaling-components',
  title: 'Scaling Each Layer',
  mins: 6,
  summary: 'Web servers, app servers, caches and databases each scale differently. A checklist for all four.',
  learn: ['Scaling the web/app tier', 'Scaling the cache tier', 'Scaling the database tier', 'A scaling checklist'],
  metrics: [{ id: 'layer', label: 'Layer' }, { id: 'how', label: 'How it scales' }],
  nodes: {
    u: { t: 'users', x: 8, y: 50, label: 'Users' },
    cdn: { t: 'cdn', x: 26, y: 18, label: 'CDN' },
    lb: { t: 'lb', x: 26, y: 62, label: 'Load balancer' },
    w1: { t: 'server', x: 48, y: 40, label: 'App ×N' },
    w2: { t: 'server', x: 48, y: 76, label: 'App ×N' },
    c: { t: 'cache', x: 70, y: 22, label: 'Cache cluster' },
    db: { t: 'db', x: 70, y: 66, label: 'Primary DB' },
    rep: { t: 'db', x: 91, y: 44, label: 'Replicas' },
    sh: { t: 'db', x: 91, y: 84, label: 'Shards' },
  },
  steps: [
    {
      title: 'Web and app servers', tag: 'Layer 1', show: ['u', 'cdn', 'lb', 'w1', 'w2'], state: { w1: 'focus', w2: 'focus' },
      flows: [['u', 'cdn', 'req', { rate: 1.2 }], ['u', 'lb', 'req'], ['lb', 'w1', 'req'], ['lb', 'w2', 'req']],
      m: { layer: 'Web / app', how: ['Add servers (easy)', 'good'] },
      text: `Stateless app servers scale out trivially: add more behind the load balancer, auto-scale on CPU or request rate. Static files go to a CDN so they never reach your servers.

This layer is rarely the hard part, as long as it is stateless.`,
    },
    {
      title: 'The cache layer', tag: 'Layer 2', add: ['c'], state: { c: 'focus' },
      flows: [['u', 'lb', 'req'], ['lb', 'w1', 'req'], ['lb', 'w2', 'req'], ['w1', 'c', 'hit'], ['w2', 'c', 'hit']],
      m: { layer: 'Cache', how: ['Partition keys across nodes', 'good'] },
      text: `A cache absorbs most reads so the database doesn't have to. Scale it by spreading keys across many cache nodes with **consistent hashing**, and replicate hot ones.

Cache misses still hit the database, so a cold or failed cache can cause a stampede (see the caching module).`,
    },
    {
      title: 'The database layer', tag: 'Layer 3', add: ['db', 'rep', 'sh'], state: { db: 'focus', rep: 'focus', sh: 'focus' },
      flows: [['lb', 'w1', 'req'], ['lb', 'w2', 'req'], ['w1', 'c', 'hit'], ['w2', 'db', 'write', { rate: 0.5 }], ['db', 'rep', 'data', { rate: 0.5 }], ['w1', 'rep', 'read'], ['db', 'sh', 'data', { rate: 0.3 }]],
      m: { layer: 'Database', how: ['Up → replicas → shards (hard)', 'warn'] },
      text: `The database holds the state, so it is the hardest to scale. The usual order: scale **up**, add **read replicas** for reads, then **shard** to split writes across machines.

Each step adds complexity, so take them only when the numbers demand it.`,
    },
    {
      title: 'Scaling checklist', tag: 'Checklist', state: {}, show: [], flows: [],
      notes: [{ x: 33, y: 14, title: 'Before you scale', text: '☐ app servers stateless?\n☐ static files on a CDN?\n☐ cache in front of hot reads?\n☐ slow work moved to queues?\n☐ DB: indexes, then replicas, then shards\n☐ auto-scaling + min 2 per zone\n☐ cost per request tracked', w: 330, cls: 'ok' }],
      m: { layer: 'All', how: 'Remove the bottleneck you have' },
      text: `Scale only the layer that is actually the bottleneck. Measure first: adding app servers does nothing if the database is saturated.

Track cost per request too. Turning off what you no longer need is part of scaling well.`,
      key: 'Push work to the edges (CDN, cache), keep the middle stateless, and treat the database with the most care.',
    },
  ],
};

export default {
  id: 'm04',
  title: 'Scaling',
  level: 1,
  blurb: 'Scale up vs out, stateless servers, auto-scaling, and how each layer grows.',
  lessons: [upOut, stateless, autoscale, components],
  quiz: [
    { q: 'What is the main downside of only scaling vertically?', o: ['It needs code changes', 'There is a hard ceiling and it stays a single point of failure', 'It needs a load balancer', 'It makes caching impossible'], a: 1, e: 'One big machine has a maximum size, costs more per unit, and if it dies, everything dies.' },
    { q: 'Why do sticky sessions make auto-scaling painful?', o: ['They slow down DNS', 'Removing a server logs out the users pinned to it and load becomes uneven', 'They need more bandwidth', 'They disable HTTPS'], a: 1, e: 'State tied to one server means that server can’t be removed freely.' },
    { q: 'Best place for user sessions in a horizontally scaled app?', o: ['Each server’s memory', 'A shared store like Redis, or a signed token', 'A local file', 'The load balancer’s logs'], a: 1, e: 'Shared or client-carried state lets any server handle any request.' },
    { q: 'Traffic can triple within one minute. What protects you while new servers boot?', o: ['Nothing, auto-scaling is instant', 'Headroom on existing servers and rate limiting', 'A bigger DNS TTL', 'More read replicas'], a: 1, e: 'Instances take minutes to come online. Spare capacity and graceful load shedding cover the gap.' },
    { q: 'Usual order for scaling a relational database?', o: ['Shard first', 'Scale up, add read replicas, then shard', 'Add more app servers', 'Switch to NoSQL first'], a: 1, e: 'Each step adds complexity; take the simplest one that solves the measured problem.' },
  ],
};
