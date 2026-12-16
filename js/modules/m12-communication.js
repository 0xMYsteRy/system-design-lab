import { num, ms, pct, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const API_VI = {
  rest: 'Resource và verb HTTP. Phổ biến, cache được, dễ debug. Có thể lấy thừa (trường không cần) hoặc lấy thiếu (nhiều lời gọi cho một màn hình).',
  graphql: 'Một endpoint; client hỏi đúng các trường cần. Tuyệt cho nhiều loại frontend. Khó cache hơn, và cần giới hạn truy vấn tốn kém.',
  grpc: 'Hợp đồng nhị phân có kiểu trên HTTP/2, hỗ trợ streaming. Nhanh và gọn cho lời gọi giữa các service. Trình duyệt không hỗ trợ sẵn.',
};
const API = {
  rest: { name: 'REST + JSON', calls: 3, kb: 48, note: 'Resources and HTTP verbs. Universal, cacheable, easy to debug. Can over-fetch (fields you don’t need) or under-fetch (several calls per screen).' },
  graphql: { name: 'GraphQL', calls: 1, kb: 6, note: 'One endpoint; the client asks for exactly the fields it needs. Great for varied frontends. Harder to cache, and needs limits against expensive queries.' },
  grpc: { name: 'gRPC (Protobuf)', calls: 3, kb: 9, note: 'Binary, typed contracts over HTTP/2 with streaming. Fast and compact for service-to-service calls. Not browser-native.' },
};
const apis = {
  id: 'api-styles',
  title: 'REST, gRPC & GraphQL',
  mins: 9,
  summary: 'Three ways for clients and services to talk, plus the API design habits that matter at scale.',
  learn: ['REST resources and verbs', 'GraphQL: ask for exactly what you need', 'gRPC for service-to-service', 'Pagination, versioning and idempotency keys'],
  metrics: [{ id: 'style', label: 'Style' }, { id: 'calls', label: 'Calls for profile screen' }, { id: 'kb', label: 'Bytes transferred' }],
  nodes: {
    app: { t: 'phone', x: 11, y: 50, label: 'Profile screen', sub: 'name · avatar · posts' },
    api: { t: 'gateway', x: 42, y: 50, label: 'API' },
    u: { t: 'service', x: 78, y: 18, label: 'Users' }, p: { t: 'service', x: 78, y: 50, label: 'Posts' }, f: { t: 'service', x: 78, y: 82, label: 'Followers' },
  },
  steps: [
    {
      title: 'Lab: one screen, three styles', tag: 'Lab', show: ['app', 'api', 'u', 'p', 'f'],
      lab: {
        title: 'API style',
        controls: [{ id: 's', type: 'select', label: 'Style', options: Object.entries(API).map(([k, v]) => [k, v.name]), value: 'rest' }],
        run(v) {
          const A = API[v.s];
          return {
            flows: [['app', 'api', 'req', { rate: A.calls * 0.6 }], ['api', 'app', 'res', { rate: A.calls * 0.6, size: v.s === 'rest' ? 7 : 4.5 }], ['api', 'u', 'req', { rate: 0.6 }], ['api', 'p', 'req', { rate: 0.6 }], ['api', 'f', 'req', { rate: 0.6 }]],
            set: { api: { sub: v.s === 'graphql' ? 'POST /graphql' : v.s === 'grpc' ? 'UserService.Get' : 'GET /users/7 …' } },
            m: { style: A.name, calls: [String(A.calls), A.calls > 1 ? 'warn' : 'good'], kb: [A.kb + ' KB', grade(A.kb, 15, 40)] },
            out: tx(A.note, API_VI[v.s]),
          };
        },
      },
      text: `A profile screen needs a name, an avatar and three recent posts. With **REST** that may be three calls returning full objects. **GraphQL** fetches exactly those fields in one round trip. **gRPC** sends compact binary messages, ideal between services.

Most companies use REST for public APIs, gRPC internally, and sometimes GraphQL for rich frontends.`,
    },
    {
      title: 'API design habits', tag: 'Practice', lab: null, flows: [['app', 'api', 'req'], ['api', 'app', 'res']],
      notes: [{ x: 2, y: 4, title: 'Habits that scale', text: 'cursor pagination: ?after=eyJpZCI6OTl9\nversioning: /v2/orders or a header\nidempotency key on POST /payments\nconsistent errors: {code, message}\nrate limits + 429 responses', w: 390 }],
      m: { style: 'Any', calls: '—', kb: '—' },
      text: `**Cursor pagination** stays fast and correct as data changes (offset pagination gets slow and skips rows). **Versioning** lets you change contracts without breaking old mobile apps that never update.

**Idempotency keys**: the client sends a unique key with "create payment"; if it retries after a timeout, the server recognises the key and doesn't charge twice.`,
      key: 'Any request that can be retried must be safe to repeat. Design writes to be idempotent.',
    },
  ],
};

const queues = {
  id: 'message-queues',
  title: 'Message Queues',
  mins: 9,
  summary: 'Put slow work in a queue, let workers drain it, and absorb spikes without dropping requests.',
  learn: ['Producers, queues and consumers', 'Decoupling and load levelling', 'Backlog when consumers fall behind', 'Scaling consumers'],
  metrics: [{ id: 'in', label: 'Jobs in / s' }, { id: 'out', label: 'Jobs done / s' }, { id: 'backlog', label: 'Backlog after 10 min' }, { id: 'wait', label: 'Wait time' }],
  nodes: {
    api: { t: 'server', x: 10, y: 50, label: 'API', sub: '“send receipt email”' },
    q: { t: 'queue', x: 40, y: 50, label: 'Queue' },
    w1: { t: 'worker', x: 74, y: 14, label: 'Worker 1' }, w2: { t: 'worker', x: 74, y: 38, label: 'Worker 2' }, w3: { t: 'worker', x: 74, y: 62, label: 'Worker 3' }, w4: { t: 'worker', x: 74, y: 86, label: 'Worker 4' },
    mail: { t: 'mail', x: 90, y: 50, label: 'Email provider' },
  },
  steps: [
    {
      title: 'Doing slow work inline', tag: 'Problem', show: ['api', 'mail'],
      flows: [['api', 'mail', 'req', { rate: 1 }], ['mail', 'api', 'res', { rate: 1, edge: { label: '1.5 s' } }]],
      m: { in: '—', out: '—', backlog: '—', wait: ['User waits 1.5 s', 'bad'] },
      text: `After checkout, the API sends a receipt email, resizes images and notifies the warehouse, all before responding. The user waits for all of it, and if the email provider is down, checkout fails.`,
    },
    {
      title: 'Put it in a queue', tag: 'Concept', show: ['api', 'q', 'w1', 'w2'],
      flows: [['api', 'q', 'async', { rate: 1.2 }], ['q', 'w1', 'async', { rate: 0.6 }], ['q', 'w2', 'async', { rate: 0.6 }]],
      m: { wait: ['User waits 5 ms', 'good'] },
      text: `The API drops a message ("send receipt for order 812") into a **queue** and responds immediately. **Workers** pull messages and do the work at their own pace.

The producer and consumer are **decoupled**: either can be slow, restarted or scaled independently, and a provider outage just makes messages wait.`,
    },
    {
      title: 'Lab: keep up with the load', tag: 'Lab',
      lab: {
        title: 'Throughput',
        controls: [
          { id: 'in', label: 'Jobs arriving', min: 10, max: 400, step: 10, value: 120, fmt: (v) => v + ' /s' },
          { id: 'w', label: 'Workers', min: 1, max: 4, step: 1, value: 2 },
          { id: 'rate', label: 'Each worker handles', min: 10, max: 100, step: 5, value: 50, fmt: (v) => v + ' /s' },
        ],
        run(v) {
          const cap = v.w * v.rate;
          const growth = v.in - cap;
          const backlog = Math.max(0, growth * 600);
          const wait = backlog > 0 ? backlog / cap : 0;
          const ws = ['w1', 'w2', 'w3', 'w4'].slice(0, v.w);
          return {
            show: ['api', 'q', ...ws],
            flows: [['api', 'q', 'async', { rate: v.in / 80 }], ...ws.map((w) => ['q', w, 'async', { rate: Math.min(v.in, cap) / 80 / v.w }])],
            set: { q: { badge: backlog ? num(backlog) + ' waiting' : 'empty', badgeCls: backlog ? 'bad' : 'ok', bar: Math.min(1, backlog / 100000) } },
            state: { q: backlog ? 'bad' : undefined },
            m: { in: v.in + ' /s', out: Math.min(v.in, cap) + ' /s', backlog: [num(backlog), backlog ? 'bad' : 'good'], wait: [ms(wait * 1000), grade(wait, 5, 60)] },
            out: growth > 0 ? tx(`Consumers are <b>${growth}/s</b> short. The backlog grows forever until you add workers. Autoscale workers on queue depth.`, `Consumer thiếu <b>${growth}/s</b>. Tồn đọng tăng mãi cho tới khi bạn thêm worker. Hãy autoscale worker theo độ sâu queue.`) : tx(`Spare capacity: ${-growth}/s. A burst will build a backlog that drains afterwards: that is <b>load levelling</b>.`, `Năng lực dư: ${-growth}/s. Một đợt dồn sẽ tạo tồn đọng rồi cạn dần sau đó: đó là <b>san tải</b>.`),
          };
        },
      },
      text: `Push arrivals above what the workers can handle and the backlog grows without limit. Add workers until it drains.

A queue doesn't create capacity; it **smooths** bursts so you can size for the average instead of the peak. Watch **queue depth** and the age of the oldest message, and scale workers on them.`,
      key: 'Queues turn "the system is overloaded" into "the work is a bit delayed". Make sure consumers can catch up.',
    },
  ],
};

const DG_VI = {
  most: 'Xác nhận trước khi xử lý. Nhanh; sập là mất message. Ổn cho metric hoặc log.',
  least: 'Xác nhận sau khi xử lý. Không mất gì, nhưng sập sau khi đã làm việc thì message được giao lại. Mặc định phổ biến: làm consumer idempotent.',
  exact: 'Giao at-least-once + xử lý idempotent hoặc transaction (Kafka transaction, lọc trùng theo message ID). Giao đúng một lần thực sự qua mạng là bất khả thi.',
};
const DG = {
  most: { name: 'At-most-once', dup: ['0', 'good'], lost: ['Yes on crash', 'bad'], note: 'Acknowledge before processing. Fast; a crash loses the message. OK for metrics or logs.' },
  least: { name: 'At-least-once', dup: ['Possible', 'warn'], lost: ['No', 'good'], note: 'Acknowledge after processing. Nothing is lost, but a crash after doing the work redelivers it. The common default: make consumers idempotent.' },
  exact: { name: 'Exactly-once (effectively)', dup: ['0 effects', 'good'], lost: ['No', 'good'], note: 'At-least-once delivery + idempotent processing or transactions (Kafka transactions, dedupe by message ID). True exactly-once delivery over a network is impossible.' },
};
const pubsub = {
  id: 'pubsub-delivery',
  title: 'Pub/Sub, Delivery Guarantees & DLQs',
  mins: 9,
  summary: 'One event to many subscribers, what “at-least-once” really means, and where poison messages go.',
  learn: ['Point-to-point vs publish-subscribe', 'At-most / at-least / exactly-once', 'Idempotent consumers', 'Dead letter queues; Kafka vs RabbitMQ vs SQS'],
  metrics: [{ id: 'g', label: 'Guarantee' }, { id: 'dup', label: 'Duplicates' }, { id: 'lost', label: 'Lost on crash' }],
  nodes: {
    p: { t: 'service', x: 10, y: 50, label: 'Order service' },
    t: { t: 'stream', x: 38, y: 50, label: 'Topic: orders' },
    c1: { t: 'mail', x: 72, y: 16, label: 'Email' }, c2: { t: 'service', x: 72, y: 50, label: 'Inventory' }, c3: { t: 'chart', x: 72, y: 84, label: 'Analytics' },
    dlq: { t: 'queue', x: 89, y: 50, label: 'Dead letter queue' },
  },
  steps: [
    {
      title: 'Queue vs topic', tag: 'Concept', show: ['p', 't', 'c1', 'c2', 'c3'],
      flows: [['p', 't', 'async'], ['t', 'c1', 'async'], ['t', 'c2', 'async'], ['t', 'c3', 'async']],
      m: { g: '—', dup: '—', lost: '—' },
      text: `In a **queue** (point-to-point), each message goes to **one** consumer: good for sharing work. In **publish-subscribe**, each message goes to **every** subscriber group: good for broadcasting events.

Here one OrderPlaced event reaches email, inventory and analytics, each processing at its own speed. There is also **request-reply** over queues, for async RPC.`,
    },
    {
      title: 'Lab: crash a consumer', tag: 'Lab', show: ['p', 't', 'c2'],
      lab: {
        title: 'Delivery',
        controls: [{ id: 'g', type: 'select', label: 'Guarantee', options: Object.entries(DG).map(([k, v]) => [k, v.name]), value: 'least' }, { id: 'crash', type: 'toggle', label: 'Inventory crashes mid-processing', value: true }],
        run(v) {
          const D = DG[v.g];
          return {
            state: { c2: v.crash ? 'hot' : undefined },
            set: { c2: { badge: v.crash ? (v.g === 'most' ? 'message lost' : v.g === 'least' ? 'processed twice' : 'deduped ✓') : null, badgeCls: v.g === 'most' ? 'bad' : v.g === 'least' ? 'warn' : 'ok' } },
            flows: [['p', 't', 'async'], ['t', 'c2', 'async', { rate: v.crash && v.g !== 'most' ? 1.6 : 1 }], ['c2', 't', 'ctrl', { rate: 0.5, edge: { label: 'ack' } }]],
            m: { g: D.name, dup: v.crash ? D.dup : ['0', 'good'], lost: D.lost },
            out: tx(D.note, DG_VI[v.g]),
          };
        },
      },
      text: `Crash the consumer under each guarantee. At-most-once loses the message. At-least-once redelivers it, so stock is decremented twice unless the consumer is **idempotent** (e.g. it records processed message IDs).

"Exactly-once" in practice means at-least-once delivery plus idempotent or transactional processing.`,
      key: 'Assume every message can arrive twice and out of order. Design consumers so that is harmless.',
    },
    {
      title: 'Poison messages & DLQs', tag: 'Practice', lab: null, show: ['p', 't', 'c1', 'c2', 'c3', 'dlq'], state: { c2: 'bad' },
      set: { c2: { badge: 'crash loop', badgeCls: 'bad' } },
      flows: [['t', 'c2', 'fail', { rate: 1.2 }], ['t', 'dlq', 'async', { rate: 0.3, noEdge: false, edge: { label: 'after 5 tries' } }], ['t', 'c1', 'async'], ['t', 'c3', 'async']],
      m: { g: 'At-least-once', dup: '—', lost: 'No' },
      text: `A malformed message makes the consumer crash, get redelivered, crash again… blocking everything behind it. After N failed attempts, move it to a **dead letter queue** for humans to inspect, and let the rest flow.

Also set message **TTLs**, monitor lag, and **partition** topics (by order ID, say) to scale consumers while keeping per-key order.`,
    },
    {
      title: 'Kafka, RabbitMQ, SQS', tag: 'Tools', state: {}, set: { c2: { badge: null } },
      flows: [['p', 't', 'async'], ['t', 'c1', 'async'], ['t', 'c2', 'async'], ['t', 'c3', 'async']],
      notes: [{ x: 2, y: 4, title: 'Which one?', text: 'Kafka     durable log, replay, huge throughput,\n          ordered per partition\nRabbitMQ  flexible routing, classic queues\nSQS/SNS   fully managed, simple, scales itself\nPub/Sub, Service Bus: cloud equivalents', w: 420 }],
      text: `**Kafka** keeps messages in a durable, replayable log: consumers track their own position, so you can re-read history. **RabbitMQ** is a traditional broker with rich routing. **SQS/SNS** are managed queues and topics that need no operations.

Pick by need: replay and streaming → Kafka; routing → RabbitMQ; simplicity on AWS → SQS/SNS.`,
    },
  ],
};

const RT_VI = {
  poll: 'Hỏi mỗi vài giây. Đơn giản, nhưng phí request và cập nhật tới muộn.',
  long: 'Server giữ request mở tới khi có tin mới, rồi client hỏi lại. Gần real-time trên HTTP thường.',
  sse: 'Một phản hồi HTTP dài stream sự kiện từ server về client. Đơn giản, tự kết nối lại. Chỉ một chiều.',
  ws: 'Kết nối hai chiều lâu dài. Tốt nhất cho chat, game, cộng tác. Cần load balancing và mở rộng có nhận biết kết nối.',
};
const RT = {
  poll: { name: 'Short polling', req: 120, lat: 2500, conn: 'none held', note: 'Ask every few seconds. Simple, but wastes requests and updates arrive late.' },
  long: { name: 'Long polling', req: 6, lat: 80, conn: '1 per user (held)', note: 'The server holds the request open until there is news, then the client asks again. Near real-time over plain HTTP.' },
  sse: { name: 'Server-Sent Events', req: 1, lat: 40, conn: '1 per user (stream)', note: 'One long HTTP response that streams events server→client. Simple, auto-reconnects. One direction only.' },
  ws: { name: 'WebSockets', req: 1, lat: 30, conn: '1 per user (two-way)', note: 'A persistent two-way connection. Best for chat, games, collaboration. Needs connection-aware load balancing and scaling.' },
};
const realtime = {
  id: 'realtime-updates',
  title: 'Real-time: Polling, SSE & WebSockets',
  mins: 8,
  summary: 'Push vs pull, and four ways to get news to a screen the moment it happens.',
  learn: ['Push vs pull models', 'Short and long polling', 'Server-Sent Events', 'WebSockets and their scaling cost'],
  metrics: [{ id: 'tech', label: 'Technique' }, { id: 'req', label: 'Requests / user / min' }, { id: 'lat', label: 'Update delay' }, { id: 'conn', label: 'Server connections' }],
  nodes: {
    c: { t: 'phone', x: 12, y: 50, label: 'Chat client' },
    s: { t: 'server', x: 52, y: 50, label: 'Server' },
    other: { t: 'user', x: 88, y: 50, label: 'Friend sends “hi”' },
  },
  steps: [
    {
      title: 'Pull vs push', tag: 'Concept', show: ['c', 's', 'other'],
      flows: [['c', 's', 'req', { rate: 2 }], ['s', 'c', 'res', { rate: 2 }], ['other', 's', 'write', { rate: 0.3 }]],
      m: { tech: 'Pull', req: '120', lat: ['~2.5 s', 'warn'], conn: '—' },
      text: `In the **pull** model, the client asks for updates. In the **push** model, the server sends them when they happen. HTTP was designed for pull, so real-time features need tricks or a different protocol.`,
    },
    {
      title: 'Lab: four techniques', tag: 'Lab',
      lab: {
        title: 'Technique',
        controls: [{ id: 't', type: 'select', label: 'How the client gets messages', options: Object.entries(RT).map(([k, v]) => [k, v.name]), value: 'poll' }, { id: 'users', label: 'Online users', min: 1, max: 1000, step: 1, value: 100, fmt: (v) => num(v * 1000) }],
        run(v) {
          const R = RT[v.t];
          const f = v.t === 'poll' ? [['c', 's', 'req', { rate: 2 }], ['s', 'c', 'res', { rate: 2 }]] : v.t === 'long' ? [['c', 's', 'req', { rate: 0.3 }], ['s', 'c', 'res', { rate: 0.3 }]] : v.t === 'sse' ? [['s', 'c', 'res', { rate: 0.6 }]] : [['s', 'c', 'res', { rate: 0.6 }], ['c', 's', 'req', { rate: 0.5 }]];
          f.push(['other', 's', 'write', { rate: 0.3 }]);
          const users = v.users * 1000;
          return {
            flows: f, edges: [['c', 's', { label: v.t === 'ws' ? 'ws:// open' : v.t === 'sse' ? 'event stream' : '' }]],
            m: { tech: R.name, req: [String(R.req), grade(R.req, 10, 60)], lat: [ms(R.lat), grade(R.lat, 200, 1000)], conn: R.conn },
            out: table([[tx('Requests per second (all users)', 'Request mỗi giây (mọi người dùng)'), num(users * R.req / 60)], [tx('Open connections', 'Kết nối đang mở'), R.req <= 6 ? num(users) : '~0']]) + tx(R.note, RT_VI[v.t]),
          };
        },
      },
      text: `Compare requests per minute and update delay. Short polling floods the server with mostly empty answers. Long polling, SSE and WebSockets deliver within milliseconds but keep a connection open per user.

At 1 million online users that's 1 million open connections: you need servers tuned for many idle connections, and a way to know which server holds each user (see the chat case study).`,
      key: 'Use SSE for one-way feeds (notifications, live scores), WebSockets for two-way interaction (chat, games), polling only when updates are rare.',
    },
  ],
};

export default {
  id: 'm12',
  title: 'Communication',
  level: 2,
  blurb: 'API styles, message queues, pub/sub and delivery guarantees, and real-time protocols.',
  lessons: [apis, queues, pubsub, realtime],
  quiz: [
    { q: 'A mobile screen needs fields from three services in one round trip with no extra data. Best fit?', o: ['REST', 'GraphQL', 'Short polling', 'FTP'], a: 1, e: 'GraphQL lets the client ask for exactly the fields it needs in one request.' },
    { q: 'Jobs arrive at 300/s; 4 workers each handle 50/s. What happens?', o: ['The backlog stays flat', 'The backlog grows by 100 jobs every second', 'Jobs are dropped', 'Workers speed up'], a: 1, e: 'Capacity 200/s vs 300/s arrivals: 100/s more than can be processed, forever.' },
    { q: 'With at-least-once delivery, what must consumers be?', o: ['Fast', 'Idempotent', 'Stateless', 'Written in Go'], a: 1, e: 'Messages can be delivered twice; processing twice must have the same effect as once.' },
    { q: 'Where should a message that keeps crashing consumers go?', o: ['Delete it silently', 'Retry forever', 'A dead letter queue after N attempts', 'The cache'], a: 2, e: 'A DLQ unblocks the queue and keeps the message for inspection.' },
    { q: 'Live sports scores pushed one way to millions of browsers. Simplest good option?', o: ['WebSockets', 'Server-Sent Events', 'Short polling every 100 ms', 'gRPC'], a: 1, e: 'SSE is simple one-way streaming over HTTP with built-in reconnection.' },
  ],
};
