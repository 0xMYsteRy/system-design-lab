import { table } from '../util.js';
import { tx } from '../i18n.js';

const servers = {
  id: 'web-vs-app-server',
  title: 'Web Servers vs Application Servers',
  mins: 6,
  summary: 'NGINX in front for static files, TLS and proxying; your app behind it running business logic.',
  learn: ['What a web server does', 'What an application server does', 'Reverse proxying', 'The modern stack'],
  metrics: [{ id: 'who', label: 'Handled by' }, { id: 'what', label: 'Request type' }],
  nodes: {
    b: { t: 'browser', x: 10, y: 50, label: 'Browser' },
    ng: { t: 'server', x: 38, y: 50, label: 'Web server', sub: 'NGINX' },
    fs: { t: 'doc', x: 38, y: 86, label: 'Static files', sub: '/var/www' },
    app: { t: 'code', x: 68, y: 50, label: 'App server', sub: 'Node / Express' },
    db: { t: 'db', x: 90, y: 50, label: 'Database' },
  },
  steps: [
    {
      title: 'The web server', tag: 'Role 1', show: ['b', 'ng', 'fs'],
      flows: [['b', 'ng', 'req'], ['ng', 'fs', 'read'], ['ng', 'b', 'res']],
      m: { who: 'NGINX', what: 'GET /logo.png' },
      text: `A **web server** (NGINX, Apache, Caddy) speaks HTTP extremely efficiently. It serves static files, terminates TLS, compresses responses, enforces limits and handles tens of thousands of idle connections cheaply.

It does not know your business rules.`,
    },
    {
      title: 'The application server', tag: 'Role 2', add: ['app', 'db'],
      flows: [['b', 'ng', 'req'], ['ng', 'app', 'req', { edge: { label: 'proxy_pass' } }], ['app', 'db', 'read'], ['app', 'ng', 'res'], ['ng', 'b', 'res']],
      notes: [{ x: 50, y: 6, title: 'nginx.conf', text: 'location /static/ { root /var/www; }\nlocation /api/ {\n  proxy_pass http://app:3000;\n}', w: 340 }],
      m: { who: 'NGINX → Express', what: 'POST /api/orders' },
      text: `An **application server** runs your code: Express, Django, Spring Boot, Rails. It handles routing, authentication, business logic and database access, and returns JSON or HTML.

NGINX acts as a **reverse proxy**: it forwards dynamic requests to the app and serves static files itself.`,
      key: 'Web server = HTTP plumbing and static files. App server = your logic. Put the first in front of the second.',
    },
    {
      title: 'The modern version', tag: 'Today', notes: [],
      flows: [['b', 'ng', 'req'], ['ng', 'app', 'req'], ['app', 'db', 'read']],
      set: { ng: { label: 'Edge / ingress', sub: 'CDN, ALB, Envoy' }, fs: { label: 'Object store + CDN', sub: '' }, app: { label: 'App containers', sub: '×N' } },
      m: { who: 'Managed edge → containers', what: 'Any' },
      text: `Today the "web server" role is often split across a CDN (static files), a cloud load balancer or Kubernetes ingress (TLS, routing), and a sidecar proxy. App servers run as containers that can be added and removed freely.

The idea is the same: thin, fast HTTP layer in front, stateless app logic behind.`,
    },
  ],
};

const ARCH_VI = {
  mono: 'Một codebase, một lần deploy, một database. Xây nhanh, dễ debug và test. Hãy bắt đầu ở đây.',
  layer: 'Giao diện → nghiệp vụ → truy cập dữ liệu. Mỗi tầng chỉ gọi tầng ngay dưới. Giữ cho monolith ngăn nắp.',
  soa: 'Các service lớn nói chuyện qua enterprise service bus, thường dùng chung database. Tiền thân của microservice.',
  micro: 'Nhiều service nhỏ, mỗi cái sở hữu dữ liệu riêng và deploy độc lập. Mở rộng được đội ngũ; tốn kém nhiều về vận hành, quan sát và lỗi mạng.',
};
const ARCH = {
  mono: { name: 'Monolith', show: ['u', 'm', 'db'], flows: [['u', 'm', 'req'], ['m', 'db', 'read']], deploy: 'One unit', team: ['Great up to ~20 devs', 'good'], fail: ['Bug can take down all', 'warn'], note: 'One codebase, one deploy, one database. Fast to build, easy to debug and test. Start here.' },
  layer: { name: 'Layered', show: ['u', 'l1', 'l2', 'l3', 'db'], flows: [['u', 'l1', 'req'], ['l1', 'l2', 'req'], ['l2', 'l3', 'req'], ['l3', 'db', 'read']], deploy: 'One unit', team: 'Clear layers', fail: ['Still one process', 'warn'], note: 'Presentation → business → data access. Each layer only calls the one below. Keeps a monolith organised.' },
  soa: { name: 'Service-oriented (SOA)', show: ['u', 'esb', 'sa', 'sb', 'sc', 'db'], flows: [['u', 'esb', 'req'], ['esb', 'sa', 'req'], ['esb', 'sb', 'req'], ['esb', 'sc', 'req'], ['sa', 'db', 'read'], ['sb', 'db', 'read']], deploy: 'Per service', team: 'Shared bus & DB', fail: ['Bus is critical', 'warn'], note: 'Coarse services talk through an enterprise service bus, often sharing a database. The predecessor of microservices.' },
  micro: { name: 'Microservices', show: ['u', 'gw', 'ms1', 'ms2', 'ms3', 'd1', 'd2', 'd3'], flows: [['u', 'gw', 'req'], ['gw', 'ms1', 'req'], ['gw', 'ms2', 'req'], ['gw', 'ms3', 'req'], ['ms1', 'd1', 'read'], ['ms2', 'd2', 'read'], ['ms3', 'd3', 'read'], ['ms2', 'ms3', 'async', { rate: 0.4 }]], deploy: 'Independent', team: ['Many teams in parallel', 'good'], fail: ['Isolated, but network calls fail', 'warn'], note: 'Small services, each owning its data and deployed independently. Scales teams; costs a lot in operations, observability and network failures.' },
};
const patterns = {
  id: 'architecture-patterns',
  title: 'Monolith, Layered, SOA, Microservices',
  mins: 9,
  summary: 'Four ways to structure an application, and the evolution path most successful products follow.',
  learn: ['Monolithic architecture', 'Layered architecture', 'Service-oriented architecture', 'Microservices and their costs'],
  metrics: [{ id: 'arch', label: 'Architecture' }, { id: 'deploy', label: 'Deploys' }, { id: 'team', label: 'Team scaling' }, { id: 'fail', label: 'Failure mode' }],
  nodes: {
    u: { t: 'users', x: 8, y: 50, label: 'Clients' },
    m: { t: 'server', x: 48, y: 50, label: 'Monolith', sub: 'users · orders · payments' },
    db: { t: 'db', x: 86, y: 50, label: 'Database' },
    l1: { t: 'browser', x: 30, y: 50, label: 'Presentation' }, l2: { t: 'code', x: 50, y: 50, label: 'Business logic' }, l3: { t: 'service', x: 70, y: 50, label: 'Data access' },
    esb: { t: 'stream', x: 30, y: 50, label: 'Service bus' },
    sa: { t: 'service', x: 56, y: 18, label: 'Customer svc' }, sb: { t: 'service', x: 56, y: 50, label: 'Billing svc' }, sc: { t: 'service', x: 56, y: 82, label: 'Shipping svc' },
    gw: { t: 'gateway', x: 28, y: 50, label: 'API gateway' },
    ms1: { t: 'service', x: 56, y: 18, label: 'Users' }, ms2: { t: 'service', x: 56, y: 50, label: 'Orders' }, ms3: { t: 'service', x: 56, y: 82, label: 'Payments' },
    d1: { t: 'db', x: 86, y: 18, label: 'Users DB' }, d2: { t: 'db', x: 86, y: 50, label: 'Orders DB' }, d3: { t: 'db', x: 86, y: 82, label: 'Payments DB' },
  },
  steps: [
    ...['mono', 'layer', 'soa', 'micro'].map((k, i) => ({
      title: ARCH[k].name, tag: 'Pattern ' + (i + 1), show: ARCH[k].show, flows: ARCH[k].flows,
      m: { arch: ARCH[k].name, deploy: ARCH[k].deploy, team: ARCH[k].team, fail: ARCH[k].fail },
      text: ARCH[k].note + (k === 'micro' ? `

Each service has its own database, so no other team can break it by changing a shared table. The price: distributed transactions, network failures, versioned APIs, and a lot more infrastructure.` : k === 'mono' ? `

Most successful products started as monoliths (Shopify and Stack Overflow still run large ones). Its limits show up with many teams stepping on each other.` : ''),
    })),
    {
      title: 'Lab: compare side by side', tag: 'Lab',
      lab: {
        title: 'Architecture',
        controls: [{ id: 'a', type: 'select', label: 'Pattern', options: Object.entries(ARCH).map(([k, v]) => [k, v.name]), value: 'mono' }],
        run(v) { const A = ARCH[v.a]; return { show: A.show, flows: A.flows, m: { arch: A.name, deploy: A.deploy, team: A.team, fail: A.fail }, out: tx(A.note, ARCH_VI[v.a]) }; },
      },
      text: `Switch between the four and compare deploys, team scaling and failure modes.

The usual **evolution path**: a well-structured monolith (modular, layered) → extract a few services where scaling or team ownership demands it → more services only as the organisation grows.`,
      key: 'Microservices solve an organisational problem (many teams) at a technical cost. Don’t start there with five engineers.',
    },
  ],
};

const gateway = {
  id: 'gateway-discovery',
  title: 'API Gateway, Service Discovery & Mesh',
  mins: 8,
  summary: 'How clients reach dozens of services, how services find each other, and where cross-cutting concerns live.',
  learn: ['What an API gateway does', 'Client-side vs server-side discovery', 'Service registries and health', 'Sidecars and service mesh'],
  metrics: [{ id: 'piece', label: 'Component' }, { id: 'job', label: 'Job' }],
  nodes: {
    c: { t: 'phone', x: 8, y: 50, label: 'Mobile app' },
    gw: { t: 'gateway', x: 30, y: 50, label: 'API gateway', sub: 'auth · rate limit · route' },
    reg: { t: 'search', x: 56, y: 12, label: 'Service registry', sub: 'Consul / k8s DNS' },
    o1: { t: 'service', x: 60, y: 44, label: 'Orders #1', sub: '10.0.1.7' }, o2: { t: 'service', x: 60, y: 70, label: 'Orders #2', sub: '10.0.4.2' },
    p: { t: 'service', x: 88, y: 57, label: 'Payments' },
    sc: { t: 'shield', x: 88, y: 86, label: 'Sidecar proxy', sub: 'mTLS, retries, metrics' },
  },
  steps: [
    {
      title: 'The API gateway', tag: 'Component', show: ['c', 'gw', 'o1', 'p'],
      flows: [['c', 'gw', 'req'], ['gw', 'o1', 'req'], ['gw', 'p', 'req', { rate: 0.5 }]],
      m: { piece: 'API gateway', job: 'Single front door' },
      text: `Clients shouldn't need to know about 40 internal services. An **API gateway** is the single entry point: it authenticates requests, applies rate limits, routes to the right service, and can combine several calls into one response for mobile apps.

Keep business logic **out** of the gateway, or it becomes a new monolith that every team must change.`,
    },
    {
      title: 'Where is “orders” right now?', tag: 'Problem', add: ['o2'],
      flows: [['c', 'gw', 'req'], ['gw', 'o1', 'req'], ['gw', 'o2', 'req']],
      m: { piece: '—', job: 'Instances come and go' },
      text: `Services run as many instances whose IP addresses change constantly: autoscaling, deploys, crashes. Hard-coding addresses is impossible.

**Service discovery** answers "where are the healthy instances of orders right now?"`,
    },
    {
      title: 'Service registry', tag: 'Component', add: ['reg'],
      flows: [['o1', 'reg', 'ctrl', { rate: 0.4, edge: { label: 'register + heartbeat' } }], ['o2', 'reg', 'ctrl', { rate: 0.4 }], ['gw', 'reg', 'read', { rate: 0.5 }], ['gw', 'o1', 'req'], ['gw', 'o2', 'req']],
      m: { piece: 'Service registry', job: 'Live address book' },
      text: `Instances **register** themselves and send heartbeats; dead ones drop out. Callers either ask the registry and pick an instance (**client-side discovery**) or call a stable name that a load balancer resolves (**server-side discovery**, like Kubernetes Services and DNS).`,
    },
    {
      title: 'Sidecars and service mesh', tag: 'Component', add: ['sc'],
      flows: [['gw', 'o1', 'req'], ['o1', 'sc', 'req'], ['sc', 'p', 'req', { edge: { label: 'mTLS' } }], ['o2', 'p', 'req', { rate: 0.5 }]],
      m: { piece: 'Service mesh', job: 'Network features without code' },
      text: `In a **service mesh** (Istio, Linkerd), every service gets a small proxy beside it (a **sidecar**). All traffic goes through these proxies, which add mutual TLS, retries, timeouts, circuit breaking and metrics, without changing application code.

Powerful for large fleets, but it's more infrastructure to run and debug.`,
      key: 'Gateway for north-south traffic (clients → services). Discovery and mesh for east-west traffic (service → service).',
    },
  ],
};

const modern = {
  id: 'modern-patterns',
  title: 'Event-Driven, Serverless & BFF',
  mins: 7,
  summary: 'Three modern styles: services reacting to events, functions that scale to zero, and backends per frontend.',
  learn: ['Event-driven architecture', 'Serverless functions', 'Backend-for-frontend (BFF)', 'Modular monolith'],
  metrics: [{ id: 'style', label: 'Style' }, { id: 'good', label: 'Good for' }],
  nodes: {
    o: { t: 'service', x: 12, y: 50, label: 'Order service' },
    bus: { t: 'stream', x: 42, y: 50, label: 'Event bus', sub: 'OrderPlaced' },
    e1: { t: 'mail', x: 76, y: 16, label: 'Email service' }, e2: { t: 'service', x: 76, y: 50, label: 'Inventory' }, e3: { t: 'chart', x: 76, y: 84, label: 'Analytics' },
    fn: { t: 'code', x: 42, y: 50, label: 'Function', sub: 'runs per event' },
    web: { t: 'browser', x: 10, y: 22, label: 'Web app' }, mob: { t: 'phone', x: 10, y: 78, label: 'Mobile app' },
    bw: { t: 'gateway', x: 40, y: 22, label: 'Web BFF' }, bm: { t: 'gateway', x: 40, y: 78, label: 'Mobile BFF' },
  },
  steps: [
    {
      title: 'Event-driven', tag: 'Style', show: ['o', 'bus', 'e1', 'e2', 'e3'],
      flows: [['o', 'bus', 'async'], ['bus', 'e1', 'async'], ['bus', 'e2', 'async'], ['bus', 'e3', 'async']],
      m: { style: 'Event-driven', good: 'Loose coupling, fan-out' },
      text: `Instead of the order service calling email, inventory and analytics directly, it publishes one event: **OrderPlaced**. Each interested service subscribes and reacts on its own.

New consumers can be added without touching the producer. The trade-off: flows are harder to follow, and you must handle duplicates and ordering.`,
    },
    {
      title: 'Serverless', tag: 'Style', show: ['o', 'fn', 'e1'],
      flows: [['o', 'fn', 'async', { edge: { label: 'event / HTTP' } }], ['fn', 'e1', 'req', { rate: 0.6 }]],
      m: { style: 'Serverless functions', good: 'Spiky, event-based jobs' },
      text: `With **serverless** (AWS Lambda, Cloud Functions, Cloudflare Workers) you deploy functions, and the platform runs as many copies as needed, down to zero when idle. You pay per invocation.

Great for glue code, webhooks and spiky workloads. Watch for cold starts, execution time limits, and costs at constant high load.`,
    },
    {
      title: 'Backend for frontend', tag: 'Style', show: ['web', 'mob', 'bw', 'bm', 'e2', 'e3'],
      flows: [['web', 'bw', 'req'], ['mob', 'bm', 'req'], ['bw', 'e2', 'req', { rate: 0.6 }], ['bw', 'e3', 'req', { rate: 0.6 }], ['bm', 'e2', 'req', { rate: 0.6 }]],
      set: { e2: { label: 'Orders API' }, e3: { label: 'Users API', t: 'service' } },
      m: { style: 'BFF', good: 'Different clients, different needs' },
      text: `A **BFF** is a thin backend per client type. The mobile BFF returns compact payloads tuned for slow networks; the web BFF returns richer data. Each frontend team owns its BFF.

And remember the **modular monolith**: one deployable, but with strict internal module boundaries. It gives much of the structure of microservices without the network.`,
      key: 'Pick the simplest style that fits. Mixing them is normal: a modular monolith that emits events, plus a few functions for glue.',
    },
  ],
};

export default {
  id: 'm11',
  title: 'Servers & Architecture Patterns',
  level: 2,
  blurb: 'Web vs app servers, monolith to microservices, gateways, discovery and modern styles.',
  lessons: [servers, patterns, gateway, modern],
  quiz: [
    { q: 'Which job belongs to a web server like NGINX rather than the app server?', o: ['Calculating order totals', 'Serving static files and terminating TLS', 'Writing to the database', 'Checking business permissions'], a: 1, e: 'NGINX handles HTTP plumbing; business logic lives in the app server.' },
    { q: 'A 6-person startup is choosing an architecture. Best default?', o: ['30 microservices', 'A well-structured monolith', 'SOA with an ESB', 'Serverless only'], a: 1, e: 'A modular monolith is fastest to build and change; extract services later when needed.' },
    { q: 'What does service discovery solve?', o: ['Encrypting traffic', 'Finding the current healthy instances of a service', 'Caching responses', 'Choosing a database'], a: 1, e: 'Instances change constantly; a registry or DNS tracks where they are.' },
    { q: 'In microservices, why does each service own its database?', o: ['Databases are free', 'So teams can change schemas and deploy independently', 'To avoid backups', 'For faster joins'], a: 1, e: 'A shared database couples services; owning data keeps them independent.' },
  ],
};
