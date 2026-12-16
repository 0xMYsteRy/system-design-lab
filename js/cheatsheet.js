export const CHEATSHEET = [
  {
    title: 'Latency numbers', lesson: 'numbers-to-know',
    head: ['Operation', 'Time', 'Note'],
    rows: [
      ['L1 cache read', '1 ns', ''], ['Main memory read', '100 ns', '100× L1'], ['Read 1 MB from memory', '~10 µs', ''],
      ['SSD random read', '100 µs', ''], ['Round trip, same datacenter', '0.5 ms', ''], ['Read 1 MB from SSD', '~1 ms', ''],
      ['HDD seek', '10 ms', 'avoid random HDD I/O'], ['Round trip, Asia ↔ US', '~150–230 ms', 'speed of light'],
    ],
  },
  {
    title: 'Sizes and time', lesson: 'napkin-traffic',
    head: ['Quantity', 'Value'],
    rows: [
      ['2^10 / 2^20 / 2^30 / 2^40', '≈ thousand / million / billion / trillion (KB, MB, GB, TB)'],
      ['Seconds per day', '86,400 ≈ 10^5'], ['Seconds per month', '≈ 2.5 million'], ['Seconds per year', '≈ 30 million'],
      ['1M requests/day', '≈ 12 req/s'], ['100M requests/day', '≈ 1,200 req/s'],
      ['UUID', '16 B'], ['Short text post', '~0.5 KB with metadata'], ['Photo', '~2 MB'], ['1 min HD video', '~50 MB'],
    ],
  },
  {
    title: 'Availability', lesson: 'availability-math',
    head: ['Availability', 'Downtime / year', 'Downtime / month'],
    rows: [['99%', '3.65 days', '7.3 h'], ['99.9%', '8.8 h', '43 min'], ['99.95%', '4.4 h', '22 min'], ['99.99%', '53 min', '4.3 min'], ['99.999%', '5.3 min', '26 s']],
    note: 'Series: multiply availabilities. Parallel: 1 − (1 − A)^n.',
  },
  {
    title: 'Estimation workflow', lesson: 'napkin-traffic',
    list: ['**Clarify**: users, actions per user, read/write ratio, peak factor', '**Assume**: round numbers, state them out loud', '**Calculate**: QPS → servers (at ~70% load), storage per day × retention × replicas, bandwidth in and out', '**Validate**: sanity-check against known systems; name the most sensitive assumption'],
  },
  {
    title: 'Which one do I pick?',
    head: ['Choice', 'Pick A when…', 'Pick B when…'],
    rows: [
      ['SQL vs NoSQL', 'relations, transactions, ad-hoc queries (default)', 'one access pattern at huge scale, flexible schema'],
      ['Scale up vs out', 'early, simple, databases', 'stateless tiers, large scale, resilience'],
      ['L4 vs L7 balancer', 'raw speed, non-HTTP protocols', 'routing by path/header, TLS termination'],
      ['Queue vs pub/sub', 'share work among workers', 'broadcast an event to many consumers'],
      ['Push vs pull feed', 'normal accounts (fan-out on write)', 'celebrities (fan-out on read)'],
      ['Polling vs SSE vs WebSocket', 'rare updates', 'one-way stream / two-way interaction'],
      ['CP vs AP', 'money, inventory, locks', 'feeds, carts, likes'],
      ['Batch vs stream', 'freshness of hours is fine', 'answer needed in seconds'],
      ['REST vs gRPC vs GraphQL', 'public APIs', 'internal services / flexible frontends'],
    ],
  },
  {
    title: 'Failure modes',
    head: ['Symptom', 'Likely cause', 'Fix'],
    rows: [
      ['DB at 100% after a cache key expires', 'Cache stampede', 'Request coalescing, stale-while-revalidate, jittered TTLs'],
      ['Service can’t recover after a blip', 'Retry storm', 'Backoff + jitter, retry budgets, circuit breakers'],
      ['User sees old data after saving', 'Replication lag', 'Read-your-writes routing'],
      ['One shard hot, others idle', 'Bad shard key / hot key', 'Better key, split hot key, local cache'],
      ['Workers crash in a loop, backlog grows', 'Poison message', 'Dead letter queue after N tries'],
      ['Two leaders after network split', 'Split brain', 'Majority quorum, fencing tokens'],
      ['Same item sold twice', 'Lost update / race', 'Row lock, conditional write, atomic hold'],
      ['p99 terrible, average fine', 'Fan-out tail amplification', 'Hedged requests, fewer hops'],
    ],
  },
  {
    title: 'Design interview: steps and timing (45 min)', lesson: 'design-method',
    head: ['Step', 'Time', 'Output'],
    rows: [
      ['Requirements', '5 min', 'Functional + non-functional, out of scope'],
      ['Estimates', '5 min', 'QPS, storage, bandwidth'],
      ['API + data model', '5–8 min', 'Endpoints, tables, access patterns'],
      ['High-level design', '10 min', 'Boxes and one request walked end to end'],
      ['Deep dives', '10–15 min', 'Bottlenecks, SPOFs, the hardest part of this problem'],
      ['Wrap-up', '2–3 min', 'Trade-offs, what you’d do next, monitoring'],
    ],
  },
];
