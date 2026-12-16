import { pct, ms, num, table, grade, rng } from '../util.js';
import { tx } from '../i18n.js';

const CELLS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const cells = {
  id: 'cells-shuffle-sharding',
  title: 'Cells & Shuffle Sharding',
  mins: 9,
  summary: 'Limit the blast radius: split the system into independent cells, and give every customer a unique mix of servers.',
  learn: ['Blast radius', 'Cell-based architecture', 'Shuffle sharding against poison tenants', 'Multi-tenant isolation'],
  metrics: [{ id: 'mode', label: 'Design' }, { id: 'hit', label: 'Customers affected' }],
  nodes: {
    router: { t: 'gateway', x: 12, y: 50, label: 'Cell router', sub: 'customer → cell' },
    bad: { t: 'user', x: 12, y: 14, label: 'Poison customer', sub: 'sends crashing requests' },
    ...Object.fromEntries(CELLS.map((id, i) => [id, { t: 'server', x: 46 + (i % 3) * 20, y: 26 + Math.floor(i / 3) * 48, label: 'Worker ' + (i + 1) }])),
    one: { t: 'server', x: 62, y: 50, label: 'One shared fleet', sub: 'all customers' },
  },
  steps: [
    {
      title: 'One big fleet', tag: 'Problem', show: ['router', 'bad', 'one'],
      flows: [['bad', 'router', 'fail'], ['router', 'one', 'fail', { rate: 2 }]], state: { one: 'bad' },
      m: { mode: 'Shared everything', hit: ['100%', 'bad'] },
      text: `All customers share one fleet. One customer starts sending a request that crashes servers, or a bad config push goes out. Every customer is affected at once.

The **blast radius** of any failure is the whole system. At large scale, that's unacceptable.`,
    },
    {
      title: 'Lab: cells and shuffle sharding', tag: 'Lab', show: ['router', 'bad', ...CELLS], state: {},
      lab: {
        title: 'Isolation design',
        controls: [{ id: 'm', type: 'select', label: 'Design', options: [['cells', 'Cells: each customer in 1 of 3 cells (2 workers each)'], ['shuffle', 'Shuffle sharding: each customer gets 2 random workers of 6']], value: 'cells' }],
        run(v) {
          const st = {};
          let hit, out;
          if (v.m === 'cells') {
            st.c1 = 'bad'; st.c4 = 'bad';
            hit = 1 / 3;
            out = tx('The poison customer only takes down its own cell (workers 1 and 4). Two thirds of customers never notice. Cells are full copies of the stack, deployed one at a time.', 'Khách hàng độc hại chỉ kéo sập cell của chính nó (worker 1 và 4). Hai phần ba khách hàng không hề nhận ra. Cell là bản sao đầy đủ của cả stack, được deploy lần lượt từng cái.');
          } else {
            st.c2 = 'bad'; st.c5 = 'bad';
            // combos of 2 from 6 = 15; only customers with exactly {2,5} share both
            hit = 1 / 15;
            out = tx('There are 15 possible pairs from 6 workers. Only customers with exactly the same pair as the poison customer lose both workers: <b>~7%</b>. Everyone else still has at least one healthy worker. With 100 workers and 5 per customer, overlap becomes vanishingly rare.', 'Có 15 cặp có thể chọn từ 6 worker. Chỉ những khách hàng trùng đúng cặp với khách hàng độc hại mới mất cả hai worker: <b>~7%</b>. Mọi người khác vẫn còn ít nhất một worker khỏe. Với 100 worker và 5 worker mỗi khách hàng, việc trùng nhau trở nên cực hiếm.');
          }
          return {
            state: st,
            flows: [['bad', 'router', 'fail'], ...(v.m === 'cells' ? [['router', 'c1', 'fail'], ['router', 'c4', 'fail']] : [['router', 'c2', 'fail'], ['router', 'c5', 'fail']]), ['router', 'c3', 'req', { rate: 0.6 }], ['router', 'c6', 'req', { rate: 0.6 }]],
            m: { mode: v.m === 'cells' ? 'Cell-based' : 'Shuffle sharding', hit: [pct(hit), grade(hit, 0.05, 0.2)] },
            out,
          };
        },
      },
      text: `**Cells**: split the system into several complete, independent copies, each serving a fixed slice of customers. A failure, a bad deploy or a poison customer is contained in one cell.

**Shuffle sharding** goes further: each customer gets a random small combination of workers. Two customers rarely share the exact same combination, so one bad customer harms almost no one else.`,
      key: 'At scale, design for small blast radius: cells, shuffle sharding, and deploying to one cell at a time.',
    },
  ],
};

const tail = {
  id: 'tail-latency',
  title: 'Tail Latency at Scale',
  mins: 8,
  summary: 'When one request fans out to 100 servers, the slowest one decides. Why p99 dominates, and hedged requests.',
  learn: ['Fan-out amplifies tail latency', 'Probability that one call is slow', 'Hedged and tied requests', 'Other tail-taming tricks'],
  metrics: [{ id: 'fan', label: 'Fan-out' }, { id: 'pslow', label: 'Requests hitting a slow server' }, { id: 'p99', label: 'User p99' }],
  nodes: {
    u: { t: 'user', x: 10, y: 50, label: 'Search query' },
    agg: { t: 'service', x: 36, y: 50, label: 'Aggregator' },
    ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['l' + i, { t: 'search', x: 70 + (i % 2) * 18, y: 12 + Math.floor(i / 2) * 25, label: 'Shard ' + (i + 1), sub: '' }])),
  },
  steps: [
    {
      title: 'Lab: fan-out and hedging', tag: 'Lab', show: ['u', 'agg', ...Array.from({ length: 8 }, (_, i) => 'l' + i)],
      lab: {
        title: 'Fan-out',
        controls: [
          { id: 'n', label: 'Servers each request touches', min: 1, max: 200, step: 1, value: 100 },
          { id: 'hedge', type: 'toggle', label: 'Hedged requests (resend to a replica after p95)', value: false },
        ],
        run(v) {
          const p = 0.01; // each server slow 1% of the time (p99 = 1 s)
          const pHedge = v.hedge ? p * p * 20 : p; // after hedge, both must be slow; p95 wait adds small cost
          const pslow = 1 - Math.pow(1 - pHedge, v.n);
          const userP99 = pslow > 0.01 ? (v.hedge ? 60 : 1000) : 20;
          const set = {}, st = {};
          const R = rng(v.n);
          for (let i = 0; i < 8; i++) { const slow = R() < Math.min(0.9, pslow / 2); st['l' + i] = slow ? (v.hedge ? 'hot' : 'bad') : undefined; set['l' + i] = { sub: slow ? (v.hedge ? 'slow → hedged' : '1,000 ms') : '10 ms' }; }
          return {
            state: st, set,
            flows: [['u', 'agg', 'req'], ...Array.from({ length: 8 }, (_, i) => ['agg', 'l' + i, 'req', { rate: 0.5 }])],
            m: { fan: num(v.n) + ' servers', pslow: [pct(pslow, 1), grade(pslow, 0.05, 0.3)], p99: [ms(userP99), grade(userP99, 100, 500)] },
            out: tx(`Each server is slow 1% of the time. Touching ${v.n} servers: P(at least one slow) = 1 − 0.99^${v.n} = <b>${pct(1 - Math.pow(0.99, v.n), 0)}</b>.` + (v.hedge ? ' With hedging, a request is slow only if both copies are slow, costing ~5% extra load.' : ''), `Mỗi server chậm 1% số lần. Chạm ${v.n} server: P(ít nhất một cái chậm) = 1 − 0,99^${v.n} = <b>${pct(1 - Math.pow(0.99, v.n), 0)}</b>.` + (v.hedge ? ' Với hedging, một request chỉ chậm khi cả hai bản đều chậm, tốn thêm ~5% tải.' : '')),
          };
        },
      },
      text: `Each leaf server answers in 10 ms, but 1% of the time takes a full second (GC pause, noisy neighbour). One server: users rarely notice. A search that asks **100** servers waits for the slowest, so **63%** of user requests are slow.

Turn on **hedged requests**: if a shard hasn't answered by its p95, send the same request to a replica and use whichever answers first.`,
      key: 'At large fan-out, every server’s p99 becomes the user’s median. Tame the tail, don’t just tune the average.',
    },
    {
      title: 'More tail tricks', tag: 'Practice', lab: null,
      notes: [{ x: 2, y: 4, title: 'Tail-taming toolbox', text: 'hedged / tied requests\nfewer fan-out hops (bigger shards)\ngood-enough results: skip stragglers\nseparate queues for slow work\nprioritise interactive traffic', w: 330 }],
      flows: [['u', 'agg', 'req'], ...Array.from({ length: 8 }, (_, i) => ['agg', 'l' + i, 'req', { rate: 0.5 }])], state: {},
      m: { fan: '—', pslow: '—', p99: '—' },
      text: `Search engines often return **good-enough** results: if 2 of 100 shards are late, answer without them. **Tied requests** send to two replicas at once and cancel the loser. Keep background work (compaction, batch jobs) off latency-critical machines, and reduce fan-out where you can.

This thinking comes from Google's "The Tail at Scale" paper, required reading for staff-level design.`,
    },
  ],
};

const llm = {
  id: 'llm-serving',
  title: 'Serving LLMs & AI Systems',
  mins: 10,
  summary: 'GPUs, batching, KV caches and retrieval: the system design behind a chat assistant.',
  learn: ['Why LLM serving is different', 'Continuous batching: throughput vs latency', 'KV cache and memory limits', 'RAG: retrieval-augmented generation'],
  metrics: [{ id: 'batch', label: 'Batch size' }, { id: 'tput', label: 'Tokens / s per GPU' }, { id: 'ttft', label: 'Time to first token' }, { id: 'cost', label: 'Cost per 1M tokens' }],
  nodes: {
    u: { t: 'users', x: 8, y: 50, label: 'Chat users' },
    gw: { t: 'gateway', x: 28, y: 50, label: 'API gateway', sub: 'auth · rate limit by tokens' },
    sch: { t: 'worker', x: 50, y: 50, label: 'Scheduler', sub: 'continuous batching' },
    g1: { t: 'gpu', x: 76, y: 24, label: 'GPU server 1', sub: 'model weights + KV cache' },
    g2: { t: 'gpu', x: 76, y: 76, label: 'GPU server 2' },
    emb: { t: 'code', x: 50, y: 16, label: 'Embed query' },
    vdb: { t: 'db', x: 76, y: 50, label: 'Vector DB', sub: 'company docs' },
  },
  steps: [
    {
      title: 'Different from a normal API', tag: 'Concept', show: ['u', 'gw', 'sch', 'g1', 'g2'],
      flows: [['u', 'gw', 'req'], ['gw', 'sch', 'req'], ['sch', 'g1', 'req'], ['sch', 'g2', 'req'], ['g1', 'u', 'res', { rate: 3, size: 3.5, noEdge: true }]],
      m: { batch: '—', tput: '—', ttft: '—', cost: '—' },
      text: `An LLM request can take seconds and generates output **token by token**, streamed back to the user. It runs on expensive GPUs whose memory holds the model weights plus a **KV cache** for every active conversation.

So the design goals shift: maximise GPU utilisation, stream tokens fast, and rate-limit by **tokens**, not requests.`,
    },
    {
      title: 'Lab: batching', tag: 'Lab',
      lab: {
        title: 'Scheduler',
        controls: [{ id: 'b', label: 'Requests batched together per GPU', min: 1, max: 128, step: 1, value: 8 }, { id: 'ctx', label: 'Average context length', min: 1, max: 128, step: 1, value: 8, fmt: (v) => v + 'K tokens' }],
        run(v) {
          const kv = v.b * v.ctx * 0.16; // GB
          const mem = 80 - 40; // free GB after weights
          const fits = kv <= mem;
          const eff = fits ? v.b : Math.max(1, Math.floor(mem / (v.ctx * 0.16)));
          const tput = Math.round(60 * eff * Math.pow(0.985, eff));
          const ttft = 150 + eff * 6 + v.ctx * 10;
          const cost = 3.5 * 1e6 / (tput * 3600);
          return {
            set: { g1: { sub: `KV cache ${kv.toFixed(0)} / ${mem} GB`, bar: kv / mem } },
            state: { g1: fits ? undefined : 'bad' },
            flows: [['u', 'gw', 'req', { rate: 1 + eff / 30 }], ['gw', 'sch', 'req', { rate: 1 + eff / 30 }], ['sch', 'g1', 'req', { rate: 1 + eff / 30 }], ['g1', 'u', 'res', { rate: Math.min(6, tput / 300), size: 3.5, noEdge: true }]],
            m: { batch: fits ? String(v.b) : [`${eff} (memory cap)`, 'bad'], tput: num(tput), ttft: [ms(ttft), grade(ttft, 800, 2000)], cost: ['$' + cost.toFixed(2), grade(cost, 2, 6)] },
            out: fits ? tx('Bigger batches share each pass over the weights across many users: much higher throughput and lower cost, at a small latency cost.', 'Batch lớn hơn chia mỗi lượt đọc trọng số cho nhiều người dùng: throughput cao hơn nhiều và chi phí thấp hơn, đổi lại chút latency.') : tx('The KV cache no longer fits in GPU memory. Requests must wait or be evicted. Long contexts eat memory fast; techniques like paged attention and KV-cache quantisation help.', 'KV cache không còn vừa memory GPU. Request phải chờ hoặc bị loại. Ngữ cảnh dài ngốn memory rất nhanh; các kỹ thuật như paged attention và lượng tử hóa KV cache giúp được.'),
          };
        },
      },
      text: `GPUs are fast at matrix maths but generation is limited by reading the weights from memory. Serving many requests in the same **batch** reuses each read for many users. **Continuous batching** adds and removes requests from the batch every step.

Raise the batch size and watch throughput and cost improve, then raise context length until the **KV cache** runs out of memory.`,
      key: 'LLM serving is a memory problem: weights + KV cache must fit on the GPU. Batching trades a little latency for a lot of throughput.',
    },
    {
      title: 'RAG: answers from your data', tag: 'Pattern', lab: null, add: ['emb', 'vdb'], state: {},
      flows: [['u', 'gw', 'req'], ['gw', 'emb', 'req'], ['emb', 'vdb', 'read', { edge: { label: 'top-5 similar chunks' } }], ['vdb', 'sch', 'res'], ['sch', 'g1', 'req'], ['g1', 'u', 'res', { rate: 3, size: 3.5, noEdge: true }]],
      set: { g1: { bar: null, sub: 'model + KV cache' } },
      m: { batch: '—', tput: '—', ttft: '—', cost: '—' },
      text: `**Retrieval-augmented generation**: turn the question into an embedding, find the most similar chunks of your documents in a **vector database**, and put them in the prompt. The model answers from your data without retraining, and can cite sources.

Around it sit the usual system design pieces: caching of repeated prompts, queues for long jobs, per-tenant token quotas, and evaluation and monitoring of answer quality.`,
    },
  ],
};

export default {
  id: 'm21',
  title: 'Expert Topics',
  level: 4,
  blurb: 'Cells and shuffle sharding, tail latency at scale, and serving LLMs.',
  lessons: [cells, tail, llm],
  quiz: [
    { q: 'What is the main goal of a cell-based architecture?', o: ['Lower latency', 'Limiting the blast radius of failures and bad deploys', 'Fewer servers', 'Simpler code'], a: 1, e: 'Independent cells contain failures to a slice of customers.' },
    { q: 'Each server is slow 1% of the time. A request touching 100 servers is slow about…', o: ['1% of the time', '10% of the time', '63% of the time', '100% of the time'], a: 2, e: '1 − 0.99^100 ≈ 0.63.' },
    { q: 'What does a hedged request do?', o: ['Retries after a timeout of 30 s', 'Sends a duplicate to another replica if the first is slow, using the first answer', 'Caches the request', 'Drops slow requests'], a: 1, e: 'It cuts the tail at the cost of a few percent extra load.' },
    { q: 'Why does continuous batching raise LLM throughput?', o: ['It skips tokens', 'Each pass over the model weights serves many requests at once', 'It uses CPUs', 'It shortens prompts'], a: 1, e: 'Generation is memory-bandwidth bound; batching shares weight reads across users.' },
  ],
};
