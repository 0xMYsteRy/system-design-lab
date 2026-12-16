import { num, bytes, ms, pct, table, grade, gbps } from '../util.js';
import { tx } from '../i18n.js';

const LADDER = [
  ['l1', 'L1 cache read', 1e-9, '1 ns'],
  ['ram', 'RAM read', 100e-9, '100 ns'],
  ['ssd', 'SSD random read', 100e-6, '100 µs'],
  ['dc', 'Network, same datacenter', 0.5e-3, '0.5 ms'],
  ['hdd', 'Disk seek (HDD)', 10e-3, '10 ms'],
  ['ocean', 'Round trip across an ocean', 150e-3, '150 ms'],
];
function human(sec) {
  const s = sec / 1e-9; // seconds if L1 = 1s
  if (s < 60) return Math.round(s) + ' seconds';
  if (s < 3600) return Math.round(s / 60) + ' minutes';
  if (s < 86400) return Math.round(s / 3600) + ' hours';
  if (s < 86400 * 365) return Math.round(s / 86400) + ' days';
  return (s / 86400 / 365).toFixed(1) + ' years';
}

const numbers = {
  id: 'numbers-to-know',
  title: 'Numbers Every Engineer Should Know',
  mins: 7,
  summary: 'The handful of latencies, sizes and time constants that make every estimate possible.',
  learn: ['The latency ladder from CPU cache to oceans', 'Data sizes and powers of two', 'Seconds in a day and a month', 'Why memory beats disk beats network'],
  metrics: [{ id: 'op', label: 'Operation' }, { id: 'real', label: 'Real time' }, { id: 'human', label: 'If L1 = 1 second' }],
  nodes: Object.fromEntries(LADDER.map(([id, label, , sub], i) => [id, { t: ['gpu', 'gpu', 'disk', 'server', 'disk', 'cdn'][i], x: 16 + (i % 3) * 34, y: i < 3 ? 30 : 70, label, sub }])),
  steps: [
    {
      title: 'Why memorize numbers?', tag: 'Concept', show: LADDER.map((l) => l[0]), flows: [],
      edges: [['l1', 'ram', { label: '×100' }], ['ram', 'ssd', { label: '×1,000' }], ['ssd', 'dc', { label: '×5' }], ['dc', 'hdd', { label: '×20' }], ['hdd', 'ocean', { label: '×15' }]],
      m: { op: '—', real: '—', human: '—' },
      text: `Every estimate depends on a few physical facts: how long it takes to read memory, read a disk, or send a packet across the world.

You don't need exact values. You need the **order of magnitude**, because the gaps between them are huge: each row here is roughly 100 to 1,000 times slower than the one before.`,
      key: 'Memory is nanoseconds, SSD is microseconds, network and disks are milliseconds.',
    },
    {
      title: 'Memory is fast', tag: 'Ladder', state: { l1: 'focus', ram: 'focus' },
      m: { op: 'RAM read', real: '100 ns', human: '1.7 minutes' },
      text: `CPU caches answer in about **1 nanosecond**, main memory in about **100 ns**. Reading 1 MB sequentially from memory takes roughly 10 microseconds.

This is why caches like Redis, which keep data in RAM, can answer in well under a millisecond.`,
    },
    {
      title: 'Disks and the network are slow', tag: 'Ladder', state: { ssd: 'focus', dc: 'focus', hdd: 'hot', ocean: 'hot' },
      m: { op: 'Ocean round trip', real: '150 ms', human: '4.8 years' },
      text: `An SSD random read is about **100 µs**. A round trip inside one datacenter is about **0.5 ms**. An old spinning disk seek is **10 ms**. A round trip from Vietnam to the US is about **150 ms**, fixed by the speed of light.

Doing several cross-ocean round trips per page load is a design bug, not a tuning issue.`,
      key: 'You can buy faster CPUs. You cannot buy a faster speed of light. Move data closer instead.',
    },
    {
      title: 'Sizes and powers of two', tag: 'Cheat sheet', state: {},
      notes: [{ x: 6, y: 10, title: 'Sizes', text: '2^10 ≈ 1 thousand   KB\n2^20 ≈ 1 million    MB\n2^30 ≈ 1 billion    GB\n2^40 ≈ 1 trillion   TB\n2^50                PB', w: 300 },
        { x: 40, y: 10, title: 'Typical objects', text: 'char (UTF-8 ASCII)   1 B\nUUID / ID           16 B\ntweet-sized text  ~300 B\nweb page HTML     ~100 KB\nphoto (compressed)   2 MB\n1 min HD video     ~50 MB', w: 310 },
        { x: 75, y: 10, title: 'Time', text: '1 day   = 86,400 s\n        ≈ 10^5 s\n1 month ≈ 2.5M s\n1 year  ≈ 30M s', w: 220 }],
      show: [],
      m: { op: '—', real: '—', human: '—' },
      text: `Round aggressively: a day has 86,400 seconds, call it **100,000**. A million requests per day is therefore about **10 per second**.

Know the size of common objects. These two tables, plus the latency ladder, cover most interview estimates.`,
      key: '**1M requests/day ≈ 12 req/s.** Memorize this one; you will use it constantly.',
    },
    {
      title: 'Lab: feel the scale', tag: 'Lab', show: LADDER.map((l) => l[0]), notes: [],
      lab: {
        title: 'Pick an operation',
        controls: [{ id: 'op', type: 'select', label: 'Operation', options: LADDER.map(([id, label]) => [id, label]), value: 'ssd' }],
        run(v) {
          const row = LADDER.find((r) => r[0] === v.op);
          const state = {};
          for (const r of LADDER) state[r[0]] = r[0] === v.op ? 'focus' : 'dim';
          return {
            state,
            m: { op: row[1], real: row[3], human: human(row[2]) },
            out: tx(`If reading the CPU cache took <b>1 second</b>, a <b>${row[1].toLowerCase()}</b> would take <span class="big">${human(row[2])}</span>`, `Nếu đọc CPU cache mất <b>1 giây</b>, thì <b>${row[1].toLowerCase()}</b> sẽ mất <span class="big">${human(row[2])}</span>`),
          };
        },
      },
      text: `Scale everything so that an L1 cache read takes one second, and the differences become intuitive. Pick each operation in turn.

Keep this picture in mind when someone suggests "just call the other service" inside a loop.`,
    },
  ],
};

/* ---------- QPS & servers ---------- */
const SERVERS = ['s1', 's2', 's3', 's4', 's5', 's6'];
const qps = {
  id: 'napkin-traffic',
  title: 'Napkin Math: Traffic & Servers',
  mins: 9,
  summary: 'Turn "10 million users" into requests per second and a server count, the four-step way.',
  learn: ['The 4-step estimation workflow', 'From daily users to average and peak QPS', 'Servers needed, with headroom', 'Sanity-checking your answer'],
  metrics: [{ id: 'avg', label: 'Average QPS' }, { id: 'peak', label: 'Peak QPS' }, { id: 'servers', label: 'Servers needed' }],
  nodes: {
    u: { t: 'users', x: 10, y: 50, label: 'Daily users', sub: '10M' },
    lb: { t: 'lb', x: 34, y: 50, label: 'Load balancer' },
    s1: { t: 'server', x: 62, y: 14, label: 'Server 1' }, s2: { t: 'server', x: 62, y: 38, label: 'Server 2' }, s3: { t: 'server', x: 62, y: 62, label: 'Server 3' },
    s4: { t: 'server', x: 62, y: 86, label: 'Server 4' }, s5: { t: 'server', x: 86, y: 26, label: 'Server 5' }, s6: { t: 'server', x: 86, y: 50, label: 'Server 6' },
    more: { t: 'chip', x: 86, y: 76, label: '+ more' },
  },
  steps: [
    {
      title: 'Step 1: clarify', tag: 'Workflow', show: ['u'], flows: [],
      notes: [{ x: 26, y: 30, title: 'Ask before you calculate', text: 'How many daily active users?\nHow many requests does one user make?\nRead-heavy or write-heavy?\nWhen is the peak, and how big?', w: 380 }],
      text: `Estimation is a workflow: **clarify, assume, calculate, validate**. First, ask what the numbers are. If the interviewer won't say, propose them.

Let's size a social app: **10 million daily active users (DAU)**.`,
      key: 'State every assumption out loud. A wrong assumption that is visible is easy to fix; a hidden one ruins the answer.',
    },
    {
      title: 'Step 2: assume', tag: 'Workflow',
      notes: [{ x: 26, y: 30, title: 'Assumptions', text: 'DAU                   10M\nrequests per user     20 / day\npeak traffic          3× average\none server handles    1,000 req/s', w: 360 }],
      text: `Make simple, round assumptions. Each user opens the app a few times and makes about **20 requests a day**. Traffic peaks in the evening at about **3× the average**.

A typical app server running a simple API can handle on the order of **1,000 requests per second**.`,
    },
    {
      title: 'Step 3: calculate QPS', tag: 'Workflow', show: ['u', 'lb'], flows: [['u', 'lb', 'req', { rate: 2 }]],
      notes: [{ x: 22, y: 68, title: 'Math', text: '10M × 20 = 200M requests/day\n200M ÷ 100,000 s ≈ 2,000 req/s average\n× 3 peak        ≈ 6,000 req/s peak', w: 380 }],
      m: { avg: '2,300', peak: '7,000' },
      text: `Requests per day divided by seconds per day. Use **10^5** for the seconds: 200M ÷ 100K = **2,000 requests per second** on average (the exact answer is 2,315; close enough).

Peak is what you must survive, so multiply: about **6,000–7,000 req/s**.`,
    },
    {
      title: 'Step 3: servers', tag: 'Workflow', add: ['s1', 's2', 's3', 's4', 's5', 's6', 'more'],
      flows: [['u', 'lb', 'req', { rate: 2 }], ...SERVERS.map((s) => ['lb', s, 'req', { rate: 0.5 }])],
      notes: [{ x: 2, y: 76, title: 'Servers', text: '7,000 ÷ 1,000 = 7 at 100% busy\nrun at ~70% → 10 servers\n+ spares for failure → ~12', w: 330 }],
      m: { servers: '10–12' },
      text: `Divide peak QPS by what one server can handle, then add **headroom**. Servers at 100% are slow (remember queues), so target about 70%.

Add a little more so you can lose a server or a whole zone during the peak.`,
    },
    {
      title: 'Lab: size your own app', tag: 'Lab', notes: [],
      lab: {
        title: 'Traffic calculator',
        controls: [
          { id: 'dau', label: 'Daily active users', min: 0, max: 40, step: 1, value: 20, fmt: (v) => num(dauOf(v)) },
          { id: 'rpu', label: 'Requests per user per day', min: 1, max: 200, step: 1, value: 20 },
          { id: 'peak', label: 'Peak ÷ average', min: 1, max: 6, step: 0.5, value: 3, fmt: (v) => v + '×' },
          { id: 'cap', label: 'One server handles', min: 100, max: 10000, step: 100, value: 1000, fmt: (v) => num(v) + ' req/s' },
        ],
        run(v) {
          const dau = dauOf(v.dau);
          const perDay = dau * v.rpu;
          const avg = perDay / 86400;
          const peak = avg * v.peak;
          const need = Math.max(2, Math.ceil(peak / (v.cap * 0.7)));
          const shown = Math.min(6, need);
          const show = ['u', 'lb', ...SERVERS.slice(0, shown)];
          if (need > 6) show.push('more');
          return {
            show,
            set: { u: { sub: num(dau) }, more: { label: `+ ${need - 6} more` } },
            flows: [['u', 'lb', 'req', { rate: Math.min(4, 0.5 + Math.log10(peak + 1) * 0.6) }], ...SERVERS.slice(0, shown).map((s) => ['lb', s, 'req', { rate: 0.5 }])],
            m: { avg: num(avg) + ' /s', peak: [num(peak) + ' /s', grade(peak, 50000, 500000)], servers: String(need) },
            out: table([[tx('Requests per day', 'Request mỗi ngày'), num(perDay)], [tx('Average', 'Trung bình'), num(avg) + ' req/s'], [tx('Peak', 'Đỉnh'), num(peak) + ' req/s'], [tx('Servers at 70% load', 'Số server ở mức tải 70%'), need]]),
          };
        },
      },
      text: `Try a small startup (100K users) and a giant (500M users). Notice that a small app fits on **two servers** (two only for redundancy), while the giant needs hundreds.

Change the per-server capacity too: a heavy endpoint that handles only 200 req/s changes the answer a lot.`,
    },
    {
      title: 'Step 4: validate', tag: 'Workflow', lab: null,
      notes: [{ x: 4, y: 76, title: 'Rules of thumb', text: 'read : write often 10:1 to 100:1\npeak ≈ 2–3× average (spiky apps more)\n80% of traffic hits 20% of data\none box: ~1K-10K simple req/s', w: 360, cls: 'ok' }],
      text: `Sanity-check the result. Does 12 servers for 10M users sound plausible? Yes. If you had gotten 12,000 servers, you probably slipped a factor of 1,000 somewhere.

Compare with known systems and rules of thumb, and say which assumption the answer is most sensitive to.`,
      key: 'Round numbers, show your work, state assumptions, sanity-check. The process matters more than the exact digits.',
    },
  ],
};
function dauOf(v) { return Math.round(Math.pow(10, 4 + v * 0.11) / 1000) * 1000; }

/* ---------- storage & bandwidth ---------- */
const storage = {
  id: 'napkin-storage',
  title: 'Storage & Bandwidth Estimation',
  mins: 9,
  summary: 'How much disk and network a system needs per day, per year, and after replication.',
  learn: ['Estimating text vs media storage', 'Retention and replication multipliers', 'Ingress vs egress bandwidth', 'Why media dominates everything'],
  metrics: [{ id: 'day', label: 'New data / day' }, { id: 'total', label: 'Total stored' }, { id: 'in', label: 'Upload bandwidth' }, { id: 'out', label: 'Download bandwidth' }],
  nodes: {
    u: { t: 'users', x: 10, y: 50, label: 'Users' },
    api: { t: 'service', x: 38, y: 50, label: 'Post service' },
    db: { t: 'db', x: 70, y: 22, label: 'Metadata DB', sub: 'text, IDs' },
    obj: { t: 'storage', x: 70, y: 78, label: 'Object store', sub: 'photos' },
    r1: { t: 'chip', x: 90, y: 66, label: 'copy 2' }, r2: { t: 'chip', x: 90, y: 90, label: 'copy 3' },
  },
  steps: [
    {
      title: 'Text is small', tag: 'Estimate', show: ['u', 'api', 'db'],
      flows: [['u', 'api', 'write', { rate: 1 }], ['api', 'db', 'write', { rate: 1 }]],
      notes: [{ x: 6, y: 72, title: 'One post', text: 'id 8B + user 8B + time 8B + text ~300B\n≈ 0.5 KB with overhead\n10M users × 2 posts = 20M posts/day\n20M × 0.5 KB = 10 GB/day', w: 400 }],
      m: { day: '10 GB' },
      text: `Start with what one record looks like and add up its fields. A short text post with its IDs and timestamp is about **half a kilobyte**.

20 million posts a day is only **10 GB per day**. Text rarely drives storage cost.`,
    },
    {
      title: 'Media is huge', tag: 'Estimate', add: ['obj'],
      flows: [['u', 'api', 'write', { rate: 1 }], ['api', 'db', 'write', { rate: 1 }], ['api', 'obj', 'write', { rate: 0.6 }]],
      notes: [{ x: 6, y: 72, title: 'Photos', text: '20% of posts have a 2 MB photo\n20M × 0.2 × 2 MB = 8 TB/day\n800× more than the text!', w: 360, cls: 'warn' }],
      m: { day: '8 TB' }, state: { obj: 'hot' },
      text: `If one post in five has a 2 MB photo, that is **8 TB per day**: 800 times more than all the text.

This is why photos and videos go to cheap **object storage**, while the database keeps only metadata and a URL.`,
      key: 'Find the biggest term and estimate it carefully. Small terms can be rounded away.',
    },
    {
      title: 'Retention and replication', tag: 'Multipliers', add: ['r1', 'r2'], state: {},
      flows: [['api', 'obj', 'write', { rate: 0.6 }], ['obj', 'r1', 'data', { rate: 0.6 }], ['obj', 'r2', 'data', { rate: 0.6 }]],
      notes: [{ x: 6, y: 72, title: 'Over time', text: '8 TB/day × 365 = ~3 PB per year\nkeep 5 years       = 15 PB\n× 3 copies         = 45 PB raw', w: 360 }],
      m: { total: '45 PB' },
      text: `Multiply by how long you keep data (**retention**) and how many copies you store (**replication**, usually 3 for durability).

A modest 8 TB per day becomes **45 petabytes** of raw disk after five years with three copies.`,
    },
    {
      title: 'Bandwidth: in and out', tag: 'Estimate', show: ['u', 'api', 'db', 'obj'],
      flows: [['u', 'api', 'write', { rate: 0.6 }], ['api', 'obj', 'write', { rate: 0.6 }], ['obj', 'u', 'read', { rate: 3, edge: { label: 'reads ≫ writes' } }]],
      notes: [{ x: 4, y: 8, title: 'Bandwidth', text: 'ingress: 8 TB / 86,400 s ≈ 93 MB/s\negress: each photo viewed ~30×\n        ≈ 2.8 GB/s ≈ 22 Gbps', w: 340 }],
      m: { in: '0.7 Gbps', out: '22 Gbps' },
      text: `**Ingress** (uploads) is the daily volume spread over a day. **Egress** (downloads) is usually far bigger, because each item is viewed many times.

Egress is often the largest cloud bill item. That is a big reason to serve media from a CDN.`,
    },
    {
      title: 'Lab: storage calculator', tag: 'Lab', add: ['r1', 'r2'], notes: [],
      lab: {
        title: 'Size the storage',
        controls: [
          { id: 'dau', label: 'Daily active users', min: 1, max: 1000, step: 1, value: 10, fmt: (v) => num(v * 1e6) },
          { id: 'posts', label: 'Posts per user per day', min: 0.1, max: 10, step: 0.1, value: 2 },
          { id: 'media', label: 'Posts with media', min: 0, max: 100, step: 5, value: 20, fmt: (v) => v + '%' },
          { id: 'size', label: 'Average media size', min: 0.1, max: 50, step: 0.1, value: 2, fmt: (v) => v + ' MB' },
          { id: 'years', label: 'Keep data for', min: 1, max: 10, step: 1, value: 5, fmt: (v) => v + ' years' },
          { id: 'rep', label: 'Copies (replication)', min: 1, max: 5, step: 1, value: 3 },
          { id: 'views', label: 'Views per item', min: 1, max: 200, step: 1, value: 30 },
        ],
        run(v) {
          const posts = v.dau * 1e6 * v.posts;
          const textB = posts * 500;
          const mediaB = posts * (v.media / 100) * v.size * 1e6;
          const day = textB + mediaB;
          const total = day * 365 * v.years * v.rep;
          const inB = day / 86400, outB = mediaB * v.views / 86400;
          return {
            m: { day: bytes(day), total: [bytes(total), grade(total, 1e15, 1e17)], in: gbps(inB), out: gbps(outB) },
            set: { obj: { sub: bytes(mediaB) + '/day' }, db: { sub: bytes(textB) + '/day' } },
            show: ['u', 'api', 'db', 'obj', ...(v.rep >= 2 ? ['r1'] : []), ...(v.rep >= 3 ? ['r2'] : [])],
            out: table([[tx('Text per day', 'Văn bản mỗi ngày'), bytes(textB)], [tx('Media per day', 'Media mỗi ngày'), bytes(mediaB)], [tx('Per year (1 copy)', 'Mỗi năm (1 bản)'), bytes(day * 365)], [tx('Total raw disk', 'Tổng disk thô'), bytes(total)], ['Egress', gbps(outB)]]),
          };
        },
      },
      text: `Try a messaging app (no media, many small posts) and then a video app (10% media at 50 MB). Watch which number explodes.

Book practice problems use exactly this shape: a URL shortener, a messaging app, a video upload service.`,
    },
  ],
};

/* ---------- availability ---------- */
function downtime(a) {
  const min = (1 - a) * 365 * 24 * 60;
  if (min >= 60 * 24) return (min / 60 / 24).toFixed(1) + ' days/yr';
  if (min >= 60) return (min / 60).toFixed(1) + ' h/yr';
  return min.toFixed(min < 10 ? 1 : 0) + ' min/yr';
}
const nines = {
  id: 'availability-math',
  title: 'Availability: The Nines',
  mins: 8,
  summary: 'What 99.9% really allows, why chains of services get less reliable, and how spares fix it.',
  learn: ['Translating nines into downtime', 'Components in series multiply', 'Redundant components in parallel', 'Error budgets'],
  metrics: [{ id: 'avail', label: 'System availability' }, { id: 'down', label: 'Downtime allowed' }],
  nodes: {
    u: { t: 'users', x: 8, y: 50, label: 'Users' },
    lb: { t: 'lb', x: 30, y: 50, label: 'Load balancer', sub: '99.99%' },
    a1: { t: 'server', x: 54, y: 50, label: 'App', sub: '99.9%' },
    a2: { t: 'server', x: 54, y: 22, label: 'App 2', sub: '99.9%' },
    a3: { t: 'server', x: 54, y: 78, label: 'App 3', sub: '99.9%' },
    db: { t: 'db', x: 80, y: 50, label: 'Database', sub: '99.95%' },
    db2: { t: 'db', x: 80, y: 80, label: 'Standby DB', sub: '99.95%' },
  },
  steps: [
    {
      title: 'Counting nines', tag: 'Concept', show: [], flows: [],
      notes: [{ x: 22, y: 14, title: 'Availability → downtime per year', text: '99%       "two nines"    3.65 days\n99.9%     "three nines"  8.8 hours\n99.99%    "four nines"   53 minutes\n99.999%   "five nines"   5.3 minutes', w: 520 }],
      text: `**Availability** is the fraction of time the system works. People describe it in "nines". Each extra nine cuts allowed downtime by 10×, and usually costs much more to achieve.

99.9% sounds perfect but allows almost **9 hours** of outage a year.`,
    },
    {
      title: 'Series: every link must work', tag: 'Math', show: ['u', 'lb', 'a1', 'db'],
      flows: [['u', 'lb', 'req'], ['lb', 'a1', 'req'], ['a1', 'db', 'read']],
      notes: [{ x: 22, y: 76, text: '0.9999 × 0.999 × 0.9995 = 0.9984 → 99.84%', w: 420 }],
      m: { avail: ['99.84%', 'warn'], down: '14 h/yr' },
      text: `When a request needs **every** component, the availabilities **multiply**. Three parts that are each 99.9%-ish combine to something worse than any of them.

A microservice call chain 10 services deep, each 99.9%, is only **99%** available.`,
      key: 'Series makes things worse: A_total = A1 × A2 × A3 …',
    },
    {
      title: 'Parallel: any spare will do', tag: 'Math', add: ['a2', 'a3', 'db2'],
      flows: [['u', 'lb', 'req'], ['lb', 'a1', 'req'], ['lb', 'a2', 'req'], ['lb', 'a3', 'req'], ['a1', 'db', 'read'], ['a2', 'db', 'read'], ['a3', 'db', 'read'], ['db', 'db2', 'data', { rate: 0.5 }]],
      notes: [{ x: 2, y: 4, text: 'P(all 3 apps down) = 0.001³ = 10⁻⁹\n→ app tier ≈ 99.9999999%', w: 330 }],
      m: { avail: ['99.94%', 'good'], down: '5 h/yr' },
      text: `When **any one** of several copies is enough, the system fails only if all of them fail at once. Unavailabilities multiply, which makes them tiny.

Three app servers at 99.9% each give an app tier of about nine nines (if their failures are independent).`,
      key: 'Parallel makes things better: A = 1 − (1 − A)ⁿ',
    },
    {
      title: 'Lab: build for four nines', tag: 'Lab', notes: [],
      lab: {
        title: 'Availability calculator',
        controls: [
          { id: 'apps', label: 'App servers (parallel)', min: 1, max: 3, step: 1, value: 1 },
          { id: 'app', label: 'Each app server', min: 0, max: 3, step: 1, value: 1, fmt: (v) => ['99%', '99.9%', '99.95%', '99.99%'][v] },
          { id: 'dbs', type: 'toggle', label: 'Database has a standby (failover)', value: false },
          { id: 'chain', label: 'Extra services called in series', min: 0, max: 10, step: 1, value: 0 },
        ],
        run(v) {
          const appA = [0.99, 0.999, 0.9995, 0.9999][v.app];
          const tierApp = 1 - Math.pow(1 - appA, v.apps);
          const dbA = v.dbs ? 1 - Math.pow(1 - 0.9995, 2) * 1 : 0.9995;
          const total = 0.9999 * tierApp * dbA * Math.pow(0.999, v.chain);
          const apps = ['a1', 'a2', 'a3'].slice(0, v.apps);
          return {
            show: ['u', 'lb', ...apps, 'db', ...(v.dbs ? ['db2'] : [])],
            set: { a1: { sub: pct(appA, 2) }, a2: { sub: pct(appA, 2) }, a3: { sub: pct(appA, 2) }, db: { badge: v.chain ? `+${v.chain} services` : null } },
            flows: [['u', 'lb', 'req'], ...apps.map((a) => ['lb', a, 'req']), ...apps.map((a) => [a, 'db', 'read']), ...(v.dbs ? [['db', 'db2', 'data', { rate: 0.5 }]] : [])],
            m: { avail: [pct(total, 3), total >= 0.9999 ? 'good' : total >= 0.999 ? 'warn' : 'bad'], down: downtime(total) },
            out: table([[tx('App tier', 'Tầng app'), pct(tierApp, 5)], [tx('Database tier', 'Tầng database'), pct(dbA, 5)], [tx('Series penalty', 'Thiệt hại do nối tiếp'), pct(Math.pow(0.999, v.chain), 2)], [tx('Whole system', 'Cả hệ thống'), pct(total, 4)]]),
          };
        },
      },
      text: `Start with one app server and one database. Add app servers, then add a database standby. Can you reach **99.99%**?

Now add services called in series. Watch how quickly a long call chain eats all the reliability you just bought.`,
    },
    {
      title: 'Error budgets', tag: 'Practice', lab: null, show: [], flows: [],
      notes: [{ x: 22, y: 20, title: 'Error budget for 99.9% per month', text: '30 days × 24 h × 60 min = 43,200 min\nbudget = 0.1% = 43 minutes of failure\n\nspent 30 min in an incident?\n→ slow down risky releases this month', w: 480 }],
      m: { avail: '99.9% target', down: '43 min/month' },
      text: `The allowed downtime is a **budget** you can spend. Teams use it to balance speed and safety: while budget remains, ship features; when it runs out, focus on reliability.

This turns "how reliable should we be?" into a number everyone can see.`,
      key: '100% is the wrong target. Pick a number users actually notice, then spend the rest on moving fast.',
    },
  ],
};

export default {
  id: 'm02',
  title: 'Back-of-the-Envelope Estimation',
  level: 1,
  blurb: 'Numbers to know, traffic and server math, storage and bandwidth, and availability nines.',
  lessons: [numbers, qps, storage, nines],
  quiz: [
    { q: 'Roughly how many requests per second is 100 million requests per day?', o: ['About 100', 'About 1,000', 'About 10,000', 'About 100,000'], a: 1, e: '100M ÷ ~100,000 seconds per day ≈ 1,000 req/s (exactly 1,157).' },
    { q: 'Which is the slowest?', o: ['Reading 1 MB from RAM', 'An SSD random read', 'A round trip within one datacenter', 'A round trip from Asia to the US'], a: 3, e: 'A cross-ocean round trip is about 150 ms, limited by the speed of light. The others are micro- to sub-millisecond.' },
    { q: 'A photo app stores 8 TB of new photos a day, keeps them 5 years, with 3 copies. Raw storage is about…', o: ['120 TB', '4.5 PB', '45 PB', '450 PB'], a: 2, e: '8 TB × 365 × 5 ≈ 14.6 PB, × 3 copies ≈ 44 PB.' },
    { q: 'Three services each 99.9% available are called one after another. The chain is about…', o: ['99.97%', '99.9%', '99.7%', '97%'], a: 2, e: 'Series multiplies: 0.999³ ≈ 0.997 = 99.7%.' },
    { q: 'Why add headroom (target ~70% load) when counting servers?', o: ['Servers cost less at 70%', 'Latency explodes near 100% utilization, and you need spare capacity when a server fails', 'Cloud providers require it', 'It makes caching work'], a: 1, e: 'Queues grow sharply near full utilization, and you must absorb the loss of a machine or a zone during the peak.' },
  ],
};
