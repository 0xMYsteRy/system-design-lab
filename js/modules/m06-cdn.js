import { ms, num, pct, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const REG = { asia: ['Hanoi user', 230], eu: ['Berlin user', 110], us: ['Ohio user', 20] };
const cdnHow = {
  id: 'cdn-how',
  title: 'How a CDN Works',
  mins: 8,
  summary: 'Copies of your content on servers near every user: faster pages and a much quieter origin.',
  learn: ['Edge servers (PoPs) and the origin', 'Cache hits and misses at the edge', 'Why CDNs cut latency and cost', 'What belongs on a CDN'],
  metrics: [{ id: 'lat', label: 'Load time (Asia user)' }, { id: 'origin', label: 'Origin requests' }, { id: 'hit', label: 'Edge hit ratio' }],
  nodes: {
    asia: { t: 'user', x: 10, y: 18, label: 'Hanoi user' },
    eu: { t: 'user', x: 10, y: 50, label: 'Berlin user' },
    us: { t: 'user', x: 10, y: 82, label: 'Ohio user' },
    pa: { t: 'cdn', x: 40, y: 18, label: 'Edge: Singapore' },
    pe: { t: 'cdn', x: 40, y: 50, label: 'Edge: Frankfurt' },
    pu: { t: 'cdn', x: 40, y: 82, label: 'Edge: Virginia' },
    o: { t: 'server', x: 80, y: 50, label: 'Origin', sub: 'us-east' },
  },
  steps: [
    {
      title: 'Everyone goes to the origin', tag: 'Problem', show: ['asia', 'eu', 'us', 'o'],
      flows: [['asia', 'o', 'req', { edge: { label: '230 ms RTT' } }], ['eu', 'o', 'req'], ['us', 'o', 'req'], ['o', 'asia', 'res'], ['o', 'eu', 'res'], ['o', 'us', 'res']],
      state: { o: 'hot' }, m: { lat: ['2.8 s', 'bad'], origin: ['100%', 'bad'], hit: '—' },
      text: `Your server is in the US. A user in Hanoi is about **230 ms** away per round trip, and a page needs dozens of files. Every user in the world also hits your one origin for every image.

Users far away get a slow site, and the origin pays for all of the bandwidth.`,
    },
    {
      title: 'Edges near the users', tag: 'Concept', add: ['pa', 'pe', 'pu'], state: {},
      flows: [['asia', 'pa', 'req'], ['pa', 'asia', 'hit'], ['eu', 'pe', 'req'], ['pe', 'eu', 'hit'], ['us', 'pu', 'req'], ['pu', 'us', 'hit'], ['pa', 'o', 'miss', { rate: 0.15 }], ['pe', 'o', 'miss', { rate: 0.15 }], ['pu', 'o', 'miss', { rate: 0.15 }]],
      m: { lat: ['0.6 s', 'good'], origin: ['8%', 'good'], hit: ['92%', 'good'] },
      text: `A **CDN** runs hundreds of **edge servers** (points of presence) around the world. DNS sends each user to a nearby edge. If the edge has the file, it answers immediately: a **cache hit**.

On a **miss**, the edge fetches the file from the origin once, stores it, and serves everyone nearby from then on.`,
      key: 'A CDN is a cache that lives close to users. It cuts latency and takes most of the load and bandwidth off your origin.',
    },
    {
      title: 'Lab: tune the CDN', tag: 'Lab',
      lab: {
        title: 'CDN settings',
        controls: [
          { id: 'on', type: 'toggle', label: 'CDN enabled', value: true },
          { id: 'hit', label: 'Edge hit ratio', min: 0, max: 99, step: 1, value: 90, fmt: (v) => v + '%' },
          { id: 'reg', type: 'select', label: 'Measure from', options: [['asia', 'Hanoi'], ['eu', 'Berlin'], ['us', 'Ohio']], value: 'asia' },
        ],
        run(v) {
          const rtt = REG[v.reg][1];
          const edgeRtt = 15;
          const files = 30;
          const h = v.hit / 100;
          const perFile = v.on ? h * edgeRtt + (1 - h) * (edgeRtt + rtt) : rtt;
          const lat = 3 * (v.on ? edgeRtt : rtt) + files / 6 * perFile + 150;
          const origin = v.on ? 1 - h : 1;
          const users = ['asia', 'eu', 'us'];
          const edges = { asia: 'pa', eu: 'pe', us: 'pu' };
          const flows = v.on
            ? users.flatMap((u) => [[u, edges[u], 'req'], [edges[u], u, 'hit', { rate: h }], [edges[u], 'o', 'miss', { rate: (1 - h) * 1.2 }]])
            : users.flatMap((u) => [[u, 'o', 'req'], ['o', u, 'res']]);
          return {
            show: v.on ? ['asia', 'eu', 'us', 'pa', 'pe', 'pu', 'o'] : ['asia', 'eu', 'us', 'o'],
            flows,
            state: { [v.reg]: 'focus', o: origin > 0.5 ? 'hot' : undefined },
            m: { lat: [ms(lat), grade(lat, 1000, 2000)], origin: [pct(origin), grade(origin, 0.2, 0.5)], hit: v.on ? pct(h) : '—' },
            out: table([[tx('Round trip to origin', 'Round trip tới origin'), rtt + ' ms'], [tx('Round trip to edge', 'Round trip tới edge'), v.on ? edgeRtt + ' ms' : '—'], [tx('Origin bandwidth saved', 'Băng thông origin tiết kiệm'), v.on ? pct(h) : '0%']]),
          };
        },
      },
      text: `Measure from Hanoi with the CDN on and off. Then lower the hit ratio: at 50% the CDN still helps, but the origin takes half the traffic again.

Measure from Ohio, next to the origin: the CDN barely changes latency there, but still saves origin load.`,
    },
    {
      title: 'What to put on a CDN', tag: 'Use cases', lab: null, state: {},
      notes: [{ x: 52, y: 4, title: 'Great fit', text: 'images, CSS, JS, fonts\nvideo segments (streaming)\nsoftware downloads, game patches\nwhole static sites', w: 270, cls: 'ok' }, { x: 52, y: 70, title: 'Careful', text: 'personalised HTML, API calls\n(only with short TTLs / edge logic)', w: 270, cls: 'warn' }],
      text: `Anything that is the **same for many users** and changes rarely is perfect for a CDN: static assets, video, downloads.

Modern CDNs can also cache API responses briefly, run code at the edge, terminate TLS near the user, and absorb DDoS attacks before they reach you.`,
    },
  ],
};

const cdnConfig = {
  id: 'cdn-caching-rules',
  title: 'Cache Headers, Versioning & Invalidation',
  mins: 8,
  summary: 'Telling the CDN and browser how long to keep things, and shipping new versions without stale files.',
  learn: ['Cache-Control and max-age', 'Versioned (fingerprinted) asset names', 'Invalidation and purging', 'Push vs pull CDNs'],
  metrics: [{ id: 'hit', label: 'Edge hit ratio' }, { id: 'stale', label: 'Users on old version' }, { id: 'origin', label: 'Origin load' }],
  legend: { hit: 'served from edge', miss: 'fetched from origin' },
  nodes: {
    u: { t: 'users', x: 10, y: 50, label: 'Users' },
    e: { t: 'cdn', x: 44, y: 50, label: 'CDN edge', sub: 'app.js v1' },
    o: { t: 'server', x: 80, y: 50, label: 'Origin', sub: 'app.js v1' },
  },
  steps: [
    {
      title: 'The origin decides with headers', tag: 'Concept', show: ['u', 'e', 'o'],
      flows: [['u', 'e', 'req'], ['e', 'u', 'hit'], ['e', 'o', 'miss', { rate: 0.2 }]],
      notes: [{ x: 22, y: 76, text: 'Cache-Control: public, max-age=3600', w: 330 }],
      m: { hit: '90%', stale: '0%', origin: 'Low' },
      text: `The origin tells caches what to do using the **Cache-Control** header. **max-age=3600** means "anyone may keep this for an hour". **no-store** means "never cache".

The longer the max-age, the higher the hit ratio, and the longer a changed file can stay stale.`,
    },
    {
      title: 'Lab: ship version 2', tag: 'Lab', notes: [],
      lab: {
        title: 'Caching policy',
        controls: [
          { id: 'pol', type: 'select', label: 'Policy for app.js', options: [['nostore', 'no-store (never cache)'], ['short', 'max-age=60, same filename'], ['long', 'max-age=1 day, same filename'], ['ver', 'max-age=1 year + versioned name app.3f9a.js']], value: 'long' },
          { id: 'dep', type: 'button', label: '🚀 Deploy v2' },
          { id: 'purge', type: 'button', label: '🧹 Purge CDN cache' },
        ],
        run(v) {
          const deployed = v.dep > 0;
          const purged = v.purge > 0 && deployed;
          const P = {
            nostore: { hit: 0, stale: 0 },
            short: { hit: 0.75, stale: deployed ? 0.3 : 0 },
            long: { hit: 0.95, stale: deployed && !purged ? 1 : deployed ? 0.4 : 0 },
            ver: { hit: 0.98, stale: 0 },
          }[v.pol];
          const ver = deployed ? 'v2' : 'v1';
          const edgeVer = v.pol === 'ver' ? (deployed ? 'app.8c1d.js (v2)' : 'app.3f9a.js (v1)') : (P.stale >= 1 ? 'app.js v1 (stale!)' : 'app.js ' + ver);
          return {
            set: { o: { sub: 'app.js ' + ver }, e: { sub: edgeVer } },
            state: { e: P.stale >= 1 ? 'bad' : P.stale > 0 ? 'hot' : undefined },
            flows: [['u', 'e', 'req'], ['e', 'u', 'hit', { rate: Math.max(0.05, P.hit) }], ['e', 'o', 'miss', { rate: Math.max(0.1, (1 - P.hit) * 1.5) }]],
            m: { hit: [pct(P.hit), grade(1 - P.hit, 0.3, 0.7)], stale: [pct(P.stale), grade(P.stale, 0.05, 0.5)], origin: P.hit < 0.5 ? ['High', 'bad'] : 'Low' },
            out: v.pol === 'ver'
              ? tx('New file name = new cache key. Old and new never clash, so you can cache forever. Only the small HTML page must stay short-lived.', 'Tên file mới = key cache mới. Cũ và mới không bao giờ đụng nhau, nên bạn cache mãi mãi được. Chỉ trang HTML nhỏ phải sống ngắn.')
              : v.pol === 'long' && deployed && !purged ? tx('Users keep getting v1 for up to a day. Purge the CDN… but browsers have their own copy too.', 'Người dùng vẫn nhận v1 tới cả ngày. Purge CDN… nhưng trình duyệt cũng có bản riêng.') : v.pol === 'nostore' ? tx('Always fresh, but every request hits the origin.', 'Luôn mới, nhưng request nào cũng đánh vào origin.') : '',
          };
        },
      },
      text: `Pick **max-age=1 day, same filename**, then deploy v2. Users stay on the old code. Purging the CDN helps, but browsers keep their own cached copy.

Now pick **versioned name** and deploy. The new build has a new file name, so there is nothing stale to fight.`,
      key: '**Fingerprint static files and cache them for a year.** Keep HTML short-lived so it can point to the newest file names.',
    },
    {
      title: 'Invalidation, push vs pull, security', tag: 'More', lab: null,
      notes: [{ x: 4, y: 4, title: 'Pull CDN', text: 'edge fetches from origin on a miss\neasy, the default', w: 300 }, { x: 64, y: 4, title: 'Push CDN', text: 'you upload files to the CDN\nfor big, rare files (video, installers)', w: 330 }],
      flows: [['u', 'e', 'req'], ['e', 'u', 'hit'], ['e', 'o', 'miss', { rate: 0.2 }]],
      text: `**Invalidation** (purging) tells edges to drop a file; use it for emergencies, not every deploy. **Cache tags** let you purge groups of objects at once.

Most CDNs are **pull**: they fetch on demand. **Push** CDNs suit large files you upload once. Turn on HTTPS at the edge, restrict who can reach the origin directly, and monitor hit ratio and error rates.`,
    },
  ],
};

export default {
  id: 'm06',
  title: 'Content Delivery Networks',
  level: 1,
  blurb: 'Edge caching around the world, hit ratios, cache headers and shipping new versions safely.',
  lessons: [cdnHow, cdnConfig],
  quiz: [
    { q: 'What happens on a CDN cache miss?', o: ['The user gets an error', 'The edge fetches the file from the origin, stores it, then serves it', 'The browser retries later', 'DNS changes'], a: 1, e: 'Misses go to the origin once; nearby users then get hits.' },
    { q: 'Best way to cache JavaScript bundles?', o: ['no-store', 'max-age=60 with the same name', 'Long max-age with a content hash in the file name', 'Purge after every request'], a: 2, e: 'A new build gets a new file name, so you can cache forever with no staleness.' },
    { q: 'For which user does a US-hosted site gain the least latency from a CDN?', o: ['A user in Hanoi', 'A user in Berlin', 'A user next to the origin in the US', 'All gain equally'], a: 2, e: 'The CDN shortens the distance; a user already near the origin saves little latency (but origin load still drops).' },
    { q: 'Which is a poor fit for long CDN caching?', o: ['Product images', 'Fonts', 'A personalised account page', 'Video segments'], a: 2, e: 'Personalised content differs per user; caching it widely risks showing one user another’s data.' },
  ],
};
