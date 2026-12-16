import { table } from '../util.js';
import { tx } from '../i18n.js';

const solid = {
  id: 'solid',
  title: 'SOLID in System Design',
  mins: 10,
  summary: 'Five design principles that keep classes, modules and whole services easy to change.',
  learn: ['Single responsibility: cohesion and coupling', 'Open/closed: extend without editing', 'Liskov substitution', 'Interface segregation and dependency inversion'],
  metrics: [{ id: 'p', label: 'Principle' }, { id: 'touch', label: 'Files changed for a new feature' }],
  nodes: {
    god: { t: 'code', x: 50, y: 50, label: 'OrderManager', sub: 'validate · price · pay · email · PDF' },
    v: { t: 'code', x: 20, y: 22, label: 'OrderValidator' }, pr: { t: 'code', x: 50, y: 22, label: 'PriceCalculator' }, py: { t: 'code', x: 80, y: 22, label: 'PaymentService' },
    n: { t: 'code', x: 30, y: 78, label: 'Notifier' }, inv: { t: 'code', x: 70, y: 78, label: 'InvoiceRenderer' },
    pi: { t: 'chip', x: 50, y: 18, label: '«interface» PaymentMethod', w: 260 },
    card: { t: 'card', x: 20, y: 60, label: 'CardPayment' }, momo: { t: 'phone', x: 50, y: 60, label: 'MoMoWallet' }, bank: { t: 'card', x: 80, y: 60, label: 'BankTransfer' },
    checkout: { t: 'service', x: 50, y: 90, label: 'Checkout' },
  },
  steps: [
    {
      title: 'S: single responsibility', tag: 'S', show: ['god'], state: { god: 'bad' },
      m: { p: 'Single responsibility', touch: ['1 giant file, every time', 'bad'] },
      text: `"A class should have one reason to change." This **OrderManager** validates, prices, charges, emails and renders PDFs. A change to the email template risks breaking payments, and five teams edit one file.

The same idea applies at every level: a function, a class, a module, a whole service.`,
    },
    {
      title: 'Split by responsibility', tag: 'S', show: ['v', 'pr', 'py', 'n', 'inv', 'checkout'], state: {},
      flows: [['checkout', 'v', 'req', { rate: 0.5 }], ['checkout', 'pr', 'req', { rate: 0.5 }], ['checkout', 'py', 'req', { rate: 0.5 }], ['checkout', 'n', 'async', { rate: 0.5 }], ['checkout', 'inv', 'async', { rate: 0.5 }]],
      m: { touch: ['Only the one that changed', 'good'] },
      text: `Each piece now has **high cohesion** (everything inside belongs together) and **low coupling** (pieces know little about each other). Checkout just coordinates them.

This is exactly the reasoning behind splitting a system into services: one responsibility, one owner, one reason to change.`,
    },
    {
      title: 'O: open for extension', tag: 'O', show: ['pi', 'card', 'momo', 'checkout'],
      flows: [['checkout', 'pi', 'req'], ['pi', 'card', 'req', { rate: 0.5 }], ['pi', 'momo', 'req', { rate: 0.5 }]],
      m: { p: 'Open/closed', touch: '—' },
      text: `"Open for extension, closed for modification." Checkout depends on a **PaymentMethod** interface, not on concrete classes. Each method implements \`pay(amount)\` its own way (runtime polymorphism).

This is the **strategy pattern**. At system scale it becomes a **plugin architecture**.`,
    },
    {
      title: 'Lab: add a payment method', tag: 'Lab',
      lab: {
        title: 'Design',
        controls: [{ id: 'd', type: 'select', label: 'Checkout is written with…', options: [['switch', 'A big switch(paymentType) statement'], ['strategy', 'A PaymentMethod interface (strategy)']], value: 'switch' }, { id: 'add', type: 'toggle', label: 'Add BankTransfer', value: true }],
        run(v) {
          if (v.d === 'switch') return {
            show: ['god', ...(v.add ? [] : [])], set: { god: { label: 'Checkout', sub: v.add ? 'switch: card | momo | bank ← edited' : 'switch: card | momo' } }, state: { god: v.add ? 'hot' : undefined },
            m: { p: 'Violates open/closed', touch: v.add ? ['Checkout + every switch + all their tests', 'bad'] : '—' },
            out: tx('Every new method edits tested, working code, and risks breaking card payments.', 'Mỗi phương thức mới đều phải sửa code đang chạy tốt, đã test, và có nguy cơ làm hỏng thanh toán thẻ.'),
          };
          return {
            show: ['pi', 'card', 'momo', 'checkout', ...(v.add ? ['bank'] : [])], state: { bank: 'new' },
            flows: [['checkout', 'pi', 'req'], ['pi', 'card', 'req', { rate: 0.4 }], ['pi', 'momo', 'req', { rate: 0.4 }], ...(v.add ? [['pi', 'bank', 'req', { rate: 0.4 }]] : [])],
            m: { p: 'Open/closed ✓', touch: v.add ? ['1 new class', 'good'] : '—' },
            out: tx('BankTransfer is a new class. Checkout and the other methods are untouched.', 'BankTransfer là một class mới. Checkout và các phương thức khác không bị động tới.'),
          };
        },
      },
      text: `Add BankTransfer under each design. With a switch statement you edit Checkout and every place that switches on the type. With the interface, you add one class and register it.`,
    },
    {
      title: 'L, I, D', tag: 'L · I · D', lab: null, show: ['pi', 'card', 'momo', 'bank', 'checkout'], state: {},
      flows: [['checkout', 'pi', 'req'], ['pi', 'card', 'req', { rate: 0.4 }], ['pi', 'momo', 'req', { rate: 0.4 }], ['pi', 'bank', 'req', { rate: 0.4 }]],
      notes: [{ x: 2, y: 2, title: 'The rest of SOLID', text: 'L  any PaymentMethod must behave\n   like one (no surprises)\nI  small interfaces: Refundable separate\n   from PaymentMethod\nD  Checkout depends on the interface;\n   concrete classes are injected', w: 330 }],
      m: { p: 'Liskov · Interface segregation · Dependency inversion', touch: '—' },
      text: `**Liskov substitution**: any implementation can replace another without breaking callers. **Interface segregation**: prefer several small interfaces to one fat one. **Dependency inversion**: high-level code depends on abstractions, and concrete pieces are injected, which also makes testing easy.

In system design these become stable API contracts, small focused APIs, and services that depend on interfaces (queues, APIs) rather than each other's internals.`,
      key: 'SOLID is about one thing: making the next change cheap and safe.',
    },
  ],
};

const PAT_VI = {
  strategy: 'Đổi thuật toán sau một interface chung: luật tính giá, định tuyến, thuật toán cân bằng tải.',
  observer: 'Subject thông báo sự kiện cho subscriber mà không cần biết họ. Phiên bản trong tiến trình của pub/sub.',
  factory: 'Tập trung việc tạo đối tượng: bên gọi xin “một notifier cho người dùng này” và không quan tâm nhận class nào.',
  adapter: 'Bọc API bên thứ ba trong interface của riêng bạn, nên đổi nhà cung cấp chỉ chạm một class.',
  decorator: 'Bọc một đối tượng để thêm hành vi (cache, retry, log) mà không sửa nó. Middleware hoạt động y như vậy.',
};
const PAT = {
  strategy: { name: 'Strategy', show: ['ctx', 'i', 'c1', 'c2'], flows: [['ctx', 'i', 'req'], ['i', 'c1', 'req', { rate: 0.5 }], ['i', 'c2', 'req', { rate: 0.5 }]], labels: { ctx: 'Router', i: 'RoutingStrategy', c1: 'Fastest', c2: 'Cheapest' }, note: 'Swap algorithms behind one interface: pricing rules, routing, load-balancing algorithms.' },
  observer: { name: 'Observer / pub-sub', show: ['ctx', 'c1', 'c2', 'c3'], flows: [['ctx', 'c1', 'async'], ['ctx', 'c2', 'async'], ['ctx', 'c3', 'async']], labels: { ctx: 'Order', c1: 'EmailListener', c2: 'StockListener', c3: 'AuditListener' }, note: 'Subjects notify subscribers of events without knowing them. In-process version of pub/sub.' },
  factory: { name: 'Factory', show: ['ctx', 'i', 'c1', 'c2'], flows: [['ctx', 'i', 'req'], ['i', 'c1', 'write', { rate: 0.5 }], ['i', 'c2', 'write', { rate: 0.5 }]], labels: { ctx: 'Client', i: 'NotifierFactory', c1: 'SmsNotifier', c2: 'PushNotifier' }, note: 'Centralises object creation: callers ask for “a notifier for this user” and don’t care which class they get.' },
  adapter: { name: 'Adapter', show: ['ctx', 'i', 'c1'], flows: [['ctx', 'i', 'req'], ['i', 'c1', 'req']], labels: { ctx: 'Checkout', i: 'StripeAdapter', c1: 'Stripe SDK' }, note: 'Wraps a third-party API in your own interface, so swapping vendors touches one class.' },
  decorator: { name: 'Decorator', show: ['ctx', 'i', 'c1', 'c2'], flows: [['ctx', 'i', 'req'], ['i', 'c1', 'req'], ['c1', 'c2', 'req']], labels: { ctx: 'Caller', i: 'CachingRepo', c1: 'RetryingRepo', c2: 'SqlRepo' }, note: 'Wrap an object to add behaviour (caching, retries, logging) without changing it. Middleware works the same way.' },
};
const patterns = {
  id: 'design-patterns',
  title: 'Design Patterns for Systems',
  mins: 7,
  summary: 'Strategy, observer, factory, adapter and decorator: small patterns that mirror big architecture ideas.',
  learn: ['Strategy', 'Observer', 'Factory', 'Adapter and decorator'],
  metrics: [{ id: 'pat', label: 'Pattern' }],
  nodes: {
    ctx: { t: 'code', x: 14, y: 50, label: 'Context' }, i: { t: 'chip', x: 44, y: 50, label: 'Interface', w: 190 },
    c1: { t: 'code', x: 78, y: 18, label: 'A' }, c2: { t: 'code', x: 78, y: 50, label: 'B' }, c3: { t: 'code', x: 78, y: 82, label: 'C' },
  },
  steps: [
    {
      title: 'Lab: pattern gallery', tag: 'Lab', show: ['ctx', 'i', 'c1', 'c2'],
      lab: {
        title: 'Pattern',
        controls: [{ id: 'p', type: 'select', label: 'Pattern', options: Object.entries(PAT).map(([k, v]) => [k, v.name]), value: 'strategy' }],
        run(v) {
          const P = PAT[v.p];
          const set = {};
          for (const k in P.labels) set[k] = { label: P.labels[k] };
          return {
            show: P.show, flows: P.flows, set,
            nodes: v.p === 'decorator' ? { c1: { t: 'code', x: 78, y: 50, label: 'RetryingRepo' }, c2: { t: 'code', x: 78, y: 84, label: 'SqlRepo' }, i: { t: 'chip', x: 44, y: 50, label: 'CachingRepo', w: 190 } } : v.p === 'observer' ? { ctx: { t: 'code', x: 30, y: 50, label: 'Order' } } : {},
            m: { pat: P.name }, out: tx(P.note, PAT_VI[v.p]),
          };
        },
      },
      text: `Browse five patterns that appear in almost every codebase. Notice how each one mirrors an architecture idea: **strategy** ↔ pluggable algorithms, **observer** ↔ pub/sub, **adapter** ↔ anti-corruption layers around vendors, **decorator** ↔ middleware and sidecars.`,
      key: 'Patterns are a shared vocabulary. Use them when they remove duplication or coupling, not to decorate code.',
    },
  ],
};

const parking = {
  id: 'lld-parking-lot',
  title: 'LLD Walkthrough: Parking Lot',
  mins: 8,
  summary: 'A classic low-level design interview: from requirements to classes, relationships and extension points.',
  learn: ['Turning requirements into classes', 'Relationships: has-a vs is-a', 'Where strategies plug in', 'Handling concurrency on spot assignment'],
  metrics: [{ id: 'stage', label: 'Stage' }],
  nodes: {
    lot: { t: 'code', x: 50, y: 12, label: 'ParkingLot', sub: 'levels[], entry(), exit()' },
    lvl: { t: 'code', x: 22, y: 42, label: 'Level', sub: 'spots[]' },
    spot: { t: 'code', x: 22, y: 76, label: 'Spot', sub: 'size, isFree' },
    tk: { t: 'doc', x: 50, y: 50, label: 'Ticket', sub: 'spot, vehicle, inTime' },
    veh: { t: 'code', x: 50, y: 86, label: 'Vehicle', sub: 'Motorbike | Car | Truck' },
    fee: { t: 'chip', x: 80, y: 42, label: '«strategy» FeePolicy', w: 210 },
    alloc: { t: 'chip', x: 80, y: 76, label: '«strategy» SpotFinder', w: 210 },
  },
  steps: [
    {
      title: 'Requirements', tag: 'Step 1', show: [], m: { stage: 'Requirements' },
      notes: [{ x: 18, y: 14, title: 'Clarify first', text: '- several levels, spots of 3 sizes\n- motorbike / car / truck\n- ticket at entry, pay at exit\n- hourly fee; may change by time of day\n- show free spots per level', w: 440 }],
      text: `LLD interviews test object modelling. Start exactly like system design: clarify the requirements and the scope. Nouns become candidate classes; verbs become methods.`,
    },
    {
      title: 'Core classes', tag: 'Step 2', show: ['lot', 'lvl', 'spot', 'tk', 'veh'], notes: [],
      edges: [['lot', 'lvl', { label: 'has many' }], ['lvl', 'spot', { label: 'has many' }], ['tk', 'spot'], ['tk', 'veh']],
      m: { stage: 'Classes & relationships' },
      text: `**ParkingLot** has many **Levels**; a Level has many **Spots**. A **Ticket** links a Vehicle to a Spot with an entry time. **Vehicle** is a base type with subtypes (is-a), while the lot/level/spot chain is composition (has-a).

Keep each class focused: Spot knows its size and whether it's free, nothing about money.`,
    },
    {
      title: 'Extension points', tag: 'Step 3', add: ['fee', 'alloc'],
      edges: [['lot', 'lvl', { label: 'has many' }], ['lvl', 'spot', { label: 'has many' }], ['tk', 'spot'], ['tk', 'veh'], ['lot', 'fee'], ['lot', 'alloc']],
      flows: [['lot', 'alloc', 'req', { rate: 0.5 }], ['lot', 'fee', 'req', { rate: 0.5 }]],
      m: { stage: 'Strategies' },
      text: `What will change? Pricing (weekend rates, monthly passes) and how spots are chosen (nearest to the exit, fill one level first). Make both **strategies** behind interfaces: open/closed in action.

Finally, concurrency: two cars must not get the same spot. Assign spots atomically (a lock per level, or a compare-and-set on spot state).`,
      key: 'LLD = requirements → classes → relationships → extension points → concurrency. Same discipline as HLD, one zoom level down.',
    },
  ],
};

export default {
  id: 'm14',
  title: 'Design Principles & LLD',
  level: 2,
  blurb: 'SOLID with a live open/closed lab, design patterns, and a low-level design walkthrough.',
  lessons: [solid, patterns, parking],
  quiz: [
    { q: 'A class handles validation, pricing, payment and email. Which principle does it violate?', o: ['Liskov substitution', 'Single responsibility', 'Dependency inversion', 'None'], a: 1, e: 'It has many reasons to change; split it by responsibility.' },
    { q: 'Adding a payment type requires editing a big switch in Checkout. Which principle helps?', o: ['Open/closed via a strategy interface', 'Interface segregation', 'DRY', 'YAGNI'], a: 0, e: 'With an interface, new behaviour is a new class; existing code stays closed to modification.' },
    { q: 'Wrapping the Stripe SDK in your own PaymentGateway interface is the…', o: ['Observer pattern', 'Adapter pattern', 'Singleton pattern', 'Factory pattern'], a: 1, e: 'An adapter translates a third-party API into your interface.' },
    { q: 'In the parking lot design, what prevents two cars getting the same spot?', o: ['More levels', 'Atomic spot assignment (lock or compare-and-set)', 'A FeePolicy strategy', 'Inheritance'], a: 1, e: 'Concurrent assignment must be atomic.' },
  ],
};
