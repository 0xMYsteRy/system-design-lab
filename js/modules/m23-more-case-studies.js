import { num, bytes, pct, ms, table, grade, clamp } from '../util.js';
import { tx } from '../i18n.js';

/* ---------- Rate limiter ---------- */
const limiter = {
  id: 'design-rate-limiter',
  title: 'Design a Rate Limiter',
  level: 'Medium',
  mins: 12,
  summary: 'A shared limiter for a public API: which algorithm, where the counters live, and what happens when Redis is down.',
  learn: ['Where the limiter sits', 'Fixed window vs sliding window vs token bucket', 'Counting across 50 gateway nodes', '429, Retry-After and failing open'],
  metrics: [{ id: 'burst', label: 'Worst 60 s burst' }, { id: 'mem', label: 'Counter memory' }, { id: 'lat', label: 'Added latency' }],
  nodes: {
    c: { t: 'users', x: 9, y: 50, label: 'API clients', sub: 'per API key' },
    gw: { t: 'gateway', x: 32, y: 50, label: 'API gateways', sub: 'limiter middleware' },
    r: { t: 'cache', x: 58, y: 16, label: 'Redis', sub: 'counters per key' },
    cfg: { t: 'doc', x: 58, y: 86, label: 'Rules', sub: 'limits per plan' },
    api: { t: 'server', x: 84, y: 50, label: 'Backend services' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { burst: '—', mem: '—', lat: '—' },
      notes: [{ x: 5, y: 10, title: 'Functional', text: '- limit by API key, user or IP\n- different limits per plan and endpoint\n- reject with 429 + Retry-After\n- show remaining quota in headers', w: 400 }, { x: 52, y: 10, title: 'Non-functional', text: '- 1M requests/s across 50 gateways\n- adds < 1 ms to each request\n- limiter failure must not take\n  down the API\n- accurate within a few percent', w: 410 }],
      text: `A rate limiter protects shared services from floods, abusive clients and runaway scripts, and enforces the quota each customer paid for.

The hard parts are not the idea but the details: **which algorithm**, **where the counters live** when there are dozens of gateways, and **what to do when the limiter itself breaks**.`,
    },
    {
      title: 'Where it lives', tag: 'Step 2', show: ['c', 'gw', 'api'], notes: [],
      flows: [['c', 'gw', 'req', { rate: 3 }], ['gw', 'api', 'req', { rate: 1.6 }], ['gw', 'c', 'fail', { rate: 1.2, failAt: 0.3, edge: { label: '429' } }]],
      m: { burst: '—', mem: '—', lat: '—' },
      text: `Client-side limits are easy to bypass, so the real check runs on the server. The usual place is **middleware in the API gateway**: every request passes through it anyway, and rejected requests never reach the backends.

A rejected request gets **429 Too Many Requests** with \`Retry-After\` and \`X-RateLimit-Remaining\` headers, so well-behaved clients slow down instead of hammering.`,
      key: 'Reject as early as possible: a request stopped at the gateway costs almost nothing.',
    },
    {
      title: 'Lab: pick an algorithm', tag: 'Lab', show: ['c', 'gw', 'api'],
      lab: {
        title: 'Algorithm',
        controls: [
          { id: 'alg', type: 'select', label: 'Algorithm', options: [['fixed', 'Fixed window counter'], ['log', 'Sliding window log'], ['slide', 'Sliding window counter'], ['bucket', 'Token bucket (burst = limit / 4)']], value: 'fixed' },
          { id: 'limit', label: 'Limit per minute', min: 10, max: 1000, step: 10, value: 100 },
          { id: 'keys', label: 'Active API keys', min: 1, max: 50, step: 1, value: 10, fmt: (v) => num(v * 1e6) },
        ],
        run(v) {
          const L = v.limit, keys = v.keys * 1e6;
          const d = {
            fixed: { burst: 2 * L, per: 16, note: tx('A client can send the full limit at 0:59 and again at 1:00: <b>2× the limit</b> in two seconds.', 'Một client có thể gửi hết giới hạn lúc 0:59 và lại gửi hết lúc 1:00: <b>gấp 2 giới hạn</b> trong hai giây.') },
            log: { burst: L, per: L * 16, note: tx('Exact, but stores a timestamp for every request in the window, so memory grows with the limit.', 'Chính xác, nhưng lưu timestamp cho mọi request trong cửa sổ, nên memory tăng theo giới hạn.') },
            slide: { burst: Math.round(L * 1.03), per: 32, note: tx('Weights the previous window’s count by how much of it still overlaps. Two counters per key, error of a few percent.', 'Nhân số đếm của cửa sổ trước theo phần còn chồng lên. Hai bộ đếm mỗi key, sai số vài phần trăm.') },
            bucket: { burst: Math.round(L * 1.25), per: 24, note: tx('Allows a short burst up to the bucket size, then holds the average to the refill rate. Most API gateways use this.', 'Cho phép bùng nổ ngắn tới kích thước bucket, rồi giữ trung bình ở tốc độ nạp. Hầu hết API gateway dùng cách này.') },
          }[v.alg];
          const mem = keys * (d.per + 48);
          return {
            set: { gw: { sub: { fixed: 'fixed window', log: 'sliding log', slide: 'sliding counter', bucket: 'token bucket' }[v.alg] } },
            state: { gw: d.burst > L * 1.5 ? 'hot' : undefined },
            flows: [['c', 'gw', 'req', { rate: 3 }], ['gw', 'api', 'req', { rate: d.burst > L * 1.5 ? 2.6 : 1.6 }], ['gw', 'c', 'fail', { rate: d.burst > L * 1.5 ? 0.4 : 1.2, failAt: 0.3 }]],
            m: { burst: [num(d.burst) + ' req', d.burst > L * 1.5 ? 'bad' : d.burst > L * 1.1 ? 'warn' : 'good'], mem: [bytes(mem), grade(mem, 20e9, 100e9)], lat: '—' },
            out: table([[tx('Per-key state', 'State mỗi key'), d.per + ' B + key'], [tx('Total for ' + num(keys) + ' keys', 'Tổng cho ' + num(keys) + ' key'), bytes(mem)]]) + d.note,
          };
        },
      },
      text: `Every algorithm answers the same question, "has this key used up its quota?", with a different trade-off between **accuracy**, **memory** and **burst behaviour**.

Switch algorithms and watch the worst-case burst and the memory for millions of keys.`,
      key: 'Fixed windows double at the edges, logs cost memory, and the sliding counter or token bucket is the usual sweet spot.',
    },
    {
      title: 'Lab: counting across gateways', tag: 'Lab', show: ['c', 'gw', 'r', 'api'],
      lab: {
        title: 'Where counters live',
        controls: [
          { id: 'mode', type: 'select', label: 'Counters', options: [['local', 'Local memory on each gateway'], ['central', 'Central Redis on every request'], ['hybrid', 'Local + sync to Redis']], value: 'central' },
          { id: 'n', label: 'Gateway nodes', min: 1, max: 50, step: 1, value: 50 },
          { id: 'sync', label: 'Sync interval (hybrid)', min: 1, max: 30, step: 1, value: 5, fmt: (v) => v + ' s' },
        ],
        run(v) {
          const n = v.n;
          const over = v.mode === 'local' ? n : v.mode === 'central' ? 1 : 1 + (n - 1) * Math.min(1, v.sync / 60);
          const lat = v.mode === 'central' ? 0.8 : 0.05;
          const ops = v.mode === 'central' ? 1e6 : (n * 10000) / v.sync;
          return {
            set: { gw: { sub: `${n} nodes` }, r: { sub: v.mode === 'local' ? 'unused' : num(ops) + ' ops/s' } },
            state: { r: v.mode === 'local' ? 'dim' : ops > 500000 ? 'hot' : undefined, gw: over > 2 ? 'bad' : undefined },
            flows: [['c', 'gw', 'req', { rate: 3 }], ['gw', 'api', 'req', { rate: 1.8 }], ...(v.mode === 'local' ? [] : [['gw', 'r', v.mode === 'central' ? 'read' : 'async', { rate: v.mode === 'central' ? 2.6 : 0.6 }]])],
            m: { burst: [over.toFixed(1) + '× the limit', over > 2 ? 'bad' : over > 1.2 ? 'warn' : 'good'], mem: '—', lat: [ms(lat), lat > 0.5 ? 'warn' : 'good'] },
            out: v.mode === 'local'
              ? tx(`Each gateway counts alone. A client spread across ${n} gateways can get up to <b>${n}× its limit</b>.`, `Mỗi gateway đếm riêng. Một client rải trên ${n} gateway có thể được tới <b>${n} lần giới hạn</b>.`)
              : v.mode === 'central'
                ? tx('Exact, but every request makes a Redis round trip. Use one atomic Lua script (or INCR with EXPIRE) so two gateways can’t both read "99" and both allow request 100.', 'Chính xác, nhưng request nào cũng tốn một round trip tới Redis. Dùng một Lua script nguyên tử (hoặc INCR kèm EXPIRE) để hai gateway không cùng đọc "99" rồi cùng cho request thứ 100 qua.')
                : tx(`Gateways count locally and push deltas every ${v.sync} s. Overshoot is bounded by what can slip through between syncs, and Redis load drops by orders of magnitude.`, `Gateway đếm cục bộ và đẩy phần chênh mỗi ${v.sync} s. Mức vượt bị giới hạn bởi lượng lọt qua giữa hai lần đồng bộ, và tải lên Redis giảm hàng bậc độ lớn.`),
          };
        },
      },
      text: `With 50 gateways, a client's requests land on many nodes. Counting **locally** is fast but lets the client multiply its quota. A **central Redis** is exact but adds a network hop to every request.

The common compromise: count locally and **sync** to a shared store every few seconds, accepting a small, bounded overshoot.`,
    },
    {
      title: 'Failure and rules', tag: 'Deep dive', lab: null, show: ['c', 'gw', 'r', 'cfg', 'api'], state: { r: 'down' },
      flows: [['c', 'gw', 'req', { rate: 2.4 }], ['gw', 'api', 'req', { rate: 2.4 }], ['gw', 'r', 'fail', { rate: 0.6 }], ['cfg', 'gw', 'ctrl', { rate: 0.3, edge: { label: 'cached rules' } }]],
      m: { burst: 'unlimited (fail open)', mem: '—', lat: ['0.05 ms', 'good'] },
      notes: [{ x: 4, y: 76, text: 'Redis down → fail OPEN for most APIs\n(serve traffic, alert loudly)\nfail CLOSED only where abuse is worse\nthan an outage (login, payments)', w: 380 }],
      text: `The limiter must never be the reason the API is down. If Redis is unreachable, most systems **fail open**: let traffic through, fall back to local counters, and page someone. Login and payment endpoints may **fail closed** because brute-force abuse costs more than a short outage.

Rules (limits per plan, per endpoint) live in a config store and are **cached in each gateway**, so rule lookups never add latency.`,
      key: 'Decide ahead of time what happens when the limiter fails. Usually: fail open, alert, and degrade to local limits.',
    },
  ],
};

/* ---------- Notification system ---------- */
const notify = {
  id: 'design-notification-system',
  title: 'Design a Notification System',
  level: 'Medium',
  mins: 11,
  summary: 'Push, email and SMS for millions of users: queues per channel, retries that don’t spam, and respecting opt-outs.',
  learn: ['One API, many channels', 'A queue per channel', 'Retries, backoff and duplicate sends', 'Preferences, priorities and quiet hours'],
  metrics: [{ id: 'ok', label: 'Delivered' }, { id: 'dup', label: 'Duplicate sends / day' }, { id: 'load', label: 'Load on provider' }],
  nodes: {
    svc: { t: 'service', x: 9, y: 50, label: 'Product services', sub: 'order shipped…' },
    ns: { t: 'service', x: 30, y: 50, label: 'Notification API', sub: 'validate, prefs' },
    pref: { t: 'db', x: 30, y: 88, label: 'Preferences', sub: 'opt-outs, quiet hours' },
    qp: { t: 'queue', x: 52, y: 16, label: 'Push queue' },
    qe: { t: 'queue', x: 52, y: 50, label: 'Email queue' },
    qs: { t: 'queue', x: 52, y: 84, label: 'SMS queue' },
    wk: { t: 'worker', x: 71, y: 50, label: 'Channel workers' },
    pp: { t: 'bell', x: 91, y: 16, label: 'Push service', sub: 'APNs / FCM' },
    pe: { t: 'mail', x: 91, y: 50, label: 'Email provider' },
    ps: { t: 'phone', x: 91, y: 84, label: 'SMS gateway' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { ok: '—', dup: '—', load: '—' },
      notes: [{ x: 6, y: 10, title: 'Brief', text: '- push, email and SMS\n- 10M notifications a day, spikes 10×\n- one-time codes in seconds,\n  marketing can wait\n- never send twice, never ignore an\n  opt-out', w: 420 }, { x: 54, y: 10, title: 'Numbers', text: '10M / 86,400 s ≈ 115 /s average\npeak ≈ 1,200 /s\nSMS costs money per message\nproviders throttle and fail', w: 380 }],
      text: `Many product teams want to "send the user something". A notification system gives them **one API** and takes care of channels, templates, preferences, retries and provider quirks.

Third-party providers (Apple/Google push, email and SMS gateways) are slow, rate-limited and sometimes down. The design is mostly about absorbing that.`,
    },
    {
      title: 'High-level design', tag: 'Step 2', notes: [], show: ['svc', 'ns', 'pref', 'qp', 'qe', 'qs', 'wk', 'pp', 'pe', 'ps'],
      flows: [['svc', 'ns', 'req', { rate: 1.8 }], ['ns', 'pref', 'read', { rate: 1 }], ['ns', 'qp', 'async', { rate: 1 }], ['ns', 'qe', 'async', { rate: 0.7 }], ['ns', 'qs', 'async', { rate: 0.3 }], ['qp', 'wk', 'async'], ['qe', 'wk', 'async'], ['qs', 'wk', 'async', { rate: 0.4 }], ['wk', 'pp', 'req'], ['wk', 'pe', 'req', { rate: 0.7 }], ['wk', 'ps', 'req', { rate: 0.3 }]],
      m: { ok: '—', dup: '—', load: '—' },
      text: `The API validates the request, checks **preferences** (opted out? quiet hours?), renders the template and drops a message on the **queue for that channel**. Workers pull from the queues and call the provider.

Separate queues mean a slow SMS gateway can't hold up push notifications, and each channel scales its workers independently.`,
      key: 'Queues between "decide to notify" and "talk to the provider" turn provider slowness into a backlog, not an outage.',
    },
    {
      title: 'Lab: retries without spam', tag: 'Lab', show: ['ns', 'qe', 'wk', 'pe'],
      lab: {
        title: 'Email provider trouble',
        controls: [
          { id: 'fail', label: 'Provider failure rate', min: 0, max: 90, step: 5, value: 20, fmt: (v) => v + '%' },
          { id: 'retry', type: 'select', label: 'Retry policy', options: [['none', 'No retries'], ['fast', '3 immediate retries'], ['backoff', '5 retries, exponential backoff + jitter']], value: 'fast' },
          { id: 'dedupe', type: 'toggle', label: 'Idempotency key per notification', value: false },
        ],
        run(v) {
          const p = v.fail / 100, sent = 4e6;
          const tries = { none: 1, fast: 4, backoff: 6 }[v.retry];
          let ok = 1 - Math.pow(p, tries);
          if (v.retry === 'fast' && p > 0.5) ok = 1 - Math.pow(p, 2); // hammering a struggling provider keeps it down
          const load = (1 - Math.pow(p, tries)) / (1 - p || 1);
          const ambiguous = 0.05; // failures that were really timeouts after the email went out
          const dup = v.dedupe || v.retry === 'none' ? 0 : sent * p * ambiguous * (tries - 1) * 0.5;
          const storm = v.retry === 'fast' && p > 0.3;
          return {
            set: { pe: { sub: v.fail ? v.fail + '% failing' : 'healthy' } },
            state: { pe: p > 0.5 ? 'bad' : p > 0 ? 'hot' : undefined, qe: v.retry === 'backoff' && p > 0.3 ? 'hot' : undefined },
            flows: [['ns', 'qe', 'async', { rate: 1.2 }], ['qe', 'wk', 'async', { rate: 1.2 }], ['wk', 'pe', 'req', { rate: Math.min(5, 1.2 * load), fail: p }]],
            m: { ok: [pct(ok, 1), ok > 0.999 ? 'good' : ok > 0.95 ? 'warn' : 'bad'], dup: [num(dup), dup > 1000 ? 'bad' : dup > 0 ? 'warn' : 'good'], load: [load.toFixed(1) + '×', storm ? 'bad' : load > 1.5 ? 'warn' : 'good'] },
            out: (storm ? tx('Immediate retries pile load onto a provider that is already failing. ', 'Retry ngay lập tức dồn tải lên một nhà cung cấp vốn đang lỗi. ') : '') +
              (v.retry === 'backoff' ? tx('Backoff spreads retries over minutes, so short outages heal before attempts run out. Messages wait in the queue meanwhile. ', 'Backoff rải retry ra nhiều phút, nên sự cố ngắn kịp lành trước khi hết lượt thử. Message chờ trong queue trong lúc đó. ') : '') +
              (v.dedupe ? tx('Each notification carries an id; workers record "sent" and skip ids they have seen, so a timeout-then-retry never sends twice.', 'Mỗi thông báo mang một id; worker ghi lại "đã gửi" và bỏ qua id đã thấy, nên timeout rồi retry không bao giờ gửi hai lần.') : tx('Some failures are timeouts where the email actually went out. Retrying those without an idempotency key sends duplicates.', 'Một số lỗi là timeout trong khi email thực ra đã đi. Retry những cái đó mà không có idempotency key sẽ gửi trùng.')),
          };
        },
      },
      text: `Providers fail. Retrying fixes most failures, but **how** you retry matters: immediate retries hammer a provider that is already struggling, and retrying a request that timed out *after* it succeeded sends the user the same message twice.

Push the failure rate up and compare retry policies, then turn on idempotency keys.`,
      key: 'Retry with exponential backoff and jitter, and attach an idempotency key so a retry can never become a second message.',
    },
    {
      title: 'Priorities and respect', tag: 'Deep dive', lab: null, show: ['svc', 'ns', 'pref', 'qp', 'qe', 'qs', 'wk', 'pp', 'pe', 'ps'], state: {},
      set: { qs: { label: 'OTP queue', sub: 'high priority' }, qe: { sub: 'normal' }, qp: { sub: 'normal' } },
      flows: [['svc', 'ns', 'req', { rate: 1.8 }], ['ns', 'pref', 'read', { rate: 1 }], ['ns', 'qs', 'async', { rate: 0.6 }], ['ns', 'qp', 'async', { rate: 0.8 }], ['qs', 'wk', 'async', { rate: 0.6 }], ['qp', 'wk', 'async', { rate: 0.8 }], ['wk', 'ps', 'req', { rate: 0.6 }], ['wk', 'pp', 'req', { rate: 0.8 }]],
      m: { ok: '99.99%', dup: ['0', 'good'], load: ['1.0×', 'good'] },
      notes: [{ x: 2, y: 4, text: 'per-user limits: max 3 marketing\npushes a day\nquiet hours in the user’s time zone\nlog every send for support', w: 330 }],
      text: `**Priorities**: a login code must arrive in seconds even when a marketing blast of millions is queued. Give urgent messages their own queue and workers.

**Respect the user**: check opt-outs at send time, not just when the job was created; hold non-urgent messages during quiet hours; cap how many each user gets per day. Keep a **notification log** so support can answer "did we send it?".`,
    },
  ],
};

/* ---------- Search autocomplete ---------- */
const typeahead = {
  id: 'design-search-autocomplete',
  title: 'Design Search Autocomplete',
  level: 'Medium',
  mins: 11,
  summary: 'Suggest the top 5 completions while the user types, in under 100 ms, for every keystroke of millions of users.',
  learn: ['Why keystrokes multiply traffic', 'A prefix tree with top-k cached at each node', 'Building the index offline', 'Edge caching and sharding by prefix'],
  metrics: [{ id: 'rps', label: 'Suggest requests / s (peak)' }, { id: 'origin', label: 'Reaching servers / s' }, { id: 'p99', label: 'p99' }],
  nodes: {
    u: { t: 'browser', x: 9, y: 46, label: 'Search box', sub: 'every keystroke' },
    cdn: { t: 'cdn', x: 30, y: 46, label: 'CDN / browser cache', sub: 'popular prefixes' },
    ac: { t: 'service', x: 52, y: 46, label: 'Suggest service' },
    idx: { t: 'search', x: 78, y: 22, label: 'Prefix index', sub: 'top-k per prefix' },
    logs: { t: 'stream', x: 30, y: 86, label: 'Query logs' },
    agg: { t: 'worker', x: 56, y: 86, label: 'Aggregator', sub: 'counts per query' },
    build: { t: 'storage', x: 82, y: 86, label: 'Index builds', sub: 'snapshots' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { rps: '—', origin: '—', p99: '—' },
      notes: [{ x: 8, y: 10, title: 'Brief', text: '- top 5 suggestions for the typed prefix\n- ranked by popularity\n- 10M daily users, 10 searches each\n- p99 under 100 ms (feels instant)\n- new trends appear within hours', w: 470 }],
      text: `Autocomplete looks small, but every **keystroke** is a request. A 10-character query typed letter by letter is up to 10 lookups, and users notice anything slower than about 100 ms.

The design trick is to do the expensive work (counting and ranking) **offline**, so each lookup is a cheap read.`,
    },
    {
      title: 'Lab: keystrokes multiply traffic', tag: 'Lab', notes: [], show: ['u', 'cdn', 'ac', 'idx'],
      lab: {
        title: 'Traffic',
        controls: [
          { id: 'dau', label: 'Daily users', min: 1, max: 100, step: 1, value: 10, fmt: (v) => num(v * 1e6) },
          { id: 'deb', type: 'select', label: 'Client debounce', options: [['d0', 'None: request every keystroke'], ['d100', '100 ms after typing pauses'], ['d250', '250 ms after typing pauses']], value: 'd0' },
          { id: 'hit', label: 'Cache hit rate (edge + browser)', min: 0, max: 90, step: 5, value: 0, fmt: (v) => v + '%' },
        ],
        run(v) {
          const keys = v.dau * 1e6 * 10 * 10;
          const keep = { d0: 1, d100: 0.55, d250: 0.35 }[v.deb];
          const rps = (keys * keep / 86400) * 3;
          const origin = rps * (1 - v.hit / 100);
          const p99 = 20 + origin / 20000;
          return {
            set: { u: { sub: v.deb === 'd0' ? 'every keystroke' : 'debounced' }, cdn: { sub: v.hit + '% hits' } },
            state: { ac: origin > 150000 ? 'hot' : undefined, cdn: v.hit === 0 ? 'dim' : undefined },
            flows: [['u', 'cdn', 'req', { rate: Math.min(5, rps / 20000) }], ['cdn', 'ac', 'miss', { rate: Math.min(5, origin / 20000) }], ['ac', 'idx', 'read', { rate: Math.min(5, origin / 20000) }]],
            m: { rps: num(rps), origin: [num(origin), grade(origin, 50000, 150000)], p99: [ms(p99), grade(p99, 60, 100)] },
            out: tx(`${num(v.dau * 1e6)} users × 10 searches × ~10 keystrokes = ${num(keys)} lookups a day. Debouncing drops keystrokes typed in quick succession; caching short popular prefixes ("a", "be", "wea") at the edge removes most of the rest.`, `${num(v.dau * 1e6)} người dùng × 10 lượt tìm × ~10 phím gõ = ${num(keys)} lần tra mỗi ngày. Debounce bỏ các phím gõ liên tiếp nhanh; cache tiền tố ngắn phổ biến ("a", "be", "wea") ở edge loại phần lớn số còn lại.`),
          };
        },
      },
      text: `Multiply users by searches by keystrokes and the numbers get large fast. Two cheap tricks cut it down: **debounce** in the client (only ask after a short pause) and **cache** popular prefixes in the browser and at the CDN, since short prefixes are shared by everyone.`,
      key: 'For keystroke traffic, the cheapest request is the one the client never sends.',
    },
    {
      title: 'The prefix index', tag: 'Step 3', lab: null, show: ['u', 'cdn', 'ac', 'idx'], state: {},
      flows: [['u', 'cdn', 'req', { rate: 2 }], ['cdn', 'ac', 'miss', { rate: 0.6 }], ['ac', 'idx', 'read', { rate: 0.6 }]],
      m: { rps: '35K', origin: ['9K', 'good'], p99: ['24 ms', 'good'] },
      notes: [{ x: 4, y: 72, title: 'Trie node "be"', text: 'children: a c d e g h l n s t…\ntop5: best buy, beyonce, bed bath,\n      best movies, bears', w: 380 }],
      text: `Store queries in a **trie** (prefix tree): each node is a prefix, children add one character. Finding completions by walking the whole subtree under "be" would scan thousands of queries.

Instead, **cache the top 5 at every node** when the index is built. A lookup is then: walk to the node for the prefix (one step per character) and return its list. No ranking at request time.`,
      key: 'Precompute the answer for every prefix. Lookups become a short walk and a read.',
    },
    {
      title: 'Building it and keeping it fresh', tag: 'Deep dive', notes: [], show: ['u', 'cdn', 'ac', 'idx', 'logs', 'agg', 'build'],
      flows: [['u', 'cdn', 'req', { rate: 2 }], ['cdn', 'ac', 'miss', { rate: 0.6 }], ['ac', 'idx', 'read', { rate: 0.6 }], ['ac', 'logs', 'async', { rate: 0.8 }], ['logs', 'agg', 'data', { rate: 0.8 }], ['agg', 'build', 'write', { rate: 0.4 }], ['build', 'idx', 'data', { rate: 0.3, edge: { label: 'swap snapshot' } }]],
      m: { rps: '35K', origin: ['9K', 'good'], p99: ['24 ms', 'good'] },
      text: `Completed searches go to a log. An **aggregator** counts queries (weighting recent days more), a builder produces a new trie snapshot, and servers **swap** to it atomically. Hourly or daily builds are fine for most products; a small **streaming** path can add trending queries within minutes.

At scale, **shard by prefix**, but by traffic, not alphabet: "s" gets far more lookups than "x", so hot prefixes get their own shards. Filter offensive or unsafe suggestions during the build, not per request.`,
    },
  ],
};

/* ---------- Web crawler ---------- */
const crawler = {
  id: 'design-web-crawler',
  title: 'Design a Web Crawler',
  level: 'Hard',
  mins: 13,
  summary: 'Fetch a billion pages a month without hammering any site, re-crawling the same URL, or falling into infinite traps.',
  learn: ['The URL frontier', 'Politeness: per-host queues and delays', 'Bloom filters for "seen before?"', 'Traps, robots.txt and recrawl priority'],
  metrics: [{ id: 'pps', label: 'Pages / s' }, { id: 'month', label: 'Pages / month' }, { id: 'mem', label: 'Seen-filter memory' }],
  nodes: {
    seed: { t: 'doc', x: 9, y: 18, label: 'Seed URLs' },
    fr: { t: 'queue', x: 27, y: 50, label: 'URL frontier', sub: 'per-host queues' },
    dl: { t: 'worker', x: 50, y: 50, label: 'Fetchers' },
    dns: { t: 'dns', x: 50, y: 14, label: 'DNS cache' },
    web: { t: 'cloud', x: 78, y: 14, label: 'The web' },
    parse: { t: 'service', x: 78, y: 50, label: 'Parser', sub: 'extract links' },
    seen: { t: 'search', x: 50, y: 86, label: 'Seen filter', sub: 'Bloom filter' },
    store: { t: 'storage', x: 84, y: 86, label: 'Page store' },
  },
  steps: [
    {
      title: 'Requirements & numbers', tag: 'Step 1', show: [], m: { pps: '—', month: '—', mem: '—' },
      notes: [{ x: 5, y: 10, title: 'Brief', text: '- crawl 1B pages a month for search\n- be polite: never overload a site\n- obey robots.txt\n- skip pages already seen\n- recrawl important pages often', w: 410 }, { x: 52, y: 10, title: 'Napkin math', text: '1B / 2.6M s ≈ 400 pages/s\n× 500 KB ≈ 200 MB/s ≈ 1.6 Gbps\n× 1 month ≈ 500 TB raw\n(compressed, maybe 100 TB)', w: 380 }],
      text: `A crawler is a loop: take a URL, fetch it, store the page, extract its links, add the new ones to the list. The loop is simple; doing it **a billion times a month** without being rude, wasteful or stuck is the design.`,
    },
    {
      title: 'The crawl loop', tag: 'Step 2', notes: [], show: ['seed', 'fr', 'dl', 'dns', 'web', 'parse', 'seen', 'store'],
      flows: [['seed', 'fr', 'data', { rate: 0.3 }], ['fr', 'dl', 'req', { rate: 1.6 }], ['dl', 'dns', 'read', { rate: 0.6 }], ['dl', 'web', 'req', { rate: 1.6 }], ['dl', 'parse', 'data', { rate: 1.6 }], ['parse', 'store', 'write', { rate: 1.2 }], ['parse', 'seen', 'read', { rate: 2 }], ['seen', 'fr', 'data', { rate: 0.8, edge: { label: 'new URLs only' } }]],
      m: { pps: '400', month: '1B', mem: '—' },
      text: `The **frontier** holds URLs waiting to be fetched. **Fetchers** download pages (with a local DNS cache, since DNS lookups are surprisingly slow). The **parser** stores the page and extracts links. Each link is checked against a **seen filter** so only new URLs go back into the frontier.`,
    },
    {
      title: 'Lab: speed vs politeness', tag: 'Lab', show: ['fr', 'dl', 'web'],
      lab: {
        title: 'Crawl throughput',
        controls: [
          { id: 'fetchers', label: 'Concurrent fetches', min: 10, max: 5000, step: 10, value: 500 },
          { id: 'lat', label: 'Average fetch time', min: 100, max: 3000, step: 100, value: 800, fmt: (v) => v + ' ms' },
          { id: 'hosts', label: 'Distinct hosts in frontier', min: 1, max: 1000, step: 1, value: 50, fmt: (v) => num(v * 1000) },
          { id: 'delay', label: 'Delay between hits to one host', min: 1, max: 30, step: 1, value: 5, fmt: (v) => v + ' s' },
        ],
        run(v) {
          const byWorkers = v.fetchers * (1000 / v.lat);
          const byPolite = (v.hosts * 1000) / v.delay;
          const pps = Math.min(byWorkers, byPolite);
          const month = pps * 2.6e6;
          const limit = byWorkers < byPolite ? 'fetchers' : 'politeness';
          return {
            set: { dl: { sub: `${v.fetchers} at once` }, fr: { sub: num(v.hosts * 1000) + ' hosts' } },
            state: { dl: limit === 'fetchers' ? 'hot' : undefined, fr: limit === 'politeness' ? 'hot' : undefined },
            flows: [['fr', 'dl', 'req', { rate: Math.min(5, pps / 250) }], ['dl', 'web', 'req', { rate: Math.min(5, pps / 250) }]],
            m: { pps: [num(pps), pps >= 400 ? 'good' : pps >= 200 ? 'warn' : 'bad'], month: [num(month), month >= 1e9 ? 'good' : 'warn'], mem: '—' },
            out: table([[tx('Fetchers allow', 'Fetcher cho phép'), num(byWorkers) + tx(' pages/s', ' trang/s')], [tx('Politeness allows', 'Lịch sự cho phép'), num(byPolite) + tx(' pages/s', ' trang/s')], [tx('Bottleneck', 'Nút thắt'), tx(limit, limit === 'politeness' ? 'sự lịch sự' : 'số fetcher')]]) + (limit === 'politeness' ? tx('More fetchers won’t help: you need more distinct hosts in the frontier, so work spreads across many sites.', 'Thêm fetcher không giúp được: bạn cần thêm host khác nhau trong frontier, để việc rải ra nhiều site.') : tx('Fetching is network-bound, so many concurrent fetches per machine (async I/O) is cheap.', 'Việc tải bị giới hạn bởi mạng, nên chạy nhiều lượt tải đồng thời trên mỗi máy (async I/O) rất rẻ.')),
          };
        },
      },
      text: `Throughput is capped twice: by how many fetches you run at once, and by **politeness**, since you may hit any single host only every few seconds. If the frontier is full of URLs from a few big sites, extra fetchers just wait.

Find the settings that reach 400 pages per second, and see which limit bites.`,
      key: 'A polite crawler is limited by host diversity, not machines. The frontier must interleave many hosts.',
    },
    {
      title: 'Lab: "have we seen this URL?"', tag: 'Lab', show: ['parse', 'seen', 'fr'],
      lab: {
        title: 'Bloom filter',
        controls: [
          { id: 'urls', label: 'URLs seen so far', min: 1, max: 50, step: 1, value: 10, fmt: (v) => num(v * 1e9) },
          { id: 'fp', type: 'select', label: 'False-positive rate', options: [['p10', '10%'], ['p1', '1%'], ['p01', '0.1%']], value: 'p1' },
        ],
        run(v) {
          const n = v.urls * 1e9, p = { p10: 0.1, p1: 0.01, p01: 0.001 }[v.fp];
          const bits = -n * Math.log(p) / (Math.LN2 * Math.LN2);
          const exact = n * 60;
          return {
            set: { seen: { sub: bytes(bits / 8) } },
            state: { seen: bits / 8 > 100e9 ? 'hot' : undefined },
            flows: [['parse', 'seen', 'read', { rate: 2.4 }], ['seen', 'fr', 'data', { rate: 2.4 * (1 - 0.7) }]],
            m: { pps: '—', month: '—', mem: [bytes(bits / 8), grade(bits / 8, 50e9, 200e9)] },
            out: table([['Bloom filter', bytes(bits / 8)], [tx('Exact set of URLs (~60 B each)', 'Tập URL chính xác (~60 B mỗi cái)'), bytes(exact)], [tx('Bits per URL', 'Số bit mỗi URL'), (bits / n).toFixed(1)]]) + tx(`A Bloom filter never says "new" for a URL it has seen, but says "seen" for ${pct(p, p < 0.01 ? 1 : 0)} of new URLs. For a crawler, skipping a few new pages is fine.`, `Bloom filter không bao giờ nói "mới" với URL đã gặp, nhưng nói "đã gặp" với ${pct(p, p < 0.01 ? 1 : 0)} số URL mới. Với crawler, bỏ qua vài trang mới là chấp nhận được.`),
          };
        },
      },
      text: `Every page has dozens of links, most already known. Checking billions of URLs against an exact set needs hundreds of gigabytes. A **Bloom filter** answers "probably seen" or "definitely new" in about 10 bits per URL, at the cost of occasionally skipping a page that was actually new.

Try different sizes and false-positive rates.`,
      key: 'When a small error rate is acceptable, probabilistic structures shrink memory by 10–50×.',
    },
    {
      title: 'Traps and priorities', tag: 'Deep dive', lab: null, show: ['seed', 'fr', 'dl', 'dns', 'web', 'parse', 'seen', 'store'], state: {},
      flows: [['fr', 'dl', 'req', { rate: 1.6 }], ['dl', 'web', 'req', { rate: 1.6 }], ['dl', 'parse', 'data', { rate: 1.6 }], ['parse', 'store', 'write', { rate: 1.2 }], ['parse', 'seen', 'read', { rate: 2 }], ['seen', 'fr', 'data', { rate: 0.8 }]],
      m: { pps: '400', month: '1B', mem: '12 GB' },
      notes: [{ x: 4, y: 64, text: 'trap: /calendar?month=2099-01 → next\nguard: max depth, max URL length,\nmax pages per host per crawl', w: 380 }],
      text: `**Robots.txt**: fetch and cache it per host before crawling; obey disallow rules and crawl-delay. **Spider traps** (endless calendars, session ids in URLs) generate infinite new URLs; cap depth, URL length and pages per host. **Content dedupe**: many URLs serve the same page; hash or simhash the content and skip near-duplicates.

**Priority**: the frontier is really two layers: priority queues (important or frequently-changing pages first) feeding per-host queues (politeness). Recrawl news sites hourly and static pages monthly.`,
    },
  ],
};

/* ---------- Distributed key-value store ---------- */
const NODES = ['n1', 'n2', 'n3', 'n4', 'n5'];
const kv = {
  id: 'design-key-value-store',
  title: 'Design a Distributed Key-Value Store',
  level: 'Hard',
  mins: 13,
  summary: 'A Dynamo-style store: consistent hashing, replicas, tunable quorums, and repairing itself after failures.',
  learn: ['Partitioning with consistent hashing', 'Replicating to N nodes', 'Quorums: R + W > N', 'Hinted handoff, read repair and Merkle trees'],
  metrics: [{ id: 'w', label: 'Writes' }, { id: 'r', label: 'Reads' }, { id: 'cons', label: 'Consistency' }, { id: 'lat', label: 'p99' }],
  nodes: {
    cl: { t: 'code', x: 8, y: 50, label: 'Client', sub: 'get / put' },
    co: { t: 'service', x: 30, y: 50, label: 'Coordinator', sub: 'any node' },
    n1: { t: 'db', x: 62, y: 12, label: 'Node A' },
    n2: { t: 'db', x: 88, y: 30, label: 'Node B' },
    n3: { t: 'db', x: 88, y: 72, label: 'Node C' },
    n4: { t: 'db', x: 62, y: 90, label: 'Node D' },
    n5: { t: 'db', x: 54, y: 51, label: 'Node E' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { w: '—', r: '—', cons: '—', lat: '—' },
      notes: [{ x: 8, y: 10, title: 'Brief', text: '- put(key, value), get(key)\n- 100 TB, keeps growing\n- always writable, even during failures\n- p99 under 10 ms\n- consistency tunable per use case', w: 440 }],
      text: `This is the design behind Amazon's Dynamo, Cassandra and Riak. No single machine can hold the data or survive alone, so data is **partitioned** across nodes and **replicated** to several of them.

The interesting choice is how many replicas must answer before a read or write counts as done.`,
    },
    {
      title: 'Partition and replicate', tag: 'Step 2', notes: [], show: ['cl', 'co', ...NODES],
      set: { n1: { sub: 'replica 1' }, n2: { sub: 'replica 2' }, n3: { sub: 'replica 3' } },
      flows: [['cl', 'co', 'req', { rate: 1.4 }], ['co', 'n1', 'write', { rate: 1.2 }], ['co', 'n2', 'write', { rate: 1.2 }], ['co', 'n3', 'write', { rate: 1.2 }]],
      m: { w: '—', r: '—', cons: '—', lat: '—' },
      text: `Keys are placed on a **hash ring** with virtual nodes (see Consistent Hashing), so adding a node moves only a small slice of keys. Each key is stored on the **next N nodes** clockwise from its position, typically N = 3.

Any node can act as **coordinator** for a request: it hashes the key, finds the N replicas and talks to them in parallel.`,
    },
    {
      title: 'Lab: quorums', tag: 'Lab', show: ['cl', 'co', ...NODES],
      lab: {
        title: 'Replication settings',
        controls: [
          { id: 'n', label: 'Replicas (N)', min: 1, max: 5, step: 1, value: 3 },
          { id: 'w', label: 'Write quorum (W)', min: 1, max: 5, step: 1, value: 2 },
          { id: 'r', label: 'Read quorum (R)', min: 1, max: 5, step: 1, value: 2 },
          { id: 'down', label: 'Replica nodes down', min: 0, max: 4, step: 1, value: 0 },
        ],
        run(v) {
          const N = v.n, W = Math.min(v.w, N), R = Math.min(v.r, N), down = Math.min(v.down, N);
          const alive = N - down;
          const wOk = alive >= W, rOk = alive >= R;
          const strong = R + W > N;
          const lat = (k) => 2 + k * 1.6 + (k === N ? 3 : 0);
          const set = {}, state = {};
          NODES.forEach((id, i) => {
            if (i < N) { set[id] = { sub: i < down ? 'down' : 'replica ' + (i + 1) }; state[id] = i < down ? 'down' : 'ok'; }
            else { set[id] = { sub: 'not a replica' }; state[id] = 'dim'; }
          });
          const flows = [['cl', 'co', 'req', { rate: 1.4 }]];
          NODES.slice(0, N).forEach((id, i) => flows.push(['co', id, i < down ? 'fail' : 'write', { rate: 1 }]));
          return {
            set, state, flows,
            m: { w: [wOk ? 'accepted' : 'rejected', wOk ? 'good' : 'bad'], r: [rOk ? 'served' : 'failing', rOk ? 'good' : 'bad'], cons: [strong ? 'strong (R+W>N)' : 'eventual', strong ? 'good' : 'warn'], lat: ms(Math.max(lat(W), lat(R))) },
            out: tx(`N=${N}, W=${W}, R=${R}: ${strong ? 'every read quorum overlaps every write quorum, so a read always sees the latest acknowledged write.' : 'a read may hit only replicas that missed the latest write; they catch up later.'} ${!wOk || !rOk ? 'Not enough live replicas: requests fail (or use hinted handoff, next step).' : `Survives ${alive - Math.max(W, R)} more replica failure(s).`}`, `N=${N}, W=${W}, R=${R}: ${strong ? 'mọi quorum đọc đều giao với mọi quorum ghi, nên lượt đọc luôn thấy lượt ghi đã xác nhận mới nhất.' : 'lượt đọc có thể chỉ chạm các replica đã lỡ lượt ghi mới nhất; chúng sẽ bắt kịp sau.'} ${!wOk || !rOk ? 'Không đủ replica còn sống: request thất bại (hoặc dùng hinted handoff, bước sau).' : `Chịu được thêm ${alive - Math.max(W, R)} replica hỏng.`}`),
          };
        },
      },
      text: `With **N** replicas, a write waits for **W** acknowledgements and a read for **R** answers. If **R + W > N**, read and write sets always overlap, so reads see the latest write. Smaller quorums are faster and stay available through more failures, but reads can be stale.

Try N=3, W=2, R=2, then take nodes down. Then try W=1, R=1.`,
      key: 'R + W > N gives strong reads. Lower quorums buy latency and availability with staleness.',
    },
    {
      title: 'Healing after failures', tag: 'Deep dive', lab: null, show: ['cl', 'co', ...NODES],
      set: { n1: { sub: 'replica 1' }, n2: { sub: 'down' }, n3: { sub: 'replica 3' }, n5: { sub: 'holding hint for B', badge: 'hint', badgeCls: 'info' } },
      state: { n2: 'down', n4: 'dim' },
      flows: [['cl', 'co', 'req', { rate: 1.4 }], ['co', 'n1', 'write', { rate: 1 }], ['co', 'n3', 'write', { rate: 1 }], ['co', 'n5', 'write', { rate: 1, edge: { label: 'hinted handoff' } }], ['n1', 'n3', 'data', { rate: 0.3, edge: { label: 'Merkle sync' } }]],
      m: { w: ['accepted', 'good'], r: ['served', 'good'], cons: ['strong (R+W>N)', 'good'], lat: '8 ms' },
      text: `**Hinted handoff**: if a replica is down, another node accepts the write with a note ("this belongs to B") and forwards it when B returns. **Read repair**: when a read sees replicas disagree, the coordinator writes the newest value back to the stale ones. **Anti-entropy**: replicas compare **Merkle trees** (hashes of key ranges) and sync only the ranges that differ.

Concurrent writes to the same key are resolved with **last-write-wins** timestamps (simple, can lose data) or **vector clocks** (detect conflicts, let the app merge). Membership spreads by **gossip**, and each node stores data in an **LSM tree** for fast writes.`,
      key: 'An always-writable store accepts temporary disagreement and pays it back with background repair.',
    },
  ],
};

/* ---------- Payment system ---------- */
const payments = {
  id: 'design-payment-system',
  title: 'Design a Payment System',
  level: 'Hard',
  mins: 12,
  summary: 'Charge cards exactly once, keep a ledger that always balances, and reconcile with the outside world.',
  learn: ['Why correctness beats speed here', 'Idempotency keys end double charges', 'A double-entry ledger', 'Webhooks, states and reconciliation'],
  metrics: [{ id: 'dup', label: 'Double charges / day' }, { id: 'unk', label: 'Unknown-state payments' }, { id: 'risk', label: 'Money at risk / day' }],
  nodes: {
    buyer: { t: 'phone', x: 9, y: 50, label: 'Checkout' },
    pay: { t: 'service', x: 32, y: 50, label: 'Payment service' },
    idem: { t: 'cache', x: 32, y: 88, label: 'Idempotency store', sub: 'key → result' },
    psp: { t: 'card', x: 60, y: 18, label: 'Payment processor', sub: 'PSP' },
    bank: { t: 'cloud', x: 88, y: 18, label: 'Card networks', sub: 'banks' },
    led: { t: 'db', x: 60, y: 82, label: 'Ledger', sub: 'double-entry' },
    rec: { t: 'worker', x: 88, y: 66, label: 'Reconciliation', sub: 'daily' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { dup: '—', unk: '—', risk: '—' },
      notes: [{ x: 6, y: 10, title: 'Brief', text: '- take card payments at checkout\n- 1M payments a day, peaks 50×\n- never charge twice, never lose one\n- full audit trail\n- card data handled by the processor', w: 430 }, { x: 54, y: 10, title: 'Priorities', text: 'correctness  > latency\nauditability > simplicity\n12 payments/s is easy;\ngetting each one right is not', w: 370 }],
      text: `Payments are a small amount of traffic with a very high price for mistakes. A slow checkout is annoying; a double charge or a lost payment is a support ticket, a refund and lost trust.

We don't store card numbers: a **payment processor** (PSP) collects card details and talks to the card networks. Our job is orchestration, state and money accounting.`,
    },
    {
      title: 'The happy path', tag: 'Step 2', notes: [], show: ['buyer', 'pay', 'psp', 'bank', 'led'],
      flows: [['buyer', 'pay', 'req', { rate: 1 }], ['pay', 'psp', 'req', { rate: 1, edge: { label: 'charge' } }], ['psp', 'bank', 'req', { rate: 1 }], ['psp', 'pay', 'res', { rate: 0.8, noEdge: true }], ['pay', 'led', 'write', { rate: 0.8 }]],
      m: { dup: '—', unk: '—', risk: '—' },
      text: `Checkout creates a **payment** record in state \`created\`, asks the processor to charge, moves to \`succeeded\` or \`failed\`, and writes the money movement to the **ledger**. The processor also sends a **webhook** when the outcome is final, because card payments can settle later.

Simple, until the network times out halfway.`,
    },
    {
      title: 'Lab: timeouts and retries', tag: 'Lab', show: ['buyer', 'pay', 'idem', 'psp', 'led'],
      lab: {
        title: 'Retries',
        controls: [
          { id: 'to', label: 'Calls that time out', min: 0, max: 10, step: 0.5, value: 1, fmt: (v) => v + '%' },
          { id: 'retries', label: 'Automatic retries', min: 0, max: 3, step: 1, value: 1 },
          { id: 'idem', type: 'toggle', label: 'Send an idempotency key', value: false },
        ],
        run(v) {
          const P = 1e6, avg = 40, t = v.to / 100;
          const charged = 0.5; // half of timed-out calls actually went through
          const dup = v.idem || v.retries === 0 ? 0 : P * t * charged * Math.min(1, v.retries) * (1 + (v.retries - 1) * t);
          const unk = v.retries === 0 ? P * t : v.idem ? 0 : P * t * t;
          return {
            set: { pay: { sub: v.retries ? `retries ×${v.retries}` : 'no retries' }, idem: { sub: v.idem ? 'key → result' : 'unused' } },
            state: { idem: v.idem ? 'ok' : 'dim', led: dup > 0 ? 'bad' : undefined },
            flows: [['buyer', 'pay', 'req', { rate: 1 }], ['pay', 'psp', 'req', { rate: 1 + v.retries * t * 10, fail: t * 4 }], ...(v.idem ? [['pay', 'idem', 'read', { rate: 1 }]] : []), ['pay', 'led', 'write', { rate: 0.9 }]],
            m: { dup: [num(dup), dup > 0 ? 'bad' : 'good'], unk: [num(unk), unk > 1000 ? 'bad' : unk > 0 ? 'warn' : 'good'], risk: ['$' + num((dup + unk) * avg), dup + unk > 0 ? 'bad' : 'good'] },
            out: v.idem
              ? tx('Each attempt carries the same key (e.g. the order id). The processor returns the stored result for a repeated key instead of charging again, so retrying is always safe.', 'Mọi lần thử mang cùng một key (ví dụ mã đơn hàng). Bên xử lý trả về kết quả đã lưu cho key lặp lại thay vì trừ tiền lần nữa, nên retry luôn an toàn.')
              : v.retries
                ? tx('A timeout doesn’t mean "failed": about half of these charges went through. Retrying them without a key charges the customer twice.', 'Timeout không có nghĩa là "thất bại": khoảng một nửa số khoản trừ này đã thành công. Retry chúng mà không có key là trừ tiền khách hai lần.')
                : tx('Without retries, timed-out payments are stuck in an unknown state until someone checks with the processor.', 'Không retry thì các thanh toán bị timeout kẹt ở trạng thái không rõ cho tới khi có người hỏi lại bên xử lý.'),
          };
        },
      },
      text: `A timeout tells you nothing: the charge may or may not have happened. Not retrying leaves payments in limbo; retrying blindly can charge twice.

Raise the timeout rate and add retries, then turn on idempotency keys.`,
      key: 'Every call that moves money carries an idempotency key, so retries are safe by construction.',
    },
    {
      title: 'Ledger and reconciliation', tag: 'Deep dive', lab: null, show: ['buyer', 'pay', 'idem', 'psp', 'bank', 'led', 'rec'], state: {},
      flows: [['buyer', 'pay', 'req', { rate: 1 }], ['pay', 'idem', 'read', { rate: 1 }], ['pay', 'psp', 'req', { rate: 1 }], ['psp', 'bank', 'req', { rate: 1 }], ['psp', 'pay', 'async', { rate: 0.6, noEdge: true, edge: { label: 'webhook' } }], ['pay', 'led', 'write', { rate: 0.8 }], ['psp', 'rec', 'data', { rate: 0.3, edge: { label: 'settlement file' } }], ['led', 'rec', 'read', { rate: 0.3 }]],
      m: { dup: ['0', 'good'], unk: ['0', 'good'], risk: ['$0', 'good'] },
      notes: [{ x: 4, y: 4, title: 'Double-entry', text: 'debit  customer_receivable  $40\ncredit merchant_payable     $40\nevery entry balances to zero', w: 340 }],
      text: `The **ledger** is append-only and **double-entry**: every movement debits one account and credits another, so totals always sum to zero and mistakes show up as imbalances. Never update or delete entries; correct them with new ones.

**Webhooks** can arrive twice or out of order, so handlers are idempotent and drive a strict **state machine**. Every day, **reconciliation** compares the ledger with the processor's settlement file and flags anything that doesn't match for a human.`,
      key: 'Assume every external call can repeat, reorder or vanish. Idempotency, an immutable ledger and daily reconciliation catch all three.',
    },
  ],
};

export default {
  id: 'm23',
  title: 'More Case Studies',
  level: 5,
  blurb: 'Six more classic designs: rate limiter, notifications, autocomplete, web crawler, key-value store and payments.',
  lessons: [limiter, notify, typeahead, crawler, kv, payments],
  quiz: [
    { q: 'Why does a fixed-window rate limiter let some clients exceed their limit?', o: ['Redis is slow', 'A client can use the full limit at the end of one window and again at the start of the next', 'Clients can change their API key', 'Windows are too long'], a: 1, e: 'Back-to-back windows allow up to 2× the limit in a short span. Sliding windows and token buckets fix this.' },
    { q: 'The shared Redis behind your rate limiter goes down. What do most public APIs do?', o: ['Reject all traffic with 429', 'Fail open: serve traffic, fall back to local limits and alert', 'Restart every gateway', 'Switch to client-side limits'], a: 1, e: 'The limiter should not cause an outage. Sensitive endpoints like login may fail closed instead.' },
    { q: 'A notification worker times out calling the email provider and retries. How do you avoid sending the email twice?', o: ['Never retry', 'Attach an idempotency key per notification and skip ids already sent', 'Use a bigger queue', 'Send by SMS instead'], a: 1, e: 'Timeouts are ambiguous; idempotency turns a retry into a no-op when the first attempt succeeded.' },
    { q: 'How does autocomplete answer a prefix lookup in a few milliseconds?', o: ['It scans all queries that start with the prefix', 'Each trie node stores its precomputed top-k completions', 'It asks a machine-learning model on every keystroke', 'It queries the logs database'], a: 1, e: 'Ranking is done offline when the index is built; lookups just walk to the node and read its list.' },
    { q: 'Your crawler has 5,000 fetchers but crawls slowly, and the frontier holds URLs from only a few sites. Why?', o: ['DNS is down', 'Politeness limits how often each host can be hit, so host diversity is the bottleneck', 'The Bloom filter is too small', 'Pages are too large'], a: 1, e: 'Throughput is bounded by hosts ÷ per-host delay. More hosts in the frontier, not more fetchers, is the fix.' },
    { q: 'With N = 3 replicas, which setting guarantees reads see the latest acknowledged write?', o: ['W = 1, R = 1', 'W = 2, R = 2', 'W = 1, R = 2', 'W = 3, R = 0'], a: 1, e: 'R + W > N means every read quorum overlaps every write quorum: 2 + 2 > 3.' },
    { q: 'A charge request to the payment processor times out. What is the safe next step?', o: ['Mark it failed and ask the customer to pay again', 'Retry with the same idempotency key, or query the processor for the result', 'Retry with a new request id', 'Refund immediately'], a: 1, e: 'The charge may have succeeded. The same key makes the retry return the original result instead of charging twice.' },
  ],
};
