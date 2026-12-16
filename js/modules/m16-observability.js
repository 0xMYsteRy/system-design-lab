import { pct, num, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const SYMPT = {
  slow: ['Checkout p99 went from 200 ms to 2 s', 'trace', 'A trace shows the time: 1.7 s inside the call to the fraud service.'],
  errors: ['Error rate jumped to 5% at 14:02', 'metric', 'A metric shows when and how much; the deploy marker at 14:01 points at the cause.'],
  why: ['One customer says their order failed', 'log', 'Search logs by their order ID: “card declined: insufficient funds”.'],
};
const pillars = {
  id: 'logs-metrics-traces',
  title: 'Logs, Metrics & Traces',
  mins: 9,
  summary: 'The three signals for understanding a running system, and which one answers which question.',
  learn: ['Metrics: numbers over time', 'Logs: events with detail', 'Distributed traces across services', 'Correlation IDs'],
  metrics: [{ id: 'sig', label: 'Best signal' }, { id: 'q', label: 'Answers' }],
  nodes: {
    gw: { t: 'gateway', x: 10, y: 50, label: 'Gateway', sub: 'trace-id 7f3a' },
    o: { t: 'service', x: 34, y: 50, label: 'Orders' },
    f: { t: 'shield', x: 60, y: 22, label: 'Fraud check' }, p: { t: 'card', x: 60, y: 78, label: 'Payments' },
    db: { t: 'db', x: 86, y: 50, label: 'DB' },
    m: { t: 'chart', x: 34, y: 14, label: 'Metrics', sub: 'Prometheus' }, l: { t: 'doc', x: 34, y: 86, label: 'Logs', sub: 'Loki / ELK' }, t: { t: 'clock', x: 86, y: 14, label: 'Traces', sub: 'Jaeger / Tempo' },
  },
  steps: [
    {
      title: 'Metrics', tag: 'Signal 1', show: ['gw', 'o', 'f', 'p', 'db', 'm'],
      flows: [['gw', 'o', 'req'], ['o', 'f', 'req'], ['o', 'p', 'req'], ['p', 'db', 'write'], ['o', 'm', 'ctrl', { rate: 0.4 }], ['p', 'm', 'ctrl', { rate: 0.4 }]],
      m: { sig: 'Metrics', q: 'Is something wrong? How much? Since when?' },
      text: `**Metrics** are cheap numbers sampled over time: request rate, error rate, latency percentiles, CPU, queue depth. Dashboards and alerts are built on them.

Start with **RED** for every service (Rate, Errors, Duration) and **USE** for resources (Utilisation, Saturation, Errors).`,
    },
    {
      title: 'Logs', tag: 'Signal 2', add: ['l'],
      flows: [['gw', 'o', 'req'], ['o', 'f', 'req'], ['o', 'p', 'req'], ['o', 'l', 'async', { rate: 0.6 }], ['p', 'l', 'async', { rate: 0.6 }], ['f', 'l', 'async', { rate: 0.4 }]],
      notes: [{ x: 48, y: 88, text: '{"level":"error","trace":"7f3a","order":812,"msg":"card declined"}', w: 500 }],
      m: { sig: 'Logs', q: 'What exactly happened to this request?' },
      text: `**Logs** record individual events with full detail. Make them **structured** (JSON with fields), include a request or trace ID, and never log secrets or personal data you don't need.

Logs are the most detailed signal and the most expensive to store at scale, so sample noisy debug logs.`,
    },
    {
      title: 'Distributed traces', tag: 'Signal 3', add: ['t'], hide: ['l'], notes: [{ x: 2, y: 66, title: 'Trace 7f3a (waterfall)', text: 'gateway   ████████████████████ 1,920 ms\n orders    ███████████████████  1,880 ms\n  fraud     █████████████████    1,710 ms  ← here\n  payments              ██        150 ms', w: 470 }],
      flows: [['gw', 'o', 'req'], ['o', 'f', 'req', { rate: 0.5 }], ['o', 'p', 'req'], ['gw', 't', 'ctrl', { rate: 0.3 }], ['o', 't', 'ctrl', { rate: 0.3 }], ['f', 't', 'ctrl', { rate: 0.3 }]],
      state: { f: 'hot' },
      m: { sig: 'Traces', q: 'Where did the time go across services?' },
      text: `A **trace** follows one request through every service. Each hop is a **span** with start time and duration, linked by a trace ID passed in headers (OpenTelemetry standardises this).

The waterfall instantly shows which service ate the time, something no single service's logs can tell you.`,
    },
    {
      title: 'Lab: which signal?', tag: 'Lab', state: {}, notes: [], add: ['l'],
      lab: {
        title: 'Investigate',
        controls: [{ id: 's', type: 'select', label: 'Symptom', options: Object.entries(SYMPT).map(([k, v]) => [k, v[0]]), value: 'slow' }],
        run(v) {
          const [, sig, ans] = SYMPT[v.s];
          const id = { metric: 'm', log: 'l', trace: 't' }[sig];
          return { state: { m: 'dim', l: 'dim', t: 'dim', [id]: 'focus', f: v.s === 'slow' ? 'hot' : undefined }, m: { sig: { metric: 'Metrics', log: 'Logs', trace: 'Traces' }[sig], q: ans } };
        },
      },
      text: `Pick each symptom and see which signal answers it fastest. In practice you move between them: a **metric** alert fires, a **trace** shows which service, **logs** for that trace ID show why.`,
      key: 'Propagate one trace ID through every service and include it in every log line. It ties all three signals together.',
    },
  ],
};

const slos = {
  id: 'slos-alerting',
  title: 'SLIs, SLOs, Alerts & Postmortems',
  mins: 8,
  summary: 'Define “working” in numbers, alert on burning the error budget, and learn from every incident.',
  learn: ['SLI, SLO and SLA', 'Error-budget burn rate alerts', 'Alert on symptoms, not causes', 'Blameless postmortems'],
  metrics: [{ id: 'slo', label: 'SLO' }, { id: 'burn', label: 'Burn rate' }, { id: 'left', label: 'Budget left (30 days)' }, { id: 'page', label: 'Page someone?' }],
  nodes: {
    svc: { t: 'service', x: 20, y: 50, label: 'Checkout API' },
    sli: { t: 'chart', x: 52, y: 50, label: 'SLI', sub: '% requests < 300 ms & OK' },
    al: { t: 'bell', x: 84, y: 50, label: 'Alerting', sub: 'burn-rate rules' },
  },
  steps: [
    {
      title: 'SLI, SLO, SLA', tag: 'Concept', show: ['svc', 'sli', 'al'],
      flows: [['svc', 'sli', 'ctrl'], ['sli', 'al', 'ctrl', { rate: 0.5 }]],
      notes: [{ x: 12, y: 74, text: 'SLI: measured good/total · SLO: target 99.9% / 30 days · SLA: contract with penalties', w: 640 }],
      m: { slo: '99.9% / 30 d', burn: '1×', left: '100%', page: 'No' },
      text: `An **SLI** (indicator) is a measurement of good behaviour, like "share of requests that succeed in under 300 ms". An **SLO** (objective) is the internal target: 99.9% over 30 days. An **SLA** is a contract with customers, usually looser than the SLO, with money attached.

The gap between 100% and the SLO is the **error budget**.`,
    },
    {
      title: 'Lab: burn-rate alerting', tag: 'Lab',
      lab: {
        title: 'Current error rate',
        controls: [{ id: 'err', label: 'Bad requests right now', min: 0, max: 50, step: 0.1, value: 0.5, fmt: (v) => v.toFixed(1) + '%' }, { id: 'hours', label: 'For how long', min: 1, max: 72, step: 1, value: 2, fmt: (v) => v + ' h' }],
        run(v) {
          const budget = 0.001;
          const burn = (v.err / 100) / budget;
          const used = burn * v.hours / (30 * 24);
          const left = Math.max(0, 1 - used);
          const page = burn >= 14.4 ? 'Page now (fast burn)' : burn >= 6 ? 'Page (sustained burn)' : burn > 1 ? 'Ticket, not a page' : 'No';
          return {
            state: { al: burn >= 6 ? 'bad' : burn > 1 ? 'hot' : 'ok', sli: burn > 1 ? 'hot' : undefined },
            m: { slo: '99.9% / 30 d', burn: [burn.toFixed(1) + '×', grade(burn, 1.01, 6)], left: [pct(left), grade(1 - left, 0.5, 0.9)], page: [page, burn >= 6 ? 'bad' : burn > 1 ? 'warn' : 'good'] },
            out: tx(`At ${burn.toFixed(1)}× burn, the whole month’s budget is gone in <b>${burn > 0 ? num(30 * 24 / burn) : '∞'} hours</b>.`, `Với burn ${burn.toFixed(1)}×, ngân sách cả tháng cạn trong <b>${burn > 0 ? num(30 * 24 / burn) : '∞'} giờ</b>.`),
          };
        },
      },
      text: `**Burn rate** is how fast you're spending the error budget: 1× uses it exactly over 30 days. A 14× burn empties it in about two days, so page someone. A 2× burn is a ticket for working hours.

Try 0.5% errors for 2 hours, then 5% for 1 hour.`,
      key: 'Alert on user-visible symptoms (SLO burn), not on every CPU spike. Every page should need a human, now.',
    },
    {
      title: 'Incidents & postmortems', tag: 'Practice', lab: null, state: {},
      notes: [{ x: 6, y: 70, title: 'Blameless postmortem', text: 'timeline · impact · root causes (plural)\nwhat went well · what was lucky\naction items with owners and dates', w: 400 }],
      m: { slo: '—', burn: '—', left: '—', page: '—' },
      text: `During an incident, one person coordinates, others investigate, and someone communicates with users. **Mitigate first** (roll back, fail over, shed load), diagnose later.

Afterwards, write a **blameless postmortem**: focus on how the system allowed the failure, not who pressed the button. The action items are how reliability actually improves.`,
    },
  ],
};

export default {
  id: 'm16',
  title: 'Observability',
  level: 3,
  blurb: 'Logs, metrics and traces, SLOs and burn-rate alerting, and learning from incidents.',
  lessons: [pillars, slos],
  quiz: [
    { q: 'p99 latency doubled and you need to know which of 8 services is responsible. Best signal?', o: ['CPU metrics', 'A distributed trace', 'Access logs of the gateway', 'An SLA'], a: 1, e: 'Traces show time spent in each service for a request.' },
    { q: 'What ties logs, metrics and traces together?', o: ['A shared database', 'A trace/correlation ID propagated through every call', 'The same dashboard colour', 'NTP'], a: 1, e: 'With one ID in every log line and span, you can jump between signals.' },
    { q: 'SLO 99.9% over 30 days; current error rate 1.44%. Burn rate?', o: ['1.4×', '14.4×', '144×', '0.14×'], a: 1, e: '1.44% ÷ 0.1% budget = 14.4×: the month’s budget is gone in about 2 days.' },
    { q: 'Which alert is best practice?', o: ['CPU > 70% on any host', 'Error budget burning fast for checkout', 'Disk > 50%', 'Any log line with WARN'], a: 1, e: 'Alert on user-visible symptoms; causes belong on dashboards.' },
  ],
};
