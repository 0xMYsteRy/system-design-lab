import { table, grade, ms } from '../util.js';
import { tx as tl } from '../i18n.js';

const NODES5 = ['n1', 'n2', 'n3', 'n4', 'n5'];
const P5 = [[50, 14], [84, 40], [70, 86], [30, 86], [16, 40]];
const raft = {
  id: 'consensus-raft',
  title: 'Consensus & Leader Election (Raft)',
  mins: 10,
  summary: 'How a group of machines agrees on one leader and one log, even when some of them crash.',
  learn: ['Why distributed systems need consensus', 'Raft leader election and terms', 'Majority quorums', 'Split brain and fencing'],
  metrics: [{ id: 'leader', label: 'Leader' }, { id: 'term', label: 'Term' }, { id: 'quorum', label: 'Majority' }, { id: 'writes', label: 'Writes' }],
  legend: { ctrl: 'heartbeat / vote', data: 'log replication' },
  nodes: Object.fromEntries(NODES5.map((id, i) => [id, { t: 'server', x: P5[i][0], y: P5[i][1], label: 'Node ' + (i + 1), sub: 'follower' }])),
  steps: [
    {
      title: 'Why agree?', tag: 'Concept', show: NODES5, flows: [],
      m: { leader: '—', term: '—', quorum: '3 of 5', writes: '—' },
      text: `Many systems need one machine to be in charge: the database primary, the lock holder, the Kafka controller. If two machines both think they lead ("**split brain**"), data gets corrupted.

**Consensus** algorithms (Raft, Paxos) let a group agree on a leader and on the order of changes, as long as a **majority** of machines are up and can talk.`,
    },
    {
      title: 'A leader with heartbeats', tag: 'Raft', state: { n1: 'ok' }, set: { n1: { sub: 'LEADER · term 3' } },
      flows: [['n1', 'n2', 'ctrl', { rate: 0.6 }], ['n1', 'n3', 'ctrl', { rate: 0.6 }], ['n1', 'n4', 'ctrl', { rate: 0.6 }], ['n1', 'n5', 'ctrl', { rate: 0.6 }]],
      m: { leader: 'Node 1', term: '3', writes: ['Accepted', 'good'] },
      text: `In Raft, one node is **leader** for a numbered **term**. It sends regular heartbeats. Clients send writes to the leader, which appends them to its log and replicates them; an entry is **committed** once a majority have stored it.

Followers that stop hearing heartbeats assume the leader is dead.`,
    },
    {
      title: 'Lab: crash nodes', tag: 'Lab',
      lab: {
        title: 'Cluster',
        controls: [
          { id: 'size', type: 'select', label: 'Cluster size', options: [[3, '3 nodes'], [5, '5 nodes']], value: 5 },
          { id: 'kl', type: 'toggle', label: 'Crash the leader (Node 1)', value: true },
          { id: 'extra', label: 'Crash more nodes', min: 0, max: 3, step: 1, value: 0 },
        ],
        run(v) {
          const ids = NODES5.slice(0, v.size);
          const down = new Set();
          if (v.kl) down.add('n1');
          const others = ids.filter((x) => x !== 'n1').reverse();
          for (let i = 0; i < Math.min(v.extra, others.length); i++) down.add(others[i]);
          const alive = ids.filter((x) => !down.has(x));
          const maj = Math.floor(v.size / 2) + 1;
          const ok = alive.length >= maj;
          const leader = !v.kl ? (ok ? 'n1' : null) : ok ? alive[0] : null;
          const state = {}, set = {};
          ids.forEach((id) => { state[id] = down.has(id) ? 'down' : id === leader ? 'ok' : !ok ? 'hot' : undefined; set[id] = { sub: down.has(id) ? 'crashed' : id === leader ? `LEADER · term ${v.kl ? 4 : 3}` : ok ? 'follower' : 'candidate (no majority)' }; });
          const flows = leader ? alive.filter((x) => x !== leader).flatMap((x) => [[leader, x, 'ctrl', { rate: 0.6 }], [leader, x, 'data', { rate: 0.4 }]]) : alive.flatMap((x) => alive.filter((y) => y !== x).slice(0, 1).map((y) => [x, y, 'ctrl', { rate: 0.5, edge: { label: 'vote for me?' } }]));
          return {
            show: ids, state, set, flows,
            m: { leader: leader ? 'Node ' + leader.slice(1) : ['None', 'bad'], term: v.kl ? '4' : '3', quorum: `${alive.length} alive / ${maj} needed`, writes: ok ? ['Accepted', 'good'] : ['Rejected: no majority', 'bad'] },
            out: v.size === 5 ? tl('A 5-node cluster tolerates 2 failures. A 3-node cluster tolerates 1. Even sizes add cost without adding tolerance.', 'Cụm 5 node chịu được 2 node hỏng. Cụm 3 node chịu được 1. Kích thước chẵn tốn thêm tiền mà không tăng khả năng chịu lỗi.') : tl('A 3-node cluster tolerates 1 failure.', 'Cụm 3 node chịu được 1 node hỏng.'),
          };
        },
      },
      text: `Crash the leader: after a randomized timeout, a follower becomes a **candidate**, increments the term and asks for votes. With a majority it becomes the new leader. Old leaders that come back see the higher term and step down.

Now crash more nodes. With 5 nodes, the cluster survives 2 failures. Lose a third and it refuses writes instead of risking two leaders.`,
      key: 'Majorities overlap, so two leaders can never both win the same term. That is the whole trick.',
    },
    {
      title: 'Where you meet consensus', tag: 'Practice', lab: null, show: NODES5, state: { n1: 'ok' }, set: { n1: { sub: 'LEADER' }, n2: { sub: 'follower' }, n3: { sub: 'follower' }, n4: { sub: 'follower' }, n5: { sub: 'follower' } },
      flows: [['n1', 'n2', 'data', { rate: 0.4 }], ['n1', 'n3', 'data', { rate: 0.4 }], ['n1', 'n4', 'data', { rate: 0.4 }], ['n1', 'n5', 'data', { rate: 0.4 }]],
      notes: [{ x: 32, y: 40, title: 'Built on consensus', text: 'etcd (Kubernetes), ZooKeeper, Consul\nKafka KRaft, CockroachDB, Spanner\nleader election & distributed locks', w: 360 }],
      m: { leader: 'Node 1', term: '4', quorum: '3 of 5', writes: 'Accepted' },
      text: `You rarely implement Raft yourself. You use systems built on it: **etcd**, **ZooKeeper**, **Consul**, and databases like CockroachDB and Spanner. Use them for leader election, configuration and locks.

When a leader holds a lock, also use **fencing tokens** (increasing numbers checked by storage) so a paused old leader can't write after losing leadership.`,
    },
  ],
};

const SAGA = ['flight', 'hotel', 'car'];
const tx = {
  id: 'distributed-transactions',
  title: 'Distributed Transactions: 2PC, Sagas & Outbox',
  mins: 10,
  summary: 'Booking a flight, hotel and car across three services and three databases, and undoing it when step three fails.',
  learn: ['Why one ACID transaction can’t span services', 'Two-phase commit and its blocking problem', 'Sagas with compensating actions', 'The transactional outbox pattern'],
  metrics: [{ id: 'flight', label: 'Flight' }, { id: 'hotel', label: 'Hotel' }, { id: 'car', label: 'Car' }, { id: 'res', label: 'Trip' }],
  nodes: {
    o: { t: 'service', x: 12, y: 50, label: 'Trip orchestrator' },
    flight: { t: 'service', x: 50, y: 16, label: 'Flight service' }, hotel: { t: 'service', x: 50, y: 50, label: 'Hotel service' }, car: { t: 'service', x: 50, y: 84, label: 'Car service' },
    fdb: { t: 'db', x: 84, y: 16, label: 'Flights DB' }, hdb: { t: 'db', x: 84, y: 50, label: 'Hotels DB' }, cdb: { t: 'db', x: 84, y: 84, label: 'Cars DB' },
    ob: { t: 'doc', x: 84, y: 50, label: 'outbox table', sub: 'same transaction' }, relay: { t: 'worker', x: 50, y: 84, label: 'Outbox relay' }, bus: { t: 'stream', x: 16, y: 84, label: 'Event bus' },
  },
  steps: [
    {
      title: 'The problem', tag: 'Problem', show: ['o', 'flight', 'hotel', 'car', 'fdb', 'hdb', 'cdb'],
      flows: [['o', 'flight', 'req'], ['flight', 'fdb', 'write'], ['o', 'hotel', 'req'], ['hotel', 'hdb', 'write'], ['o', 'car', 'fail']],
      state: { car: 'bad' }, m: { flight: ['Booked', 'good'], hotel: ['Booked', 'good'], car: ['Failed', 'bad'], res: ['Half a trip!', 'bad'] },
      text: `Each service owns its own database, so no single database transaction covers all three. The flight and hotel succeed, the car fails, and the customer is charged for half a trip.

Two families of solutions: **two-phase commit** (try to make it atomic) or **sagas** (accept steps, undo on failure).`,
    },
    {
      title: 'Two-phase commit', tag: 'Option 1', state: {},
      flows: [['o', 'flight', 'ctrl', { edge: { label: 'prepare?' } }], ['o', 'hotel', 'ctrl'], ['o', 'car', 'ctrl'], ['flight', 'o', 'ctrl', { rate: 0.8 }], ['hotel', 'o', 'ctrl', { rate: 0.8 }], ['car', 'o', 'ctrl', { rate: 0.8 }]],
      m: { flight: 'Prepared (locked)', hotel: 'Prepared (locked)', car: 'Prepared (locked)', res: ['Waiting for coordinator', 'warn'] },
      text: `**2PC**: a coordinator asks everyone to **prepare** (lock resources and promise to commit). If all vote yes, it tells them to **commit**; otherwise everyone aborts.

It's atomic, but if the coordinator crashes after "prepare", participants sit holding locks, **blocked**, until it returns. It's slow and fragile across services and networks, so it's mostly used inside databases.`,
    },
    {
      title: 'Lab: run a saga', tag: 'Lab',
      lab: {
        title: 'Saga',
        controls: [{ id: 'fail', type: 'select', label: 'Which step fails?', options: [['none', 'Nothing fails'], ['car', 'Car rental fails'], ['hotel', 'Hotel fails']], value: 'car' }],
        run(v) {
          const failIdx = v.fail === 'none' ? 99 : SAGA.indexOf(v.fail);
          const flows = [], st = {}, m = {};
          SAGA.forEach((s, i) => {
            const db = { flight: 'fdb', hotel: 'hdb', car: 'cdb' }[s];
            if (i < failIdx) { flows.push(['o', s, 'req', { rate: 0.6 }], [s, db, 'write', { rate: 0.6 }]); if (failIdx < 99) { flows.push(['o', s, 'async', { rate: 0.6, edge: { label: 'compensate: cancel' } }]); st[s] = 'hot'; m[s] = ['Booked → cancelled', 'warn']; } else { st[s] = 'ok'; m[s] = ['Booked', 'good']; } }
            else if (i === failIdx) { flows.push(['o', s, 'fail']); st[s] = 'bad'; m[s] = ['Failed', 'bad']; }
            else m[s] = 'Not attempted';
          });
          m.res = failIdx < 99 ? ['Rolled back cleanly', 'good'] : ['Trip booked', 'good'];
          return { flows, state: st, m, out: tl('Each step has a <b>compensating action</b> (cancel flight, cancel hotel). On failure, the orchestrator runs compensations for completed steps in reverse order.', 'Mỗi bước có một <b>hành động bù trừ</b> (hủy vé máy bay, hủy khách sạn). Khi thất bại, bộ điều phối chạy các hành động bù trừ cho những bước đã xong theo thứ tự ngược lại.') };
        },
      },
      text: `A **saga** is a sequence of local transactions, each with a **compensating action** that semantically undoes it. Book flight → book hotel → book car. If the car fails, cancel the hotel, then cancel the flight.

Sagas can be **orchestrated** (a central coordinator, as here) or **choreographed** (each service reacts to events). The data is briefly inconsistent, so design for it.`,
      key: 'Sagas trade atomicity for availability: every step needs an undo, and every step must be idempotent because retries will happen.',
    },
    {
      title: 'The transactional outbox', tag: 'Pattern', lab: null, show: ['hotel', 'hdb', 'ob', 'relay', 'bus', 'o'], state: {},
      nodes: {},
      flows: [['hotel', 'hdb', 'write', { edge: { label: 'one transaction' } }], ['hotel', 'ob', 'write'], ['ob', 'relay', 'async'], ['relay', 'bus', 'async'], ['bus', 'o', 'async']],
      set: { hdb: { x: 84, y: 22 }, hotel: { x: 50, y: 30 } },
      m: { flight: '—', hotel: '—', car: '—', res: 'Event published reliably' },
      text: `A service must update its database **and** publish an event ("HotelBooked"). If it does the two separately, a crash in between loses the event or sends one for a write that rolled back.

**Outbox pattern**: write the event into an outbox table in the **same** local transaction as the data. A relay (or CDC) reads the outbox and publishes to the bus, retrying until it succeeds.`,
    },
  ],
};

const clocks = {
  id: 'time-ordering',
  title: 'Time, Ordering & CRDTs',
  mins: 8,
  summary: 'Machine clocks disagree, so “last write wins” can lose data. Logical clocks and CRDTs to the rescue.',
  learn: ['Clock skew', 'Last-write-wins and lost updates', 'Lamport and vector clocks', 'CRDTs for conflict-free merges'],
  metrics: [{ id: 'skew', label: 'Clock skew' }, { id: 'winner', label: 'LWW keeps' }, { id: 'ok', label: 'Correct?' }],
  nodes: {
    a: { t: 'server', x: 18, y: 26, label: 'Server A', sub: 'clock 12:00:00.000' },
    b: { t: 'server', x: 18, y: 74, label: 'Server B', sub: 'clock 12:00:00.300' },
    r: { t: 'db', x: 62, y: 50, label: 'Replica', sub: 'cart' },
    crdt: { t: 'chip', x: 62, y: 86, label: 'merged: {milk, eggs}', w: 220 },
  },
  steps: [
    {
      title: 'Lab: last write wins?', tag: 'Lab', show: ['a', 'b', 'r'],
      lab: {
        title: 'Two writes 100 ms apart',
        controls: [{ id: 'skew', label: 'Server B clock is ahead by', min: 0, max: 500, step: 10, value: 300, fmt: (v) => v + ' ms' }],
        run(v) {
          const tA = 100; const tB = 0 + v.skew; // A truly writes later (real t=100), B writes at real t=0
          const keeps = tB > tA ? 'B (older!)' : 'A (newer)';
          const bad = tB > tA;
          return {
            set: { a: { sub: `writes "eggs" at ${tA} ms` }, b: { sub: `writes "milk" at ${tB} ms*` }, r: { sub: 'keeps ' + (bad ? '“milk”' : '“eggs”') } },
            state: { r: bad ? 'bad' : 'ok' },
            flows: [['a', 'r', 'write'], ['b', 'r', 'write']],
            m: { skew: [ms(v.skew), grade(v.skew, 50, 101)], winner: keeps, ok: bad ? ['Newer write lost', 'bad'] : ['Yes', 'good'] },
            out: tl('B really wrote first, but its clock is fast, so its timestamp is larger. Timestamps from different machines can’t reliably order events.', 'B thực sự ghi trước, nhưng đồng hồ của nó chạy nhanh nên timestamp lớn hơn. Timestamp từ các máy khác nhau không sắp thứ tự sự kiện đáng tin được.'),
          };
        },
      },
      text: `Server B writes first (real time 0), server A writes 100 ms later. With **last-write-wins**, the replica keeps the larger timestamp. If B's clock is more than 100 ms fast, the **older** write wins and the newer one silently disappears.

NTP keeps clocks within milliseconds, not exactly. Skews of hundreds of milliseconds happen.`,
    },
    {
      title: 'Logical clocks', tag: 'Concept', lab: null, show: ['a', 'b', 'r'],
      notes: [{ x: 66, y: 4, title: 'Logical clocks', text: 'Lamport: counter, +1 per event,\n  max(mine, received) + 1\n→ consistent order\nVector: one counter per node\n→ detects concurrent writes', w: 320 }],
      flows: [['a', 'r', 'write'], ['b', 'r', 'write']], state: {},
      m: { skew: 'irrelevant', winner: '—', ok: '—' },
      text: `**Lamport clocks** replace wall time with a counter that respects cause and effect: if A's message caused B's event, B's number is larger. **Vector clocks** keep one counter per node, so you can tell "B happened after A" from "these happened concurrently, neither knew about the other".

Concurrent writes are real conflicts: you must merge them, or ask the user.`,
    },
    {
      title: 'CRDTs: merge without conflict', tag: 'Concept', add: ['crdt'], notes: [],
      flows: [['a', 'r', 'write'], ['b', 'r', 'write'], ['r', 'crdt', 'data']],
      set: { a: { sub: 'add “eggs”' }, b: { sub: 'add “milk”' }, r: { sub: 'OR-set cart' } }, state: { crdt: 'ok' },
      m: { skew: 'any', winner: 'Both (merged)', ok: ['Yes', 'good'] },
      text: `**CRDTs** (conflict-free replicated data types) are data structures designed so concurrent updates always merge to the same result in any order: counters, sets, maps, even text.

A cart as an add-wins set keeps both "milk" and "eggs". CRDTs power collaborative editors, offline-first apps and multi-region active-active databases.`,
      key: 'Don’t order events across machines by wall-clock time. Use logical clocks, a single leader, or data types that merge.',
    },
  ],
};

export default {
  id: 'm17',
  title: 'Distributed Systems Deep Dive',
  level: 3,
  blurb: 'Raft leader election, sagas and the outbox pattern, clocks and CRDTs.',
  lessons: [raft, tx, clocks],
  quiz: [
    { q: 'A 5-node Raft cluster can keep accepting writes with how many nodes down?', o: ['1', '2', '3', '4'], a: 1, e: 'It needs a majority (3 of 5), so it tolerates 2 failures.' },
    { q: 'Why are clusters usually 3 or 5 nodes, not 4?', o: ['4 is unlucky', '4 needs 3 for a majority, tolerating only 1 failure, same as 3 nodes', 'Raft forbids even numbers', 'Licensing'], a: 1, e: 'Even sizes add cost without adding fault tolerance.' },
    { q: 'In a saga, the car booking fails after flight and hotel succeeded. What happens?', o: ['Everything stays booked', 'Compensating actions cancel the hotel and flight', 'The database rolls back automatically', 'The saga retries forever'], a: 1, e: 'Each completed step is undone by its compensation, in reverse order.' },
    { q: 'What problem does the transactional outbox solve?', o: ['Slow queries', 'Updating the DB and publishing an event atomically', 'Clock skew', 'Leader election'], a: 1, e: 'Events are written in the same transaction as the data, then relayed reliably.' },
    { q: 'Why is last-write-wins with wall-clock timestamps risky?', o: ['Timestamps are too large', 'Clock skew can make an older write look newer, silently losing data', 'It needs consensus', 'It only works with SQL'], a: 1, e: 'Different machines’ clocks disagree; ordering by them can drop the real latest write.' },
  ],
};
