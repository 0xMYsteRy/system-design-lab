import { num, pct, ms, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const failover = {
  id: 'redundancy-failover',
  title: 'Redundancy & Failover',
  mins: 9,
  summary: 'Hunt the single points of failure, then remove them one by one, all the way up to a whole datacenter.',
  learn: ['Finding single points of failure', 'Active-passive and active-active failover', 'Database failover and promotion', 'Availability zones'],
  metrics: [{ id: 'site', label: 'Site status' }, { id: 'spof', label: 'SPOFs left' }],
  nodes: {
    u: { t: 'users', x: 7, y: 50, label: 'Users' },
    za: { t: 'zone', x: 56, y: 30, w: 690, h: 200, label: 'Zone A' },
    zb: { t: 'zone', x: 56, y: 76, w: 690, h: 200, label: 'Zone B' },
    lb: { t: 'lb', x: 26, y: 50, label: 'Load balancer' },
    a1: { t: 'server', x: 46, y: 30, label: 'App A' }, a2: { t: 'server', x: 46, y: 76, label: 'App B' },
    c1: { t: 'cache', x: 64, y: 30, label: 'Cache' },
    p: { t: 'db', x: 80, y: 30, label: 'DB primary' }, s: { t: 'db', x: 80, y: 76, label: 'DB standby' },
  },
  steps: [
    {
      title: 'Lab: break things', tag: 'Lab', show: ['u', 'lb', 'a1', 'c1', 'p'],
      lab: {
        title: 'Failures and fixes',
        controls: [
          { id: 'red', type: 'toggle', label: 'Redundant design (2 zones, standby DB)', value: false },
          { id: 'kApp', type: 'toggle', label: 'Kill App A', value: false },
          { id: 'kCache', type: 'toggle', label: 'Kill the cache', value: false },
          { id: 'kDb', type: 'toggle', label: 'Kill the DB primary', value: false },
          { id: 'kZone', type: 'toggle', label: 'Lose all of Zone A', value: false },
        ],
        run(v) {
          const st = {};
          const deadA = v.kApp || v.kZone, deadC = v.kCache || v.kZone, deadP = v.kDb || v.kZone;
          if (deadA) st.a1 = 'down'; if (deadC) st.c1 = 'down'; if (deadP) st.p = 'down';
          if (v.kZone) st.za = 'down';
          let up, spof;
          const f = [['u', 'lb', 'req', { rate: 2 }]];
          if (!v.red) {
            up = !deadA && !deadP;
            spof = 3;
            f.push(['lb', 'a1', deadA ? 'fail' : 'req']);
            if (!deadA) { f.push(['a1', 'c1', deadC ? 'fail' : 'hit']); f.push(['a1', 'p', deadP ? 'fail' : 'read', { rate: deadC ? 1.6 : 0.3 }]); }
          } else {
            up = !(deadA && false) && true;
            spof = 0;
            if (!deadA) f.push(['lb', 'a1', 'req']); else f.push(['lb', 'a1', 'fail', { rate: 0.2 }]);
            f.push(['lb', 'a2', 'req']);
            const dbTarget = deadP ? 's' : 'p';
            f.push(['a2', dbTarget, 'read', { rate: deadC ? 1.2 : 0.4 }]);
            if (!deadA) f.push(['a1', dbTarget, 'read', { rate: 0.4 }], ['a1', 'c1', deadC ? 'fail' : 'hit']);
            if (!deadP) f.push(['p', 's', 'data', { rate: 0.4 }]);
            if (deadP) st.s = 'ok';
          }
          const slow = up && deadC;
          return {
            show: v.red ? ['u', 'za', 'zb', 'lb', 'a1', 'a2', 'c1', 'p', 's'] : ['u', 'lb', 'a1', 'c1', 'p'],
            state: st, flows: f,
            set: { s: { label: deadP && v.red ? 'DB (promoted)' : 'DB standby' } },
            m: { site: up ? (slow ? ['Up, but slower (cache gone)', 'warn'] : ['Up', 'good']) : ['DOWN', 'bad'], spof: [String(spof), spof ? 'bad' : 'good'] },
            out: v.red ? tx('Each failure now costs capacity, not availability. The standby DB is promoted automatically (a few seconds to a minute).', 'Giờ mỗi sự cố chỉ làm hụt năng lực, không làm mất availability. DB standby được promote tự động (vài giây tới một phút).') : tx('One machine of each kind: any of them failing takes the site down (the cache only makes it slow).', 'Mỗi loại một máy: cái nào hỏng cũng kéo sập site (riêng cache chỉ làm chậm đi).'),
          };
        },
      },
      text: `Start with the simple design and kill each component. Which failures take the whole site down? Those are your **single points of failure**.

Then turn on the redundant design: two app servers in two **availability zones**, a standby database. Kill things again, including all of Zone A.`,
      key: 'Redundancy at every layer, spread across failure domains (machines → racks → zones → regions).',
    },
    {
      title: 'How failover works', tag: 'Concept', lab: null, show: ['u', 'za', 'zb', 'lb', 'a1', 'a2', 'c1', 'p', 's'], state: { p: 'down', s: 'ok' },
      flows: [['u', 'lb', 'req', { rate: 2 }], ['lb', 'a1', 'req'], ['lb', 'a2', 'req'], ['a1', 's', 'write'], ['a2', 's', 'write']],
      set: { s: { label: 'DB (promoted)' } },
      m: { site: ['Up', 'good'], spof: ['0', 'good'] },
      text: `**Failover** = detect the failure (missed heartbeats), decide (make sure the old primary is really gone, to avoid two primaries: "split brain"), then switch (promote the standby, update DNS or the connection endpoint).

**Active-passive** keeps a warm spare. **Active-active** runs both and shares load, so there's no promotion step, but data must sync both ways. Test failover regularly, or it won't work when you need it.`,
    },
  ],
};

const rateLimit = {
  id: 'rate-limiting',
  title: 'Rate Limiting',
  mins: 9,
  summary: 'Protect your service from floods, abusive clients and runaway scripts with a token bucket.',
  learn: ['Why rate limit', 'Token bucket and leaky bucket', 'Fixed vs sliding window', 'Distributed limits with Redis; 429 responses'],
  metrics: [{ id: 'in', label: 'Incoming' }, { id: 'ok', label: 'Allowed' }, { id: 'rej', label: 'Rejected (429)' }, { id: 'srv', label: 'Server load' }],
  nodes: {
    good: { t: 'user', x: 9, y: 24, label: 'Normal users' },
    bot: { t: 'user', x: 9, y: 76, label: 'Runaway script' },
    rl: { t: 'shield', x: 40, y: 50, label: 'Rate limiter', sub: 'token bucket' },
    b: { t: 'chip', x: 40, y: 82, label: 'tokens: 10/10', w: 150 },
    api: { t: 'server', x: 74, y: 50, label: 'API' },
    redis: { t: 'cache', x: 74, y: 86, label: 'Redis', sub: 'shared counters' },
  },
  steps: [
    {
      title: 'Why limit?', tag: 'Problem', show: ['good', 'bot', 'api'],
      flows: [['good', 'api', 'req', { rate: 0.8 }], ['bot', 'api', 'req', { rate: 4 }]],
      state: { api: 'bad' }, m: { in: '500 req/s', ok: '500 req/s', rej: '0', srv: ['Overloaded', 'bad'] },
      text: `One buggy script sends 400 requests per second, and everyone else's requests slow down or fail. Without limits, a single client can take down a shared service, by accident or on purpose.

A **rate limiter** caps how many requests each client (user, API key, IP) can make per time period.`,
    },
    {
      title: 'Lab: token bucket', tag: 'Lab', show: ['good', 'bot', 'rl', 'b', 'api'], state: {},
      lab: {
        title: 'Bucket settings',
        controls: [
          { id: 'cap', label: 'Bucket size (burst)', min: 1, max: 100, step: 1, value: 20 },
          { id: 'refill', label: 'Refill rate', min: 1, max: 50, step: 1, value: 10, fmt: (v) => v + ' tokens/s' },
          { id: 'botRate', label: 'Script sends', min: 1, max: 400, step: 1, value: 200, fmt: (v) => v + ' req/s' },
        ],
        run(v) {
          const allowed = Math.min(v.botRate, v.refill);
          const rej = Math.max(0, v.botRate - v.refill);
          const tokens = v.botRate > v.refill ? 0 : v.cap;
          const load = (allowed + 50) / 120;
          return {
            set: { b: { label: `tokens: ${tokens}/${v.cap}` }, rl: { sub: `+${v.refill}/s, burst ${v.cap}` } },
            state: { b: tokens === 0 ? 'bad' : 'ok', api: load > 0.9 ? 'hot' : undefined },
            flows: [['good', 'rl', 'req', { rate: 0.8 }], ['rl', 'api', 'req', { rate: 0.8 + allowed / 60 }], ['bot', 'rl', 'req', { rate: Math.min(5, v.botRate / 50) }], ['rl', 'bot', 'fail', { rate: Math.min(4, rej / 50), failAt: 0.25 }]],
            m: { in: num(v.botRate + 50) + ' req/s', ok: num(allowed + 50) + ' req/s', rej: [num(rej) + ' req/s', rej ? 'warn' : 'good'], srv: load > 0.9 ? ['Busy', 'warn'] : ['Healthy', 'good'] },
            out: tx(`Each request takes a token; tokens refill at ${v.refill}/s up to ${v.cap}. The script can burst ${v.cap} requests, then is held to ${v.refill}/s. Extra requests get <b>429 Too Many Requests</b> with a Retry-After header.`, `Mỗi request lấy một token; token được nạp lại ${v.refill}/s, tối đa ${v.cap}. Script được bùng nổ ${v.cap} request, rồi bị giữ ở ${v.refill}/s. Request thừa nhận <b>429 Too Many Requests</b> kèm header Retry-After.`),
          };
        },
      },
      text: `Each client has a **bucket** of tokens. Every request spends one; tokens refill at a steady rate up to the bucket size. Bursts are allowed up to the bucket size, but the long-run rate is capped.

Raise the script's rate and watch rejections absorb it while normal users are unaffected.`,
      key: 'Token bucket: allows short bursts, enforces an average rate. It is what most API gateways use.',
    },
    {
      title: 'Algorithms & distributed limits', tag: 'Practice', lab: null, add: ['redis'],
      flows: [['good', 'rl', 'req', { rate: 0.8 }], ['rl', 'api', 'req', { rate: 0.8 }], ['rl', 'redis', 'read', { rate: 0.8, edge: { label: 'INCR user:7:minute' } }]],
      notes: [{ x: 54, y: 2, title: 'Algorithms', text: 'token bucket    bursts OK, avg capped\nleaky bucket    smooth constant output\nfixed window    simple; 2× burst at edges\nsliding window  accurate, a bit costlier', w: 360 }],
      m: { in: '—', ok: '—', rej: '—', srv: '—' },
      text: `With many API servers, each needs the same view of a client's usage. Keep counters in a shared store like **Redis** (atomic INCR with expiry, or a Lua script for token buckets), or give each server a local share of the limit.

Limit at several layers: the edge (per IP), the gateway (per API key), and expensive endpoints (per user). Always return clear 429s so well-behaved clients back off.`,
    },
  ],
};

const retries = {
  id: 'timeouts-retries',
  title: 'Timeouts, Retries & Circuit Breakers',
  mins: 10,
  summary: 'Retries make blips invisible, until they turn a slow minute into an hour-long outage. How to retry safely.',
  learn: ['Why every call needs a timeout', 'Retry storms and load amplification', 'Exponential backoff with jitter', 'Circuit breakers, bulkheads and graceful degradation'],
  metrics: [{ id: 'amp', label: 'Load on Payments' }, { id: 'state', label: 'Payments status' }, { id: 'user', label: 'Checkout' }],
  nodes: {
    u: { t: 'users', x: 10, y: 50, label: 'Checkout traffic' },
    a: { t: 'service', x: 32, y: 50, label: 'Order service' },
    cb: { t: 'shield', x: 56, y: 22, label: 'Circuit breaker', sub: 'closed' },
    p: { t: 'card', x: 82, y: 50, label: 'Payments', sub: 'capacity 1,000/s' },
  },
  steps: [
    {
      title: 'No timeout = stuck forever', tag: 'Problem', show: ['u', 'a', 'p'], state: { p: 'hot', a: 'hot' },
      flows: [['u', 'a', 'req', { rate: 2 }], ['a', 'p', 'req', { rate: 2 }]],
      set: { a: { badge: '1,000 threads waiting', badgeCls: 'bad' } },
      m: { amp: '1×', state: ['Slow', 'warn'], user: ['Hanging', 'bad'] },
      text: `Payments gets slow. The order service waits for it with no timeout, so its threads pile up waiting until it can't serve anything, even requests that don't need payments. One slow dependency spreads failure upstream.

**Every network call needs a timeout**, set from the dependency's normal p99.`,
    },
    {
      title: 'Lab: the retry storm', tag: 'Lab', set: { a: { badge: null } }, state: {},
      lab: {
        title: 'Client behaviour',
        controls: [
          { id: 'r', label: 'Retries per failed call', min: 0, max: 5, step: 1, value: 3 },
          { id: 'backoff', type: 'toggle', label: 'Exponential backoff + jitter', value: false },
          { id: 'cb', type: 'toggle', label: 'Circuit breaker', value: false },
          { id: 'budget', type: 'toggle', label: 'Retry budget (max 10% extra)', value: false },
        ],
        run(v) {
          const base = 1000, cap = 1000;
          const failRate = 0.6; // payments is struggling
          let mult = 0; for (let i = 0; i <= v.r; i++) mult += Math.pow(failRate, i);
          if (v.budget) mult = Math.min(mult, 1.1);
          let load = base * mult;
          if (v.backoff) load = base + (load - base) * 0.35;
          let open = false;
          if (v.cb && load > cap) { open = true; load = base * 0.1; }
          const recovering = load <= cap * 1.05;
          return {
            show: v.cb ? ['u', 'a', 'cb', 'p'] : ['u', 'a', 'p'],
            set: { cb: { sub: open ? 'OPEN: fail fast' : 'closed' }, p: { sub: 'capacity 1,000/s', badge: num(load) + '/s', badgeCls: recovering ? 'ok' : 'bad', bar: load / cap / 1.1 } },
            state: { p: recovering ? 'ok' : 'bad', cb: open ? 'hot' : undefined },
            flows: v.cb ? [['u', 'a', 'req', { rate: 2 }], ['a', 'cb', open ? 'fail' : 'req', { rate: 2, failAt: 0.9 }], ...(open ? [['cb', 'p', 'ctrl', { rate: 0.3, edge: { label: 'trial request' } }]] : [['cb', 'p', 'req', { rate: 2 * load / base }]])] : [['u', 'a', 'req', { rate: 2 }], ['a', 'p', recovering ? 'req' : 'fail', { rate: Math.min(6, 2 * load / base) }]],
            m: { amp: [(load / base).toFixed(1) + '×', grade(load / cap, 1.05, 1.5)], state: recovering ? ['Recovering', 'good'] : ['Can’t recover', 'bad'], user: open ? ['Fast error / fallback', 'warn'] : recovering ? ['Working', 'good'] : ['Failing', 'bad'] },
            out: tx(`With ${v.r} retries and ${pct(failRate)} of calls failing, each user request becomes <b>${mult.toFixed(2)}</b> calls on average. Payments needs load below its capacity to recover.`, `Với ${v.r} lần retry và ${pct(failRate)} lời gọi thất bại, mỗi request của người dùng trung bình thành <b>${mult.toFixed(2)}</b> lời gọi. Payments cần tải thấp hơn năng lực của nó mới hồi phục được.`),
          };
        },
      },
      text: `Payments is struggling: 60% of calls fail. With 3 immediate retries, every request becomes ~2.2 calls, so load more than doubles exactly when the service is weakest. It never recovers. This is a **retry storm**.

Add **backoff with jitter** (wait 100 ms, 200, 400… plus randomness), a **retry budget**, and a **circuit breaker** that stops calling a failing service for a while and fails fast.`,
      key: 'Retry only idempotent calls, with backoff, jitter and a budget. Let circuit breakers give sick services room to recover.',
    },
    {
      title: 'Bulkheads & graceful degradation', tag: 'Practice', lab: null, show: ['u', 'a', 'cb', 'p'],
      flows: [['u', 'a', 'req', { rate: 2 }], ['a', 'cb', 'fail', { rate: 1, failAt: 0.9 }], ['a', 'u', 'res', { rate: 2 }]],
      set: { cb: { sub: 'OPEN' }, p: { badge: null, bar: null }, a: { sub: 'separate pool per dependency' } }, state: { cb: 'hot', p: 'down' },
      m: { amp: '0.1×', state: 'Recovering', user: ['“Pay later” option shown', 'good'] },
      text: `**Bulkheads**: give each dependency its own connection pool or thread limit, so a slow payments service can only exhaust its own pool, not the whole order service.

**Graceful degradation**: when something is down, do less instead of failing: show cached recommendations, queue the payment for later, hide the reviews widget. Decide these fallbacks before the incident.`,
    },
  ],
};

export default {
  id: 'm15',
  title: 'Reliability',
  level: 3,
  blurb: 'Hunt single points of failure, rate limit with a token bucket, and stop retry storms.',
  lessons: [failover, rateLimit, retries],
  quiz: [
    { q: 'Two app servers in the same rack share one power supply. What is still a SPOF?', o: ['Nothing', 'The rack / power supply', 'The load balancer algorithm', 'DNS TTL'], a: 1, e: 'Redundancy must span failure domains: racks, zones, regions.' },
    { q: 'A token bucket with size 20 refilling 10/s allows…', o: ['Exactly 10 req/s, no bursts', 'Bursts up to 20, then 10/s on average', '20 req/s forever', 'Unlimited bursts'], a: 1, e: 'The bucket size sets the burst; the refill rate sets the long-run rate.' },
    { q: 'Why add jitter to retry backoff?', o: ['To make logs prettier', 'So many clients don’t retry at the exact same moments', 'To encrypt requests', 'To reduce timeouts'], a: 1, e: 'Without jitter, clients synchronise and hit the service in waves.' },
    { q: 'What does an open circuit breaker do?', o: ['Retries faster', 'Fails calls immediately for a while, then sends trial requests', 'Doubles capacity', 'Caches all responses'], a: 1, e: 'It protects both caller and callee and lets the dependency recover.' },
    { q: 'Which calls are safe to retry automatically?', o: ['All of them', 'Idempotent ones (or ones with idempotency keys)', 'Only POST', 'None'], a: 1, e: 'Retrying a non-idempotent call can charge or create things twice.' },
  ],
};
