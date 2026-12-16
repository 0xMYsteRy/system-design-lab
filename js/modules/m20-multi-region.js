import { pct, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const regions = {
  id: 'multi-region',
  title: 'Going Multi-Region',
  mins: 9,
  summary: 'Serve users from several regions for latency and survival, and face the data problem that comes with it.',
  learn: ['Why multi-region', 'GeoDNS / anycast routing', 'Active-passive vs active-active regions', 'Data replication across regions and residency rules'],
  metrics: [{ id: 'mode', label: 'Setup' }, { id: 'lat', label: 'Latency (Asia users)' }, { id: 'outage', label: 'If one region dies' }, { id: 'data', label: 'Data' }],
  nodes: {
    ua: { t: 'users', x: 8, y: 24, label: 'Users: Asia' }, uu: { t: 'users', x: 8, y: 76, label: 'Users: US' },
    dns: { t: 'dns', x: 28, y: 50, label: 'GeoDNS / anycast' },
    ra: { t: 'zone', x: 66, y: 24, w: 470, h: 190, label: 'ap-southeast (Singapore)' },
    ru: { t: 'zone', x: 66, y: 76, w: 470, h: 190, label: 'us-east (Virginia)' },
    aa: { t: 'server', x: 56, y: 26, label: 'App' }, ad: { t: 'db', x: 78, y: 26, label: 'DB' },
    ua2: { t: 'server', x: 56, y: 78, label: 'App' }, ud: { t: 'db', x: 78, y: 78, label: 'DB primary' },
  },
  steps: [
    {
      title: 'One region', tag: 'Start', show: ['ua', 'uu', 'dns', 'ru', 'ua2', 'ud'],
      flows: [['ua', 'dns', 'req'], ['uu', 'dns', 'req'], ['dns', 'ua2', 'req', { rate: 2 }], ['ua2', 'ud', 'read', { rate: 2 }]],
      m: { mode: 'Single region', lat: ['230 ms RTT', 'bad'], outage: ['Total outage', 'bad'], data: 'Simple' },
      text: `Everything runs in one region in Virginia. Users in Asia pay ~230 ms per round trip, and if the region has a major outage (it happens every few years for every cloud), you're fully down.

Multiple **availability zones** protect against a datacenter failure. Multiple **regions** protect against a regional one and bring you closer to users.`,
    },
    {
      title: 'Lab: second region', tag: 'Lab', show: ['ua', 'uu', 'dns', 'ra', 'ru', 'aa', 'ad', 'ua2', 'ud'],
      lab: {
        title: 'Multi-region setup',
        controls: [
          { id: 'm', type: 'select', label: 'Mode', options: [['ap', 'Active-passive (Asia region is standby)'], ['rr', 'Active-active reads, writes to US'], ['aa', 'Active-active reads + writes']], value: 'rr' },
          { id: 'kill', type: 'toggle', label: 'us-east goes down', value: false },
        ],
        run(v) {
          const f = [['ua', 'dns', 'req'], ['uu', 'dns', 'req']];
          const st = {};
          if (v.kill) { st.ru = 'down'; st.ua2 = 'down'; st.ud = 'down'; }
          let lat, outage, data;
          if (v.m === 'ap') {
            if (!v.kill) { f.push(['dns', 'ua2', 'req', { rate: 2 }], ['ua2', 'ud', 'read', { rate: 2 }], ['ud', 'ad', 'data', { rate: 0.4 }]); st.ra = 'dim'; }
            else { f.push(['dns', 'aa', 'req', { rate: 2 }], ['aa', 'ad', 'write', { rate: 2 }]); st.ad = 'ok'; }
            lat = v.kill ? ['~30 ms (after failover)', 'good'] : ['230 ms', 'bad']; outage = ['Minutes to fail over; recent writes may be lost', 'warn']; data = 'Async copy to standby';
          } else if (v.m === 'rr') {
            f.push(['dns', 'aa', 'req'], ['aa', 'ad', 'read']);
            if (!v.kill) f.push(['dns', 'ua2', 'req'], ['ua2', 'ud', 'write'], ['aa', 'ud', 'write', { rate: 0.4, edge: { label: 'writes cross ocean' } }], ['ud', 'ad', 'data', { rate: 0.5 }]);
            else { f.push(['aa', 'ad', 'write']); st.ad = 'ok'; }
            lat = ['Reads 30 ms, writes 230 ms', 'warn']; outage = v.kill ? ['Promote Asia DB; reads never stopped', 'warn'] : ['Reads continue; promote replica for writes', 'warn']; data = 'One write leader';
          } else {
            f.push(['dns', 'aa', 'req'], ['aa', 'ad', 'write']);
            if (!v.kill) f.push(['dns', 'ua2', 'req'], ['ua2', 'ud', 'write'], ['ad', 'ud', 'data', { rate: 0.5 }], ['ud', 'ad', 'data', { rate: 0.5 }]);
            lat = ['30 ms reads + writes', 'good']; outage = ['Traffic shifts, no failover step', 'good']; data = ['Conflicts must be resolved', 'bad'];
          }
          return {
            state: st, flows: f, set: { ud: { label: v.m === 'aa' ? 'DB (leader)' : 'DB primary' }, ad: { label: v.m === 'aa' ? 'DB (leader)' : v.kill && v.m !== 'aa' ? 'DB (promoted)' : 'DB replica' } },
            m: { mode: { ap: 'Active-passive', rr: 'Active-active reads', aa: 'Active-active writes' }[v.m], lat, outage, data },
            out: tx({ ap: 'Cheapest second region, but it sits idle and failover is a risky, rarely practised event.', rr: 'A common sweet spot: fast local reads everywhere, one place for writes.', aa: 'Fastest and most resilient, but two regions can update the same record. Needs CRDTs, last-write-wins, or partitioning users by home region.' }[v.m], { ap: 'Region thứ hai rẻ nhất, nhưng nó ngồi không và failover là sự kiện rủi ro, hiếm khi được diễn tập.', rr: 'Điểm cân bằng phổ biến: đọc tại chỗ nhanh ở mọi nơi, một chỗ duy nhất để ghi.', aa: 'Nhanh và bền bỉ nhất, nhưng hai region có thể cùng cập nhật một bản ghi. Cần CRDT, last-write-wins, hoặc chia người dùng theo region nhà.' }[v.m]),
          };
        },
      },
      text: `Try the three modes, then take us-east down in each. **Active-passive** is simple but slow for Asia and needs a failover. **Active-active reads** serve reads locally while writes go to one leader. **Active-active writes** are fastest everywhere but bring write conflicts.

A popular trick: give each user a **home region** and keep their writes there, so conflicts can't happen.`,
      key: 'Multi-region is mostly a data problem. Decide where each piece of data is written, and what happens when regions can’t talk.',
    },
    {
      title: 'Data residency', tag: 'Practice', lab: null, show: ['ua', 'uu', 'dns', 'ra', 'ru', 'aa', 'ad', 'ua2', 'ud'], state: {},
      flows: [['ua', 'dns', 'req'], ['uu', 'dns', 'req'], ['dns', 'aa', 'req'], ['dns', 'ua2', 'req'], ['aa', 'ad', 'write'], ['ua2', 'ud', 'write']],
      set: { ad: { label: 'Asia user data' }, ud: { label: 'US user data' } },
      m: { mode: 'Partitioned by home region', lat: ['Local', 'good'], outage: 'Only that region’s users affected', data: 'Stays in its region' },
      text: `Laws like GDPR and some national rules require certain personal data to stay in a country or region. Then you **partition by geography**: each region owns its users' data, and only anonymised or aggregated data is shared.

This also limits blast radius: an outage in one region affects only its users.`,
    },
  ],
};

const DR = {
  backup: { name: 'Backup & restore', rpo: ['24 h', 'bad'], rto: ['Hours–days', 'bad'], cost: ['$', 'good'], show: ['p', 'bk'] },
  pilot: { name: 'Pilot light', rpo: ['Minutes', 'warn'], rto: ['~1 hour', 'warn'], cost: ['$$', 'good'], show: ['p', 'bk', 'sdb'] },
  warm: { name: 'Warm standby', rpo: ['Seconds', 'good'], rto: ['Minutes', 'good'], cost: ['$$$', 'warn'], show: ['p', 'bk', 'sdb', 'sapp'] },
  aa: { name: 'Active-active', rpo: ['~0', 'good'], rto: ['~0 (automatic)', 'good'], cost: ['$$$$', 'bad'], show: ['p', 'bk', 'sdb', 'sapp', 'papp'] },
};
const dr = {
  id: 'disaster-recovery',
  title: 'Disaster Recovery: RPO & RTO',
  mins: 7,
  summary: 'How much data can you lose and how long can you be down? Four DR strategies, from cheap to instant.',
  learn: ['RPO and RTO', 'Backup & restore, pilot light, warm standby, active-active', 'Testing your recovery', 'Backups vs replication'],
  metrics: [{ id: 's', label: 'Strategy' }, { id: 'rpo', label: 'RPO (data lost)' }, { id: 'rto', label: 'RTO (downtime)' }, { id: 'cost', label: 'Cost' }],
  nodes: {
    p: { t: 'db', x: 20, y: 50, label: 'Primary region', sub: 'app + DB' },
    papp: { t: 'server', x: 20, y: 18, label: 'Primary apps' },
    bk: { t: 'storage', x: 50, y: 84, label: 'Backups', sub: 'other region, immutable' },
    sdb: { t: 'db', x: 80, y: 50, label: 'DR region DB', sub: 'replica' },
    sapp: { t: 'server', x: 80, y: 18, label: 'DR region apps', sub: 'scaled down' },
  },
  steps: [
    {
      title: 'Two numbers', tag: 'Concept', show: ['p'], flows: [],
      notes: [{ x: 36, y: 30, title: 'Define before the disaster', text: 'RPO  recovery point objective\n     how much data may be lost\nRTO  recovery time objective\n     how long you may be down', w: 340 }],
      m: { s: '—', rpo: '—', rto: '—', cost: '—' },
      text: `**RPO** is how much recent data you can afford to lose (the age of your last good copy). **RTO** is how long recovery may take. A payments system may need RPO ≈ 0 and RTO of minutes; an internal wiki can tolerate a day of each.

Smaller numbers cost more. The business sets them; engineering picks a strategy that meets them.`,
    },
    {
      title: 'Lab: four strategies', tag: 'Lab', notes: [],
      lab: {
        title: 'DR strategy',
        controls: [{ id: 's', type: 'select', label: 'Strategy', options: Object.entries(DR).map(([k, v]) => [k, v.name]), value: 'backup' }, { id: 'x', type: 'toggle', label: 'Primary region destroyed', value: false }],
        run(v) {
          const D = DR[v.s];
          const f = [['p', 'bk', 'async', { rate: 0.3, edge: { label: 'nightly' } }]];
          if (D.show.includes('sdb')) f.push(['p', 'sdb', 'data', { rate: 0.6 }]);
          if (D.show.includes('papp')) f.push(['papp', 'sdb', 'write', { rate: 0.4 }]);
          if (v.x) { if (D.show.includes('sapp')) f.push(['sapp', 'sdb', 'write']); else if (D.show.includes('sdb')) f.push(['sdb', 'sapp', 'ctrl', { rate: 0.3 }]); else f.push(['bk', 'sdb', 'write', { rate: 0.3, edge: { label: 'restore' } }]); }
          const show = [...D.show];
          if (v.x && !show.includes('sdb')) show.push('sdb');
          if (v.x && !show.includes('sapp')) show.push('sapp');
          return {
            show, flows: f.filter((x) => !(v.x && (x[0] === 'p' || x[0] === 'papp'))),
            state: v.x ? { p: 'down', papp: 'down', sdb: 'ok', sapp: D.show.includes('sapp') ? 'ok' : 'hot' } : { sapp: D.show.includes('papp') ? undefined : 'dim' },
            set: { sapp: { sub: v.s === 'aa' ? 'serving traffic' : v.s === 'warm' ? 'small, running' : 'started on demand' } },
            m: { s: D.name, rpo: D.rpo, rto: D.rto, cost: D.cost },
          };
        },
      },
      text: `**Backup & restore**: cheapest, slowest. **Pilot light**: data replicated, servers off until needed. **Warm standby**: a small copy of everything running, scaled up on failover. **Active-active**: both regions serve traffic all the time.

Destroy the primary region under each and compare RPO, RTO and cost.`,
      key: 'An untested recovery plan is a hope, not a plan. Run regular restore drills and game days.',
    },
    {
      title: 'Backups are not replication', tag: 'Practice', lab: null, show: ['p', 'bk', 'sdb'], state: { sdb: 'bad' },
      flows: [['p', 'sdb', 'data', { edge: { label: 'DROP TABLE replicated instantly!' } }], ['p', 'bk', 'async', { rate: 0.3 }]],
      set: { bk: { sub: 'yesterday’s copy is safe' } },
      m: { s: '—', rpo: '—', rto: '—', cost: '—' },
      text: `Replication copies **everything**, including mistakes: an accidental \`DROP TABLE\` or ransomware encryption reaches the replica in milliseconds. Only **point-in-time backups**, stored separately and immutably (ideally in another account and region), protect against that.

Follow 3-2-1: three copies, two media, one off-site. And test restores.`,
    },
  ],
};

export default {
  id: 'm20',
  title: 'Multi-Region & Disaster Recovery',
  level: 3,
  blurb: 'Active-passive vs active-active regions, data residency, RPO/RTO and DR strategies.',
  lessons: [regions, dr],
  quiz: [
    { q: 'Main difficulty of active-active writes across regions?', o: ['DNS cost', 'Conflicting writes to the same data in two regions', 'TLS certificates', 'Too few servers'], a: 1, e: 'Both regions accept writes, so concurrent updates must be merged or avoided (home regions, CRDTs).' },
    { q: 'RPO measures…', o: ['How long recovery takes', 'How much recent data can be lost', 'Requests per operation', 'Replica count'], a: 1, e: 'Recovery Point Objective: how far back your last good copy is.' },
    { q: 'An engineer accidentally drops a table. What saves you?', o: ['Synchronous replication', 'A read replica', 'A point-in-time backup', 'A CDN'], a: 2, e: 'Replication copies the drop; backups keep earlier versions.' },
    { q: 'Cheapest DR strategy with the longest recovery?', o: ['Active-active', 'Warm standby', 'Pilot light', 'Backup & restore'], a: 3, e: 'You rebuild everything from backups, which can take hours or days.' },
  ],
};
