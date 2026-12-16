import { num, bytes, pct, ms, table, grade, gbps } from '../util.js';
import { tx } from '../i18n.js';

/* ---------- URL shortener ---------- */
const url = {
  id: 'design-url-shortener',
  title: 'Design a URL Shortener',
  level: 'Easy',
  mins: 12,
  summary: 'Turn long links into short ones and redirect billions of clicks fast. The classic warm-up design.',
  learn: ['Sizing a read-heavy system', 'Generating short unique keys', 'Caching redirects', '301 vs 302 and click analytics'],
  metrics: [{ id: 'qps', label: 'Redirects / s' }, { id: 'store', label: 'Storage (5 yrs)' }, { id: 'p99', label: 'Redirect p99' }],
  nodes: {
    u: { t: 'users', x: 8, y: 50, label: 'Clickers' },
    lb: { t: 'lb', x: 26, y: 50, label: 'Load balancer' },
    app: { t: 'server', x: 46, y: 50, label: 'Shortener API' },
    c: { t: 'cache', x: 68, y: 22, label: 'Redis cache', sub: 'hot links' },
    db: { t: 'db', x: 68, y: 78, label: 'Links DB', sub: 'key → long URL' },
    kg: { t: 'key', x: 46, y: 14, label: 'Key generator', sub: 'base62 IDs' },
    q: { t: 'queue', x: 88, y: 50, label: 'Click events', sub: '→ analytics' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { qps: '—', store: '—', p99: '—' },
      notes: [{ x: 6, y: 10, title: 'Functional', text: '- shorten(longUrl) → sho.rt/aZ3k9\n- visit short link → redirect\n- optional custom alias, expiry\n- click counts', w: 360 }, { x: 52, y: 10, title: 'Non-functional', text: '- 100M new links / month\n- reads ≫ writes (100:1)\n- redirect p99 < 50 ms\n- links never break; keys not guessable', w: 380 }],
      text: `Clarify scope. The core is two operations: create a short link, and redirect. Everything else (custom aliases, analytics, expiry) is a nice-to-have we mention and park.

The system is extremely **read-heavy**: a link is created once and clicked many times.`,
    },
    {
      title: 'Estimates', tag: 'Step 2', notes: [{ x: 14, y: 16, title: 'Napkin math', text: 'writes: 100M / 2.5M s ≈ 40 /s\nreads: ×100 ≈ 4,000 /s (peak ~12K)\nrow ≈ 500 B → 100M × 12 × 5 yrs × 500 B\n      ≈ 3 TB over 5 years\nhot 20% of daily reads → a few GB of cache', w: 470 }],
      m: { qps: '4K avg / 12K peak', store: '3 TB' },
      text: `40 writes per second is tiny. 4,000 reads per second is modest but latency-sensitive. 3 TB over five years fits on one database server, but we'll plan to shard by key.

Conclusion: the design centres on **fast reads** and **unique key generation**.`,
    },
    {
      title: 'Lab: how long should keys be?', tag: 'Lab', notes: [], show: ['kg'],
      lab: {
        title: 'Key space (base62: a–z A–Z 0–9)',
        controls: [{ id: 'len', label: 'Key length', min: 4, max: 9, step: 1, value: 7, fmt: (v) => v + ' chars' }, { id: 'rate', label: 'New links per month', min: 1, max: 2000, step: 1, value: 100, fmt: (v) => num(v * 1e6) }],
        run(v) {
          const space = Math.pow(62, v.len);
          const years = space / (v.rate * 1e6 * 12);
          return {
            set: { kg: { sub: num(space) + ' possible keys' } }, state: { kg: years < 10 ? 'bad' : 'ok' },
            m: { qps: '—', store: '—', p99: '—' },
            out: table([['62^' + v.len, num(space)], [tx('Lasts at this rate', 'Dùng được với tốc độ này'), years > 1000 ? tx('1,000+ years', 'hơn 1.000 năm') : years.toFixed(1) + tx(' years', ' năm')]]) + tx('Generate keys from a unique counter (Snowflake / ranges handed to each server) encoded in base62, or from a pool of pre-generated random keys. Hashing the URL and truncating causes collisions to handle.', 'Sinh key từ một bộ đếm duy nhất (Snowflake / khoảng số giao cho từng server) mã hóa base62, hoặc từ một kho key ngẫu nhiên sinh sẵn. Hash URL rồi cắt ngắn sẽ gây trùng phải xử lý.'),
          };
        },
      },
      text: `Base62 with 7 characters gives 3.5 trillion keys: centuries at 100M per month. 6 characters (56 billion) lasts about 46 years.

How to make keys unique without a bottleneck: give each app server a **range** of counter values from a coordinator (e.g. 1,000,000 at a time), encode in base62, and optionally shuffle bits so keys aren't sequential.`,
    },
    {
      title: 'High-level design', tag: 'Step 3', lab: null, show: ['u', 'lb', 'app', 'c', 'db', 'kg'], state: {},
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'app', 'req', { rate: 2.4 }], ['app', 'c', 'hit', { rate: 2.1 }], ['app', 'db', 'miss', { rate: 0.3 }], ['kg', 'app', 'ctrl', { rate: 0.2, edge: { label: 'key ranges' } }], ['app', 'u', 'res', { rate: 2.4, noEdge: true, edge: { label: '302' } }]],
      m: { qps: '12K peak', store: '3 TB', p99: ['8 ms', 'good'] },
      text: `**Create**: API takes the long URL, gets the next key from its range, writes key → URL to the database. **Redirect**: look up the key in Redis; on a miss read the database and fill the cache; respond with an HTTP redirect.

With a 90%+ cache hit rate, the database barely notices the read traffic.`,
    },
    {
      title: 'Redirects & analytics', tag: 'Deep dive', add: ['q'],
      flows: [['u', 'lb', 'req', { rate: 2.4 }], ['lb', 'app', 'req', { rate: 2.4 }], ['app', 'c', 'hit', { rate: 2.1 }], ['app', 'db', 'miss', { rate: 0.3 }], ['app', 'q', 'async', { rate: 2.4 }]],
      notes: [{ x: 2, y: 76, text: '301 permanent: browsers cache it,\n    fewer hits, no analytics\n302 temporary: every click reaches us', w: 330 }],
      text: `**301 (permanent)** lets browsers cache the redirect: less load, but you stop seeing clicks. **302 (temporary)** sends every click through you, so you can count them. Pick by whether analytics matter.

Record clicks **asynchronously**: push an event to a queue and let analytics consumers aggregate, so redirects stay fast.`,
      key: 'Read-heavy + latency-sensitive = cache-first design. Keep writes on the side path (queues) so the hot path stays tiny.',
    },
  ],
};

/* ---------- News feed ---------- */
const feed = {
  id: 'design-news-feed',
  title: 'Design a News Feed',
  level: 'Medium',
  mins: 14,
  summary: 'Recent posts from everyone you follow in under 200 ms, and the question of when to do the work.',
  learn: ['Fan-out on write vs fan-out on read', 'Why celebrities break pure push', 'The hybrid approach', 'Feed storage and cursor pagination'],
  metrics: [{ id: 'load', label: 'Feed load time' }, { id: 'writes', label: 'Feed writes per post' }, { id: 'reads', label: 'Lookups per feed open' }],
  nodes: {
    a: { t: 'user', x: 8, y: 26, label: 'Author', sub: 'posts' },
    r: { t: 'user', x: 8, y: 76, label: 'Reader', sub: 'opens feed' },
    ps: { t: 'service', x: 30, y: 26, label: 'Post service' },
    pdb: { t: 'db', x: 54, y: 12, label: 'Posts DB' },
    fo: { t: 'worker', x: 54, y: 40, label: 'Fan-out workers' },
    fc: { t: 'cache', x: 80, y: 40, label: 'Feed cache', sub: 'per-user post IDs' },
    fs: { t: 'service', x: 30, y: 76, label: 'Feed service' },
    g: { t: 'db', x: 80, y: 82, label: 'Follow graph' },
  },
  steps: [
    {
      title: 'Requirements & numbers', tag: 'Step 1', show: [], m: { load: 'target < 200 ms', writes: '—', reads: '—' },
      notes: [{ x: 8, y: 12, title: 'Brief', text: '- home feed: recent posts from people I follow\n- 300M DAU, each opens feed ~10×/day\n- 2 posts per user per day\n- average 200 follows; some accounts 50M followers\n- a new post may take a few seconds to appear', w: 520 }],
      text: `Feed reads: 300M × 10 / 86,400 ≈ **35,000 per second**. Posts: 300M × 2 / 86,400 ≈ **7,000 per second**. Reads dominate, and they must be fast.

The freedom we have: **eventual consistency**. Nobody is harmed if a post appears five seconds late.`,
    },
    {
      title: 'Fan-out on read (pull)', tag: 'Option 1', show: ['r', 'fs', 'g', 'pdb'], notes: [],
      flows: [['r', 'fs', 'req'], ['fs', 'g', 'read'], ['fs', 'pdb', 'read', { rate: 3 }], ['fs', 'r', 'res']],
      m: { load: ['~900 ms', 'bad'], writes: ['1', 'good'], reads: ['200 queries + merge', 'bad'] },
      text: `When a user opens the feed, look up who they follow, fetch recent posts from each, merge and sort. Writing a post is trivial.

But every feed open does ~200 lookups and a merge, 35,000 times a second. Slow and expensive at exactly the moment users are waiting.`,
    },
    {
      title: 'Fan-out on write (push)', tag: 'Option 2', show: ['a', 'ps', 'pdb', 'fo', 'g', 'fc', 'r', 'fs'],
      flows: [['a', 'ps', 'write'], ['ps', 'pdb', 'write'], ['ps', 'fo', 'async'], ['fo', 'g', 'read'], ['fo', 'fc', 'write', { rate: 3 }], ['r', 'fs', 'req'], ['fs', 'fc', 'read'], ['fs', 'r', 'res']],
      m: { load: ['~20 ms', 'good'], writes: ['~200 per post', 'warn'], reads: ['1 cache read', 'good'] },
      text: `When someone posts, workers push the post ID into each follower's precomputed feed list in a cache. Opening the feed is then a single fast read.

Work moves from read time (when users wait) to write time (in the background). But what if the author has 50 million followers?`,
    },
    {
      title: 'Lab: the celebrity problem', tag: 'Lab',
      lab: {
        title: 'Strategy',
        controls: [{ id: 's', type: 'select', label: 'Approach', options: [['pull', 'Pull (fan-out on read)'], ['push', 'Push (fan-out on write)'], ['hybrid', 'Hybrid: push normal users, pull celebrities']], value: 'push' }, { id: 'f', label: 'Author’s followers', min: 1, max: 8, step: 1, value: 2, fmt: (v) => num(Math.pow(10, v)) }],
        run(v) {
          const followers = Math.pow(10, v.f);
          const celeb = followers >= 1e6;
          let writes, load, reads;
          if (v.s === 'pull') { writes = 1; load = 900; reads = '200 queries'; }
          else if (v.s === 'push') { writes = followers; load = 20; reads = '1 cache read'; }
          else { writes = celeb ? 1 : followers; load = 45; reads = '1 cache read + few celeb pulls'; }
          const lagSec = writes / 1e6 * 60;
          return {
            state: { fo: writes > 1e6 ? 'bad' : undefined },
            set: { a: { sub: num(followers) + ' followers' }, fo: { badge: num(writes) + ' writes', badgeCls: writes > 1e6 ? 'bad' : 'info' } },
            m: { load: [ms(load), grade(load, 100, 300)], writes: [num(writes), grade(writes, 1e4, 1e6)], reads },
            out: v.s === 'push' && celeb ? tx(`One post = ${num(writes)} cache writes, taking about <b>${lagSec.toFixed(0)} minutes</b> to deliver and flooding the workers.`, `Một bài = ${num(writes)} lượt ghi cache, mất khoảng <b>${lagSec.toFixed(0)} phút</b> để giao và làm ngập worker.`) : v.s === 'hybrid' ? tx('Normal authors are pushed. Celebrity posts are fetched at read time and merged in: only a handful of extra lookups per feed.', 'Tác giả bình thường được push. Bài của người nổi tiếng được lấy lúc đọc rồi gộp vào: chỉ thêm vài lượt tra mỗi feed.') : '',
          };
        },
      },
      text: `With push, a celebrity with 50M followers turns one post into 50 million cache writes. Slide followers up and watch. Pull handles celebrities fine but makes every read slow.

The **hybrid** most large social networks use: push for normal users, pull for the few accounts with huge followings, merged at read time.`,
      key: 'Do the work when it is cheapest: at write time for most posts, at read time for the rare huge fan-outs.',
    },
    {
      title: 'Storage & pagination', tag: 'Deep dive', lab: null, state: {}, set: { fo: { badge: null } },
      flows: [['a', 'ps', 'write'], ['ps', 'pdb', 'write'], ['ps', 'fo', 'async'], ['fo', 'fc', 'write'], ['r', 'fs', 'req'], ['fs', 'fc', 'read'], ['fs', 'pdb', 'read', { rate: 0.6, edge: { label: 'hydrate post IDs' } }]],
      m: { load: ['~40 ms', 'good'], writes: 'hybrid', reads: 'cache + hydrate' },
      text: `Feed lists store only **post IDs** (a few hundred per user, capped), not full posts. The feed service hydrates IDs into posts from a post cache. Inactive users' feeds aren't precomputed at all; rebuild them on their next visit.

Page with a **cursor** ("posts older than ID X"), never page numbers, because new posts constantly shift positions.`,
    },
  ],
};

/* ---------- Chat ---------- */
const chat = {
  id: 'design-chat',
  title: 'Design a Chat System',
  level: 'Medium',
  mins: 14,
  summary: 'Millions of open connections, messages delivered in milliseconds, nothing lost when someone is offline.',
  learn: ['WebSocket gateways and connection routing', 'Delivering between gateways', 'Message storage by conversation', 'Offline delivery and presence'],
  metrics: [{ id: 'conns', label: 'Open connections' }, { id: 'gw', label: 'Gateway servers' }, { id: 'lat', label: 'Delivery latency' }],
  nodes: {
    a: { t: 'phone', x: 8, y: 22, label: 'Alice' }, b: { t: 'phone', x: 8, y: 78, label: 'Bob' },
    g1: { t: 'server', x: 30, y: 22, label: 'WS gateway 1' }, g2: { t: 'server', x: 30, y: 78, label: 'WS gateway 2' },
    reg: { t: 'cache', x: 56, y: 50, label: 'Session registry', sub: 'user → gateway' },
    ms: { t: 'service', x: 56, y: 22, label: 'Chat service' },
    db: { t: 'db', x: 84, y: 22, label: 'Messages', sub: 'by conversation_id' },
    bus: { t: 'stream', x: 56, y: 78, label: 'Pub/sub', sub: 'per-gateway topics' },
    push: { t: 'bell', x: 84, y: 78, label: 'Push notifications', sub: 'APNs / FCM' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { conns: '—', gw: '—', lat: 'target < 100 ms' },
      notes: [{ x: 8, y: 12, title: 'Brief', text: '- 1:1 and group chats (≤ 500 members)\n- 50M daily users, 20M online at peak\n- messages delivered in order, never lost\n- offline users get them later + a push\n- online / last-seen presence', w: 480 }],
      text: `Chat needs the server to **push** messages the moment they're sent, so clients hold a persistent **WebSocket** connection. At 20M online users, that's 20M open connections to manage.`,
    },
    {
      title: 'Lab: size the gateway tier', tag: 'Lab', show: ['a', 'b', 'g1', 'g2'], notes: [],
      lab: {
        title: 'Connections',
        controls: [{ id: 'on', label: 'Users online at peak', min: 1, max: 100, step: 1, value: 20, fmt: (v) => num(v * 1e6) }, { id: 'per', label: 'Connections per gateway', min: 10, max: 1000, step: 10, value: 200, fmt: (v) => num(v * 1000) }],
        run(v) {
          const n = Math.ceil(v.on * 1e6 / (v.per * 1000 * 0.7));
          return {
            flows: [['a', 'g1', 'ctrl', { rate: 0.4 }], ['b', 'g2', 'ctrl', { rate: 0.4 }]], edges: [['a', 'g1', { label: 'WebSocket' }], ['b', 'g2', { label: 'WebSocket' }]],
            set: { g1: { badge: num(v.per * 1000 * 0.7), badgeCls: 'info' }, g2: { badge: num(v.per * 1000 * 0.7), badgeCls: 'info' } },
            m: { conns: num(v.on * 1e6), gw: [num(n), grade(n, 500, 2000)], lat: '—' },
            out: tx(`Mostly-idle connections cost memory, not CPU. A tuned server holds hundreds of thousands. At 70% fill you need <b>${num(n)}</b> gateways. Deploys must drain connections gradually.`, `Kết nối phần lớn rảnh tốn memory, không tốn CPU. Một server được tinh chỉnh giữ được hàng trăm nghìn kết nối. Ở mức lấp 70% bạn cần <b>${num(n)}</b> gateway. Deploy phải xả kết nối từ từ.`),
          };
        },
      },
      text: `Gateways are servers dedicated to holding WebSocket connections. Each connection is mostly idle, so a well-tuned machine can hold a few hundred thousand.

The hard part isn't one connection. It's that Alice and Bob are probably connected to **different** gateways.`,
    },
    {
      title: 'Delivering across gateways', tag: 'Step 3', lab: null, show: ['a', 'b', 'g1', 'g2', 'reg', 'ms', 'db', 'bus'], set: { g1: { badge: null }, g2: { badge: null } },
      flows: [['a', 'g1', 'write'], ['g1', 'ms', 'write'], ['ms', 'db', 'write'], ['ms', 'reg', 'read', { edge: { label: 'where is Bob?' } }], ['ms', 'bus', 'async', { edge: { label: 'gateway-2 topic' } }], ['bus', 'g2', 'async'], ['g2', 'b', 'res']],
      m: { conns: '20M', gw: '~140', lat: ['~40 ms', 'good'] },
      text: `When Bob connects, gateway 2 records "Bob → gateway 2" in a **session registry** (Redis). Alice's message goes to the chat service, which **persists it first**, looks up Bob's gateway, and publishes to that gateway's topic. Gateway 2 pushes it down Bob's socket.

Persisting before delivering means a crash never loses an acknowledged message.`,
    },
    {
      title: 'Storage, ordering, offline', tag: 'Deep dive', add: ['push'], state: { b: 'dim', g2: 'dim' },
      flows: [['a', 'g1', 'write'], ['g1', 'ms', 'write'], ['ms', 'db', 'write'], ['ms', 'reg', 'read'], ['ms', 'push', 'async', { edge: { label: 'Bob offline' } }]],
      notes: [{ x: 60, y: 2, text: 'PK (conversation_id),\nsort by message_id (Snowflake)', w: 280 }],
      m: { lat: 'delivered on reconnect' },
      text: `Store messages in a wide-column database (Cassandra, ScyllaDB) partitioned by **conversation_id** and sorted by a time-ordered **message_id**: a chat's history is one fast range read, and ordering comes from the IDs.

If Bob is offline, send a push notification. When he reconnects, the client asks "messages after ID X" for each conversation, so nothing is missed. **Presence** comes from heartbeats on the socket, with a short TTL in the registry.`,
      key: 'Persist, then deliver. Route by a user→gateway registry. Recover by syncing from the last seen message ID.',
    },
  ],
};

/* ---------- Video streaming ---------- */
const LADDER = [[240, 0.4], [360, 0.8], [480, 1.5], [720, 3], [1080, 6], [2160, 16]];
const video = {
  id: 'design-video-streaming',
  title: 'Design a Video Streaming Service',
  level: 'Hard',
  mins: 15,
  summary: 'YouTube-style upload, transcoding into a bitrate ladder, and adaptive streaming from CDNs to every network.',
  learn: ['The upload and transcoding pipeline', 'Segments and the bitrate ladder', 'Adaptive bitrate streaming (HLS/DASH)', 'Why the CDN is most of the system'],
  metrics: [{ id: 'q', label: 'Quality playing' }, { id: 'buf', label: 'Rebuffering' }, { id: 'egress', label: 'Egress (global)' }],
  nodes: {
    cr: { t: 'user', x: 8, y: 18, label: 'Creator' },
    up: { t: 'storage', x: 30, y: 18, label: 'Raw uploads' },
    q: { t: 'queue', x: 50, y: 18, label: 'Transcode jobs' },
    tw: { t: 'worker', x: 72, y: 18, label: 'Transcoders', sub: 'GPU / many CPUs' },
    seg: { t: 'storage', x: 89, y: 50, label: 'Segments', sub: '4 s × 6 qualities' },
    meta: { t: 'db', x: 50, y: 50, label: 'Video metadata' },
    cdn: { t: 'cdn', x: 60, y: 82, label: 'CDN edges' },
    v: { t: 'phone', x: 14, y: 82, label: 'Viewer', sub: 'phone on 4G' },
  },
  steps: [
    {
      title: 'Requirements & numbers', tag: 'Step 1', show: [], m: { q: '—', buf: '—', egress: '—' },
      notes: [{ x: 8, y: 12, title: 'Brief', text: '- upload videos; watch on any device/network\n- 500 hours uploaded per minute\n- 1B hours watched per day\n- start playback < 2 s, minimal buffering', w: 450 }, { x: 8, y: 56, title: 'Egress', text: '1B h/day × ~2.5 GB/h ≈ 2.5 EB/day\n≈ 230 Tbps average', w: 360, cls: 'warn' }],
      text: `Watching dwarfs everything else: on the order of **hundreds of terabits per second** of video leaving the system. Uploads are big but comparatively rare.

So the design is two parts: a **processing pipeline** for uploads, and a **delivery network** for viewing.`,
    },
    {
      title: 'Upload & transcode', tag: 'Step 2', show: ['cr', 'up', 'q', 'tw', 'seg', 'meta'], notes: [],
      flows: [['cr', 'up', 'write', { size: 8 }], ['up', 'q', 'async'], ['q', 'tw', 'async'], ['tw', 'seg', 'write', { rate: 2 }], ['tw', 'meta', 'write', { rate: 0.4, edge: { label: 'ready' } }]],
      m: { q: '—', buf: '—', egress: '—' },
      text: `Creators upload directly to object storage (presigned, resumable). An event queues a **transcoding** job. Workers split the video into short **segments** (2–6 s) and encode each segment at several resolutions and bitrates: the **bitrate ladder**.

Because segments are independent, one long video is transcoded in parallel across many workers.`,
    },
    {
      title: 'Lab: adaptive bitrate', tag: 'Lab', show: ['seg', 'cdn', 'v', 'meta'],
      lab: {
        title: 'Viewer’s network',
        controls: [{ id: 'bw', label: 'Available bandwidth', min: 0.3, max: 30, step: 0.1, value: 4, fmt: (v) => v.toFixed(1) + ' Mbps' }, { id: 'abr', type: 'toggle', label: 'Adaptive bitrate (HLS/DASH)', value: true }],
        run(v) {
          let pick = LADDER[0];
          if (v.abr) { for (const r of LADDER) if (r[1] <= v.bw * 0.8) pick = r; }
          else pick = LADDER[4];
          const buf = pick[1] > v.bw ? Math.min(90, (pick[1] / v.bw - 1) * 60) : 0;
          return {
            set: { v: { sub: `${v.bw.toFixed(1)} Mbps · playing ${pick[0]}p`, badge: pick[0] + 'p', badgeCls: buf ? 'bad' : 'ok' } },
            state: { v: buf ? 'bad' : 'ok' },
            flows: [['seg', 'cdn', 'miss', { rate: 0.2 }], ['cdn', 'v', buf ? 'fail' : 'read', { rate: Math.max(0.5, pick[1] / 3), failAt: 0.85 }], ['v', 'cdn', 'req', { rate: 0.5, edge: { label: 'next segment' } }]],
            m: { q: [pick[0] + 'p (' + pick[1] + ' Mbps)', 'good'], buf: [buf ? pct(buf / 100) + ' of time' : 'None', buf ? 'bad' : 'good'], egress: '~230 Tbps' },
            out: v.abr ? tx('The player measures throughput and picks the best quality that fits for each next segment.', 'Trình phát đo throughput và chọn chất lượng tốt nhất vừa với mạng cho mỗi segment kế tiếp.') : tx('Fixed 1080p: fine on fast networks, constant buffering on slow ones.', 'Cố định 1080p: ổn trên mạng nhanh, giật liên tục trên mạng chậm.'),
          };
        },
      },
      text: `The player downloads a manifest listing every quality, then fetches segments one by one. With **adaptive bitrate**, it measures its own download speed and picks the best quality that fits for each next segment.

Drag bandwidth down to 1 Mbps with ABR on, then off. Quality drops gracefully instead of the video freezing.`,
      key: 'Many small segments × many qualities × a CDN = smooth playback on any network.',
    },
    {
      title: 'The CDN is the system', tag: 'Deep dive', lab: null, show: ['cr', 'up', 'q', 'tw', 'seg', 'meta', 'cdn', 'v'], state: {},
      flows: [['tw', 'seg', 'write'], ['seg', 'cdn', 'miss', { rate: 0.3 }], ['cdn', 'v', 'read', { rate: 2.4 }], ['v', 'meta', 'req', { rate: 0.4 }]],
      set: { v: { badge: null, sub: '' } },
      m: { q: '—', buf: '—', egress: ['~95% from CDN', 'good'] },
      text: `Almost all bytes should come from **CDN edges**, many placed inside ISPs' own networks (as Netflix and YouTube do). Popular videos are pre-pushed to edges; the long tail is fetched on demand from regional caches.

The rest (metadata, recommendations, comments, view counts) is a normal web application. View counts are aggregated asynchronously, never updated with a row lock per view.`,
    },
  ],
};

/* ---------- Ticket booking ---------- */
const tickets = {
  id: 'design-ticket-booking',
  title: 'Design a Ticket Booking System',
  level: 'Hard',
  mins: 14,
  summary: 'A concert goes on sale: 2 million people, 50,000 seats, and not one seat may be sold twice.',
  learn: ['Seat holds with expiry', 'Locking strategies under contention', 'Virtual waiting rooms', 'Idempotent payments'],
  metrics: [{ id: 'double', label: 'Seats sold twice' }, { id: 'tput', label: 'Bookings / s' }, { id: 'db', label: 'Database' }],
  nodes: {
    fans: { t: 'users', x: 8, y: 50, label: 'Fans', sub: '2M at 10:00' },
    wr: { t: 'clock', x: 28, y: 50, label: 'Waiting room', sub: 'admit N / s' },
    api: { t: 'server', x: 48, y: 50, label: 'Booking API' },
    hold: { t: 'cache', x: 70, y: 22, label: 'Seat holds', sub: 'Redis · TTL 10 min' },
    db: { t: 'db', x: 70, y: 78, label: 'Inventory DB' },
    pay: { t: 'card', x: 90, y: 50, label: 'Payments' },
  },
  steps: [
    {
      title: 'The flash sale', tag: 'Problem', show: ['fans', 'api', 'db'],
      flows: [['fans', 'api', 'req', { rate: 5 }], ['api', 'db', 'write', { rate: 5 }]],
      state: { db: 'bad', api: 'hot' }, m: { double: ['?', 'warn'], tput: '—', db: ['Overwhelmed', 'bad'] },
      text: `At 10:00, two million people try to buy 50,000 seats. Traffic is 1,000× normal for a few minutes, everyone wants the same front rows, and correctness is non-negotiable: **no seat sold twice**.

This is a **contention** problem more than a scale problem.`,
    },
    {
      title: 'Lab: locking under contention', tag: 'Lab',
      lab: {
        title: 'Concurrency control',
        controls: [{ id: 's', type: 'select', label: 'Strategy', options: [['none', 'Read then write (no locking)'], ['pess', 'Pessimistic: SELECT … FOR UPDATE'], ['opt', 'Optimistic: version check, retry'], ['hold', 'Atomic hold in Redis (SET NX, TTL)']], value: 'none' }, { id: 'n', label: 'Buyers clicking the same seat', min: 2, max: 1000, step: 1, value: 50 }],
        run(v) {
          let dbl = 0, tput, db, note;
          if (v.s === 'none') { dbl = Math.max(1, Math.round(v.n * 0.3)); tput = 'high'; db = ['Corrupt', 'bad']; note = 'Many buyers read “free” before anyone writes “sold”. Classic lost update.'; }
          else if (v.s === 'pess') { tput = num(Math.max(20, 800 / Math.log2(v.n + 1))) + '/s'; db = v.n > 200 ? ['Lock waits pile up', 'bad'] : ['Busy', 'warn']; note = 'Correct, but buyers queue on row locks. Under extreme contention, connections pile up.'; }
          else if (v.s === 'opt') { tput = num(Math.max(10, 2000 / v.n)) + '/s'; db = v.n > 100 ? ['Retry storm', 'warn'] : ['OK', 'good']; note = `Correct: UPDATE … WHERE version = 7. One wins, ${v.n - 1} must retry. Great with low contention, wasteful with high.`; }
          else { tput = '50K+/s'; db = ['Calm', 'good']; note = 'One atomic SET seat:14C buyerId NX EX 600 decides the winner in microseconds. Others see “taken” immediately. The DB records only confirmed sales; expired holds free the seat.'; }
          return {
            show: v.s === 'hold' ? ['fans', 'api', 'hold', 'db', 'pay'] : ['fans', 'api', 'db'],
            flows: v.s === 'hold' ? [['fans', 'api', 'req', { rate: 4 }], ['api', 'hold', 'write', { rate: 4 }], ['hold', 'api', 'res', { rate: 4 }], ['api', 'pay', 'req', { rate: 0.6 }], ['api', 'db', 'write', { rate: 0.6 }]] : [['fans', 'api', 'req', { rate: 4 }], ['api', 'db', v.s === 'none' ? 'write' : 'write', { rate: 4 }]],
            state: { db: dbl ? 'bad' : db[1] === 'bad' ? 'hot' : undefined, api: undefined },
            m: { double: [String(dbl), dbl ? 'bad' : 'good'], tput, db },
            out: tx(note, { none: 'Nhiều người mua cùng đọc thấy “trống” trước khi ai kịp ghi “đã bán”. Lost update kinh điển.', pess: 'Đúng, nhưng người mua xếp hàng chờ khóa dòng. Khi tranh chấp cực cao, kết nối dồn ứ.', opt: `Đúng: UPDATE … WHERE version = 7. Một người thắng, ${v.n - 1} người phải retry. Tuyệt khi ít tranh chấp, lãng phí khi tranh chấp cao.`, hold: 'Một lệnh nguyên tử SET seat:14C buyerId NX EX 600 chọn người thắng trong vài micro-giây. Những người khác thấy “đã có người giữ” ngay lập tức. DB chỉ ghi các lượt bán đã xác nhận; lượt giữ hết hạn sẽ giải phóng ghế.' }[v.s]),
          };
        },
      },
      text: `Fifty buyers click seat 14C at the same moment. Compare strategies: no locking double-sells; pessimistic locks are correct but queue; optimistic concurrency is correct but most attempts retry.

An **atomic hold** in Redis (set-if-not-exists with a 10-minute expiry) decides instantly, and unpaid holds release themselves.`,
      key: 'Move the contended decision to the fastest atomic operation you have, and give every reservation an expiry.',
    },
    {
      title: 'Waiting room & payment', tag: 'Deep dive', lab: null, show: ['fans', 'wr', 'api', 'hold', 'db', 'pay'], state: {},
      flows: [['fans', 'wr', 'req', { rate: 5 }], ['wr', 'api', 'req', { rate: 1.2 }], ['api', 'hold', 'write', { rate: 1.2 }], ['api', 'pay', 'req', { rate: 0.6, edge: { label: 'idempotency key' } }], ['api', 'db', 'write', { rate: 0.6 }]],
      m: { double: ['0', 'good'], tput: 'steady', db: ['Calm', 'good'] },
      text: `A **virtual waiting room** at the edge admits users at a rate the system can handle, with a fair queue position, instead of letting two million requests hit the backend at once. Static pages (seat map image, event info) come from the CDN.

Payment uses an **idempotency key** per hold, so a retried "Pay" never charges twice. When payment confirms, write the sale to the database; if the hold expires first, release the seat.`,
    },
  ],
};

/* ---------- Ride hailing ---------- */
const ride = {
  id: 'design-ride-hailing',
  title: 'Design a Ride-Hailing App',
  level: 'Hard',
  mins: 14,
  summary: 'Track a million moving drivers, find the nearest ones in milliseconds, and match riders fairly.',
  learn: ['Handling constant location updates', 'Geospatial indexing with geohash cells', 'Matching and dispatch', 'Trip state and surge pricing'],
  metrics: [{ id: 'upd', label: 'Location writes / s' }, { id: 'scan', label: 'Drivers scanned per request' }, { id: 'match', label: 'Match time' }],
  nodes: {
    d: { t: 'phone', x: 8, y: 22, label: 'Drivers', sub: 'GPS every 4 s' },
    r: { t: 'phone', x: 8, y: 78, label: 'Rider', sub: 'request ride' },
    loc: { t: 'service', x: 32, y: 22, label: 'Location service' },
    geo: { t: 'map', x: 58, y: 22, label: 'Geo index', sub: 'in-memory, by cell' },
    mt: { t: 'service', x: 32, y: 78, label: 'Matching service' },
    trip: { t: 'db', x: 84, y: 78, label: 'Trips DB' },
    stream: { t: 'stream', x: 84, y: 22, label: 'Location stream', sub: 'ETA, surge, analytics' },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { upd: '—', scan: '—', match: '—' },
      notes: [{ x: 8, y: 12, title: 'Brief', text: '- riders see nearby cars, request a ride\n- match with a nearby driver in seconds\n- 1M active drivers sending GPS every 4 s\n- live tracking during the trip\n- surge pricing by area', w: 460 }],
      text: `Two hard parts: an enormous stream of **location updates** that are only useful for a few seconds, and fast **"who is near this point?"** queries.

Normal databases are good at neither out of the box.`,
    },
    {
      title: 'Lab: geospatial cells', tag: 'Lab', show: ['d', 'r', 'loc', 'geo', 'mt'], notes: [],
      lab: {
        title: 'Geo index',
        controls: [
          { id: 'drivers', label: 'Active drivers', min: 1, max: 50, step: 1, value: 10, fmt: (v) => num(v * 1e5) },
          { id: 'every', label: 'GPS update interval', min: 1, max: 30, step: 1, value: 4, fmt: (v) => v + ' s' },
          { id: 'cell', type: 'select', label: 'Index', options: [['none', 'No index: scan all drivers'], ['g4', 'Geohash precision 4 (~39 km cells)'], ['g5', 'Geohash precision 5 (~5 km cells)'], ['g6', 'Geohash precision 6 (~1.2 km cells)']], value: 'g6' },
        ],
        run(v) {
          const drivers = v.drivers * 1e5;
          const upd = drivers / v.every;
          const density = drivers / 5e5; // drivers per km² in a dense city, scaled
          const scan = { none: drivers, g4: Math.round(1500 * 9 * density * 50), g5: Math.round(25 * 9 * density * 50), g6: Math.round(1.5 * 9 * density * 50) }[v.cell];
          const t = scan * 0.0004 + 3;
          return {
            set: { geo: { sub: v.cell === 'none' ? 'one big list' : v.cell.replace('g', 'geohash-') + ' cells' }, d: { sub: `GPS every ${v.every} s` } },
            state: { geo: v.cell === 'none' ? 'bad' : undefined, loc: upd > 400000 ? 'hot' : undefined },
            flows: [['d', 'loc', 'write', { rate: Math.min(5, upd / 60000) }], ['loc', 'geo', 'write', { rate: Math.min(5, upd / 60000) }], ['r', 'mt', 'req', { rate: 0.6 }], ['mt', 'geo', 'read', { rate: 0.6 }]],
            m: { upd: [num(upd), grade(upd, 300000, 800000)], scan: [num(scan), grade(scan, 2000, 50000)], match: [ms(t), grade(t, 50, 500)] },
            out: tx('A <b>geohash</b> turns lat/long into a string where nearby places share a prefix. Store each driver under its cell; to search, look at the rider’s cell and its 8 neighbours. Too-large cells scan too many drivers; too-small cells need more neighbours for the same radius.', '<b>Geohash</b> biến kinh độ/vĩ độ thành một chuỗi mà các nơi gần nhau có chung tiền tố. Lưu mỗi tài xế theo ô của họ; để tìm, xem ô của khách và 8 ô lân cận. Ô quá lớn phải quét quá nhiều tài xế; ô quá nhỏ cần nhiều ô lân cận hơn cho cùng bán kính.'),
          };
        },
      },
      text: `A million drivers updating every 4 seconds is **250,000 writes per second**, each overwriting the last. Keep the latest location in memory (Redis geo, or a sharded in-memory service), not in a disk-based database row.

To find nearby drivers, divide the map into **cells** (geohash, S2 or H3). Pick each index and compare drivers scanned per request.`,
      key: 'Ephemeral, high-rate data lives in memory. Spatial queries need a spatial index: cells, not a full scan.',
    },
    {
      title: 'Matching & trips', tag: 'Deep dive', lab: null, show: ['d', 'r', 'loc', 'geo', 'mt', 'trip', 'stream'], state: {},
      flows: [['d', 'loc', 'write', { rate: 2 }], ['loc', 'geo', 'write', { rate: 2 }], ['loc', 'stream', 'async', { rate: 1.5 }], ['r', 'mt', 'req'], ['mt', 'geo', 'read'], ['mt', 'd', 'req', { rate: 0.5, edge: { label: 'offer (15 s to accept)' } }], ['mt', 'trip', 'write', { rate: 0.5 }]],
      m: { upd: '250K /s', scan: '~200', match: ['< 2 s', 'good'] },
      text: `Matching takes nearby available drivers, ranks them by **ETA** (road network, not straight-line distance), and offers the ride to one at a time with a short timeout. A driver must be locked to one offer at a time to avoid double-dispatch.

The trip itself is a **state machine** (requested → accepted → arriving → in progress → completed) stored durably. Location streams also feed ETAs, fraud checks and **surge pricing**, computed per cell from demand vs supply.`,
    },
  ],
};

export default {
  id: 'm22',
  title: 'Case Studies',
  level: 5,
  blurb: 'Six full designs from requirements to scaling: URL shortener to ride-hailing.',
  lessons: [url, feed, chat, video, tickets, ride],
  quiz: [
    { q: 'For a URL shortener, why use 302 instead of 301?', o: ['302 is faster', '302 sends every click through you, so you can count clicks', '301 is deprecated', '302 caches better'], a: 1, e: '301 lets browsers cache the redirect permanently, hiding later clicks from you.' },
    { q: 'Why do large social networks use a hybrid feed?', o: ['Pull is impossible', 'Push breaks for accounts with millions of followers; pull is slow for everyone else', 'To save storage only', 'For security'], a: 1, e: 'Push normal users at write time, pull celebrities at read time.' },
    { q: 'In a chat system, how does a message reach a user on a different gateway?', o: ['Broadcast to all gateways', 'Look up the user’s gateway in a session registry and publish to that gateway', 'The client polls every second', 'Through the CDN'], a: 1, e: 'A registry maps user → gateway; pub/sub delivers to the right one.' },
    { q: 'What makes playback smooth on a slow phone network?', o: ['One huge MP4 file', 'Adaptive bitrate streaming of small segments at several qualities', 'A bigger database', 'WebSockets'], a: 1, e: 'The player switches quality per segment based on measured bandwidth.' },
    { q: 'Best way to stop two fans buying the same seat in a flash sale?', o: ['Hope it is rare', 'An atomic hold with expiry (e.g. Redis SET NX EX)', 'More app servers', 'Eventual consistency'], a: 1, e: 'One atomic operation picks the winner instantly; expiry releases unpaid holds.' },
    { q: 'Where should 250K driver location updates per second go?', o: ['A row update per driver in Postgres', 'An in-memory geo index sharded by cell', 'The CDN', 'Email'], a: 1, e: 'Ephemeral, high-rate data belongs in memory with a spatial index.' },
  ],
};
