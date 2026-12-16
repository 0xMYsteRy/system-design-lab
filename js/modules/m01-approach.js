import { ms, num, pct, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const requestTravels = {
  id: 'request-travels',
  title: 'How a Request Travels',
  mins: 7,
  summary: 'From typing a URL to seeing a page: every hop, and where the milliseconds go.',
  learn: ['What DNS, TCP, TLS and HTTP each do', 'Why round trips dominate latency', 'How caching DNS and reusing connections saves time'],
  metrics: [
    { id: 'dns', label: 'DNS lookup' },
    { id: 'conn', label: 'TCP + TLS setup' },
    { id: 'srv', label: 'Server work' },
    { id: 'total', label: 'Total time' },
  ],
  legend: { ctrl: 'handshake' },
  nodes: {
    b: { t: 'browser', x: 12, y: 55, label: 'Your browser', sub: 'shop.example.com' },
    dns: { t: 'dns', x: 45, y: 16, label: 'DNS resolver', sub: 'name → IP' },
    srv: { t: 'server', x: 62, y: 62, label: 'Web server', sub: '93.184.216.34' },
    db: { t: 'db', x: 88, y: 62, label: 'Database' },
  },
  steps: [
    {
      title: 'You press Enter', tag: 'Setup', show: ['b'], flows: [],
      notes: [{ x: 26, y: 40, title: 'The question', text: 'Browser knows a name:\n  shop.example.com\nComputers route by IP address.\nFirst: find the address.' }],
      text: `You type **shop.example.com** and press Enter. Before a single byte of the page arrives, your browser must find the server, open a connection, secure it, ask for the page and wait while the server does its work.

Each of those is a separate trip across the network. Let's watch them one by one.`,
      key: 'Most of the time in a web request is spent **waiting for the network**, not computing.',
    },
    {
      title: 'DNS: name to address', tag: 'Hop 1', add: ['dns'], notes: [{ x: 3, y: 74, title: 'DNS answer', text: 'shop.example.com\n  → 93.184.216.34  (TTL 300s)' }],
      flows: [['b', 'dns', 'req', { rate: 0.9 }], ['dns', 'b', 'res', { rate: 0.9 }]],
      m: { dns: '20 ms' },
      text: `The browser asks a **DNS resolver**: "what is the IP address for shop.example.com?" The resolver may ask other DNS servers (root, .com, the domain's own) and then caches the answer for its **TTL**.

On a cold lookup this can take tens of milliseconds. When the answer is cached on your machine, it takes no time at all.`,
      key: 'DNS is a giant, cached, distributed phone book. The TTL decides how long a stale answer may live.',
    },
    {
      title: 'TCP: open a connection', tag: 'Hop 2', add: ['srv'], notes: [{ x: 22, y: 82, text: 'SYN → SYN-ACK → ACK   (1 round trip)', w: 330 }],
      flows: [['b', 'srv', 'ctrl', { rate: 1.1 }], ['srv', 'b', 'ctrl', { rate: 1.1 }]],
      m: { conn: '30 ms' },
      text: `With the address in hand, the browser opens a **TCP connection**: a three-way handshake (SYN, SYN-ACK, ACK). It costs one full **round trip** (RTT) before any data can be sent.

If the server is far away, say 150 ms RTT across an ocean, this alone is 150 ms.`,
    },
    {
      title: 'TLS: make it private', tag: 'Hop 3', notes: [{ x: 22, y: 82, text: 'TLS 1.3: keys agreed in 1 more round trip', w: 360 }],
      m: { conn: '60 ms' },
      text: `For HTTPS, the two sides then run a **TLS handshake**: agree on keys and check the server's certificate. TLS 1.3 needs one extra round trip (older TLS needed two).

Now the connection is encrypted and the browser can finally send its request.`,
      key: 'Before the first byte of HTTP, a new HTTPS connection already costs **about 2 round trips**.',
    },
    {
      title: 'HTTP: ask and wait', tag: 'Hop 4', add: ['db'], notes: [],
      flows: [['b', 'srv', 'req'], ['srv', 'db', 'read'], ['db', 'srv', 'res'], ['srv', 'b', 'res']],
      m: { srv: '45 ms', total: '155 ms' },
      text: `The browser sends **GET /**. The web server runs code, queries a **database**, builds the HTML and sends it back. That is one more round trip plus the server's own work.

Then the browser parses the HTML and finds more files (CSS, JS, images), and repeats much of this for each, often over the same connection.`,
    },
    {
      title: 'Lab: where does the time go?', tag: 'Lab', lab: {
        title: 'Change the network',
        controls: [
          { id: 'rtt', label: 'Round-trip time (distance)', min: 5, max: 300, step: 5, value: 30, fmt: (v) => v + ' ms' },
          { id: 'srv', label: 'Server work', min: 5, max: 500, step: 5, value: 45, fmt: (v) => v + ' ms' },
          { id: 'dnsCached', type: 'toggle', label: 'DNS answer already cached', value: false },
          { id: 'reuse', type: 'toggle', label: 'Reuse an open connection (keep-alive)', value: false },
        ],
        run(v) {
          const dns = v.dnsCached ? 0 : Math.round(v.rtt * 0.7 + 4);
          const conn = v.reuse ? 0 : v.rtt * 2;
          const total = dns + conn + v.rtt + v.srv;
          const trips = (v.dnsCached ? 0 : 1) + (v.reuse ? 0 : 2) + 1;
          return {
            m: { dns: ms(dns), conn: ms(conn), srv: ms(v.srv), total: [ms(total), grade(total, 300, 800)] },
            state: { dns: v.dnsCached ? 'dim' : undefined },
            out: table([[tx('Network round trips', 'Số round trip mạng'), trips], [tx('Time on the wire', 'Thời gian trên đường truyền'), ms(dns + conn + v.rtt)], [tx('Share spent waiting on network', 'Phần thời gian chờ mạng'), pct((dns + conn + v.rtt) / total)]]),
          };
        },
      },
      text: `Drag the **round-trip time** up to 150 ms (a user on another continent) and watch the total. Then turn on **DNS cached** and **reuse connection**.

Notice how often the network, not the server, is the biggest slice.`,
      key: 'To make things fast for far-away users: **fewer round trips** (keep-alive, HTTP/2 and 3) and **shorter round trips** (a CDN close to them).',
    },
  ],
};

const latency = {
  id: 'latency-throughput',
  title: 'Latency, Throughput & Percentiles',
  mins: 8,
  summary: 'How fast one request is versus how many you can handle, and why busy servers get slow suddenly.',
  learn: ['Latency vs throughput', 'Why p99 matters more than the average', 'How utilization makes queues explode', "Little's Law"],
  metrics: [
    { id: 'tput', label: 'Throughput' },
    { id: 'util', label: 'Utilization' },
    { id: 'p50', label: 'p50 latency' },
    { id: 'p99', label: 'p99 latency' },
  ],
  nodes: {
    u: { t: 'users', x: 12, y: 50, label: 'Users' },
    q: { t: 'queue', x: 42, y: 50, label: 'Waiting line', sub: 'requests queue up' },
    s: { t: 'server', x: 74, y: 50, label: 'Server', sub: '20 ms per request' },
  },
  steps: [
    {
      title: 'Two different speeds', tag: 'Concept', show: ['u', 's'], flows: [['u', 's', 'req', { rate: 1.2 }], ['s', 'u', 'res', { rate: 1.2 }]],
      m: { tput: '50 req/s', util: '25%', p50: '20 ms', p99: '35 ms' },
      notes: [{ x: 30, y: 72, text: 'Latency    = time for ONE request\nThroughput = requests finished per second', w: 360 }],
      text: `**Latency** is how long one request takes. **Throughput** is how many requests the system finishes per second.

A highway is a good picture: latency is the travel time for one car, throughput is cars per hour. Adding lanes raises throughput without making any single car faster.`,
    },
    {
      title: 'Averages hide the pain', tag: 'Concept',
      notes: [{ x: 30, y: 68, title: '1,000 requests sorted by time', text: 'p50 (median)  20 ms   half are faster\np90            30 ms\np99           150 ms   1 in 100 is slower\naverage        26 ms   looks fine!', w: 380 }],
      m: { p99: ['150 ms', 'warn'] },
      text: `Sort all request times and read off positions: **p50** is the middle, **p99** is the time that 99% of requests beat.

The average can look healthy while 1 in 100 users waits seconds. A page that makes 50 backend calls will hit the slow p99 on **most** page loads.`,
      key: 'Set goals on percentiles: "p99 under 200 ms", not "average under 50 ms".',
    },
    {
      title: 'Queues: where waiting comes from', tag: 'Concept', add: ['q'],
      flows: [['u', 'q', 'req', { rate: 2.4 }], ['q', 's', 'req', { rate: 2.2 }], ['s', 'u', 'res', { rate: 2.2, noEdge: true }]],
      state: { q: 'hot' }, notes: [],
      text: `A server can only work on so much at once. When requests arrive faster than it can finish them, they wait in a **queue**. Time in the queue is added to latency.

The key number is **utilization**: how much of the time the server is busy. At 50% it rarely makes anyone wait. At 95% almost everyone waits.`,
    },
    {
      title: 'Lab: push the load', tag: 'Lab', lab: {
        title: 'Load a 20 ms server',
        controls: [
          { id: 'rate', label: 'Incoming requests', min: 5, max: 49, step: 1, value: 25, fmt: (v) => v + ' req/s' },
          { id: 'servers', label: 'Servers', min: 1, max: 4, step: 1, value: 1 },
        ],
        run(v) {
          const cap = 50 * v.servers; // 20ms service → 50 rps each
          const rho = Math.min(0.995, v.rate / cap);
          const mean = 20 / (1 - rho);
          const p50 = mean * Math.LN2, p99 = mean * Math.log(100);
          return {
            m: { tput: v.rate + ' req/s', util: [pct(rho), grade(rho, 0.7, 0.9)], p50: ms(Math.max(14, p50)), p99: [ms(p99), grade(p99, 200, 500)] },
            state: { q: rho > 0.85 ? 'bad' : rho > 0.65 ? 'hot' : undefined, s: rho > 0.85 ? 'hot' : undefined },
            set: { s: { label: v.servers > 1 ? `${v.servers} servers` : 'Server', bar: rho, sub: `capacity ${cap} req/s` }, q: { sub: `~${num(v.rate * mean / 1000, 1)} waiting / in service` } },
            flows: [['u', 'q', 'req', { rate: v.rate / 10 }], ['q', 's', 'req', { rate: v.rate / 10 }], ['s', 'u', 'res', { rate: v.rate / 10, noEdge: true }]],
            out: tx(`<div>Each server finishes 50 req/s. Watch p99 as utilization passes <b>80%</b>: it doesn't grow in a straight line, it shoots up.</div>`, `<div>Mỗi server xử lý xong 50 req/s. Theo dõi p99 khi mức sử dụng vượt <b>80%</b>: nó không tăng theo đường thẳng mà vọt lên.</div>`),
          };
        },
      },
      text: `Slide the load from 25 to 45 requests per second on one server. Utilization goes from 50% to 90%, but p99 goes up roughly **five times**.

Then add a second server and watch latency fall back, even at the same load.`,
      key: 'Plan to run servers at **50–70% utilization**. The last 20% of capacity costs a huge amount of latency.',
    },
    {
      title: "Little's Law", tag: 'Rule of thumb', lab: null, state: {},
      notes: [{ x: 24, y: 70, title: "Little's Law", text: 'in-flight = arrival rate × time in system\n   L    =      λ       ×      W\n2,000 req/s × 0.1 s = 200 requests in flight', w: 420 }],
      text: `One simple formula connects all of this: the number of requests **in flight** equals the arrival rate times how long each one takes.

At 2,000 requests per second and 100 ms each, there are 200 requests in progress at any moment. That tells you how many threads, connections or workers you need.`,
      key: 'If latency doubles, the number of in-flight requests doubles too. Slow dependencies quietly eat your connection pools.',
    },
  ],
};

const method = {
  id: 'design-method',
  title: 'The Design Method & Core Principles',
  mins: 9,
  summary: 'A repeatable path from a vague brief to a design, and three principles to check every diagram against.',
  learn: ['The 5-step design method', 'Functional vs non-functional requirements', 'No single point of failure', 'No bottleneck', 'Single responsibility'],
  metrics: [{ id: 'stage', label: 'Stage' }, { id: 'risk', label: 'Biggest risk' }],
  nodes: {
    c: { t: 'phone', x: 10, y: 50, label: 'Clients' },
    lb: { t: 'lb', x: 32, y: 50, label: 'Load balancer' },
    a1: { t: 'server', x: 56, y: 30, label: 'App server' },
    a2: { t: 'server', x: 56, y: 70, label: 'App server 2' },
    db: { t: 'db', x: 86, y: 50, label: 'Database' },
    up: { t: 'service', x: 56, y: 30, label: 'Upload service' },
    rd: { t: 'service', x: 56, y: 70, label: 'Read service' },
    st: { t: 'storage', x: 86, y: 22, label: 'Object store' },
    rep: { t: 'db', x: 86, y: 80, label: 'Read replica' },
  },
  steps: [
    {
      title: '1. Requirements', tag: 'Step 1', show: [], m: { stage: 'Requirements', risk: 'Building the wrong thing' },
      notes: [
        { x: 6, y: 12, title: 'Functional: what it does', text: '- upload a photo\n- see photos from friends\n- like a photo', w: 300 },
        { x: 52, y: 12, title: 'Non-functional: how well', text: '- 10M daily users\n- feed loads < 300 ms\n- 99.9% available\n- photos never lost', w: 300 },
        { x: 6, y: 62, title: 'Out of scope (say it!)', text: 'video, ads, search', w: 300 },
      ],
      text: `Start by asking questions. **Functional requirements** are the features. **Non-functional requirements** are the qualities: scale, latency, availability, durability, cost.

Write down what is **out of scope** too. A design for "everything" is a design for nothing.`,
      key: 'The non-functional requirements decide the architecture. "10 users" and "10 million users" are different designs with the same features.',
    },
    {
      title: '2. Estimate', tag: 'Step 2', m: { stage: 'Estimation' },
      notes: [{ x: 18, y: 20, title: 'Napkin math', text: '10M users × 2 uploads/day = 20M/day\n20M / 86,400 s ≈ 230 uploads/s (peak ~700)\n20M × 2 MB = 40 TB of new photos per day\nreads ≈ 100× writes → ~25K reads/s', w: 460 }],
      text: `Turn the requirements into rough numbers: requests per second, storage per day, bandwidth. You only need the right **order of magnitude**.

These numbers tell you what matters. Here, 40 TB per day says storage is a big deal, and 100 reads per write says reads must be cheap.`,
    },
    {
      title: '3. API', tag: 'Step 3', m: { stage: 'API design' },
      notes: [{ x: 18, y: 20, title: 'API', text: 'POST /photos            → { photoId }\nGET  /feed?cursor=...   → [photos]\nPOST /photos/{id}/like\n\nauth: bearer token on every call', w: 440 }],
      text: `Define how clients talk to the system. A handful of endpoints, their inputs and outputs. This forces you to name the core actions and data.

Notice the feed uses a **cursor**, not page numbers. Small API decisions like this matter later at scale.`,
    },
    {
      title: '4. Data model', tag: 'Step 4', show: ['db'], m: { stage: 'Data model' },
      notes: [{ x: 10, y: 20, title: 'Tables', text: 'users   (id, name, ...)\nphotos  (id, owner_id, url, created_at)\nfollows (follower_id, followee_id)\nlikes   (photo_id, user_id)', w: 400 }],
      text: `Decide what you store and how it relates. Think about the **access patterns**: "photos by owner, newest first" means an index on (owner_id, created_at).

Big blobs like images don't belong in the database. Store a **URL** pointing to object storage.`,
    },
    {
      title: '5. High-level design', tag: 'Step 5', show: ['c', 'lb', 'a1', 'db'], notes: [], m: { stage: 'High-level design', risk: 'Single points of failure' },
      flows: [['c', 'lb', 'req', { rate: 1.6 }], ['lb', 'a1', 'req', { rate: 1.6 }], ['a1', 'db', 'read', { rate: 1.6 }], ['a1', 'c', 'res', { rate: 1.6, noEdge: true }]],
      text: `Draw the boxes: clients, a load balancer, app servers, a database. Walk one request through it end to end.

This is the first draft. Now we check it against three principles that every scalable system follows.`,
    },
    {
      title: 'Principle: no single point of failure', tag: 'Principle', state: { a1: 'down' },
      flows: [['c', 'lb', 'req', { rate: 1.6 }], ['lb', 'a1', 'fail', { rate: 1.6 }]],
      m: { risk: ['App server is a SPOF', 'bad'] },
      text: `If the only app server dies, everyone gets errors. Any part whose failure takes the whole system down is a **single point of failure (SPOF)**.

The fix is **redundancy**: run at least two of everything important, so one can fail while the other keeps serving.`,
    },
    {
      title: 'Add redundancy', tag: 'Fix', add: ['a2'], state: { a1: 'down', a2: 'ok' },
      flows: [['c', 'lb', 'req', { rate: 1.6 }], ['lb', 'a2', 'req', { rate: 1.6 }], ['a2', 'db', 'read', { rate: 1.6 }], ['lb', 'a1', 'fail', { rate: 0.3 }]],
      m: { risk: ['Database is a bottleneck', 'warn'] },
      text: `With two app servers behind the load balancer, one can crash and traffic flows to the other. Health checks stop sending traffic to the dead one.

But look at the database: every request still goes to the one database.`,
    },
    {
      title: 'Principle: no bottleneck', tag: 'Principle', state: { db: 'hot' }, set: { db: { badge: '95% CPU', badgeCls: 'bad' } },
      flows: [['c', 'lb', 'req', { rate: 3 }], ['lb', 'a1', 'req', { rate: 1.5 }], ['lb', 'a2', 'req', { rate: 1.5 }], ['a1', 'db', 'read', { rate: 1.5 }], ['a2', 'db', 'read', { rate: 1.5 }]],
      text: `As traffic grows, adding app servers stops helping because they all wait on the same database. The slowest shared part sets the ceiling for the whole system: a **bottleneck**.

Find the bottleneck, then add capacity there: caches, read replicas, sharding. We'll learn each in later modules.`,
    },
    {
      title: 'Principle: single responsibility', tag: 'Principle', show: ['c', 'lb', 'up', 'rd', 'st', 'db', 'rep'], state: {}, set: { db: { badge: null } },
      flows: [['c', 'lb', 'req', { rate: 2 }], ['lb', 'up', 'write', { rate: 0.5 }], ['up', 'st', 'write', { rate: 0.5 }], ['up', 'db', 'write', { rate: 0.5 }], ['lb', 'rd', 'req', { rate: 1.5 }], ['rd', 'rep', 'read', { rate: 1.5 }], ['db', 'rep', 'data', { rate: 0.5 }]],
      m: { stage: 'Scaled design', risk: ['Under control', 'good'] },
      text: `Each component should do **one job well**. Uploads are rare and heavy, reads are constant and light, so split them: an upload service writing to object storage, a read service using read replicas.

Now each part can scale, fail and be changed on its own.`,
      key: 'Requirements → estimates → API → data model → high-level design → find the SPOF and the bottleneck → scale. Repeat.',
    },
  ],
};

export default {
  id: 'm01',
  title: 'How to Approach a Design',
  level: 1,
  blurb: 'How a request really travels, latency and percentiles, and the method for any design question.',
  lessons: [requestTravels, latency, method],
  quiz: [
    { q: 'A new HTTPS connection to a server 100 ms away (RTT) needs roughly how long before the first HTTP response can start arriving?', o: ['About 100 ms', 'About 300 ms', 'About 10 ms', 'About 1 second'], a: 1, e: 'TCP handshake (1 RTT) + TLS 1.3 (1 RTT) + the HTTP request itself (1 RTT) ≈ 3 round trips ≈ 300 ms, before counting server work.' },
    { q: 'Your average latency is 40 ms but users complain the app feels slow. What should you look at first?', o: ['The median', 'The p99 latency', 'CPU temperature', 'The number of servers'], a: 1, e: 'Averages hide the slow tail. p99 tells you what 1 in 100 requests experiences, and pages that make many calls hit that tail on almost every load.' },
    { q: 'A server runs at 95% utilization. What happens to latency compared with 50%?', o: ['About the same', 'Slightly higher, maybe 10%', 'Many times higher, because queues build up', 'Lower, because caches are warm'], a: 2, e: 'Queueing delay grows like 1/(1 − utilization). Going from 50% to 95% makes the average wait about 10× longer.' },
    { q: 'Which is a non-functional requirement?', o: ['Users can like a photo', 'The feed loads in under 300 ms', 'Users can follow each other', 'Photos have captions'], a: 1, e: 'Non-functional requirements describe qualities: latency, availability, scale, durability. They shape the architecture most.' },
    { q: "By Little's Law, 1,000 req/s at 200 ms each means how many requests are in flight?", o: ['5', '200', '1,000', '200,000'], a: 1, e: 'L = λ × W = 1,000 × 0.2 s = 200 requests in flight at any moment.' },
  ],
};
