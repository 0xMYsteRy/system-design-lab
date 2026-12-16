import { ms, num, pct, table, grade, hash32 } from '../util.js';
import { tx } from '../i18n.js';

/* ---------- SQL vs NoSQL ---------- */
const DBT = {
  sql: ['Relational (SQL)', 'PostgreSQL, MySQL', 'Tables, joins, transactions. The safe default.'],
  kv: ['Key-value', 'Redis, DynamoDB', 'Get/put by key. Extremely fast and simple to scale.'],
  doc: ['Document', 'MongoDB, Firestore', 'JSON documents with flexible fields.'],
  wide: ['Wide-column', 'Cassandra, ScyllaDB', 'Huge write volumes, partitioned by key.'],
  graph: ['Graph', 'Neo4j', 'Relationships first: friends-of-friends, fraud rings.'],
  search: ['Search engine', 'Elasticsearch, OpenSearch', 'Full-text search and ranking via inverted indexes.'],
  ts: ['Time-series', 'TimescaleDB, InfluxDB', 'Metrics and events by time, with fast rollups.'],
  vec: ['Vector', 'pgvector, Pinecone', 'Find similar items by embedding (AI search).'],
};
const DBT_VI = {
  sql: 'Bảng, join, transaction. Lựa chọn mặc định an toàn.', kv: 'Get/put theo key. Cực nhanh và dễ mở rộng.', doc: 'Document JSON với các trường linh hoạt.', wide: 'Khối lượng ghi khổng lồ, chia vùng theo key.',
  graph: 'Quan hệ là trên hết: bạn của bạn, đường dây gian lận.', search: 'Tìm kiếm toàn văn và xếp hạng nhờ inverted index.', ts: 'Metric và sự kiện theo thời gian, tổng hợp nhanh.', vec: 'Tìm mục tương tự bằng embedding (tìm kiếm AI).',
};
const WORK = [
  ['orders', 'Orders & payments that must be correct', 'sql'],
  ['session', 'Sessions / shopping carts by user ID', 'kv'],
  ['catalog', 'Product catalog with varied attributes', 'doc'],
  ['iot', 'Millions of sensor writes per second', 'wide'],
  ['social', '“People you may know” recommendations', 'graph'],
  ['text', 'Search products by text with typos', 'search'],
  ['metrics', 'CPU metrics per server every 10 s', 'ts'],
  ['ai', 'Find images similar to this one', 'vec'],
];
const dbPos = [[16, 20], [38, 20], [62, 20], [84, 20], [16, 78], [38, 78], [62, 78], [84, 78]];
const sqlNoSql = {
  id: 'sql-vs-nosql',
  title: 'SQL vs NoSQL: Picking a Database',
  mins: 8,
  summary: 'Relational databases and the NoSQL families, and how access patterns decide between them.',
  learn: ['What relational databases give you', 'Key-value, document, wide-column, graph', 'Search, time-series and vector stores', 'Choosing by access pattern'],
  metrics: [{ id: 'pick', label: 'Best fit' }, { id: 'ex', label: 'Examples' }],
  nodes: {
    w: { t: 'chip', x: 50, y: 50, label: 'your workload', w: 230 },
    ...Object.fromEntries(Object.entries(DBT).map(([k, v], i) => [k, { t: k === 'kv' ? 'key' : k === 'search' ? 'search' : k === 'ts' ? 'chart' : k === 'graph' ? 'service' : 'db', x: dbPos[i][0], y: dbPos[i][1], label: v[0], sub: v[1] }])),
  },
  steps: [
    {
      title: 'Relational databases', tag: 'Concept', show: ['sql'], flows: [], state: { sql: 'focus' },
      m: { pick: 'Relational', ex: 'PostgreSQL, MySQL' },
      notes: [{ x: 32, y: 10, title: 'What SQL gives you', text: 'tables with a fixed schema\njoins across tables\nACID transactions\nrich queries & indexes\n40+ years of tooling', w: 300 }],
      text: `A **relational database** stores data in tables with a schema, links them with keys, and lets you query anything with SQL and joins. Transactions keep data correct.

PostgreSQL or MySQL is the right default for most products. They scale much further than people assume.`,
    },
    {
      title: 'The NoSQL families', tag: 'Concept', show: Object.keys(DBT), state: {}, notes: [],
      m: { pick: '—', ex: '—' },
      text: `**NoSQL** databases drop some relational features (joins, fixed schemas, sometimes transactions) to get easier horizontal scaling, flexible data, or speed for one access pattern.

**Key-value**: lookups by key. **Document**: JSON objects. **Wide-column**: massive writes partitioned by key. **Graph**: relationships. Plus specialists for **search**, **time-series** and **vectors**.`,
    },
    {
      title: 'Lab: match the workload', tag: 'Lab', add: ['w'],
      lab: {
        title: 'Workload',
        controls: [{ id: 'w', type: 'select', label: 'What do you need to store?', options: WORK.map((x) => [x[0], x[1]]), value: 'orders' }],
        run(v) {
          const wk = WORK.find((x) => x[0] === v.w);
          const k = wk[2];
          const state = {};
          for (const key of Object.keys(DBT)) state[key] = key === k ? 'ok' : 'dim';
          return {
            state, set: { w: { label: wk[1].length > 30 ? wk[1].slice(0, 30) + '…' : wk[1] } },
            flows: [['w', k, 'write']],
            m: { pick: [DBT[k][0], 'good'], ex: DBT[k][1] },
            out: tx(DBT[k][2], DBT_VI[k]),
          };
        },
      },
      text: `Choose each workload and see which family fits. Real systems often use several: Postgres for orders, Redis for sessions, Elasticsearch for search, all fed from the same events.

This is called **polyglot persistence**. Each extra database is another system to run, so add one only for a real need.`,
      key: 'Start from the access pattern (how you read and write), not from what’s fashionable.',
    },
  ],
};

/* ---------- Indexes ---------- */
const indexes = {
  id: 'indexes',
  title: 'Indexes: Finding Rows Fast',
  mins: 8,
  summary: 'Why a query can take 5 seconds or 1 millisecond on the same data, and what an index costs.',
  learn: ['Full table scans', 'B-tree indexes', 'Composite indexes and column order', 'The write cost of indexes'],
  metrics: [{ id: 'rows', label: 'Rows in table' }, { id: 'read', label: 'Rows/pages examined' }, { id: 'time', label: 'Query time' }],
  nodes: {
    q: { t: 'code', x: 12, y: 50, label: 'Query', sub: 'WHERE email = ?' },
    root: { t: 'chip', x: 46, y: 18, label: 'root', w: 100 },
    b1: { t: 'chip', x: 32, y: 48, label: 'a–m', w: 90 }, b2: { t: 'chip', x: 60, y: 48, label: 'n–z', w: 90 },
    l1: { t: 'chip', x: 24, y: 78, label: 'a–f', w: 80 }, l2: { t: 'chip', x: 40, y: 78, label: 'g–m', w: 80 }, l3: { t: 'chip', x: 54, y: 78, label: 'n–s', w: 80 }, l4: { t: 'chip', x: 68, y: 78, label: 't–z', w: 80 },
    tbl: { t: 'db', x: 88, y: 50, label: 'users table', sub: '10M rows' },
  },
  steps: [
    {
      title: 'The full table scan', tag: 'Problem', show: ['q', 'tbl'], flows: [['q', 'tbl', 'read', { rate: 3 }]],
      state: { tbl: 'hot' }, m: { rows: '10M', read: ['10,000,000', 'bad'], time: ['4.2 s', 'bad'] },
      text: `Find the user with email **tom@example.com**. Without help, the database must read every row and check it: a **full table scan**. On 10 million rows that is seconds, and it gets worse as the table grows.

It's like finding a word in a book with no index by reading every page.`,
    },
    {
      title: 'A B-tree index', tag: 'Concept', show: ['q', 'root', 'b1', 'b2', 'l1', 'l2', 'l3', 'l4', 'tbl'], state: { root: 'ok', b2: 'ok', l4: 'ok' },
      flows: [['q', 'root', 'read'], ['root', 'b2', 'read'], ['b2', 'l4', 'read'], ['l4', 'tbl', 'read', { edge: { label: 'row pointer' } }], ['root', 'b1', 'read', { rate: 0 }], ['b1', 'l1', 'read', { rate: 0 }], ['b1', 'l2', 'read', { rate: 0 }], ['b2', 'l3', 'read', { rate: 0 }]],
      m: { read: ['4 pages', 'good'], time: ['1 ms', 'good'] },
      text: `An **index** is a separate sorted structure, usually a **B-tree**, that maps column values to row locations. The database walks from the root down a few levels to the right leaf.

Each level narrows the search by hundreds of times, so even a billion rows needs only about 4 page reads.`,
    },
    {
      title: 'Lab: scan vs index', tag: 'Lab',
      lab: {
        title: 'Table size',
        controls: [{ id: 'n', label: 'Rows', min: 3, max: 10, step: 1, value: 7, fmt: (v) => num(Math.pow(10, v)) }, { id: 'idx', type: 'toggle', label: 'Index on email', value: true }],
        run(v) {
          const n = Math.pow(10, v.n);
          const depth = Math.max(1, Math.ceil(Math.log(n) / Math.log(300)));
          const t = v.idx ? depth * 0.25 : n * 0.00042;
          return {
            show: v.idx ? ['q', 'root', 'b1', 'b2', 'l1', 'l2', 'l3', 'l4', 'tbl'] : ['q', 'tbl'],
            flows: v.idx ? [['q', 'root', 'read'], ['root', 'b2', 'read'], ['b2', 'l4', 'read'], ['l4', 'tbl', 'read'], ['root', 'b1', 'read', { rate: 0 }], ['b1', 'l1', 'read', { rate: 0 }], ['b1', 'l2', 'read', { rate: 0 }], ['b2', 'l3', 'read', { rate: 0 }]] : [['q', 'tbl', 'read', { rate: 3 }]],
            state: v.idx ? { root: 'ok', b2: 'ok', l4: 'ok' } : { tbl: n > 1e6 ? 'hot' : undefined },
            set: { tbl: { sub: num(n) + ' rows' } },
            m: { rows: num(n), read: v.idx ? [depth + ' pages', 'good'] : [num(n), grade(n, 1e5, 1e7)], time: [ms(t), grade(t, 50, 500)] },
            out: v.idx ? tx(`Tree depth ≈ log₃₀₀(${num(n)}) = <b>${depth}</b>. Grows by one level for every 300× more rows.`, `Độ sâu cây ≈ log₃₀₀(${num(n)}) = <b>${depth}</b>. Thêm một tầng mỗi khi số dòng gấp 300 lần.`) : tx('Time grows in a straight line with table size.', 'Thời gian tăng theo đường thẳng với kích thước bảng.'),
          };
        },
      },
      text: `Grow the table from a thousand to ten billion rows with and without the index. The scan grows in a straight line; the index barely notices.`,
    },
    {
      title: 'Composite indexes & the write cost', tag: 'Practice', lab: null, show: ['q', 'tbl'], state: {},
      flows: [['q', 'tbl', 'write', { edge: { label: 'INSERT updates every index' } }]],
      notes: [{ x: 18, y: 10, title: 'Composite index', text: 'INDEX (user_id, created_at)\n✓ WHERE user_id = 7 ORDER BY created_at\n✓ WHERE user_id = 7\n✗ WHERE created_at > today   (leftmost first!)', w: 460 }],
      m: { read: '—', time: '—' },
      text: `An index on **(user_id, created_at)** serves "this user's posts, newest first" perfectly. Column order matters: it helps queries that use the **leftmost** columns.

Indexes aren't free: every insert or update must also update each index, and they take disk space. Index the queries you actually run, and check with **EXPLAIN**.`,
      key: 'Most "the database is slow" problems are a missing index. Fix that before reaching for caches or sharding.',
    },
  ],
};

/* ---------- Storage engines ---------- */
const engines = {
  id: 'storage-engines',
  title: 'Storage Engines: B-tree vs LSM-tree',
  mins: 7,
  summary: 'Update pages in place, or append and merge later? The choice behind Postgres versus Cassandra.',
  learn: ['How B-tree engines write', 'How LSM-trees write (memtable, SSTables)', 'Compaction', 'Read vs write amplification'],
  metrics: [{ id: 'eng', label: 'Engine' }, { id: 'w', label: 'Writes' }, { id: 'r', label: 'Reads' }],
  nodes: {
    app: { t: 'server', x: 10, y: 50, label: 'Writes' },
    wal: { t: 'doc', x: 34, y: 18, label: 'Write-ahead log', sub: 'append only' },
    bt: { t: 'db', x: 70, y: 50, label: 'B-tree pages', sub: 'update in place' },
    mem: { t: 'cache', x: 40, y: 58, label: 'Memtable', sub: 'sorted, in RAM' },
    s1: { t: 'doc', x: 66, y: 34, label: 'SSTable 1' }, s2: { t: 'doc', x: 66, y: 58, label: 'SSTable 2' }, s3: { t: 'doc', x: 66, y: 82, label: 'SSTable 3' },
    big: { t: 'doc', x: 90, y: 58, label: 'Compacted', sub: 'merged, sorted' },
  },
  steps: [
    {
      title: 'B-tree: update in place', tag: 'Engine 1', show: ['app', 'wal', 'bt'],
      flows: [['app', 'wal', 'write'], ['app', 'bt', 'write', { edge: { label: 'random page writes' } }]],
      m: { eng: 'B-tree (Postgres, MySQL)', w: ['Random I/O', 'warn'], r: ['Fast, one place', 'good'] },
      text: `Most relational databases use **B-trees**: data lives in fixed-size pages, and an update rewrites the page where the row lives. A **write-ahead log** records each change first so a crash can be recovered.

Reads are fast and predictable. Writes cause random disk I/O, which limits very high write rates.`,
    },
    {
      title: 'LSM-tree: append, then merge', tag: 'Engine 2', show: ['app', 'wal', 'mem', 's1', 's2', 's3', 'big'],
      flows: [['app', 'wal', 'write'], ['app', 'mem', 'write'], ['mem', 's3', 'write', { rate: 0.4, edge: { label: 'flush when full' } }], ['s1', 'big', 'async', { rate: 0.3 }], ['s2', 'big', 'async', { rate: 0.3 }]],
      m: { eng: 'LSM (Cassandra, RocksDB)', w: ['Sequential, very fast', 'good'], r: ['May check several files', 'warn'] },
      text: `**Log-structured merge trees** collect writes in a sorted in-memory **memtable**, then flush it to disk as an immutable sorted file (**SSTable**). Background **compaction** merges files and drops old versions.

All disk writes are sequential, so write throughput is huge. Reads may need to check the memtable and several SSTables (Bloom filters help skip most).`,
      key: 'B-trees favour reads and in-place updates. LSM-trees favour heavy writes. Pick the engine for your read/write mix.',
    },
  ],
};

/* ---------- ACID & isolation ---------- */
const ISO = {
  ru: ['Read uncommitted', ['dirty read', 'non-repeatable read', 'phantom', 'lost update']],
  rc: ['Read committed', ['non-repeatable read', 'phantom', 'lost update']],
  rr: ['Repeatable read / snapshot', ['phantom (some DBs)', 'write skew']],
  ser: ['Serializable', []],
};
const ANOM_VI = { 'dirty read': 'dirty read', 'non-repeatable read': 'non-repeatable read', phantom: 'phantom', 'lost update': 'lost update', 'phantom (some DBs)': 'phantom (một số DB)', 'write skew': 'write skew' };
const acid = {
  id: 'acid-transactions',
  title: 'ACID Transactions & Isolation',
  mins: 9,
  summary: 'Atomicity, consistency, isolation, durability, and the anomalies each isolation level allows.',
  learn: ['What each ACID letter guarantees', 'Atomic money transfers', 'Isolation levels and anomalies', 'Two buyers, one seat'],
  metrics: [{ id: 'a', label: 'Alice balance' }, { id: 'b', label: 'Bob balance' }, { id: 'res', label: 'Result' }],
  nodes: {
    app: { t: 'server', x: 12, y: 50, label: 'Transfer $100' },
    a: { t: 'card', x: 56, y: 22, label: 'Alice', sub: '$500' },
    b: { t: 'card', x: 56, y: 78, label: 'Bob', sub: '$200' },
    log: { t: 'doc', x: 88, y: 50, label: 'Commit log', sub: 'fsync to disk' },
    t1: { t: 'user', x: 12, y: 22, label: 'Buyer 1' }, t2: { t: 'user', x: 12, y: 78, label: 'Buyer 2' },
    seat: { t: 'chip', x: 56, y: 50, label: 'Seat 14C: free', w: 170 },
  },
  steps: [
    {
      title: 'Atomicity: all or nothing', tag: 'A', show: ['app', 'a', 'b'],
      flows: [['app', 'a', 'write', { edge: { label: '−100' } }], ['app', 'b', 'fail', { edge: { label: '+100' } }]],
      set: { a: { sub: '$400' }, b: { sub: '$200' } }, state: { b: 'bad' },
      m: { a: '$400', b: '$200', res: ['$100 vanished!', 'bad'] },
      text: `Transferring money is two writes: subtract from Alice, add to Bob. If the server crashes between them, $100 disappears.

**Atomicity** means the transaction happens completely or not at all. On failure, the database rolls back the first write.`,
    },
    {
      title: 'Consistency & durability', tag: 'C · D', add: ['log'], state: { a: 'ok', b: 'ok' },
      flows: [['app', 'a', 'write'], ['app', 'b', 'write'], ['app', 'log', 'write', { edge: { label: 'COMMIT' } }]],
      set: { a: { sub: '$400' }, b: { sub: '$300' } },
      m: { a: '$400', b: '$300', res: ['Committed', 'good'] },
      text: `**Consistency** means a transaction moves the data from one valid state to another: rules like "balance ≥ 0" and foreign keys always hold.

**Durability** means once the database says COMMIT, the data survives a crash, because it has been written to the log on disk (and often to a replica).`,
    },
    {
      title: 'Isolation: two buyers, one seat', tag: 'I', show: ['t1', 't2', 'seat'], state: { seat: 'bad' },
      flows: [['t1', 'seat', 'read'], ['t2', 'seat', 'read'], ['t1', 'seat', 'write', { rate: 0.6 }], ['t2', 'seat', 'write', { rate: 0.6 }]],
      set: { seat: { label: 'Seat 14C: sold twice!' } },
      m: { a: '—', b: '—', res: ['Double booking', 'bad'] },
      text: `Two people open the same seat at the same moment. Both read "free", both write "sold to me". One overwrites the other: a **lost update**, and two people show up for one seat.

**Isolation** controls how much concurrent transactions can see of each other. Stronger isolation prevents more anomalies but costs throughput.`,
    },
    {
      title: 'Lab: isolation levels', tag: 'Lab',
      lab: {
        title: 'Isolation level',
        controls: [{ id: 'lvl', type: 'select', label: 'Level', options: Object.entries(ISO).map(([k, v]) => [k, v[0]]), value: 'rc' }, { id: 'lock', type: 'toggle', label: 'Use SELECT … FOR UPDATE (row lock)', value: false }],
        run(v) {
          const allowed = ISO[v.lvl][1];
          const safe = v.lock || v.lvl === 'ser' || v.lvl === 'rr';
          return {
            state: { seat: safe ? 'ok' : 'bad' },
            set: { seat: { label: safe ? 'Seat 14C: Buyer 1 ✓' : 'Seat 14C: sold twice!' } },
            flows: safe ? [['t1', 'seat', 'write'], ['t2', 'seat', 'fail', { rate: 0.6 }]] : [['t1', 'seat', 'write', { rate: 0.6 }], ['t2', 'seat', 'write', { rate: 0.6 }]],
            m: { res: safe ? ['Second buyer rejected / retries', 'good'] : ['Double booking', 'bad'] },
            out: tx(`<b>${ISO[v.lvl][0]}</b> still allows: ${allowed.length ? allowed.join(', ') : 'nothing — behaves as if transactions ran one at a time'}.`, `<b>${ISO[v.lvl][0]}</b> vẫn cho phép: ${allowed.length ? allowed.map((a) => ANOM_VI[a] || a).join(', ') : 'không gì cả — như thể các transaction chạy lần lượt từng cái'}.`),
          };
        },
      },
      text: `Most databases default to **read committed**, which still allows lost updates. Try stronger levels, or keep read committed and lock the row with **SELECT … FOR UPDATE**.

Another common fix: a conditional write, \`UPDATE seats SET owner = ? WHERE id = ? AND owner IS NULL\`, and check that one row changed.`,
      key: 'Know your database’s default isolation level. Many real bugs are concurrency bugs that only appear under load.',
    },
  ],
};

/* ---------- Replication ---------- */
const replication = {
  id: 'replication',
  title: 'Replication: Leaders, Followers & Lag',
  mins: 10,
  summary: 'Copies of the data on several machines for reads and safety, and the surprises replication lag causes.',
  learn: ['Single-leader replication', 'Replication lag and read-your-writes', 'Sync vs async replicas', 'Multi-leader and leaderless (quorums)'],
  metrics: [{ id: 'lag', label: 'Replication lag' }, { id: 'see', label: 'User sees own change?' }, { id: 'model', label: 'Topology' }],
  nodes: {
    u: { t: 'user', x: 9, y: 50, label: 'Tom', sub: 'renames to “Tommy”' },
    app: { t: 'server', x: 30, y: 50, label: 'App' },
    L: { t: 'db', x: 60, y: 50, label: 'Leader', sub: 'all writes' },
    f1: { t: 'db', x: 88, y: 20, label: 'Follower 1' },
    f2: { t: 'db', x: 88, y: 80, label: 'Follower 2' },
    L2: { t: 'db', x: 60, y: 16, label: 'Leader (EU)' },
    n1: { t: 'db', x: 62, y: 16, label: 'Node 1' }, n2: { t: 'db', x: 62, y: 50, label: 'Node 2' }, n3: { t: 'db', x: 62, y: 84, label: 'Node 3' },
  },
  steps: [
    {
      title: 'One leader, many followers', tag: 'Topology', show: ['app', 'L', 'f1', 'f2'],
      flows: [['app', 'L', 'write', { rate: 0.6 }], ['L', 'f1', 'data', { rate: 0.6 }], ['L', 'f2', 'data', { rate: 0.6 }], ['app', 'f1', 'read', { rate: 1.2 }], ['app', 'f2', 'read', { rate: 1.2 }]],
      m: { lag: '~50 ms', see: '—', model: 'Single leader' },
      text: `All writes go to the **leader**, which streams its change log to **followers** (replicas). Reads can go to any follower, so read capacity grows with each replica, and a follower can be promoted if the leader dies.

This is the default setup for Postgres, MySQL and MongoDB.`,
    },
    {
      title: 'Lab: “I saved it and it’s gone”', tag: 'Lab', add: ['u'],
      lab: {
        title: 'Replication settings',
        controls: [
          { id: 'lag', label: 'Replication lag', min: 0, max: 5000, step: 100, value: 1500, fmt: (v) => ms(v) },
          { id: 'ryw', type: 'toggle', label: 'Read-your-writes: read own profile from leader for 10 s', value: false },
          { id: 'sync', type: 'toggle', label: 'Synchronous replication to follower 1', value: false },
        ],
        run(v) {
          const reload = 300; // user reloads after 300 ms
          const lag = v.sync ? 0 : v.lag;
          const stale = !v.ryw && lag > reload;
          return {
            flows: [['u', 'app', 'req'], ['app', 'L', 'write', { rate: 0.6 }], ['L', 'f1', v.sync ? 'write' : 'data', { rate: 0.6 }], ['L', 'f2', 'data', { rate: 0.6 }], v.ryw ? ['app', 'L', 'read', { rate: 1 }] : ['app', 'f2', 'read', { rate: 1 }]],
            set: { f2: { sub: stale ? 'name = “Tom” (old)' : 'name = “Tommy”', badge: lag ? ms(lag) + ' behind' : null, badgeCls: lag > 1000 ? 'bad' : 'warn' }, L: { sub: 'name = “Tommy”' } },
            state: { f2: stale ? 'bad' : undefined },
            m: { lag: [ms(lag), grade(lag, 200, 1000)], see: stale ? ['No: sees old name', 'bad'] : ['Yes', 'good'], model: v.sync ? 'Semi-sync' : 'Async' },
            out: v.sync ? tx('Synchronous replication: no lag on follower 1, but every write waits for it, and a slow follower slows all writes.', 'Replication đồng bộ: follower 1 không trễ, nhưng mọi lượt ghi phải chờ nó, và một follower chậm làm chậm mọi lượt ghi.') : '',
          };
        },
      },
      text: `Tom renames himself and reloads 300 ms later. The reload reads from a follower that is 1.5 s behind, so he sees his old name. Nothing is broken; the replica just hasn't caught up.

Turn on **read-your-writes** (route a user's own reads to the leader for a short time) or **synchronous** replication and compare.`,
      key: 'Async replicas are **eventually consistent**. Design for lag: read-your-writes, monotonic reads, or read critical data from the leader.',
    },
    {
      title: 'Multi-leader', tag: 'Topology', lab: null, show: ['app', 'L', 'L2', 'f1', 'f2'],
      flows: [['app', 'L', 'write'], ['app', 'L2', 'write'], ['L', 'L2', 'data'], ['L2', 'L', 'data'], ['L', 'f2', 'data', { rate: 0.5 }]],
      set: { L: { label: 'Leader (Asia)', sub: 'accepts writes' }, f2: { badge: null, sub: '' } }, state: {},
      m: { lag: 'cross-region', see: '—', model: 'Multi-leader' },
      text: `With users on several continents, each region can have its own leader that accepts writes locally and syncs with the others. Writes are fast everywhere and a region can work offline.

The hard part: two leaders can change the same row at once. You need **conflict resolution** (last-write-wins, merge rules, or CRDTs).`,
    },
    {
      title: 'Leaderless & quorums', tag: 'Topology', show: ['app', 'n1', 'n2', 'n3'],
      lab: {
        title: 'Quorum (N = 3)',
        controls: [{ id: 'w', label: 'W: write acks needed', min: 1, max: 3, step: 1, value: 2 }, { id: 'r', label: 'R: replicas read', min: 1, max: 3, step: 1, value: 2 }, { id: 'down', type: 'toggle', label: 'Node 3 is down', value: false }],
        run(v) {
          const alive = v.down ? 2 : 3;
          const canW = alive >= v.w, canR = alive >= v.r;
          const strong = v.w + v.r > 3;
          return {
            state: { n3: v.down ? 'down' : undefined },
            flows: [['app', 'n1', 'write'], ['app', 'n2', 'write'], ['app', 'n3', v.down ? 'fail' : 'write'], ['n1', 'app', 'read', { rate: 0.7 }], ['n2', 'app', 'read', { rate: 0.7 }]],
            m: { model: 'Leaderless (Dynamo-style)', see: strong ? ['Yes: R + W > N', 'good'] : ['Maybe stale: R + W ≤ N', 'warn'], lag: canW && canR ? ['Available', 'good'] : ['Some ops fail', 'bad'] },
            out: table([[tx('Writes succeed?', 'Ghi thành công?'), canW ? tx('yes', 'có') : tx('no (need ' + v.w + ' acks)', 'không (cần ' + v.w + ' xác nhận)')], [tx('Reads succeed?', 'Đọc thành công?'), canR ? tx('yes', 'có') : tx('no', 'không')], [tx('Read sees latest write?', 'Đọc thấy lượt ghi mới nhất?'), strong ? tx('yes, overlap guaranteed', 'có, đảm bảo giao nhau') : tx('not guaranteed', 'không đảm bảo')]]),
          };
        },
      },
      text: `In **leaderless** systems (Cassandra, DynamoDB), the client writes to several replicas and reads from several. With N copies, wait for **W** write acks and read **R** replicas.

If **R + W > N**, every read overlaps at least one node with the latest write. Try W=2, R=2, then take a node down. Then try W=1, R=1: fast, but reads can be stale.`,
    },
  ],
};

/* ---------- Sharding ---------- */
const SHK = {
  hash: ['hash(user_id)', [0.25, 0.26, 0.24, 0.25], 'Even spread. Range queries across users hit every shard.'],
  range: ['created_at (by month)', [0.04, 0.06, 0.1, 0.8], 'All new writes go to the newest shard: a write hotspot.'],
  country: ['country', [0.62, 0.2, 0.1, 0.08], 'Big countries overload their shard. Good for data residency.'],
  celeb: ['hash(user_id) + celebrity', [0.22, 0.58, 0.1, 0.1], 'One celebrity’s followers and likes pile onto one shard.'],
  dir: ['directory (lookup table)', [0.25, 0.25, 0.25, 0.25], 'Flexible: move tenants between shards. The directory must be fast and highly available.'],
};
const SHK_VI = {
  hash: 'Rải đều. Truy vấn theo dải trên nhiều người dùng phải chạm mọi shard.', range: 'Mọi lượt ghi mới dồn vào shard mới nhất: một điểm nóng ghi.', country: 'Nước lớn làm quá tải shard của mình. Tốt cho quy định lưu trữ dữ liệu.',
  celeb: 'Người theo dõi và lượt thích của một người nổi tiếng dồn lên một shard.', dir: 'Linh hoạt: dời tenant giữa các shard. Directory phải nhanh và khả dụng cao.',
};
const sharding = {
  id: 'sharding',
  title: 'Sharding: Splitting the Database',
  mins: 10,
  summary: 'When one machine can’t hold the writes, split rows across many. The shard key decides everything.',
  learn: ['Why shard (and why not yet)', 'Hash, range, geo and directory sharding', 'Choosing a shard key and avoiding hotspots', 'Cross-shard queries and resharding'],
  metrics: [{ id: 'key', label: 'Shard key' }, { id: 'max', label: 'Busiest shard' }, { id: 'verdict', label: 'Verdict' }],
  nodes: {
    app: { t: 'server', x: 10, y: 50, label: 'App' },
    rt: { t: 'service', x: 34, y: 50, label: 'Shard router' },
    s0: { t: 'db', x: 68, y: 13, label: 'Shard 1' }, s1: { t: 'db', x: 68, y: 38, label: 'Shard 2' }, s2: { t: 'db', x: 68, y: 63, label: 'Shard 3' }, s3: { t: 'db', x: 68, y: 88, label: 'Shard 4' },
    one: { t: 'db', x: 68, y: 50, label: 'One big database', sub: '4 TB · 40K writes/s' },
  },
  steps: [
    {
      title: 'One database hits the ceiling', tag: 'Problem', show: ['app', 'one'],
      flows: [['app', 'one', 'write', { rate: 3 }]], state: { one: 'bad' }, set: { one: { bar: 0.98 } },
      m: { key: '—', max: ['100%', 'bad'], verdict: 'Too many writes' },
      text: `Replicas help with reads, but every write still goes to one leader. When writes or data size outgrow the biggest machine you can buy, you must split the data.

**Sharding** (horizontal partitioning) puts different rows on different databases. Each shard holds a slice and takes only its share of the writes.`,
    },
    {
      title: 'Lab: choose a shard key', tag: 'Lab', show: ['app', 'rt', 's0', 's1', 's2', 's3'], state: {},
      lab: {
        title: 'Shard key',
        controls: [{ id: 'k', type: 'select', label: 'Partition by', options: Object.entries(SHK).map(([k, v]) => [k, v[0]]), value: 'hash' }],
        run(v) {
          const [name, load, note] = SHK[v.k];
          const max = Math.max(...load);
          const set = {}, state = {};
          load.forEach((l, i) => { set['s' + i] = { bar: l * 2.2, sub: pct(l) + ' of traffic' }; if (l > 0.45) state['s' + i] = 'bad'; });
          return {
            set, state,
            flows: [['app', 'rt', 'write', { rate: 3 }], ...load.map((l, i) => ['rt', 's' + i, 'write', { rate: 3 * l }])],
            m: { key: name, max: [pct(max), grade(max, 0.35, 0.5)], verdict: max < 0.35 ? ['Balanced', 'good'] : ['Hotspot', 'bad'] },
            out: tx(note, SHK_VI[v.k]),
          };
        },
      },
      text: `Try each shard key and watch the load. **Hash** spreads evenly. **Range by date** sends all new writes to one shard. **Country** makes the biggest country's shard melt. Even a good hash suffers when one celebrity's data is huge.

A good shard key has **high cardinality**, spreads load evenly, and keeps data you query together on the same shard.`,
      key: 'The shard key is the hardest decision to change later. Choose it from your most important queries.',
    },
    {
      title: 'The costs of sharding', tag: 'Challenges', lab: null,
      flows: [['app', 'rt', 'read', { rate: 1, edge: { label: 'top 10 posts globally?' } }], ['rt', 's0', 'read'], ['rt', 's1', 'read'], ['rt', 's2', 'read'], ['rt', 's3', 'read']],
      set: { s0: { bar: null, sub: '' }, s1: { bar: null, sub: '' }, s2: { bar: null, sub: '' }, s3: { bar: null, sub: '' } }, state: {},
      m: { key: 'hash(user_id)', max: '25%', verdict: ['Scatter-gather', 'warn'] },
      text: `Queries that don't include the shard key must ask **every** shard and merge the results. Joins and transactions across shards become hard or impossible. **Resharding** (going from 4 to 8 shards) means moving data while live; consistent hashing or many small virtual shards make this easier.

So: exhaust indexes, caching, replicas and vertical scaling first. Many teams use managed systems (Vitess, Citus, DynamoDB, Spanner) that handle sharding for them.`,
    },
  ],
};

/* ---------- CAP ---------- */
const cap = {
  id: 'cap-consistency',
  title: 'CAP, PACELC & Consistency Models',
  mins: 9,
  summary: 'During a network partition you must choose: refuse requests, or answer with possibly stale data.',
  learn: ['Consistency, availability, partition tolerance', 'CP vs AP during a partition', 'PACELC: the latency trade-off without partitions', 'Strong, eventual and causal consistency'],
  metrics: [{ id: 'mode', label: 'Choice' }, { id: 'c', label: 'Consistent?' }, { id: 'a', label: 'Available?' }],
  nodes: {
    u1: { t: 'user', x: 10, y: 22, label: 'User in Asia' }, u2: { t: 'user', x: 10, y: 78, label: 'User in US' },
    n1: { t: 'db', x: 44, y: 22, label: 'Replica Asia', sub: 'stock = 1' }, n2: { t: 'db', x: 44, y: 78, label: 'Replica US', sub: 'stock = 1' },
  },
  steps: [
    {
      title: 'Three guarantees', tag: 'Concept', show: ['u1', 'u2', 'n1', 'n2'],
      flows: [['u1', 'n1', 'req'], ['u2', 'n2', 'req'], ['n1', 'n2', 'data'], ['n2', 'n1', 'data']],
      notes: [{ x: 62, y: 20, title: 'CAP', text: 'C  every read sees the latest write\nA  every request gets an answer\nP  keeps working if the network\n   between nodes breaks', w: 340 }],
      m: { mode: 'Normal operation', c: ['Yes', 'good'], a: ['Yes', 'good'] },
      text: `**Consistency**: every read returns the most recent write. **Availability**: every request to a working node gets a response. **Partition tolerance**: the system keeps going when messages between nodes are lost.

Networks do fail, so partitions will happen. The real question is what you do **during** one.`,
    },
    {
      title: 'Lab: the network splits', tag: 'Lab', notes: [],
      lab: {
        title: 'During a partition',
        controls: [{ id: 'p', type: 'toggle', label: 'Cut the link between regions', value: true }, { id: 'mode', type: 'select', label: 'System chooses', options: [['cp', 'CP – stay consistent, refuse some requests'], ['ap', 'AP – stay available, accept divergence']], value: 'cp' }],
        run(v) {
          if (!v.p) return { edges: [['n1', 'n2']], flows: [['u1', 'n1', 'req'], ['u2', 'n2', 'req'], ['n1', 'n2', 'data']], m: { mode: 'No partition', c: ['Yes', 'good'], a: ['Yes', 'good'] }, set: { n1: { sub: 'stock = 1' }, n2: { sub: 'stock = 1' } } };
          if (v.mode === 'cp') return {
            edges: [['n1', 'n2', { cut: true }]], flows: [['u1', 'n1', 'req'], ['n1', 'u1', 'res'], ['u2', 'n2', 'fail']],
            state: { n2: 'down' }, set: { n1: { sub: 'stock = 0 (sold)' }, n2: { sub: 'refusing: no quorum' } },
            m: { mode: 'CP', c: ['Yes', 'good'], a: ['No (US side errors)', 'bad'] },
            out: tx('Right for: bank balances, inventory, bookings, leader election. Examples: etcd, ZooKeeper, Spanner, HBase.', 'Hợp cho: số dư ngân hàng, tồn kho, đặt chỗ, bầu leader. Ví dụ: etcd, ZooKeeper, Spanner, HBase.'),
          };
          return {
            edges: [['n1', 'n2', { cut: true }]], flows: [['u1', 'n1', 'req'], ['n1', 'u1', 'res'], ['u2', 'n2', 'req'], ['n2', 'u2', 'res']],
            state: { n1: 'hot', n2: 'hot' }, set: { n1: { sub: 'sold to Asia user' }, n2: { sub: 'sold to US user' } },
            m: { mode: 'AP', c: ['No: last item sold twice', 'bad'], a: ['Yes', 'good'] },
            out: tx('Right for: likes, feeds, shopping carts, DNS. Reconcile after the partition heals. Examples: Cassandra, DynamoDB (default), CouchDB.', 'Hợp cho: lượt thích, feed, giỏ hàng, DNS. Hòa giải sau khi mạng nối lại. Ví dụ: Cassandra, DynamoDB (mặc định), CouchDB.'),
          };
        },
      },
      text: `Cut the link and choose **CP**: the side that can't reach a majority refuses requests, so data stays correct but some users get errors. Choose **AP**: both sides keep answering, but they diverge (the last item gets sold twice) and must be reconciled later.

Neither is wrong. The business decides which failure is worse.`,
      key: 'CAP really says: when the network partitions, choose between **consistency** and **availability**.',
    },
    {
      title: 'PACELC & consistency models', tag: 'Beyond CAP', lab: null, show: [],
      notes: [{ x: 4, y: 6, title: 'PACELC', text: 'if Partition: choose A or C\nElse (normal times): choose\n   Latency or Consistency\n(sync replication = slower but consistent)', w: 360 },
        { x: 50, y: 6, title: 'Consistency models (strong → weak)', text: 'linearizable   like one copy\nsequential     same order for all\ncausal         cause before effect\nread-your-writes  see your own changes\neventual       converges… eventually', w: 420 }],
      m: { mode: '—', c: '—', a: '—' },
      text: `**PACELC** adds the everyday trade-off: even without a partition, waiting for replicas to confirm makes writes slower. So systems choose between **latency** and **consistency** all the time.

Consistency is not just on/off. Between "linearizable" and "eventual" sit useful models like **causal** and **read-your-writes**, which give users sensible behaviour at lower cost.`,
    },
  ],
};

/* ---------- IDs ---------- */
const ids = {
  id: 'unique-ids',
  title: 'Unique IDs at Scale',
  mins: 7,
  summary: 'Auto-increment breaks once you have many writers. UUIDs, ticket servers and Snowflake IDs.',
  learn: ['Why auto-increment fails with shards', 'UUIDs (v4 vs v7)', 'Snowflake: time + machine + sequence', 'Sortable IDs and their trade-offs'],
  metrics: [{ id: 'scheme', label: 'Scheme' }, { id: 'size', label: 'Size' }, { id: 'sort', label: 'Time-sortable?' }, { id: 'coord', label: 'Coordination' }],
  nodes: {
    s1: { t: 'server', x: 14, y: 22, label: 'Shard 1' }, s2: { t: 'server', x: 14, y: 78, label: 'Shard 2' },
    gen: { t: 'key', x: 50, y: 50, label: 'ID generator' },
    out: { t: 'chip', x: 50, y: 86, label: '—', w: 420 },
  },
  steps: [
    {
      title: 'Auto-increment breaks', tag: 'Problem', show: ['s1', 's2'], flows: [],
      set: { s1: { sub: 'next id = 1001' }, s2: { sub: 'next id = 1001' } }, state: { s1: 'bad', s2: 'bad' },
      m: { scheme: 'Auto-increment', size: '8 bytes', sort: 'Yes', coord: ['Per database', 'bad'] },
      text: `A single database hands out 1, 2, 3… easily. With two shards, both generate 1001, and IDs collide. A central counter fixes that but becomes a bottleneck and a single point of failure.

Sequential IDs also leak business data ("order #1043" tells competitors your volume) and let attackers guess URLs.`,
    },
    {
      title: 'Lab: generate IDs', tag: 'Lab', show: ['s1', 's2', 'gen', 'out'], state: {},
      lab: {
        title: 'ID scheme',
        controls: [{ id: 's', type: 'select', label: 'Scheme', options: [['uuid4', 'UUID v4 (random)'], ['uuid7', 'UUID v7 (time + random)'], ['snow', 'Snowflake (64-bit)'], ['ticket', 'Ticket server (central counter)']], value: 'snow' }, { id: 'go', type: 'button', label: 'Generate another' }],
        run(v) {
          const t = 1765800000000 + v.go * 7;
          const hex = (n, l) => (hash32(String(n)) >>> 0).toString(16).padStart(8, '0').slice(0, l);
          let id, M;
          if (v.s === 'uuid4') { id = `${hex(v.go, 8)}-${hex(v.go + 1, 4)}-4${hex(v.go + 2, 3)}-a${hex(v.go + 3, 3)}-${hex(v.go + 4, 8)}${hex(v.go + 5, 4)}`; M = ['UUID v4', '16 bytes', ['No: random order', 'warn'], ['None', 'good'], 'Random inserts scatter across a B-tree index, which slows writes on big tables.']; }
          else if (v.s === 'uuid7') { id = `${t.toString(16).slice(0, 8)}-${t.toString(16).slice(8, 12)}-7${hex(v.go, 3)}-b${hex(v.go + 1, 3)}-${hex(v.go + 2, 8)}${hex(v.go + 3, 4)}`; M = ['UUID v7', '16 bytes', ['Yes (ms prefix)', 'good'], ['None', 'good'], 'Timestamp first, random after: unique without coordination and index-friendly.']; }
          else if (v.s === 'snow') { const ms_ = (t - 1288834974657); const worker = v.go % 2 ? 17 : 3; const seq = v.go % 4096; const big = (BigInt(ms_) << 22n) | (BigInt(worker) << 12n) | BigInt(seq); id = big.toString(); M = ['Snowflake', '8 bytes', ['Yes', 'good'], ['Worker IDs assigned once', 'good'], `41 bits time (${ms_} ms) · 10 bits worker (${worker}) · 12 bits sequence (${seq}). 4,096 IDs per ms per worker.`]; }
          else { id = String(5000 + v.go); M = ['Ticket server', '8 bytes', ['Yes', 'good'], ['Every ID: central call', 'bad'], 'Simple and compact, but a bottleneck and single point of failure (run two with odd/even).']; }
          return {
            set: { out: { label: id }, s1: { sub: '' }, s2: { sub: '' } },
            flows: v.s === 'ticket' ? [['s1', 'gen', 'req'], ['s2', 'gen', 'req'], ['gen', 's1', 'res'], ['gen', 's2', 'res']] : [['s1', 'gen', 'req', { rate: 0 }], ['gen', 'out', 'write']],
            show: v.s === 'ticket' ? ['s1', 's2', 'gen', 'out'] : ['s1', 's2', 'gen', 'out'],
            set2: null,
            m: { scheme: M[0], size: M[1], sort: M[2], coord: M[3] },
            out: tx(M[4], {
              uuid4: 'Insert ngẫu nhiên rải khắp index B-tree, làm chậm việc ghi trên bảng lớn.',
              uuid7: 'Timestamp trước, ngẫu nhiên sau: duy nhất mà không cần phối hợp và thân thiện với index.',
              snow: M[4].replace('bits time', 'bit thời gian').replace('bits worker', 'bit worker').replace('bits sequence', 'bit số thứ tự').replace('4,096 IDs per ms per worker.', '4.096 ID mỗi ms mỗi worker.'),
              ticket: 'Đơn giản và gọn, nhưng là nút thắt và single point of failure (chạy hai cái chia số chẵn/lẻ).',
            }[v.s]),
          };
        },
      },
      text: `Generate IDs with each scheme. **UUID v4** is random: no coordination, but 16 bytes and bad for index locality. **UUID v7** puts a timestamp first so IDs sort by time. **Snowflake** (from Twitter) packs time, machine and a counter into 64 bits.

Each machine generates IDs locally, with no network call, and they still sort roughly by creation time.`,
      key: 'For most new systems: UUID v7 or a Snowflake-style ID. Both are unique without coordination and sort by time.',
    },
  ],
};

export default {
  id: 'm10',
  title: 'Databases',
  level: 2,
  blurb: 'Choosing a database, indexes, storage engines, ACID, replication, sharding, CAP and IDs.',
  lessons: [sqlNoSql, indexes, engines, acid, replication, sharding, cap, ids],
  quiz: [
    { q: 'A query on a 50M-row table takes 6 seconds. Most likely first fix?', o: ['Shard the table', 'Add an index matching the WHERE clause', 'Switch to NoSQL', 'Add read replicas'], a: 1, e: 'Missing indexes are the most common cause; a B-tree turns a full scan into a few page reads.' },
    { q: 'A user updates their profile and immediately sees the old value. Likely cause?', o: ['Disk failure', 'Reading from an async replica that hasn’t caught up', 'A missing index', 'CORS'], a: 1, e: 'Replication lag. Fix with read-your-writes routing or reading from the leader.' },
    { q: 'With N = 3 replicas, which setting guarantees reads see the latest write?', o: ['W=1, R=1', 'W=2, R=1', 'W=2, R=2', 'W=1, R=2'], a: 2, e: 'R + W > N (2 + 2 > 3) guarantees the read and write sets overlap.' },
    { q: 'Sharding a logs table by date usually causes…', o: ['Even load', 'All new writes hitting the newest shard', 'Faster joins', 'No need for indexes'], a: 1, e: 'Range keys on time create a write hotspot on the latest range.' },
    { q: 'During a network partition, an inventory system that refuses writes on the minority side has chosen…', o: ['AP', 'CP', 'Neither', 'Both'], a: 1, e: 'It keeps data consistent and sacrifices availability on one side.' },
    { q: 'Two buyers can both reserve the last seat. Which fixes it?', o: ['A bigger cache', 'SELECT … FOR UPDATE or a conditional UPDATE … WHERE owner IS NULL', 'Async replication', 'UUID v4 IDs'], a: 1, e: 'Locking the row or making the write conditional prevents the lost update.' },
    { q: 'Why are LSM-tree databases good at heavy writes?', o: ['They never use disk', 'They buffer writes in memory and write sorted files sequentially', 'They skip durability', 'They store everything in one file'], a: 1, e: 'Sequential writes plus background compaction give very high write throughput.' },
  ],
};
