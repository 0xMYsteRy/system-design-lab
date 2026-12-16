import { pct, num, table, grade } from '../util.js';
import { tx } from '../i18n.js';

const TESTS_VI = {
  unit: 'Bug logic trong một hàm hoặc một class', integ: 'Code + DB / queue / cache thật chạy cùng nhau', contract: 'Một service đổi API và làm hỏng consumer',
  e2e: 'Các hành trình người dùng quan trọng chạy được xuyên cả hệ thống', load: 'Giới hạn latency và năng lực trước khi người dùng thật phát hiện', chaos: 'Failover, retry và cảnh báo thật sự hoạt động',
};
const TESTS = {
  unit: { name: 'Unit tests', n: 'thousands', speed: ['ms each', 'good'], catches: 'Logic bugs in one function or class', where: ['t1'] },
  integ: { name: 'Integration tests', n: 'hundreds', speed: ['seconds', 'good'], catches: 'Code + real DB / queue / cache together', where: ['t2'] },
  contract: { name: 'Contract tests', n: 'per API', speed: ['seconds', 'good'], catches: 'A service changed its API and broke a consumer', where: ['t3'] },
  e2e: { name: 'End-to-end tests', n: 'a few dozen', speed: ['minutes, flaky', 'warn'], catches: 'Critical user journeys work across the whole system', where: ['t4'] },
  load: { name: 'Load tests', n: 'per release', speed: ['hours', 'warn'], catches: 'Latency and capacity limits before real users find them', where: ['t5'] },
  chaos: { name: 'Chaos experiments', n: 'scheduled', speed: ['in production', 'warn'], catches: 'Failover, retries and alerts actually work', where: ['t5'] },
};
const testing = {
  id: 'testing-strategy',
  title: 'Testing Strategy: Pyramid to Chaos',
  mins: 7,
  summary: 'Which tests catch which bugs, how many of each to write, and testing distributed behaviour.',
  learn: ['The test pyramid', 'Integration and contract tests', 'End-to-end tests and flakiness', 'Load testing and chaos engineering'],
  metrics: [{ id: 'kind', label: 'Test type' }, { id: 'n', label: 'How many' }, { id: 'speed', label: 'Speed' }],
  nodes: {
    t5: { t: 'chip', x: 50, y: 12, label: 'load · chaos', w: 170 },
    t4: { t: 'chip', x: 50, y: 30, label: 'end-to-end', w: 250 },
    t3: { t: 'chip', x: 50, y: 48, label: 'contract', w: 340 },
    t2: { t: 'chip', x: 50, y: 66, label: 'integration', w: 430 },
    t1: { t: 'chip', x: 50, y: 84, label: 'unit', w: 540 },
  },
  steps: [
    {
      title: 'The pyramid', tag: 'Concept', show: ['t1', 't2', 't3', 't4', 't5'], flows: [],
      m: { kind: 'All', n: 'many at the bottom', speed: 'fast at the bottom' },
      text: `Lots of fast, cheap **unit tests** at the bottom; fewer **integration** and **contract** tests; a small number of slow **end-to-end** tests at the top. Above that, tests you run against real or production-like systems: **load** and **chaos**.

Inverting the pyramid (mostly E2E) gives slow, flaky pipelines nobody trusts.`,
    },
    {
      title: 'Lab: what does each catch?', tag: 'Lab',
      lab: {
        title: 'Test type',
        controls: [{ id: 't', type: 'select', label: 'Test', options: Object.entries(TESTS).map(([k, v]) => [k, v.name]), value: 'contract' }],
        run(v) {
          const T = TESTS[v.t];
          const st = {}; ['t1', 't2', 't3', 't4', 't5'].forEach((x) => { st[x] = T.where.includes(x) ? 'ok' : 'dim'; });
          return { state: st, m: { kind: T.name, n: T.n, speed: T.speed }, out: tx('<b>Catches:</b> ', '<b>Bắt được:</b> ') + tx(T.catches, TESTS_VI[v.t]) };
        },
      },
      text: `Browse the layers. In a microservice world, **contract tests** are especially valuable: each consumer records what it expects from an API, and the provider's pipeline fails if a change would break it, without spinning up the whole system.

**Chaos engineering** deliberately kills instances or adds latency in a controlled way to prove your resilience features work.`,
      key: 'Test where bugs are cheapest to find. Push checks down the pyramid; keep E2E for the few journeys that must never break.',
    },
  ],
};

const STRAT_VI = {
  bigbang: 'Mọi người dùng cùng nhận v42 một lúc. Bug đánh vào 100% traffic cho tới khi bạn phát hiện và deploy lại.',
  rolling: 'Server được cập nhật theo từng đợt. Lúc đầu ít người dính hơn, nhưng tới khi phát hiện lỗi thì nửa fleet đã chạy v42.',
  bluegreen: 'v42 chạy trên một bản sao rảnh đầy đủ (green). Chuyển traffic một lần; chuyển ngược lại tức thì. Mọi người dùng bị ảnh hưởng tới khi bạn chuyển lại.',
  canary: 'v42 nhận 5% traffic. Kiểm tra tự động so tỉ lệ lỗi với v41 và rollback trước khi phần lớn người dùng kịp thấy.',
  flag: 'Code được phát hành ở trạng thái tắt. Bật cho nhân viên, rồi 1%, rồi nhiều hơn. Tắt đi không cần deploy.',
};
const STRAT = {
  bigbang: { name: 'All at once', hit: 1, roll: '15 min (redeploy old)', note: 'Every user gets v42 together. The bug hits 100% of traffic until you notice and redeploy.' },
  rolling: { name: 'Rolling update', hit: 0.5, roll: '10 min', note: 'Servers update in batches. Fewer users hit at first, but by the time errors are noticed half the fleet is on v42.' },
  bluegreen: { name: 'Blue-green', hit: 1, roll: ['Seconds (switch back)', 'good'], note: 'v42 runs on a full idle copy (green). Switch traffic at once; switch back instantly. All users are exposed until you flip back.' },
  canary: { name: 'Canary 5% + auto-rollback', hit: 0.05, roll: ['Automatic', 'good'], note: 'v42 gets 5% of traffic. Automated checks compare its error rate with v41 and roll back before most users ever see it.' },
  flag: { name: 'Feature flag (dark launch)', hit: 0.01, roll: ['Instant: flip the flag', 'good'], note: 'Code ships turned off. Enable for staff, then 1%, then more. Turning it off needs no deploy.' },
};
const deploys = {
  id: 'cicd-deploys',
  title: 'CI/CD & Safe Deploys',
  mins: 9,
  summary: 'A release with a hidden bug: how rolling, blue-green, canary and feature flags limit the damage.',
  learn: ['A CI/CD pipeline', 'Rolling and blue-green deploys', 'Canaries with automated rollback', 'Feature flags and safe database migrations'],
  metrics: [{ id: 'strat', label: 'Strategy' }, { id: 'hit', label: 'Users hit by the bug' }, { id: 'roll', label: 'Rollback' }],
  nodes: {
    git: { t: 'code', x: 10, y: 50, label: 'git push' },
    ci: { t: 'worker', x: 32, y: 50, label: 'CI', sub: 'build · test · scan' },
    lb: { t: 'lb', x: 54, y: 50, label: 'Traffic split' },
    old: { t: 'server', x: 82, y: 24, label: 'v41 (stable)' },
    neu: { t: 'server', x: 82, y: 76, label: 'v42 (new)', sub: 'hidden bug' },
  },
  steps: [
    {
      title: 'The pipeline', tag: 'Concept', show: ['git', 'ci', 'lb', 'old'],
      flows: [['git', 'ci', 'ctrl'], ['ci', 'lb', 'ctrl', { rate: 0.5, edge: { label: 'deploy' } }], ['lb', 'old', 'req', { rate: 2 }]],
      m: { strat: '—', hit: '—', roll: '—' },
      text: `**Continuous integration**: every push builds, runs tests and security scans, and produces one immutable artifact (a container image). **Continuous delivery**: that artifact is promoted through environments, ideally to production many times a day.

Small, frequent releases are safer than big rare ones: less changes at once, easier to find what broke.`,
    },
    {
      title: 'Lab: ship v42', tag: 'Lab', add: ['neu'],
      lab: {
        title: 'Deploy strategy',
        controls: [{ id: 's', type: 'select', label: 'Strategy', options: Object.entries(STRAT).map(([k, v]) => [k, v.name]), value: 'bigbang' }],
        run(v) {
          const S = STRAT[v.s];
          const share = S.hit;
          return {
            flows: [['lb', 'old', 'req', { rate: Math.max(0.05, 2 * (1 - share)) }], ['lb', 'neu', 'fail', { rate: Math.max(0.08, 2 * share) }]],
            state: { neu: share >= 0.5 ? 'bad' : 'hot' },
            set: { lb: { sub: `${pct(1 - share)} / ${pct(share)}` } },
            m: { strat: S.name, hit: [pct(share), grade(share, 0.06, 0.4)], roll: S.roll },
            out: tx(S.note, STRAT_VI[v.s]),
          };
        },
      },
      text: `v42 passed every test, but crashes on a kind of real traffic the tests never saw. Choose how it goes out and see how many users it hurts.

**Canary + automatic rollback** and **feature flags** turn a would-be outage into a blip most users never notice.`,
      key: 'Assume some bugs reach production. Limit the blast radius (canary, flags) and make rollback fast and automatic.',
    },
    {
      title: 'Database migrations', tag: 'Practice', lab: null, show: ['git', 'ci', 'lb', 'old', 'neu'], state: {},
      flows: [['lb', 'old', 'req'], ['lb', 'neu', 'req']], set: { neu: { sub: 'reads new + old column' }, lb: { sub: '' } },
      notes: [{ x: 4, y: 4, title: 'Expand → migrate → contract', text: '1 add new column (nullable)\n2 deploy code writing both\n3 backfill old rows\n4 deploy code reading new\n5 drop old column later', w: 330 }],
      m: { strat: 'Expand / contract', hit: '0%', roll: ['Any step', 'good'] },
      text: `During a deploy, old and new code run at the same time against the same database. So schema changes must be **backward compatible**: never rename or drop a column in one step.

Use **expand → migrate → contract**: add the new thing, move code and data over gradually, remove the old thing in a later release.`,
    },
  ],
};

export default {
  id: 'm19',
  title: 'Shipping Safely',
  level: 3,
  blurb: 'The test pyramid and chaos, CI/CD, and deploy strategies raced against a hidden bug.',
  lessons: [testing, deploys],
  quiz: [
    { q: 'Which test catches “the Orders service renamed a field and broke Billing” without running the whole system?', o: ['Unit test', 'Contract test', 'Load test', 'Chaos experiment'], a: 1, e: 'Consumer-driven contracts fail the provider’s build when it breaks a consumer’s expectations.' },
    { q: 'Which strategy exposes the fewest users to a bad release by default?', o: ['All at once', 'Blue-green', 'Canary with automatic rollback', 'Rolling update'], a: 2, e: 'Only a small slice gets the new version until metrics prove it healthy.' },
    { q: 'Safest way to rename a database column during continuous deploys?', o: ['ALTER TABLE RENAME in one release', 'Expand → migrate → contract over several releases', 'Take the site down', 'Use a new database'], a: 1, e: 'Old and new code overlap during deploys, so each step must stay compatible.' },
    { q: 'What do feature flags let you do?', o: ['Skip testing', 'Turn features on/off for chosen users without deploying', 'Speed up CI', 'Encrypt data'], a: 1, e: 'Ship dark, enable gradually, and disable instantly if something goes wrong.' },
  ],
};
