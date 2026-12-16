import { num, pct, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const batch = {
  id: 'batch-vs-stream',
  title: 'Batch vs Stream Processing',
  mins: 8,
  summary: 'Crunch yesterday’s data in big jobs, or react to each event within seconds. MapReduce, Spark and streams.',
  learn: ['Batch processing and MapReduce', 'Stream processing', 'Latency vs cost vs simplicity', 'Lambda and Kappa architectures'],
  metrics: [{ id: 'mode', label: 'Mode' }, { id: 'fresh', label: 'Result freshness' }, { id: 'cost', label: 'Cost / complexity' }],
  nodes: {
    src: { t: 'stream', x: 9, y: 50, label: 'Click events', sub: '50K / s' },
    lake: { t: 'storage', x: 32, y: 22, label: 'Data lake', sub: 'files by hour' },
    m1: { t: 'worker', x: 54, y: 10, label: 'Map' }, m2: { t: 'worker', x: 54, y: 34, label: 'Map' },
    red: { t: 'worker', x: 74, y: 22, label: 'Reduce' },
    st: { t: 'worker', x: 50, y: 76, label: 'Stream job', sub: 'Flink / Kafka Streams' },
    wh: { t: 'chart', x: 91, y: 50, label: 'Dashboard' },
  },
  steps: [
    {
      title: 'Batch: big jobs on stored data', tag: 'Mode 1', show: ['src', 'lake', 'm1', 'm2', 'red', 'wh'],
      flows: [['src', 'lake', 'write', { rate: 2 }], ['lake', 'm1', 'read', { rate: 0.6 }], ['lake', 'm2', 'read', { rate: 0.6 }], ['m1', 'red', 'data', { rate: 0.6 }], ['m2', 'red', 'data', { rate: 0.6 }], ['red', 'wh', 'write', { rate: 0.4 }]],
      m: { mode: 'Batch (Spark, MapReduce)', fresh: ['Hours old', 'warn'], cost: ['Low, simple', 'good'] },
      text: `**Batch processing** stores events first, then runs a job over a big chunk (last hour, last day). **MapReduce** splits the work: **map** tasks process slices in parallel, a **shuffle** groups results by key, and **reduce** tasks combine them.

Simple to reason about, easy to re-run when code has a bug, and efficient. But results are only as fresh as the last run.`,
    },
    {
      title: 'Stream: process as it happens', tag: 'Mode 2', show: ['src', 'st', 'wh'],
      flows: [['src', 'st', 'async', { rate: 2.5 }], ['st', 'wh', 'write', { rate: 1.5 }]],
      m: { mode: 'Stream', fresh: ['Seconds', 'good'], cost: ['Higher, always on', 'warn'] },
      text: `**Stream processing** handles each event (or small window of events) as it arrives: fraud detection on a card swipe, live dashboards, recommendations that update with each click.

Fresh results, but the job runs forever, must handle late and out-of-order events, and keeps state that has to survive crashes.`,
    },
    {
      title: 'Lab: pick for the use case', tag: 'Lab', show: ['src', 'lake', 'm1', 'm2', 'red', 'st', 'wh'],
      lab: {
        title: 'Use case',
        controls: [{ id: 'u', type: 'select', label: 'Need', options: [['report', 'Monthly revenue report'], ['fraud', 'Block fraudulent card payments'], ['train', 'Retrain a recommendation model nightly'], ['live', 'Live “trending now” list']], value: 'report' }],
        run(v) {
          const stream = v.u === 'fraud' || v.u === 'live';
          return {
            state: stream ? { lake: 'dim', m1: 'dim', m2: 'dim', red: 'dim', st: 'focus' } : { st: 'dim', red: 'focus' },
            flows: stream ? [['src', 'st', 'async', { rate: 2.5 }], ['st', 'wh', 'write', { rate: 1.5 }]] : [['src', 'lake', 'write', { rate: 2 }], ['lake', 'm1', 'read', { rate: 0.6 }], ['lake', 'm2', 'read', { rate: 0.6 }], ['m1', 'red', 'data'], ['m2', 'red', 'data'], ['red', 'wh', 'write', { rate: 0.4 }]],
            m: { mode: stream ? 'Stream' : 'Batch', fresh: stream ? ['Seconds', 'good'] : ['Hours', 'warn'], cost: stream ? ['Higher', 'warn'] : ['Lower', 'good'] },
            out: tx({ report: 'Nobody needs it before tomorrow. Batch is cheaper and easy to re-run.', fraud: 'Must decide in ~100 ms, before the payment completes: stream.', train: 'Big compute over all history once a day: batch.', live: 'Must reflect the last few minutes: stream with windows.' }[v.u], { report: 'Chẳng ai cần nó trước ngày mai. Batch rẻ hơn và dễ chạy lại.', fraud: 'Phải quyết định trong ~100 ms, trước khi thanh toán hoàn tất: stream.', train: 'Tính toán lớn trên toàn bộ lịch sử mỗi ngày một lần: batch.', live: 'Phải phản ánh vài phút gần nhất: stream có cửa sổ.' }[v.u]),
          };
        },
      },
      text: `Choose each use case. Freshness requirements decide: if the answer is needed within seconds, stream it; otherwise batch is usually cheaper and simpler.

Many companies run both (**Lambda architecture**) or treat everything as a stream and replay history when needed (**Kappa architecture**, often on Kafka).`,
      key: 'Ask “how fresh must the answer be?” before choosing batch or stream.',
    },
  ],
};

const windows = {
  id: 'stream-windows',
  title: 'Streams: Windows, Watermarks & Late Events',
  mins: 8,
  summary: 'Counting “clicks per minute” sounds easy until events arrive late and out of order.',
  learn: ['Event time vs processing time', 'Tumbling, sliding and session windows', 'Watermarks', 'Handling late events'],
  metrics: [{ id: 'win', label: 'Window' }, { id: 'wait', label: 'Waits for stragglers' }, { id: 'dropped', label: 'Late events dropped' }, { id: 'delay', label: 'Result delay' }],
  nodes: {
    ph: { t: 'phone', x: 10, y: 50, label: 'Phones', sub: 'some offline' },
    k: { t: 'stream', x: 36, y: 50, label: 'Kafka topic' },
    j: { t: 'worker', x: 62, y: 50, label: 'Window job', sub: 'count per minute' },
    out: { t: 'chart', x: 88, y: 50, label: 'Clicks / minute' },
  },
  steps: [
    {
      title: 'Event time vs processing time', tag: 'Concept', show: ['ph', 'k', 'j', 'out'],
      flows: [['ph', 'k', 'async', { rate: 2 }], ['k', 'j', 'async', { rate: 2 }], ['j', 'out', 'write', { rate: 0.4 }]],
      notes: [{ x: 18, y: 76, text: 'click at 12:00:58 (event time) → arrives 12:03:10 (phone was in a tunnel)', w: 560 }],
      m: { win: '1 min tumbling', wait: '—', dropped: '—', delay: '—' },
      text: `Each event has an **event time** (when it happened) and a **processing time** (when your job sees it). Phones go offline, networks retry, partitions lag, so events arrive late and out of order.

To count "clicks between 12:00 and 12:01" correctly, you must group by event time and decide how long to wait.`,
    },
    {
      title: 'Lab: watermarks', tag: 'Lab', notes: [],
      lab: {
        title: 'Window settings',
        controls: [
          { id: 'w', type: 'select', label: 'Window type', options: [['tumbling', 'Tumbling (fixed, no overlap)'], ['sliding', 'Sliding (overlapping)'], ['session', 'Session (gap-based)']], value: 'tumbling' },
          { id: 'wm', label: 'Watermark: wait for late events', min: 0, max: 120, step: 5, value: 10, fmt: (v) => v + ' s' },
        ],
        run(v) {
          const dropped = Math.max(0.2, 14 * Math.exp(-v.wm / 20));
          return {
            set: { j: { sub: v.w + ' · watermark ' + v.wm + ' s' } },
            flows: [['ph', 'k', 'async', { rate: 2 }], ['k', 'j', 'async', { rate: 2 }], ['j', 'out', 'write', { rate: 0.4 }], ['k', 'j', 'fail', { rate: dropped / 8 }]],
            m: { win: { tumbling: '1 min tumbling', sliding: '1 min every 10 s', session: '30 s inactivity gap' }[v.w], wait: v.wm + ' s', dropped: [dropped.toFixed(1) + '%', grade(dropped, 2, 8)], delay: [(60 + v.wm) + ' s', grade(v.wm, 30, 90)] },
            out: tx('A <b>watermark</b> says “I believe all events up to time T have arrived”. Waiting longer catches more stragglers but delays every result. Very late events can update a result later or go to a side output.', '<b>Watermark</b> nói “tôi tin mọi sự kiện tới thời điểm T đã đến”. Chờ lâu hơn bắt được nhiều sự kiện muộn hơn nhưng làm trễ mọi kết quả. Sự kiện cực muộn có thể cập nhật kết quả sau hoặc đi ra một luồng phụ.'),
          };
        },
      },
      text: `A **watermark** is the job's estimate that "no more events older than T will arrive". When the watermark passes the end of a window, the window's result is emitted.

Slide it: a short wait gives fast but incomplete counts; a long wait is accurate but slow. **Tumbling** windows don't overlap, **sliding** windows do, **session** windows close after a gap of inactivity.`,
      key: 'Streaming is a trade-off between completeness and latency. Make it explicit with watermarks and a late-data policy.',
    },
  ],
};

const es = {
  id: 'event-sourcing-cqrs',
  title: 'Event Sourcing, CQRS & CDC',
  mins: 9,
  summary: 'Store every change as an event, build read models from them, and stream database changes to everything else.',
  learn: ['Event sourcing', 'CQRS: separate write and read models', 'Change data capture (CDC)', 'Rebuilding derived data'],
  metrics: [{ id: 'truth', label: 'Source of truth' }, { id: 'views', label: 'Read models' }],
  nodes: {
    cmd: { t: 'user', x: 9.5, y: 50, label: 'Commands', sub: 'deposit · withdraw' },
    w: { t: 'service', x: 30, y: 50, label: 'Write model' },
    log: { t: 'stream', x: 54, y: 50, label: 'Event log', sub: 'append-only' },
    v1: { t: 'db', x: 84, y: 16, label: 'Balance view' }, v2: { t: 'search', x: 84, y: 50, label: 'Search index' }, v3: { t: 'chart', x: 84, y: 84, label: 'Analytics' },
    db: { t: 'db', x: 30, y: 50, label: 'Postgres', sub: 'normal tables' },
    cdc: { t: 'worker', x: 54, y: 50, label: 'CDC (Debezium)', sub: 'reads the WAL' },
  },
  steps: [
    {
      title: 'Event sourcing', tag: 'Pattern', show: ['cmd', 'w', 'log'],
      flows: [['cmd', 'w', 'req'], ['w', 'log', 'write']],
      notes: [{ x: 40, y: 72, title: 'Account 42', text: '1 Opened         balance 0\n2 Deposited 100  balance 100\n3 Withdrew 30    balance 70', w: 300 }],
      m: { truth: 'The event log', views: '—' },
      text: `Instead of storing only the current balance, store **every change** as an immutable event: Opened, Deposited 100, Withdrew 30. The current state is derived by replaying the events.

You get a perfect audit trail, can answer "what was the balance last Tuesday?", and can fix bugs by replaying with corrected code.`,
    },
    {
      title: 'CQRS: many read models', tag: 'Pattern', add: ['v1', 'v2', 'v3'], notes: [],
      flows: [['cmd', 'w', 'req'], ['w', 'log', 'write'], ['log', 'v1', 'async'], ['log', 'v2', 'async'], ['log', 'v3', 'async']],
      m: { views: '3 projections' },
      text: `**CQRS** (Command Query Responsibility Segregation) separates writing from reading. Commands go through the write model; queries hit **read models** built for them: a balance table, a search index, an analytics store, each fed by the events.

Each read model can be scaled, changed or **rebuilt from scratch** by replaying the log. The cost: read models are eventually consistent and there's more machinery.`,
    },
    {
      title: 'Change data capture', tag: 'Pattern', show: ['cmd', 'db', 'cdc', 'v1', 'v2', 'v3'],
      flows: [['cmd', 'db', 'write'], ['db', 'cdc', 'data', { edge: { label: 'WAL / binlog' } }], ['cdc', 'v1', 'async'], ['cdc', 'v2', 'async'], ['cdc', 'v3', 'async']],
      set: { v1: { label: 'Cache invalidation', t: 'cache' } },
      m: { truth: 'The database', views: 'Fed by CDC' },
      text: `Not ready for full event sourcing? **CDC** reads the database's own replication log and turns every insert/update/delete into an event, with no app changes.

It's the reliable way to keep a search index, cache, data warehouse or other services in sync with a database, instead of "dual writes" from the app that drift apart.`,
      key: 'One source of truth, many derived views fed by a log. If a view is wrong, rebuild it from the log.',
    },
  ],
};

export default {
  id: 'm18',
  title: 'Data Processing',
  level: 3,
  blurb: 'Batch vs stream, windows and watermarks, event sourcing, CQRS and change data capture.',
  lessons: [batch, windows, es],
  quiz: [
    { q: 'Blocking a fraudulent card payment before it completes needs…', o: ['A nightly batch job', 'Stream processing', 'A monthly report', 'A bigger data lake'], a: 1, e: 'The decision must be made within milliseconds of the event.' },
    { q: 'What does a watermark represent?', o: ['A copyright notice', 'The job’s estimate that all events up to time T have arrived', 'The maximum throughput', 'The Kafka offset'], a: 1, e: 'When the watermark passes a window’s end, the window is emitted.' },
    { q: 'In event sourcing, the source of truth is…', o: ['The latest snapshot table', 'The append-only log of events', 'The cache', 'The search index'], a: 1, e: 'Current state is derived by replaying events.' },
    { q: 'Best way to keep Elasticsearch in sync with Postgres?', o: ['The app writes to both (dual writes)', 'Change data capture from the Postgres WAL', 'Nightly full copy only', 'Manual exports'], a: 1, e: 'CDC captures every committed change in order without dual-write drift.' },
  ],
};
